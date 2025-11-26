import React from 'react'
import { useParams, Link } from 'react-router-dom'

export default function CommissionFull(){
  const { id } = useParams()

  // Map commission id to local hosted URL (Flask) or external URL
  const hostedUrlMap = {
    ceap: '/',
    // add other commissions when available
  }

  const src = hostedUrlMap[id] || null

  return (
    <div className="min-h-screen bg-[#06121a] text-white">
      <header className="flex items-center justify-between p-4 border-b border-white/6">
        <div className="flex items-center gap-3">
          <Link to={`/commission/${id}`} className="text-sm px-3 py-1 bg-white/6 rounded">Volver</Link>
          <h1 className="text-xl font-semibold">{id.toUpperCase()} — Aplicación</h1>
        </div>
        <div className="text-xs text-white/60">Embedded App</div>
      </header>

      <main className="p-0 m-0 h-[calc(100vh-64px)]">
        {src ? (
          <iframe title={`commission-${id}-full`} src={src} className="w-full h-full border-0" />
        ) : (
          <div className="p-6">
            <h2 className="text-lg">Aplicación no disponible</h2>
            <p className="text-white/70">No hay una URL hosteada configurada para la comisión <strong>{id}</strong>. Puedo activar una integración (iframe) o convertir la UI a React si lo prefieres.</p>
          </div>
        )}
      </main>
    </div>
  )
}
