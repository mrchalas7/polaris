import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import commissions from '../data/commissions';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function CommissionPresentation() {
  const { id } = useParams();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  const commission = commissions.find(c => c.id === id);

  if (!commission) {
    return <div className="text-white text-center pt-20">Comisión no encontrada.</div>;
  }

  // Definir estilos visuales basados en el ID para personalización extrema
  const getTheme = (id) => {
    switch(id) {
      case 'csw':
        return {
          bg: 'from-slate-950 via-fuchsia-950 to-slate-950',
          accent: 'text-fuchsia-400',
          gradient: 'from-fuchsia-900/50 to-slate-900',
          heroImg: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?q=80&w=2574&auto=format&fit=crop'
        };
      case 'peacebuilding':
        return {
          bg: 'from-slate-950 via-[#002a2a] to-slate-950',
          accent: 'text-emerald-400',
          gradient: 'from-emerald-900/40 to-slate-900',
          heroImg: 'https://images.unsplash.com/photo-1614728853913-1e221a6572e1?q=80&w=2671&auto=format&fit=crop'
        };
      case 'ag2': return { 
        bg: 'bg-[#0a0f1c]', 
        accent: 'text-cyan-400', 
        gradient: 'from-blue-900 via-slate-900 to-black',
        particleColor: 'bg-cyan-500',
        heroImg: 'https://images.unsplash.com/photo-1611974765270-ca1258634369?q=80&w=2664&auto=format&fit=crop', // Trading/Finance
        icon: '💼'
      };
      case 'ag3': return { 
        bg: 'bg-[#0f172a]', 
        accent: 'text-purple-400', 
        gradient: 'from-purple-900 via-slate-900 to-black',
        particleColor: 'bg-purple-500',
        heroImg: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=2070&auto=format&fit=crop', // Cyber/Brain
        icon: '🧠'
      };
      case 'csnu-extremo': return { 
        bg: 'bg-[#1a0505]', 
        accent: 'text-red-500', 
        gradient: 'from-red-950 via-slate-900 to-black',
        particleColor: 'bg-red-600',
        heroImg: 'https://images.unsplash.com/photo-1555848962-6e79363ec58f?q=80&w=2633&auto=format&fit=crop', // Conflict/War room
        icon: '⚔️'
      };
      case 'carp': return { 
        bg: 'bg-[#0f172a]', 
        accent: 'text-sky-400', 
        gradient: 'from-slate-900 via-blue-950 to-black',
        particleColor: 'bg-sky-500',
        heroImg: 'https://images.unsplash.com/photo-1473893604213-3df9c456178c?q=80&w=2070&auto=format&fit=crop', // Police Lights / Aesthetic (Fixed)
        icon: '🛡️'
      };
      case 'cij': return { 
        bg: 'bg-[#1c1917]', 
        accent: 'text-amber-400', 
        gradient: 'from-stone-900 via-neutral-900 to-black',
        particleColor: 'bg-amber-500',
        heroImg: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?q=80&w=2670&auto=format&fit=crop', // Law/Gavel (Moved from CARP)
        icon: '⚖️'
      };
      case 'ceap': return { 
        bg: 'bg-[#022c22]', 
        accent: 'text-emerald-400', 
        gradient: 'from-emerald-950 via-slate-900 to-black',
        particleColor: 'bg-emerald-500',
        heroImg: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2672&auto=format&fit=crop', // Tech/Bio
        icon: '📊'
      };
      case 'publiclab': return { 
        bg: 'bg-[#0f172a]', 
        accent: 'text-indigo-400', 
        gradient: 'from-indigo-950 via-slate-900 to-black',
        particleColor: 'bg-indigo-500',
        heroImg: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?q=80&w=2070&auto=format&fit=crop', // Strategic Meeting / Innovation Lab
        icon: '🧭'
      };
      case 'onu_turismo': return { 
        bg: 'bg-[#001529]', 
        accent: 'text-[#d4af37]', 
        gradient: 'from-[#001529] via-slate-900 to-black',
        particleColor: 'bg-[#d4af37]',
        heroImg: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop', // Space/Earth
        icon: '🛰️'
      };
      case 'coi': return { 
        bg: 'bg-[#050505]', 
        accent: 'text-yellow-500', 
        gradient: 'from-slate-900 via-[#0a0a0a] to-black',
        particleColor: 'bg-yellow-600',
        heroImg: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?q=80&w=2070&auto=format&fit=crop', // Sports/Stadium
        icon: '🥇'
      };
      default: return { 
        bg: 'bg-slate-900', 
        accent: 'text-white', 
        gradient: 'from-slate-800 to-black',
        particleColor: 'bg-white',
        heroImg: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2672&auto=format&fit=crop',
        icon: '🌐'
      };
    }
  };

  const theme = getTheme(id);

  return (
    <div className={`min-h-screen ${theme.bg} text-white font-sans selection:bg-white/20 overflow-x-hidden`}>
      <Navbar />
      
      {/* HERO SECTION */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <img 
            src={theme.heroImg} 
            alt="Background" 
            className="w-full h-full object-cover opacity-60 scale-105"
            onError={(e) => {
              e.target.onerror = null; 
              e.target.src = 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1600&auto=format&fit=crop';
            }}
          />
          <div className={`absolute inset-0 bg-gradient-to-b ${theme.gradient} opacity-60`}></div>
        </div>

        {/* Animated Particles */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className={`absolute w-1 h-1 rounded-full ${theme.particleColor} opacity-30`}
              initial={{ x: Math.random() * window.innerWidth, y: Math.random() * window.innerHeight }}
              animate={{ y: [null, Math.random() * -100], opacity: [0, 0.5, 0] }}
              transition={{ duration: Math.random() * 5 + 5, repeat: Infinity, ease: "linear" }}
            />
          ))}
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center pt-20">
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1 }}
          >
            <div className={`inline-block px-4 py-1 rounded-full border border-white/10 bg-white/5 backdrop-blur-sm text-xs font-mono tracking-widest mb-6 ${theme.accent}`}>
              SISTEMA POLARIS V.6.0
            </div>
            <h1 className="text-5xl md:text-7xl font-black tracking-tighter leading-tight mb-6">
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-white to-white/50">{commission.name}</span>
              <span className={`text-2xl md:text-3xl font-light ${theme.accent} block mt-2`}>Protocolo de Intervención</span>
            </h1>
            <p className="text-lg text-slate-300 leading-relaxed max-w-xl mb-8 border-l-2 border-white/10 pl-6">
              {commission.topic}
            </p>
            
            <div className="flex flex-wrap gap-4">
              <Link 
                to={`/solution/${id}`}
                className={`px-8 py-4 rounded-lg font-bold text-black bg-gradient-to-r from-white to-slate-300 hover:scale-105 transition-transform shadow-[0_0_30px_rgba(255,255,255,0.2)] flex items-center gap-3`}
              >
                <span>INICIAR SISTEMA</span>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
              </Link>
              <a href="#problem" className="px-8 py-4 rounded-lg font-bold text-white border border-white/20 hover:bg-white/5 transition-colors">
                ANÁLISIS DE SITUACIÓN
              </a>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, delay: 0.2 }}
            className="relative block mt-12 lg:mt-0"
          >
            <div className={`absolute inset-0 ${theme.particleColor} blur-[100px] opacity-20 animate-pulse`}></div>
            <div className="relative bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-2xl shadow-2xl transform lg:rotate-3 hover:rotate-0 transition-transform duration-500">
              <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
                <div className="text-xs font-mono text-slate-400">ESTADO: CRÍTICO</div>
                <div className="flex gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                </div>
              </div>
              <div className="space-y-4 font-mono text-sm text-slate-300">
                <div className="flex justify-between">
                  <span>&gt; Analizando vectores de amenaza...</span>
                  <span className={theme.accent}>100%</span>
                </div>
                <div className="flex justify-between">
                  <span>&gt; Calculando impacto geopolítico...</span>
                  <span className={theme.accent}>COMPLETE</span>
                </div>
                <div className="h-32 bg-black/30 rounded border border-white/5 p-2 overflow-hidden relative">
                  <div className="absolute inset-0 bg-[url('https://media.giphy.com/media/3o7qE1YN7aQfVUTtW8/giphy.gif')] opacity-10 bg-cover"></div>
                  <div className="relative z-10">
                    <p>&gt; DETECTADA INESTABILIDAD EN SECTOR 7.</p>
                    <p>&gt; REQUIERE INTERVENCIÓN INMEDIATA.</p>
                    <p className={`mt-2 ${theme.accent} animate-pulse`}>&gt; RECOMENDACIÓN: ACTIVAR PROTOCOLO {commission.name}</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* PROBLEM SECTION (Dark & Gritty) */}
      <section id="problem" className="py-24 bg-black relative z-10">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl font-bold mb-6 text-slate-200">El Conflicto</h2>
              <p className="text-slate-400 text-lg leading-relaxed mb-6">
                {commission.problem || "La estructura actual es incapaz de procesar la complejidad de esta crisis. Los métodos tradicionales de diplomacia son lentos, reactivos y a menudo ineficaces frente a amenazas que evolucionan en tiempo real."}
              </p>
              <ul className="space-y-4">
                <li className="flex items-center gap-3 text-slate-300">
                  <span className="text-red-500">✕</span> Burocracia paralizante
                </li>
                <li className="flex items-center gap-3 text-slate-300">
                  <span className="text-red-500">✕</span> Datos fragmentados
                </li>
                <li className="flex items-center gap-3 text-slate-300">
                  <span className="text-red-500">✕</span> Falta de visión prospectiva
                </li>
              </ul>
            </div>
            <div className="relative w-full">
              <div className="absolute -inset-4 bg-red-900/20 blur-xl rounded-full"></div>
              <img 
                src={commission.conflictImg}
                alt="Conflict Zone" 
                className="relative w-full h-auto rounded-lg border border-white/10 shadow-2xl"
                onError={(e) => {
                  e.target.onerror = null; 
                  e.target.src = 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&auto=format&fit=crop';
                }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* SOLUTION SECTION (The Revolution) */}
      <section className={`py-24 bg-gradient-to-b ${theme.gradient} relative overflow-hidden`}>
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
        
        <div className="max-w-6xl mx-auto px-6 text-center relative z-10">
          <div className={`inline-block mb-4 ${theme.accent} font-bold tracking-widest uppercase`}>La Revolución Polaris</div>
          <h2 className="text-4xl md:text-6xl font-black text-white mb-12">Arquitectura de Solución</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {commission.features ? (
              commission.features.map((feature, index) => (
                <FeatureCard 
                  key={index}
                  icon={feature.icon} 
                  title={feature.title} 
                  desc={feature.desc}
                  theme={theme}
                />
              ))
            ) : (
              <>
                <FeatureCard 
                  icon="⚡" 
                  title="Velocidad Supersónica" 
                  desc="Análisis de datos en milisegundos para respuestas inmediatas ante crisis volátiles."
                  theme={theme}
                />
                <FeatureCard 
                  icon="🔮" 
                  title="Predicción Cuántica" 
                  desc="Modelos de IA que simulan escenarios futuros con una precisión del 94%."
                  theme={theme}
                />
                <FeatureCard 
                  icon="🌐" 
                  title="Consenso Digital" 
                  desc="Herramientas de negociación asistida que eliminan bloqueos diplomáticos."
                  theme={theme}
                />
              </>
            )}
          </div>

          <div className="mt-20">
            <p className="text-xl text-slate-300 max-w-3xl mx-auto mb-10">
              {commission.solution || `Polaris ${commission.name} no es solo una herramienta; es un arma de construcción masiva para la paz. Transforma el caos en orden mediante algoritmos de justicia y eficiencia.`}
            </p>
            <Link 
              to={`/solution/${id}`}
              className={`inline-flex items-center gap-3 px-10 py-5 rounded-full font-bold text-lg text-black bg-white hover:bg-slate-200 transition-colors shadow-[0_0_40px_rgba(255,255,255,0.3)]`}
            >
              ACCEDER AL PROTOCOLO {commission.name}
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

function FeatureCard({ icon, title, desc, theme }) {
  return (
    <div className="bg-white/5 backdrop-blur-md border border-white/10 p-8 rounded-2xl hover:bg-white/10 transition-colors text-left group">
      <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">{icon}</div>
      <h3 className={`text-xl font-bold text-white mb-3 group-hover:${theme.accent} transition-colors`}>{title}</h3>
      <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
    </div>
  );
}