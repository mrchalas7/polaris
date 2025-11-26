document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('chat-form')
  const input = document.getElementById('input')
  const historyEl = document.getElementById('history')
  const dominio = document.getElementById('dominio')

  function renderMessage(role, text) {
    const el = document.createElement('div')
    el.className = `msg ${role}`
    el.innerHTML = `<strong>${role}:</strong> ${text}`
    historyEl.appendChild(el)
    historyEl.scrollTop = historyEl.scrollHeight
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    const pregunta = input.value.trim()
    if (!pregunta) return
    renderMessage('user', pregunta)
    input.value = ''
    try {
      const resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pregunta, dominio: dominio.value })
      })
      const data = await resp.json()
      if (data.ok) {
        renderMessage('assistant', data.respuesta)
      } else {
        renderMessage('assistant', `Error: ${data.error || 'Respuesta inválida'}`)
      }
    } catch (err) {
      renderMessage('assistant', `Error de red: ${err}`)
    }
  })
})
