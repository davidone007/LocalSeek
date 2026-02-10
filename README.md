# Deepseek Frontend (para Ollama)

![Hero](/docs/img/hero.svg)

Interfaz local en **React + Vite** para conectar con tu modelo Ollama **`deepseek-r1:14b`** (fijo). La app está diseñada para usarse con Ollama corriendo en la misma máquina y ofrece streaming de respuesta, renderizado de Markdown y LaTeX, y un modal de **Configuración** (no transparente) para ver el nombre del modelo y acciones rápidas.

> Nota: el modelo está fijado en `src/config.js`. Si deseas usar otro modelo, edita `src/config.js` y reinicia la aplicación.

## Capturas

![Chat](/docs/img/chat-screenshot.svg)

![Modal de configuración](/docs/img/config-modal.svg)

## Qué incluye (resumen de novedades)

- Modelo fijo: **`deepseek-r1:14b`** (no seleccionable desde UI).
- Streaming: las respuestas se muestran token a token en tiempo real.
- Renderizado Markdown y LaTeX: puedes enviar mensajes con **Markdown** y expresiones en LaTeX (inline `$...$` y display `$$...$$`) y se renderizarán correctamente.
- Think tags: si el modelo devuelve etiquetas `<think>...</think>`, se muestran como un bloque especial con la etiqueta **"Pensamiento"** en español.
- Modal de Configuración sólido (no transparente), con opción de copiar el nombre del modelo y borrar historial.
- Etiquetas de rol en español: el asistente aparece como **"Asistente"** y el usuario como **"Tú"**.

## Requisitos
- Node.js (v16+ recomendado)
- Ollama corriendo en la máquina (`http://localhost:11434`) y el modelo `deepseek-r1:14b` disponible
  - Para asegurarte, puedes ejecutar: `ollama pull deepseek-r1:14b` o comprobar la UI de Ollama.

## Instalación y ejecución
1. Instala dependencias:

   npm install

2. Inicia el servidor de desarrollo:

   npm run dev

3. Abre en el navegador la URL que indique Vite (por defecto `http://localhost:5173`).

## Uso y ejemplos

- En la caja de texto escribe tu mensaje y pulsa **Enviar** (o Enter). Para saltos de línea usa Shift+Enter.

- Ejemplo con Markdown y LaTeX (pégalo tal cual):

```
Hola, puedes calcular esto?

<think>Estoy analizando las operaciones</think>

Calcula $2 + 2$ y muestra la fórmula:

$$
2 + 2 = 4
$$
```

- El tag `<think>...</think>` se mostrará como un bloque de "Pensamiento" y el contenido de Markdown/LaTeX dentro de él será renderizado.

## Cómo prueba directa (curl)

Haz una petición POST al endpoint de Ollama (el frontend usa `/api/generate` proxiado por Vite):

```bash
curl -s -X POST "http://localhost:11434/api/generate" -H "Content-Type: application/json" -d '{"model":"deepseek-r1:14b","prompt":"Hola, resume esto"}'
```

El servidor puede devolver texto completo o una secuencia (stream) de JSON; el frontend soporta ambas modalidades.

## Notas de producción
- No uses el proxy de Vite en producción; crea un backend que reenvíe las solicitudes a Ollama de forma segura.
- Añadir autenticación y control de acceso cuando sea necesario.

---

Si quieres, añado instrucciones para desplegar con un pequeño backend Node/Express (proxy seguro) y guardo el historial en localStorage para que persista entre sesiones.