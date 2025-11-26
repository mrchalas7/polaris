import React from 'react'

// Lightweight, dependency-free Markdown renderer suitable for model outputs.
// Supports: paragraphs, line breaks, inline code, code blocks, bold, italics, links and lists.
function escapeHtml(str){
  return String(str).replace(/[&<>"]/g, (s) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[s]))
}

function renderMarkdown(md = ''){
  if(!md) return ''
  // Normalize line endings
  let out = md.replace(/\r\n/g,'\n')

  // Code fences
  out = out.replace(/```([\s\S]*?)```/g, (m, code) => `<pre><code>${escapeHtml(code)}</code></pre>`)

  // Inline code
  out = out.replace(/`([^`]+?)`/g, (m, c) => `<code>${escapeHtml(c)}</code>`)

  // Headers
  out = out.replace(/^### (.*$)/gm, '<h3>$1</h3>')
  out = out.replace(/^## (.*$)/gm, '<h2>$1</h2>')
  out = out.replace(/^# (.*$)/gm, '<h1>$1</h1>')

  // Blockquotes
  out = out.replace(/^> (.*$)/gm, '<blockquote>$1</blockquote>')

  // Bold **text** or __text__
  out = out.replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>')
  out = out.replace(/__([^_]+?)__/g, '<strong>$1</strong>')

  // Italic *text* or _text_
  out = out.replace(/\*([^*]+?)\*/g, '<em>$1</em>')
  out = out.replace(/_([^_]+?)_/g, '<em>$1</em>')

  // Links [text](url)
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (m, t, u) => `<a href="${escapeHtml(u)}" target="_blank" rel="noopener noreferrer">${t}</a>`)

  // Lists: lines starting with - or *
  // Improved regex to handle multiline lists better
  out = out.replace(/(?:^|\n)([ \t]*)([-*])\s+((?:[^\n]+(?:\n[ \t]+[^\n]+)*)+)/g, (m, indent, bullet, content) => {
    return `\n<ul><li>${content.trim().replace(/\n/g, ' ')}</li></ul>`
  })
  
  // Merge adjacent <ul>s
  out = out.replace(/<\/ul>\s*<ul>/g, '')

  // Paragraphs: split by double newline
  const parts = out.split(/\n{2,}/).map(p => p.trim()).filter(Boolean)
  out = parts.map(p => {
    // if starts with <pre> or <ul> or <h or <blockquote, keep as is
    if(p.startsWith('<pre') || p.startsWith('<ul') || p.startsWith('<h') || p.startsWith('<blockquote')) return p
    return `<p>${p.replace(/\n/g,'<br/>')}</p>`
  }).join('')

  return out
}

export default function MarkdownRenderer({ text }){
  const html = renderMarkdown(text || '')
  return <div className="markdown-body" dangerouslySetInnerHTML={{ __html: html }} />
}
