import React, { useState, useEffect, useMemo } from 'react'
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import katex from 'katex'
import 'katex/dist/katex.min.css'
import MODEL_NAME from './config'
import { API_ENDPOINT, API_TIMEOUT, KATEX_OPTIONS, ROLES } from './constants'

// Render content with markdown and LaTeX support, and special handling for <think>...</think>
export default function Message({ content = '' }) {
  // Memoize the regex to avoid recreating it on every render
  const THINK_RE = useMemo(() => /<think>([\s\S]*?)<\/think>/gi, [])

  // Extract think blocks
  const parts = useMemo(() => {
    let match
    const result = []
    let lastIndex = 0

    // Reset lastIndex for global regex
    THINK_RE.lastIndex = 0

    while ((match = THINK_RE.exec(content)) !== null) {
      const before = content.slice(lastIndex, match.index)
      if (before) result.push({ type: 'md', text: before })
      result.push({ type: 'think', text: match[1] })
      lastIndex = match.index + match[0].length
    }

    const rest = content.slice(lastIndex)
    if (rest) result.push({ type: 'md', text: rest })

    return result
  }, [content, THINK_RE])

  // Helper to render markdown + inline LaTeX (memoized)
  const renderMarkdownWithMath = useMemo(() => {
    return (text) => {
      const mathBlocks = []
      let counter = 0

      // display math
      let processed = text.replace(/\$\$([\s\S]+?)\$\$/g, (_, expr) => {
        const cleaned = expr.trim().replace(/\\boxed\{([\s\S]*?)\}/g, '$1')
        const html = katex.renderToString(cleaned, { ...KATEX_OPTIONS, displayMode: true })
        const placeholder = `<!--MATH_${counter}-->`
        mathBlocks.push({ placeholder, html })
        counter++
        return placeholder
      })

      // inline math
      processed = processed.replace(/\$([^\$\n]+?)\$/g, (_, expr) => {
        const cleaned = expr.trim().replace(/\\boxed\{([\s\S]*?)\}/g, '$1')
        const html = katex.renderToString(cleaned, { ...KATEX_OPTIONS, displayMode: false })
        const placeholder = `<!--MATH_${counter}-->`
        mathBlocks.push({ placeholder, html })
        counter++
        return placeholder
      })

      const raw = marked.parse(processed || '')
      let final = raw
      for (const mb of mathBlocks) {
        final = final.replace(mb.placeholder, mb.html)
      }

      const sanitized = DOMPurify.sanitize(final, { ADD_TAGS: ['iframe'] })
      return { __html: sanitized }
    }
  }, [])

  function ThinkBlock({ text }) {
    const [translated, setTranslated] = useState(null)
    const [loading, setLoading] = useState(false)
    const [showTranslate, setShowTranslate] = useState(false)

    // Only translate if user explicitly clicks translate button
    async function handleTranslate() {
      if (translated) {
        setShowTranslate(!showTranslate)
        return
      }

      setLoading(true)
      try {
        const prompt = `Traduce al español manteniendo el formato y sin explicaciones:\n\n${text}`
        const controller = new AbortController()
        const resp = await fetch(API_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ model: MODEL_NAME, prompt }),
          signal: controller.signal,
        })

        let out = await resp.text()
        try {
          const json = JSON.parse(out)
          if (json?.text) out = json.text
          if (json?.response) out = typeof json.response === 'string' ? json.response : (json.response.join ? json.response.join('') : JSON.stringify(json.response))
        } catch (e) {
          // leave as-is
        }

        setTranslated(out)
        setShowTranslate(true)
      } catch (e) {
        console.error('[Message] translation error:', e)
        setTranslated(null)
      } finally {
        setLoading(false)
      }
    }

    return (
      <div className="thinkBlock">
        <div className="thinkLabel">
          {ROLES.THINK_LABEL}
          {text && text.trim() && (
            <button
              className="translateBtn"
              onClick={handleTranslate}
              disabled={loading}
              title={translated ? 'Toggle translation' : 'Translate to Spanish'}
            >
              {loading && '⏳'}
              {!loading && translated && showTranslate && '👁️ Original'}
              {!loading && translated && !showTranslate && '👁️ Traducción'}
              {!loading && !translated && '🌐'}
            </button>
          )}
        </div>
        <div className="thinkContent">
          {loading && <div className="muted">Traduciendo…</div>}
          {!loading && (
            <div dangerouslySetInnerHTML={renderMarkdownWithMath((showTranslate && translated) ? translated : text)} />
          )}
        </div>
      </div>
    )
  }

  return (
    <div>
      {parts.map((p, i) => {
        if (p.type === 'think') {
          return <ThinkBlock key={i} text={p.text} />
        }
        return (
          <div key={i} className="mdBlock" dangerouslySetInnerHTML={renderMarkdownWithMath(p.text)} />
        )
      })}
    </div>
  )
}
