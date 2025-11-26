import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Home, LayoutDashboard, MessageSquare, Settings, Menu, X, Globe, Scale, FileText, Shield, AlertTriangle, List, Map } from 'lucide-react';
import CommissionIcon from '../../components/CommissionIcon';
import MarkdownRenderer from '../../components/MarkdownRenderer';

// --- CONFIGURATION & DATA ---

const THEME = {
  bg: "bg-[#1a0b2e]", // Deep Purple/Black
  sidebar: "bg-[#11051f]",
  panel: "bg-[#2d1b4e]/60",
  accent: "text-purple-400",
  accentBorder: "border-purple-500/30",
  text: "text-slate-300",
  textHead: "text-white",
  border: "border-purple-900",
  highlight: "text-pink-400"
};

const ENTITIES = [
  { id: 'icc', name: 'Corte Penal Internacional (Fiscalía)', status: 'ONLINE', secure: true },
  { id: 'unsc', name: 'Consejo de Seguridad ONU', status: 'ONLINE', secure: true },
  { id: 'icrc', name: 'Comité Internacional Cruz Roja', status: 'ONLINE', secure: false },
  { id: 'unwomen', name: 'ONU Mujeres (Crisis Response)', status: 'ONLINE', secure: true },
];

const INCIDENTS = [
  { id: 'INC-2024-892', location: 'Rafah', type: 'Desplazamiento Forzado', victims: 'Mujeres/Niñas', severity: 'CRÍTICO', status: 'INVESTIGANDO', law: 'Art. 49 Ginebra IV', evidence: 'Satélite + Testimonio' },
  { id: 'INC-2024-893', location: 'Kibbutz Be\'eri', type: 'Violencia Sexual', victims: 'Mujeres', severity: 'CRÍTICO', status: 'DOCUMENTADO', law: 'Estatuto Roma Art. 7', evidence: 'Forense Digital' },
  { id: 'INC-2024-894', location: 'Khan Younis', type: 'Ataque a Infraestructura Civil (Hospital)', victims: 'Pacientes Maternas', severity: 'ALTO', status: 'VERIFICADO', law: 'Art. 18 Ginebra IV', evidence: 'Video Verificado' },
];

const INITIAL_LOGS = [
  { id: 1, time: '09:15:00', source: 'UN-WATCH', content: '⚠️ Alerta: Interrupción de suministros de higiene femenina en zona norte.', type: 'WARNING' },
  { id: 2, time: '09:12:30', source: 'LEGAL-CORE', content: '⚖️ Expediente INC-2024-893 actualizado con testimonios forenses.', type: 'SYSTEM' },
];

export default function CSWApp({ commission }) {
  const [view, setView] = useState('monitor'); // monitor, legal, drafting
  const [activeIncident, setActiveIncident] = useState(null);
  const [logs, setLogs] = useState(INITIAL_LOGS);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [transmitting, setTransmitting] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [activeMobileTab, setActiveMobileTab] = useState('map'); // map, list, legal, drafting, chat
  const chatEndRef = useRef(null);

  // Detect Mobile
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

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
          dominio: "International Humanitarian Law",
          commission: "csw",
          modo: mode,
          contexto_adicional: context
        })
      });
      const data = await response.json();
      return data.respuesta;
    } catch (error) {
      console.error("Error calling Polaris API:", error);
      return "⚠️ ERROR DE CONEXIÓN CON EL NÚCLEO JURÍDICO.";
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCommand = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = { id: Date.now(), time: new Date().toLocaleTimeString(), source: 'JURISTA', content: input, type: 'USER' };
    setLogs(prev => [...prev, userMsg]);
    setInput('');

    let mode = "Asistente Legal";
    let context = `View: ${view}. Active Incident: ${activeIncident ? JSON.stringify(activeIncident) : 'None'}.`;

    if (view === 'legal') mode = "Fiscal Internacional";
    if (view === 'drafting') mode = "Redactor Legislativo";

    const aiResponseText = await callPolarisAPI(input, context, mode);
    
    const aiMsg = { 
      id: Date.now() + 1, 
      time: new Date().toLocaleTimeString(), 
      source: 'POLARIS-AEGIS', 
      content: aiResponseText, 
      type: 'AI' 
    };
    setLogs(prev => [...prev, aiMsg]);
  };

  const activateProtocol = async (incident) => {
    setTransmitting(true);
    
    // 1. Log initiation
    setLogs(prev => [...prev, { id: Date.now(), time: new Date().toLocaleTimeString(), source: 'SYSTEM', content: `🚨 PROTOCOLO DE PROTECCIÓN ACTIVADO PARA ${incident.id}`, type: 'WARNING' }]);
    
    // 2. Simulate AI Analysis
    setTimeout(() => {
        setLogs(prev => [...prev, { id: Date.now(), time: new Date().toLocaleTimeString(), source: 'AI-LEGAL', content: `🔍 Violación detectada: ${incident.law}. Evidencia preservada en Blockchain.`, type: 'SYSTEM' }]);
    }, 1000);

    // 3. Simulate Transmission to Entities
    setTimeout(() => {
        setLogs(prev => [...prev, { id: Date.now(), time: new Date().toLocaleTimeString(), source: 'COMMS', content: `📡 Estableciendo enlace seguro con La Haya (CPI)... CONECTADO.`, type: 'SYSTEM' }]);
    }, 2500);

    setTimeout(() => {
        setLogs(prev => [...prev, { id: Date.now(), time: new Date().toLocaleTimeString(), source: 'COMMS', content: `📨 Expediente digital enviado a Fiscalía CPI y Consejo de Seguridad. Acuse de recibo: PENDIENTE.`, type: 'SYSTEM' }]);
        setTransmitting(false);
        
        // Auto-generate a draft resolution request
        setInput(`Generar comunicado urgente para el Consejo de Seguridad sobre el incidente ${incident.id} (${incident.type}), exigiendo cese inmediato bajo Capítulo VII.`);
    }, 4500);
  };

  return (
    <div className={`flex h-screen w-full ${THEME.bg} text-slate-200 font-sans overflow-hidden bg-[url('https://images.unsplash.com/photo-1589829085413-56de8ae18c73?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center`}>
      <div className="absolute inset-0 bg-[#1a0b2e]/95 backdrop-blur-sm"></div>

      {/* MOBILE HEADER */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-[#11051f]/90 backdrop-blur z-50 border-b border-purple-900/50 flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
           <button onClick={() => setIsMobileMenuOpen(true)} className="text-purple-400">
             <Menu size={24} />
           </button>
           <span className="font-bold text-white tracking-widest">POLARIS AEGIS</span>
        </div>
        <CommissionIcon id="csw" logo="⚖️" size={30} />
      </div>

      {/* MOBILE MENU OVERLAY */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)}>
          <div className="w-64 h-full bg-[#11051f] border-r border-purple-900/50 p-6" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-xl font-bold text-white">MENÚ</h2>
              <button onClick={() => setIsMobileMenuOpen(false)} className="text-purple-400"><X size={24} /></button>
            </div>
            <nav className="flex flex-col gap-4">
              <Link to="/" className="flex items-center gap-3 text-purple-300 hover:text-white p-2 rounded hover:bg-purple-900/20">
                <Home size={20} /> Inicio
              </Link>
            </nav>
          </div>
        </div>
      )}

      {/* SIDEBAR (DESKTOP) */}
      <div className={`hidden lg:flex relative z-10 w-20 flex-col items-center py-6 border-r ${THEME.border} ${THEME.sidebar}`}>
        <Link to="/" className="mb-8 hover:scale-110 transition-transform">
          <CommissionIcon id="csw" logo="⚖️" size={40} />
        </Link>
        
        <div className="flex flex-col gap-6 w-full">
          <button onClick={() => setView('monitor')} className={`p-3 w-full flex justify-center border-l-4 transition-all ${view === 'monitor' ? 'border-purple-500 bg-purple-900/20 text-white shadow-[0_0_15px_rgba(168,85,247,0.3)]' : 'border-transparent text-slate-500 hover:text-purple-400'}`} title="MONITOR DE CONFLICTO">
            <Globe size={24} />
          </button>
          <button onClick={() => setView('legal')} className={`p-3 w-full flex justify-center border-l-4 transition-all ${view === 'legal' ? 'border-purple-500 bg-purple-900/20 text-white shadow-[0_0_15px_rgba(168,85,247,0.3)]' : 'border-transparent text-slate-500 hover:text-purple-400'}`} title="ANÁLISIS JURÍDICO">
            <Scale size={24} />
          </button>
          <button onClick={() => setView('drafting')} className={`p-3 w-full flex justify-center border-l-4 transition-all ${view === 'drafting' ? 'border-purple-500 bg-purple-900/20 text-white shadow-[0_0_15px_rgba(168,85,247,0.3)]' : 'border-transparent text-slate-500 hover:text-purple-400'}`} title="GENERADOR DE RESOLUCIONES">
            <FileText size={24} />
          </button>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="relative z-10 flex-1 flex flex-col pt-16 lg:pt-0">
        
        {/* HEADER (DESKTOP) */}
        <header className="hidden lg:flex h-16 border-b border-purple-900/50 items-center justify-between px-6 bg-[#11051f]/80 backdrop-blur">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold tracking-widest text-white">
              POLARIS <span className="text-purple-500 text-sm align-top">AEGIS</span>
            </h1>
            <div className="h-6 w-px bg-purple-900 mx-2"></div>
            <span className="text-xs font-mono text-purple-400 uppercase tracking-wider">
              {view === 'monitor' && "VIGILANCIA DE DERECHOS HUMANOS // ZONA DE CONFLICTO"}
              {view === 'legal' && "ANÁLISIS FORENSE // DERECHO INTERNACIONAL HUMANITARIO"}
              {view === 'drafting' && "REDACCIÓN LEGISLATIVA // PROTOCOLOS DE PROTECCIÓN"}
            </span>
          </div>
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 px-3 py-1 rounded border border-purple-500/30 bg-purple-900/20">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                <span className="text-[10px] text-purple-300 font-mono">ENLACE SATELITAL: ACTIVO</span>
             </div>
             <div className="px-3 py-1 rounded border border-red-500/30 bg-red-900/20 text-red-400 text-xs font-bold animate-pulse">
                ALERTA ACTIVA: GAZA/ISRAEL
             </div>
          </div>
        </header>

        {/* CONTENT AREA */}
        <div className="flex-1 flex overflow-hidden">
          
          {/* LEFT PANEL (Dynamic) */}
          <div className={`flex-1 p-6 overflow-y-auto relative pb-32 lg:pb-6 ${isMobile && activeMobileTab === 'chat' ? 'hidden' : 'block'}`}>
            
            {view === 'monitor' && (
              <div className="h-full flex flex-col gap-6">
                {/* Map Placeholder */}
                <div className={`h-1/2 bg-slate-900 rounded border border-purple-900/50 relative overflow-hidden group shadow-2xl ${isMobile && activeMobileTab !== 'map' ? 'hidden' : 'block'} ${isMobile ? 'h-full' : ''}`}>
                  <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center opacity-30 grayscale group-hover:grayscale-0 transition-all duration-1000"></div>
                  <div className="absolute inset-0 bg-[linear-gradient(rgba(88,28,135,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(88,28,135,0.1)_1px,transparent_1px)] bg-[size:40px_40px]"></div>
                  
                  {/* Incident Markers */}
                  <div className="absolute top-1/2 left-1/2 w-4 h-4 bg-red-500 rounded-full animate-ping"></div>
                  <div className="absolute top-1/2 left-1/2 w-2 h-2 bg-red-500 rounded-full"></div>
                  <div className="absolute top-1/3 left-2/3 w-3 h-3 bg-orange-500 rounded-full animate-pulse"></div>
                  
                  <div className="absolute bottom-4 left-4 bg-black/80 border border-purple-500/30 p-3 rounded backdrop-blur">
                    <div className="text-[10px] text-purple-400 font-bold mb-1">FOCO DE ATENCIÓN</div>
                    <div className="text-lg text-white font-mono">GAZA STRIP / SOUTHERN ISRAEL</div>
                  </div>

                  {/* Entity Status Overlay */}
                  <div className="absolute top-4 right-4 flex flex-col gap-2">
                    {ENTITIES.map(ent => (
                        <div key={ent.id} className="flex items-center gap-2 bg-black/60 px-2 py-1 rounded border border-purple-500/20 backdrop-blur">
                            <div className={`w-1.5 h-1.5 rounded-full ${ent.status === 'ONLINE' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                            <span className="text-[10px] text-slate-300 font-mono">{ent.name}</span>
                            {ent.secure && <span className="text-[8px] text-purple-400 border border-purple-500/50 px-1 rounded">SECURE</span>}
                        </div>
                    ))}
                  </div>
                </div>

                {/* Incident List */}
                <div className={`flex-1 bg-[#11051f]/50 border border-purple-900/50 rounded p-4 overflow-y-auto ${isMobile && activeMobileTab !== 'list' ? 'hidden' : 'block'}`}>
                  <h3 className="text-sm font-bold text-purple-300 mb-4 uppercase tracking-wider flex justify-between items-center">
                    <span>Reportes Recientes</span>
                    <span className="text-[10px] text-slate-500">LIVE FEED</span>
                  </h3>
                  <div className="space-y-3">
                    {INCIDENTS.map(inc => (
                      <div key={inc.id} className="p-4 bg-[#2d1b4e]/40 border border-purple-500/10 hover:border-purple-500 hover:bg-[#2d1b4e]/80 rounded transition-all group relative overflow-hidden">
                        <div className="flex justify-between items-start mb-2 relative z-10">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono text-purple-500">{inc.id}</span>
                            <span className={`text-[10px] px-2 py-0.5 rounded font-bold ${inc.severity === 'CRÍTICO' ? 'bg-red-900/50 text-red-400' : 'bg-orange-900/50 text-orange-400'}`}>{inc.severity}</span>
                          </div>
                          <div className="flex gap-2">
                            <button onClick={() => { setActiveIncident(inc); setView('legal'); }} className="px-2 py-1 bg-purple-900/50 hover:bg-purple-700 text-[10px] text-purple-200 rounded border border-purple-500/30 transition-colors">
                                ANALIZAR
                            </button>
                            <button onClick={() => activateProtocol(inc)} disabled={transmitting} className="px-2 py-1 bg-red-900/50 hover:bg-red-600 text-[10px] text-red-200 rounded border border-red-500/30 transition-colors flex items-center gap-1">
                                {transmitting ? 'TRANSMITIENDO...' : '🚨 ACTIVAR PROTOCOLO'}
                            </button>
                          </div>
                        </div>
                        <h4 className="text-white font-bold text-sm mb-1 group-hover:text-purple-300 transition-colors relative z-10">{inc.type}</h4>
                        <div className="flex justify-between text-xs text-slate-400 relative z-10">
                          <span>📍 {inc.location}</span>
                          <span>👥 {inc.victims}</span>
                        </div>
                        <div className="mt-2 text-[10px] font-mono text-purple-400/70 relative z-10">
                            EVIDENCIA: {inc.evidence}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {view === 'legal' && (
              <div className="h-full flex flex-col">
                <div className="bg-[#2d1b4e]/40 p-6 rounded border border-purple-500/30 mb-6 shadow-lg">
                  <div className="flex items-start gap-4">
                    <div className="p-3 bg-purple-500/10 rounded-lg border border-purple-500/20">
                      <div className="text-3xl">⚖️</div>
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-white mb-1">Análisis de Derecho Internacional</h2>
                      <p className="text-sm text-slate-400 max-w-2xl">
                        El sistema cruza automáticamente los hechos con la base de datos de Ginebra y Roma. Si se detecta un crimen de guerra, se habilita el canal directo con la Fiscalía de la CPI.
                      </p>
                    </div>
                  </div>
                  
                  {activeIncident ? (
                    <div className="mt-6 p-4 bg-black/40 rounded border border-purple-500/20">
                      <div className="flex justify-between items-start mb-4">
                        <div className="text-xs text-purple-400 font-bold">INCIDENTE SELECCIONADO: {activeIncident.id}</div>
                        <div className="px-2 py-1 bg-red-900/30 border border-red-500/30 rounded text-[10px] text-red-400 font-bold animate-pulse">
                            ALTA PRIORIDAD
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                        <div><span className="text-slate-500">Tipo:</span> <span className="text-white">{activeIncident.type}</span></div>
                        <div><span className="text-slate-500">Ubicación:</span> <span className="text-white">{activeIncident.location}</span></div>
                        <div><span className="text-slate-500">Víctimas:</span> <span className="text-white">{activeIncident.victims}</span></div>
                        <div><span className="text-slate-500">Marco Legal:</span> <span className="text-red-400 font-mono">{activeIncident.law}</span></div>
                      </div>
                      <div className="flex gap-3">
                        <button onClick={() => setInput(`Analizar legalmente el incidente ${activeIncident.id}: ${activeIncident.type} en ${activeIncident.location} afectando a ${activeIncident.victims}. Citar artículos violados.`)} className="flex-1 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded text-xs font-bold transition-colors">
                            INICIAR ANÁLISIS FORENSE
                        </button>
                        <button onClick={() => activateProtocol(activeIncident)} className="flex-1 py-2 bg-slate-800 hover:bg-red-900/50 border border-slate-600 hover:border-red-500 text-white rounded text-xs font-bold transition-colors">
                            NOTIFICAR A ENTIDADES
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-6 text-center text-slate-500 text-sm italic">
                      Seleccione un incidente del monitor para comenzar el análisis.
                    </div>
                  )}
                </div>

                <div className="flex-1 bg-[#11051f]/50 border border-purple-900/50 rounded p-6 overflow-y-auto">
                   {/* AI Output Area */}
                   {logs.filter(l => l.type === 'AI').length > 0 ? (
                    <div className="text-center text-slate-500 py-10">
                        <div className="text-4xl mb-4 opacity-50">📜</div>
                        <p>Dictamen jurídico generado en el panel lateral.</p>
                    </div>
                   ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-600">
                        <p>Esperando solicitud de análisis...</p>
                    </div>
                   )}
                </div>
              </div>
            )}

            {view === 'drafting' && (
              <div className="h-full flex flex-col">
                <div className="bg-[#2d1b4e]/40 p-6 rounded border border-purple-500/30 mb-6 overflow-y-auto">
                  <h2 className="text-lg font-bold text-white mb-2">✍️ Generador de Instrumentos Legales</h2>
                  <p className="text-sm text-slate-400 mb-6">
                    Seleccione el tipo de instrumento jurídico. El sistema utilizará la evidencia recolectada en el monitor para redactar el documento con terminología legal precisa y referencias a tratados vigentes.
                  </p>
                  
                  <div className="space-y-6">
                    
                    {/* SECTION: CONSEJO DE SEGURIDAD */}
                    <div>
                        <h3 className="text-xs font-bold text-purple-400 uppercase tracking-wider mb-3 border-b border-purple-500/20 pb-1">Mecanismos del Consejo de Seguridad (ONU)</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <button onClick={() => setInput("Redactar borrador de Resolución del Consejo de Seguridad bajo el Capítulo VII de la Carta, exigiendo un alto el fuego inmediato para permitir el acceso humanitario a mujeres y niñas, citando la Resolución 1325 y 1820.")} className="text-left p-4 bg-[#11051f] hover:bg-purple-900/20 border border-purple-900 hover:border-purple-500 rounded transition-all group flex gap-3">
                                <div className="text-2xl grayscale group-hover:grayscale-0 transition-all">🇺🇳</div>
                                <div>
                                    <div className="text-xs font-bold text-white mb-1 group-hover:text-purple-300">Resolución Vinculante (Cap. VII)</div>
                                    <div className="text-[10px] text-slate-400">Exigir cese al fuego y acceso humanitario obligatorio bajo amenaza de sanciones.</div>
                                </div>
                            </button>
                            <button onClick={() => setInput("Redactar Declaración de la Presidencia del Consejo de Seguridad condenando el uso de la violencia sexual como táctica de guerra, basada en los reportes de inteligencia actuales.")} className="text-left p-4 bg-[#11051f] hover:bg-purple-900/20 border border-purple-900 hover:border-purple-500 rounded transition-all group flex gap-3">
                                <div className="text-2xl grayscale group-hover:grayscale-0 transition-all">📢</div>
                                <div>
                                    <div className="text-xs font-bold text-white mb-1 group-hover:text-purple-300">Declaración Presidencial</div>
                                    <div className="text-[10px] text-slate-400">Condena política oficial de actos específicos sin medidas coercitivas inmediatas.</div>
                                </div>
                            </button>
                        </div>
                    </div>

                    {/* SECTION: JUSTICIA PENAL INTERNACIONAL */}
                    <div>
                        <h3 className="text-xs font-bold text-red-400 uppercase tracking-wider mb-3 border-b border-red-500/20 pb-1">Justicia Penal Internacional (CPI / CIJ)</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <button onClick={() => setInput("Redactar comunicación Artículo 15 al Fiscal de la CPI presentando evidencia de crímenes de lesa humanidad (traslado forzoso de población) y solicitando apertura de examen preliminar.")} className="text-left p-4 bg-[#11051f] hover:bg-red-900/10 border border-purple-900 hover:border-red-500 rounded transition-all group flex gap-3">
                                <div className="text-2xl grayscale group-hover:grayscale-0 transition-all">⚖️</div>
                                <div>
                                    <div className="text-xs font-bold text-white mb-1 group-hover:text-red-300">Remisión de Evidencia (Art. 15)</div>
                                    <div className="text-[10px] text-slate-400">Solicitud formal de investigación por crímenes de guerra a la Fiscalía de la CPI.</div>
                                </div>
                            </button>
                            <button onClick={() => setInput("Redactar solicitud de medidas provisionales a la Corte Internacional de Justicia para prevenir genocidio, enfocándose en la protección de grupos vulnerables (mujeres/niñas).")} className="text-left p-4 bg-[#11051f] hover:bg-red-900/10 border border-purple-900 hover:border-red-500 rounded transition-all group flex gap-3">
                                <div className="text-2xl grayscale group-hover:grayscale-0 transition-all">🏛️</div>
                                <div>
                                    <div className="text-xs font-bold text-white mb-1 group-hover:text-red-300">Medidas Provisionales (CIJ)</div>
                                    <div className="text-[10px] text-slate-400">Orden judicial urgente para detener actos que puedan constituir genocidio.</div>
                                </div>
                            </button>
                        </div>
                    </div>

                     {/* SECTION: ACCIÓN HUMANITARIA */}
                     <div>
                        <h3 className="text-xs font-bold text-green-400 uppercase tracking-wider mb-3 border-b border-green-500/20 pb-1">Acción Humanitaria & Diplomacia</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <button onClick={() => setInput("Diseñar protocolo de corredor humanitario seguro para evacuación médica de mujeres embarazadas y neonatos, incluyendo garantías de no ataque y monitoreo de la Cruz Roja.")} className="text-left p-4 bg-[#11051f] hover:bg-green-900/10 border border-purple-900 hover:border-green-500 rounded transition-all group flex gap-3">
                                <div className="text-2xl grayscale group-hover:grayscale-0 transition-all">🚑</div>
                                <div>
                                    <div className="text-xs font-bold text-white mb-1 group-hover:text-green-300">Protocolo de Evacuación Médica</div>
                                    <div className="text-[10px] text-slate-400">Logística detallada para corredores seguros de salud materna y neonatal.</div>
                                </div>
                            </button>
                             <button onClick={() => setInput("Redactar comunicado de prensa urgente denunciando el bloqueo de ayuda humanitaria como violación del Derecho Internacional Humanitario, exigiendo acceso inmediato.")} className="text-left p-4 bg-[#11051f] hover:bg-green-900/10 border border-purple-900 hover:border-green-500 rounded transition-all group flex gap-3">
                                <div className="text-2xl grayscale group-hover:grayscale-0 transition-all">📰</div>
                                <div>
                                    <div className="text-xs font-bold text-white mb-1 group-hover:text-green-300">Comunicado de Prensa Urgente</div>
                                    <div className="text-[10px] text-slate-400">Denuncia pública inmediata para movilizar a la opinión internacional.</div>
                                </div>
                            </button>
                        </div>
                    </div>

                  </div>
                </div>
              </div>
            )}

          </div>

          {/* RIGHT PANEL (Chat/Logs) */}
          <div className={`w-full lg:w-96 border-l border-purple-900/50 bg-[#11051f]/95 backdrop-blur flex-col shadow-xl z-20 ${isMobile ? (activeMobileTab === 'chat' ? 'flex absolute inset-0 pb-24' : 'hidden') : 'flex'}`}>
            <div className="p-4 border-b border-purple-900/50 bg-[#1a0b2e]/50 flex justify-between items-center">
              <span className="text-xs font-bold text-purple-400 uppercase tracking-wider flex items-center gap-2">
                <span className={`w-1.5 h-1.5 rounded-full ${transmitting ? 'bg-red-500 animate-ping' : 'bg-purple-500 animate-pulse'}`}></span>
                {transmitting ? 'TRANSMISIÓN SEGURA...' : 'ASISTENTE JURÍDICO'}
              </span>
              {isProcessing && <span className="text-[10px] text-purple-500 font-mono animate-pulse">ANALIZANDO...</span>}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-purple-900 scrollbar-track-transparent">
              {logs.map((msg) => (
                <div key={msg.id} className={`flex flex-col ${msg.type === 'USER' ? 'items-end' : 'items-start'} animate-fade-in-up`}>
                  <div className={`max-w-[95%] rounded-lg p-3 border shadow-md ${
                    msg.type === 'WARNING' ? 'bg-red-950/40 border-red-500/30 text-red-200' :
                    msg.type === 'SYSTEM' ? 'bg-purple-900/20 border-purple-500/30 text-purple-200' :
                    msg.type === 'USER' ? 'bg-slate-800 border-slate-600 text-white' :
                    'bg-[#2d1b4e]/80 border-purple-500/20 text-slate-300'
                  }`}>
                    <div className="flex justify-between items-center mb-2 gap-4 border-b border-white/5 pb-1">
                      <span className={`text-[10px] font-bold tracking-wider ${
                        msg.type === 'WARNING' ? 'text-red-400' : 'text-purple-400'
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

            <div className="p-4 border-t border-purple-900/50 bg-[#1a0b2e]/80">
              <form onSubmit={handleCommand} className="flex gap-2">
                <div className="relative flex-1">
                  <span className="absolute left-3 top-2.5 text-slate-500 text-xs font-mono">{'>'}</span>
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ingrese consulta legal..."
                    className="w-full bg-[#11051f] border border-purple-900/50 rounded pl-6 pr-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500 font-mono shadow-inner transition-colors"
                  />
                </div>
                <button type="submit" className="px-4 py-2 bg-purple-700 hover:bg-purple-600 text-white rounded text-xs font-bold transition-all shadow-lg hover:shadow-purple-500/20">
                  ENVIAR
                </button>
              </form>
            </div>
          </div>

        </div>
      </div>

      {/* MOBILE BOTTOM NAV */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-[#11051f] border-t border-purple-900/50 flex justify-around items-center z-40 pb-safe">
        <button onClick={() => { setView('monitor'); setActiveMobileTab('map'); }} className={`flex flex-col items-center gap-1 ${view === 'monitor' && activeMobileTab === 'map' ? 'text-purple-400' : 'text-slate-500'}`}>
          <Map size={20} />
          <span className="text-[10px]">Mapa</span>
        </button>
        <button onClick={() => { setView('monitor'); setActiveMobileTab('list'); }} className={`flex flex-col items-center gap-1 ${view === 'monitor' && activeMobileTab === 'list' ? 'text-purple-400' : 'text-slate-500'}`}>
          <List size={20} />
          <span className="text-[10px]">Lista</span>
        </button>
        <button onClick={() => { setView('legal'); setActiveMobileTab('legal'); }} className={`flex flex-col items-center gap-1 ${view === 'legal' ? 'text-purple-400' : 'text-slate-500'}`}>
          <Scale size={20} />
          <span className="text-[10px]">Legal</span>
        </button>
        <button onClick={() => { setView('drafting'); setActiveMobileTab('drafting'); }} className={`flex flex-col items-center gap-1 ${view === 'drafting' ? 'text-purple-400' : 'text-slate-500'}`}>
          <FileText size={20} />
          <span className="text-[10px]">Redacción</span>
        </button>
        <button onClick={() => setActiveMobileTab('chat')} className={`flex flex-col items-center gap-1 ${activeMobileTab === 'chat' ? 'text-purple-400' : 'text-slate-500'}`}>
          <MessageSquare size={20} />
          <span className="text-[10px]">Chat</span>
        </button>
      </div>
    </div>
  );
}