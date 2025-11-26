import React, { useState, useEffect, useRef } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Menu, X, Map as MapIcon, MessageSquare, Info, ChevronDown } from 'lucide-react';
import ConflictMap from './ConflictMap';
import CommissionIcon from '../../components/CommissionIcon';
import MarkdownRenderer from '../../components/MarkdownRenderer';

// --- CONFIGURATION & DATA ---

const THEME = {
  bg: "bg-[#0f172a]", // Slate 900
  sidebar: "bg-[#1e293b]/90", // Slate 800 Glass
  panel: "bg-[#1e293b]/60", // Slate 800 Light Glass
  accent: "text-[#38bdf8]", // Sky 400 (UN Blue-ish)
  accentBorder: "border-[#38bdf8]/30",
  text: "text-slate-300",
  textHead: "text-white",
  border: "border-white/10",
  fontHead: "font-sans", 
  fontBody: "font-sans",
  fontMono: "font-mono"
};

const THEATERS = [
  { id: 'global', name: 'PANORAMA GLOBAL', status: 'MONITOREO' },
  { id: 'gaza', name: 'FRANJA DE GAZA', status: 'CRÍTICO' },
  { id: 'ukraine', name: 'UCRANIA (ESTE)', status: 'CRÍTICO' },
  { id: 'sudan', name: 'SUDÁN', status: 'SEVERO' },
  { id: 'yemen', name: 'MAR ROJO / YEMEN', status: 'ALTO' },
  { id: 'haiti', name: 'HAITÍ', status: 'INESTABLE' },
  { id: 'drc', name: 'RDC (KIVU NORTE)', status: 'ALTO' }
];

// --- REALISTIC MISSION DATA (Nov 2025 Context) ---
const MISSION_DATA = {
    global: {
        resolutions: 12,
        peacekeepers: "87,432",
        peacekeepers_delta: "▲ 1,200 (últimas 24h)",
        veto_risk: "ALTO",
        veto_context: "Votación pendiente Res. Gaza",
        personnel: [
            { role: "Secretario General", name: "António Guterres" },
            { role: "Presidencia (Nov)", name: "Sierra Leona" }
        ]
    },
    gaza: {
        resolutions: 4,
        peacekeepers: "13,000 (UNRWA)",
        peacekeepers_delta: "▼ 50 (bajas reportadas)",
        veto_risk: "CRÍTICO",
        veto_context: "Bloqueo persistente P5 (USA)",
        personnel: [
            { role: "Coord. Especial", name: "Tor Wennesland" },
            { role: "Coord. Humanitaria", name: "Sigrid Kaag" }
        ]
    },
    ukraine: {
        resolutions: 0,
        peacekeepers: "0 (Misión Observación)",
        peacekeepers_delta: "─ Sin cambios",
        veto_risk: "CERTEZA",
        veto_context: "Veto cruzado (RUS/CHN - USA/UK/FRA)",
        personnel: [
            { role: "USG Asuntos Políticos", name: "Rosemary DiCarlo" },
            { role: "Coord. Humanitaria", name: "Matthias Schmale" }
        ]
    },
    sudan: {
        resolutions: 3,
        peacekeepers: "0 (UNITAMS cerrada)",
        peacekeepers_delta: "─ Enviado Personal Político",
        veto_risk: "MEDIO",
        veto_context: "Negociaciones en curso (Jeddah)",
        personnel: [
            { role: "Enviado Personal", name: "Ramtane Lamamra" },
            { role: "Coord. Humanitaria", name: "Clementine Nkweta-Salami" }
        ]
    },
    haiti: {
        resolutions: 2,
        peacekeepers: "2,500 (MSS)",
        peacekeepers_delta: "▲ 400 (Refuerzo Kenia/Benin)",
        veto_risk: "BAJO",
        veto_context: "Consenso general para estabilización",
        personnel: [
            { role: "Jefe BINUH", name: "María Isabel Salvador" },
            { role: "Comandante MSS", name: "Godfrey Otunge" }
        ]
    },
    drc: {
        resolutions: 1,
        peacekeepers: "11,500 (MONUSCO)",
        peacekeepers_delta: "▼ 2,000 (Fase de Retirada)",
        veto_risk: "BAJO",
        veto_context: "Transición a fuerzas regionales (SADC)",
        personnel: [
            { role: "Jefe MONUSCO", name: "Bintou Keita" },
            { role: "Comandante Fuerza", name: "Lt. Gen. Otávio Rodrigues" }
        ]
    },
    yemen: {
        resolutions: 2,
        peacekeepers: "120 (UNMHA)",
        peacekeepers_delta: "─ Estable",
        veto_risk: "MEDIO",
        veto_context: "Tensiones Mar Rojo / Houthi",
        personnel: [
            { role: "Enviado Especial", name: "Hans Grundberg" },
            { role: "Jefe UNMHA", name: "Maj. Gen. Michael Beary" }
        ]
    }
};

const CABLES = [
  { id: 1, time: '09:42Z', source: 'UN-SECGEN', content: 'Solicitud de informe urgente sobre escalada en el sur del Líbano.', type: 'URGENTE' },
  { id: 2, time: '09:30Z', source: 'UNTSO', content: 'Puesto de Observación 3 reporta intercambio de artillería a través de la Línea Azul.', type: 'REPORTE' },
  { id: 3, time: '09:15Z', source: 'PMA', content: 'Convoy humanitario bloqueado en el punto de cruce Erez West, norte de Gaza.', type: 'ALERTA' },
  { id: 4, time: '08:55Z', source: 'PRESIDENCIA-CS', content: 'Borrador de Resolución 2729 circulado para comentarios. Votación esperada 15:00 EST.', type: 'INFO' },
  { id: 5, time: '08:30Z', source: 'DPPA', content: 'Actualización de asuntos políticos: Conversaciones de alto el fuego en Sudán estancadas en Jeddah.', type: 'ANÁLISIS' }
];

const DRAFT_TEMPLATES = {
    gaza: `S/RES/2730 (2025)\n\nEl Consejo de Seguridad,\n\nReafirmando sus resoluciones 242 (1967), 338 (1973) y 2712 (2023),\nExpresando grave preocupación por la situación humanitaria en la Franja de Gaza,\n\n1. Exige un alto el fuego humanitario inmediato y duradero;\n2. Reitera su exigencia de que todas las partes cumplan sus obligaciones bajo el derecho internacional;\n3. Decide seguir ocupándose de la cuestión.`,
    ukraine: `S/RES/2731 (2025) [BORRADOR]\n\nEl Consejo de Seguridad,\n\nReafirmando su compromiso con la soberanía, independencia y unidad de Ucrania,\n\n1. Condena los recientes ataques a infraestructura energética;\n2. Exige el acceso inmediato del OIEA a todas las instalaciones nucleares pertinentes;\n3. Insta a las partes a retomar el diálogo diplomático sin condiciones previas.`,
    haiti: `S/RES/2732 (2025)\n\nEl Consejo de Seguridad,\n\nReconociendo la solicitud del Gobierno de Haití,\n\n1. Autoriza la extensión del mandato de la Misión Multinacional de Apoyo a la Seguridad (MSS) por 12 meses;\n2. Solicita al Secretario General establecer un fondo fiduciario para el apoyo logístico;\n3. Decide seguir ocupándose activamente de la cuestión.`,
    sudan: `S/RES/2733 (2025)\n\nEl Consejo de Seguridad,\n\nExpresando profunda preocupación por el deterioro de la situación humanitaria,\n\n1. Exige el cese inmediato de hostilidades durante el mes de Ramadán;\n2. Insta a las partes a facilitar el acceso humanitario transfronterizo;\n3. Solicita al Secretario General un informe sobre posibles opciones de monitoreo del alto el fuego.`,
    global: `S/RES/2734 (2025)\n\nEl Consejo de Seguridad,\n\n1. Reafirma su responsabilidad primordial de mantener la paz y la seguridad internacionales;\n2. Insta a todos los Estados Miembros a cooperar plenamente con las operaciones de mantenimiento de la paz.`
};

export default function CSNUApp({ commission }) {
  const [activeTheater, setActiveTheater] = useState('global');
  const [cables, setCables] = useState(CABLES);
  const [input, setInput] = useState('');
  const [mobileTab, setMobileTab] = useState('map'); // 'map' | 'cables' | 'info'
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const chatEndRef = useRef(null);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [cables]);

  // --- REAL AI INTEGRATION (Gemini via Python Backend) ---
  const callPolarisAPI = async (text, context) => {
    try {
      // Transform current cables to history format expected by backend
      const history = cables
        .filter(c => c.type === 'USUARIO' || c.type === 'SISTEMA')
        .map(c => ({
            role: c.type === 'USUARIO' ? 'user' : 'assistant',
            content: c.content
        }))
        .slice(-6); // Keep context concise

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pregunta: text,
          dominio: "Consejo de Seguridad de la ONU (CSNU)",
          commission: "csnu",
          modo: `Contexto Activo: ${THEATERS.find(t => t.id === context)?.name || "GLOBAL"}. Rol: Asistente Estratégico de Alto Nivel.`,
          historial: history
        })
      });
      
      const data = await response.json();
      if (data.ok) return data.respuesta;
      return "⚠️ ERROR: El núcleo Polaris no responde. Verifique que 'server/chatbot/app.py' esté ejecutándose en el puerto 5003.";
    } catch (e) {
      console.error(e);
      return "⚠️ ERROR DE CONEXIÓN: No se detecta el servidor de IA. Asegúrese de ejecutar 'python server/chatbot/app.py'.";
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    const newMsg = {
      id: Date.now(),
      time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) + 'Z',
      source: 'DELEGADO',
      content: input,
      type: 'USUARIO'
    };
    
    setCables(prev => [...prev, newMsg]);
    setInput('');
    
    // Call Real AI
    const aiResponseText = await callPolarisAPI(input, activeTheater);
    
    const response = {
        id: Date.now() + 1,
        time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) + 'Z',
        source: 'POLARIS-IA',
        content: aiResponseText,
        type: 'SISTEMA'
    };
    setCables(prev => [...prev, response]);
  };

  const handleQuickAction = async (action) => {
    const newMsg = {
      id: Date.now(),
      time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) + 'Z',
      source: 'COMANDO',
      content: `EJECUTANDO ACCIÓN RÁPIDA: ${action}`,
      type: 'SISTEMA'
    };
    setCables(prev => [...prev, newMsg]);

    // Construct a prompt for the AI based on the action
    let prompt = "";
    const theaterName = THEATERS.find(t => t.id === activeTheater)?.name;
    
    switch(action) {
        case 'Redactar Resolución':
            prompt = `Genera un borrador formal de resolución del Consejo de Seguridad para la situación en ${theaterName}. Usa el formato estándar (S/RES/2025/XX), incluyendo cláusulas preambulares y operativas. Sé realista con el lenguaje diplomático.`;
            break;
        case 'Desplegar Cascos Azules':
            prompt = `Evalúa la viabilidad y logística para desplegar una misión de mantenimiento de la paz en ${theaterName}. Incluye estimación de tropas, países contribuyentes probables y riesgos operativos.`;
            break;
        case 'Lista de Sanciones':
            prompt = `Genera un informe de inteligencia sobre posibles objetivos de sanciones en ${theaterName} (individuos o entidades) que estén obstruyendo la paz. Justifica cada objetivo.`;
            break;
        case 'Sesión de Emergencia':
            prompt = `Redacta la convocatoria oficial para una sesión de emergencia del Consejo de Seguridad sobre ${theaterName}. Incluye la agenda propuesta y los oradores invitados.`;
            break;
        default:
            prompt = `Ejecuta la acción: ${action} en el contexto de ${theaterName}.`;
    }

    const aiResponseText = await callPolarisAPI(prompt, activeTheater);

    const response = {
        id: Date.now() + 1,
        time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) + 'Z',
        source: 'POLARIS-IA',
        content: aiResponseText,
        type: 'SISTEMA'
    };
    setCables(prev => [...prev, response]);
  };

  const currentData = MISSION_DATA[activeTheater] || MISSION_DATA['global'];

  return (
    <div className={`w-full h-screen flex flex-col ${THEME.bg} text-slate-200 overflow-hidden font-sans selection:bg-sky-500/30`}>
      
      {/* HEADER */}
      <header className="h-14 flex items-center justify-between px-4 lg:px-6 border-b border-white/10 bg-[#0f172a]/95 backdrop-blur z-50">
        <div className="flex items-center gap-4">
          <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden text-slate-400">
            <Menu size={24} />
          </button>
          <Link to="/" className="hover:opacity-80 transition-opacity">
            <CommissionIcon id="csnu" text="CSNU" size={32} />
          </Link>
          <div>
            <h1 className="text-sm font-bold tracking-widest text-white hidden sm:block">CONSEJO DE SEGURIDAD ONU</h1>
            <h1 className="text-sm font-bold tracking-widest text-white sm:hidden">CSNU</h1>
            <div className="text-[10px] text-sky-400/80 tracking-[0.2em] uppercase hidden sm:block">Sistema Integrado Polaris</div>
          </div>
        </div>
        
        <div className="flex items-center gap-6 text-xs font-mono text-slate-400">
            <div className="flex items-center gap-2 hidden sm:flex">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                <span>SISTEMA EN LÍNEA</span>
            </div>
            <div className="hidden sm:block">{new Date().toUTCString()}</div>
            <div className="px-2 py-1 bg-sky-900/30 border border-sky-500/30 text-sky-400 rounded">
                DEFCON 3
            </div>
        </div>
      </header>

      {/* MAIN LAYOUT */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* MOBILE SIDEBAR OVERLAY */}
        {isSidebarOpen && (
            <div className="fixed inset-0 bg-black/80 z-40 lg:hidden backdrop-blur-sm" onClick={() => setIsSidebarOpen(false)} />
        )}

        {/* SIDEBAR */}
        <aside className={`
            fixed inset-y-0 left-0 z-50 w-64 flex flex-col border-r border-white/10 bg-[#1e293b]/95 backdrop-blur-md transition-transform duration-300 lg:relative lg:translate-x-0
            ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}>
            <div className="p-4 border-b border-white/5 flex justify-between items-center lg:hidden">
                <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Menú Principal</h2>
                <button onClick={() => setIsSidebarOpen(false)} className="text-slate-400">
                    <X size={20} />
                </button>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar">
                {/* Teatros Section */}
                <details className="group border-b border-white/5" open>
                    <summary className="flex justify-between items-center p-4 cursor-pointer list-none hover:bg-white/5 transition-colors">
                        <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Teatros Activos</h2>
                        <ChevronDown size={14} className="text-slate-500 transition-transform duration-200 group-open:rotate-180" />
                    </summary>
                    <div className="px-4 pb-4 space-y-1">
                        {THEATERS.map(theater => (
                            <button
                                key={theater.id}
                                onClick={() => { setActiveTheater(theater.id); setIsSidebarOpen(false); }}
                                className={`w-full text-left px-3 py-2 rounded text-xs font-medium transition-all flex justify-between items-center ${
                                    activeTheater === theater.id 
                                    ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30 shadow-[0_0_10px_rgba(56,189,248,0.1)]' 
                                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                                }`}
                            >
                                <span>{theater.name}</span>
                                {theater.status === 'CRÍTICO' && <span className="w-1.5 h-1.5 rounded-full bg-red-500 shadow-[0_0_5px_rgba(239,68,68,0.8)]"></span>}
                            </button>
                        ))}
                    </div>
                </details>

                {/* Acciones Rápidas Section */}
                <details className="group border-b border-white/5" open>
                    <summary className="flex justify-between items-center p-4 cursor-pointer list-none hover:bg-white/5 transition-colors">
                        <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Acciones Rápidas</h2>
                        <ChevronDown size={14} className="text-slate-500 transition-transform duration-200 group-open:rotate-180" />
                    </summary>
                    <div className="px-4 pb-4">
                        <div className="grid grid-cols-2 gap-2">
                            <button onClick={() => { handleQuickAction('Redactar Resolución'); setIsSidebarOpen(false); setMobileTab('cables'); }} className="p-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded text-[10px] text-center transition-colors text-slate-300">
                                Redactar Resolución
                            </button>
                            <button onClick={() => { handleQuickAction('Desplegar Cascos Azules'); setIsSidebarOpen(false); setMobileTab('cables'); }} className="p-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded text-[10px] text-center transition-colors text-slate-300">
                                Desplegar Cascos Azules
                            </button>
                            <button onClick={() => { handleQuickAction('Lista de Sanciones'); setIsSidebarOpen(false); setMobileTab('cables'); }} className="p-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded text-[10px] text-center transition-colors text-slate-300">
                                Lista de Sanciones
                            </button>
                            <button onClick={() => { handleQuickAction('Sesión de Emergencia'); setIsSidebarOpen(false); setMobileTab('cables'); }} className="p-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded text-[10px] text-center transition-colors text-slate-300">
                                Sesión de Emergencia
                            </button>
                        </div>
                    </div>
                </details>
            </div>
        </aside>

        {/* CENTER CONTENT */}
        <main className="flex-1 flex flex-col min-w-0 bg-[#0b101b] relative">
            
            {/* MAP SECTION (Top 60% Desktop / Full Mobile if Tab Active) */}
            <div className={`
                lg:h-[60%] relative border-b border-white/10
                ${mobileTab === 'map' ? 'flex-1 h-full' : 'hidden lg:block'}
            `}>
                <ConflictMap activeTheater={activeTheater} onSelectTheater={setActiveTheater} />
                
                {/* Map Overlay Info */}
                <div className="absolute top-4 left-4 pointer-events-none">
                    <h2 className="text-2xl font-bold text-white tracking-tight drop-shadow-md">
                        {THEATERS.find(t => t.id === activeTheater)?.name}
                    </h2>
                    <div className="text-sm text-sky-400 font-mono mt-1 drop-shadow-md">
                        STATUS: {THEATERS.find(t => t.id === activeTheater)?.status}
                    </div>
                </div>
            </div>

            {/* BOTTOM PANEL (Bottom 40% Desktop / Full Mobile if Tab Active) */}
            <div className={`
                lg:flex-1 lg:flex lg:min-h-0 bg-[#0f172a]
                ${mobileTab !== 'map' ? 'flex-1 flex flex-col h-full min-h-0' : 'hidden lg:flex'}
            `}>
                
                {/* DIPLOMATIC CABLES (Chat) */}
                <div className={`
                    flex-1 flex-col border-r border-white/10 lg:max-w-2xl min-h-0
                    ${mobileTab === 'cables' ? 'flex' : 'hidden lg:flex'}
                `}>
                    <div className="h-8 flex items-center px-4 border-b border-white/5 bg-white/5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Cables Diplomáticos // Canal Seguro</span>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto p-4 space-y-3 font-mono text-xs">
                        {cables.map((msg) => (
                            <div key={msg.id} className={`flex gap-3 ${msg.type === 'USUARIO' ? 'flex-row-reverse' : ''}`}>
                                <div className={`min-w-[60px] text-[10px] text-slate-500 pt-1 ${msg.type === 'USUARIO' ? 'text-right' : ''}`}>
                                    {msg.time}
                                </div>
                                <div className={`flex-1 p-3 rounded border ${
                                    msg.type === 'URGENTE' ? 'bg-red-900/20 border-red-500/30 text-red-200' :
                                    msg.type === 'USUARIO' ? 'bg-sky-900/20 border-sky-500/30 text-sky-100' :
                                    msg.type === 'SISTEMA' ? 'bg-emerald-900/10 border-emerald-500/20 text-emerald-200' :
                                    'bg-[#1e293b] border-white/5 text-slate-300'
                                }`}>
                                    <div className="flex justify-between items-center mb-1 border-b border-white/5 pb-1">
                                        <span className="font-bold">{msg.source}</span>
                                        {msg.type !== 'USUARIO' && <span className="text-[9px] opacity-60">{msg.type}</span>}
                                    </div>
                                    <div className="leading-relaxed opacity-90 text-sm">
                                        <MarkdownRenderer text={msg.content} />
                                    </div>
                                </div>
                            </div>
                        ))}
                        <div ref={chatEndRef} />
                    </div>

                    <div className="p-3 border-t border-white/10 bg-[#1e293b]">
                        <form onSubmit={handleSendMessage} className="flex gap-2">
                            <input 
                                type="text" 
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Ingrese directiva diplomática..."
                                className="flex-1 bg-[#0f172a] border border-white/10 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500/50 transition-colors font-mono"
                            />
                            <button type="submit" className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold rounded transition-colors">
                                ENVIAR
                            </button>
                        </form>
                    </div>
                </div>

                {/* INFO / STATS PANEL */}
                <div className={`
                    lg:w-80 bg-[#0f172a] p-4 overflow-y-auto border-l border-white/10
                    ${mobileTab === 'info' ? 'block flex-1' : 'hidden lg:block'}
                `}>
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Estado de Misión: {THEATERS.find(t => t.id === activeTheater)?.name}</h3>
                    
                    <div className="space-y-4">
                        <div className="p-3 bg-[#1e293b] rounded border border-white/5">
                            <div className="text-[10px] text-slate-400 mb-1">RESOLUCIONES ACTIVAS</div>
                            <div className="text-2xl font-mono text-white">{currentData.resolutions}</div>
                            <div className="w-full bg-slate-700 h-1 mt-2 rounded-full overflow-hidden">
                                <div className="bg-sky-500 h-full" style={{ width: `${Math.min(currentData.resolutions * 10, 100)}%` }}></div>
                            </div>
                        </div>

                        <div className="p-3 bg-[#1e293b] rounded border border-white/5">
                            <div className="text-[10px] text-slate-400 mb-1">FUERZAS DE PAZ</div>
                            <div className="text-2xl font-mono text-white">{currentData.peacekeepers}</div>
                            <div className={`text-[10px] mt-1 ${currentData.peacekeepers_delta.includes('▼') ? 'text-red-400' : currentData.peacekeepers_delta.includes('▲') ? 'text-green-400' : 'text-slate-500'}`}>
                                {currentData.peacekeepers_delta}
                            </div>
                        </div>

                        <div className="p-3 bg-[#1e293b] rounded border border-white/5">
                            <div className="text-[10px] text-slate-400 mb-1">RIESGO DE VETO</div>
                            <div className={`text-2xl font-mono ${
                                currentData.veto_risk === 'CRÍTICO' || currentData.veto_risk === 'CERTEZA' ? 'text-red-500' : 
                                currentData.veto_risk === 'ALTO' ? 'text-orange-500' : 
                                currentData.veto_risk === 'MEDIO' ? 'text-yellow-500' : 'text-green-500'
                            }`}>
                                {currentData.veto_risk}
                            </div>
                            <div className="text-[10px] text-slate-500 mt-1">{currentData.veto_context}</div>
                        </div>
                    </div>

                    <div className="mt-8">
                        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Personal Clave</h3>
                        <ul className="space-y-2 text-xs text-slate-400">
                            {currentData.personnel.map((p, idx) => (
                                <li key={idx} className="flex items-center gap-2">
                                    <div className="w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-300">
                                        {p.role.substring(0, 2).toUpperCase()}
                                    </div>
                                    <div>
                                        <div className="text-slate-300 font-medium">{p.name}</div>
                                        <div className="text-[10px] opacity-70">{p.role}</div>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

            </div>
        </main>
      </div>

      {/* MOBILE BOTTOM NAV */}
      <div className="lg:hidden bg-[#0f172a] border-t border-white/10 flex justify-around items-center pb-safe pt-2 h-16">
        <button 
          onClick={() => setMobileTab('map')}
          className={`flex flex-col items-center p-2 ${mobileTab === 'map' ? 'text-sky-400' : 'text-slate-500'}`}
        >
          <MapIcon size={20} />
          <span className="text-[10px] font-mono mt-1">MAPA</span>
        </button>
        <button 
          onClick={() => setMobileTab('cables')}
          className={`flex flex-col items-center p-2 ${mobileTab === 'cables' ? 'text-sky-400' : 'text-slate-500'}`}
        >
          <MessageSquare size={20} />
          <span className="text-[10px] font-mono mt-1">CABLES</span>
        </button>
        <button 
          onClick={() => setMobileTab('info')}
          className={`flex flex-col items-center p-2 ${mobileTab === 'info' ? 'text-sky-400' : 'text-slate-500'}`}
        >
          <Info size={20} />
          <span className="text-[10px] font-mono mt-1">INFO</span>
        </button>
      </div>

    </div>
  );
}
