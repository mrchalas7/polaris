import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { LayoutDashboard, MessageSquare, Menu, X, ChevronDown } from 'lucide-react';
import MarkdownRenderer from '../../components/MarkdownRenderer';

// --- Componentes Visuales Específicos de AG2 ---

const TickerTape = () => {
  const [items, setItems] = useState([
    "🔄 Inicializando AG2 Market Feed...",
    "📡 Conectando con satélites financieros...",
    "🌍 Escaneando riesgos globales..."
  ]);

  useEffect(() => {
    const fetchTicker = async () => {
      try {
        const res = await fetch('/api/market-ticker');
        if (res.ok) {
          const data = await res.json();
          if (data.items && Array.isArray(data.items)) {
            setItems(data.items);
          }
        }
      } catch (e) {
        console.error("Failed to load ticker:", e);
        // Fallback silent, keep initial or previous state
      }
    };

    fetchTicker();
    // Refresh every hour just in case the user keeps the tab open
    const interval = setInterval(fetchTicker, 60 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full bg-[#0a1018] border-b border-indigo-500/20 overflow-hidden py-1.5 flex items-center relative z-20">
      <div className="absolute inset-0 bg-indigo-500/5 pointer-events-none" />
      <div className="whitespace-nowrap animate-marquee flex gap-12 text-xs font-mono text-cyan-400/90 tracking-wide">
        {items.map((item, idx) => {
          // Handle both string items (initial state) and object items (API response)
          const isString = typeof item === 'string';
          const text = isString 
            ? item 
            : `${item.symbol}: ${item.price} (${item.change})`;
            
          const isAlert = isString 
            ? (item.includes('ALERTA') || item.includes('RIESGO'))
            : (item.trend === 'down'); // Example logic for objects

          return (
            <span key={idx} className="flex items-center gap-2">
              {isAlert ? (
                <span className="w-2 h-2 bg-rose-500 rounded-full animate-pulse"/>
              ) : null}
              {text}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const StatCard = ({ label, value, trend, color }) => (
  <div className={`bg-[#0b1622]/80 backdrop-blur-md border border-${color}-500/20 p-4 rounded-xl relative overflow-hidden group hover:border-${color}-500/40 transition-all duration-300`}>
    <div className={`absolute top-0 right-0 w-24 h-24 bg-${color}-500/5 rounded-full blur-2xl -mr-10 -mt-10 transition-all group-hover:bg-${color}-500/10`} />
    <h4 className="text-[10px] text-gray-400 uppercase tracking-widest mb-2 font-semibold">{label}</h4>
    <div className="flex items-end justify-between relative z-10">
      <span className="text-2xl font-bold text-white font-mono tracking-tighter">{value}</span>
      <div className={`flex items-center gap-1 text-xs font-medium ${trend === 'up' ? 'text-emerald-400' : 'text-rose-400'} bg-${trend === 'up' ? 'emerald' : 'rose'}-500/10 px-2 py-0.5 rounded`}>
        {trend === 'up' ? '▲' : '▼'}
        <span>{trend === 'up' ? '+2.4%' : '-1.1%'}</span>
      </div>
    </div>
  </div>
);

const GeopoliticalMap = ({ onZoneSelect }) => {
  const [activeId, setActiveId] = useState(null);

  const hotspots = [
    { id: 1, x: 76, y: 32, color: 'rose', label: 'ASIA-PACÍFICO', risk: 'CRÍTICO', details: 'Disputas territoriales y cadena de suministro tecnológico.', query: 'Analiza el impacto en la cadena de suministro tecnológica por las tensiones en el Mar de China Meridional.' },
    { id: 2, x: 53, y: 22, color: 'amber', label: 'EUROPA', risk: 'ALTO', details: 'Crisis energética y fragmentación regulatoria.', query: 'Informe de situación sobre la seguridad energética en Europa y precios del gas natural.' },
    { id: 3, x: 18, y: 30, color: 'emerald', label: 'NORTEAMÉRICA', risk: 'MEDIO', details: 'Política monetaria y desaceleración industrial.', query: 'Estado actual de la inflación en EE.UU. y posibles decisiones de la Reserva Federal.' },
    { id: 4, x: 58, y: 42, color: 'rose', label: 'ORIENTE MEDIO', risk: 'EXTREMO', details: 'Bloqueo de rutas marítimas y volatilidad del crudo.', query: 'Evalúa el riesgo de cierre del Estrecho de Ormuz y su impacto en el precio del petróleo.' },
    { id: 5, x: 28, y: 65, color: 'indigo', label: 'LATAM', risk: 'ALTO', details: 'Crisis de deuda y extracción de litio.', query: 'Análisis de sostenibilidad de deuda soberana en América Latina frente al fortalecimiento del dólar.' },
  ];

  return (
    <div className="h-full w-full bg-[#081018] rounded-xl border border-indigo-500/20 relative overflow-hidden group shadow-inner shadow-black/50 flex flex-col">
      {/* Header del Mapa */}
      <div className="absolute top-0 left-0 right-0 p-3 flex justify-between items-start z-20 pointer-events-none">
        <div className="bg-black/60 backdrop-blur px-2 py-1 rounded border border-indigo-500/30">
           <h4 className="text-[10px] font-bold text-indigo-300 uppercase tracking-widest flex items-center gap-2">
             <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></span>
             GLOBAL THREAT MONITOR
           </h4>
        </div>
        <div className="bg-indigo-900/20 px-2 py-1 rounded text-[9px] text-indigo-300 font-mono animate-pulse">
          INTERACTIVE MODE: ACTIVE
        </div>
      </div>

      {/* Map Container */}
      <div className="relative flex-1 w-full h-full cursor-crosshair">
        {/* Grid Background */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(30,58,138,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(30,58,138,0.1)_1px,transparent_1px)] bg-[size:20px_20px]" />
        
        {/* World Map Silhouette (Improved Abstract) */}
        <svg className="absolute inset-0 w-full h-full text-indigo-900/30 drop-shadow-[0_0_5px_rgba(99,102,241,0.3)]" viewBox="0 0 100 60" preserveAspectRatio="none">
           {/* North America */}
           <path d="M10,10 L30,8 L35,25 L20,30 Z" fill="currentColor" stroke="rgba(99,102,241,0.3)" strokeWidth="0.5" />
           {/* South America */}
           <path d="M22,32 L32,32 L30,55 L20,45 Z" fill="currentColor" stroke="rgba(99,102,241,0.3)" strokeWidth="0.5" />
           {/* Europe */}
           <path d="M45,10 L60,8 L62,20 L50,22 Z" fill="currentColor" stroke="rgba(99,102,241,0.3)" strokeWidth="0.5" />
           {/* Africa */}
           <path d="M48,25 L65,25 L60,50 L45,40 Z" fill="currentColor" stroke="rgba(99,102,241,0.3)" strokeWidth="0.5" />
           {/* Asia */}
           <path d="M65,10 L90,10 L85,35 L68,30 Z" fill="currentColor" stroke="rgba(99,102,241,0.3)" strokeWidth="0.5" />
           {/* Australia */}
           <path d="M75,40 L90,40 L88,55 L75,52 Z" fill="currentColor" stroke="rgba(99,102,241,0.3)" strokeWidth="0.5" />
        </svg>

        {/* Region Labels */}
        <div className="absolute inset-0 pointer-events-none">
            <span className="absolute top-[20%] left-[20%] text-[8px] font-bold text-indigo-500/20 tracking-[0.2em]">AMERICAS</span>
            <span className="absolute top-[20%] left-[50%] text-[8px] font-bold text-indigo-500/20 tracking-[0.2em]">EMEA</span>
            <span className="absolute top-[20%] left-[80%] text-[8px] font-bold text-indigo-500/20 tracking-[0.2em]">APAC</span>
        </div>
        
        {/* Radar Sweep Animation */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-500/10 to-transparent w-full h-[15%] animate-scan pointer-events-none border-b border-cyan-500/20" />

        {/* Hotspots */}
        {hotspots.map((spot) => (
          <button
            key={spot.id}
            onClick={() => onZoneSelect && onZoneSelect(spot.query)}
            onMouseEnter={() => setActiveId(spot.id)}
            onMouseLeave={() => setActiveId(null)}
            className="absolute group/point focus:outline-none z-30"
            style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
          >
            {/* Ping Effect */}
            <span className={`absolute -inset-4 rounded-full bg-${spot.color}-500/20 animate-ping`} />
            {/* Dot */}
            <span className={`relative block w-3 h-3 bg-${spot.color}-500 rounded-full shadow-[0_0_15px_currentColor] border border-white/40 transition-transform duration-300 group-hover/point:scale-150 group-hover/point:bg-white`} />
            
            {/* Label (Always visible but dim, bright on hover) */}
            <span className={`absolute top-4 left-1/2 -translate-x-1/2 text-[9px] font-mono font-bold tracking-wider whitespace-nowrap transition-all duration-300 ${activeId === spot.id ? 'text-white scale-110 bg-black/50 px-1 rounded' : 'text-indigo-400/60'}`}>
              {spot.label}
            </span>

            {/* Info Card (Only on Hover) */}
            <div className={`absolute w-64 pointer-events-none transition-all duration-300 z-50 
              ${(spot.x > 35 && spot.x < 65) 
                  ? (spot.y < 50 ? 'top-6 left-1/2 -translate-x-1/2 origin-top' : 'bottom-6 left-1/2 -translate-x-1/2 origin-bottom')
                  : (spot.x > 50 ? 'top-1/2 -translate-y-1/2 right-6 origin-right' : 'top-1/2 -translate-y-1/2 left-6 origin-left')
              }
              ${activeId === spot.id 
                ? 'opacity-100 scale-100 translate-x-0 translate-y-0' 
                : (spot.x > 35 && spot.x < 65)
                    ? (spot.y < 50 ? 'opacity-0 scale-95 -translate-y-4' : 'opacity-0 scale-95 translate-y-4')
                    : (spot.x > 50 ? 'opacity-0 scale-95 translate-x-4' : 'opacity-0 scale-95 -translate-x-4')
              }`}>
               <div className="bg-[#0b1221]/95 border border-indigo-500/40 p-3 rounded-lg backdrop-blur-xl shadow-[0_0_30px_rgba(0,0,0,0.8)] relative">
                  {/* Connector Line */}
                  <div className={`absolute bg-indigo-500/50 
                    ${(spot.x > 35 && spot.x < 65)
                        ? (spot.y < 50 ? '-top-6 left-1/2 -translate-x-1/2 w-[1px] h-6' : '-bottom-6 left-1/2 -translate-x-1/2 w-[1px] h-6')
                        : (spot.x > 50 ? 'top-1/2 -right-6 -translate-y-1/2 w-6 h-[1px]' : 'top-1/2 -left-6 -translate-y-1/2 w-6 h-[1px]')
                    }`}></div>
                  <div className={`absolute w-1 h-1 bg-indigo-400 rounded-full 
                    ${(spot.x > 35 && spot.x < 65)
                        ? (spot.y < 50 ? '-top-1 left-1/2 -translate-x-1/2' : '-bottom-1 left-1/2 -translate-x-1/2')
                        : (spot.x > 50 ? 'top-1/2 -right-1 -translate-y-1/2' : 'top-1/2 -left-1 -translate-y-1/2')
                    }`}></div>

                  <div className="flex justify-between items-center mb-2 border-b border-white/10 pb-1">
                    <span className="text-xs font-bold text-white">{spot.label}</span>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded bg-${spot.color}-500/20 text-${spot.color}-300 border border-${spot.color}-500/30 font-mono`}>{spot.risk}</span>
                  </div>
                  <p className="text-[10px] text-gray-300 leading-snug mb-2">{spot.details}</p>
                  <div className="text-[9px] text-cyan-400 font-mono flex items-center gap-1 bg-cyan-950/30 p-1 rounded border border-cyan-900/50 justify-center hover:bg-cyan-900/30 transition-colors">
                    <span className="animate-pulse">◉</span> CLICK TO ANALYZE IMPACT
                  </div>
               </div>
            </div>
          </button>
        ))}
      </div>
      
      {/* Legend / Status Footer */}
      <div className="h-8 bg-[#050a10] border-t border-indigo-500/20 flex items-center justify-between px-4 text-[9px] font-mono text-gray-500 z-20">
         <div className="flex gap-4">
            <div className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span> CRITICAL</div>
            <div className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span> HIGH</div>
            <div className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> STABLE</div>
         </div>
         <div className="text-indigo-400/50 flex items-center gap-2">
            <span>MONITORING GLOBAL TRADE ROUTES</span>
            <span className="w-2 h-2 border-2 border-indigo-500/50 border-t-transparent rounded-full animate-spin"></span>
         </div>
      </div>
      
      <style>{`
        @keyframes scan {
          0% { top: -20%; opacity: 0; }
          20% { opacity: 1; }
          80% { opacity: 1; }
          100% { top: 120%; opacity: 0; }
        }
        .animate-scan {
          animation: scan 3s linear infinite;
        }
      `}</style>
    </div>
  );
};


// --- App Principal ---

export default function AG2App({ commission }) {
  const [mobileTab, setMobileTab] = useState('dashboard'); // 'dashboard' | 'chat'
  const [messages, setMessages] = useState([
    { 
      role: 'assistant', 
      content: `**Unidad de Inteligencia Geoeconómica Activada.**\n\nSoy Polaris-AG2. Monitoreo en tiempo real las tensiones comerciales y financieras globales.\n\n**Objetivos de Análisis:**\n\n*   Impacto de nuevas sanciones tecnológicas.\n*   Rutas alternativas ante bloqueo naval.\n*   Protocolo de defensa ante inflación importada.` 
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [latency, setLatency] = useState(24);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Real Latency Monitor
  useEffect(() => {
    const checkLatency = async () => {
      const start = performance.now();
      try {
        await fetch('/robots.txt', { method: 'HEAD', cache: 'no-store' });
        const end = performance.now();
        setLatency(Math.round(end - start));
      } catch (e) {
        // Fallback if fetch fails
      }
    };

    checkLatency();
    const interval = setInterval(checkLatency, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      // Use relative URL to leverage the proxy (same as Channel.jsx)
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg], // Send full history
          pregunta: input, // Explicit question for compatibility
          commission: 'ag2', // Usará contexto_ag2.txt
          dominio: 'Geoeconomía' // Refuerzo de dominio
        })
      });
      
      const text = await response.text();
      let data = null;
      try { data = JSON.parse(text); } catch(e) { /* ignore */ }
      
      // Robust response extraction (matching Channel.jsx logic)
      const reply = data?.output || data?.respuesta || data?.response || data?.raw?.respuesta || text || "Error en la respuesta del servidor.";
      
      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
    } catch (error) {
      console.error("Error:", error);
      setMessages(prev => [...prev, { role: 'assistant', content: "⚠️ **ERROR DE CONEXIÓN CON EL NÚCLEO.** No se pueden recuperar datos del mercado en este momento." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen bg-[#050b14] text-slate-200 font-sans selection:bg-indigo-500/30 flex flex-col overflow-hidden">
      {/* Background Grid Effect */}
      <div className="fixed inset-0 z-0 pointer-events-none bg-[linear-gradient(rgba(16,30,50,0.3)_1px,transparent_1px),linear-gradient(90deg,rgba(16,30,50,0.3)_1px,transparent_1px)] bg-[size:50px_50px] opacity-20" />

      {/* Header Estilo Bloomberg/Terminal */}
      <header className="bg-[#081018]/90 backdrop-blur-md border-b border-indigo-500/20 sticky top-0 z-50 shadow-lg shadow-black/20">
        <div className="flex items-center justify-between px-6 py-3">
          <div className="flex items-center gap-4">
            <Link to="/" className="p-2 hover:bg-white/5 rounded-lg transition-colors group border border-transparent hover:border-white/10">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-indigo-400 group-hover:text-white transition-colors">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
            </Link>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-3">
                <span className="text-2xl filter drop-shadow-[0_0_8px_rgba(99,102,241,0.5)]">💼</span> 
                <span className="tracking-widest">AG2 <span className="text-indigo-400">NEXUS</span></span>
              </h1>
              <p className="text-[10px] text-indigo-300/60 uppercase tracking-[0.2em] font-mono">Economic Intelligence Unit</p>
            </div>
          </div>
          <div className="flex gap-6 items-center">
             <div className="hidden md:block text-right">
                <div className="text-[10px] text-gray-500 font-mono mb-0.5">SYSTEM STATUS</div>
                <div className="text-xs font-bold text-emerald-400 animate-pulse flex items-center justify-end gap-1.5">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full"/> ONLINE
                </div>
             </div>
          </div>
        </div>
        <TickerTape />
      </header>

      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden relative z-10">
        
        {/* Panel Izquierdo: Dashboard Visual */}
        <aside className={`
            lg:flex w-full lg:w-[400px] flex-col border-r border-indigo-500/20 bg-[#060d15]/95 backdrop-blur p-5 gap-5 overflow-y-auto custom-scrollbar
            ${mobileTab === 'dashboard' ? 'flex' : 'hidden'}
        `}>
          <details className="group" open>
            <summary className="flex justify-between items-center mb-3 cursor-pointer list-none">
                <h3 className="text-[10px] font-mono text-indigo-400 uppercase tracking-wider">Indicadores de Mercado</h3>
                <ChevronDown size={14} className="text-indigo-400 transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <StatCard label="Riesgo Global" value="ALTO" trend="down" color="rose" />
                <StatCard label="Cadena Suministro" value="92%" trend="up" color="emerald" />
                <StatCard label="Volatilidad" value="18.4" trend="up" color="amber" />
                <StatCard label="Reservas" value="STBL" trend="up" color="indigo" />
            </div>
          </details>
          
          <div className="flex-1 min-h-[320px] flex flex-col bg-[#081018] rounded-xl border border-indigo-500/20 p-1 shadow-lg">
            <div className="flex justify-between items-center px-3 py-2 border-b border-indigo-500/10 mb-1">
               <h3 className="text-[10px] font-mono text-indigo-400 uppercase tracking-wider">Mapa de Calor Geopolítico</h3>
               <span className="text-[10px] text-rose-400 animate-pulse">● LIVE</span>
            </div>
            <GeopoliticalMap onZoneSelect={(query) => { setInput(query); setMobileTab('chat'); }} />
          </div>

          <details className="group" open>
            <summary className="flex justify-between items-center mb-3 cursor-pointer list-none">
                <h3 className="text-xs font-bold text-white flex items-center gap-2 uppercase tracking-wider">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
                Quick Action Protocols
                </h3>
                <ChevronDown size={14} className="text-white transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <div className="bg-gradient-to-br from-indigo-900/20 to-slate-900/50 p-5 rounded-xl border border-indigo-500/20 shadow-lg">
                <div className="flex flex-wrap gap-2">
                <button onClick={() => { setInput("Generar protocolo de contingencia para interrupción de suministro de semiconductores."); setMobileTab('chat'); }} className="text-xs bg-indigo-500/10 hover:bg-indigo-500/30 text-indigo-200 px-3 py-2 rounded border border-indigo-500/30 hover:border-indigo-400/50 transition-all flex-grow text-left font-mono">
                    📉 CRISIS: CHIPS
                </button>
                <button onClick={() => { setInput("Analizar impacto de nuevas sanciones al sistema SWIFT en economías emergentes."); setMobileTab('chat'); }} className="text-xs bg-indigo-500/10 hover:bg-indigo-500/30 text-indigo-200 px-3 py-2 rounded border border-indigo-500/30 hover:border-indigo-400/50 transition-all flex-grow text-left font-mono">
                    🏦 ALERT: SWIFT
                </button>
                <button onClick={() => { setInput("Estrategia de diversificación de reservas ante caída del dólar."); setMobileTab('chat'); }} className="text-xs bg-indigo-500/10 hover:bg-indigo-500/30 text-indigo-200 px-3 py-2 rounded border border-indigo-500/30 hover:border-indigo-400/50 transition-all flex-grow text-left font-mono">
                    💵 STRATEGY: FOREX
                </button>
                </div>
            </div>
          </details>
        </aside>

        {/* Panel Derecho: Chat Interface */}
        <section className={`
            flex-1 flex-col bg-[#050b14]/50 relative
            ${mobileTab === 'chat' ? 'flex' : 'hidden lg:flex'}
        `}>
          {/* Chat Area */}
          <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 scroll-smooth custom-scrollbar">
            <AnimatePresence>
              {messages.map((msg, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[85%] md:max-w-[75%] rounded-2xl p-5 shadow-xl backdrop-blur-md border ${
                    msg.role === 'user' 
                      ? 'bg-indigo-600/90 border-indigo-500/50 text-white rounded-br-none' 
                      : 'bg-[#0f1c29]/90 border-indigo-500/20 text-indigo-100 rounded-bl-none'
                  }`}>
                    {msg.role === 'assistant' && (
                      <div className="flex items-center gap-2 mb-3 border-b border-white/5 pb-2">
                        <div className="w-5 h-5 rounded bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-[10px] font-bold text-white shadow-lg">P</div>
                        <span className="text-xs font-mono text-indigo-300 tracking-wider">POLARIS AG2 CORE</span>
                      </div>
                    )}
                    <div className="prose prose-invert prose-sm max-w-none leading-relaxed">
                      {msg.role === 'assistant' ? (
                        <MarkdownRenderer text={msg.content} />
                      ) : (
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {isLoading && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                <div className="bg-[#0f1c29]/80 border border-indigo-500/20 rounded-2xl rounded-bl-none p-4 flex items-center gap-4 shadow-lg backdrop-blur-sm">
                  <div className="flex gap-1.5">
                    <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}/>
                    <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}/>
                    <span className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}/>
                  </div>
                  <span className="text-xs text-cyan-300 font-mono animate-pulse tracking-widest">PROCESANDO DATOS DE MERCADO...</span>
                </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-6 bg-[#081018]/95 border-t border-indigo-500/20 backdrop-blur-md">
            <form onSubmit={handleSend} className="relative max-w-5xl mx-auto">
              <div className="absolute inset-0 bg-indigo-500/5 rounded-xl blur-xl pointer-events-none"></div>
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Solicita análisis de impacto, protocolos de crisis o datos de mercado..."
                className="relative w-full bg-[#050b14] text-white placeholder-indigo-400/30 border border-indigo-500/30 rounded-xl py-4 pl-6 pr-16 focus:outline-none focus:border-cyan-400/50 focus:ring-1 focus:ring-cyan-400/50 transition-all shadow-inner font-mono text-sm"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="absolute right-2 top-2 bottom-2 aspect-square bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg flex items-center justify-center transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-indigo-500/25"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13"></line>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                </svg>
              </button>
            </form>
            <div className="text-center mt-3 flex justify-center gap-4 text-[10px] text-indigo-500/40 font-mono uppercase tracking-widest">
               <span>SECURE CONNECTION: TLS 1.3</span>
               <span className={latency > 100 ? "text-amber-500/60" : ""}>LATENCY: {latency}ms</span>
               <span>SERVER: AG2-NODE-01</span>
            </div>
          </div>
        </section>
      </main>

      {/* Mobile Bottom Navigation */}
      <div className="lg:hidden bg-[#081018] border-t border-indigo-500/20 flex justify-around items-center pb-safe pt-2">
        <button 
          onClick={() => setMobileTab('dashboard')}
          className={`flex flex-col items-center p-2 ${mobileTab === 'dashboard' ? 'text-cyan-400' : 'text-indigo-400/50'}`}
        >
          <LayoutDashboard size={20} />
          <span className="text-[10px] font-mono mt-1">DASHBOARD</span>
        </button>
        <button 
          onClick={() => setMobileTab('chat')}
          className={`flex flex-col items-center p-2 ${mobileTab === 'chat' ? 'text-cyan-400' : 'text-indigo-400/50'}`}
        >
          <MessageSquare size={20} />
          <span className="text-[10px] font-mono mt-1">INTEL CHAT</span>
        </button>
      </div>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(10, 20, 30, 0.5);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(99, 102, 241, 0.3);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(99, 102, 241, 0.5);
        }
        @keyframes dash {
          to {
            stroke-dashoffset: -100;
          }
        }
        .animate-dash {
          stroke-dasharray: 5;
          animation: dash 3s linear infinite;
        }
      `}</style>
    </div>
  );
}
