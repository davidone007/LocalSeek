# Desarrollo — Guía para contribuidores

## Estructura del proyecto

```
localmodel/
├── src/
│   ├── App.jsx                 # Componente principal (chat)
│   ├── Message.jsx             # Renderizado de mensajes (Markdown + LaTeX)
│   ├── Settings.jsx            # Modal de configuración
│   ├── Summarizer.jsx          # Modal de resumen
│   ├── ErrorBoundary.jsx       # Manejo de errores
│   ├── config.js               # Configuración del modelo (constante)
│   ├── constants.js            # Constantes globales (timeouts, mensajes, etc)
│   ├── main.jsx                # Punto de entrada React
│   └── styles.css              # Estilos CSS
├── docs/
│   ├── USAGE.md                # Guía de uso
│   └── img/                    # Imágenes/SVGs
├── index.html                  # HTML principal
├── vite.config.mjs             # Configuración de Vite
├── package.json                # Dependencias y scripts
├── .env.example                # Ejemplo de variables de entorno
├── .gitignore                  # Ignorar archivos
└── README.md                   # Documentación principal
```

## Instalación local

```bash
git clone <repo>
cd localmodel
npm install
```

## Desarrollo

```bash
# Inicia el servidor de desarrollo en http://localhost:5173
npm run dev

# Build para producción (output en dist/)
npm run build

# Prevista la build (sirve localmente)
npm run preview
```

## Puntos clave de la arquitectura

### 1. Configuración del modelo (`src/config.js`)
El modelo está fijado como constante. Cambiar el modelo requiere editar `src/config.js` y reiniciar.

```javascript
const MODEL_NAME = 'deepseek-r1:14b'
export default MODEL_NAME
```

### 2. Streaming y lectura de respuestas (`src/App.jsx`)
- Usa `fetch` con `AbortController` para controlar la solicitud.
- Implementa un timeout de 7000ms para evitar cuelgues.
- Lee stream como NDJSON o JSON chunked.
- Limpia la respuesta con `cleanAssistantText()` para eliminar artefactos (e.g., `\boxed{}`).

### 3. Renderizado de mensajes (`src/Message.jsx`)
- Usa `marked` para convertir Markdown a HTML.
- Usa `katex` para renderizar LaTeX (`$...$` y `$$...$$`).
- Reemplaza `<think>...</think>` con un bloque especial traducible.
- **Mejora reciente**: traducción bajo demanda (botón), no automática.

### 4. Constantes y mensajes (`src/constants.js`)
Centraliza strings y valores mágicos para facilitar la i18n y mantenimiento futuros.

### 5. Manejo de errores (`src/ErrorBoundary.jsx`)
Componente de React que captura errores de renderizado y evita que crash toda la app.

## Mejoras implementadas

✅ Config.js simplificada (default export)
✅ CSS formateado y mantenible
✅ Constantes centralizadas
✅ Message.jsx optimizado (memoization, traducción bajo demanda)
✅ Logging con prefijos claros (`[App]`, `[Message]`, etc)
✅ AbortController para cancelar streams
✅ ErrorBoundary para robustez UI
✅ Settings sin duplicados
✅ Debouncing en scroll
✅ Meta tags mejorados en HTML
✅ Responsive design mejorado

## Mejoras pendientes

- [ ] Persistencia del chat history en localStorage
- [ ] Interfaz para cambiar el modelo sin editar código
- [ ] Tests unitarios e integración
- [ ] Dark mode / Light mode toggle
- [ ] Exportar chat como Markdown/JSON
- [ ] Buscar en historial
- [ ] Historial de búsqueda anterior (↑/↓)
- [ ] Auto-reconnect si Ollama cae
- [ ] Soporte para múltiples sessions/conversations
- [ ] Índice de preguntas frecuentes (FAQ)
- [ ] Traducciones i18n (ES/EN/etc)
- [ ] Websockets en lugar de polling para mejor rendimiento

## Variables de entorno

Ver [.env.example](.env.example) para las variables disponibles.

## Testing local

1. Asegúrate de que Ollama está corriendo:
   ```bash
   ollama serve
   ```

2. Descarga el modelo si no lo tienes:
   ```bash
   ollama pull deepseek-r1:14b
   ```

3. Inicia el frontend:
   ```bash
   npm run dev
   ```

4. Abre http://localhost:5173 y prueba streaming, markdown, LaTeX y think blocks.

## Debugging

- Abre DevTools (F12) para ver console logs con prefijos como `[App]`, `[Message]`, `[Summarizer]`.
- Verifica la pestaña Network para inspeccionar requests a `/api/generate`.
- Usa el botón "Configuración" para confirmar el modelo usado.

## Performance

- CSS minificado en build.
- React memoization en Message para evitar renders innecesarios.
- Debouncing en scroll.
- Timeout en streams para evitar resource leaks.

## Contribuyendo

1. Crea una rama para tu feature.
2. Haz cambios siguiendo el estilo existente.
3. Prueba en navegadores modernos (Chrome, Firefox, Safari).
4. Usa prefijos claros en console logs.
5. Actualiza constantes si cambias strings.
6. Envía un PR describiendo los cambios.

---

**Mantener el código limpio y bien documentado es responsabilidad de todos. ¡Gracias!**
