import React from "react";
import CommissionIcon from './CommissionIcon';

export default function CommissionCard({ name, topic, color, logo, id, compact = false, onClick }) {
  return (
    <article
      aria-labelledby={`title-${id}`}
      className={`glass-card isolate relative ${compact ? 'p-4 rounded-xl' : 'p-6 rounded-2xl'} overflow-hidden border border-white/6 shadow-glow-md transition-transform hover:scale-[1.02] hover:shadow-[0_20px_60px_rgba(0,208,255,0.08)] ${onClick ? 'cursor-pointer' : ''}`} 
      style={{ minHeight: compact ? 160 : 240 }}
      onClick={onClick}
      tabIndex={0}
      onKeyDown={(e)=>{ if(e.key==='Enter' || e.key===' ') onClick && onClick(); }}
    >
      <div className="absolute -top-6 -left-4 w-24 h-24 rounded-full bg-cyan-400 opacity-10 blur-3xl z-0 pointer-events-none" aria-hidden="true" />
      <div className="absolute -bottom-6 -right-4 w-32 h-32 rounded-full bg-white opacity-6 blur-3xl z-0 pointer-events-none" aria-hidden="true" />

      <div className="relative z-10 flex flex-col items-center text-center h-full">
        <div className="mb-3" aria-hidden>
          <CommissionIcon id={id} label={name} logo={logo} size={compact ? 44 : 56} />
        </div>
        <h3 id={`title-${id}`} className={`${compact ? 'text-base' : 'text-lg md:text-xl'} font-semibold text-white mb-1 tracking-tight`}>
          {name}
        </h3>
        {!compact && (
          <p className="text-sm text-white/80 mb-4 leading-relaxed line-clamp-3 font-light">
            {topic}
          </p>
        )}

        <div className={`mt-auto w-full flex ${compact ? 'justify-between items-center' : 'flex-col items-center gap-3'}`}>
          <div className="flex gap-2 items-center text-xs text-white/60 font-mono tracking-wider">
            {compact ? (
              <span>{id.toUpperCase()}</span>
            ) : (
              <span className="uppercase">Comisión</span>
            )}
          </div>
          <div 
            className={`${compact ? 'ml-auto px-4 py-1.5 text-xs' : 'w-full px-4 py-2.5 text-sm'} inline-flex justify-center items-center gap-2 rounded-lg bg-gradient-to-r from-white/10 to-white/5 hover:from-white/20 hover:to-white/10 text-white font-medium transition-all border border-white/10 hover:border-white/30 backdrop-blur-sm cursor-pointer group`}
          >
            <span>Explorar Misión</span>
            <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
          </div>
        </div>
      </div>
    </article>
  );
}