import React, { useState, useMemo, useEffect } from 'react'
import ReactDOM from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import CommissionIcon from './CommissionIcon'
import ChatWidget from './ChatWidget'
import DecisionPanel from './DecisionPanel'
import GlobePanel from './GlobePanel'

function simpleSummarize(text, sentences = 3) {
  if (!text) return ''
  const parts = text.replace(/\n+/g, ' ').split(/(?<=[.!?])\s+/)
  if (parts.length <= sentences) return parts.join(' ')
  return parts.slice(0, sentences).join(' ') + '…'
}

export default function CommissionModal({ open, onClose, commission }){
  const [showChat, setShowChat] = useState(false)
  const [activeTab, setActiveTab] = useState('chat')
  const [issues, setIssues] = useState(commission?.issues || [])
  const [newIssue, setNewIssue] = useState('')
  const [brief, setBrief] = useState('')
  const [simResult, setSimResult] = useState(null)

  const systemContext = useMemo(() => {
    if (!commission) return ''
    return `Eres Polaris Assistant. Contexto sobre la comisión ${commission.name}: ${commission.focus || ''}\n\n${commission.fullText ? commission.fullText.slice(0, 3000) : ''}`
  }, [commission])

  // Determinar contexto de comisión específico (e.g. 'onu_turismo')
  const commissionContextId = useMemo(() => {
    if (!commission) return null
    const combined = `${commission.id || ''} ${commission.name || ''} ${commission.topic || ''} ${commission.focus || ''}`.toLowerCase()
    if (combined.includes('turism') || combined.includes('turismo') || commission.id === 'onu_turismo') return 'onu_turismo'
    return null
  }, [commission])

  // remoteContext: fetch authoritative context file (e.g. contexto_onu_turismo.txt)
  const [remoteContext, setRemoteContext] = useState(null)
  useEffect(() => {
    let mounted = true
    async function loadContext(){
      try{
        if (!commission) return
        if (!commissionContextId) return
        const res = await fetch(`/api/commission/context/${commissionContextId}`)
        if (!mounted) return
        if (!res.ok) { setRemoteContext(null); return }
        const j = await res.json()
        if (j && j.content) setRemoteContext(String(j.content))
      }catch(e){ if (mounted) setRemoteContext(null) }
    }
    loadContext()
    return () => { mounted = false }
  }, [commissionContextId, commission])

  const effectiveSystemContext = remoteContext || systemContext

  if(!open || !commission) return null

  const generateBrief = () => {
    const source = commission.fullText || commission.topic || commission.focus || ''
    const s = simpleSummarize(source, 4)
    setBrief(s)
  }

  const addIssue = () => {
    if (!newIssue.trim()) return
    const item = { id: Date.now(), text: newIssue.trim(), status: 'open' }
    setIssues((i) => [item, ...i])
    setNewIssue('')
  }

  const runSimulation = () => {
    const outcomes = [
      'Alta probabilidad de impacto positivo en 3 meses (80%).',
      'Requiere revisión legal: riesgo medio.',
      'Se recomienda periodo piloto alineado con stakeholders locales.',
    ]
    const pick = outcomes[Math.floor(Math.random() * outcomes.length)]
    setSimResult({ when: new Date().toISOString(), outcome: pick })
  }

  const isPolarisTOS = commission?.id === 'onu_turismo'

  return ReactDOM.createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-center justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={onClose} />

          <motion.div 
            className={`relative w-full max-w-6xl mx-4 h-[85vh] rounded-3xl overflow-hidden shadow-2xl border flex flex-col transition-all duration-500 ${
              isPolarisTOS 
                ? 'bg-[#000814] border-[#d4af37]/50 shadow-[0_0_50px_rgba(212,175,55,0.15)]' 
                : 'bg-gradient-to-br from-[#071028]/95 to-[#00101a]/90 border-white/10'
            }`}
            initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}>
            
            {isPolarisTOS && (
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#d4af37] to-transparent opacity-50" />
            )}

            <button className="absolute top-6 right-6 text-white/60 hover:text-white transition-colors z-10" onClick={onClose} aria-label="Cerrar">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>

            {/* Header */}
            <div className={`px-8 py-6 flex items-center gap-6 border-b ${isPolarisTOS ? 'border-[#d4af37]/20 bg-[#d4af37]/5' : 'border-white/5 bg-white/5'}`}>
              <div className="flex-shrink-0">
                <CommissionIcon id={commission.id} size={64} />
              </div>
              <div>
                <h2 className={`text-3xl font-bold tracking-tight ${isPolarisTOS ? 'text-transparent bg-clip-text bg-gradient-to-r from-[#d4af37] to-[#fbf5b6]' : 'text-white'}`}>
                  {commission.name}
                </h2>
                <p className={`text-sm mt-1 max-w-2xl ${isPolarisTOS ? 'text-[#00d0ff] font-mono tracking-wide' : 'text-blue-200/80'}`}>
                  {commission.topic}
                </p>
              </div>
            </div>

            {/* Tabs & Content Container */}
            <div className="flex-1 flex flex-col min-h-0">
              {/* Tabs */}
              <div className={`px-8 pt-4 flex gap-8 border-b ${isPolarisTOS ? 'border-[#d4af37]/10' : 'border-white/5'}`}>
                {[
                  { id: 'chat', label: isPolarisTOS ? 'MISSION CONTROL' : 'Asistente IA' },
                  { id: 'map', label: isPolarisTOS ? 'ORBITAL VIEW' : 'Mapa Global' },
                  { id: 'decisions', label: isPolarisTOS ? 'WAR ROOM' : 'Decisiones' }
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`pb-4 px-2 text-sm font-bold tracking-wider transition-colors relative ${
                      activeTab === tab.id 
                        ? (isPolarisTOS ? 'text-[#d4af37]' : 'text-white') 
                        : 'text-white/30 hover:text-white/60'
                    }`}
                  >
                    {tab.label}
                    {activeTab === tab.id && (
                      <motion.div 
                        layoutId="activeTab" 
                        className={`absolute bottom-0 left-0 right-0 h-0.5 ${isPolarisTOS ? 'bg-[#d4af37] shadow-[0_0_10px_#d4af37]' : 'bg-blue-400'}`} 
                      />
                    )}
                  </button>
                ))}
              </div>

              {/* Content Area */}
              <div className="flex-1 p-8 overflow-hidden relative">
                <div className="h-full w-full">
                  {activeTab === 'chat' && (
                    <div className="h-full flex gap-6">
                      <div className="flex-1 h-full">
                        <ChatWidget 
                          initialSystem={effectiveSystemContext} 
                          context={commissionContextId}
                          mode={isPolarisTOS ? 'mission_control' : null}
                        />
                      </div>
                      {/* Context Side Panel for Chat */}
                      <div className={`w-80 hidden lg:block p-4 rounded-xl overflow-auto ${isPolarisTOS ? 'bg-[#d4af37]/5 border border-[#d4af37]/10' : 'bg-white/5 border border-white/5'}`}>
                        <h4 className={`text-xs font-bold uppercase mb-3 ${isPolarisTOS ? 'text-[#d4af37]' : 'text-white/50'}`}>System Context</h4>
                        <div className="text-xs text-white/60 whitespace-pre-wrap font-mono leading-relaxed">
                          {brief || simpleSummarize(remoteContext || commission.fullText || commission.problem, 6)}
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {activeTab === 'map' && (
                    <div className="h-full rounded-xl overflow-hidden">
                      <GlobePanel commissionId={commission.id} />
                    </div>
                  )}
                  
                  {activeTab === 'decisions' && (
                    <div className="h-full">
                      <DecisionPanel commissionId={commission.id} />
                    </div>
                  )}
                </div>
              </div>
            </div>

          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>, document.body
  )
}
