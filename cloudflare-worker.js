// Cloudflare Worker - Proxy para OpenAI API
// Configurado para usar OPENAI_API_KEY desde variables de entorno del Worker

export default {
  async fetch(request, env) {
    return handleRequest(request, env)
  }
}

async function handleRequest(request, env) {
  // Headers CORS
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  }

  // Manejar preflight request (OPTIONS)
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      headers: corsHeaders
    })
  }

  // Solo permitir POST
  if (request.method !== 'POST') {
    return new Response('Method not allowed', {
      status: 405,
      headers: corsHeaders
    })
  }

  try {
    // Leer el body del request
    const body = await request.json()
    console.log('Received body:', body)

    const { apiKey, prompt, numSlides } = body
    const workerApiKey = env && env.OPENAI_API_KEY ? env.OPENAI_API_KEY : null
    const effectiveApiKey = workerApiKey || apiKey

    if (!effectiveApiKey || !prompt) {
      return new Response(JSON.stringify({
        error: 'Missing parameters',
        received: {
          hasApiKey: !!effectiveApiKey,
          hasPrompt: !!prompt,
          hasNumSlides: !!numSlides,
          keys: Object.keys(body)
        }
      }), {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders
        }
      })
    }

    // Llamar a OpenAI API
    const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${effectiveApiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o', // Usando el modelo más reciente y potente
        max_tokens: 2048,
        temperature: 0.9,
        messages: [{
          role: 'system',
          content: 'You create minimalist aesthetic spiritual content. Everything in lowercase, no emojis, casual and intimate like late night conversations. Think beige aesthetic, soft spoken, whispered secrets. Your style is understated but profound, like journal entries or quiet revelations. Never dramatic, always flowing naturally.'
        }, {
          role: 'user',
          content: prompt
        }]
      })
    })

    const data = await openaiResponse.json()

    // Transformar respuesta de OpenAI al formato esperado por el plugin
    const transformedData = {
      content: [{
        text: data.choices && data.choices[0] ? data.choices[0].message.content : ''
      }]
    }

    // Retornar con headers CORS
    return new Response(JSON.stringify(transformedData), {
      status: openaiResponse.status,
      headers: {
        'Content-Type': 'application/json',
        ...corsHeaders
      }
    })

  } catch (error) {
    return new Response(JSON.stringify({
      error: error.message,
      stack: error.stack
    }), {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
        ...corsHeaders
      }
    })
  }
}
