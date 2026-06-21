/**
 * Cloudflare Worker - gtag Proxy (Anti-AdBlock)
 * 
 * Fungsi: Menyamarkan request ke Google Tag Manager & Google Ads
 *         agar lolos dari AdBlocker, karena request datang dari
 *         domain milik sendiri, bukan dari domain Google.
 * 
 * Route: /g/{google-domain}/{path}
 * Contoh: /g/www.googletagmanager.com/gtag/js?id=AW-17042830900
 */

// Daftar domain Google yang boleh di-proxy (whitelist keamanan)
const ALLOWED_DOMAINS = new Set([
  'www.googletagmanager.com',
  'googletagmanager.com',
  'www.googleadservices.com',
  'googleadservices.com',
  'googleads.g.doubleclick.net',
  'www.google-analytics.com',
  'www.google.com',
  'pagead2.googlesyndication.com',
]);

// Helper: Hashing SHA-256
async function sha256Hash(text) {
  const msgUint8 = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}


export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const pathname = url.pathname;

    // CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': '*',
          'Access-Control-Max-Age': '86400',
        }
      });
    }

    // Health check
    if (pathname === '/' || pathname === '/health') {
      return new Response('OK', { status: 200 });
    }

    // Parse route: /g/{domain}/{rest-of-path}
    const match = pathname.match(/^\/g\/([^\/]+)(\/.*)?$/);
    if (!match) {
      return new Response('Not Found', { status: 404 });
    }

    const targetDomain = match[1];
    const targetPath = (match[2] || '') + url.search;

    // Security: hanya proxy ke domain Google yang terdaftar
    if (!ALLOWED_DOMAINS.has(targetDomain)) {
      return new Response('Forbidden', { status: 403 });
    }

    const targetUrl = `https://${targetDomain}${targetPath}`;
    const proxyBase = `${url.protocol}//${url.host}/g`;

    // Siapkan headers untuk request ke Google
    const proxyHeaders = new Headers();
    // Forward beberapa header penting
    const forwardHeaders = ['user-agent', 'accept', 'accept-language', 'content-type', 'referer'];
    for (const h of forwardHeaders) {
      if (request.headers.has(h)) {
        proxyHeaders.set(h, request.headers.get(h));
      }
    }

    // == SERVER-SIDE HASHING INTERCEPTOR ==
    // Jika path menuju googleadservices dan mengandung format form data / query phone_number
    let modifiedBody = request.method !== 'GET' && request.method !== 'HEAD' ? await request.text() : undefined;
    let finalUrl = targetUrl;
    
    if (targetDomain.includes('googleadservices.com')) {
      // Intercept GET Parameters (kalau dikirim via Beacon/Image GET)
      if (request.method === 'GET' && finalUrl.includes('phone_number=')) {
        try {
          const urlObj = new URL(finalUrl);
          const rawPhone = urlObj.searchParams.get('phone_number') || urlObj.searchParams.get('tv.1~pn');
          if (rawPhone && !rawPhone.match(/^[a-f0-9]{64}$/i)) { // Kalau belum di-hash
             // Format +62
             let formatted = rawPhone.replace(/[^0-9]/g, '');
             if (formatted.startsWith('0')) formatted = '62' + formatted.substring(1);
             if (!formatted.startsWith('62')) formatted = '62' + formatted;
             formatted = '+' + formatted;
             
             const hashed = await sha256Hash(formatted);
             
             // Google Ads Format untuk hash phone adalah tv.1~pn (Telephony Variable 1 Phone Number)
             urlObj.searchParams.delete('phone_number');
             urlObj.searchParams.set('tv.1~pn', hashed);
             finalUrl = urlObj.toString();
          }
        } catch(e) {}
      }
      
      // Intercept POST Body (kalau dikirim via POST Payload)
      if (modifiedBody && modifiedBody.includes('phone_number')) {
        try {
           const bodyParams = new URLSearchParams(modifiedBody);
           const rawPhone = bodyParams.get('phone_number') || bodyParams.get('tv.1~pn');
           if (rawPhone && !rawPhone.match(/^[a-f0-9]{64}$/i)) {
             let formatted = rawPhone.replace(/[^0-9]/g, '');
             if (formatted.startsWith('0')) formatted = '62' + formatted.substring(1);
             if (!formatted.startsWith('62')) formatted = '62' + formatted;
             formatted = '+' + formatted;
             
             const hashed = await sha256Hash(formatted);
             
             bodyParams.delete('phone_number');
             bodyParams.set('tv.1~pn', hashed);
             modifiedBody = bodyParams.toString();
           }
        } catch (e) {}
      }
    }

    try {
      const proxyResponse = await fetch(finalUrl, {
        method: request.method,
        headers: proxyHeaders,
        body: modifiedBody,
        redirect: 'follow',
      });

      let body;
      const contentType = proxyResponse.headers.get('content-type') || '';

      // Kalau response-nya JavaScript (gtag.js), rewrite Google domains ke proxy
      if (contentType.includes('javascript') || contentType.includes('text') || pathname.includes('gtag/js')) {
        body = await proxyResponse.text();

        // Ganti semua referensi ke domain Google dengan proxy kita
        body = body
          .replace(/https?:\/\/www\.googletagmanager\.com/g, `${proxyBase}/www.googletagmanager.com`)
          .replace(/https?:\/\/googletagmanager\.com/g, `${proxyBase}/googletagmanager.com`)
          .replace(/https?:\/\/www\.googleadservices\.com/g, `${proxyBase}/www.googleadservices.com`)
          .replace(/https?:\/\/googleadservices\.com/g, `${proxyBase}/googleadservices.com`)
          .replace(/https?:\/\/googleads\.g\.doubleclick\.net/g, `${proxyBase}/googleads.g.doubleclick.net`)
          .replace(/https?:\/\/www\.google-analytics\.com/g, `${proxyBase}/www.google-analytics.com`)
          .replace(/https?:\/\/www\.google\.com\/pagead/g, `${proxyBase}/www.google.com/pagead`)
          .replace(/https?:\/\/pagead2\.googlesyndication\.com/g, `${proxyBase}/pagead2.googlesyndication.com`);
      } else {
        // Binary/non-text response, forward as-is
        body = proxyResponse.body;
      }

      // Set response headers
      const responseHeaders = new Headers();
      responseHeaders.set('Access-Control-Allow-Origin', '*');
      responseHeaders.set('Cache-Control', 'public, max-age=3600');
      
      // Forward content-type
      if (proxyResponse.headers.has('content-type')) {
        responseHeaders.set('Content-Type', proxyResponse.headers.get('content-type'));
      }

      return new Response(body, {
        status: proxyResponse.status,
        headers: responseHeaders,
      });
    } catch (error) {
      return new Response('Proxy Error: ' + error.message, { status: 502 });
    }
  }
};
