# Ollama Model Loader — Frontend

![Hero](/docs/img/hero.svg)

Interfaz web moderna en **React + Vite** para interactuar con cualquier modelo **Ollama** de forma local. En este ejemplo está configurado con **`deepseek-r1:1.5b`**, pero puedes usar cualquier modelo que tengas disponible en Ollama (como `llama2`, `mistral`, `neural-chat`, `deepseek-r1:14b`, etc.).

## ✨ Características principales

- **📡 Streaming en vivo**: respuestas token-a-token en tiempo real.
- **📝 Markdown + LaTeX**: renderizado completo de expresiones matemáticas (inline `$...$` y display `$$...$$`).
- **🧠 Bloques de pensamiento**: etiquetas `<think>...</think>` renderizadas como bloques especiales con traducción bajo demanda.
- **📋 Resumidor de texto**: modal integrado para resumir textos largos.
- **⚙️ Configurable**: cambia el modelo editando [`src/config.js`](src/config.js).
- **🎨 Interfaz hermosa**: tema oscuro moderno con gradientes y glassmorphism.
- **📱 Responsivo**: funciona en desktop, tablet y móvil.
- **🛡️ Robusto**: manejo de errores, timeouts inteligentes y cancelación de streams.
- **🌍 Español**: etiquetas y mensajes completamente en español.

## 📋 Requisitos

- **Node.js** 16+ (recomendado 18+)
- **Ollama** corriendo localmente en `http://localhost:11434`
- **Un modelo Ollama** instalado (ejemplos: `deepseek-r1:1.5b`, `deepseek-r1:14b`, `llama2`, `mistral`, `neural-chat`, `orca-mini`)

### Verificar modelos disponibles

```bash
ollama list

# Si no tienes un modelo, instálalo:
ollama pull deepseek-r1:1.5b
# o:
ollama pull llama2
ollama pull mistral
```

## 🚀 Instalación y uso rápido

```bash
# 1. Instalar dependencias
npm install

# 2. Iniciar servidor de desarrollo
npm run dev

# 3. Abre en el navegador
http://localhost:5173
```

## ⚙️ Cambiar modelo

Edita el archivo [`src/config.js`](src/config.js) y cambia `MODEL_NAME`:

```javascript
export const MODEL_NAME = 'deepseek-r1:1.5b';  // Cambia esto a tu modelo preferido
```

**Ejemplos de modelos populares:**
- `deepseek-r1:1.5b` — Modelo rápido para respuestas (actual)
- `deepseek-r1:14b` — Versión completa, más lenta pero potente
- `llama2` — Modelo versátil y eficiente
- `mistral` — Rápido y de alta calidad
- `neural-chat` — Optimizado para conversación
- `orca-mini` — Compacto e inteligente
- `phi` — Extremadamente ligero
- Cualquier modelo que tengas en `ollama list`

Después de cambiar, **reinicia el servidor** (`npm run dev`).

## 📖 Documentación

- [**USAGE.md**](docs/USAGE.md) — Guía detallada de uso y ejemplos.
- [**DEVELOPMENT.md**](DEVELOPMENT.md) — Guía para desarrolladores (arquitectura, mejoras pendientes, etc).

## 🎨 Capturas

(Pendiente de actualizar con nuevas capturas)

## 🏗️ Estructura del proyecto

```
src/
├── App.jsx                 // Componente principal (chat)
├── Message.jsx             // Renderizado de mensajes
├── Summarizer.jsx          // Modal de resumen
├── Settings.jsx            // Panel de configuración
├── ErrorBoundary.jsx       // Captura de errores
├── config.js               // Configuración del modelo (edita aquí!)
├── constants.js            // Constantes globales
├── style.css               // Estilos
├── main.jsx                // Punto de entrada
└── index.html              // HTML base

docs/
├── USAGE.md               // Guía de uso
└── img/
    └── hero.svg           // Imagen del hero
```

## 🔧 Scripts disponibles

```bash
npm run dev       # Inicia servidor de desarrollo con HMR
npm run build     # Compila para producción
npm run preview   # Previsualiza build de producción
npm run lint      # Ejecuta ESLint (si está configurado)
```

## 🐛 Solución de problemas

### "Error: Cannot connect to Ollama"
- Asegúrate de que Ollama está ejecutándose: `ollama serve`
- Verifica que está en `http://localhost:11434`
- En `vite.config.mjs`, el proxy `/api/*` debe apuntar a `http://localhost:11434`

### "Model not found: [nombre]"
- Instala el modelo: `ollama pull [nombre]`
- Verifica con `ollama list`
- Cambia `MODEL_NAME` en [`src/config.js`](src/config.js)

### La interfaz se queda cargando
- El modelo está procesando (puede tardar minutos en respuestas largas)
- Revisa la consola del navegador (F12) para errores
- Si se queda indefinidamente, comprueba Ollama con: `curl http://localhost:11434/api/generate`

### Timeout en respuestas
- Aumenta `API_TIMEOUT` en [`src/constants.js`](src/constants.js) (en ms, default 7000)
- Usa un modelo más pequeño (ej: `mistral` en lugar de `deepseek-r1:14b`)

## 📦 Tecnologías

- **React 18** — Interfaz de usuario
- **Vite 5** — Build tool y servidor de desarrollo
- **Marked** — Parser de Markdown
- **KaTeX** — Renderizado de LaTeX
- **DOMPurify** — Sanitización de HTML
- **CSS Vanilla** — Sin dependencias de estilos

## 🤝 Contribuciones

Este es un proyecto educativo. Siéntete libre de hacer fork, modificar y adaptar.

## 📄 Licencia

MIT

---

**¿Primera vez?** Lee [DEVELOPMENT.md](DEVELOPMENT.md) para entender la arquitectura.

**¿Necesitas ayuda?** Revisa [USAGE.md](docs/USAGE.md) para ejemplos de uso.
