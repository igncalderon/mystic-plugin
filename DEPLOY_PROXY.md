# Como Desplegar el Proxy (Gratis - 2 minutos)

El plugin necesita un proxy debido a limitaciones de CORS en Figma. Aqui esta como desplegarlo GRATIS en Cloudflare Workers:

## Paso 1: Crear cuenta en Cloudflare (gratis)

1. Ve a: https://dash.cloudflare.com/sign-up
2. Crea una cuenta gratuita
3. Verifica tu email

## Paso 2: Crear el Worker

1. En el dashboard de Cloudflare, ve a **Workers & Pages**
2. Click en **Create Application**
3. Selecciona **Create Worker**
4. Ponle un nombre: `figma-claude-proxy` (o el que quieras)
5. Click **Deploy**

## Paso 3: Editar el codigo

1. Despues de desplegar, click en **Edit Code**
2. **Borra todo** el codigo que aparece
3. **Copia y pega** el contenido del archivo `cloudflare-worker.js`
4. Click en **Save and Deploy**

## Paso 3.1: Configurar la API key en el Worker (recomendado)

1. En el Worker, ve a **Settings → Variables and Secrets**
2. Crea un secret llamado: `OPENAI_API_KEY`
3. Pega tu key real de OpenAI y guarda

Con esto, el plugin no necesita pedir la API key en la UI.

## Paso 4: Copiar la URL

1. Veras algo como: `https://figma-claude-proxy.TU-USUARIO.workers.dev`
2. **Copia esa URL completa**

## Paso 5: Actualizar el plugin

1. Abre el archivo `code.ts` en el plugin
2. Busca la linea que dice: `const PROXY_URL = 'TU_CLOUDFLARE_WORKER_URL_AQUI';`
3. Reemplaza `TU_CLOUDFLARE_WORKER_URL_AQUI` con tu URL
4. Guarda el archivo
5. Ejecuta: `npm run build`
6. Reimporta el plugin en Figma

## Listo!

Ahora el plugin funcionara correctamente.

## Seguridad

- Tu API key vive en un secret del Worker (no en el plugin)
- El proxy solo re-transmite la llamada a OpenAI API
- Evita hardcodear keys en `ui.html` o `code.ts`

## Costos

- Cloudflare Workers: **100% GRATIS** (hasta 100,000 requests/dia)
- Claude API: ~$0.01 por video (pagas solo lo que usas)

## Si tienes problemas

1. Verifica que copiaste bien la URL del worker
2. Asegurate de que el worker este desplegado (boton verde "Deployed")
3. Prueba la URL en tu navegador - deberia responder con "Method not allowed" (es normal)
