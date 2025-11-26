import React from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'

export default function Sidebar({ commission, activeDomain, onDomainChange, metrics }){
  const domains = [
    { id: 'Biotecnología', label: 'Biotecnología', icon: '🧬' },
    { id: 'Ciberseguridad', label: 'Ciberseguridad', icon: '🔐' },
    { id: 'Amenazas híbridas', label: 'Amenazas híbridas', icon: '⚠️' }
  ]

  return (
    <aside className="w-80 h-full bg-slate-900/60 backdrop-blur-xl border-r border-white/5 p-6 flex flex-col gap-8 z-20 relative">
      {/* Logo Area */}
      <Link to="/" className="flex items-center gap-4 group" title="Volver al Inicio">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white font-bold shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
        </div>
        <div>
          <div className="text-sm font-bold text-white tracking-wider group-hover:text-emerald-400 transition-colors">POLARIS</div>
          <div className="text-[10px] text-slate-400 uppercase tracking-widest">System V.6.0</div>
        </div>
      </Link>

      {/* Navigation */}
      <nav className="flex-1">
        <details className="group" open>
            <summary className="flex justify-between items-center mb-4 pl-2 cursor-pointer list-none">
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Módulos de Vigilancia</div>
                <ChevronDown size={14} className="text-slate-500 transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <ul className="space-y-2">
            {domains.map(d => (
                <li key={d.id}>
                <button 
                    onClick={() => onDomainChange && onDomainChange(d.id)}
                    className={`w-full text-left px-4 py-3 rounded-xl transition-all duration-300 flex items-center gap-3 group relative overflow-hidden ${activeDomain === d.id ? 'bg-emerald-500/10 text-white shadow-[0_0_20px_rgba(16,185,129,0.1)] border border-emerald-500/20' : 'text-slate-400 hover:bg-white/5 hover:text-white border border-transparent'}`}
                >
                    <span className="text-lg group-hover:scale-110 transition-transform duration-300">{d.icon}</span>
                    <span className="font-medium text-sm tracking-wide">{d.label}</span>
                    
                    {activeDomain === d.id && (
                    <div className="absolute right-3 w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]"></div>
                    )}
                </button>
                </li>
            ))}
            </ul>
        </details>
      </nav>

      {/* System Status */}
      <div className="mt-auto">
        <details className="group" open>
            <summary className="flex justify-between items-center mb-2 cursor-pointer list-none">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">System Status</span>
                <ChevronDown size={14} className="text-slate-500 transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <div className="bg-black/40 rounded-xl p-4 border border-white/5 backdrop-blur-sm">
            <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">System Status</span>
                <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
            </div>
            
            <div className="space-y-3">
                <div>
                <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">CPU Load</span>
                    <span className="text-emerald-400 font-mono">{metrics.load}%</span>
                </div>
                <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500 transition-all duration-1000 ease-out" style={{width: `${metrics.load}%`}}></div>
                </div>
                </div>
                
                <div>
                <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Network Latency</span>
                    <span className={`${metrics.latency > 50 ? 'text-amber-400' : 'text-emerald-400'} font-mono transition-colors`}>{metrics.latency}ms</span>
                </div>
                <div className="flex gap-0.5 h-3 items-end">
                    {[...Array(10)].map((_, i) => (
                    <div key={i} className={`w-1 rounded-sm ${i < metrics.latency/10 ? 'bg-emerald-500/50' : 'bg-white/5'}`} style={{height: `${Math.random() * 100}%`}}></div>
                    ))}
                </div>
                </div>
            </div>
            </div>
        </details>
      </div>
    </aside>
  )
}
