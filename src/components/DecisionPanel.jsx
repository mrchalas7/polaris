import React, { useEffect, useState } from 'react'

export default function DecisionPanel({ commissionId = '' }){
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [proposals, setProposals] = useState([])
  const [loading, setLoading] = useState(false)
  const [token, setToken] = useState(() => localStorage.getItem('polaris_token') || null)
  const [user, setUser] = useState(() => {
    try{ return JSON.parse(localStorage.getItem('polaris_user') || 'null') }catch(e){ return null }
  })

  useEffect(() => {
    if (!commissionId) return
    fetchList()
  }, [commissionId])

  async function fetchList(){
    setLoading(true)
    try{
      const res = await fetch(`/api/proposals/${commissionId}`)
      const j = await res.json()
      if (j.ok) setProposals(j.proposals || [])
    }catch(e){ console.error(e) }
    setLoading(false)
  }

  async function createProposal(){
    if (!title.trim() || !description.trim()) return
    setLoading(true)
    try{
      const headers = {'Content-Type':'application/json'}
      if (token) headers['Authorization'] = `Bearer ${token}`
      const res = await fetch('/api/proposals', {
        method: 'POST', headers,
        body: JSON.stringify({ commission: commissionId, title, description, proposer: (user && user.username) || 'delegation_ui' })
      })
      const j = await res.json()
      if (j.ok) {
        setTitle(''); setDescription('')
        setProposals(p => [j.proposal, ...p])
      }
    }catch(e){ console.error(e) }
    setLoading(false)
  }

  async function vote(id, v){
    const voter = (user && user.username) || 'delegation_ui'
    try{
      const headers = {'Content-Type':'application/json'}
      if (token) headers['Authorization'] = `Bearer ${token}`
      const res = await fetch(`/api/proposals/${id}/vote`, { method: 'POST', headers, body: JSON.stringify({ voter, vote: v }) })
      const j = await res.json()
      if (j.ok) setProposals(p => p.map(x => x.id === id ? j.proposal : x))
    }catch(e){ console.error(e) }
  }

  async function generateActa(id){
    try{
      const res = await fetch(`/api/proposals/${id}/generate-acta`, { method: 'POST', headers: {'Content-Type':'application/json'} })
      const j = await res.json()
      if (j.ok){
        // download acta as JSON / txt
        const blob = new Blob([JSON.stringify(j.acta, null, 2)], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a'); a.href = url; a.download = `${j.acta.id}.json`; document.body.appendChild(a); a.click(); a.remove();
        URL.revokeObjectURL(url)
      }
    }catch(e){ console.error(e) }
  }

  async function loginDemo(){
    try{
      const body = { username: `delegation_${Math.floor(Math.random()*9999)}`, role: 'delegate' }
      const res = await fetch('/api/auth/login', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(body) })
      const j = await res.json()
      if (j.ok){
        setToken(j.token); localStorage.setItem('polaris_token', j.token)
        setUser(j.user); localStorage.setItem('polaris_user', JSON.stringify(j.user))
      }
    }catch(e){ console.error(e) }
  }

  function logout(){
    setToken(null); setUser(null); localStorage.removeItem('polaris_token'); localStorage.removeItem('polaris_user')
  }

  async function refreshData(){
    if (!token) { alert('Necesitas iniciar sesión para refrescar datos.'); return }
    try{
      const res = await fetch('/api/data/refresh', { method: 'POST', headers: { 'Content-Type':'application/json', 'Authorization': `Bearer ${token}` } })
      const j = await res.json()
      if (j.ok) { alert('ETL iniciada. Revisa logs del servidor.'); fetchList() }
      else alert('Error al iniciar ETL: ' + (j.error || JSON.stringify(j)))
    }catch(e){ console.error(e); alert('Error al iniciar ETL') }
  }

  const [warRoomMetrics, setWarRoomMetrics] = useState({
    economic: 50,
    environmental: 50,
    cultural: 50
  })

  const isPolarisTOS = commissionId === 'onu_turismo'

  return (
    <div className={`h-full flex flex-col ${isPolarisTOS ? 'bg-[#001529]/90 border border-[#d4af37]/30' : 'bg-white/3'} p-4 rounded-lg transition-colors duration-500`}>
      <div className="flex justify-between items-center mb-3">
        <h4 className={`font-bold ${isPolarisTOS ? 'text-[#d4af37] tracking-widest uppercase' : 'text-white'}`}>
          {isPolarisTOS ? 'WAR ROOM: SUSTAINABILITY' : 'Módulo de Decisiones'}
        </h4>
        {isPolarisTOS && <div className="text-[10px] text-[#00d0ff] font-mono animate-pulse">LIVE DATA</div>}
      </div>

      {isPolarisTOS && (
        <div className="mb-6 p-4 bg-black/40 rounded border border-[#d4af37]/20">
          <div className="text-xs text-[#d4af37]/80 mb-3 font-mono uppercase">Impact Simulation</div>
          
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs text-white mb-1">
                <span>Economic Growth</span>
                <span className="text-[#00d0ff]">{warRoomMetrics.economic}%</span>
              </div>
              <input 
                type="range" min="0" max="100" 
                value={warRoomMetrics.economic} 
                onChange={(e)=>setWarRoomMetrics({...warRoomMetrics, economic: parseInt(e.target.value)})}
                className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-[#d4af37]"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs text-white mb-1">
                <span>Environmental Regen</span>
                <span className="text-[#10b981]">{warRoomMetrics.environmental}%</span>
              </div>
              <input 
                type="range" min="0" max="100" 
                value={warRoomMetrics.environmental} 
                onChange={(e)=>setWarRoomMetrics({...warRoomMetrics, environmental: parseInt(e.target.value)})}
                className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-[#10b981]"
              />
            </div>
            <div>
              <div className="flex justify-between text-xs text-white mb-1">
                <span>Cultural Integrity</span>
                <span className="text-[#f43f5e]">{warRoomMetrics.cultural}%</span>
              </div>
              <input 
                type="range" min="0" max="100" 
                value={warRoomMetrics.cultural} 
                onChange={(e)=>setWarRoomMetrics({...warRoomMetrics, cultural: parseInt(e.target.value)})}
                className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-[#f43f5e]"
              />
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-white/10 flex justify-between items-center">
            <div className="text-[10px] text-gray-400">Global Stability Index</div>
            <div className="text-lg font-bold text-white">
              {Math.round((warRoomMetrics.economic + warRoomMetrics.environmental + warRoomMetrics.cultural) / 3)}%
            </div>
          </div>
        </div>
      )}
      <div className="text-sm text-white/70 mb-3">Crea propuestas, vota y genera actas oficiales para la comisión.</div>

      <div className="mb-3">
        <div className="flex items-center justify-between mb-3">
          <div className="text-sm text-white/70">Usuario: {user ? user.username : 'no autenticado'}</div>
          <div className="flex gap-2">
            {user ? (
              <button onClick={logout} className="px-2 py-1 rounded-md bg-white/6 text-white text-sm">Cerrar sesión</button>
            ) : (
              <button onClick={loginDemo} className="px-2 py-1 rounded-md bg-emerald-400 text-black text-sm">Entrar como delegado</button>
            )}
          </div>
        </div>
        <input value={title} onChange={(e)=>setTitle(e.target.value)} placeholder="Título de la propuesta" className="w-full px-3 py-2 rounded-md bg-transparent border border-white/6 text-white/90 mb-2" />
        <textarea value={description} onChange={(e)=>setDescription(e.target.value)} placeholder="Descripción y acciones (3-6 ítems)" className="w-full px-3 py-2 rounded-md bg-transparent border border-white/6 text-white/90 h-24" />
        <div className="flex gap-2 mt-2">
          <button onClick={createProposal} className="px-3 py-2 rounded-md bg-gradient-to-r from-[#00d0ff] to-[#3fb3ff] text-black font-semibold">Enviar Propuesta</button>
          <button onClick={fetchList} className="px-3 py-2 rounded-md bg-white/6 text-white">Actualizar</button>
          <button onClick={refreshData} className="px-3 py-2 rounded-md bg-amber-400 text-black">Refrescar datos WorldBank</button>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        {loading && <div className="text-sm text-white/60">Cargando...</div>}
        {!loading && proposals.length === 0 && <div className="text-sm text-white/60">No hay propuestas para esta comisión.</div>}
        <ul className="space-y-3">
          {proposals.map(p => (
            <li key={p.id} className="p-3 bg-black/30 border border-white/6 rounded-md">
              <div className="flex justify-between items-start gap-2">
                <div>
                  <div className="text-white font-semibold">{p.title}</div>
                  <div className="text-sm text-white/70">{p.description}</div>
                  <div className="text-xs text-white/60 mt-2">Propuesto por: {p.proposer} • {new Date(p.createdAt).toLocaleString()}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-white/80">✅ {p.votes.yes.length} · ❌ {p.votes.no.length} · ⛔ {p.votes.abstain.length}</div>
                  <div className="flex gap-2 mt-2">
                    <button onClick={()=>vote(p.id,'yes')} className="px-2 py-1 rounded-md bg-emerald-500 text-black text-sm">Sí</button>
                    <button onClick={()=>vote(p.id,'no')} className="px-2 py-1 rounded-md bg-red-500 text-black text-sm">No</button>
                    <button onClick={()=>vote(p.id,'abstain')} className="px-2 py-1 rounded-md bg-yellow-400 text-black text-sm">Abst.</button>
                  </div>
                  <div className="mt-2">
                    <button onClick={()=>generateActa(p.id)} className="px-2 py-1 rounded-md bg-white/6 text-white text-xs">Generar Acta</button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
