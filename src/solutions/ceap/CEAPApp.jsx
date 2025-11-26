import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu, X, Map as MapIcon, MessageSquare } from 'lucide-react'
import Sidebar from './Sidebar'
import Channel from './Channel'
import ThreatsMap from './ThreatsMap'
import CommissionIcon from '../../components/CommissionIcon'
import Modal from '../../components/Modal'

export default function CEAPApp({ commission }){
  const key = `ceap_issues_v1`
  const [issues, setIssues] = useState([])
  const [notes, setNotes] = useState('')
  const [activeDomain, setActiveDomain] = useState('Biotecnología')
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [mobileTab, setMobileTab] = useState('chat') // 'chat' or 'map'
  const [metrics, setMetrics] = useState({
    latency: 28,
    load: 12,
    lastAudit: 'Hace 1 min'
  })

  // Simulate real-time metrics globally
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(prev => ({
        latency: Math.max(15, Math.min(80, prev.latency + Math.floor(Math.random() * 10) - 5)),
        load: Math.max(5, Math.min(40, prev.load + Math.floor(Math.random() * 6) - 3)),
        lastAudit: 'Hace 1 min'
      }))
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  useEffect(()=>{
    try{
      const saved = JSON.parse(localStorage.getItem(key) || 'null')
      if(saved){ setIssues(saved.issues||[]); setNotes(saved.notes||'') }
    }catch(e){}
  }, [key])

  useEffect(()=>{
    localStorage.setItem(key, JSON.stringify({ issues, notes }))
  }, [issues, notes, key])

  // Lock body scroll for app-like experience
  useEffect(()=>{
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  /*
  function addIssue(){
    if(!newIssue.trim()) return
    const item = { id: Date.now(), text: newIssue.trim(), status: 'open', created: new Date().toISOString() }
    setIssues(i=>[item, ...i])
    setNewIssue('')
  }

  function resolveIssue(id){
    setIssues(i=>i.map(it=> it.id===id ? {...it, status: 'resolved'} : it))
  }
  */

  /*
  function exportPDF(){
    const doc = new jsPDF()
    doc.setFontSize(16)
    doc.text(`${commission.name} - Reporte`, 14, 20)
    doc.setFontSize(11)
    doc.text(`Resumen: ${commission.topic}`, 14, 30)
    doc.text(`Notas: ${notes || '—'}`, 14, 40)
    doc.text('Incidentes:', 14, 56)
    issues.slice(0, 20).forEach((it, idx)=>{
      doc.text(`- ${it.text} [${it.status}]`, 14, 64 + idx*6)
    })
    doc.save(`${commission.id}_report.pdf`)
  }
  */

  const channelRef = useRef(null)
  // const [lastSimulation, setLastSimulation] = useState(null)
  const [asideOpen] = useState(true)
  const [infoOpen, setInfoOpen] = useState(false)
  const [confirmRun, setConfirmRun] = useState({ open:false, label:'', fn: null, contextText: '{}' })

  async function runSim(fn, label, context = {}){
    try{
      // setLastSimulation({ status: 'running', label })
      const result = await fn(commission, context)
      const text = `== ${result.module || label} ==\n${result.summary || ''}\n${result.result || ''}\nRecomendaciones: ${ (result.recommendations||[]).join('; ')}`
      // setLastSimulation({ status: 'done', label, result })
      // push to channel
      if(channelRef.current && typeof channelRef.current.pushAssistantMessage === 'function'){
        channelRef.current.pushAssistantMessage(text)
      }
    }catch(e){
      // setLastSimulation({ status: 'error', label, error: String(e) })
      if(channelRef.current && typeof channelRef.current.pushAssistantMessage === 'function'){
        channelRef.current.pushAssistantMessage(`Error ejecutando ${label}: ${e.message || e}`)
      }
    }
  }

  /*
  function scheduleRun(fn, label){
    // open confirm modal before running heavy simulations
    setConfirmRun({ open:true, label, fn, contextText: '{}' })
  }
  */

  return (
    <div className="h-screen w-screen overflow-hidden flex text-slate-200 font-sans selection:bg-emerald-500/30 relative">
      {/* Cinematic Background */}
      <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2672&auto=format&fit=crop" 
          alt="Background" 
          className="w-full h-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#022c22]/90 via-[#0f172a]/95 to-black/95"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay"></div>
      </div>

      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/80 z-30 lg:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Floating Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-40 h-full transition-transform duration-300 lg:relative lg:translate-x-0 flex-shrink-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <Sidebar commission={commission} activeDomain={activeDomain} onDomainChange={(d) => { setActiveDomain(d); setIsSidebarOpen(false); }} metrics={metrics} />
        <button onClick={() => setIsSidebarOpen(false)} className="absolute top-4 right-4 lg:hidden text-white bg-black/50 p-2 rounded-full z-50">
            <X size={20} />
        </button>
      </div>

      <div className="flex-1 flex flex-col z-10 h-full overflow-hidden relative">
        {/* Glass Header */}
        <header className="h-16 lg:h-20 px-4 lg:px-8 flex items-center justify-between flex-shrink-0 border-b border-white/5 bg-white/5 backdrop-blur-md">
          <div className="flex items-center gap-4 lg:gap-6">
            <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden text-slate-300 hover:text-white">
                <Menu size={24} />
            </button>
            <div className="relative group hidden sm:block">
              <div className="absolute -inset-2 bg-emerald-500/20 rounded-full blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <CommissionIcon id={commission.id} size={48} />
            </div>
            <div>
              <h2 className="text-xl lg:text-3xl font-light tracking-tight text-white flex items-center gap-3">
                {commission.name} 
                <span className="text-xs font-mono text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded bg-emerald-500/10 tracking-widest hidden sm:inline-block">V.6.0</span>
              </h2>
              <div className="flex items-center gap-4 text-xs font-mono text-slate-400 mt-1">
                <span className="uppercase tracking-wider hidden sm:inline">{commission.topic.substring(0, 60)}...</span>
                <span className="w-px h-3 bg-white/10 hidden sm:inline"></span>
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  <span className="hidden sm:inline">SYSTEM ONLINE</span>
                </span>
                <span className="w-px h-3 bg-white/10 hidden sm:inline"></span>
                <span className={`${metrics.latency > 50 ? 'text-amber-400' : 'text-emerald-400/80'} hidden sm:inline`}>LATENCY: {metrics.latency}MS</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setInfoOpen(true)}
              className="group flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 transition-all hover:border-emerald-500/30"
            >
              <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-xs font-medium text-slate-300 group-hover:text-white hidden sm:inline">INFO</span>
            </button>
            <Link to="/" className="w-10 h-10 rounded-full bg-red-500/10 hover:bg-red-500/20 flex items-center justify-center transition-colors border border-red-500/20 group" title="Desconectar">
              <svg className="w-5 h-5 text-red-400 group-hover:text-red-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </Link>
          </div>
        </header>

        {/* Mobile Tabs */}
        <div className="lg:hidden flex border-b border-white/10 bg-black/20 flex-shrink-0">
            <button 
                onClick={() => setMobileTab('chat')}
                className={`flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 ${mobileTab === 'chat' ? 'text-emerald-400 border-b-2 border-emerald-400 bg-white/5' : 'text-slate-400'}`}
            >
                <MessageSquare size={16} /> Chat
            </button>
            <button 
                onClick={() => setMobileTab('map')}
                className={`flex-1 py-3 text-sm font-medium flex items-center justify-center gap-2 ${mobileTab === 'map' ? 'text-emerald-400 border-b-2 border-emerald-400 bg-white/5' : 'text-slate-400'}`}
            >
                <MapIcon size={16} /> Mapa
            </button>
        </div>

        <div className="flex-1 flex overflow-hidden relative p-4 lg:p-6 gap-6">
          {/* Main Content Area - Chat/Assistant */}
          <div className={`
            flex-1 relative transition-all duration-500 ease-out flex flex-col 
            ${mobileTab === 'chat' ? 'flex' : 'hidden lg:flex'}
            lg:mr-[420px]
          `}>
            <div className="flex-1 bg-slate-900/50 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden shadow-2xl relative group">
              <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/5 to-transparent pointer-events-none"></div>
              
              {/* Decorative corner accents */}
              <div className="absolute top-0 left-0 w-20 h-20 border-l border-t border-white/10 rounded-tl-2xl pointer-events-none"></div>
              <div className="absolute top-0 right-0 w-20 h-20 border-r border-t border-white/10 rounded-tr-2xl pointer-events-none"></div>
              <div className="absolute bottom-0 left-0 w-20 h-20 border-l border-b border-white/10 rounded-bl-2xl pointer-events-none"></div>
              <div className="absolute bottom-0 right-0 w-20 h-20 border-r border-b border-white/10 rounded-br-2xl pointer-events-none"></div>

              <Channel 
                ref={channelRef} 
                activeDomain={activeDomain} 
                onDomainChange={setActiveDomain}
                metrics={metrics}
                commissionId="ceap"
              />
            </div>
          </div>

          {/* Right Panel - Map/Vis */}
          <div className={`
            lg:absolute lg:top-6 lg:right-6 lg:bottom-6 lg:w-[400px] lg:translate-x-0
            ${mobileTab === 'map' ? 'absolute inset-4 z-20 bg-slate-900' : 'hidden lg:flex'}
            transition-transform duration-500 ease-out flex flex-col
          `}>
            <div className="h-full bg-slate-900/80 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden shadow-2xl flex flex-col">
              <div className="p-4 border-b border-white/10 bg-white/5 flex justify-between items-center">
                <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-2">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                  Threat Map
                </h3>
                <div className="flex gap-1">
                  <div className="w-1 h-1 bg-white/30 rounded-full"></div>
                  <div className="w-1 h-1 bg-white/30 rounded-full"></div>
                  <div className="w-1 h-1 bg-white/30 rounded-full"></div>
                </div>
              </div>
              <div className="flex-1 relative">
                <ThreatsMap activeDomain={activeDomain} />
                {/* Overlay Grid */}
                <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Info modal explaining modules */}
      <Modal open={infoOpen} title="Motor Polaris" onClose={()=>setInfoOpen(false)} onConfirm={()=>setInfoOpen(false)} confirmLabel="Cerrar">
        <p className="text-sm">Motor Polaris contiene módulos de simulación diseñados para generar escenarios o resúmenes técnicos que ayudan a tomar decisiones o preparar informes.</p>
        <p className="text-sm mt-2">Módulos activos:</p>
        <ul className="text-sm mt-1 list-disc list-inside">
          <li><strong>Trust Bridge:</strong> Protocolo de coordinación interinstitucional.</li>
          <li><strong>Threats Map:</strong> Visualización de riesgos en tiempo real.</li>
        </ul>
      </Modal>

      {/* Confirm run modal with parameter input */}
      <Modal open={confirmRun.open} title={`Ejecutar ${confirmRun.label}?`} onClose={()=>setConfirmRun({open:false,label:'',fn:null,contextText:'{}'})} onConfirm={()=>{
        // parse JSON and run
        let ctx = {}
        try{
          ctx = confirmRun.contextText ? JSON.parse(confirmRun.contextText) : {}
        }catch(e){
          // invalid JSON — notify user via chat and close modal
          if(channelRef.current && typeof channelRef.current.pushAssistantMessage === 'function'){
            channelRef.current.pushAssistantMessage(`No se ejecutó ${confirmRun.label}: parámetros inválidos (JSON).`) 
          }
          setConfirmRun({open:false,label:'',fn:null,contextText:'{}'})
          return
        }
        if(confirmRun.fn){ runSim(confirmRun.fn, confirmRun.label, ctx) }
        setConfirmRun({open:false,label:'',fn:null,contextText:'{}'})
      }} confirmLabel="Ejecutar" cancelLabel="Cancelar">
        <p className="text-sm">Vas a ejecutar <strong>{confirmRun.label}</strong>. Esto generará un informe automático que se enviará al chat.</p>
        <p className="text-sm mt-2">Puedes añadir parámetros JSON para personalizar la simulación (por ejemplo: <code>{`{"region":"Andes","horizon_days":30}`}</code>).</p>
        <textarea value={confirmRun.contextText} onChange={e=>setConfirmRun(s=>({ ...s, contextText: e.target.value }))} className="w-full mt-2 p-2 rounded" rows={6} />
      </Modal>
    </div>
  )
}
