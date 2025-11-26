import React, { useState, useRef, useEffect } from 'react'

export default function ChatUI(){
  const [history, setHistory] = useState([])
  const [value, setValue] = useState('')
  const [dominio, setDominio] = useState('Biotecnología')
  const historyRef = useRef(null)

  useEffect(()=>{
    if(historyRef.current) historyRef.current.scrollTop = historyRef.current.scrollHeight
  }, [history])

  async function send(e){
    e && e.preventDefault()
    const pregunta = value.trim()
    if(!pregunta) return
    setHistory(h => [...h, { role: 'user', content: pregunta }])
    setValue('')
    try{
      const resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pregunta, dominio })
      })
      const data = await resp.json()
      const respuesta = data?.respuesta || data?.output || 'Sin respuesta'
      setHistory(h => [...h, { role: 'assistant', content: respuesta }])
    }catch(err){
      setHistory(h => [...h, { role: 'assistant', content: `Error de red: ${err.message || err}` }])
    }
  }

  return (
    <div className="w-full h-full flex flex-col gap-3">
      <div>
        <h3 className="text-lg font-semibold text-white">Polaris — Chat institucional</h3>
        <p className="text-sm text-white/70">Interfaz heredada integrada dentro de CEAP</p>
      </div>

      <div ref={historyRef} className="flex-1 overflow-auto bg-white/5 p-3 rounded-md" style={{minHeight: 160}}>
        {history.length===0 ? (
          <div className="text-sm text-white/60">No hay mensajes aún. Escribe una pregunta abajo.</div>
        ) : (
          history.map((m,i) => (
            <div key={i} className={`mb-2 ${m.role==='user' ? 'text-right' : 'text-left'}`}>
              <div className={`inline-block px-3 py-2 rounded ${m.role==='user' ? 'bg-white/6 text-white' : 'bg-white/10 text-white/90'}`} dangerouslySetInnerHTML={{__html: `<strong>${m.role}:</strong> ${m.content}`}} />
            </div>
          ))
        )}
      </div>

      <form onSubmit={send} className="flex gap-2 items-center">
        <input value={value} onChange={e=>setValue(e.target.value)} placeholder="Escribe tu pregunta..." className="flex-1 px-3 py-2 rounded bg-transparent border border-white/6 text-white" />
        <select value={dominio} onChange={e=>setDominio(e.target.value)} className="px-2 py-2 rounded bg-transparent border border-white/6 text-white">
          <option>Biotecnología</option>
          <option>Ciberseguridad</option>
          <option>Amenazas híbridas</option>
        </select>
        <button type="submit" className="px-4 py-2 rounded bg-gradient-to-r from-[#00d0ff] to-[#3fb3ff] text-black font-semibold">Enviar</button>
      </form>
    </div>
  )
}
