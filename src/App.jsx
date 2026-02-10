import React, { useState, useRef } from 'react'
import MODEL_NAME from './config'
import Settings from './Settings'
import Message from './Message'

function formatTime(d = new Date()) {
  return new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function App() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const bottomRef = useRef(null)

  function scrollToBottom() {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const send = async () => {
    if (!input.trim()) return
    const prompt = input
    const userMsg = { role: 'user', content: prompt, time: formatTime(), id: Date.now() + '-u' }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    // Create an empty assistant message that we'll update while streaming
    const assistantId = Date.now() + '-a' + Math.random().toString(36).slice(2)
    const assistantMsg = { role: 'assistant', content: '', time: formatTime(), id: assistantId, streaming: true }
    setMessages(prev => [...prev, assistantMsg])
    scrollToBottom()

    try {
      const resp = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: MODEL_NAME, prompt })
      })

      // If the response has a readable stream, parse it as NDJSON or chunked JSON
      if (resp.body && typeof resp.body.getReader === 'function') {
        const reader = resp.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ''

        while (true) {
          const { value, done } = await reader.read()
          if (done) break
          buffer += decoder.decode(value, { stream: true })

          // Process lines
          const lines = buffer.split(/\n+/)
          // Keep the last partial line in buffer
          buffer = lines.pop()

          for (const line of lines) {
            const trimmed = line.trim()
            if (!trimmed) continue
            try {
              const obj = JSON.parse(trimmed)
              // If the stream reports an error, show it and open settings
              if (obj.error) {
                const errMsg = obj.error || 'Error en la generación'
                setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, content: errMsg, streaming: false, time: formatTime() } : m))
                setShowSettings(true)
                continue
              }
              // Ollama streaming: { response: 'token', done: false }
              if (typeof obj.response === 'string') {
                const token = obj.response
                setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, content: (m.content || '') + token } : m))
                scrollToBottom()
              }
              if (obj.done) {
                // finalize
                setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, streaming: false, time: formatTime() } : m))
              }
            } catch (e) {
              // Not JSON — append raw
              setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, content: (m.content || '') + trimmed } : m))
              scrollToBottom()
            }
          }
        }

        // Process any remaining partial buffer
        if (buffer && buffer.trim()) {
          try {
            const obj = JSON.parse(buffer)
            if (typeof obj.response === 'string') {
              setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, content: (m.content || '') + obj.response, streaming: !obj.done, time: formatTime() } : m))
            }
            if (obj.done) {
              setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, streaming: false, time: formatTime() } : m))
            }
          } catch (e) {
            setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, content: (m.content || '') + buffer } : m))
          }
        }
      } else {
        // Fallback: non-streaming response
        let text = await resp.text()
        try {
          const json = JSON.parse(text)
          if (json?.text) text = json.text
          if (json?.error) text = json.error
        } catch (e) {
          // leave as-is
        }

        if (/model.*not found/i.test(text) || /model .* not found/i.test(text)) {
          text += '\n\n⚠️ El modelo no existe en Ollama. Abre Configuración para ver el nombre usado.'
          setShowSettings(true)
        }

        setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, content: text, streaming: false, time: formatTime() } : m))
      }
    } catch (err) {
      setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, content: 'Error: ' + err.message, streaming: false, time: formatTime() } : m))
    } finally {
      setLoading(false)
      setTimeout(scrollToBottom, 120)
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (!loading) send()
    }
  }

  return (
    <div className="app beautiful">
      <header className="header">
        <div className="brand">
          <div className="logo">🤖</div>
          <div>
            <h1>Deepseek — Frontend</h1>
            <div className="subtitle">Interfaz local para Ollama</div>
          </div>
        </div>

        <div className="headerActions">
          <div className="chip">Modelo: <strong>{MODEL_NAME}</strong></div>
          <button className="btn ghost" onClick={() => setShowSettings(true)}>Configuración</button>
        </div>
      </header>

      <main className="chat">
        {messages.map((m, i) => (
          <div key={m.id || i} className={"msg " + (m.role === 'user' ? 'user' : 'assistant')}>
            <div className="avatar">{m.role === 'user' ? '🙂' : '🧠'}</div>
            <div className={"bubble " + (m.streaming ? 'streaming' : '')}>
              <div className="meta">
                <span className="role">{m.role === 'user' ? 'Tú' : 'Asistente'}</span>
                <span className="time">{m.time}</span>
              </div>
              <div className="content">
                <Message content={m.content} />
                {m.streaming && <span className="cursor">▍</span>}
              </div>
            </div>
          </div>
        ))}

        {loading && <div className="status">Generando...</div>}
        <div ref={bottomRef} />
      </main>

      <footer className="composer">
        <textarea value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKeyDown} placeholder="Escribe tu mensaje... (Enter para enviar, Shift+Enter para nueva línea)" rows={3} />
        <div className="composerActions">
          <button className="btn" onClick={send} disabled={loading}>Enviar</button>
        </div>
      </footer>

      <Settings open={showSettings} onClose={() => setShowSettings(false)} onClear={() => setMessages([])} />
    </div>
  )
}

export default App
