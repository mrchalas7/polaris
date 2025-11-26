import React, { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import chatMemory from './chatMemory'
import Modal from '../../components/Modal'
import MarkdownRenderer from '../../components/MarkdownRenderer'

const Channel = forwardRef(function Channel(props, ref){
  const initial = chatMemory.getHistory()
  const [history, setHistory] = useState(
    initial.length > 0 ? initial : [ { role: 'assistant', content: 'Bienvenido al sistema Polaris. Seleccione un dominio para iniciar.' } ]
  )
  const [value, setValue] = useState('')
  // Use prop if available, otherwise local state (though CEAPApp always passes it now)
  const [localDominio, setLocalDominio] = useState('Biotecnología')
  const dominio = props.activeDomain || localDominio
  const setDominio = props.onDomainChange || setLocalDominio
  
  const modo = props.modo || null
  const historyRef = useRef(null)
  const endRef = useRef(null)
  const [loading, setLoading] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  
  // Use global metrics if available, otherwise fallback
  const latency = props.metrics?.latency || 24

  // Domain configuration for dynamic UI
  const domainConfig = {
    'Biotecnología': {
      color: 'emerald',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
        </svg>
      )
    },
    'Ciberseguridad': {
      color: 'cyan',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      )
    },
    'Amenazas híbridas': {
      color: 'amber',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      )
    }
  }

  const currentTheme = domainConfig[dominio] || domainConfig['Biotecnología']
  const themeColor = currentTheme.color // 'emerald', 'cyan', 'amber'

  // Helper to get dynamic classes based on theme
  const getThemeClasses = (type) => {
    const map = {
      emerald: { text: 'text-emerald-400', bg: 'bg-emerald-500', border: 'border-emerald-500', shadow: 'shadow-emerald-500/20', gradient: 'from-emerald-950' },
      cyan: { text: 'text-cyan-400', bg: 'bg-cyan-500', border: 'border-cyan-500', shadow: 'shadow-cyan-500/20', gradient: 'from-cyan-950' },
      amber: { text: 'text-amber-400', bg: 'bg-amber-500', border: 'border-amber-500', shadow: 'shadow-amber-500/20', gradient: 'from-amber-950' },
    }
    return map[themeColor] || map.emerald
  }
  const theme = getThemeClasses()

  useEffect(()=>{
    // Scroll to bottom on new messages
    if(endRef.current){
      endRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [history])

  // API exposed to parent components
  useImperativeHandle(ref, ()=>({
    pushAssistantMessage: (text) => {
      const msg = { role: 'assistant', content: text, timestamp: new Date().toLocaleTimeString() }
      setHistory(h=>{ const nh=[...h, msg]; chatMemory.setHistory(nh); return nh })
    },
    pushUserMessage: (text) => {
      const msg = { role: 'user', content: text, timestamp: new Date().toLocaleTimeString() }
      setHistory(h=>{ const nh=[...h, msg]; chatMemory.setHistory(nh); return nh })
    }
  }))

  async function send(e){
    e && e.preventDefault()
    const pregunta = value.trim()
    if(!pregunta) return
    const userMsg = { role: 'user', content: pregunta, timestamp: new Date().toLocaleTimeString() }
    setHistory(h => {
      const nh = [...h, userMsg]
      chatMemory.setHistory(nh)
      return nh
    })
    setValue('')
    setLoading(true)
    try{
      // Send full history to backend for context
      const messages = [...history, userMsg].map(m => ({ role: m.role, content: m.content }))
      
      // Use relative URL with proxy
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages, pregunta, dominio, modo, commission: props.commissionId })
      })
      const text = await res.text()
      let data = null
      try{ data = JSON.parse(text) }catch(e){ /* not JSON, will use raw text */ }
      const respuesta = data?.respuesta || data?.output || data?.raw?.respuesta || text || 'Sin respuesta'
      setHistory(h => {
        const nh = [...h, { role: 'assistant', content: respuesta, timestamp: new Date().toLocaleTimeString() }]
        chatMemory.setHistory(nh)
        return nh
      })
    }catch(err){
      setHistory(h => [...h, { role: 'assistant', content: `Error de red: ${err.message || err}`, timestamp: new Date().toLocaleTimeString() }])
    } finally { setLoading(false) }
  }

  function clearMemory(){
    chatMemory.clearHistory()
    const welcome = [ { role: 'assistant', content: 'Bienvenido al sistema Polaris. Seleccione un dominio para iniciar.', timestamp: new Date().toLocaleTimeString() } ]
    setHistory(welcome)
    setConfirmOpen(false)
  }

  return (
    <div className="flex flex-col h-full bg-[#030712]/40 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] font-sans relative">
      {/* Background Grid Effect */}
      <div className="absolute inset-0 pointer-events-none opacity-10" 
           style={{backgroundImage: 'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)', backgroundSize: '20px 20px'}}>
      </div>

      {/* Header Professional */}
      <div className="relative z-10 flex items-center justify-between px-5 py-4 bg-[#0b1221]/80 backdrop-blur-md border-b border-white/10">
        <div className="flex items-center gap-4">
          <div className="relative group">
            <div className={`absolute -inset-1 ${theme.bg}/30 rounded-full blur opacity-40 group-hover:opacity-75 transition-opacity duration-500`}></div>
            <div className={`relative w-10 h-10 rounded-full bg-gradient-to-br ${theme.gradient} to-slate-900 flex items-center justify-center border ${theme.border}/30 shadow-lg`}>
              <div className={`${theme.text}`}>
                {currentTheme.icon}
              </div>
            </div>
            <div className={`absolute bottom-0 right-0 w-2.5 h-2.5 ${theme.bg} border-2 border-[#0b1221] rounded-full animate-pulse`}></div>
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-widest uppercase font-mono flex items-center gap-2">
              Polaris <span className={theme.text}>AI Core</span>
            </h3>
            <div className={`flex items-center gap-3 text-[10px] font-mono ${theme.text}/60 uppercase tracking-wider mt-0.5`}>
              <span className="flex items-center gap-1"><span className={`w-1 h-1 ${theme.bg} rounded-full`}></span> Online</span>
              <span className="text-white/10">|</span>
              <span className={latency > 50 ? 'text-yellow-500' : ''}>Latency: {latency}ms</span>
              <span className="text-white/10">|</span>
              <span>v3.0.1-alpha</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {modo && (
            <div className={`px-3 py-1 rounded-full text-[10px] font-bold font-mono ${theme.bg.replace('500','950')}/50 ${theme.text.replace('400','300')} border ${theme.border}/20 uppercase tracking-wider shadow-[0_0_10px_rgba(0,0,0,0.1)]`}>
              Modo: {modo}
            </div>
          )}
          <button 
            onClick={()=>setConfirmOpen(true)} 
            className="p-2 hover:bg-red-500/10 text-white/20 hover:text-red-400 rounded-lg transition-all duration-300 group relative"
            title="Purge Memory Buffer"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6a2 2 0 012-2h4"></path></svg>
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="relative z-10 flex-1 overflow-y-auto p-6 space-y-8 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent" ref={historyRef}>
        {history.map((msg, idx) => {
          const isUser = msg.role === 'user'
          return (
            <div key={idx} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} animate-in fade-in slide-in-from-bottom-4 duration-500`}>
              <div className={`flex items-end gap-4 max-w-[85%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-lg flex-shrink-0 flex items-center justify-center text-xs font-bold border shadow-lg ${
                  isUser 
                    ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300 shadow-indigo-500/10' 
                    : `${theme.bg}/10 ${theme.border}/30 ${theme.text.replace('400','300')} ${theme.shadow.replace('500/20','500/10')}`
                }`}>
                  {isUser ? 'USR' : 'SYS'}
                </div>
                
                {/* Bubble */}
                <div className={`relative group transition-all duration-300 hover:scale-[1.01] max-w-full`}>
                  <div className={`px-6 py-5 rounded-2xl text-[15px] leading-relaxed border backdrop-blur-md shadow-xl ${
                    isUser 
                      ? 'bg-[#1e293b]/90 border-indigo-500/30 text-indigo-50 rounded-tr-sm shadow-indigo-500/5' 
                      : `bg-[#0f172a]/95 ${theme.border}/30 text-gray-100 rounded-tl-sm shadow-[0_0_30px_rgba(0,0,0,0.2)]`
                  }`}>
                    <MarkdownRenderer text={msg.content} />
                  </div>
                  {/* Timestamp & Meta */}
                  <div className={`absolute -bottom-5 ${isUser ? 'right-0' : 'left-0'} flex items-center gap-2 text-[10px] font-mono text-white/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300`}>
                    <span>{msg.timestamp}</span>
                    <span className="text-white/10">|</span>
                    <span>{isUser ? 'ENCRYPTED' : 'VERIFIED'}</span>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
        {loading && (
          <div className="flex items-start gap-4 animate-pulse pl-1">
            <div className={`w-8 h-8 rounded-lg ${theme.bg}/10 border ${theme.border}/30 flex items-center justify-center text-[10px] ${theme.text.replace('400','300')}`}>SYS</div>
            <div className={`px-4 py-3 bg-[#0f172a]/50 border ${theme.border}/10 rounded-2xl rounded-tl-sm backdrop-blur-sm`}>
              <div className="flex gap-1.5 items-center h-full">
                <div className={`w-1.5 h-1.5 ${theme.bg.replace('500','400')} rounded-full animate-[bounce_1s_infinite_0ms]`}></div>
                <div className={`w-1.5 h-1.5 ${theme.bg.replace('500','400')} rounded-full animate-[bounce_1s_infinite_200ms]`}></div>
                <div className={`w-1.5 h-1.5 ${theme.bg.replace('500','400')} rounded-full animate-[bounce_1s_infinite_400ms]`}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Input Area */}
      <div className="relative z-20 p-4 bg-[#0b1221]/90 backdrop-blur-md border-t border-white/10">
        <form onSubmit={send} className="relative max-w-4xl mx-auto">
          <div className="relative group">
             {/* Glow effect on focus */}
             <div className={`absolute -inset-0.5 bg-gradient-to-r ${theme.gradient.replace('950','500')}/20 to-indigo-500/20 rounded-xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-500 blur`}></div>
             
             <div className={`relative flex items-center bg-[#050a14] border border-white/10 rounded-xl overflow-hidden shadow-inner transition-colors group-focus-within:${theme.border}/30`}>
                <div className={`pl-4 pr-2 ${theme.text}/50`}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="4 17 10 11 4 5"></polyline><line x1="12" y1="19" x2="20" y2="19"></line></svg>
                </div>
                <input 
                  type="text" 
                  className="w-full bg-transparent border-none px-2 py-4 text-sm text-white placeholder-white/20 focus:outline-none focus:ring-0 font-mono tracking-wide"
                  placeholder="Ingrese comando estratégico o consulta..." 
                  value={value}
                  onChange={e=>setValue(e.target.value)}
                  disabled={loading}
                  autoComplete="off"
                />
                <div className="pr-2 flex items-center gap-2">
                  <select 
                    value={dominio} 
                    onChange={e=>setDominio(e.target.value)} 
                    className={`bg-[#0f172a] border border-white/10 rounded-lg text-[10px] ${theme.text} uppercase font-mono px-2 py-1.5 focus:outline-none focus:${theme.border}/50 cursor-pointer hover:bg-[#1e293b] transition-colors`}
                  >
                    <option className="bg-[#0b1221]">Biotecnología</option>
                    <option className="bg-[#0b1221]">Ciberseguridad</option>
                    <option className="bg-[#0b1221]">Amenazas híbridas</option>
                  </select>
                  
                  <button 
                    type="submit" 
                    className="p-2 bg-cyan-600/20 hover:bg-cyan-500/30 text-cyan-400 rounded-lg border border-cyan-500/30 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-[0_0_15px_rgba(6,182,212,0.2)]"
                    disabled={loading || !value.trim()}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                  </button>
                </div>
             </div>
          </div>
          <div className="flex justify-between mt-2 px-1">
             <div className="text-[9px] font-mono text-white/20 tracking-widest uppercase">
               Secure Channel <span className="text-emerald-500/50">● Encrypted (AES-256)</span>
             </div>
             <div className="text-[9px] font-mono text-white/20">
               Polaris Protocol v3.0
             </div>
          </div>
        </form>
      </div>

      <Modal open={confirmOpen} title="CONFIRM PURGE PROTOCOL" onClose={()=>setConfirmOpen(false)} onConfirm={clearMemory} confirmLabel="EXECUTE PURGE" cancelLabel="ABORT">
        <div className="font-mono text-sm text-white/80 bg-red-950/30 p-4 rounded border border-red-500/20">
          <p className="mb-2 text-red-400 font-bold flex items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
            WARNING: IRREVERSIBLE ACTION
          </p>
          <p>Se procederá a eliminar el buffer de memoria de la sesión actual. Todo el contexto conversacional y los vectores de análisis se perderán permanentemente.</p>
        </div>
      </Modal>
    </div>
  )
})

export default Channel
