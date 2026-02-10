import React, { useState } from 'react'
import MODEL_NAME from './config'
import { API_ENDPOINT, API_TIMEOUT, MESSAGES } from './constants'

export default function Summarizer({ open, onClose, onSummarize }) {
  const [text, setText] = useState('')
  const [length, setLength] = useState('normal')
  const [loading, setLoading] = useState(false)

  if (!open) return null

  async function handleSummarize() {
    if (!text.trim()) return
    setLoading(true)
    try {
      const prompt = `Resume el siguiente texto en estilo ${length} en español:\n\n${text}`
      const controller = new AbortController()
      const resp = await fetch(API_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: MODEL_NAME, prompt }),
        signal: controller.signal
      })

      if (!resp.ok) {
        const errText = await resp.text()
        throw new Error(errText || `${resp.status} ${resp.statusText}`)
      }

      // If response is a stream, read it progressively
      let out = ''
      if (resp.body && typeof resp.body.getReader === 'function') {
        const reader = resp.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ''
        try {
          while (true) {
            const readPromise = reader.read()
            const timeoutPromise = new Promise(resolve => setTimeout(() => resolve({ timeout: true }), API_TIMEOUT))
            const res = await Promise.race([readPromise, timeoutPromise])

            if (res && res.timeout) {
              console.warn('[Summarizer] stream idle timeout, aborting and finalizing')
              try { controller.abort() } catch (e) { /* ignore */ }
              break
            }

            const { value, done } = res
            if (done) break
            buffer += decoder.decode(value, { stream: true })

            const lines = buffer.split(/\n+/)
            buffer = lines.pop()
            for (const line of lines) {
              const trimmed = line.trim()
              if (!trimmed) continue
              try {
                const obj = JSON.parse(trimmed)
                if (obj.error) {
                  throw new Error(obj.error)
                }
                if (typeof obj.response === 'string') {
                  out += obj.response
                } else if (typeof obj.text === 'string') {
                  out += obj.text
                }
              } catch (e) {
                out += trimmed
              }
            }
          }

          if (buffer && buffer.trim()) {
            try {
              const obj = JSON.parse(buffer)
              if (obj.error) throw new Error(obj.error)
              if (typeof obj.response === 'string') out += obj.response
              else if (typeof obj.text === 'string') out += obj.text
            } catch (e) {
              out += buffer
            }
          }
        } catch (err) {
          console.error('[Summarizer] stream read error:', err)
          // fallback: try to consume remaining text
          try {
            const rest = await reader.read()
            if (rest && rest.value) out += decoder.decode(rest.value)
          } catch (e) { /* ignore */ }
        } finally {
          try { if (reader && typeof reader.cancel === 'function') await reader.cancel() } catch (e) { /* ignore */ }
          try { controller.abort() } catch (e) { /* ignore */ }
        }
      } else {
        out = await resp.text()
        try {
          const json = JSON.parse(out)
          if (json?.text) out = json.text
          if (json?.response) out = typeof json.response === 'string' ? json.response : (json.response.join ? json.response.join('') : JSON.stringify(json.response))
        } catch (e) {
          // keep as-is
        }
      }

      onSummarize?.(out, text)
      setText('')
      onClose?.()
    } catch (err) {
      alert(MESSAGES.ERROR_SUMMARIZE + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modalOverlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h2>Resumidor de texto</h2>
        <p className="muted">Pega el texto que quieres resumir y selecciona la longitud del resumen.</p>

        <div className="field">
          <label>Texto a resumir</label>
          <textarea value={text} onChange={e => setText(e.target.value)} rows={8} style={{ width: '100%', padding: 10, borderRadius: 8, background: 'transparent', border: '1px solid rgba(255,255,255,0.04)', color: 'inherit' }} />
        </div>

        <div className="field">
          <label>Longitud</label>
          <div className="row">
            <select value={length} onChange={e => setLength(e.target.value)} style={{ padding: 8, borderRadius: 8, background: 'transparent', border: '1px solid rgba(255,255,255,0.04)', color: 'inherit' }}>
              <option value="breve">Breve</option>
              <option value="normal">Normal</option>
              <option value="detallado">Detallado</option>
            </select>
            <button onClick={handleSummarize} disabled={loading} className="btn">{loading ? 'Resumiendo...' : 'Resumir'}</button>
          </div>
        </div>

        <div className="actions">
          <button className="btn ghost" onClick={onClose}>Cerrar</button>
        </div>
      </div>
    </div>
  )
}
