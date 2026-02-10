// Application constants

// API configuration
export const API_ENDPOINT = "/api/generate";
export const API_TIMEOUT = 7000; // milliseconds

// UI messages
export const MESSAGES = {
  GENERATING: "Generando...",
  TRANSLATING: "Traduciendo pensamiento…",
  FINALIZED_TIMEOUT: "Finalizó por timeout",
  ERROR_MODEL_NOT_FOUND:
    "El modelo no existe en Ollama. Abre Configuración para ver el nombre usado.",
  ERROR_SUMMARIZE: "Error al resumir: ",
  ERROR_STREAM: "Error en la conexión de streaming.",
  COMPOSING_HINT:
    "Escribe tu mensaje... (Enter para enviar, Shift+Enter para nueva línea)",
};

// Roles display
export const ROLES = {
  USER: "Tú",
  ASSISTANT: "Asistente",
  THINK_LABEL: "Pensamiento",
};

// Scroll behavior
export const SCROLL_DELAY = 120; // milliseconds
export const SCROLL_BEHAVIOR = "smooth";

// Modal widths (responsive)
export const MODAL_WIDTH_DESKTOP = "460px";
export const MODAL_WIDTH_MOBILE = "92vw";

// Markdown/LaTeX options
export const KATEX_OPTIONS = {
  throwOnError: false,
};
