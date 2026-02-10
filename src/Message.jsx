import React from 'react'
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import katex from 'katex'
import 'katex/dist/katex.min.css'

// Render content with markdown and LaTeX support, and special handling for <think>...</think>
export default function Message({ content = '' }) {
  // Replace <think>...</think> tags with a placeholder token we can style
  const THINK_RE = /<think>([\s\S]*?)<\/think>/gi

  // First, extract think blocks
  let idx = 0
  const parts = []
  let lastIndex = 0
  let match
  while ((match = THINK_RE.exec(content)) !== null) {
    const before = content.slice(lastIndex, match.index)
    if (before) parts.push({ type: 'md', text: before })
    parts.push({ type: 'think', text: match[1] })
    lastIndex = match.index + match[0].length
    idx++
  }
  const rest = content.slice(lastIndex)
  if (rest) parts.push({ type: 'md', text: rest })

  // Helper to render markdown + inline LaTeX
  function renderMarkdownWithMath(text) {
    // Replace $$...$$ (display math) and $...$ (inline) with katex HTML
    // To avoid interfering with marked, we'll replace math with placeholders
    const mathBlocks = []
    let counter = 0

    // display math
    text = text.replace(/\$\$([\s\S]+?)\$\$/g, (_, expr) => {
      const html = katex.renderToString(expr.trim(), { throwOnError: false, displayMode: true })
      const placeholder = `<!--MATH_${counter}-->`
      mathBlocks.push({ placeholder, html })
      counter++
      return placeholder
    })

    // inline math
    text = text.replace(/\$([^\$\n]+?)\$/g, (_, expr) => {
      const html = katex.renderToString(expr.trim(), { throwOnError: false, displayMode: false })
      const placeholder = `<!--MATH_${counter}-->`
      mathBlocks.push({ placeholder, html })
      counter++
      return placeholder
    })

    // Convert markdown to HTML
    const raw = marked.parse(text || '')

    // Inject math HTML back
    let final = raw
    for (const mb of mathBlocks) {
      final = final.replace(mb.placeholder, mb.html)
    }

    // Sanitize
    const sanitized = DOMPurify.sanitize(final, { ADD_TAGS: ['iframe'] })
    return { __html: sanitized }
  }

  return (
    <div>
      {parts.map((p, i) => {
        if (p.type === 'think') {
          // Render think block with a "Pensamiento" label and markdown/math inside
          return (
            <div key={i} className="thinkBlock">
              <div className="thinkLabel">Pensamiento</div>
              <div className="thinkContent" dangerouslySetInnerHTML={renderMarkdownWithMath(p.text)} />
            </div>
          )
        }
        return (
          <div key={i} className="mdBlock" dangerouslySetInnerHTML={renderMarkdownWithMath(p.text)} />
        )
      })}
    </div>
  )
}
