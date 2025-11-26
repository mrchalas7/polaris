import React from 'react'

export default function Tracker({ items = [], onAdd, onResolve, placeholder = 'Describir incidente' }){
  return (
    <div className="bg-white/3 p-4 rounded">
      <h3 className="font-semibold">Incidentes</h3>
      <div className="mt-3">
        <div className="flex gap-2">
          <input id="tracker-input" placeholder={placeholder} className="flex-1 px-3 py-2 rounded bg-transparent border border-white/6" />
          <button onClick={(e)=>{ const el=document.getElementById('tracker-input'); onAdd && onAdd(el.value); el.value=''; }} className="px-3 py-2 btn-primary rounded">Añadir</button>
        </div>

        <ul className="mt-3 space-y-2 max-h-56 overflow-auto">
          {items.length ? items.map(it=> (
            <li key={it.id} className="flex items-start justify-between gap-3">
              <div>
                <div className="text-sm">{it.text}</div>
                <div className="text-xs text-white/60">{it.status}</div>
              </div>
              <div className="flex items-center gap-2">
                {it.status !== 'resolved' && <button onClick={()=>onResolve && onResolve(it.id)} className="px-2 py-1 bg-white/6 rounded">Resolver</button>}
              </div>
            </li>
          )) : <li className="text-white/60">Sin incidentes.</li>}
        </ul>
      </div>
    </div>
  )
}
