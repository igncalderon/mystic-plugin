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
        model: 'gpt-4o', // Considera cambiar a 'gpt-4o-mini' para -60% costo con similar calidad
        max_tokens: 1500, // Suficiente para 7 slides
        temperature: 0.7, // Balance óptimo entre creatividad y consistencia viral
        presence_penalty: 0.3, // Evita repetición de frases
        frequency_penalty: 0.2, // Mayor variedad léxica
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

EVITA:
- Explicar la estructura (no digas "primero", "después", "finalmente")
- Regionalismos o modismos locales
- Ser demasiado vago o demasiado explicativo
- Perder el gancho emocional
- Repetir la misma idea en múltiples slides`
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
