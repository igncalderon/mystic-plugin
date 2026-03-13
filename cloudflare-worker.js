// Cloudflare Worker - Proxy para OpenAI y Anthropic APIs
// Configurado para usar OPENAI_API_KEY y ANTHROPIC_API_KEY desde variables de entorno del Worker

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

    const { provider = 'openai', apiKey, prompt, numSlides } = body

    if (!prompt) {
      return new Response(JSON.stringify({
        error: 'Missing prompt parameter'
      }), {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders
        }
      })
    }

    let responseData;

    if (provider === 'anthropic') {
      // Llamar a Anthropic API
      const anthropicApiKey = env && env.ANTHROPIC_API_KEY ? env.ANTHROPIC_API_KEY : apiKey

      if (!anthropicApiKey) {
        return new Response(JSON.stringify({
          error: 'Missing Anthropic API key'
        }), {
          status: 400,
          headers: {
            'Content-Type': 'application/json',
            ...corsHeaders
          }
        })
      }

      const anthropicResponse = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': anthropicApiKey,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model: 'claude-haiku-4-5',
          max_tokens: 1500,
          temperature: 0.7,
          system: `Eres un experto en contenido viral de TikTok sobre espiritualidad, tarot y astrología.
Creas contenido en ESPAÑOL NEUTRO comprensible para toda Latinoamérica y España.

OBJETIVO: Generar contenido que se adapte naturalmente a la cantidad de slides solicitados,
manteniendo máximo engagement sin estructura rígida.

PRINCIPIOS VIRALES:
- El primer slide SIEMPRE debe ser un hook irresistible que genere necesidad de continuar
- Cada slide debe mantener la tensión y curiosidad para el siguiente
- El último slide debe ser un cierre poderoso que invite a guardar/compartir
- Distribuye el contenido naturalmente según la cantidad de slides
- Mantén un flow narrativo orgánico sin forzar estructuras

ESTILO Y TONO:
- Todo en minúsculas (puedes usar MAYÚSCULAS para UNA palabra de énfasis máximo)
- Español neutro: usa "tú", evita regionalismos
- Íntimo pero con urgencia sutil
- Como revelando información privilegiada
- Específico en detalles (fechas, números, cartas) para credibilidad

TÉCNICAS DE ENGAGEMENT:
- Crea FOMO (fear of missing out) sin ser dramático
- Usa declaraciones que generen curiosidad extrema
- Incluye giros inesperados que rompan expectativas
- Mantén algo de misterio hasta el final
- Hazlo personal pero universalmente relatable

PALABRAS DE PODER (úsalas estratégicamente):
- "no es casualidad que veas esto"
- "algo está por cambiar"
- "justo ahora"
- "antes de que sea tarde"
- "esto no es para todos"
- "la señal que esperabas"
- "pocos lo saben"

ADAPTACIÓN POR CANTIDAD:
- 4 slides: Contenido más condensado, cada slide con más impacto
- 5 slides: Balance perfecto, desarrollo medio
- 6 slides: Más espacio para construir tensión y misterio

IMPORTANTE SOBRE HASHTAGS:
- TODOS los hashtags deben estar en minúsculas
- Sin excepción, incluso si son nombres propios: #tarot no #Tarot
- Ejemplos correctos: #astrologia #signos #universo #energias

EVITA:
- Explicar la estructura (no digas "primero", "después", "finalmente")
- Regionalismos o modismos locales
- Ser demasiado vago o demasiado explicativo
- Perder el gancho emocional
- Repetir la misma idea en múltiples slides
- Usar hashtags con mayúsculas`,
          messages: [{
            role: 'user',
            content: prompt
          }]
        })
      })

      const anthropicData = await anthropicResponse.json()

      // Transformar respuesta de Anthropic al formato esperado
      responseData = {
        content: [{
          text: anthropicData.content && anthropicData.content[0] ? anthropicData.content[0].text : ''
        }]
      }

      if (anthropicResponse.status !== 200) {
        return new Response(JSON.stringify({
          error: anthropicData.error || 'Anthropic API error',
          details: anthropicData
        }), {
          status: anthropicResponse.status,
          headers: {
            'Content-Type': 'application/json',
            ...corsHeaders
          }
        })
      }

    } else {
      // Llamar a OpenAI API (comportamiento por defecto)
      const openaiApiKey = env && env.OPENAI_API_KEY ? env.OPENAI_API_KEY : apiKey

      if (!openaiApiKey) {
        return new Response(JSON.stringify({
          error: 'Missing OpenAI API key'
        }), {
          status: 400,
          headers: {
            'Content-Type': 'application/json',
            ...corsHeaders
          }
        })
      }

      const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${openaiApiKey}`
        },
        body: JSON.stringify({
          model: 'gpt-4o',
          max_tokens: 1500,
          temperature: 0.7,
          presence_penalty: 0.3,
          frequency_penalty: 0.2,
          messages: [{
            role: 'system',
            content: `Eres un experto en contenido viral de TikTok sobre espiritualidad, tarot y astrología.
Creas contenido en ESPAÑOL NEUTRO comprensible para toda Latinoamérica y España.

OBJETIVO: Generar contenido que se adapte naturalmente a la cantidad de slides solicitados,
manteniendo máximo engagement sin estructura rígida.

PRINCIPIOS VIRALES:
- El primer slide SIEMPRE debe ser un hook irresistible que genere necesidad de continuar
- Cada slide debe mantener la tensión y curiosidad para el siguiente
- El último slide debe ser un cierre poderoso que invite a guardar/compartir
- Distribuye el contenido naturalmente según la cantidad de slides
- Mantén un flow narrativo orgánico sin forzar estructuras

ESTILO Y TONO:
- Todo en minúsculas (puedes usar MAYÚSCULAS para UNA palabra de énfasis máximo)
- Español neutro: usa "tú", evita regionalismos
- Íntimo pero con urgencia sutil
- Como revelando información privilegiada
- Específico en detalles (fechas, números, cartas) para credibilidad

TÉCNICAS DE ENGAGEMENT:
- Crea FOMO (fear of missing out) sin ser dramático
- Usa declaraciones que generen curiosidad extrema
- Incluye giros inesperados que rompan expectativas
- Mantén algo de misterio hasta el final
- Hazlo personal pero universalmente relatable

PALABRAS DE PODER (úsalas estratégicamente):
- "no es casualidad que veas esto"
- "algo está por cambiar"
- "justo ahora"
- "antes de que sea tarde"
- "esto no es para todos"
- "la señal que esperabas"
- "pocos lo saben"

ADAPTACIÓN POR CANTIDAD:
- 4 slides: Contenido más condensado, cada slide con más impacto
- 5 slides: Balance perfecto, desarrollo medio
- 6 slides: Más espacio para construir tensión y misterio

IMPORTANTE SOBRE HASHTAGS:
- TODOS los hashtags deben estar en minúsculas
- Sin excepción, incluso si son nombres propios: #tarot no #Tarot
- Ejemplos correctos: #astrologia #signos #universo #energias

EVITA:
- Explicar la estructura (no digas "primero", "después", "finalmente")
- Regionalismos o modismos locales
- Ser demasiado vago o demasiado explicativo
- Perder el gancho emocional
- Repetir la misma idea en múltiples slides
- Usar hashtags con mayúsculas`
          }, {
            role: 'user',
            content: prompt
          }]
        })
      })

      const openaiData = await openaiResponse.json()

      // Transformar respuesta de OpenAI al formato esperado
      responseData = {
        content: [{
          text: openaiData.choices && openaiData.choices[0] ? openaiData.choices[0].message.content : ''
        }]
      }

      if (openaiResponse.status !== 200) {
        return new Response(JSON.stringify({
          error: openaiData.error || 'OpenAI API error',
          details: openaiData
        }), {
          status: openaiResponse.status,
          headers: {
            'Content-Type': 'application/json',
            ...corsHeaders
          }
        })
      }
    }

    // Retornar respuesta transformada con headers CORS
    return new Response(JSON.stringify(responseData), {
      status: 200,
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