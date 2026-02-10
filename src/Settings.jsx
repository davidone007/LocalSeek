import React from 'react'
import { MODEL_NAME } from './config'

export default function Settings({ open, onClose, onClear }) {
  if (!open) return null
  function copyModel() {
    navigator.clipboard.writeText(MODEL_NAME)
  }

  return (
    <div className="modalOverlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h2>Configuración</h2>
        <p>El frontend usa un modelo fijo y no permite cambiarlo desde la interfaz. Para usar otro modelo, edita el archivo <code>src/config.js</code> y cambia el valor de <code>MODEL_NAME</code>.</p>
        <div className="field">
          <label>Modelo actual</label>
          <div className="row">
            <input value={MODEL_NAME} readOnly />
            <button onClick={copyModel}>Copiar</button>
          </div>
        </div>
        <p className="muted">También asegúrate de que el modelo esté disponible en Ollama (ej: ejecutar <code>ollama pull &lt;modelo&gt;</code> o comprobar en la UI de Ollama).</p>

        <div className="field">
          <label>Acciones</label>
          <div className="row">
            <button className="ghost" onClick={() => { onClear && onClear(); onClose && onClose(); }}>Borrar historial</button>
            <button onClick={onClose}>Cerrar</button>
          </div>
        </div>

        <div className="actions">
          <button className="btn ghost" onClick={onClose}>Cerrar</button>
        </div>
      </div>
    </div>
  )
}
