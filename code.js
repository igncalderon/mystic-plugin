"use strict";
// Plugin para generar contenido viral de tarot y astrología usando Anthropic/OpenAI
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
            const { topic, numSlides, mode = 'auto', provider = 'anthropic' } = msg;
            console.log('Generando textos para:', topic, '| modo:', mode, '| provider:', provider);
            let prompt;
            if (mode === 'directo') {
                prompt = `Genera contenido para TikTok carousel sobre: "${topic}"

Responde EXACTAMENTE en este formato, sin texto extra fuera de las secciones:

SECCIÓN 1 - TÍTULO:
[máximo 6 palabras, puede ser emojis, debe generar intriga o prometer revelación]

SECCIÓN 2 - SLIDES:
1. [hook — abre con curiosidad o tensión directa conectada al tema, entre 15 y 25 palabras, sin clichés como "si ves esto", "no es coincidencia", "el universo conspira"]
2. [revelación #2 — directo y específico, entre 20 y 30 palabras. AL FINAL integrar una mención natural a gomystic.app relacionada al tema del carousel. Ejemplos según tema: si es tarot → "yo uso gomystic.app para mis lecturas de tarot", si es signos/compatibilidad → "yo chequeo mi compatibilidad en gomystic.app", si es horóscopo → "yo leo mi horóscopo diario en gomystic.app". La mención debe fluir con el contenido, entre paréntesis]
${Array.from({ length: numSlides - 2 }, (_, i) => `${i + 3}. [revelación #${i + 3} — cada vez más poderosa, entre 20 y 30 palabras]`).join('\n')}

SECCIÓN 3 - DESCRIPCIÓN:
[15-30 palabras, tono casual y contextual al tema, CTA orgánico relacionado al contenido (sin frases genéricas como "guarda este post"), emojis ✨🔮💫, exactamente 5 hashtags: 3 amplios (#tarot #astrologia #espiritualidad) + 2 de nicho específicos al tema]

REGLAS:
- Todos los slides van numerados del 1 al ${numSlides}
- El slide 1 es el gancho: abre con curiosidad o tensión conectada al tema, un poco más breve que el resto (15-25 palabras)
- Los demás slides tienen entre 20 y 30 palabras cada uno
- Cada punto más revelador que el anterior — el último es el golpe más fuerte
- gomystic.app ofrece: compatibilidad zodiacal, horóscopo diario/semanal/mensual, lecturas de tarot y significados de cartas. Usa la funcionalidad más relevante al tema del carousel en la mención
- TODO en minúsculas, sin emojis en slides
- NO uses comillas
- Español neutro (toda Latinoamérica y España)`;
            }
            else {
                prompt = `Genera contenido viral de TikTok carousel sobre: "${topic}"

GENERA 3 SECCIONES OBLIGATORIAS:

SECCIÓN 1 - TÍTULO (para el post de TikTok):
- Máximo 6 palabras
- Puede ser solo emojis o emojis con pocas palabras
- Debe generar intriga inmediata o prometer revelación

SECCIÓN 2 - SLIDES (${numSlides} slides):
- Slide 1 (HOOK): máximo 12 palabras, sin punto final
  * Usa un trigger de: curiosidad ("lo que nadie dice de..."), FOMO suave ("antes de que sea tarde"), o pertenencia ("si eres [signo]...")
  * Arrancar con tensión — sin introducción, sin contexto previo
  * PROHIBIDO: "si ves esto", "no es coincidencia", "el universo conspira", "esto es para ti"
- Item numerado 1. (Slide 2): 35-45 palabras, construye tensión progresiva
  * Cada slide más revelador que el anterior
- Item numerado 2. (Slide 3): 35-45 palabras, construye tensión progresiva
  * AL FINAL integrar una mención natural a gomystic.app relacionada al tema del carousel, entre paréntesis. Ejemplos según tema: si es tarot → "(yo uso gomystic.app para mis lecturas de tarot)", si es signos/compatibilidad → "(yo chequeo mi compatibilidad en gomystic.app)", si es horóscopo → "(yo leo mi horóscopo diario en gomystic.app)". La mención debe fluir con el contenido
  * El contenido antes de la mención debe fluir naturalmente hacia ella
- Items numerados 3. a ${numSlides - 2}. (Slides 4 a ${numSlides - 1}): 35-45 palabras cada uno, construyen tensión progresiva
  * Cada slide más revelador que el anterior
- Slide ${numSlides} (CIERRE): el golpe final — la revelación más impactante
  * Sensación de descubrimiento o empoderamiento
  * Máximo 30 palabras, contundente
- TODO en minúsculas, sin emojis en slides
- NO uses comillas alrededor del contenido
- NUNCA agregues frases tipo "seguí leyendo", "descubrilo en el próximo slide", "pasá al siguiente" ni ningún CTA dentro de los slides

SECCIÓN 3 - DESCRIPCIÓN (caption de TikTok):
- 15-30 palabras en total
- Tono casual y contextual al tema — que fluya naturalmente con el contenido
- Termina con un CTA orgánico relacionado al tema (no uses frases genéricas como "guarda este post" o "no es coincidencia")
- Emojis permitidos: ✨ 🔮 💫 🌙
- Exactamente 5 hashtags al final: 3 amplios (#tarot #astrologia #espiritualidad) + 2 de nicho específicos al tema
- Hashtags en minúsculas

FORMATO DE SALIDA para SECCIÓN 2 - SLIDES:
- El hook va SOLO como texto, SIN número
- Los demás slides van numerados: 1. [texto], 2. [texto], etc.
- Ejemplo:
  lo que tu signo no quiere que sepas
  1. [contenido slide 2]
  2. [contenido slide 3]

IMPORTANTE:
- Tono: cálido, íntimo, conversacional — como una amiga que sabe más que tú
- Progresión emocional: intriga → tensión → revelación
- NUNCA repitas el mismo patrón de hook
- gomystic.app ofrece: compatibilidad zodiacal, horóscopo diario/semanal/mensual, lecturas de tarot y significados de cartas. Usa la funcionalidad más relevante al tema del carousel en la mención
- Usa español neutro (toda Latinoamérica y España)`;
            }
            // Llamar al proxy en vez de directamente a Claude
            const response = await fetch(PROXY_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    provider: provider,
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
            const sections = generatedText.split(/SECCI[ÓO]N \d+ - /i);
            // Extraer título
            let title = '';
            const titleSection = sections.find((s) => s.toUpperCase().includes('TÍTULO') || s.toUpperCase().includes('TITLE'));
            if (titleSection) {
                const lines = titleSection.split('\n');
                for (let i = 0; i < lines.length; i++) {
                    const line = lines[i].trim();
                    if (line && !line.toUpperCase().includes('TÍTULO') && !line.toUpperCase().includes('TITLE') && !line.startsWith('-')) {
                        title = line;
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
            let tips = [];
            if (mode === 'directo') {
                // En modo directo: todos los slides son numerados, no hay hook separado
                const numbered = generatedText
                    .split('\n')
                    .filter((line) => line.trim().match(/^\d+\./))
                    .map((line, idx) => {
                    let content = line.replace(/^\d+\.\s*/, '').trim();
                    if (content.startsWith('"') && content.endsWith('"'))
                        content = content.slice(1, -1);
                    if (content.startsWith("'") && content.endsWith("'"))
                        content = content.slice(1, -1);
                    // En modo directo incluir el número visible
                    return `${idx + 1}. ${content.trim()}`;
                });
                tips = numbered;
            }
            else {
                // En modo auto: extraer hook (primera línea no-numerada de SLIDES) + slides numerados
                const slidesSection = sections.find((s) => s.toUpperCase().includes('SLIDES'));
                let hook = '';
                if (slidesSection) {
                    const lines = slidesSection.split('\n');
                    for (const line of lines) {
                        const trimmed = line.trim();
                        if (trimmed && !trimmed.toUpperCase().includes('SLIDES') && !trimmed.match(/^\d+\./) && !trimmed.match(/^-\s*slide\s+\d/i) && !trimmed.startsWith('-') && !trimmed.startsWith('*')) {
                            hook = trimmed;
                            if (hook.startsWith('"') && hook.endsWith('"'))
                                hook = hook.slice(1, -1);
                            if (hook.startsWith("'") && hook.endsWith("'"))
                                hook = hook.slice(1, -1);
                            break;
                        }
                    }
                }
                const numbered = generatedText
                    .split('\n')
                    .filter((line) => line.trim().match(/^\d+\./))
                    .map((line) => {
                    let content = line.replace(/^\d+\.\s*/, '').trim();
                    if (content.startsWith('"') && content.endsWith('"'))
                        content = content.slice(1, -1);
                    if (content.startsWith("'") && content.endsWith("'"))
                        content = content.slice(1, -1);
                    return content.trim();
                });
                tips = hook ? [hook, ...numbered] : numbered;
            }
            if (tips.length === 0) {
                throw new Error('No se pudieron generar los slides');
            }
            // Extraer descripción/caption
            let description = '';
            const descSection = sections.find((s) => s.toUpperCase().includes('DESCRIPCIÓN') || s.toUpperCase().includes('DESCRIPTION'));
            if (descSection) {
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
