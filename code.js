"use strict";
// Plugin para generar contenido viral de tarot y astrología usando OpenAI GPT-4o
// IMPORTANTE: Reemplaza esta URL con tu Cloudflare Worker URL
// Instrucciones en: DEPLOY_PROXY.md
const PROXY_URL = 'https://bitter-dust-f755.igui2301.workers.dev/';
figma.showUI(__html__, { width: 400, height: 500 });
function limitHashtags(description, maxHashtags = 5) {
    let hashtagCount = 0;
    return description
        .split(/\s+/)
        .filter((token) => {
        if (!token.startsWith('#')) {
            return true;
        }
        hashtagCount += 1;
        return hashtagCount <= maxHashtags;
    })
        .join(' ')
        .trim();
}
// Características de hooks virales efectivos (sin ejemplos específicos)
const hookGuidelines = {
    estructura: [
        "Crear tensión narrativa desde la primera palabra",
        "Usar especificidad numérica (3 señales, 7 años, etc.)",
        "Implicar conocimiento oculto o revelación inminente",
        "Conectar lo cósmico con lo cotidiano",
        "Sugerir patrones o sincronicidades"
    ],
    evitar: [
        "Frases genéricas sobre casualidad",
        "Referencias directas a 'justo ahora' o 'en este momento'",
        "Preguntas directas al usuario",
        "Promesas vagas sin especificidad",
        "Clichés espirituales muy usados"
    ]
};
// Función para calcular palabras según cantidad de slides
function getWordRanges(numSlides) {
    if (numSlides <= 4) {
        return { hook: "20-30 palabras", body: "50-70 palabras" };
    }
    else if (numSlides === 5) {
        return { hook: "20-25 palabras", body: "40-60 palabras" };
    }
    else {
        return { hook: "20-25 palabras", body: "35-50 palabras" };
    }
}
// Configuraciones por tipo de contenido
const contentStyles = {
    prediccion: {
        emphasis: "Enfócate en urgencia temporal y eventos próximos. Sé específico con tiempos y fechas.",
        temperature: 0.7
    },
    storytime: {
        emphasis: "Narra una experiencia personal relatable. Construye suspenso naturalmente.",
        temperature: 0.75
    },
    ritual: {
        emphasis: "Sé misterioso sobre el proceso. Crea intriga sobre los resultados.",
        temperature: 0.65
    },
    compatibilidad: {
        emphasis: "Genera tensión romántica/relacional. Usa verdades incómodas pero constructivas.",
        temperature: 0.7
    },
    señales: {
        emphasis: "Lista señales específicas. Cada una más reveladora que la anterior.",
        temperature: 0.7
    },
    auto: {
        emphasis: "",
        temperature: 0.7
    }
};
// Configuraciones por intensidad
const intensitySettings = {
    suave: {
        style: "Tono reflexivo y minimalista. Sin prisa, más contemplativo.",
        urgency: "Sutil, como una sugerencia gentil del universo."
    },
    medio: {
        style: "Balance entre engagement y autenticidad. Intrigante pero creíble.",
        urgency: "Importancia moderada, vale la pena prestar atención."
    },
    alto: {
        style: "Máximo engagement. Cada palabra cuenta para retener atención.",
        urgency: "Urgente y crucial. Como si el universo gritara una señal."
    }
};
// Escuchar mensajes desde el UI
figma.ui.onmessage = async (msg) => {
    if (msg.type === 'generate-text') {
        try {
            const { topic, numSlides, contentType = 'auto', intensity = 'medio' } = msg;
            // Validar que el proxy este configurado
            /*  if (PROXY_URL === 'TU_CLOUDFLARE_WORKER_URL_AQUI') {
               throw new Error('Debes configurar el PROXY_URL primero. Lee DEPLOY_PROXY.md');
             } */
            console.log('Generando textos para:', topic);
            // Obtener rangos de palabras dinámicos
            const wordRanges = getWordRanges(numSlides);
            // Obtener configuraciones de estilo
            const contentStyle = contentStyles[contentType] || contentStyles.auto;
            const intensitySetting = intensitySettings[intensity] || intensitySettings.medio;
            // Construir prompt simplificado y flexible
            const prompt = `Genera contenido viral de TikTok sobre: "${topic}"

${contentStyle.emphasis ? `ENFOQUE ESPECÍFICO: ${contentStyle.emphasis}` : ''}
ESTILO: ${intensitySetting.style}
NIVEL DE URGENCIA: ${intensitySetting.urgency}

GENERA 3 SECCIONES OBLIGATORIAS:

SECCIÓN 1 - TÍTULO (para el post de TikTok):
- Máximo 10 palabras
- Puede ser solo emojis o emojis con pocas palabras
- Ejemplos: "✨", "espera esto", "nadie habla de esto", "🕯️"

SECCIÓN 2 - SLIDES (${numSlides} slides numerados):
- ${numSlides} slides numerados del 1 al ${numSlides}
- Slide 1 (HOOK): ${wordRanges.hook}, una sola oración completa
- CARACTERÍSTICAS DEL HOOK:
  * Crear tensión narrativa desde la primera palabra
  * Usar especificidad numérica cuando sea relevante
  * Implicar conocimiento oculto o revelación inminente
  * Conectar lo cósmico con experiencias cotidianas
  * Sugerir patrones o sincronicidades
- EVITAR EN EL HOOK:
  * Frases sobre casualidad o "no es coincidencia"
  * Referencias a "justo ahora" o "en este momento"
  * Preguntas o clichés espirituales comunes
- Slides 2-${numSlides}: ${wordRanges.body} cada uno, una oración completa por slide
- TODO en minúsculas, sin emojis
- NO uses comillas ("") alrededor del contenido
- Cada slide debe fluir naturalmente al siguiente
- Distribuye el contenido de forma orgánica en los ${numSlides} slides

SECCIÓN 3 - DESCRIPCIÓN (caption de TikTok):
- 20-40 palabras
- Exactamente 5 hashtags al final (obligatorio)
- Tono casual con emojis permitidos

IMPORTANTE:
- Sé creativo y original con cada hook - NO repitas patrones
- Crea suspenso genuino, no fórmulas repetitivas
- Mantén tensión narrativa progresiva en cada slide
- El último slide debe cerrar con revelación poderosa
- Usa español neutro (entendible para toda Latinoamérica y España)
- SIEMPRE incluye exactamente 5 hashtags en la descripción
- Varía el estilo del hook según el tema - hazlo único cada vez`;
            // Llamar al proxy en vez de directamente a Claude
            const response = await fetch(PROXY_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    prompt: prompt,
                    numSlides: numSlides
                })
            });
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                console.log('Error from worker:', errorData);
                throw new Error('API Error ' + response.status + ': ' + JSON.stringify(errorData));
            }
            const data = await response.json();
            const generatedText = data.content[0].text;
            // Parsear el contenido generado en secciones - mejorado para ser más flexible
            const sections = generatedText.split(/SECCI[ÓO]N \d+ - /i);
            // Extraer título - buscar de múltiples formas
            let title = '';
            const titleSection = sections.find((s) => s.toUpperCase().includes('TÍTULO') || s.toUpperCase().includes('TITLE'));
            if (titleSection) {
                // Buscar el contenido después de TÍTULO/TITLE
                const lines = titleSection.split('\n');
                for (let i = 0; i < lines.length; i++) {
                    const line = lines[i].trim();
                    if (line && !line.toUpperCase().includes('TÍTULO') && !line.toUpperCase().includes('TITLE') && !line.startsWith('-')) {
                        title = line;
                        // Remover comillas si existen
                        if (title.startsWith('"') && title.endsWith('"')) {
                            title = title.slice(1, -1);
                        }
                        if (title.startsWith("'") && title.endsWith("'")) {
                            title = title.slice(1, -1);
                        }
                        break;
                    }
                }
            }
            // Extraer slides
            const tips = generatedText
                .split('\n')
                .filter((line) => line.trim().match(/^\d+\./))
                .map((line) => {
                // Remover el número y punto inicial
                let content = line.replace(/^\d+\.\s*/, '').trim();
                // Remover comillas al inicio y final si existen
                if (content.startsWith('"') && content.endsWith('"')) {
                    content = content.slice(1, -1);
                }
                // También remover comillas simples si existen
                if (content.startsWith("'") && content.endsWith("'")) {
                    content = content.slice(1, -1);
                }
                return content.trim();
            });
            if (tips.length === 0) {
                throw new Error('No se pudieron generar los slides');
            }
            // Extraer descripción/caption - mejorado para ser más flexible
            let description = '';
            const descSection = sections.find((s) => s.toUpperCase().includes('DESCRIPCIÓN') || s.toUpperCase().includes('DESCRIPTION'));
            if (descSection) {
                // Buscar el contenido después de DESCRIPCIÓN/DESCRIPTION
                const lines = descSection.split('\n');
                const descLines = [];
                let foundContent = false;
                for (let i = 0; i < lines.length; i++) {
                    const line = lines[i].trim();
                    if (line && !line.toUpperCase().includes('DESCRIPCIÓN') && !line.toUpperCase().includes('DESCRIPTION') && !line.startsWith('-')) {
                        foundContent = true;
                        descLines.push(line);
                    }
                }
                if (foundContent) {
                    let desc = descLines.join(' ').trim();
                    // Remover comillas si existen
                    if (desc.startsWith('"') && desc.endsWith('"')) {
                        desc = desc.slice(1, -1);
                    }
                    if (desc.startsWith("'") && desc.endsWith("'")) {
                        desc = desc.slice(1, -1);
                    }
                    description = limitHashtags(desc, 5);
                }
            }
            // Buscar text nodes en la seleccion o en toda la pagina
            const nodes = figma.currentPage.selection.length > 0
                ? figma.currentPage.selection
                : figma.currentPage.children;
            const textNodes = [];
            // Funcion recursiva para encontrar todos los TextNodes
            function findTextNodes(node) {
                if (node.type === 'TEXT') {
                    textNodes.push(node);
                }
                else if ('children' in node) {
                    for (const child of node.children) {
                        findTextNodes(child);
                    }
                }
            }
            nodes.forEach(node => findTextNodes(node));
            // Buscar nodos especificamente por numero (Slide 1, Slide 2, etc.)
            const targetNodes = [];
            for (let i = 1; i <= tips.length; i++) {
                // Buscar variaciones: "Slide 1", "slide 1", "Tip 1", "tip 1", "Consejo 1", etc.
                const slideNode = textNodes.find(node => {
                    const name = node.name.toLowerCase();
                    return name === 'slide ' + i ||
                        name === 'tip ' + i ||
                        name === 'consejo ' + i ||
                        name === 'texto ' + i;
                });
                if (slideNode) {
                    targetNodes.push(slideNode);
                }
            }
            if (targetNodes.length === 0) {
                figma.notify('No encontre nodos de texto. Renombra tus capas como "Slide 1", "Slide 2", etc.', { timeout: 5000 });
                figma.ui.postMessage({
                    type: 'error',
                    message: 'No se encontraron nodos de texto. Asegurate de renombrar tus capas como "Slide 1", "Slide 2", "Slide 3", etc.'
                });
                return;
            }
            // Buscar nodos de Title y Description
            let titleNode;
            let descriptionNode;
            textNodes.forEach(node => {
                const nameLower = node.name.toLowerCase();
                if (nameLower === 'title') {
                    titleNode = node;
                }
                else if (nameLower === 'description') {
                    descriptionNode = node;
                }
            });
            // Aplicar título si existe el nodo
            if (titleNode && title) {
                await figma.loadFontAsync(titleNode.fontName);
                titleNode.characters = title;
            }
            // Aplicar descripción si existe el nodo
            if (descriptionNode && description) {
                await figma.loadFontAsync(descriptionNode.fontName);
                descriptionNode.characters = description;
            }
            // Aplicar los textos de slides en orden numerico
            let applied = 0;
            for (let i = 0; i < targetNodes.length; i++) {
                const node = targetNodes[i];
                await figma.loadFontAsync(node.fontName);
                node.characters = tips[i];
                applied++;
            }
            // Contar elementos actualizados
            const totalUpdated = applied + (titleNode && title ? 1 : 0) + (descriptionNode && description ? 1 : 0);
            figma.notify('Se generaron ' + totalUpdated + ' elementos exitosamente!', { timeout: 3000 });
            figma.ui.postMessage({
                type: 'success',
                message: 'Generados: ' + applied + ' slides' + (title ? ', título' : '') + (description ? ', descripción' : ''),
                tips: tips,
                title: title,
                description: description
            });
        }
        catch (error) {
            console.error('Error:', error);
            figma.notify('Error: ' + error.message, { timeout: 5000 });
            figma.ui.postMessage({
                type: 'error',
                message: error.message
            });
        }
    }
    if (msg.type === 'cancel') {
        figma.closePlugin();
    }
};
