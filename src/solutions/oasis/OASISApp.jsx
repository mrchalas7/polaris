import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Home, LayoutDashboard, MessageSquare, Settings, Menu, X, Globe, Shield, Zap, Activity, FileText, Scale, Users } from 'lucide-react';
import ClimateMap from './ClimateMap';
import NegotiationCanvas from './NegotiationCanvas';
import ClimateDebtCalculator from './ClimateDebtCalculator';
import CommissionIcon from '../../components/CommissionIcon';
import MarkdownRenderer from '../../components/MarkdownRenderer';

// --- CONFIGURATION & DATA ---

const THEME = {
  bg: "bg-[#001233]", // Deep Ocean
  sidebar: "bg-[#023e8a]/20", // Ocean Glass
  panel: "bg-[#001845]/60", 
  accent: "text-[#00b4d8]", // Cyan
  accentBorder: "border-[#00b4d8]/30",
  text: "text-cyan-100",
  textHead: "text-white",
  border: "border-cyan-500/20",
};

const ISLANDS = [
  { id: 'global', name: 'PANORAMA GLOBAL', status: 'MONITOREO' },
  { id: 'tuvalu', name: 'TUVALU', status: 'EXISTENCIAL' },
  { id: 'maldives', name: 'MALDIVAS', status: 'CRÍTICO' },
  { id: 'kiribati', name: 'KIRIBATI', status: 'CRÍTICO' },
  { id: 'marshall', name: 'ISLAS MARSHALL', status: 'ALTO' },
  { id: 'fiji', name: 'FIJI', status: 'ALTO' },
  { id: 'solomon', name: 'ISLAS SALOMÓN', status: 'ALTO' }
];

const ISLAND_DATA = {
    global: {
        temp_anomaly: "+1.42°C",
        co2_ppm: "426.8",
        sea_level_rise: "+3.4mm/año",
        loss_damage_fund: "$700M / $100B",
        time_to_threshold: "4 años, 2 meses"
    },
    tuvalu: {
        temp_anomaly: "+1.55°C",
        co2_ppm: "426.8",
        sea_level_rise: "+4.2mm/año",
        loss_damage_fund: "$12M (Solicitado)",
        time_to_threshold: "INMINENTE"
    },
    maldives: {
        temp_anomaly: "+1.48°C",
        co2_ppm: "426.8",
        sea_level_rise: "+3.8mm/año",
        loss_damage_fund: "$45M (Solicitado)",
        time_to_threshold: "8 años"
    },
    kiribati: {
        temp_anomaly: "+1.51°C",
        co2_ppm: "426.8",
        sea_level_rise: "+4.0mm/año",
        loss_damage_fund: "$22M (Solicitado)",
        time_to_threshold: "6 años"
    },
    marshall: {
        temp_anomaly: "+1.45°C",
        co2_ppm: "426.8",
        sea_level_rise: "+3.5mm/año",
        loss_damage_fund: "$18M (Solicitado)",
        time_to_threshold: "12 años"
    },
    fiji: {
        temp_anomaly: "+1.38°C",
        co2_ppm: "426.8",
        sea_level_rise: "+3.2mm/año",
        loss_damage_fund: "$55M (Solicitado)",
        time_to_threshold: "15 años"
    },
    solomon: {
        temp_anomaly: "+1.40°C",
        co2_ppm: "426.8",
        sea_level_rise: "+3.6mm/año",
        loss_damage_fund: "$30M (Solicitado)",
        time_to_threshold: "10 años"
    }
};

const INITIAL_CABLES = [
  { id: 1, time: '10:42Z', source: 'IPCC-AR7', content: 'Nuevo reporte indica aceleración del deshielo en Antártida Occidental. Revisión de proyecciones SLR: +10cm para 2050.', type: 'ALERTA' },
  { id: 2, time: '10:30Z', source: 'AOSIS-CHAIR', content: 'Borrador de posición conjunta para COP30 circulado. Énfasis en "Eliminación Gradual" vs "Reducción".', type: 'INFO' },
  { id: 3, time: '10:15Z', source: 'GCF-FUND', content: 'Aprobación de fondos para proyecto de adaptación costera en Funafuti (Tuvalu) retrasada por objeciones técnicas.', type: 'CRÍTICO' }
];

export default function OASISApp({ commission }) {
  const [activeIsland, setActiveIsland] = useState('global');
  const [view, setView] = useState('dashboard'); // dashboard, negotiation, debt
  const [cables, setCables] = useState(INITIAL_CABLES);
  const [input, setInput] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [activeMobileTab, setActiveMobileTab] = useState('map'); // map, chat
  const chatEndRef = useRef(null);

  // Detect Mobile
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [cables]);

  // --- REAL AI INTEGRATION ---
  const callPolarisAPI = async (text, context) => {
    try {
      const apiUrl = process.env.REACT_APP_POLARIS_API_URL || '/api/chat';
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pregunta: text,
          dominio: "OASIS Strategic Command",
          commission: "oasis", // Explicitly send 'oasis'
          contexto_adicional: context
        })
      });
      const data = await response.json();
      return data.respuesta;
    } catch (error) {
      console.error("Error calling Polaris API:", error);
      return "⚠️ ERROR DE CONEXIÓN CON EL NÚCLEO ESTRATÉGICO. Verifique que el servidor backend (puerto 5003) esté activo.";
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = { id: Date.now(), time: new Date().toISOString().slice(11,16) + 'Z', source: 'OPERADOR', content: input, type: 'USER' };
    setCables(prev => [...prev, userMsg]);
    setInput('');

    // Context for AI
    const context = `Island: ${activeIsland}. Data: ${JSON.stringify(ISLAND_DATA[activeIsland])}. View: ${view}.`;
    
    const aiResponseText = await callPolarisAPI(input, context);
    
    const aiMsg = { 
      id: Date.now() + 1, 
      time: new Date().toISOString().slice(11,16) + 'Z', 
      source: 'POLARIS-OASIS', 
      content: aiResponseText, 
      type: 'AI' 
    };
    setCables(prev => [...prev, aiMsg]);
  };

  return (
    <div className={`flex h-screen w-full ${THEME.bg} text-cyan-100 font-sans overflow-hidden`}>
      
      {/* MOBILE HEADER */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-[#001233]/90 backdrop-blur z-50 border-b border-cyan-500/20 flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
           <button onClick={() => setIsMobileMenuOpen(true)} className="text-cyan-400">
             <Menu size={24} />
           </button>
           <span className="font-bold text-white tracking-widest">OASIS</span>
        </div>
        <CommissionIcon id="oasis" logo="🌊" size={30} />
      </div>

      {/* MOBILE MENU OVERLAY */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)}>
          <div className="w-64 h-full bg-[#000a1a] border-r border-cyan-500/20 p-6" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-xl font-bold text-white">MENÚ</h2>
              <button onClick={() => setIsMobileMenuOpen(false)} className="text-cyan-400"><X size={24} /></button>
            </div>
            <nav className="flex flex-col gap-4">
              <Link to="/" className="flex items-center gap-3 text-cyan-300 hover:text-white p-2 rounded hover:bg-cyan-900/20">
                <Home size={20} /> Inicio
              </Link>
            </nav>
          </div>
        </div>
      )}

      {/* SIDEBAR - NAVIGATION (DESKTOP) */}
      <div className={`hidden lg:flex w-20 flex-col items-center py-6 border-r ${THEME.border} bg-[#000a1a]`}>
        <Link to="/" className="mb-8 hover:scale-110 transition-transform">
          <CommissionIcon id="oasis" logo="🌊" size={40} />
        </Link>
        
        <div className="flex flex-col gap-6 w-full">
          <button 
            onClick={() => setView('dashboard')}
            className={`p-3 w-full flex justify-center border-l-4 transition-all ${view === 'dashboard' ? 'border-cyan-400 bg-cyan-900/20 text-white' : 'border-transparent text-cyan-600 hover:text-cyan-400'}`}
            title="WAR ROOM"
          >
            <Globe size={24} />
          </button>
          <button 
            onClick={() => setView('negotiation')}
            className={`p-3 w-full flex justify-center border-l-4 transition-all ${view === 'negotiation' ? 'border-cyan-400 bg-cyan-900/20 text-white' : 'border-transparent text-cyan-600 hover:text-cyan-400'}`}
            title="NEGOTIATION ENGINE"
          >
            <Users size={24} />
          </button>
          <button 
            onClick={() => setView('debt')}
            className={`p-3 w-full flex justify-center border-l-4 transition-all ${view === 'debt' ? 'border-cyan-400 bg-cyan-900/20 text-white' : 'border-transparent text-cyan-600 hover:text-cyan-400'}`}
            title="DEBT CALCULATOR"
          >
            <Scale size={24} />
          </button>
        </div>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col relative pt-16 lg:pt-0">
        
        {/* HEADER (DESKTOP) */}
        <header className="hidden lg:flex h-16 border-b border-cyan-500/20 items-center justify-between px-6 bg-[#001233]/90 backdrop-blur z-10">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold tracking-widest text-white">
              OASIS <span className="text-cyan-500 text-sm align-top">COP30 STRATEGY</span>
            </h1>
            <div className="h-6 w-px bg-cyan-500/30 mx-2"></div>
            <span className="text-xs font-mono text-cyan-400">
              {view === 'dashboard' && "WAR ROOM // SITUATIONAL AWARENESS"}
              {view === 'negotiation' && "NEGOTIATION ENGINE // DRAFTING"}
              {view === 'debt' && "REPARATIONS // LOSS & DAMAGE"}
            </span>
          </div>
          
          {/* Island Selector (Only relevant for Dashboard/Debt maybe, but keep global) */}
          <div className="flex gap-2">
            {ISLANDS.map(island => (
              <button
                key={island.id}
                onClick={() => setActiveIsland(island.id)}
                className={`px-3 py-1 text-xs font-bold rounded border transition-all ${
                  activeIsland === island.id 
                  ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-[0_0_10px_rgba(34,211,238,0.3)]' 
                  : 'border-cyan-500/10 text-cyan-600 hover:text-cyan-400'
                }`}
              >
                {island.id === 'global' ? 'GLO' : island.id.substring(0,3).toUpperCase()}
              </button>
            ))}
          </div>
        </header>

        {/* DYNAMIC VIEW CONTENT */}
        <div className="flex-1 overflow-hidden relative">
          
          {view === 'dashboard' && (
            <div className="flex flex-col lg:flex-row h-full overflow-hidden pb-20 lg:pb-0">
              {/* MAP AREA */}
              <div className={`flex-1 relative lg:h-auto ${isMobile ? (activeMobileTab === 'map' ? 'h-full block' : 'hidden') : 'block'}`}>
                <ClimateMap activeIsland={activeIsland} onSelectIsland={setActiveIsland} />
                
                {/* Overlay Data Card */}
                <div className="absolute top-4 left-4 w-64 bg-[#001845]/80 backdrop-blur border border-cyan-500/30 p-4 rounded shadow-lg pointer-events-none">
                  <h3 className="text-sm font-bold text-white mb-2 border-b border-cyan-500/30 pb-1">
                    {ISLANDS.find(i => i.id === activeIsland)?.name}
                  </h3>
                  <div className="space-y-2 text-xs font-mono">
                    <div className="flex justify-between">
                      <span className="text-cyan-400">ANOMALÍA TEMP:</span>
                      <span className="text-white">{ISLAND_DATA[activeIsland].temp_anomaly}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-cyan-400">NIVEL MAR:</span>
                      <span className="text-white">{ISLAND_DATA[activeIsland].sea_level_rise}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-cyan-400">TIEMPO LÍMITE:</span>
                      <span className="text-red-400 animate-pulse">{ISLAND_DATA[activeIsland].time_to_threshold}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT PANEL - CABLES / CHAT */}
              <div className={`w-full lg:w-96 border-t lg:border-t-0 lg:border-l border-cyan-500/20 flex-col bg-[#000a1a]/90 backdrop-blur lg:h-auto ${isMobile ? (activeMobileTab === 'chat' ? 'h-full flex' : 'hidden') : 'flex'}`}>
                <div className="p-3 border-b border-cyan-500/20 bg-cyan-900/10">
                  <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-wider">Cables Diplomáticos & IA</h3>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-cyan-900 scrollbar-track-transparent">
                  {cables.map((msg) => (
                    <div key={msg.id} className={`flex flex-col ${msg.type === 'USER' ? 'items-end' : 'items-start'}`}>
                      <div className={`max-w-[90%] rounded p-3 border ${
                        msg.type === 'ALERTA' ? 'bg-red-900/20 border-red-500/50 text-red-100' :
                        msg.type === 'CRÍTICO' ? 'bg-orange-900/20 border-orange-500/50 text-orange-100' :
                        msg.type === 'USER' ? 'bg-cyan-900/30 border-cyan-500/30 text-cyan-50' :
                        'bg-[#001845] border-cyan-500/20 text-cyan-200'
                      }`}>
                        <div className="flex justify-between items-center mb-1 gap-4">
                          <span className={`text-[10px] font-bold ${
                            msg.type === 'ALERTA' ? 'text-red-400' : 'text-cyan-500'
                          }`}>{msg.source}</span>
                          <span className="text-[10px] opacity-50 font-mono">{msg.time}</span>
                        </div>
                        <div className="text-xs leading-relaxed">
                          {msg.type === 'AI' ? <MarkdownRenderer text={msg.content} /> : msg.content}
                        </div>
                      </div>
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>

                <div className="p-3 border-t border-cyan-500/20 bg-[#001233]">
                  <form onSubmit={handleSendMessage} className="flex gap-2">
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Consultar estrategia..."
                      className="flex-1 bg-[#001845] border border-cyan-500/30 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono"
                    />
                    <button type="submit" className="px-3 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded text-xs font-bold transition-colors">
                      SEND
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {view === 'negotiation' && (
            <NegotiationCanvas activeIsland={activeIsland} />
          )}

          {view === 'debt' && (
            <ClimateDebtCalculator />
          )}

        </div>
      </div>

      {/* MOBILE BOTTOM NAV */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-[#000a1a] border-t border-cyan-500/20 flex justify-around items-center z-40 pb-safe">
        <button onClick={() => { setView('dashboard'); setActiveMobileTab('map'); }} className={`flex flex-col items-center gap-1 ${view === 'dashboard' && activeMobileTab === 'map' ? 'text-cyan-400' : 'text-slate-500'}`}>
          <Globe size={20} />
          <span className="text-[10px]">Mapa</span>
        </button>
        <button onClick={() => { setView('dashboard'); setActiveMobileTab('chat'); }} className={`flex flex-col items-center gap-1 ${view === 'dashboard' && activeMobileTab === 'chat' ? 'text-cyan-400' : 'text-slate-500'}`}>
          <MessageSquare size={20} />
          <span className="text-[10px]">Chat</span>
        </button>
        <button onClick={() => setView('negotiation')} className={`flex flex-col items-center gap-1 ${view === 'negotiation' ? 'text-cyan-400' : 'text-slate-500'}`}>
          <Users size={20} />
          <span className="text-[10px]">Negociación</span>
        </button>
        <button onClick={() => setView('debt')} className={`flex flex-col items-center gap-1 ${view === 'debt' ? 'text-cyan-400' : 'text-slate-500'}`}>
          <Scale size={20} />
          <span className="text-[10px]">Deuda</span>
        </button>
      </div>
    </div>
  );
}
