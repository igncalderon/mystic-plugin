# 🎯 Guía Rápida - 5 Pasos

## 1️⃣ Importar el Plugin en Figma

1. Abre **Figma Desktop** (debe ser la app de escritorio, no el browser)
2. Menú: **Plugins → Development → Import plugin from manifest...**
3. Navega a la carpeta: `~/Desktop/figma-text-generator-plugin`
4. Selecciona el archivo `manifest.json`
5. ✅ El plugin aparecerá en tu lista

## 2️⃣ Obtener tu API Key de Claude

1. Ve a: **https://console.anthropic.com**
2. Crea cuenta o inicia sesión
3. Click en **API Keys** (menú izquierdo)
4. **Create Key** → Copia la key (empieza con `sk-ant-...`)
5. Guárdala (el plugin la recordará)

💰 **Costo**: ~$0.01 por generación (súper barato)

## 3️⃣ Preparar tu Template en Figma

```
Tu Frame Principal
├─ Imagen (la agregas manual)
└─ Texto ← Renombra esto a: "Slide 1"

Otro Frame
├─ Imagen (la agregas manual)
└─ Texto ← Renombra esto a: "Slide 2"

...etc
```

**Nombres válidos para tus textos:**
- "Slide 1", "Slide 2", "Slide 3"...
- "Tip 1", "Tip 2", "Tip 3"...
- "Consejo 1", "Consejo 2"...

## 4️⃣ Generar Textos

1. En Figma: **Plugins → Development → AI Text Generator for TikTok**
2. Ingresa el tema: *"consejos para estudiar mejor"*
3. Selecciona cuántos slides (5-7)
4. Pega tu API key
5. **Generar Textos** 🚀

⏱️ Tarda ~5 segundos

## 5️⃣ Finalizar tu Video

1. ✅ Los textos se generaron automáticamente
2. Agrega las imágenes manualmente
3. Exporta a PNG/JPG
4. Sube a TikTok

---

## 🔥 Workflow Completo (después de la primera vez)

1. Abre tu template
2. Plugin → Generar textos (5 seg)
3. Agregar imágenes (2 min)
4. Exportar (30 seg)
5. **Total: ~3 minutos por video**

---

## ⚠️ Problemas Comunes

### "No se encontraron nodos de texto"
→ Asegúrate de renombrar tus capas con "Slide", "Tip" o "Consejo"

### "API Error: 401"
→ Tu API key es incorrecta o expiró. Genera una nueva en console.anthropic.com

### No aparece en el menú de plugins
→ Debes usar Figma Desktop (no el browser)
→ Verifica que importaste el manifest.json correcto

---

## 💡 Pro Tips

1. **Guarda tu template** como componente para reutilizar
2. **Usa el mismo tema** con diferentes ángulos:
   - "consejos de productividad para estudiantes"
   - "consejos de productividad para emprendedores"
3. **Batch creation**: Genera 3-4 videos seguidos cambiando solo el tema
4. **Ajusta el prompt** en code.ts si quieres un estilo de texto diferente

---

## 🎨 Personalizar el Estilo de Texto

Edita el archivo `code.ts` línea 23-35 para cambiar:
- Longitud máxima de caracteres
- Tono (formal, casual, gracioso)
- Formato (con emojis, sin emojis, etc.)

Después de editar:
```bash
npm run build
```

Y en Figma: **Reload plugin**

---

## 📞 Siguiente Paso

Si todo funciona, puedes:
- Crear más templates para diferentes nichos
- Ajustar el prompt para tu estilo personal
- Automatizar también las imágenes (buscar plugins de Unsplash/Pexels)

¡Listo para crear contenido en masa! 🚀
