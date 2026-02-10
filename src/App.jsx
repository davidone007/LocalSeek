import React, { useState, useRef } from 'react'
import MODEL_NAME from './config'
import Settings from './Settings'
import Summarizer from './Summarizer'
import Message from './Message'
import { API_ENDPOINT, API_TIMEOUT, MESSAGES, ROLES, SCROLL_DELAY, SCROLL_BEHAVIOR } from './constants'

function formatTime(d = new Date()) {
  return new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function App() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [showSummarizer, setShowSummarizer] = useState(false)
  const bottomRef = useRef(null)
  const lastScrollTimeRef = useRef(0)

  function scrollToBottom() {
    // Debounce scroll to avoid excessive updates
    const now = Date.now()
    if (now - lastScrollTimeRef.current < 50) return
    lastScrollTimeRef.current = now

    bottomRef.current?.scrollIntoView({ behavior: SCROLL_BEHAVIOR })
  }

  // Clean assistant text: remove JSON headers, \boxed{}, square brackets wrapping formulas, non-Latin chars in think blocks,
  // collapse broken words and normalize whitespace to produce a readable Spanish output.
  function cleanAssistantText(raw) {
    if (!raw) return raw
    let text = String(raw)

    // Remove leading/trailing JSON-like lines that sometimes appear in the stream
    text = text.replace(/^\s*\{[^\n]*"model"[^}]*\}\s*$/gm, '')
    text = text.replace(/^\s*\{[^\n]*\}\s*$/gm, '')

    // Remove surrounding square brackets when they only wrap math or boxed content e.g. [\boxed{4}] -> \boxed{4}
    text = text.replace(/\[\s*\\boxed\{([\s\S]*?)\}\s*\]/g, '$1')
    text = text.replace(/\[\s*([^\]]*?)\s*\]/g, '$1')

    // Remove \boxed{...}
    text = text.replace(/\\boxed\{([\s\S]*?)\}/g, '$1')

    // Clean <think> blocks: remove CJK characters and collapse internal whitespace
    text = text.replace(/<think>([\s\S]*?)<\/think>/gi, (_, inner) => {
      // remove CJK/han characters
      let cleanInner = inner.replace(/\p{Script=Han}+/gu, '')
      // collapse many small token splits like "de clar ación" into "declaración"
      // join single-letter or small-fragment runs (heuristic)
      cleanInner = cleanInner.replace(/([A-Za-zÁÉÍÓÚÑáéíóúñ])\s+(?=[A-Za-zÁÉÍÓÚÑáéíóúñ])/g, '$1')
      // normalize whitespace
      cleanInner = cleanInner.replace(/\s+/g, ' ').trim()
      return `<think>${cleanInner}</think>`
    })

    // Collapse multiple spaces/newlines
    text = text.replace(/[ \t]+/g, ' ').replace(/\n{2,}/g, '\n\n').trim()

    return text
  }

  const send = async () => {
    if (!input.trim()) return
    const prompt = input
    const userMsg = { role: 'user', content: prompt, time: formatTime(), id: Date.now() + '-u' }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    const assistantId = Date.now() + '-a' + Math.random().toString(36).slice(2)
    const assistantMsg = { role: 'assistant', content: '', time: formatTime(), id: assistantId, streaming: true }
    setMessages(prev => [...prev, assistantMsg])
    scrollToBottom()

    const controller = new AbortController()
    try {
      const resp = await fetch(API_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: MODEL_NAME, prompt }),
        signal: controller.signal
      })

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
              console.warn('[App] stream idle timeout, aborting and finalizing')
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
                  const errMsg = obj.error || 'Error en la generación'
                  setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, content: errMsg, streaming: false, time: formatTime() } : m))
                  setShowSettings(true)
                  continue
                }

                if (obj.model) {
                  setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, model: obj.model } : m))
                }

                if (typeof obj.response === 'string') {
                  const token = obj.response
                  setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, content: (m.content || '') + token } : m))
                  scrollToBottom()
                }

                if (obj.done) {
                  setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, content: cleanAssistantText(m.content), streaming: false, time: formatTime() } : m))
                }
              } catch (e) {
                setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, content: (m.content || '') + trimmed } : m))
                scrollToBottom()
              }
            }
          }

          // Process remaining buffer
          if (buffer && buffer.trim()) {
            try {
              const obj = JSON.parse(buffer)
              if (typeof obj.response === 'string') {
                setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, content: (m.content || '') + obj.response } : m))
              }
              setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, content: cleanAssistantText(m.content), streaming: false, time: formatTime(), model: obj.model || m.model } : m))
            } catch (e) {
              setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, content: cleanAssistantText((m.content || '') + buffer), streaming: false, time: formatTime() } : m))
            }
          } else {
            setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, content: cleanAssistantText(m.content), streaming: false, time: formatTime() } : m))
          }
        } catch (err) {
          console.error('[App] stream read error:', err)
          setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, content: cleanAssistantText(m.content), streaming: false, time: formatTime() } : m))
        } finally {
          try { if (reader && typeof reader.cancel === 'function') await reader.cancel() } catch (e) { /* ignore */ }
          try { controller.abort() } catch (e) { /* ignore */ }
        }
      } else {
        // Fallback: non-streaming response
        let text = await resp.text()
        let modelUsed = undefined
        try {
          const json = JSON.parse(text)
          if (json?.text) text = json.text
          if (json?.error) text = json.error
          if (json?.model) modelUsed = json.model
        } catch (e) {
          // leave as-is
        }

        text = cleanAssistantText(text)

        if (/model.*not found/i.test(text)) {
          text += '\n\n⚠️ ' +MESSAGES.ERROR_MODEL_NOT_FOUND
          setShowSettings(true)
        }

        setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, content: text, streaming: false, time: formatTime(), model: modelUsed } : m))
      }
    } catch (err) {
      const msg = err && err.name === 'AbortError' ? MESSAGES.FINALIZED_TIMEOUT : ('Error: ' + (err && err.message ? err.message : err))
      console.error('[App] fetch error:', err)
      setMessages(prev => prev.map(m => m.id === assistantId ? { ...m, content: msg, streaming: false, time: formatTime() } : m))
    } finally {
      setLoading(false)
      setTimeout(scrollToBottom, SCROLL_DELAY)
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
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button className="btn ghost" onClick={() => setShowSummarizer(true)}>Resumidor</button>
            <button className="btn ghost" onClick={() => setShowSettings(true)}>Configuración</button>
          </div>
        </div>
      </header>

      <main className="chat">
        {messages.map((m, i) => (
          <div key={m.id || i} className={"msg " + (m.role === 'user' ? 'user' : 'assistant')}>
            <div className="avatar">{m.role === 'user' ? '🙂' : '🧠'}</div>
            <div className={"bubble " + (m.streaming ? 'streaming' : '')}>
              <div className="meta">
                <span className="role">{m.role === 'user' ? ROLES.USER : ROLES.ASSISTANT}</span>
                <span className="time">{m.time}</span>
                {m.model && <span className="modelBadge">{m.model}</span>}
              </div>
              <div className="content">
                <Message content={m.content} />
                {m.streaming && <span className="cursor">▍</span>}
              </div>
            </div>
          </div>
        ))}

        {loading && <div className="status">{MESSAGES.GENERATING}</div>}
        <div ref={bottomRef} />
      </main>

      <footer className="composer">
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={MESSAGES.COMPOSING_HINT}
          rows={3}
        />
        <div className="composerActions">
          <button className="btn" onClick={send} disabled={loading}>Enviar</button>
        </div>
      </footer>

      <Settings open={showSettings} onClose={() => setShowSettings(false)} onClear={() => setMessages([])} />
      <Summarizer
        open={showSummarizer}
        onClose={() => setShowSummarizer(false)}
        onSummarize={(summary, original) => {
          const preview = (original || '').slice(0, 400) + ((original || '').length > 400 ? '... (truncado)' : '')
          const userMsg = { role: 'user', content: `[Resumidor] Texto original:\n${preview}`, time: formatTime(), id: Date.now() + '-u' }
          const aiMsg = { role: 'assistant', content: summary, time: formatTime(), id: Date.now() + '-a' }
          setMessages(prev => [...prev, userMsg, aiMsg])
          setTimeout(scrollToBottom, SCROLL_DELAY)
        }}
      />
    </div>
  )
}

export default App
