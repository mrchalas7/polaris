import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Home, LayoutDashboard, MessageSquare, Settings, Menu, X, Activity, FileText, Shield, Zap, Users, List, Map } from 'lucide-react';
import CommissionIcon from '../../components/CommissionIcon';
import MarkdownRenderer from '../../components/MarkdownRenderer';

// --- CONFIGURATION & DATA ---

const THEME = {
  bg: "bg-[#0f172a]", // Slate 900
  sidebar: "bg-[#020617]", // Slate 950
  panel: "bg-[#1e293b]/80", // Slate 800 with opacity
  accent: "text-sky-400",
  accentBorder: "border-sky-500/30",
  text: "text-slate-300",
  textHead: "text-white",
  border: "border-slate-700",
};

const DISTRICTS = [
  { id: 'centro', name: 'D1: CENTRO HISTÓRICO', status: 'NORMAL', traffic: 85, energy: 92, safety: 95, digital: 98, sensors: 1420 },
  { id: 'norte', name: 'D2: ZONA INDUSTRIAL', status: 'ALERTA', traffic: 45, energy: 98, safety: 88, digital: 65, sensors: 850 },
  { id: 'sur', name: 'D3: RESIDENCIAL SUR', status: 'CRÍTICO', traffic: 12, energy: 45, safety: 60, digital: 45, sensors: 320 },
  { id: 'este', name: 'D4: PUERTO COMERCIAL', status: 'NORMAL', traffic: 78, energy: 88, safety: 92, digital: 82, sensors: 980 },
];

const INITIAL_LOGS = [
  { id: 1, time: '08:42:15', source: 'IOT-GRID-A7', content: '⚠️ Anomalía de voltaje en Subestación Norte. Riesgo de apagón en 15 min.', type: 'WARNING' },
  { id: 2, time: '08:42:03', source: 'TRAFFIC-AI', content: 'ℹ️ Flujo optimizado en Av. Libertador. Semáforos sincronizados (+12% velocidad).', type: 'INFO' },
  { id: 3, time: '08:41:55', source: 'ENV-SENSOR', content: '✅ Calidad del aire en Centro Histórico dentro de parámetros (AQI: 45).', type: 'SYSTEM' }
];

export default function ForoMayoresApp({ commission }) {
  const [view, setView] = useState('dashboard'); // dashboard, policy, crisis, chat
  const [activeDistrict, setActiveDistrict] = useState(null);
  const [logs, setLogs] = useState(INITIAL_LOGS);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [activeMobileTab, setActiveMobileTab] = useState('map'); // map, list
  const chatEndRef = useRef(null);

  // Detect Mobile
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Scroll to bottom of logs
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  // --- AI INTEGRATION ---
  const callPolarisAPI = async (text, context, mode) => {
    setIsProcessing(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pregunta: text,
          dominio: "Urban Management OS",
          commission: "foromayores",
          modo: mode,
          contexto_adicional: context
        })
      });
      const data = await response.json();
      return data.respuesta;
    } catch (error) {
      console.error("Error calling Polaris API:", error);
      return "⚠️ ERROR DE CONEXIÓN CON EL NÚCLEO URBANO.";
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCommand = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = { id: Date.now(), time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'}), source: 'ALCALDE', content: input, type: 'USER' };
    setLogs(prev => [...prev, userMsg]);
    setInput('');

    let mode = "Asistente Urbano";
    let context = `View: ${view}. Districts Status: ${JSON.stringify(DISTRICTS)}.`;

    if (view === 'policy') mode = "Analista de Políticas Públicas";
    if (view === 'crisis') mode = "Coordinador de Emergencias";

    const aiResponseText = await callPolarisAPI(input, context, mode);
    
    const aiMsg = { 
      id: Date.now() + 1, 
      time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'}), 
      source: 'POLARIS-URBAN', 
      content: aiResponseText, 
      type: 'AI' 
    };
    setLogs(prev => [...prev, aiMsg]);
  };

  return (
    <div className={`flex h-screen w-full ${THEME.bg} text-slate-200 font-sans overflow-hidden bg-[url('https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center`}>
      {/* Dark Overlay for readability */}
      <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-sm"></div>

      {/* MOBILE HEADER */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-slate-900/90 backdrop-blur z-50 border-b border-slate-700 flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
           <button onClick={() => setIsMobileMenuOpen(true)} className="text-sky-400">
             <Menu size={24} />
           </button>
           <span className="font-bold text-white tracking-widest">URBAN NEXUS</span>
        </div>
        <CommissionIcon id="foromayores" logo="🏙️" size={30} />
      </div>

      {/* MOBILE MENU OVERLAY */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)}>
          <div className="w-64 h-full bg-slate-950 border-r border-slate-700 p-6" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-xl font-bold text-white">MENÚ</h2>
              <button onClick={() => setIsMobileMenuOpen(false)} className="text-sky-400"><X size={24} /></button>
            </div>
            <nav className="flex flex-col gap-4">
              <Link to="/" className="flex items-center gap-3 text-slate-300 hover:text-white p-2 rounded hover:bg-slate-800">
                <Home size={20} /> Inicio
              </Link>
            </nav>
          </div>
        </div>
      )}

      {/* SIDEBAR (DESKTOP) */}
      <div className={`hidden lg:flex relative z-10 w-20 flex-col items-center py-6 border-r ${THEME.border} ${THEME.sidebar}`}>
        <Link to="/" className="mb-8 hover:scale-110 transition-transform">
          <CommissionIcon id="foromayores" logo="🏙️" size={40} />
        </Link>
        
        <div className="flex flex-col gap-6 w-full">
          <button onClick={() => setView('dashboard')} className={`p-3 w-full flex justify-center border-l-4 transition-all ${view === 'dashboard' ? 'border-sky-500 bg-sky-900/20 text-white shadow-[0_0_15px_rgba(14,165,233,0.3)]' : 'border-transparent text-slate-500 hover:text-sky-400'}`} title="DIGITAL TWIN MONITOR">
            <Activity size={24} />
          </button>
          <button onClick={() => setView('policy')} className={`p-3 w-full flex justify-center border-l-4 transition-all ${view === 'policy' ? 'border-sky-500 bg-sky-900/20 text-white shadow-[0_0_15px_rgba(14,165,233,0.3)]' : 'border-transparent text-slate-500 hover:text-sky-400'}`} title="POLICY LAB">
            <FileText size={24} />
          </button>
          <button onClick={() => setView('crisis')} className={`p-3 w-full flex justify-center border-l-4 transition-all ${view === 'crisis' ? 'border-sky-500 bg-sky-900/20 text-white shadow-[0_0_15px_rgba(14,165,233,0.3)]' : 'border-transparent text-slate-500 hover:text-sky-400'}`} title="WAR ROOM">
            <Shield size={24} />
          </button>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="relative z-10 flex-1 flex flex-col pt-16 lg:pt-0">
        
        {/* HEADER (DESKTOP) */}
        <header className="hidden lg:flex h-16 border-b border-slate-700 items-center justify-between px-6 bg-slate-900/80 backdrop-blur">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold tracking-widest text-white">
              POLARIS <span className="text-sky-500 text-sm align-top">URBAN NEXUS</span>
            </h1>
            <div className="h-6 w-px bg-slate-700 mx-2"></div>
            <span className="text-xs font-mono text-sky-400 uppercase tracking-wider">
              {view === 'dashboard' && "GEMELO DIGITAL // MONITOR EN TIEMPO REAL"}
              {view === 'policy' && "LABORATORIO DE POLÍTICAS // SIMULACIÓN PREDICTIVA"}
              {view === 'crisis' && "SALA DE CRISIS // GESTIÓN DE INCIDENTES"}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex flex-col items-end">
              <span className="text-[10px] text-slate-400 font-mono">UPTIME</span>
              <span className="text-xs font-bold text-green-400 font-mono">99.99%</span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[10px] text-slate-400 font-mono">IOT SENSORS</span>
              <span className="text-xs font-bold text-sky-400 font-mono">3,570 ONLINE</span>
            </div>
          </div>
        </header>

        {/* CONTENT AREA */}
        <div className="flex-1 flex overflow-hidden relative">
          
          {/* LEFT PANEL (Dynamic) */}
          <div className={`flex-1 p-6 overflow-y-auto relative pb-32 lg:pb-6 ${isMobile && view === 'chat' ? 'hidden' : 'block'}`}>
            
            {view === 'dashboard' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
                {/* Interactive Map Visualization */}
                <div className={`lg:col-span-2 h-96 bg-slate-900 rounded border border-slate-700 relative overflow-hidden group shadow-2xl ${isMobile && activeMobileTab !== 'map' ? 'hidden' : 'block'}`}>
                  {/* Background Map */}
                  <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1519501025264-65ba15a82390?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center opacity-40 grayscale group-hover:grayscale-0 transition-all duration-1000"></div>
                  
                  {/* Data Overlay (Grid & Points) */}
                  <div className="absolute inset-0 bg-[linear-gradient(rgba(2,6,23,0.2)_1px,transparent_1px),linear-gradient(90deg,rgba(2,6,23,0.2)_1px,transparent_1px)] bg-[size:40px_40px]"></div>
                  
                  {/* Simulated Sensor Points */}
                  <div className="absolute top-1/4 left-1/4 w-3 h-3 bg-green-500 rounded-full animate-ping"></div>
                  <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-sky-500 rounded-full animate-pulse"></div>
                  <div className="absolute bottom-1/3 right-1/4 w-4 h-4 bg-red-500 rounded-full animate-ping opacity-75"></div>
                  
                  <div className="absolute top-4 left-4 bg-slate-900/90 border border-sky-500/30 p-2 rounded backdrop-blur">
                    <div className="text-[10px] text-sky-400 font-bold mb-1">VISTA SATELITAL</div>
                    <div className="text-xs text-white font-mono">LAT: 40.7128 N / LON: 74.0060 W</div>
                  </div>
                </div>

                {/* District Cards */}
                <div className={`lg:col-span-2 grid grid-cols-1 lg:grid-cols-2 gap-6 ${isMobile && activeMobileTab !== 'list' ? 'hidden' : 'block'}`}>
                {DISTRICTS.map(d => (
                  <div key={d.id} className={`p-4 rounded border backdrop-blur-sm ${d.status === 'CRÍTICO' ? 'border-red-500/50 bg-red-950/30' : 'border-slate-700 bg-slate-800/40'} hover:border-sky-500/50 transition-all cursor-pointer group`} onClick={() => setActiveDistrict(d.id)}>
                    <div className="flex justify-between items-center mb-4">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${d.status === 'CRÍTICO' ? 'bg-red-500 animate-pulse' : d.status === 'ALERTA' ? 'bg-orange-500' : 'bg-green-500'}`}></div>
                        <h3 className="font-bold text-white text-sm tracking-wide">{d.name}</h3>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400">{d.sensors} SENSORES</span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] text-slate-400"><span>TRÁFICO</span><span>{d.traffic}%</span></div>
                        <div className="h-1 bg-slate-700 rounded-full overflow-hidden"><div className={`h-full ${d.traffic < 50 ? 'bg-green-500' : 'bg-red-500'}`} style={{width: `${d.traffic}%`}}></div></div>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] text-slate-400"><span>ENERGÍA</span><span>{d.energy}%</span></div>
                        <div className="h-1 bg-slate-700 rounded-full overflow-hidden"><div className={`h-full ${d.energy < 80 ? 'bg-sky-500' : 'bg-yellow-500'}`} style={{width: `${d.energy}%`}}></div></div>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] text-slate-400"><span>SEGURIDAD</span><span>{d.safety}%</span></div>
                        <div className="h-1 bg-slate-700 rounded-full overflow-hidden"><div className={`h-full ${d.safety > 80 ? 'bg-green-500' : 'bg-red-500'}`} style={{width: `${d.safety}%`}}></div></div>
                      </div>
                      <div className="space-y-1">
                        <div className="flex justify-between text-[10px] text-slate-400"><span>DIGITAL</span><span>{d.digital}%</span></div>
                        <div className="h-1 bg-slate-700 rounded-full overflow-hidden"><div className="h-full bg-purple-500" style={{width: `${d.digital}%`}}></div></div>
                      </div>
                    </div>
                  </div>
                ))}
                </div>
              </div>
            )}

            {view === 'policy' && (
              <div className="h-full flex flex-col">
                <div className="bg-slate-800/60 backdrop-blur p-6 rounded border border-slate-700 mb-6 shadow-lg">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-sky-500/10 rounded-lg border border-sky-500/20">
                      <div className="text-3xl">🧪</div>
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-white mb-1">Policy Sandbox (Entorno de Pruebas)</h2>
                      <p className="text-sm text-slate-400 max-w-2xl">
                        Utilice el gemelo digital para simular el impacto de nuevas legislaciones. El sistema proyectará consecuencias económicas, sociales y ambientales a 1, 5 y 10 años.
                      </p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                    <button onClick={() => setInput("Prohibir vehículos de combustión en el centro histórico de 08:00 a 20:00")} className="text-left p-4 bg-slate-900/50 hover:bg-sky-900/20 border border-slate-700 hover:border-sky-500/50 rounded transition-all group relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-green-500"></div>
                        <div className="text-xs font-bold text-green-400 mb-1 tracking-wider">ESCENARIO A: MOVILIDAD VERDE</div>
                        <div className="text-sm text-slate-300 font-medium">"Zona de Bajas Emisiones en Centro"</div>
                        <div className="text-[10px] text-slate-500 mt-2">Impacto esperado: Calidad Aire ↑ | Comercio ↓</div>
                    </button>
                    <button onClick={() => setInput("Crear zona franca tecnológica en el Distrito Industrial con exención fiscal del 100%")} className="text-left p-4 bg-slate-900/50 hover:bg-sky-900/20 border border-slate-700 hover:border-sky-500/50 rounded transition-all group relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-purple-500"></div>
                        <div className="text-xs font-bold text-purple-400 mb-1 tracking-wider">ESCENARIO B: HUB TECNOLÓGICO</div>
                        <div className="text-sm text-slate-300 font-medium">"Incentivos Fiscales Tech"</div>
                        <div className="text-[10px] text-slate-500 mt-2">Impacto esperado: Empleo ↑ | Recaudación ↓</div>
                    </button>
                  </div>
                </div>

                <div className="flex-1 bg-slate-900/50 border border-slate-700 rounded p-6 overflow-y-auto">
                  {logs.filter(l => l.type === 'AI').length > 0 ? (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 mb-4">
                        <span className="w-2 h-2 bg-sky-500 rounded-full animate-pulse"></span>
                        <h3 className="text-sm font-bold text-white uppercase">Resultados de la Simulación</h3>
                      </div>
                      {/* The AI response will be rendered in the chat panel, but we could mirror it here or show a summary */}
                      <div className="text-center text-slate-500 py-10">
                        <div className="text-4xl mb-4 opacity-50">📊</div>
                        <p>Revise el análisis detallado en el panel lateral de Inteligencia Artificial.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-600">
                      <div className="w-16 h-16 border-2 border-dashed border-slate-700 rounded-full flex items-center justify-center mb-4">
                        <span className="text-2xl">⚡</span>
                      </div>
                      <p className="text-sm">Esperando parámetros de simulación...</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {view === 'crisis' && (
              <div className="h-full flex flex-col">
                <div className="bg-red-950/40 backdrop-blur p-6 rounded border border-red-500/30 mb-6 shadow-[0_0_30px_rgba(220,38,38,0.1)] animate-pulse-slow">
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-xl font-bold text-red-500 mb-1 flex items-center gap-2">
                        <span className="animate-ping w-2 h-2 bg-red-500 rounded-full"></span>
                        ALERTA NIVEL 4: INUNDACIÓN INMINENTE
                      </h2>
                      <p className="text-sm text-red-200/80 font-mono mt-2">
                        Sensores hidrológicos en Distrito Sur reportan subida de nivel (+2.5m). Desbordamiento proyectado en 45 minutos.
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-white font-mono">T-MINUS 45:00</div>
                      <div className="text-xs text-red-400">TIEMPO DE IMPACTO</div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <button className="p-6 bg-slate-900/80 border border-slate-700 hover:border-red-500 hover:bg-red-900/10 rounded text-left group transition-all relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-red-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="text-3xl mb-3 group-hover:scale-110 transition-transform duration-300">🚒</div>
                    <div className="font-bold text-white text-sm mb-1">DESPLIEGUE TÁCTICO</div>
                    <div className="text-xs text-slate-400">Movilizar Bomberos y Protección Civil</div>
                    <div className="mt-3 h-1 w-full bg-slate-800 rounded overflow-hidden"><div className="h-full bg-red-500 w-3/4"></div></div>
                    <div className="text-[10px] text-right text-red-400 mt-1">DISPONIBILIDAD: 75%</div>
                  </button>

                  <button className="p-6 bg-slate-900/80 border border-slate-700 hover:border-sky-500 hover:bg-sky-900/10 rounded text-left group transition-all relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-sky-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="text-3xl mb-3 group-hover:scale-110 transition-transform duration-300">🚓</div>
                    <div className="font-bold text-white text-sm mb-1">CORDÓN DE SEGURIDAD</div>
                    <div className="text-xs text-slate-400">Cierre de vías y control de tráfico</div>
                    <div className="mt-3 h-1 w-full bg-slate-800 rounded overflow-hidden"><div className="h-full bg-sky-500 w-1/2"></div></div>
                    <div className="text-[10px] text-right text-sky-400 mt-1">DISPONIBILIDAD: 50%</div>
                  </button>

                  <button className="p-6 bg-slate-900/80 border border-slate-700 hover:border-green-500 hover:bg-green-900/10 rounded text-left group transition-all relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-green-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="text-3xl mb-3 group-hover:scale-110 transition-transform duration-300">📢</div>
                    <div className="font-bold text-white text-sm mb-1">ALERTA MASIVA</div>
                    <div className="text-xs text-slate-400">SMS Broadcast a residentes afectados</div>
                    <div className="mt-3 h-1 w-full bg-slate-800 rounded overflow-hidden"><div className="h-full bg-green-500 w-full"></div></div>
                    <div className="text-[10px] text-right text-green-400 mt-1">COBERTURA: 100%</div>
                  </button>
                </div>
              </div>
            )}

          </div>

          {/* RIGHT PANEL (Chat/Logs) */}
          <div className={`w-full lg:w-96 border-l border-slate-700 bg-slate-950/95 backdrop-blur flex-col shadow-xl z-20 ${isMobile ? (view === 'chat' ? 'flex absolute inset-0 pb-24' : 'hidden') : 'flex'}`}>
            <div className="p-4 border-b border-slate-700 bg-slate-900/50 flex justify-between items-center">
              <span className="text-xs font-bold text-sky-400 uppercase tracking-wider flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-sky-500 rounded-full animate-pulse"></span>
                {view === 'policy' ? 'ANÁLISIS PREDICTIVO' : view === 'crisis' ? 'LOG DE OPERACIONES' : 'FEED DEL SISTEMA'}
              </span>
              {isProcessing && <span className="text-[10px] text-sky-500 font-mono animate-pulse">PROCESANDO DATOS...</span>}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
              {logs.map((msg) => (
                <div key={msg.id} className={`flex flex-col ${msg.type === 'USER' ? 'items-end' : 'items-start'} animate-fade-in-up`}>
                  <div className={`max-w-[95%] rounded-lg p-3 border shadow-md ${
                    msg.type === 'WARNING' ? 'bg-orange-950/40 border-orange-500/30 text-orange-200' :
                    msg.type === 'SYSTEM' ? 'bg-sky-950/40 border-sky-500/30 text-sky-200' :
                    msg.type === 'USER' ? 'bg-slate-800 border-slate-600 text-white' :
                    'bg-slate-900/80 border-slate-700 text-slate-300'
                  }`}>
                    <div className="flex justify-between items-center mb-2 gap-4 border-b border-white/5 pb-1">
                      <span className={`text-[10px] font-bold tracking-wider ${
                        msg.type === 'WARNING' ? 'text-orange-400' : 'text-sky-500'
                      }`}>{msg.source}</span>
                      <span className="text-[10px] opacity-50 font-mono">{msg.time}</span>
                    </div>
                    <div className="text-xs leading-relaxed font-mono">
                      {msg.type === 'AI' ? <MarkdownRenderer text={msg.content} /> : msg.content}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            <div className="p-4 border-t border-slate-700 bg-slate-900/80">
              <form onSubmit={handleCommand} className="flex gap-2">
                <div className="relative flex-1">
                  <span className="absolute left-3 top-2.5 text-slate-500 text-xs font-mono">{'>'}</span>
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={view === 'policy' ? "Ingrese parámetros de simulación..." : "Ingrese comando de sistema..."}
                    className="w-full bg-slate-950 border border-slate-700 rounded pl-6 pr-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500 font-mono shadow-inner transition-colors"
                  />
                </div>
                <button type="submit" className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white rounded text-xs font-bold transition-all shadow-lg hover:shadow-sky-500/20">
                  EXEC
                </button>
              </form>
            </div>
          </div>

        </div>
      </div>
      {/* MOBILE BOTTOM NAV */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-slate-950 border-t border-slate-700 flex justify-around items-center z-40 pb-safe">
        <button onClick={() => { setView('dashboard'); setActiveMobileTab('map'); }} className={`flex flex-col items-center gap-1 ${view === 'dashboard' && activeMobileTab === 'map' ? 'text-sky-400' : 'text-slate-500'}`}>
          <Map size={20} />
          <span className="text-[10px]">Mapa</span>
        </button>
        <button onClick={() => { setView('dashboard'); setActiveMobileTab('list'); }} className={`flex flex-col items-center gap-1 ${view === 'dashboard' && activeMobileTab === 'list' ? 'text-sky-400' : 'text-slate-500'}`}>
          <List size={20} />
          <span className="text-[10px]">Distritos</span>
        </button>
        <button onClick={() => setView('policy')} className={`flex flex-col items-center gap-1 ${view === 'policy' ? 'text-sky-400' : 'text-slate-500'}`}>
          <FileText size={20} />
          <span className="text-[10px]">Política</span>
        </button>
        <button onClick={() => setView('crisis')} className={`flex flex-col items-center gap-1 ${view === 'crisis' ? 'text-sky-400' : 'text-slate-500'}`}>
          <Shield size={20} />
          <span className="text-[10px]">Crisis</span>
        </button>
        <button onClick={() => setView('chat')} className={`flex flex-col items-center gap-1 ${view === 'chat' ? 'text-sky-400' : 'text-slate-500'}`}>
          <MessageSquare size={20} />
          <span className="text-[10px]">Chat</span>
        </button>
      </div>
    </div>
  );
}
