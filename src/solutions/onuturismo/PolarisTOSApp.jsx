import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Globe, 
  Plane, 
  TreeDeciduous, 
  Landmark, 
  BarChart3, 
  AlertTriangle, 
  Wind, 
  Users, 
  Search,
  Menu,
  X,
  MessageSquare,
  Activity,
  ShieldCheck,
  Leaf,
  ArrowLeft,
  Map,
  List
} from 'lucide-react';
import GlobePanel from '../../components/Earth3D'; // Reusing the 3D Earth
import ChatWidget from '../../components/ChatWidget';

// --- Components ---

const SidebarItem = ({ icon: Icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
      active 
        ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.2)]' 
        : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
    }`}
  >
    <Icon size={20} className={active ? 'text-blue-400' : 'text-slate-500 group-hover:text-slate-300'} />
    <span className="font-medium tracking-wide">{label}</span>
    {active && <motion.div layoutId="active-pill" className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-400 shadow-[0_0_8px_currentColor]" />}
  </button>
);

const StatCard = ({ icon: Icon, label, value, trend, color }) => (
  <div className="bg-slate-900/60 backdrop-blur-md border border-slate-700/50 p-4 rounded-2xl flex items-center gap-4 hover:border-slate-600 transition-colors">
    <div className={`p-3 rounded-xl bg-slate-800/50 ${color}`}>
      <Icon size={24} />
    </div>
    <div>
      <p className="text-slate-400 text-xs uppercase tracking-wider font-semibold">{label}</p>
      <div className="flex items-baseline gap-2">
        <h3 className="text-2xl font-bold text-slate-100">{value}</h3>
        <span className={`text-xs font-medium ${trend.startsWith('+') ? 'text-emerald-400' : 'text-rose-400'}`}>
          {trend}
        </span>
      </div>
    </div>
  </div>
);

const AlertRow = ({ alert }) => {
  const statusColors = {
    critical: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    warning: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    stable: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  };

  return (
    <div className={`flex items-center justify-between p-3 rounded-lg border ${statusColors[alert.status]} mb-2`}>
      <div className="flex items-center gap-3">
        {alert.status === 'critical' && <AlertTriangle size={16} />}
        {alert.status === 'warning' && <Activity size={16} />}
        {alert.status === 'stable' && <ShieldCheck size={16} />}
        <div>
          <p className="text-sm font-bold">{alert.city}</p>
          <p className="text-xs opacity-80">{alert.message}</p>
        </div>
      </div>
      <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded bg-black/20">
        {alert.type}
      </span>
    </div>
  );
};

// --- Protocol Definitions ---
const PROTOCOLS = {
  overtourism: {
    title: "Protocolo de Descompresión Turística",
    description: "Activación inmediata de medidas para reducir la densidad poblacional en zonas críticas.",
    actions: [
      "Redirección de flujos de cruceros a puertos alternativos (Ravenna/Trieste)",
      "Activación de tarifas dinámicas de acceso en tiempo real",
      "Despliegue de señalización digital IA para dispersión de multitudes",
      "Limitación temporal de accesos a zonas rojas"
    ],
    impact: "Reducción estimada de densidad: -25% en 4h"
  },
  heritage: {
    title: "Protocolo de Preservación Estructural",
    description: "Medidas de emergencia para proteger la integridad física del sitio patrimonial.",
    actions: [
      "Cierre preventivo de sectores vulnerables (Sector 4)",
      "Despliegue de drones de escaneo LIDAR para monitoreo de grietas",
      "Instalación de barreras de protección de suelo modulares",
      "Redistribución de rutas de senderismo"
    ],
    impact: "Estabilización de erosión: 98% efectividad"
  },
  flow: {
    title: "Optimización de Flujos Logísticos",
    description: "Reorganización de rutas de transporte y accesos.",
    actions: [
      "Sincronización semafórica inteligente",
      "Habilitación de carriles exclusivos para transporte público",
      "Notificaciones push a turistas sobre rutas congestionadas"
    ],
    impact: "Mejora de fluidez: +35%"
  },
  resource: {
    title: "Gestión de Estrés Hídrico",
    description: "Racionamiento inteligente y optimización de recursos.",
    actions: [
      "Reducción de presión en red hotelera no esencial",
      "Activación de plantas desalinizadoras de emergencia",
      "Campaña de concienciación digital en hoteles"
    ],
    impact: "Ahorro de agua: 15% diario"
  },
  eco: {
    title: "Limpieza y Restauración Ambiental",
    description: "Despliegue de equipos de saneamiento y barreras ecológicas.",
    actions: [
      "Despliegue de recolectores autónomos marinos",
      "Prohibición temporal de plásticos de un solo uso en zona costera",
      "Multas automatizadas por vertidos ilegales"
    ],
    impact: "Recuperación de ecosistema: 3 semanas"
  },
  safety: {
    title: "Protocolo de Seguridad Civil",
    description: "Coordinación con fuerzas locales y servicios de emergencia.",
    actions: [
      "Establecimiento de perímetro de seguridad",
      "Evacuación preventiva de zonas de riesgo",
      "Canal de comunicación directo con embajadas"
    ],
    impact: "Tiempo de respuesta: < 10 min"
  }
};

const ProtocolModal = ({ alert, onClose, onConfirm }) => {
  const protocol = PROTOCOLS[alert.type] || PROTOCOLS['flow'];
  const [step, setStep] = useState(0); // 0: Info, 1: Deploying, 2: Done

  useEffect(() => {
    if (step === 1) {
      const timer = setTimeout(() => {
        setStep(2);
        setTimeout(onConfirm, 1500);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [step, onConfirm]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-slate-900 border border-slate-700 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl"
      >
        {step === 0 && (
          <>
            <div className="p-6 border-b border-slate-800 bg-slate-800/50">
              <div className="flex items-center gap-3 mb-2">
                <AlertTriangle className="text-amber-400" size={24} />
                <h3 className="text-xl font-bold text-white">Alerta: {alert.city}</h3>
              </div>
              <p className="text-slate-400 text-sm">{alert.message}</p>
            </div>
            <div className="p-6 space-y-6">
              <div>
                <h4 className="text-emerald-400 font-bold text-lg mb-1">{protocol.title}</h4>
                <p className="text-slate-400 text-sm mb-4">{protocol.description}</p>
                
                <div className="space-y-3">
                  {protocol.actions.map((action, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 bg-slate-800/50 rounded-lg border border-slate-700">
                      <div className="mt-1 w-4 h-4 rounded-full border border-emerald-500/50 flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-emerald-500" />
                      </div>
                      <span className="text-sm text-slate-200">{action}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="p-4 bg-emerald-900/20 border border-emerald-500/20 rounded-xl">
                <p className="text-xs text-emerald-300 uppercase font-bold mb-1">Impacto Proyectado</p>
                <p className="text-white font-medium">{protocol.impact}</p>
              </div>

              <div className="flex gap-3 pt-2">
                <button onClick={onClose} className="flex-1 py-3 rounded-xl border border-slate-600 text-slate-300 hover:bg-slate-800 transition-colors font-medium">
                  Cancelar
                </button>
                <button onClick={() => setStep(1)} className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-lg shadow-emerald-900/50 transition-colors">
                  Autorizar Despliegue
                </button>
              </div>
            </div>
          </>
        )}

        {step === 1 && (
          <div className="p-12 flex flex-col items-center text-center">
            <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-6" />
            <h3 className="text-xl font-bold text-white mb-2">Desplegando Protocolos...</h3>
            <p className="text-slate-400">Contactando autoridades locales y ajustando sistemas.</p>
            <div className="w-full bg-slate-800 h-2 rounded-full mt-8 overflow-hidden">
              <motion.div 
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 2.5, ease: "easeInOut" }}
                className="h-full bg-emerald-500"
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="p-12 flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center mb-6 shadow-[0_0_20px_rgba(16,185,129,0.5)]">
              <ShieldCheck size={32} className="text-white" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Protocolo Activo</h3>
            <p className="text-emerald-400">Las medidas han sido implementadas exitosamente.</p>
          </div>
        )}
      </motion.div>
    </div>
  );
};

// --- Main Application ---

const PolarisTOSApp = () => {
  const navigate = useNavigate();
  const [activeView, setActiveView] = useState('orbital'); // orbital, eco, heritage, chat
  const [isSidebarOpen, setSidebarOpen] = useState(window.innerWidth >= 1024);
  const [showChat, setShowChat] = useState(false);
  const [mapMode, setMapMode] = useState('satellite'); // 'satellite', 'heatmap'
  const [viewMode, setViewMode] = useState('dashboard'); // 'dashboard', 'immersive'
  const [isMobile, setIsMobile] = useState(false);
  const [activeMobileTab, setActiveMobileTab] = useState('orbital'); // orbital, eco, heritage, chat
  
  // Detect Mobile
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (mobile) setSidebarOpen(false);
      else setSidebarOpen(true);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Simulation State
  const [simParams, setSimParams] = useState({
    renewables: 45,
    plastics: 78,
    transport: 30
  });
  const [simResult, setSimResult] = useState(null);

  // Heritage Protocol State
  const [activeProtocols, setActiveProtocols] = useState({});
  const [selectedAlertForProtocol, setSelectedAlertForProtocol] = useState(null);

  const runSimulation = () => {
    // Simple simulation logic
    const impact = (simParams.renewables * 0.4) + (simParams.plastics * 0.3) + (simParams.transport * 0.3);
    const co2Reduction = (impact * 0.15).toFixed(1);
    const economicGrowth = (impact * 0.08).toFixed(1);
    
    setSimResult({
      score: Math.min(100, Math.floor(impact)),
      co2: co2Reduction,
      growth: economicGrowth
    });
  };

  const handleActivateProtocol = (siteId) => {
    setActiveProtocols(prev => ({
      ...prev,
      [siteId]: true
    }));
    setSelectedAlertForProtocol(null);
  };
  
  // Live Data State
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fallback data in case server is offline
  const FALLBACK_DATA = {
    visitors: 12450200,
    flights: { active: 12450, trend: "+5.2%", co2: "450Mt" },
    alerts: [
      { id: 1, city: "Venecia, IT", lat: 45.4408, lon: 12.3155, status: "critical", message: "Capacidad de carga excedida (125%)", type: "overtourism" },
      { id: 2, city: "Machu Picchu, PE", lat: -13.1631, lon: -72.5450, status: "warning", message: "Erosión de suelo detectada en sector 4", type: "heritage" },
      { id: 3, city: "Kyoto, JP", lat: 35.0116, lon: 135.7681, status: "stable", message: "Flujo turístico distribuido óptimamente", type: "flow" },
    ],
    eco: { carbonOffset: "1.2Mt", plasticReduction: 78, renewableEnergy: 45 }
  };

  // Map Data Logic
  const mapData = React.useMemo(() => {
    if (!dashboardData) return { markers: [], arcs: [] };
    
    const alerts = dashboardData.alerts || [];
    
    if (mapMode === 'heatmap') {
      // Generate heat points around alerts
      const heatMarkers = [];
      alerts.forEach(a => {
        // Create a cluster of points for "heat"
        const color = a.status === 'critical' ? '#ef4444' : '#f59e0b';
        for(let i=0; i<5; i++) {
          heatMarkers.push({
            lat: (a.lat || 0) + (Math.random() * 2 - 1),
            lon: (a.lon || 0) + (Math.random() * 2 - 1),
            color: color,
            size: 0.5
          });
        }
        // Add the main label
        heatMarkers.push({ lat: a.lat, lon: a.lon, label: a.city, color: color });
      });
      return { markers: heatMarkers, arcs: [] };
    }

    // Satellite Mode
    return {
      markers: [
        { lat: 40.7128, lon: -74.0060, label: "NYC Hub", color: "#60a5fa" },
        { lat: 51.5074, lon: -0.1278, label: "LDN Hub", color: "#60a5fa" },
        { lat: 35.6762, lon: 139.6503, label: "TYO Hub", color: "#60a5fa" },
        { lat: 25.2048, lon: 55.2708, label: "DXB Hub", color: "#60a5fa" },
        ...alerts.map(a => ({
           lat: a.lat || 0, lon: a.lon || 0, label: a.city, color: a.status === 'critical' ? '#f43f5e' : '#fbbf24'
        }))
      ],
      arcs: [
        { startLat: 40.7128, startLon: -74.0060, endLat: 51.5074, endLon: -0.1278, color: "#3b82f6" },
        { startLat: 51.5074, startLon: -0.1278, endLat: 35.6762, endLon: 139.6503, color: "#3b82f6" },
        { startLat: 35.6762, startLon: 139.6503, endLat: 25.2048, endLon: 55.2708, color: "#3b82f6" },
        { startLat: 25.2048, startLon: 55.2708, endLat: 40.7128, endLon: -74.0060, color: "#3b82f6" },
      ]
    };
  }, [dashboardData, mapMode]);

  // Fetch live data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2000); // 2s timeout

        const res = await fetch('/api/tourism/dashboard', { signal: controller.signal });
        clearTimeout(timeoutId);

        if (res.ok) {
          const data = await res.json();
          setDashboardData(data);
          setLoading(false);
        } else {
          throw new Error("API Error");
        }
      } catch (e) {
        console.warn("Using fallback data due to connection error:", e);
        // Only set fallback if we don't have data yet
        setDashboardData(prev => prev || FALLBACK_DATA);
        setLoading(false);
      }
    };

    fetchData(); // Initial fetch
    const interval = setInterval(fetchData, 5000); // Poll every 5s
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="h-screen w-full bg-[#050b14] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-blue-400 font-mono text-sm animate-pulse">CONECTANDO CON SATÉLITES POLARIS...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full bg-[#050b14] text-slate-200 overflow-hidden font-sans selection:bg-blue-500/30">
      
      {/* MOBILE HEADER */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-slate-900/90 backdrop-blur z-50 border-b border-slate-800 flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
           <button onClick={() => setSidebarOpen(true)} className="text-blue-400">
             <Menu size={24} />
           </button>
           <span className="font-bold text-white tracking-widest">POLARIS T-OS</span>
        </div>
        <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-xs font-bold">UN</div>
      </div>

      {/* Sidebar Navigation */}
      <motion.aside 
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1, width: isSidebarOpen ? 280 : 80 }}
        className={`h-full bg-slate-900/80 backdrop-blur-xl border-r border-slate-800 flex-col relative ${isMobile ? (isSidebarOpen ? 'fixed inset-y-0 left-0 flex z-[60] shadow-2xl' : 'hidden') : 'flex z-20'}`}
      >
        {/* Logo Area */}
        <div className="p-6 flex items-center gap-3 border-b border-slate-800/50">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-900/20">
            <Globe className="text-white" size={24} />
          </div>
          {isSidebarOpen && (
            <div className="flex-1 flex justify-between items-center">
              <div>
                <h1 className="font-bold text-lg tracking-tight text-white">Polaris T-OS</h1>
                <p className="text-[10px] text-blue-400 font-mono tracking-widest uppercase">Tourism OS</p>
              </div>
              {isMobile && <button onClick={() => setSidebarOpen(false)}><X size={20} /></button>}
            </div>
          )}
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <SidebarItem 
            icon={Plane} 
            label="Orbital Flow" 
            active={activeView === 'orbital'} 
            onClick={() => setActiveView('orbital')} 
          />
          <SidebarItem 
            icon={Leaf} 
            label="Eco-Balance" 
            active={activeView === 'eco'} 
            onClick={() => setActiveView('eco')} 
          />
          <SidebarItem 
            icon={Landmark} 
            label="Heritage Shield" 
            active={activeView === 'heritage'} 
            onClick={() => setActiveView('heritage')} 
          />
          <div className="pt-6 pb-2">
            <p className="px-4 text-xs font-bold text-slate-600 uppercase tracking-wider">Herramientas</p>
          </div>
          <SidebarItem 
            icon={MessageSquare} 
            label="Asistente IA" 
            active={showChat} 
            onClick={() => setShowChat(!showChat)} 
          />
          
          <div className="my-4 h-px bg-slate-800/50" />
          
          <SidebarItem 
            icon={ArrowLeft} 
            label="Volver al Inicio" 
            active={false} 
            onClick={() => navigate('/')} 
          />
        </nav>

        {/* User Profile / Footer */}
        <div className="p-4 border-t border-slate-800/50">
          <div className="flex items-center gap-3 p-2 rounded-lg bg-slate-800/30 border border-slate-700/30">
            <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-xs font-bold">UN</div>
            {isSidebarOpen && (
              <div className="overflow-hidden">
                <p className="text-sm font-medium text-slate-200 truncate">Admin. ONU Turismo</p>
                <p className="text-xs text-emerald-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"/> Conectado
                </p>
              </div>
            )}
          </div>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <main className="flex-1 relative flex flex-col h-full overflow-hidden pt-16 lg:pt-0">
        
        {/* Top Header */}
        <header className="hidden lg:flex h-16 border-b border-slate-800/50 bg-slate-900/40 backdrop-blur-sm items-center justify-between px-6 z-10">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 transition-colors">
              <Menu size={20} />
            </button>
            <div className="h-6 w-px bg-slate-700/50 mx-2" />
            <div className="flex items-center gap-2 text-slate-400 text-sm">
              <Globe size={14} />
              <span>Global Monitoring</span>
              <span className="text-slate-600">/</span>
              <span className="text-slate-200 font-medium">
                {activeView === 'orbital' && 'Flujos Turísticos en Tiempo Real'}
                {activeView === 'eco' && 'Sostenibilidad y Huella de Carbono'}
                {activeView === 'heritage' && 'Protección Patrimonial'}
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setViewMode(viewMode === 'dashboard' ? 'immersive' : 'dashboard')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full border transition-all ${viewMode === 'immersive' ? 'bg-blue-500 text-white border-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.5)]' : 'bg-slate-800/50 text-slate-300 border-slate-700 hover:bg-slate-700'}`}
            >
              <Globe size={14} />
              <span className="text-xs font-bold uppercase tracking-wider">{viewMode === 'immersive' ? 'Salir del Mapa' : 'Explorar Mapa 3D'}</span>
            </button>

            <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-500/10 border border-blue-500/20 rounded-full">
              <Users size={14} className="text-blue-400" />
              <span className="text-sm font-mono text-blue-300">{dashboardData.visitors.toLocaleString()}</span>
              <span className="text-[10px] text-blue-400/70 uppercase">Pax Globales</span>
            </div>
          </div>
        </header>

        {/* Content Views */}
        <div className="flex-1 relative overflow-hidden bg-gradient-to-b from-[#050b14] to-[#0a1625]">
          
          {/* Background Globe (Always visible but styled differently per view) */}
          <div className="absolute inset-0 z-0 opacity-60 pointer-events-none">
             {/* We use a container for the globe to ensure it fits */}
             <div className="w-full h-full scale-125 translate-y-20">
                <GlobePanel markers={mapData.markers} arcs={mapData.arcs} />
             </div>
          </div>

          {/* Overlay Content */}
          <div className={`relative z-10 h-full ${isMobile ? 'p-4' : 'p-6'} overflow-y-auto transition-opacity duration-500 ${viewMode === 'immersive' ? 'opacity-0 pointer-events-none' : 'opacity-100'} pb-24 lg:pb-6`}>
            
            <AnimatePresence mode="wait">
              {activeView === 'orbital' && (
                <motion.div 
                  key="orbital"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="max-w-7xl mx-auto space-y-6"
                >
                  {/* Stats Row */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <StatCard icon={Plane} label="Vuelos Comerciales" value={dashboardData.flights.active.toLocaleString()} trend={dashboardData.flights.trend} color="text-blue-400" />
                    <StatCard icon={Wind} label="Emisiones CO2 (24h)" value={dashboardData.flights.co2} trend="-1.2%" color="text-emerald-400" />
                    <StatCard icon={Users} label="Movilidad Turística" value="4.2M" trend="+3.1%" color="text-amber-400" />
                  </div>

                  {/* Main Dashboard Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:h-[500px] h-auto">
                    {/* Map Overlay Controls */}
                    <div className="lg:col-span-2 bg-slate-900/40 backdrop-blur-md border border-slate-700/30 rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden group min-h-[400px] lg:min-h-0">
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent pointer-events-none" />
                      
                      <div className="flex justify-between items-start">
                        <div>
                          <h2 className="text-xl font-bold text-white mb-1">Orbital Flow Monitor</h2>
                          <p className="text-slate-400 text-sm">Visualización de vectores de desplazamiento global.</p>
                        </div>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => setMapMode('satellite')}
                            className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${mapMode === 'satellite' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' : 'bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700'}`}
                          >
                            Vista Satelital
                          </button>
                          <button 
                            onClick={() => setMapMode('heatmap')}
                            className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${mapMode === 'heatmap' ? 'bg-amber-600 text-white shadow-lg shadow-amber-900/50' : 'bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700'}`}
                          >
                            Mapa de Calor
                          </button>
                        </div>
                      </div>

                      {/* Mock Map UI Elements */}
                      <div className="mt-auto flex gap-4">
                        <div className="bg-black/40 backdrop-blur-sm p-3 rounded-lg border border-white/10">
                          <p className="text-[10px] text-slate-400 uppercase mb-1">Región Activa</p>
                          <p className="text-sm font-bold text-white">Europa Occidental</p>
                          <div className="w-full bg-slate-700 h-1 mt-2 rounded-full overflow-hidden">
                            <div className="bg-emerald-400 h-full w-[75%]" />
                          </div>
                        </div>
                        <div className="bg-black/40 backdrop-blur-sm p-3 rounded-lg border border-white/10">
                          <p className="text-[10px] text-slate-400 uppercase mb-1">Alertas de Clima</p>
                          <p className="text-sm font-bold text-amber-400">3 Tormentas Activas</p>
                        </div>
                      </div>
                    </div>

                    {/* Alerts Panel */}
                    <div className="bg-slate-900/60 backdrop-blur-md border border-slate-700/30 rounded-2xl p-6 flex flex-col">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-bold text-slate-200 flex items-center gap-2">
                          <AlertTriangle size={18} className="text-amber-400" />
                          Alertas de Destino
                        </h3>
                        <span className="text-xs bg-slate-800 px-2 py-1 rounded text-slate-400">En tiempo real</span>
                      </div>
                      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                        {dashboardData.alerts.map(alert => (
                          <AlertRow key={alert.id} alert={alert} />
                        ))}
                      </div>
                      <button 
                        onClick={() => setActiveView('heritage')}
                        className="w-full mt-4 py-2 text-sm font-medium text-blue-400 border border-blue-500/30 rounded-lg hover:bg-blue-500/10 transition-colors"
                      >
                        Ver Reporte Completo
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeView === 'eco' && (
                <motion.div
                  key="eco"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.05 }}
                  className="max-w-5xl mx-auto"
                >
                  <div className="bg-slate-900/80 backdrop-blur-xl border border-emerald-500/30 rounded-3xl p-8 shadow-2xl shadow-emerald-900/20">
                    <div className="flex items-center gap-4 mb-8">
                      <div className="p-4 bg-emerald-500/20 rounded-2xl text-emerald-400">
                        <Leaf size={32} />
                      </div>
                      <div>
                        <h2 className="text-3xl font-bold text-white">Eco-Balance Global</h2>
                        <p className="text-emerald-200/70">Sistema de compensación de huella de carbono turística.</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-6">
                        <div className="p-6 bg-black/20 rounded-2xl border border-emerald-500/20">
                          <h3 className="text-lg font-semibold text-emerald-100 mb-4">Simulador de Impacto 2030</h3>
                          <div className="space-y-6">
                            <div>
                              <div className="flex justify-between text-sm mb-2">
                                <span className="text-slate-300">Inversión en Renovables</span>
                                <span className="text-emerald-400 font-bold">{simParams.renewables}%</span>
                              </div>
                              <input 
                                type="range" 
                                min="0" 
                                max="100" 
                                value={simParams.renewables} 
                                onChange={(e) => setSimParams({...simParams, renewables: parseInt(e.target.value)})}
                                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                              />
                            </div>
                            <div>
                              <div className="flex justify-between text-sm mb-2">
                                <span className="text-slate-300">Reducción de Plásticos</span>
                                <span className="text-emerald-400 font-bold">{simParams.plastics}%</span>
                              </div>
                              <input 
                                type="range" 
                                min="0" 
                                max="100" 
                                value={simParams.plastics} 
                                onChange={(e) => setSimParams({...simParams, plastics: parseInt(e.target.value)})}
                                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                              />
                            </div>
                            <div>
                              <div className="flex justify-between text-sm mb-2">
                                <span className="text-slate-300">Transporte Eléctrico</span>
                                <span className="text-emerald-400 font-bold">{simParams.transport}%</span>
                              </div>
                              <input 
                                type="range" 
                                min="0" 
                                max="100" 
                                value={simParams.transport} 
                                onChange={(e) => setSimParams({...simParams, transport: parseInt(e.target.value)})}
                                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                              />
                            </div>
                            <button 
                              onClick={runSimulation}
                              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-900/50 transition-all"
                            >
                              Ejecutar Simulación
                            </button>
                          </div>
                        </div>
                      </div>
                      
                      <div className="space-y-6">
                        {simResult ? (
                          <motion.div 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-6 bg-emerald-900/20 rounded-2xl border border-emerald-500/30 h-full flex flex-col justify-center"
                          >
                            <h4 className="text-emerald-300 font-bold mb-6 text-center uppercase tracking-widest">Resultados Proyectados</h4>
                            <div className="grid grid-cols-2 gap-4 mb-6">
                              <div className="text-center p-4 bg-black/20 rounded-xl">
                                <p className="text-3xl font-bold text-white">-{simResult.co2}%</p>
                                <p className="text-xs text-slate-400 mt-1">Emisiones CO2</p>
                              </div>
                              <div className="text-center p-4 bg-black/20 rounded-xl">
                                <p className="text-3xl font-bold text-emerald-400">+{simResult.growth}%</p>
                                <p className="text-xs text-slate-400 mt-1">Crecimiento Económico</p>
                              </div>
                            </div>
                            <div className="text-center">
                              <p className="text-sm text-slate-300 mb-2">Índice de Sostenibilidad Global</p>
                              <div className="w-full h-4 bg-slate-800 rounded-full overflow-hidden relative">
                                <motion.div 
                                  initial={{ width: 0 }} 
                                  animate={{ width: `${simResult.score}%` }} 
                                  className={`h-full ${simResult.score > 80 ? 'bg-emerald-400' : simResult.score > 50 ? 'bg-amber-400' : 'bg-rose-400'}`} 
                                />
                              </div>
                              <p className="mt-2 font-mono text-emerald-300">{simResult.score}/100</p>
                            </div>
                          </motion.div>
                        ) : (
                          <div className="flex items-center justify-center p-6 bg-emerald-900/10 rounded-2xl border border-emerald-500/10 h-full relative overflow-hidden group">
                            <div className="absolute inset-0 bg-emerald-500/5 group-hover:bg-emerald-500/10 transition-colors" />
                            <div className="text-center relative z-10">
                              <p className="text-sm text-emerald-300 uppercase tracking-widest mb-2">Créditos de Carbono Generados</p>
                              <p className="text-5xl font-bold text-white mb-2">{dashboardData.eco.carbonOffset}</p>
                              <p className="text-xs text-slate-400 mb-4">Toneladas compensadas este mes</p>
                              <button className="px-6 py-2 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-full shadow-lg shadow-emerald-900/50 transition-all transform hover:scale-105 active:scale-95">
                                Invertir en Bonos Verdes
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeView === 'heritage' && (
                <motion.div
                  key="heritage"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.05 }}
                  className="max-w-6xl mx-auto"
                >
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 space-y-6">
                      <div className="bg-slate-900/80 backdrop-blur-xl border border-amber-500/30 rounded-3xl p-8 shadow-2xl shadow-amber-900/10">
                        <div className="flex items-center gap-4 mb-6">
                          <div className="p-3 bg-amber-500/20 rounded-xl text-amber-400">
                            <Landmark size={28} />
                          </div>
                          <div>
                            <h2 className="text-2xl font-bold text-white">Escudo Patrimonial</h2>
                            <p className="text-amber-200/70">Monitoreo de sitios UNESCO en riesgo.</p>
                          </div>
                        </div>
                        
                        <div className="space-y-4">
                          {dashboardData.alerts.filter(a => a.type === 'heritage' || a.type === 'overtourism').map((site, i) => (
                            <div key={i} className="flex items-center justify-between p-4 bg-black/20 rounded-xl border border-amber-500/10 hover:border-amber-500/30 transition-colors">
                              <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-lg bg-slate-800 flex items-center justify-center overflow-hidden relative">
                                   {/* Placeholder image effect */}
                                   <div className="absolute inset-0 bg-gradient-to-br from-amber-500/20 to-transparent" />
                                   <Landmark size={20} className="text-slate-400" />
                                </div>
                                <div>
                                  <h4 className="font-bold text-slate-200">{site.city}</h4>
                                  <p className="text-xs text-amber-400/80">{site.message}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-3">
                                <div className="text-right">
                                  <p className="text-xs text-slate-500 uppercase">Nivel de Riesgo</p>
                                  <p className={`font-bold ${activeProtocols[site.id] ? 'text-emerald-400' : site.status === 'critical' ? 'text-rose-400' : 'text-amber-400'}`}>
                                    {activeProtocols[site.id] ? 'ESTABILIZANDO' : site.status === 'critical' ? 'CRÍTICO' : 'MODERADO'}
                                  </p>
                                </div>
                                <button 
                                  onClick={() => setSelectedAlertForProtocol(site)}
                                  disabled={activeProtocols[site.id]}
                                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors border ${
                                    activeProtocols[site.id] 
                                      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30 cursor-default' 
                                      : 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border-amber-500/20'
                                  }`}
                                >
                                  {activeProtocols[site.id] ? 'Protocolo Activo' : 'Activar Protocolo'}
                                </button>
                              </div>
                            </div>
                          ))}
                          {dashboardData.alerts.filter(a => a.type === 'heritage').length === 0 && (
                             <div className="p-8 text-center text-slate-500 italic">
                                No hay alertas patrimoniales activas en este momento.
                             </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6">
                       <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-6">
                          <h3 className="font-bold text-white mb-4">Recursos Asignados</h3>
                          <div className="space-y-4">
                             <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700">
                                <div className="flex justify-between mb-2">
                                   <span className="text-sm text-slate-400">Fondos de Emergencia</span>
                                   <span className="text-sm font-mono text-emerald-400">$12.5M</span>
                                </div>
                                <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
                                   <div className="bg-emerald-500 h-full w-[65%]" />
                                </div>
                             </div>
                             <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700">
                                <div className="flex justify-between mb-2">
                                   <span className="text-sm text-slate-400">Personal en Campo</span>
                                   <span className="text-sm font-mono text-blue-400">142</span>
                                </div>
                                <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
                                   <div className="bg-blue-500 h-full w-[82%]" />
                                </div>
                             </div>
                          </div>
                       </div>

                       {/* Competitiveness Report - Addressing the user's topic */}
                       <div className="bg-gradient-to-br from-indigo-900/80 to-slate-900/80 backdrop-blur-xl border border-indigo-500/30 rounded-3xl p-6">
                          <h3 className="font-bold text-white mb-2 flex items-center gap-2">
                            <BarChart3 size={18} className="text-indigo-400"/>
                            Competitividad Global
                          </h3>
                          <p className="text-xs text-indigo-200/70 mb-4">
                            Impacto de la innovación tecnológica y sostenibilidad en el ranking mundial.
                          </p>
                          
                          <div className="space-y-3">
                             <div className="flex items-center justify-between p-3 bg-black/20 rounded-lg border border-indigo-500/10">
                                <span className="text-sm text-slate-300">Índice de Innovación</span>
                                <span className="font-bold text-indigo-400">Top 5%</span>
                             </div>
                             <div className="flex items-center justify-between p-3 bg-black/20 rounded-lg border border-indigo-500/10">
                                <span className="text-sm text-slate-300">Cooperación Int.</span>
                                <span className="font-bold text-emerald-400">Alta</span>
                             </div>
                             
                             {Object.keys(activeProtocols).length > 0 && (
                               <div className="mt-2 p-2 bg-emerald-500/10 border border-emerald-500/20 rounded text-xs text-emerald-300 text-center animate-pulse">
                                  Protocolos activos mejorando resiliencia del destino.
                               </div>
                             )}
                          </div>
                       </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeView === 'chat' && (
                <motion.div
                  key="chat"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.05 }}
                  className="h-full flex flex-col"
                >
                  <div className="flex-1 bg-slate-900/95 backdrop-blur-xl border border-slate-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
                    <div className="flex items-center justify-between p-4 border-b border-slate-800">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400">
                          <MessageSquare size={20} />
                        </div>
                        <div>
                          <h3 className="font-bold text-white">Asistente Polaris</h3>
                          <p className="text-xs text-slate-400">IA Especializada en Turismo</p>
                        </div>
                      </div>
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <ChatWidget 
                        compact={true} 
                        context="onu_turismo" 
                        initialSystem="Eres un asistente experto en turismo global, sostenibilidad y gestión de destinos. Responde con datos precisos y un tono profesional."
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Immersive Map Controls (Only visible in immersive mode) */}
          <AnimatePresence>
            {viewMode === 'immersive' && (
              <motion.div 
                initial={{ y: 100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 100, opacity: 0 }}
                className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-4"
              >
                <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-700/50 px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-4">
                  <button 
                    onClick={() => setMapMode('satellite')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${mapMode === 'satellite' ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
                  >
                    <Plane size={18} />
                    <span className="font-medium">Rutas Aéreas</span>
                  </button>
                  <div className="w-px h-6 bg-slate-700" />
                  <button 
                    onClick={() => setMapMode('heatmap')}
                    className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${mapMode === 'heatmap' ? 'bg-amber-600 text-white shadow-lg shadow-amber-900/50' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
                  >
                    <Activity size={18} />
                    <span className="font-medium">Zonas de Calor</span>
                  </button>
                </div>
                <p className="text-slate-400 text-xs font-mono bg-black/40 px-3 py-1 rounded-full backdrop-blur-sm">
                  Usa el mouse para rotar y explorar el globo
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Protocol Modal */}
          <AnimatePresence>
            {selectedAlertForProtocol && (
              <ProtocolModal 
                alert={selectedAlertForProtocol} 
                onClose={() => setSelectedAlertForProtocol(null)} 
                onConfirm={() => handleActivateProtocol(selectedAlertForProtocol.id)} 
              />
            )}
          </AnimatePresence>

          {/* Chat Widget Overlay (Desktop Only) */}
          <AnimatePresence>
            {(!isMobile && showChat) && (
              <motion.div
                initial={{ x: 400, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 400, opacity: 0 }}
                className="absolute top-0 right-0 h-full w-96 bg-slate-900/95 backdrop-blur-xl border-l border-slate-700 shadow-2xl z-50 p-4 flex flex-col"
              >
                <div className="flex items-center justify-between mb-4 pb-4 border-b border-slate-800">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400">
                      <MessageSquare size={20} />
                    </div>
                    <div>
                      <h3 className="font-bold text-white">Asistente Polaris</h3>
                      <p className="text-xs text-slate-400">IA Especializada en Turismo</p>
                    </div>
                  </div>
                  <button onClick={() => setShowChat(false)} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 transition-colors">
                    <X size={20} />
                  </button>
                </div>
                <div className="flex-1 overflow-hidden">
                  <ChatWidget 
                    compact={true} 
                    context="onu_turismo" 
                    initialSystem="Eres un asistente experto en turismo global, sostenibilidad y gestión de destinos. Responde con datos precisos y un tono profesional."
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </main>

      {/* MOBILE BOTTOM NAV */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-slate-900 border-t border-slate-800 flex justify-around items-center z-50 pb-safe">
        <button onClick={() => { setActiveView('orbital'); setActiveMobileTab('orbital'); }} className={`flex flex-col items-center gap-1 ${activeView === 'orbital' ? 'text-blue-400' : 'text-slate-500'}`}>
          <Globe size={20} />
          <span className="text-[10px]">Orbital</span>
        </button>
        <button onClick={() => { setActiveView('eco'); setActiveMobileTab('eco'); }} className={`flex flex-col items-center gap-1 ${activeView === 'eco' ? 'text-blue-400' : 'text-slate-500'}`}>
          <Leaf size={20} />
          <span className="text-[10px]">Eco</span>
        </button>
        <button onClick={() => { setActiveView('heritage'); setActiveMobileTab('heritage'); }} className={`flex flex-col items-center gap-1 ${activeView === 'heritage' ? 'text-blue-400' : 'text-slate-500'}`}>
          <Landmark size={20} />
          <span className="text-[10px]">Heritage</span>
        </button>
        <button onClick={() => { setActiveView('chat'); setActiveMobileTab('chat'); }} className={`flex flex-col items-center gap-1 ${activeView === 'chat' ? 'text-blue-400' : 'text-slate-500'}`}>
          <MessageSquare size={20} />
          <span className="text-[10px]">Chat</span>
        </button>
      </div>
    </div>
  );
};

export default PolarisTOSApp;

