# AI Text Generator para TikTok - Plugin de Figma

Plugin de Figma que genera textos automaticamente usando Claude AI para tus slideshows de TikTok.

## Instalacion Rapida (3 pasos)

### 1. Desplegar el Proxy (2 minutos - GRATIS)

Debido a limitaciones de Figma, necesitas un servidor proxy simple. Es 100% gratuito y tarda 2 minutos:

**Lee las instrucciones completas en: `DEPLOY_PROXY.md`**

Resumen:
1. Crea cuenta en Cloudflare (gratis): https://dash.cloudflare.com/sign-up
2. Crea un Worker y pega el codigo de `cloudflare-worker.js`
3. Copia la URL del worker (ej: `https://figma-claude-proxy.TU-USUARIO.workers.dev`)

### 2. Configurar el Plugin

1. Abre `code.ts`
2. Linea 5: Reemplaza `TU_CLOUDFLARE_WORKER_URL_AQUI` con tu URL del worker
3. Guarda y compila:
```bash
cd ~/Desktop/figma-text-generator-plugin
npm install
npm run build
```

### 3. Importar en Figma

1. Abre Figma Desktop
2. **Plugins → Development → Import plugin from manifest...**
3. Selecciona el archivo `manifest.json`

Listo!

---

## Como Usar

### Preparar tu template

1. Crea tu diseno de slideshow en Figma (frames de 1080x1920)
2. Agrega capas de texto
3. **IMPORTANTE**: Renombra tus capas de texto:
   - "Slide 1", "Slide 2", "Slide 3"...
   - O "Tip 1", "Tip 2", "Tip 3"...

### Generar textos

1. Ejecuta el plugin: **Plugins → Development → AI Text Generator for TikTok**
2. Ingresa:
   - Tema: "consejos para aumentar productividad"
   - Numero de slides: 6
   - Tu API key de Claude (https://console.anthropic.com)
3. Click **Generar Textos**

Los textos se generaran automaticamente en tus capas!

---

## Costos

- **Cloudflare Workers**: 100% GRATIS (hasta 100,000 requests/dia)
- **Claude API**: ~$0.01-0.03 por video (muy barato)
- **Total por 100 videos**: ~$2 USD

---

## Troubleshooting

### "Debes configurar el PROXY_URL primero"
- Edita `code.ts` linea 5 y pon tu URL de Cloudflare Worker
- Ejecuta `npm run build`
- Reimporta el plugin

### "No se encontraron nodos de texto"
- Asegurate de renombrar tus capas con "Slide", "Tip" o "Consejo"
- O selecciona los frames antes de ejecutar el plugin

### "API Error: 401"
- Verifica que tu API key de Claude sea correcta
- Genera una nueva en https://console.anthropic.com

### "Network error"
- Verifica que tu Cloudflare Worker este desplegado
- Prueba la URL del worker en tu navegador (deberia responder algo)

---

## Seguridad

- Tu API key NUNCA se almacena en el proxy
- El proxy solo retransmite la llamada a Claude API
- Todo el codigo es open source y auditable

---

## Desarrollo

### Watch mode
```bash
npm run watch
```

Luego en Figma: **Plugins → Development → Reload plugin**

---

## Personalizacion

### Cambiar el prompt

Edita `code.ts` linea 23 para cambiar el estilo de los textos generados.

### Usar OpenAI en vez de Claude

1. Modifica `cloudflare-worker.js` para llamar a OpenAI API
2. Actualiza el formato del request
3. Redespliega el worker

---

## Workflow Completo

1. Abre tu template
2. Ejecuta plugin → Genera textos (5 seg)
3. Agrega imagenes manualmente (2 min)
4. Exporta frames (30 seg)
5. **Total: ~3 minutos por video**

vs. 20+ minutos haciendolo manual!

---

## Archivos Importantes

- `code.ts` - Logica del plugin
- `ui.html` - Interfaz visual
- `cloudflare-worker.js` - Codigo del proxy
- `DEPLOY_PROXY.md` - Instrucciones para desplegar el proxy
- `GUIA_RAPIDA.md` - Tutorial paso a paso
- `EJEMPLO_TEMPLATE.md` - Como disenar tu template

---

## Soporte

Si algo no funciona:
1. Revisa `DEPLOY_PROXY.md` y verifica que el proxy este bien configurado
2. Abre la consola de Figma (Help → Toggle Developer Console) y busca errores
3. Verifica que tengas creditos en tu cuenta de Claude

---

Creado para automatizar la creacion de contenido en TikTok.
