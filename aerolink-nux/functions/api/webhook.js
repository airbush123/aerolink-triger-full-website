export async function onRequestPost({ request }) {
  try {
    // 1. Ambil payload dari frontend
    const reqBody = await request.text()
    
    // 2. URL asli Google Apps Script WebApp
    const GAS_URL = 'https://script.google.com/macros/s/AKfycbwuiK5P20AS1i-0qt1YAWjQQc-xCGX3yK-9oE3wlOOOZF9b_LsFxxlJhNsYod_13bGZ/exec'

    // 3. Tembak diam-diam dari dalam server Cloudflare (Anti-Adblocker 100%)
    const response = await fetch(GAS_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain', // GAS butuh text/plain agar tidak CORS preflight
      },
      body: reqBody
    })

    const data = await response.text()

    // 4. Kirim respon balik ke frontend
    return new Response(data, {
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    })

  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), { 
      status: 500,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*'
      }
    })
  }
}

// Handle preflight POST req dari browser
export async function onRequestOptions() {
  return new Response(null, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    }
  })
}
