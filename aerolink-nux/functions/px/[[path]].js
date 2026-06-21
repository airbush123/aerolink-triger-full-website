export async function onRequest(context) {
  const url = new URL(context.request.url);
  
  // Ambil path setelah /px/
  const path = url.pathname.replace(/^\/px\//, '');
  let targetUrl = '';

  // Routing berdasarkan prefix path rahasia
  if (path.startsWith('gtm/')) {
    targetUrl = 'https://www.googletagmanager.com/' + path.replace('gtm/', '') + url.search;
  } else if (path.startsWith('ga/')) {
    targetUrl = 'https://www.google-analytics.com/' + path.replace('ga/', '') + url.search;
  } else if (path.startsWith('g/')) {
    targetUrl = 'https://analytics.google.com/' + path.replace('g/', 'g/') + url.search;
  } else if (path.startsWith('ads/')) {
    targetUrl = 'https://www.google.com/' + path.replace('ads/', '') + url.search;
  } else {
    // Apabila format path tidak match, buang request untuk perlindungan API
    return new Response('Not found', { status: 404 });
  }

  // Clone headers & buang identitas origin supaya tidak ketahuan / diblokir Google karena CORS invalid
  const proxyRequest = new Request(targetUrl, {
    method: context.request.method,
    headers: context.request.headers,
    body: context.request.body
  });
  
  proxyRequest.headers.delete('origin');
  proxyRequest.headers.delete('referer');

  const response = await fetch(proxyRequest);

  // Jika ini adalah JS utama gtag, kita harus me-rewrite URL di dalam script tersebut
  if (path.startsWith('gtm/gtag/js')) {
    let bodyText = await response.text();
    // Force script Google untuk mengirim ping balik melalui proxy lokal kita
    bodyText = bodyText.replace(/www\.googletagmanager\.com/g, url.host + '/px/gtm');
    bodyText = bodyText.replace(/www\.google-analytics\.com/g, url.host + '/px/ga');
    bodyText = bodyText.replace(/analytics\.google\.com/g, url.host + '/px/g');
    
    // Return file JS yg sudah dimodif dengan CORS
    const jsResponse = new Response(bodyText, {
      status: response.status,
      headers: {
        'content-type': 'application/javascript; charset=utf-8',
        'cache-control': 'public, max-age=604800, stale-while-revalidate=86400',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': '*'
      }
    });
    return jsResponse;
  }

  // Handle preflight OPTIONS request
  if (context.request.method === 'OPTIONS') {
    return new Response(null, {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': '*'
      }
    });
  }

  // Return file normal (untuk pixel ping) dengan CORS
  const finalResponse = new Response(response.body, response);
  finalResponse.headers.set('Access-Control-Allow-Origin', '*');
  finalResponse.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  finalResponse.headers.set('Access-Control-Allow-Headers', '*');
  
  return finalResponse;
}
