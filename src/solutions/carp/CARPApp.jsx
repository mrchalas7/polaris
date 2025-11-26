import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, Shield, FileText, MessageSquare, ChevronDown } from 'lucide-react';
import MarkdownRenderer from '../../components/MarkdownRenderer';

// --- CONFIGURATION & THEME ---
const THEME = {
  bg: "bg-[#0f172a]", // Slate 900 (Police Navy)
  panel: "bg-[#1e293b]/90", // Slate 800
  accent: "text-[#38bdf8]", // Sky 400
  accentBorder: "border-[#38bdf8]",
  alert: "text-[#ef4444]", // Red 500
  warning: "text-[#f59e0b]", // Amber 500
  success: "text-[#10b981]", // Emerald 500
  text: "text-slate-300",
  textHead: "text-white",
  fontMono: "font-mono",
};

// --- MOCK DATA ---
const OFFICERS = [
  { id: 'OFF-2049', name: 'Sgt. J. Ramírez', unit: 'Lince', integrity: 98, complaints: 0, status: 'ACTIVE' },
  { id: 'OFF-1138', name: 'Raso A. Méndez', unit: 'Preventiva', integrity: 85, complaints: 2, status: 'REVIEW' },
  { id: 'OFF-3301', name: 'Tte. M. Vargas', unit: 'DICRIM', integrity: 92, complaints: 1, status: 'ACTIVE' },
  { id: 'OFF-0072', name: 'Cabo D. Reyes', unit: 'Preventiva', integrity: 45, complaints: 12, status: 'SUSPENDED' },
];

const INCIDENTS = [
  { 
    id: 'INC-2025-001', 
    location: 'Capotillo, Distrito Nacional', 
    type: 'Control de Protesta', 
    timestamp: '2025-11-23 14:30:00',
    riskLevel: 'HIGH',
    timeline: [
      { time: '14:30:00', action: 'Contacto Visual', forceLevel: 1, protocol: 'Standard' },
      { time: '14:32:15', action: 'Comando Verbal', forceLevel: 2, protocol: 'Standard' },
      { time: '14:35:00', action: 'Resistencia Pasiva', forceLevel: 2, protocol: 'Warning' },
      { time: '14:35:45', action: 'Uso de Taser', forceLevel: 4, protocol: 'VIOLATION' }, // Jumped levels
      { time: '14:36:00', action: 'Arresto', forceLevel: 3, protocol: 'Standard' }
    ]
  },
  { 
    id: 'INC-2025-002', 
    location: 'Av. 27 de Febrero, Santo Domingo', 
    type: 'Operativo de Tránsito', 
    timestamp: '2025-11-23 09:15:00',
    riskLevel: 'LOW',
    timeline: [
      { time: '09:15:00', action: 'Señal de Alto', forceLevel: 1, protocol: 'Standard' },
      { time: '09:16:00', action: 'Interacción Verbal', forceLevel: 1, protocol: 'Standard' },
      { time: '09:20:00', action: 'Citación Emitida', forceLevel: 1, protocol: 'Standard' }
    ]
  }
];

// --- COMPONENTS ---

const ForceTimeline = ({ incident }) => {
  return (
    <div className="w-full p-4 bg-[#0f172a] rounded-lg border border-slate-700 relative overflow-hidden">
      <div className="absolute top-0 right-0 p-2 opacity-20">
        <svg width="100" height="100" viewBox="0 0 100 100" className="animate-spin-slow">
          <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="1" fill="none" className="text-sky-500" strokeDasharray="10 5" />
        </svg>
      </div>
      
      <h3 className={`${THEME.fontMono} text-xs uppercase tracking-widest text-slate-400 mb-4`}>
        Análisis de Continuum de Fuerza // {incident.id}
      </h3>

      <div className="relative h-32 flex items-center">
        {/* Base Line */}
        <div className="absolute left-0 right-0 h-1 bg-slate-800 top-1/2 transform -translate-y-1/2"></div>

        {incident.timeline.map((step, idx) => {
          const isViolation = step.protocol === 'VIOLATION';
          const leftPos = `${(idx / (incident.timeline.length - 1)) * 90 + 5}%`;
          
          return (
            <div key={idx} className="absolute top-1/2 transform -translate-y-1/2 group" style={{ left: leftPos }}>
              <div className={`w-4 h-4 rounded-full border-2 ${isViolation ? 'bg-red-500 border-red-900 animate-pulse' : 'bg-sky-900 border-sky-500'} z-10 relative cursor-pointer transition-all hover:scale-150`}></div>
              
              {/* Connector Line */}
              <div className={`absolute h-8 w-px ${isViolation ? 'bg-red-500' : 'bg-sky-500/30'} -top-8 left-1/2 transform -translate-x-1/2`}></div>
              
              {/* Label */}
              <div className="absolute -top-20 left-1/2 transform -translate-x-1/2 w-32 text-center opacity-0 group-hover:opacity-100 transition-opacity z-20 pointer-events-none">
                <div className={`text-[10px] ${THEME.fontMono} ${isViolation ? 'text-red-400 font-bold' : 'text-sky-300'} bg-slate-900/90 p-2 rounded border border-slate-700`}>
                  {step.action}
                  <br/>
                  <span className="text-[8px] text-slate-500">{step.time}</span>
                  {isViolation && <div className="mt-1 text-red-500">⚠️ PROTOCOL VIOLATION</div>}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex justify-between mt-2 text-[10px] font-mono text-slate-500">
        <span>INICIO INTERACCIÓN</span>
        <span>RESOLUCIÓN</span>
      </div>
    </div>
  );
};

const OfficerCard = ({ officer }) => {
  return (
    <div className={`p-3 border-l-2 ${officer.status === 'SUSPENDED' ? 'border-red-500 bg-red-900/10' : 'border-sky-500 bg-slate-800/50'} mb-2 hover:bg-slate-800 transition-colors group`}>
      <div className="flex justify-between items-start">
        <div>
          <div className="text-xs font-mono text-slate-400">{officer.id}</div>
          <div className="text-sm font-bold text-white">{officer.name}</div>
          <div className="text-[10px] text-sky-400 uppercase tracking-wider">{officer.unit}</div>
        </div>
        <div className={`text-[10px] px-2 py-0.5 rounded ${officer.status === 'ACTIVE' ? 'bg-emerald-500/20 text-emerald-400' : officer.status === 'REVIEW' ? 'bg-amber-500/20 text-amber-400' : 'bg-red-500/20 text-red-400'}`}>
          {officer.status}
        </div>
      </div>
      
      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="bg-slate-900/50 p-1 rounded">
          <div className="text-[8px] text-slate-500 uppercase">Integridad</div>
          <div className={`text-xs font-mono ${officer.integrity < 80 ? 'text-red-400' : 'text-emerald-400'}`}>{officer.integrity}%</div>
        </div>
        <div className="bg-slate-900/50 p-1 rounded">
          <div className="text-[8px] text-slate-500 uppercase">Quejas</div>
          <div className={`text-xs font-mono ${officer.complaints > 0 ? 'text-amber-400' : 'text-slate-300'}`}>{officer.complaints}</div>
        </div>
      </div>
    </div>
  );
};

// --- MAIN APP ---

export default function CARPApp({ commission }) {
  const [selectedIncident, setSelectedIncident] = useState(INCIDENTS[0]);
  const [mobileTab, setMobileTab] = useState('dashboard'); // 'dashboard', 'officers', 'chat'
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: `**// SISTEMA SENTINEL EN LÍNEA //**\n\nUnidad de Asuntos Internos y Reforma Policial activa.\n\nMonitoreando ${OFFICERS.length} oficiales de la Policía Nacional Dominicana y ${INCIDENTS.length} incidentes activos.\n\n¿Qué aspecto de la reforma desea auditar hoy?` }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          pregunta: input,
          commission: 'carp', // We will need to ensure the backend handles this or uses a generic fallback
          dominio: `Reforma Policial República Dominicana - Derechos Humanos - Uso de la Fuerza`
        })
      });
      
      const text = await response.text();
      let data = null;
      try { data = JSON.parse(text); } catch(e) { /* ignore */ }
      const reply = data?.output || data?.respuesta || text || "Error de conexión con SENTINEL.";
      
      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: "⚠️ **ERROR DE AUDITORÍA.** Sistema desconectado." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`h-screen ${THEME.bg} font-sans flex flex-col overflow-hidden selection:bg-sky-500/30 selection:text-white`}>
      
      {/* HEADER */}
      <header className="bg-[#0f172a] border-b border-slate-800 p-4 flex justify-between items-center z-40 shadow-lg relative">
        <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-sky-500/50 to-transparent"></div>
        
        <div className="flex items-center gap-4">
          <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden text-slate-400">
            <Menu size={24} />
          </button>
          <Link to="/" className="text-slate-500 hover:text-sky-400 transition-colors text-[10px] font-mono tracking-widest uppercase flex items-center gap-1">
            <span className="hidden sm:inline">&lt; SALIR</span>
            <span className="sm:hidden">&lt;</span>
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-sky-500/10 rounded flex items-center justify-center border border-sky-500/30">
              <span className="text-sky-400 text-lg">🛡️</span>
            </div>
            <div>
              <h1 className="text-white font-bold tracking-wider text-lg leading-none">SENTINEL</h1>
              <p className="text-[10px] text-sky-500/70 font-mono tracking-[0.2em] uppercase hidden sm:block">SISTEMA DE REFORMA POLICIAL</p>
            </div>
          </div>
        </div>

        <div className="flex gap-6 text-[10px] font-mono hidden sm:flex">
          <div className="flex flex-col items-end">
            <span className="text-slate-500">ESTADO DE FUERZA</span>
            <span className="text-emerald-400">OPERATIVO</span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-slate-500">ÍNDICE DE CONFIANZA</span>
            <span className="text-sky-400">78.4%</span>
          </div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden relative">
        
        {/* MOBILE SIDEBAR OVERLAY */}
        {isSidebarOpen && (
            <div className="fixed inset-0 bg-black/80 z-50 lg:hidden backdrop-blur-sm" onClick={() => setIsSidebarOpen(false)} />
        )}

        {/* LEFT PANEL: OPS & METRICS */}
        <aside className={`
            fixed inset-y-0 left-0 z-50 w-72 bg-[#0f172a] border-r border-slate-800 flex flex-col transition-transform duration-300 lg:relative lg:translate-x-0 lg:w-[400px]
            ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
            ${mobileTab === 'officers' ? 'translate-x-0 w-full' : ''}
            ${mobileTab !== 'officers' ? 'hidden lg:flex' : 'flex'}
        `}>
          <div className="p-4 border-b border-slate-800 flex justify-between items-center lg:hidden">
             <h2 className="text-xs font-mono text-slate-500 uppercase tracking-widest">Menú Sentinel</h2>
             <button onClick={() => setIsSidebarOpen(false)} className="text-slate-400"><X size={20}/></button>
          </div>

          <div className="flex-1 overflow-y-auto custom-scrollbar pb-20 lg:pb-0">
            <details className="group border-b border-slate-800" open>
                <summary className="flex justify-between items-center p-4 cursor-pointer list-none hover:bg-slate-800/50 transition-colors">
                    <h2 className="text-xs font-mono text-slate-500 uppercase tracking-widest">Personal Activo</h2>
                    <ChevronDown size={14} className="text-slate-500 transition-transform duration-200 group-open:rotate-180" />
                </summary>
                <div className="px-4 pb-4 space-y-1">
                {OFFICERS.map(officer => (
                    <OfficerCard key={officer.id} officer={officer} />
                ))}
                </div>
            </details>

            <details className="group" open>
                <summary className="flex justify-between items-center p-4 cursor-pointer list-none hover:bg-slate-800/50 transition-colors">
                    <h2 className="text-xs font-mono text-slate-500 uppercase tracking-widest">Incidentes Recientes</h2>
                    <ChevronDown size={14} className="text-slate-500 transition-transform duration-200 group-open:rotate-180" />
                </summary>
                <div className="px-4 pb-4 space-y-2">
                {INCIDENTS.map(inc => (
                    <button 
                    key={inc.id}
                    onClick={() => { setSelectedIncident(inc); setIsSidebarOpen(false); setMobileTab('dashboard'); }}
                    className={`w-full text-left p-3 rounded border transition-all ${selectedIncident.id === inc.id ? 'bg-sky-900/20 border-sky-500/50' : 'bg-slate-800/30 border-slate-700 hover:border-slate-600'}`}
                    >
                    <div className="flex justify-between items-center mb-1">
                        <span className={`text-[10px] font-mono px-1.5 rounded ${inc.riskLevel === 'HIGH' ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}`}>{inc.riskLevel} RISK</span>
                        <span className="text-[10px] text-slate-500">{inc.timestamp.split(' ')[1]}</span>
                    </div>
                    <div className="text-sm text-slate-200 font-medium">{inc.type}</div>
                    <div className="text-xs text-slate-500 truncate">{inc.location}</div>
                    </button>
                ))}
                </div>
            </details>
          </div>
        </aside>

        {/* CENTER PANEL: VISUALIZATION */}
        <section className={`
            flex-1 bg-[#0b1120] flex flex-col relative overflow-hidden
            ${mobileTab === 'dashboard' ? 'flex' : 'hidden lg:flex'}
        `}>
          {/* Grid Background */}
          <div className="absolute inset-0 opacity-10 pointer-events-none" 
               style={{ backgroundImage: 'linear-gradient(#38bdf8 1px, transparent 1px), linear-gradient(90deg, #38bdf8 1px, transparent 1px)', backgroundSize: '40px 40px' }}>
          </div>

          <div className="p-4 lg:p-8 flex-1 overflow-y-auto relative z-10 custom-scrollbar">
            <div className="max-w-4xl mx-auto space-y-8 pb-20 lg:pb-0">
              
              {/* Incident Detail Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end border-b border-slate-800 pb-4 gap-4">
                <div>
                  <div className="text-sky-500 font-mono text-xs mb-1">EXPEDIENTE DIGITAL</div>
                  <h2 className="text-2xl sm:text-3xl text-white font-bold">{selectedIncident.id}</h2>
                  <p className="text-slate-400 mt-1 text-sm">{selectedIncident.type} — {selectedIncident.location}</p>
                </div>
                <button className="w-full sm:w-auto px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold rounded uppercase tracking-wider transition-colors shadow-[0_0_15px_rgba(56,189,248,0.3)]">
                  Generar Reporte
                </button>
              </div>

              {/* Timeline Visualization */}
              <ForceTimeline incident={selectedIncident} />

              {/* Analysis Modules */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-[#1e293b]/50 border border-slate-700 p-4 rounded-lg">
                  <h3 className="text-xs font-mono text-slate-400 uppercase mb-2">Análisis de Protocolo</h3>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                    <span className="text-red-400 font-bold text-sm">DESVIACIÓN DETECTADA</span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    El uso de dispositivo de control electrónico (Taser) ocurrió a los 45 segundos de la interacción sin escalada física previa documentada. Viola Sección 4.2 del Manual de Uso de Fuerza.
                  </p>
                </div>
                <div className="bg-[#1e293b]/50 border border-slate-700 p-4 rounded-lg">
                  <h3 className="text-xs font-mono text-slate-400 uppercase mb-2">Cámaras Corporales</h3>
                  <div className="aspect-video bg-black rounded flex items-center justify-center border border-slate-800 relative overflow-hidden group cursor-pointer">
                    <div className="absolute inset-0 bg-[url('https://media.istockphoto.com/id/1359078288/video/police-body-camera-recording-overlay.jpg?s=640x640&k=20&c=N-kO_kXz3-X_Xz3-X_Xz3-X_Xz3-X_Xz3-X_Xz3-X_Xz3-X')] bg-cover opacity-20 grayscale"></div>
                    <div className="text-slate-600 font-mono text-xs z-10 group-hover:text-sky-400 transition-colors">REPRODUCIR EVIDENCIA #CAM-01</div>
                    <div className="absolute top-2 right-2 text-[8px] text-red-500 font-mono animate-pulse">REC ●</div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* RIGHT PANEL: AI AUDITOR */}
        <aside className={`
            w-full lg:w-[350px] bg-[#0f172a] border-l border-slate-800 flex flex-col z-20 shadow-xl
            ${mobileTab === 'chat' ? 'flex' : 'hidden lg:flex'}
        `}>
          <div className="p-3 border-b border-slate-800 bg-[#1e293b]">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-sky-500 rounded-full animate-pulse"></div>
              <span className="text-xs font-bold text-white tracking-wide">SENTINEL AI AUDITOR</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-[#0f172a] pb-20 lg:pb-4">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[90%] p-3 rounded-lg text-xs leading-relaxed ${
                  msg.role === 'user' 
                    ? 'bg-sky-900/30 text-sky-100 border border-sky-500/30' 
                    : 'bg-slate-800 text-slate-300 border border-slate-700'
                }`}>
                  {msg.role === 'assistant' ? (
                    <MarkdownRenderer text={msg.content} />
                  ) : (
                    msg.content
                  )}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="text-xs text-slate-500 font-mono animate-pulse pl-2">Analizando datos...</div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-3 bg-[#1e293b] border-t border-slate-800 mb-16 lg:mb-0">
            <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="relative">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Consultar auditoría..."
                className="w-full bg-[#0f172a] border border-slate-700 rounded p-2 pr-10 text-xs text-white focus:border-sky-500 focus:outline-none font-mono"
              />
              <button 
                type="submit"
                disabled={isLoading || !input.trim()}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-sky-500 hover:text-white transition-colors"
              >
                ➤
              </button>
            </form>
          </div>
        </aside>

      </main>

      {/* MOBILE BOTTOM NAV */}
      <div className="lg:hidden bg-[#0f172a] border-t border-slate-800 flex justify-around items-center pb-safe pt-2 h-16 fixed bottom-0 w-full z-50">
        <button 
          onClick={() => setMobileTab('officers')}
          className={`flex flex-col items-center p-2 ${mobileTab === 'officers' ? 'text-sky-400' : 'text-slate-500'}`}
        >
          <Shield size={20} />
          <span className="text-[10px] font-mono mt-1">OFICIALES</span>
        </button>
        <button 
          onClick={() => setMobileTab('dashboard')}
          className={`flex flex-col items-center p-2 ${mobileTab === 'dashboard' ? 'text-sky-400' : 'text-slate-500'}`}
        >
          <FileText size={20} />
          <span className="text-[10px] font-mono mt-1">CASO</span>
        </button>
        <button 
          onClick={() => setMobileTab('chat')}
          className={`flex flex-col items-center p-2 ${mobileTab === 'chat' ? 'text-sky-400' : 'text-slate-500'}`}
        >
          <MessageSquare size={20} />
          <span className="text-[10px] font-mono mt-1">AUDITOR</span>
        </button>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #0f172a; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #334155; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #38bdf8; }
        .animate-spin-slow { animation: spin 10s linear infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
