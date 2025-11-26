import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import Earth3D from "../components/Earth3D";
import commissions from '../data/commissions';
import CommissionCard from '../components/CommissionCard';

export default function HeroSection() {
  const navigate = useNavigate();
  const [quality, setQuality] = useState(() => {
    try { return localStorage.getItem('polaris_earth_quality') || 'auto' } catch { return 'auto' }
  })
  useEffect(() => { try { localStorage.setItem('polaris_earth_quality', quality) } catch {} }, [quality])
  return (
    <section
      className="flex flex-col justify-center items-center min-h-screen relative text-center px-6 overflow-hidden"
      style={{ fontFamily: "'Orbitron','Inter','Segoe UI',Arial,sans-serif" }}
    >
      {/* Glow fondo + estrellas premium */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="aurora-layer aurora-animated" />
        <div className="stars-canvas" />
      </div>
      {/* Branding Polaris */}
      <motion.div
        initial={{ opacity: 0, y: -50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.1 }}
        className="z-10 mb-3 mt-8"
      >
        <h1 className="font-futuristic text-5xl md:text-7xl lg:text-8xl font-black tracking-tight text-white drop-shadow lowercase leading-tight">
          polaris
        </h1>
        <p className="mt-3 text-base md:text-lg lg:text-xl font-light max-w-2xl mx-auto lg:mx-0 text-white/80 drop-shadow leading-relaxed">
          El sistema de inteligencia geopolítica más avanzado de la historia. Diseñado para anticipar colapsos, erradicar conflictos y garantizar la supervivencia global.
        </p>
      </motion.div>
      {/* Tierra central protagónica */}
      <motion.div
        initial={{ opacity: 0, scale: 0.86, y: 100 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 1 }}
        className="relative z-10 w-full flex justify-center mt-6"
        style={{ maxWidth: "1000px" }}
      >
        <div className="w-full flex flex-col items-center justify-center gap-6">
          <div className="w-full" style={{ maxWidth: 760 }}>
            <div className="w-full h-[320px] md:h-[420px] lg:h-[520px] rounded-xl overflow-hidden relative">
              <Earth3D quality={quality} />
            </div>
            <div className="mt-3 flex items-center justify-center gap-2">
              <div className="text-xs text-white/70 mr-2 hidden md:block">Calidad:</div>
              <div className="inline-flex rounded-full bg-white/4 p-1">
                {['low','auto','high'].map(q => (
                  <button
                    key={q}
                    onClick={() => setQuality(q)}
                    className={`px-3 py-1 text-xs rounded-full font-medium ${quality===q ? 'bg-white/90 text-black' : 'text-white/70'}`}
                    aria-pressed={quality===q}
                  >{q}</button>
                ))}
              </div>
            </div>
          </div>

          <div className="w-full max-w-4xl">
              <h3 className="text-white/80 text-sm mb-4 text-center">Comisiones destacadas</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {(() => {
                  // Ensure CEAP appears first among featured
                  const featured = commissions.slice();
                  const ceapIndex = featured.findIndex(x => x.id === 'ceap');
                  if (ceapIndex > -1) {
                    const [c] = featured.splice(ceapIndex, 1);
                    featured.unshift(c);
                  }
                  return featured.slice(0,3).map(c => (
                    <div key={c.id} className="h-full">
                      <CommissionCard 
                        compact 
                        id={c.id} 
                        name={c.name} 
                        topic={c.topic} 
                        logo={c.logo} 
                        onClick={() => navigate(`/commission/${c.id}`)}
                      />
                    </div>
                  ))
                })()}
              </div>
          </div>
        </div>
      </motion.div>
      {/* Flecha scroll */}
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 0.9, y: 0 }}
        transition={{ delay: 0.8, duration: 0.7, repeat: Infinity, repeatType: "reverse", repeatDelay: 1 }}
        className="absolute left-0 right-0 mx-auto bottom-6 flex flex-col items-center z-20 pointer-events-none"
      >
        <svg className="animate-bounce w-8 h-8 text-[#56f3f7]" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
          <path d="M12 16l-6-6h12l-6 6z" fill="currentColor" />
        </svg>
        <span className="text-sm md:text-base text-[#e2fcfc] uppercase mt-2 tracking-wider font-semibold">Explora Polaris</span>
      </motion.div>
    </section>
  );
}