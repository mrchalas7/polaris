import React, { useState, useEffect } from 'react'
import Tracker from './components/Tracker'
import Notes from './components/Notes'
import ChatPanel from './components/ChatPanel'
// DocsList intentionally removed from template to avoid exposing internal context documents
import ExportButtons from './components/ExportButtons'
import CommissionIcon from '../../components/CommissionIcon'

export default function CommissionAppTemplate({ commission }){
  const key = `comm_app_${commission.id}_v1`
  const [issues, setIssues] = useState([])
  const [notes, setNotes] = useState('')

  useEffect(()=>{
    try{ const saved = JSON.parse(localStorage.getItem(key)||'null'); if(saved){ setIssues(saved.issues||[]); setNotes(saved.notes||'') } }catch(e){}
  }, [key])
  useEffect(()=>{ localStorage.setItem(key, JSON.stringify({ issues, notes })) }, [issues, notes, key])

  const addIssue = (text) => {
    if(!text || !text.trim()) return
    const it = { id: Date.now(), text: text.trim(), status: 'open', created: new Date().toISOString() }
    setIssues(s => [it, ...s])
  }
  const resolveIssue = (id) => setIssues(s => s.map(it => it.id===id?({...it, status:'resolved'}):it))

  return (
    <div className="min-h-screen p-6 bg-transparent">
      {/* DEBUG INDICATOR */}
      <div className="text-xs text-red-500 font-mono absolute top-0 left-0 p-2 bg-black/50 z-50">
        TEMPLATE FALLBACK: {commission.id}
      </div>
      <div className="container-wide bg-gradient-to-br from-[#071028]/90 to-[#001018]/75 p-8 rounded-2xl shadow-glow-md text-white">
        <div className="flex items-center gap-4">
          <div className="flex-shrink-0">
            <CommissionIcon id={commission.id} size={72} />
          </div>
          <div>
            <h1 className="text-4xl display-hero">{commission.name}</h1>
            <p className="text-white/70 mt-2 max-w-prose">{commission.topic}</p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <Tracker items={issues} onAdd={addIssue} onResolve={resolveIssue} />
            <Notes value={notes} onChange={setNotes} />
          </div>

          <aside className="space-y-4">
            <div className="bg-white/3 p-4 rounded h-72">
              {/* ChatPanel receives system context internally; do not display context text in UI */}
              <ChatPanel systemContext={`Contexto: ${commission.name}. ${commission.focus}`} />
            </div>
            <div className="bg-white/3 p-4 rounded">
              <h4 className="font-semibold">Exportes</h4>
              <div className="mt-3">
                <ExportButtons commission={commission} issues={issues} notes={notes} />
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
