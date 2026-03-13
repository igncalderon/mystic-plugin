# Actualización del Worker - Soporte para Anthropic

## Nuevas Variables de Entorno

Tu Cloudflare Worker ahora soporta tanto OpenAI como Anthropic. Necesitas configurar las siguientes variables de entorno en tu Worker:

### 1. OpenAI API Key (ya configurada)
- Variable: `OPENAI_API_KEY`
- Valor: Tu API key de OpenAI (sk-proj-...)

### 2. Anthropic API Key (NUEVA)
- Variable: `ANTHROPIC_API_KEY`
- Valor: Tu API key de Anthropic (sk-ant-api03-...)

## Cómo agregar la variable de Anthropic en Cloudflare

1. Ve a tu panel de Cloudflare Workers
2. Selecciona tu Worker existente
3. Ve a "Settings" → "Variables"
4. Haz clic en "Add variable"
5. Agrega:
   - Variable name: `ANTHROPIC_API_KEY`
   - Value: Tu API key de Anthropic
   - Haz clic en "Encrypt" para mantenerla segura
6. Guarda los cambios

## Actualizar el código del Worker

1. Reemplaza todo el contenido de tu Worker con el nuevo código de `cloudflare-worker.js`
2. Haz clic en "Save and Deploy"

## Cambios principales

- **Nuevo parámetro `provider`**: El plugin ahora envía "openai" o "anthropic"
- **Soporte para Claude 3.5 Haiku**: El modelo más rápido y eficiente de Anthropic (claude-3-5-haiku-20241022)
- **Hashtags en minúsculas**: Ahora todos los hashtags se fuerzan a minúsculas automáticamente
- **Mismo prompt para ambos modelos**: Consistencia en la generación de contenido

## Prueba rápida

1. En el plugin de Figma, selecciona "Anthropic (Claude 3.5 Haiku)" del dropdown
2. Genera contenido normalmente
3. Verifica que los hashtags estén en minúsculas
4. Prueba también con OpenAI para asegurar compatibilidad

## Notas

- Si no configuras `ANTHROPIC_API_KEY`, solo OpenAI funcionará
- Ambos modelos usan el mismo prompt y generan contenido similar
- Claude 3.5 Haiku (lanzado Nov 2024) es el modelo más rápido de Anthropic - ideal para contenido de redes sociales
- GPT-4o es más costoso pero Claude 3.5 Haiku ofrece excelente relación calidad/precio/velocidad

## Troubleshooting

Si ves error "Missing Anthropic API key":
- Verifica que configuraste la variable `ANTHROPIC_API_KEY` en Cloudflare
- Asegúrate de que el Worker se haya desplegado correctamente después de agregar la variable
- Revisa que la API key de Anthropic sea válida y empiece con "sk-ant-api"