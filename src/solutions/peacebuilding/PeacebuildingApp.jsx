import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Home, Menu, X, Globe, MessageSquare, Activity, Target, Zap, Shield, Settings, Layers, Play } from 'lucide-react';
import Earth3D from '../../components/Earth3D';

// --- ICONS (High Tech Style) ---
const Icons = {
  Alert: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>,
  Brain: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>,
  Water: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>,
  Energy: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>,
  Shield: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>,
  Target: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M22 12h-4l-3 9L9 3l-3 9H2" /></svg>,
  Menu: () => <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
};

export default function PeacebuildingApp({ commission }) {
  const [activeScenario, setActiveScenario] = useState(null);
  const [systemStatus, setSystemStatus] = useState('MONITORING'); // MONITORING, ANALYZING, RESOLVED
  const [markers, setMarkers] = useState([]);
  const [arcs, setArcs] = useState([]);
  const [messages, setMessages] = useState([
    { role: 'system', text: 'Conexión segura establecida con Polaris Core.' },
    { role: 'assistant', text: 'Sistema de Alerta Temprana activo. Detectando anomalías en el sector hídrico del Valle del Jordán.' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [simParams, setSimParams] = useState({
    intensity: 80,
    region: 'jordan_valley'
  });
  const [viewTarget, setViewTarget] = useState(null); // { lat, lon }
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [activeMobileTab, setActiveMobileTab] = useState('map'); // nexus, map, controls, chat
  const chatEndRef = useRef(null);

  // Detect Mobile
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Update view target when region changes
  useEffect(() => {
    const coords = getRegionCoords(simParams.region);
    setViewTarget({ lat: coords.lat, lon: coords.lon });
  }, [simParams.region]);

  // Initialize default markers for active conflicts
  useEffect(() => {
    setMarkers([
      { lat: 15.5527, lon: 48.5164, color: '#ff9f1c', label: 'YEMEN', region: 'yemen' },
      { lat: 9.145, lon: 40.4897, color: '#e71d36', label: 'CUERNO DE ÁFRICA', region: 'horn_africa' },
      { lat: 32.0, lon: 35.5, color: '#2ec4b6', label: 'VALLE DEL JORDÁN', region: 'jordan_valley' }
    ]);
  }, []);

  const REGION_CONTEXT = {
    yemen: "Crisis humanitaria agravada por bloqueo de puertos y escasez de agua subterránea. Actores: Facciones locales, potencias regionales. Nivel de Riesgo: CRÍTICO.",
    horn_africa: "Inseguridad alimentaria y disputas fronterizas. Sequía prolongada afectando a poblaciones nómadas. Actores: Etiopía, Somalia, Eritrea. Nivel de Riesgo: ALTO.",
    jordan_valley: "Tensión por recursos hídricos compartidos y derechos de tierra. Impacto directo en agricultura y asentamientos. Actores: Israel, Palestina, Jordania. Nivel de Riesgo: MEDIO-ALTO."
  };

  const handleMarkerClick = (marker) => {
    if (marker.region) {
      setSimParams(prev => ({ ...prev, region: marker.region }));
      
      const contextInfo = REGION_CONTEXT[marker.region] || "Analizando región...";
      
      setMessages(prev => [
        ...prev, 
        { 
          role: 'system', 
          text: `📡 ENLACE ESTABLECIDO: ${marker.label}` 
        },
        {
          role: 'assistant',
          text: `CONTEXTO ESTRATÉGICO: ${contextInfo}`
        }
      ]);
    }
  };

  const sendMessage = async (e) => {
    e?.preventDefault();
    if (!input.trim()) return;

    const userMsg = { role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const apiUrl = process.env.REACT_APP_POLARIS_API_URL || '/api/chat';
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          pregunta: input, 
          dominio: 'peacebuilding',
          historial: messages.filter(m => m.role !== 'system').map(m => ({ role: m.role, content: m.text }))
        })
      });

      const data = await response.json().catch(() => ({}));
      const text = data.respuesta || data.output || data.reply || (typeof data === 'string' ? data : JSON.stringify(data || {}));
      setMessages(prev => [...prev, { role: 'assistant', text }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'system', text: '⚠️ ERROR: No se pudo conectar con el NÚCLEO ESTRATÉGICO. Verifica que el backend (puerto 5003) esté activo.' }]);
    } finally {
      setLoading(false);
    }
  };

  // --- SCENARIO HANDLERS ---

  const getRegionCoords = (region) => {
    switch(region) {
      case 'yemen': return { lat: 15.5, lon: 48.0, name: 'Yemen' };
      case 'horn_africa': return { lat: 9.0, lon: 45.0, name: 'Cuerno de África' };
      case 'jordan_valley': default: return { lat: 31.5, lon: 35.0, name: 'Valle del Jordán' };
    }
  };

  const handleSimulateShortage = () => {
    setActiveScenario('shortage');
    setSystemStatus('CRITICAL');
    if (isMobile) setActiveMobileTab('map');
    const { lat, lon, name } = getRegionCoords(simParams.region);
    const intensity = simParams.intensity;
    
    // Generate markers based on intensity
    const newMarkers = [
      { lat: lat, lon: lon, color: 'red', label: `CRISIS: ${name}` },
    ];

    if (intensity > 50) {
      newMarkers.push({ lat: lat + 0.5, lon: lon + 1.0, color: 'red', label: 'SEQUÍA SEVERA' });
    }
    if (intensity > 80) {
      newMarkers.push({ lat: lat + 1.5, lon: lon - 0.5, color: 'orange', label: 'RIESGO ALTO' });
    }

    setMarkers(newMarkers);
    setArcs([]);
    setMessages(prev => [...prev, { role: 'system', text: `ALERTA: Simulación de escasez en ${name}. Intensidad: ${intensity}%. Niveles de acuíferos críticos.` }]);
  };

  const handleEnergyGrid = () => {
    setActiveScenario('energy');
    setSystemStatus('OPTIMAL');
    if (isMobile) setActiveMobileTab('map');
    const { lat, lon } = getRegionCoords(simParams.region);
    
    setMarkers([
      { lat: lat, lon: lon, color: 'cyan', label: 'Planta Solar A' },
      { lat: lat + 1.0, lon: lon + 0.8, color: 'cyan', label: 'Red Norte' },
      { lat: lat - 2.0, lon: lon, color: 'cyan', label: 'Puerto Energético' }
    ]);
    setArcs([
      { startLat: lat, startLon: lon, endLat: lat + 1.0, endLon: lon + 0.8, color: 'cyan' },
      { startLat: lat + 1.0, startLon: lon + 0.8, endLat: lat - 2.0, endLon: lon, color: 'cyan' }
    ]);
    setMessages(prev => [...prev, { role: 'system', text: 'RED ENERGÉTICA: Visualizando interconexión. Oportunidad de "Paz por Energía" detectada.' }]);
  };

  const handleBlueHelmets = () => {
    setActiveScenario('peacekeepers');
    setSystemStatus('STABILIZING');
    if (isMobile) setActiveMobileTab('map');
    const { lat, lon } = getRegionCoords(simParams.region);

    setMarkers([
      { lat: lat, lon: lon, color: '#4287f5', label: 'UN BASE ALPHA' },
      { lat: lat + 0.5, lon: lon + 1.0, color: '#4287f5', label: 'UN PATROL' },
      { lat: lat + 1.5, lon: lon + 0.5, color: '#4287f5', label: 'BUFFER ZONE' }
    ]);
    setArcs([]);
    setMessages(prev => [...prev, { role: 'system', text: 'DESPLIEGUE: Cascos Azules en posición. Corredores humanitarios asegurados.' }]);
  };

  return (
    <div className="relative w-full h-screen bg-black text-white overflow-hidden font-sans selection:bg-emerald-500/30">
      
      {/* 1. LAYER: 3D WORLD (IMMERSIVE BACKGROUND) */}
      <div className="absolute inset-0 z-0 opacity-100 pointer-events-auto">
        {/* Background Earth removed to avoid duplication with the center panel Earth */}
      </div>
      
      {/* Overlay Gradient for readability */}
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-black/80 via-transparent to-black/90 pointer-events-none"></div>
      <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_center,transparent_0%,#000_120%)] pointer-events-none"></div>

      {/* MOBILE HEADER */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-black/80 backdrop-blur z-50 border-b border-emerald-500/20 flex items-center justify-between px-4 pointer-events-auto">
        <div className="flex items-center gap-3">
           <button onClick={() => setIsMobileMenuOpen(true)} className="text-emerald-400">
             <Menu size={24} />
           </button>
           <span className="font-bold text-white tracking-widest">PEACE ROOM</span>
        </div>
        <div className={`w-2 h-2 rounded-full animate-pulse ${systemStatus === 'CRITICAL' ? 'bg-red-500' : 'bg-emerald-500'}`}></div>
      </div>

      {/* MOBILE MENU OVERLAY */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[60] bg-black/80 backdrop-blur-sm pointer-events-auto" onClick={() => setIsMobileMenuOpen(false)}>
          <div className="w-64 h-full bg-black border-r border-emerald-500/20 p-6" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-xl font-bold text-white">MENÚ</h2>
              <button onClick={() => setIsMobileMenuOpen(false)} className="text-emerald-400"><X size={24} /></button>
            </div>
            <nav className="flex flex-col gap-4">
              <Link to="/" className="flex items-center gap-3 text-emerald-300 hover:text-white p-2 rounded hover:bg-emerald-900/20">
                <Home size={20} /> Inicio
              </Link>
            </nav>
          </div>
        </div>
      )}

      {/* 2. LAYER: HUD INTERFACE */}
      <div className="relative z-10 w-full h-full flex flex-col p-0 lg:p-6 pointer-events-none pt-16 lg:pt-6 pb-20 lg:pb-6">
        
        {/* HEADER: MISSION CONTROL (DESKTOP) */}
        <header className="hidden lg:flex justify-between items-start mb-6 pointer-events-auto">
          <div className="flex items-center gap-4">
            <Link to="/" className="p-3 bg-white/5 hover:bg-white/10 rounded-full backdrop-blur-md border border-white/10 transition-all">
              <svg className="w-5 h-5 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            </Link>
            <div>
              <h1 className="text-3xl font-bold tracking-tighter flex items-center gap-2">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">POLARIS</span>
                <span className="text-white/30 font-light">|</span>
                <span className="text-white">PEACE ROOM</span>
              </h1>
              <div className="flex items-center gap-2 text-[10px] tracking-[0.2em] text-emerald-500 uppercase mt-1">
                <span className={`w-2 h-2 rounded-full animate-pulse ${systemStatus === 'CRITICAL' ? 'bg-red-500' : 'bg-emerald-500'}`}></span>
                Live Satellite Feed • Status: {systemStatus}
              </div>
            </div>
          </div>

          <div className="flex gap-4">
            <button 
              onClick={() => setShowSettings(!showSettings)}
              className={`px-4 py-2 rounded-lg border backdrop-blur-md transition-all ${showSettings ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' : 'bg-black/40 border-white/10 text-slate-400 hover:text-white'}`}
            >
              <Icons.Menu />
            </button>
            <div className="bg-black/40 backdrop-blur-md border border-white/10 px-6 py-2 rounded-lg text-right">
              <div className="text-[10px] text-slate-400 uppercase tracking-widest">Global Stability Index</div>
              <div className="text-2xl font-mono font-bold text-emerald-400">94.2%</div>
            </div>
            <div className="bg-black/40 backdrop-blur-md border border-white/10 px-6 py-2 rounded-lg text-right">
              <div className="text-[10px] text-slate-400 uppercase tracking-widest">Active Conflicts</div>
              <div className="text-2xl font-mono font-bold text-amber-400">03</div>
            </div>
          </div>
        </header>

        {/* MAIN WORKSPACE */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0 overflow-hidden">
          
          {/* LEFT PANEL: NEXUS INTELLIGENCE (The "Why") */}
          <div className={`col-span-1 lg:col-span-3 flex flex-col gap-4 min-h-0 pointer-events-auto ${isMobile && activeMobileTab !== 'nexus' ? 'hidden' : 'flex'} h-full overflow-y-auto pb-20 lg:pb-0`}>
            <GlassPanel title="NEXUS INTERDEPENDENCE" icon={<Icons.Target />}>
              <div className="flex-1 flex flex-col justify-center relative">
                {/* Nexus Visualization */}
                <div className="relative w-full aspect-square max-w-[200px] mx-auto my-4">
                  {/* Triangle Graph */}
                  <svg className="w-full h-full overflow-visible" viewBox="-20 -10 140 120">
                    <path d="M50 10 L90 80 L10 80 Z" fill="none" stroke="rgba(16,185,129,0.3)" strokeWidth="1" />
                    <circle cx="50" cy="10" r="4" className="fill-cyan-400 animate-pulse" />
                    <circle cx="90" cy="80" r="4" className="fill-amber-400" />
                    <circle cx="10" cy="80" r="4" className="fill-emerald-400" />
                    
                    {/* Connecting Lines */}
                    <line x1="50" y1="10" x2="90" y2="80" stroke="rgba(6,182,212,0.5)" strokeWidth="2" strokeDasharray="4 2" className="animate-[dash_20s_linear_infinite]" />
                    <line x1="90" y1="80" x2="10" y2="80" stroke="rgba(245,158,11,0.5)" strokeWidth="2" strokeDasharray="4 2" />
                    <line x1="10" y1="80" x2="50" y2="10" stroke="rgba(16,185,129,0.5)" strokeWidth="2" strokeDasharray="4 2" />

                    {/* Labels */}
                    <text x="50" y="5" textAnchor="middle" className="text-[8px] fill-cyan-300 font-mono">AGUA</text>
                    <text x="90" y="95" textAnchor="middle" className="text-[8px] fill-amber-300 font-mono">ENERGÍA</text>
                    <text x="10" y="95" textAnchor="middle" className="text-[8px] fill-emerald-300 font-mono">ALIMENTOS</text>
                  </svg>
                  
                  {/* Central Status */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-white">82%</div>
                      <div className="text-[8px] text-slate-400 uppercase">Cohesion</div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 mt-4">
                  <div className={`p-3 bg-white/5 rounded border-l-2 transition-colors ${activeScenario === 'shortage' ? 'border-red-500 bg-red-500/10' : 'border-slate-500'}`}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className={`${activeScenario === 'shortage' ? 'text-red-400' : 'text-slate-400'} font-bold`}>ALERTA CRÍTICA</span>
                      <span className="text-slate-500">Hace 2m</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {activeScenario === 'shortage' 
                        ? "Niveles de acuíferos críticos. Riesgo de conflicto inminente." 
                        : "Sistema estable. Monitoreando variables hidrológicas."}
                    </p>
                  </div>
                  <div className={`p-3 bg-white/5 rounded border-l-2 transition-colors ${activeScenario === 'energy' ? 'border-cyan-500 bg-cyan-500/10' : 'border-slate-500'}`}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className={`${activeScenario === 'shortage' ? 'text-red-400' : 'text-slate-400'} font-bold`}>ALERTA CRÍTICA</span>
                      <span className="text-slate-500">Hace 2m</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {activeScenario === 'shortage' 
                        ? "Niveles de acuíferos críticos. Riesgo de conflicto inminente." 
                        : "Sistema estable. Monitoreando variables hidrológicas."}
                    </p>
                  </div>
                  <div className={`p-3 bg-white/5 rounded border-l-2 transition-colors ${activeScenario === 'energy' ? 'border-cyan-500 bg-cyan-500/10' : 'border-slate-500'}`}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className={`${activeScenario === 'energy' ? 'text-cyan-400' : 'text-slate-400'} font-bold`}>OPORTUNIDAD</span>
                      <span className="text-slate-500">Hace 1h</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {activeScenario === 'energy'
                        ? "Red interconectada activa. Superávit energético disponible para comercio."
                        : "Potencial de integración energética latente."}
                    </p>
                  </div>
                </div>
              </div>
            </GlassPanel>
          </div>

          {/* CENTER: MAP CONTEXT (The "Where") */}
          <div className={`col-span-1 lg:col-span-6 relative flex flex-col pointer-events-none ${isMobile && activeMobileTab !== 'map' ? 'hidden' : 'flex'} h-full pb-20 lg:pb-0`}>
            
            {/* 3D EARTH CONTAINER */}
            <div className="absolute inset-0 rounded-2xl overflow-hidden border border-white/10 bg-black/40 shadow-[0_0_50px_rgba(0,0,0,0.5)] pointer-events-auto">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#000_100%)] pointer-events-none z-10" />
              
              {/* Overlay UI */}
              <div className="absolute top-4 left-4 z-20 pointer-events-none">
                <div className="flex items-center gap-2 mb-1">
                  <div className={`w-2 h-2 rounded-full ${systemStatus === 'CRITICAL' ? 'bg-red-500 animate-ping' : 'bg-emerald-500'}`} />
                  <span className="text-xs font-mono text-slate-400 tracking-widest">LIVE FEED</span>
                </div>
                <h2 className="text-2xl font-bold text-white tracking-tighter">
                  {simParams.region === 'yemen' ? 'YEMEN' : 
                   simParams.region === 'horn_africa' ? 'HORN OF AFRICA' : 
                   'JORDAN VALLEY'}
                </h2>
                <div className="text-[10px] font-mono text-emerald-500 mt-1">
                  {viewTarget ? `${viewTarget.lat.toFixed(4)}°N, ${viewTarget.lon.toFixed(4)}°E` : 'SCANNING...'}
                </div>
              </div>

              <Earth3D 
                quality="high" 
                markers={markers} 
                arcs={arcs} 
                focusOn={viewTarget} 
                onMarkerClick={handleMarkerClick}
              />
            </div>

            {/* Settings Panel Overlay */}
            <AnimatePresence>
              {showSettings && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  className="absolute top-20 left-0 right-0 mx-auto w-full max-w-md pointer-events-auto z-50"
                >
                  <div className="bg-black/80 backdrop-blur-xl border border-emerald-500/30 rounded-2xl p-6 shadow-2xl">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-emerald-400 font-bold tracking-widest text-sm uppercase">Configuración de Simulación</h3>
                      <button onClick={() => setShowSettings(false)} className="text-slate-400 hover:text-white"><Icons.Menu /></button>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="text-xs text-slate-400 uppercase block mb-2">Región Objetivo</label>
                        <select 
                          value={simParams.region}
                          onChange={(e) => setSimParams({...simParams, region: e.target.value})}
                          className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm text-white focus:border-emerald-500 outline-none"
                        >
                          <option value="jordan_valley">Valle del Jordán (Oriente Medio)</option>
                          <option value="yemen">Yemen (Península Arábiga)</option>
                          <option value="horn_africa">Cuerno de África</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-xs text-slate-400 uppercase block mb-2">Intensidad del Conflicto ({simParams.intensity}%)</label>
                        <input 
                          type="range" 
                          min="0" 
                          max="100" 
                          value={simParams.intensity}
                          onChange={(e) => setSimParams({...simParams, intensity: parseInt(e.target.value)})}
                          className="w-full accent-emerald-500"
                        />
                        <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                          <span>Estable</span>
                          <span>Crítico</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Action Bar - Positioned at the bottom of the Earth container */}
            <div className="hidden lg:block absolute bottom-6 left-1/2 -translate-x-1/2 z-30 w-full max-w-xl pointer-events-none">
              <div className="pointer-events-auto bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl p-2 flex items-center justify-center gap-2 shadow-2xl">
                <ActionButton icon={<Icons.Water />} label="Simular Escasez" onClick={handleSimulateShortage} active={activeScenario === 'shortage'} />
                <ActionButton icon={<Icons.Energy />} label="Red Energética" onClick={handleEnergyGrid} active={activeScenario === 'energy'} />
                <ActionButton icon={<Icons.Shield />} label="Despliegue Cascos Azules" onClick={handleBlueHelmets} active={activeScenario === 'peacekeepers'} danger />
              </div>
            </div>
          </div>

          {/* RIGHT PANEL: CONSENSUS AI (The "How") */}
          <div className={`col-span-1 lg:col-span-3 flex flex-col min-h-0 pointer-events-auto ${isMobile ? (activeMobileTab === 'chat' ? 'flex absolute inset-0 top-16 pb-24 px-4' : 'hidden') : 'flex'} h-full overflow-y-auto`}>
            <GlassPanel title="STRATEGIC ADVISOR" icon={<Icons.Brain />}>
              <div className="flex-1 flex flex-col overflow-hidden">
                <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4 pr-2">
                  {messages.map((msg, i) => (
                    <div key={i} className={`p-3 rounded-lg text-sm ${
                      msg.role === 'assistant' ? 'bg-emerald-900/20 border border-emerald-500/20 text-emerald-100' : 
                      msg.role === 'system' ? 'text-xs text-slate-500 text-center font-mono my-2' :
                      'bg-white/10 text-white ml-4'
                    }`}>
                      {msg.role === 'assistant' && <div className="text-[10px] font-bold text-emerald-500 mb-1">POLARIS AI</div>}
                      {msg.text}
                    </div>
                  ))}
                  {loading && <div className="text-xs text-emerald-500 animate-pulse">Analizando vectores diplomáticos...</div>}
                  <div ref={chatEndRef} />
                </div>
                
                <form onSubmit={sendMessage} className="mt-4 relative">
                  <input 
                    type="text" 
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Solicitar análisis..."
                    className="w-full bg-black/50 border border-white/20 rounded-lg py-3 pl-4 pr-10 text-sm text-white focus:border-emerald-500 focus:outline-none transition-colors"
                  />
                  <button type="submit" className="absolute right-2 top-2.5 text-emerald-500 hover:text-emerald-400">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" /></svg>
                  </button>
                </form>
              </div>
            </GlassPanel>
          </div>

          {/* MOBILE CONTROLS PANEL */}
          <div className={`col-span-1 flex flex-col min-h-0 pointer-events-auto ${isMobile && activeMobileTab === 'controls' ? 'flex absolute inset-0 top-16 pb-24 px-4' : 'hidden'} h-full overflow-y-auto`}>
             <GlassPanel title="CONTROL ROOM" icon={<Settings size={16} />}>
                <div className="flex-1 p-4 space-y-6 overflow-y-auto">
                  
                  {/* Region Settings */}
                  <div className="space-y-4">
                      <h4 className="text-xs font-bold text-emerald-500 uppercase tracking-widest border-b border-white/10 pb-2">Configuración de Escenario</h4>
                      <div>
                        <label className="text-xs text-slate-400 uppercase block mb-2">Región Objetivo</label>
                        <select 
                          value={simParams.region}
                          onChange={(e) => setSimParams({...simParams, region: e.target.value})}
                          className="w-full bg-white/5 border border-white/10 rounded px-3 py-3 text-sm text-white focus:border-emerald-500 outline-none"
                        >
                          <option value="jordan_valley">Valle del Jordán (Oriente Medio)</option>
                          <option value="yemen">Yemen (Península Arábiga)</option>
                          <option value="horn_africa">Cuerno de África</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-xs text-slate-400 uppercase block mb-2">Intensidad del Conflicto ({simParams.intensity}%)</label>
                        <input 
                          type="range" 
                          min="0" 
                          max="100" 
                          value={simParams.intensity}
                          onChange={(e) => setSimParams({...simParams, intensity: parseInt(e.target.value)})}
                          className="w-full accent-emerald-500 h-2 bg-white/10 rounded-lg appearance-none cursor-pointer"
                        />
                        <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                          <span>Estable</span>
                          <span>Crítico</span>
                        </div>
                      </div>
                  </div>

                  {/* Actions */}
                  <div className="space-y-4">
                      <h4 className="text-xs font-bold text-emerald-500 uppercase tracking-widest border-b border-white/10 pb-2">Despliegue Táctico</h4>
                      <div className="grid grid-cols-1 gap-3">
                        <button onClick={handleSimulateShortage} className={`p-4 rounded-lg border flex items-center gap-4 transition-all ${activeScenario === 'shortage' ? 'bg-red-500/20 border-red-500 text-white' : 'bg-white/5 border-white/10 text-slate-300'}`}>
                            <div className="p-2 bg-black/40 rounded-full text-red-400"><Icons.Water /></div>
                            <div className="text-left">
                                <div className="font-bold text-sm">Simular Escasez</div>
                                <div className="text-[10px] opacity-70">Proyectar impacto hídrico</div>
                            </div>
                        </button>
                        <button onClick={handleEnergyGrid} className={`p-4 rounded-lg border flex items-center gap-4 transition-all ${activeScenario === 'energy' ? 'bg-cyan-500/20 border-cyan-500 text-white' : 'bg-white/5 border-white/10 text-slate-300'}`}>
                            <div className="p-2 bg-black/40 rounded-full text-cyan-400"><Icons.Energy /></div>
                            <div className="text-left">
                                <div className="font-bold text-sm">Red Energética</div>
                                <div className="text-[10px] opacity-70">Visualizar infraestructura</div>
                            </div>
                        </button>
                        <button onClick={handleBlueHelmets} className={`p-4 rounded-lg border flex items-center gap-4 transition-all ${activeScenario === 'peacekeepers' ? 'bg-emerald-500/20 border-emerald-500 text-white' : 'bg-white/5 border-white/10 text-slate-300'}`}>
                            <div className="p-2 bg-black/40 rounded-full text-emerald-400"><Icons.Shield /></div>
                            <div className="text-left">
                                <div className="font-bold text-sm">Cascos Azules</div>
                                <div className="text-[10px] opacity-70">Despliegue de paz</div>
                            </div>
                        </button>
                      </div>
                  </div>

                </div>
             </GlassPanel>
          </div>

        </div>

        {/* FOOTER: TIMELINE */}
        <div className="hidden lg:flex h-16 mt-6 border-t border-white/10 items-center gap-8 px-4 pointer-events-auto">
          <div className="text-xs font-mono text-slate-500">TIMELINE PROJECTION</div>
          <div className="flex-1 flex items-center gap-1 relative">
            {/* Timeline Line */}
            <div className="absolute top-1/2 left-0 w-full h-px bg-white/10"></div>
            
            {/* Points */}
            <TimelinePoint label="NOW" active />
            <TimelinePoint label="+3M" />
            <TimelinePoint label="+6M" warning />
            <TimelinePoint label="+1Y" />
            <TimelinePoint label="+5Y" />
          </div>
        </div>

      </div>

      {/* MOBILE BOTTOM NAV */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-black border-t border-emerald-500/20 flex justify-around items-center z-50 pb-safe pointer-events-auto">
        <button onClick={() => setActiveMobileTab('nexus')} className={`flex flex-col items-center gap-1 ${activeMobileTab === 'nexus' ? 'text-emerald-400' : 'text-slate-500'}`}>
          <Target size={20} />
          <span className="text-[10px]">Nexus</span>
        </button>
        <button onClick={() => setActiveMobileTab('map')} className={`flex flex-col items-center gap-1 ${activeMobileTab === 'map' ? 'text-emerald-400' : 'text-slate-500'}`}>
          <Globe size={20} />
          <span className="text-[10px]">Mapa</span>
        </button>
        <button onClick={() => setActiveMobileTab('controls')} className={`flex flex-col items-center gap-1 ${activeMobileTab === 'controls' ? 'text-emerald-400' : 'text-slate-500'}`}>
          <Settings size={20} />
          <span className="text-[10px]">Control</span>
        </button>
        <button onClick={() => setActiveMobileTab('chat')} className={`flex flex-col items-center gap-1 ${activeMobileTab === 'chat' ? 'text-emerald-400' : 'text-slate-500'}`}>
          <MessageSquare size={20} />
          <span className="text-[10px]">Chat</span>
        </button>
      </div>
    </div>
  );
}

// --- SUB-COMPONENTS ---

function GlassPanel({ title, icon, children }) {
  return (
    <div className="h-full flex flex-col bg-[#050b14]/60 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-[0_0_40px_rgba(0,0,0,0.5)]">
      <div className="p-4 border-b border-white/5 flex items-center gap-3 bg-white/5">
        <div className="text-emerald-400">{icon}</div>
        <h3 className="text-xs font-bold tracking-widest text-white uppercase">{title}</h3>
      </div>
      <div className="flex-1 p-4 overflow-hidden flex flex-col">
        {children}
      </div>
    </div>
  );
}

function ActionButton({ icon, label, onClick, danger, active }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all duration-300 group
        ${active ? 'bg-white/20 border-white text-white scale-105 shadow-[0_0_15px_rgba(255,255,255,0.3)]' : ''}
        ${danger 
          ? 'bg-red-500/10 border-red-500/30 hover:bg-red-500/20 text-red-400' 
          : 'bg-white/5 border-white/10 hover:bg-emerald-500/20 hover:border-emerald-500/50 text-slate-300 hover:text-emerald-400'
        }`}
    >
      <div className="group-hover:scale-110 transition-transform">{icon}</div>
      <span className="text-sm font-medium">{label}</span>
    </button>
  );
}


function TimelinePoint({ label, active, warning }) {
  return (
    <div className="relative z-10 flex-1 flex flex-col items-center gap-2 group cursor-pointer">
      <div className={`w-3 h-3 rounded-full border-2 transition-all duration-300
        ${active ? 'bg-emerald-500 border-emerald-500 scale-125 shadow-[0_0_10px_#10b981]' : 
          warning ? 'bg-black border-amber-500 group-hover:bg-amber-500' : 
          'bg-black border-slate-600 group-hover:border-white'}`} 
      />
      <span className={`text-[10px] font-mono transition-colors ${active ? 'text-emerald-400' : 'text-slate-500 group-hover:text-white'}`}>
        {label}
      </span>
    </div>
  );
}
