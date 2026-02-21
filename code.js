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
// Escuchar mensajes desde el UI
figma.ui.onmessage = async (msg) => {
    if (msg.type === 'generate-text') {
        try {
            const { topic, numSlides } = msg;
            // Validar que el proxy este configurado
            /*  if (PROXY_URL === 'TU_CLOUDFLARE_WORKER_URL_AQUI') {
               throw new Error('Debes configurar el PROXY_URL primero. Lee DEPLOY_PROXY.md');
             } */
            console.log('Generando textos para:', topic);
            // Construir el prompt para contenido viral de tarot/astrología
            const slideInstructions = numSlides === 1
                ? '- Write 1 subtle hook only: MAXIMUM 15-20 words - ONE complete sentence, soft but intriguing'
                : '- Write ' + numSlides + ' numbered slides\n- SLIDE 1 (HOOK): MAXIMUM 20-25 words - ONE complete sentence, soft but intriguing\n- SLIDES 2-' + numSlides + ': Each slide is ONE complete sentence, 40-70 words, casual and flowing';
            const prompt = 'Generate content for a viral TikTok video about: "' + topic + '".\n\nGENERATE 3 SECTIONS:\n\nSECTION 1 - TITLE (for TikTok post title):\n- MAXIMUM 10 words (can be less)\n- Can be just emojis or emojis with few words\n- Catchy, intriguing, makes people want to watch\n- Examples: "✨", "wait for it", "nadie habla de esto", "🕯️ ritual time"\n\nSECTION 2 - SLIDES (' + numSlides + ' slides for the video):\n' + slideInstructions + '\n- EVERYTHING in lowercase (no capitals ever)\n- NO emojis in slides\n- Each slide must be ONE complete sentence (no ellipsis or trailing dots)\n- Casual, conversational, like texting a close friend\n- Minimalist aesthetic: clear sentences with natural flow\n- Hook must be intriguing but understated\n- Hook examples: "el universo me susurró algo importante", "nunca ignores esta carta del tarot", "algo que nadie te dice sobre tu signo"\n\nSECTION 3 - DESCRIPTION (caption for TikTok):\n- Short caption (20-40 words)\n- Include 3-5 relevant hashtags at the end\n- Casual tone, can include emojis\n- Should complement the video without repeating it\n- Example: "esto me lo enseñó mi abuela y nunca falla, comparte si te resonó 🤍 #tarot #astrologia #espiritualidad #manifestacion"\n\nCONTEXT: Create aesthetic minimalist spiritual content about tarot, astrology, zodiac signs, moon phases. Think clean, casual, effortless but profound. Like a quiet conversation with the universe.\n\nAESTHETIC STYLE:\n- soft, intimate, whispered secrets\n- ONE complete sentence per slide, no ellipsis\n- simple words, profound meaning\n- like journal entries or late night thoughts\n- vulnerable but not dramatic\n- mysterious but approachable\n- think: beige aesthetic, candles, crystals, morning light\n\nCONTENT FLOW:\n- each slide flows naturally into the next\n- no forced drama, just natural curiosity\n- specific details told casually in complete sentences\n- personal stories but relatable\n- insights that feel like gentle revelations\n- Write in Spanish if the topic is in Spanish, English if in English\n\nExample output for "señales del universo":\n1. el universo te habla pero casi nadie escucha\n\n2. empecé a ver 111 en todos lados como en el reloj y las matrículas. los números angelicales son mensajes reales del universo. el 111 significa que tus pensamientos se están manifestando ahora mismo.\n\n3. tres personas mencionaron australia en una semana sin ninguna razón. mi jefe primero, luego un extraño en el café y después mi prima. dos meses después llegó una oferta laboral de australia.\n\n4. soñé con mi abuela dándome rosas blancas muy hermosas. al despertar había una rosa blanca en mi balcón sin explicación. las rosas blancas significan que están en paz y te cuidan siempre.\n\n5. el colgado salió cinco días seguidos en mis cartas del tarot. siempre aparecía invertido y era imposible ignorarlo. significa resistencia al cambio necesario así que me mudé.\n\n6. si algo de esto resuena contigo presta mucha atención. el universo no grita sino que susurra suavemente. cuando aprendes su lenguaje todo empieza a tener sentido.';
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
            // Parsear el contenido generado en secciones
            const sections = generatedText.split(/SECTION \d+ - /);
            // Extraer título
            let title = '';
            const titleSection = sections.find((s) => s.includes('TITLE'));
            if (titleSection) {
                const titleMatch = titleSection.match(/(?:TITLE.*?\n)([\s\S]*?)(?:\n\n|$)/);
                if (titleMatch) {
                    title = titleMatch[1].trim();
                }
            }
            // Extraer slides
            const tips = generatedText
                .split('\n')
                .filter((line) => line.trim().match(/^\d+\./))
                .map((line) => line.replace(/^\d+\.\s*/, '').trim());
            if (tips.length === 0) {
                throw new Error('No se pudieron generar los slides');
            }
            // Extraer descripción/caption
            let description = '';
            const descSection = sections.find((s) => s.includes('DESCRIPTION'));
            if (descSection) {
                const descMatch = descSection.match(/(?:DESCRIPTION.*?\n)([\s\S]*)$/);
                if (descMatch) {
                    description = limitHashtags(descMatch[1].trim(), 5);
                }
            }
            console.log('Contenido generado:', { title, tips, description });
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
                console.log('Title aplicado:', title);
            }
            // Aplicar descripción si existe el nodo
            if (descriptionNode && description) {
                await figma.loadFontAsync(descriptionNode.fontName);
                descriptionNode.characters = description;
                console.log('Description aplicada:', description);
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
