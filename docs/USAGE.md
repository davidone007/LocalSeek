# USAGE — Llamadas a Ollama

El frontend hace POST a `/api/generate` (proxy de Vite) con JSON del tipo:

{
  "model": "deepseek-r1:14b",
  "prompt": "Tu texto aquí"
}

> Nota: el nombre del modelo está fijado en `src/config.js`. Si necesitas usar otro modelo, edita ese archivo y asegúrate de que el modelo exista en Ollama.

> El frontend renderiza Markdown y expresiones LaTeX (KaTeX). Si el modelo devuelve bloques `<think>...</think>`, se mostrarán como "Pensamiento" en la UI.

Ejemplo con curl (si quieres probar directamente contra Ollama):

curl -s -X POST "http://localhost:11434/api/generate" -H "Content-Type: application/json" -d '{"model":"deepseek-r1:14b","prompt":"Hola, resume esto"}'

Respuesta típica: el servidor puede devolver texto completo o transmitir una secuencia de objetos JSON (NDJSON) durante la generación. El frontend soporta streaming y mostrará los tokens a medida que lleguen.

Notas:
- En desarrollo usamos la configuración del servidor de Vite para evitar CORS.
- Para producción implementa un backend que reenvíe las peticiones de forma segura.
