import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, Scale, FileText, MessageSquare, ChevronDown, Map as MapIcon, Network } from 'lucide-react';
import MarkdownRenderer from '../../components/MarkdownRenderer';

// --- THEME CONFIGURATION: MARBLE & GLASS (DARK MODE) ---
const THEME = {
  bg: "bg-[#020617]", // Deepest Navy/Black
  panel: "bg-[#0f172a]/80", // Slate 900 glass
  panelBorder: "border-[#94a3b8]/20", // Subtle silver border
  accent: "text-[#fbbf24]", // Amber 400 (Gold)
  accentBorder: "border-[#fbbf24]/50",
  textSerif: "font-serif", // For headings (Legal feel)
  textMono: "font-mono", // For data
  text: "text-slate-300",
  textHead: "text-slate-100",
};

// --- MOCK DATA: JURISPRUDENCE NETWORK (ACCIONES INTERNACIONALES) ---
const PRECEDENTS = [
  { id: 'RES-OEA-2021', name: 'Resolución OEA', relevance: 100, type: 'Condena', desc: 'La OEA declara ilegítimas las elecciones de 2021 por falta de condiciones democráticas.' },
  { id: 'SANC-OFAC', name: 'Sanciones OFAC (USA)', relevance: 95, type: 'Sanción', desc: 'Congelamiento de activos a Rosario Murillo y altos mandos militares por violación de DD.HH.' },
  { id: 'UE-2022', name: 'Sanciones Unión Europea', relevance: 90, type: 'Sanción', desc: 'Medidas restrictivas contra 21 funcionarios y 3 entidades responsables de represión.' },
  { id: 'GHREN-ONU', name: 'Informe GHREN', relevance: 98, type: 'Evidencia', desc: 'Grupo de Expertos de la ONU confirma crímenes de lesa humanidad sistemáticos.' },
];

// --- MOCK DATA: EVIDENCE MAP (UBICACIONES REALES) ---
const EVIDENCE_POINTS = [
  { id: 'EV-01', loc: 'El Chipote (Managua)', type: 'Torture', date: '2018-2025', desc: 'Centro de Auxilio Judicial "Evaristo Vásquez". Denuncias confirmadas de tortura blanca, aislamiento sensorial y tratos crueles a presos políticos.', lat: 12.1328, lng: -86.2504 },
  { id: 'EV-02', loc: 'Curia Episcopal (Matagalpa)', type: 'Persecution', date: 'Aug-2022', desc: 'Sitio policial de 15 días y posterior secuestro nocturno de Monseñor Rolando Álvarez. Criminalización de la fe católica.', lat: 12.9256, lng: -85.9196 },
  { id: 'EV-03', loc: 'Monimbó (Masaya)', type: 'Repression', date: 'Jul-2018', desc: 'Ejecución de la "Operación Limpieza". Uso de armas de guerra contra civiles y barricadas. Símbolo de la resistencia cívica.', lat: 11.9735, lng: -86.0941 },
  { id: 'EV-04', loc: 'Frontera Peñas Blancas', type: 'Exile', date: '2018-2025', desc: 'Punto crítico del éxodo masivo. Más de 600,000 nicaragüenses han huido, principalmente hacia Costa Rica, por persecución política.', lat: 11.2166, lng: -85.6167 },
];

// --- COMPONENTS ---

const WelcomeModal = ({ onStart }) => (
  <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#020617]/90 backdrop-blur-sm animate-in fade-in duration-500">
    <div className="max-w-2xl w-full bg-[#0f172a] border border-slate-800 shadow-2xl p-12 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-amber-500 to-transparent"></div>
      
      <div className="text-center mb-8">
        <div className="w-20 h-20 mx-auto bg-slate-900 rounded-full flex items-center justify-center border border-amber-500/30 mb-6 shadow-[0_0_30px_rgba(251,191,36,0.1)]">
          <span className="text-4xl">⚖️</span>
        </div>
        <h1 className={`text-3xl text-white ${THEME.textSerif} mb-2 tracking-wide`}>SISTEMA THEMIS</h1>
        <p className={`text-amber-500 text-xs tracking-[0.3em] uppercase ${THEME.textMono}`}>Corte Internacional de Justicia • La Haya</p>
      </div>

      <div className="space-y-6 text-center mb-10">
        <p className="text-slate-300 font-light text-lg leading-relaxed">
          Bienvenido al entorno de análisis de crisis internacional. 
          <br/>
          Está a punto de acceder al expediente <strong className="text-white">2024-HR-NIC: Situación de Derechos Humanos en Nicaragua</strong>.
        </p>
        <div className="grid grid-cols-3 gap-4 text-xs text-slate-500 font-mono border-t border-b border-slate-800 py-4">
          <div>
            <div className="text-amber-600 mb-1">MÓDULO</div>
            <div>CRÍMENES LESA HUMANIDAD</div>
          </div>
          <div>
            <div className="text-amber-600 mb-1">ESTADO</div>
            <div>INVESTIGACIÓN ACTIVA</div>
          </div>
          <div>
            <div className="text-amber-600 mb-1">ACCESO</div>
            <div>COMISIÓN GHREN</div>
          </div>
        </div>
      </div>

      <div className="flex justify-center">
        <button 
          onClick={onStart}
          className="group relative px-8 py-3 bg-amber-600 hover:bg-amber-500 text-white text-sm font-bold tracking-widest uppercase transition-all overflow-hidden"
        >
          <span className="relative z-10">Acceder al Expediente</span>
          <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
        </button>
      </div>
      
      <div className="absolute bottom-4 left-0 w-full text-center">
        <span className="text-[9px] text-slate-600 font-mono">SECURE CONNECTION ESTABLISHED • V.2.0.5</span>
      </div>
    </div>
  </div>
);

const JurisprudenceNode = ({ data, isCenter, onClick }) => {
  return (
    <div onClick={onClick} className={`relative flex flex-col items-center group transition-all duration-500 cursor-pointer ${isCenter ? 'scale-110' : 'hover:scale-105 opacity-80 hover:opacity-100'}`}>
      <div className={`w-16 h-16 rounded-full flex items-center justify-center border-2 shadow-[0_0_30px_rgba(251,191,36,0.1)] backdrop-blur-md z-10
        ${isCenter ? 'bg-amber-900/20 border-amber-500 text-amber-400' : 'bg-slate-800/50 border-slate-600 text-slate-400'}`}>
        <span className="text-2xl">{isCenter ? '⚖️' : '📜'}</span>
      </div>
      {/* Connecting Line (Visual only) */}
      {!isCenter && (
        <div className="absolute top-8 right-1/2 w-24 h-[1px] bg-gradient-to-l from-amber-500/50 to-transparent -z-0 origin-right transform -rotate-45 hidden md:block"></div>
      )}
      <div className="mt-3 text-center">
        <div className={`text-[10px] uppercase tracking-widest ${THEME.textMono} ${isCenter ? 'text-amber-500' : 'text-slate-500'}`}>{data.id}</div>
        <div className={`text-xs font-serif max-w-[120px] leading-tight ${THEME.textHead}`}>{data.name}</div>
      </div>
    </div>
  );
};

const EvidenceMarker = ({ point, onClick, isSelected }) => {
  return (
    <button 
      onClick={onClick}
      className={`group flex items-center gap-3 w-full p-3 rounded border transition-all text-left active:scale-95
      ${isSelected ? 'bg-amber-900/10 border-amber-500/50' : 'bg-slate-800/30 border-slate-700 hover:border-slate-500'}`}
    >
      <div className={`w-2 h-2 rounded-full ${point.type === 'Mining' ? 'bg-red-500' : 'bg-orange-400'} shadow-[0_0_10px_currentColor]`}></div>
      <div>
        <div className={`text-xs font-bold ${THEME.textHead}`}>{point.loc}</div>
        <div className={`text-[10px] ${THEME.textMono} text-slate-500`}>{point.date}</div>
      </div>
    </button>
  );
};

// --- MAIN APP ---

export default function CIJApp({ commission }) {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [selectedEvidence, setSelectedEvidence] = useState(EVIDENCE_POINTS[0]);
  const [activeTab, setActiveTab] = useState('THEMIS');
  const [centerNode, setCenterNode] = useState(PRECEDENTS[0]);
  const [mobileTab, setMobileTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const messagesEndRef = useRef(null);
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  
  // Initialize Leaflet Map when activeTab is 'MAPA'
  useEffect(() => {
    if (activeTab === 'MAPA' && !mapInstanceRef.current && mapContainerRef.current) {
      // Load Leaflet CSS
      if (!document.getElementById('leaflet-css')) {
        const link = document.createElement('link');
        link.id = 'leaflet-css';
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);
      }

      // Load Leaflet JS
      const initMap = () => {
        if (window.L && mapContainerRef.current) {
          const L = window.L;
          
          // Initialize Map centered on Nicaragua
          const map = L.map(mapContainerRef.current, {
            center: [12.8654, -85.2072],
            zoom: 7,
            zoomControl: false,
            attributionControl: false
          });

          // Add Dark Tile Layer (CartoDB Dark Matter)
          L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
            subdomains: 'abcd',
            maxZoom: 19
          }).addTo(map);

          // Add Markers
          EVIDENCE_POINTS.forEach(pt => {
            const color = pt.type === 'Torture' ? '#dc2626' : '#f59e0b';
            const marker = L.circleMarker([pt.lat, pt.lng], {
              radius: 8,
              fillColor: color,
              color: '#fff',
              weight: 1,
              opacity: 1,
              fillOpacity: 0.8
            }).addTo(map);

            marker.on('click', () => {
              setSelectedEvidence(pt);
              // Smart FlyTo: Offset center to avoid covering point with Detail Card
              // If panel is on right (desktop), shift center to the right (so point moves left)
              // If panel is on bottom (mobile), shift center down (so point moves up)
              const isDesktop = window.innerWidth >= 768;
              const targetLat = pt.lat - (isDesktop ? 0 : 0.05); 
              const targetLng = pt.lng + (isDesktop ? 0.05 : 0);
              
              map.flyTo([targetLat, targetLng], 10, { duration: 1.5 });
            });
            
            // Add tooltip with offset to prevent covering the marker
            marker.bindTooltip(pt.loc, {
              permanent: false, // Only show on hover to prevent clutter
              direction: 'top', // Force top to be consistent
              offset: [0, -15], // Move up 15px to clear the marker
              className: 'bg-slate-900 text-white border border-slate-700 px-2 py-1 rounded text-xs font-mono shadow-xl z-50'
            });
          });

          mapInstanceRef.current = map;
          setMapLoaded(true);
        }
      };

      if (!window.L) {
        const script = document.createElement('script');
        script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
        script.onload = initMap;
        document.body.appendChild(script);
      } else {
        initMap();
      }
    }

    return () => {
      if (activeTab !== 'MAPA' && mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [activeTab]);

  // Chat State
  const [messages, setMessages] = useState([
    { role: 'assistant', content: `**🏛️ SISTEMA THEMIS EN LÍNEA.**\n\nBienvenido. He cargado los informes del GHREN (ONU) y la CIDH sobre la situación en Nicaragua.\n\nSe investigan crímenes de lesa humanidad, persecución política y religiosa bajo el régimen Ortega-Murillo.\n\n¿Desea analizar las sanciones internacionales (RENACER) o la evidencia de tortura en El Chipote?` }
  ]);
  const inputRef = useRef(null);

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
          commission: 'cij',
          dominio: `Derecho Internacional Público - Corte Internacional de Justicia - Caso Nicaragua v. USA`
        })
      });
      
      const text = await response.text();
      let data = null;
      try { data = JSON.parse(text); } catch(e) { /* ignore */ }
      const reply = data?.output || data?.respuesta || text || "Error de conexión con THEMIS.";
      
      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: "⚠️ **ERROR JUDICIAL.** Sistema desconectado." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`h-screen ${THEME.bg} flex flex-col overflow-hidden selection:bg-amber-900/50 selection:text-amber-100`}>
      
      {showWelcome && <WelcomeModal onStart={() => setShowWelcome(false)} />}

      {/* HEADER: SOLEMN & ELEGANT */}
      <header className="h-16 border-b border-slate-800 flex justify-between items-center px-4 lg:px-6 bg-[#020617] z-50 relative shadow-lg">
        <div className="absolute inset-x-0 bottom-0 h-[1px] bg-gradient-to-r from-transparent via-amber-600/40 to-transparent"></div>
        
        <div className="flex items-center gap-4">
          <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden text-slate-400">
            <Menu size={24} />
          </button>
          <Link to="/" className="text-slate-500 hover:text-amber-500 transition-colors text-[10px] font-mono tracking-widest uppercase flex items-center gap-1">
            <span className="hidden sm:inline">&lt; EXPEDIENTE</span>
            <span className="sm:hidden">&lt;</span>
          </Link>
          <div className="h-8 w-[1px] bg-slate-800 hidden sm:block"></div>
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚖️</span>
            <div>
              <h1 className={`text-slate-100 text-lg leading-none ${THEME.textSerif} tracking-wide`}>THEMIS</h1>
              <p className="text-[9px] text-amber-600/80 font-mono tracking-[0.2em] uppercase mt-1 hidden sm:block">CORTE INTERNACIONAL DE JUSTICIA</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right hidden md:block">
            <div className={`text-[10px] text-slate-500 uppercase tracking-widest ${THEME.textMono}`}>CASO NO.</div>
            <div className={`text-sm text-slate-300 ${THEME.textSerif}`}>2024-HR-NIC</div>
          </div>
          <div className="w-10 h-10 rounded-full border border-slate-700 flex items-center justify-center bg-slate-900">
            <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></div>
          </div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden relative">
        {/* BACKGROUND GRID */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
             style={{ backgroundImage: 'linear-gradient(#fbbf24 1px, transparent 1px), linear-gradient(90deg, #fbbf24 1px, transparent 1px)', backgroundSize: '60px 60px' }}>
        </div>

        {/* MOBILE SIDEBAR OVERLAY */}
        {isSidebarOpen && (
            <div className="fixed inset-0 bg-black/80 z-50 lg:hidden backdrop-blur-sm" onClick={() => setIsSidebarOpen(false)} />
        )}

        {/* LEFT PANEL: CASE DOSSIER & EVIDENCE */}
        <aside className={`
            fixed inset-y-0 left-0 z-50 w-72 bg-[#020617]/95 border-r border-slate-800 flex flex-col transition-transform duration-300 lg:relative lg:translate-x-0 lg:w-[380px] backdrop-blur-sm
            ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
            ${mobileTab === 'evidence' ? 'translate-x-0 w-full' : ''}
            ${mobileTab !== 'evidence' ? 'hidden lg:flex' : 'flex'}
        `}>
          <div className="p-4 lg:p-6 border-b border-slate-800 flex justify-between items-center">
            <div>
                <h2 className={`text-xs text-amber-600 uppercase tracking-[0.2em] mb-1 ${THEME.textMono}`}>Expediente del Caso</h2>
                <h3 className={`text-lg lg:text-xl text-white ${THEME.textSerif} italic`}>Crisis Nicaragua</h3>
            </div>
            <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-slate-400"><X size={20}/></button>
          </div>
          
          <div className="p-4 lg:p-6 border-b border-slate-800 lg:hidden">
             <p className="text-xs text-slate-400 leading-relaxed font-light">
              Investigación sobre crímenes de lesa humanidad.
            </p>
          </div>
          
          <div className="hidden lg:block p-6 border-b border-slate-800">
            <p className="text-xs text-slate-400 leading-relaxed font-light">
              Investigación sobre crímenes de lesa humanidad y desmantelamiento del Estado de Derecho.
              <br/><br/>
              <span className="text-slate-500">ACUSACIÓN:</span> Tortura sistemática, desaparición forzada, apatridia y persecución religiosa.
            </p>
          </div>

          <div className="flex-1 p-4 lg:p-6 overflow-y-auto custom-scrollbar pb-20 lg:pb-6">
            <details className="group" open>
                <summary className="flex justify-between items-center cursor-pointer list-none mb-4">
                    <h2 className={`text-xs text-slate-500 uppercase tracking-[0.2em] ${THEME.textMono}`}>Puntos de Evidencia</h2>
                    <ChevronDown size={14} className="text-slate-500 transition-transform duration-200 group-open:rotate-180" />
                </summary>
                <div className="space-y-2">
                {EVIDENCE_POINTS.map(pt => (
                    <EvidenceMarker 
                    key={pt.id} 
                    point={pt} 
                    isSelected={selectedEvidence.id === pt.id}
                    onClick={() => { setSelectedEvidence(pt); setIsSidebarOpen(false); setMobileTab('dashboard'); }}
                    />
                ))}
                </div>
            </details>

            <div className="mt-8 p-4 border border-amber-900/30 bg-amber-900/5 rounded relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-amber-600"></div>
              <h4 className={`text-amber-500 text-xs font-bold mb-2 ${THEME.textMono}`}>PRECEDENTE CLAVE</h4>
              <p className="text-xs text-slate-300 italic font-serif">
                "El minado de puertos no puede justificarse por ningún derecho de legítima defensa colectiva."
              </p>
              <div className="mt-2 text-[10px] text-slate-500 text-right">— Sentencia, Párr. 211</div>
            </div>
          </div>
        </aside>

        {/* CENTER PANEL: VISUALIZATION & NETWORK */}
        <section className={`
            flex-1 flex flex-col relative
            ${mobileTab === 'dashboard' ? 'flex' : 'hidden lg:flex'}
        `}>
          {/* TABS */}
          <div className="flex justify-center pt-6 pb-2 z-20">
            <div className="flex bg-slate-900/80 p-1 rounded-full border border-slate-700 backdrop-blur">
              {['THEMIS', 'RED', 'MAPA'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 lg:px-6 py-1.5 rounded-full text-[10px] font-bold tracking-widest transition-all ${
                    activeTab === tab 
                    ? 'bg-amber-600 text-white shadow-lg' 
                    : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 flex items-center justify-center p-4 lg:p-8 relative overflow-hidden pb-20 lg:pb-8">
            {activeTab === 'RED' && (
              <div className="w-full h-full flex items-center justify-center relative animate-in fade-in duration-700">
                {/* Central Node */}
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20">
                  <JurisprudenceNode 
                    data={centerNode} 
                    isCenter={true} 
                    onClick={() => {
                      setInput(`Analizar impacto estratégico de: ${centerNode.name} (${centerNode.desc})`);
                      inputRef.current?.focus();
                    }}
                  />
                </div>
                
                {/* Satellite Nodes (Dynamic positioning) */}
                {PRECEDENTS.filter(p => p.id !== centerNode.id).map((node, idx) => {
                  const positions = [
                    "absolute top-1/4 left-1/4",
                    "absolute bottom-1/3 right-1/4",
                    "absolute top-1/3 right-1/3"
                  ];
                  return (
                    <div key={node.id} className={positions[idx % positions.length]}>
                      <JurisprudenceNode data={node} onClick={() => setCenterNode(node)} />
                    </div>
                  );
                })}

                {/* Strategic Impact Overlay for Center Node */}
                <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 bg-[#0f172a]/90 border border-amber-500/30 p-4 rounded backdrop-blur-md w-80 lg:w-96 text-center z-30 animate-in slide-in-from-bottom-2">
                  <h4 className="text-amber-500 text-xs font-bold mb-2 uppercase tracking-widest">IMPACTO ESTRATÉGICO</h4>
                  <div className="flex justify-between text-[10px] text-slate-400 font-mono mb-3 border-b border-slate-700 pb-2">
                    <span>EFECTIVIDAD: <span className="text-white">ALTA</span></span>
                    <span>ESTADO: <span className="text-red-400 animate-pulse">ACTIVO</span></span>
                  </div>
                  <p className="text-xs text-slate-300 mb-3">{centerNode.desc}</p>
                  <button 
                    onClick={() => {
                      setInput(`Simular consecuencias de: ${centerNode.name}`);
                      inputRef.current?.focus();
                    }}
                    className="w-full bg-amber-900/30 hover:bg-amber-900/50 text-amber-500 text-[10px] py-1.5 rounded border border-amber-500/20 transition-colors uppercase"
                  >
                    Simular Repercusiones
                  </button>
                </div>

                {/* Connecting Lines SVG */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-30">
                  <line x1="50%" y1="50%" x2="25%" y2="25%" stroke="#fbbf24" strokeWidth="1" strokeDasharray="5,5" />
                  <line x1="50%" y1="50%" x2="75%" y2="66%" stroke="#fbbf24" strokeWidth="1" strokeDasharray="5,5" />
                  <line x1="50%" y1="50%" x2="66%" y2="33%" stroke="#fbbf24" strokeWidth="1" />
                </svg>
              </div>
            )}

            {activeTab === 'MAPA' && (
              <div className="w-full h-full min-h-[400px] lg:min-h-[600px] bg-[#0f172a] rounded border border-slate-700 relative overflow-hidden group shadow-2xl">
                
                {/* Leaflet Map Container */}
                <div ref={mapContainerRef} className="absolute inset-0 z-0 bg-[#0f172a]" />

                {/* Atmosphere Overlays */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#020617] via-transparent to-[#020617]/20 z-10 pointer-events-none"></div>
                <div className="absolute inset-0 bg-[linear-gradient(rgba(16,185,129,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(16,185,129,0.03)_1px,transparent_1px)] bg-[size:100px_100px] pointer-events-none z-10"></div>
                
                {/* CRT Scanline Effect */}
                <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-20 bg-[length:100%_2px,3px_100%] pointer-events-none"></div>

                {/* UI Elements (Compass, Scale, Status) */}
                <div className="absolute top-4 right-4 z-30 flex flex-col items-end gap-2">
                  <div className="bg-black/80 backdrop-blur border border-slate-600 px-3 py-1 rounded text-[10px] font-mono text-emerald-500 animate-pulse shadow-lg">
                    LIVE FEED • SAT-NIC-04 • {new Date().toLocaleTimeString()}
                  </div>
                  <button 
                    onClick={() => {
                      if (mapInstanceRef.current) {
                        mapInstanceRef.current.flyTo([12.8654, -85.2072], 7, { duration: 1.5 });
                      }
                    }}
                    className="w-12 h-12 lg:w-16 lg:h-16 border-2 border-slate-600 hover:border-amber-500 rounded-full flex items-center justify-center relative opacity-80 hover:opacity-100 transition-all cursor-pointer group bg-slate-900/80 shadow-xl"
                    title="Recalibrar Satélite"
                  >
                    <div className="absolute top-1 text-[8px] text-slate-400 font-bold group-hover:text-amber-500">N</div>
                    <div className="w-0.5 h-8 bg-red-500/50 group-hover:bg-amber-500 absolute bottom-1/2 origin-bottom transform rotate-12 transition-transform duration-1000 group-hover:rotate-[360deg]"></div>
                    <div className="absolute inset-0 border border-slate-700 rounded-full scale-75 group-hover:scale-90 transition-transform"></div>
                    <div className="absolute inset-0 rounded-full border border-amber-500/0 group-hover:border-amber-500/30 animate-ping"></div>
                  </button>
                </div>

                {/* Selected Point Detail Card */}
                <div className="absolute bottom-8 left-4 right-4 lg:left-auto lg:right-8 lg:w-80 bg-[#0f172a]/95 border border-amber-500/30 backdrop-blur-md p-5 shadow-2xl animate-in slide-in-from-bottom-4 duration-500 z-40">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">📍</span>
                      <div>
                        <h3 className="text-amber-500 font-bold text-sm tracking-wide">{selectedEvidence.loc}</h3>
                        <span className="text-[10px] text-slate-400 font-mono uppercase">{selectedEvidence.type} • {selectedEvidence.date}</span>
                      </div>
                    </div>
                    <div className="text-xs font-mono text-amber-600/50">{selectedEvidence.id}</div>
                  </div>
                  
                  <div className="h-[1px] w-full bg-gradient-to-r from-amber-500/50 to-transparent mb-3"></div>
                  
                  <p className="text-xs text-slate-300 leading-relaxed font-light">
                    {selectedEvidence.desc}
                  </p>

                  <div className="mt-4 flex gap-2">
                    <button 
                      onClick={() => {
                        setInput(`Analizar implicaciones legales de: ${selectedEvidence.desc}`);
                        inputRef.current?.focus();
                        setMobileTab('chat');
                      }}
                      className="flex-1 bg-amber-900/20 hover:bg-amber-900/40 border border-amber-500/30 text-amber-500 text-[10px] py-2 px-3 rounded transition-colors uppercase tracking-wider"
                    >
                      Analizar Evidencia
                    </button>
                  </div>
                </div>

                {/* Loading State */}
                {!mapLoaded && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center z-50 bg-[#0f172a]">
                    <div className="w-12 h-12 border-4 border-amber-900 border-t-amber-500 rounded-full animate-spin mb-4"></div>
                    <div className="text-amber-500 font-mono text-xs animate-pulse tracking-widest">INICIALIZANDO SISTEMA SATELITAL...</div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'THEMIS' && (
              <div className="text-center max-w-2xl animate-in slide-in-from-bottom-4 duration-700">
                <div className="mb-8">
                  <div className="w-24 h-24 mx-auto bg-gradient-to-b from-amber-500/20 to-transparent rounded-full flex items-center justify-center border border-amber-500/30 mb-4 relative">
                    <div className="absolute inset-0 rounded-full border border-amber-500/10 animate-ping"></div>
                    <span className="text-4xl">⚖️</span>
                  </div>
                  <h2 className={`text-3xl text-white ${THEME.textSerif} mb-2`}>Sistema THEMIS</h2>
                  <p className="text-slate-400 text-sm font-light">
                    "La justicia es la constante y perpetua voluntad de dar a cada uno su derecho."
                  </p>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                  <div 
                    onClick={() => {
                      setInput("Generar informe sobre crímenes de lesa humanidad según el GHREN.");
                      inputRef.current?.focus();
                      setMobileTab('chat');
                    }}
                    className="col-span-1 sm:col-span-2 p-4 bg-amber-900/20 border border-amber-500/30 rounded hover:bg-amber-900/30 transition-all cursor-pointer group active:scale-95 relative z-30 text-center"
                  >
                    <h4 className="text-amber-400 text-sm font-bold mb-1 group-hover:text-amber-300 tracking-widest uppercase">INFORME GHREN (ONU)</h4>
                    <p className="text-[10px] text-amber-200/60">Análisis de responsabilidad penal individual de la cadena de mando.</p>
                  </div>

                  <div 
                    onClick={() => {
                      setInput("Argumento: Las sanciones internacionales violan la soberanía nacional.");
                      inputRef.current?.focus();
                      setMobileTab('chat');
                    }}
                    className="p-4 bg-slate-900/50 border border-slate-800 rounded hover:border-amber-500/30 transition-all cursor-pointer group active:scale-95 relative z-30"
                  >
                    <h4 className="text-amber-500 text-xs font-bold mb-1 group-hover:text-amber-400">SIMULACIÓN DEFENSA</h4>
                    <p className="text-[10px] text-slate-500">Argumentos de soberanía vs. obligaciones de DD.HH.</p>
                  </div>
                  <div 
                    onClick={() => setActiveTab('RED')}
                    className="p-4 bg-slate-900/50 border border-slate-800 rounded hover:border-amber-500/30 transition-all cursor-pointer group active:scale-95 relative z-30"
                  >
                    <h4 className="text-amber-500 text-xs font-bold mb-1 group-hover:text-amber-400">RED DE SANCIONES</h4>
                    <p className="text-[10px] text-slate-500">Visualizar impacto de la Ley RENACER y sanciones OFAC.</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* RIGHT PANEL: THEMIS IA CHAT */}
        <aside className={`
            w-full lg:w-[400px] border-l border-slate-800 bg-[#020617] flex flex-col z-20 shadow-2xl
            ${mobileTab === 'chat' ? 'flex' : 'hidden lg:flex'}
        `}>
          <div className="p-4 border-b border-slate-800 bg-[#0f172a]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-amber-500 rounded-full"></div>
                <span className={`text-xs font-bold text-slate-200 tracking-widest ${THEME.textMono}`}>CONSEJERO IA THEMIS</span>
              </div>
              <span className="text-[10px] text-slate-600 font-mono">V.2.0.4</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-6 custom-scrollbar bg-[#020617] pb-20 lg:pb-5">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[90%] p-4 rounded-sm text-sm leading-relaxed shadow-lg ${
                  msg.role === 'user' 
                    ? 'bg-slate-800 text-slate-200 border-l-2 border-slate-600' 
                    : 'bg-[#0f172a] text-slate-300 border-l-2 border-amber-600'
                }`}>
                  {msg.role === 'assistant' && (
                    <div className="text-[10px] text-amber-600/70 font-mono mb-2 uppercase tracking-wider">Análisis Themis</div>
                  )}
                  {msg.role === 'assistant' ? (
                    <div className="font-serif"><MarkdownRenderer text={msg.content} /></div>
                  ) : (
                    <div className="font-light">{msg.content}</div>
                  )}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex items-center gap-2 pl-2">
                <div className="w-1 h-1 bg-amber-500 rounded-full animate-bounce"></div>
                <div className="w-1 h-1 bg-amber-500 rounded-full animate-bounce delay-75"></div>
                <div className="w-1 h-1 bg-amber-500 rounded-full animate-bounce delay-150"></div>
                <span className="text-xs text-slate-500 font-mono ml-2">Consultando Jurisprudencia...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 bg-[#0f172a] border-t border-slate-800 mb-16 lg:mb-0">
            <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="relative">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ingrese argumento legal o consulta..."
                className="w-full bg-[#020617] border border-slate-700 rounded-sm p-3 pr-12 text-sm text-slate-200 focus:border-amber-600/50 focus:outline-none font-serif placeholder:font-sans placeholder:text-slate-600 transition-colors"
              />
              <button 
                type="submit"
                disabled={isLoading || !input.trim()}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-500 hover:text-amber-500 transition-colors"
              >
                <span className="text-lg">↵</span>
              </button>
            </form>
          </div>
        </aside>

      </main>

      {/* MOBILE BOTTOM NAV */}
      <div className="lg:hidden bg-[#020617] border-t border-slate-800 flex justify-around items-center pb-safe pt-2 h-16 fixed bottom-0 w-full z-50">
        <button 
          onClick={() => setMobileTab('evidence')}
          className={`flex flex-col items-center p-2 ${mobileTab === 'evidence' ? 'text-amber-500' : 'text-slate-500'}`}
        >
          <FileText size={20} />
          <span className="text-[10px] font-mono mt-1">EVIDENCIA</span>
        </button>
        <button 
          onClick={() => setMobileTab('dashboard')}
          className={`flex flex-col items-center p-2 ${mobileTab === 'dashboard' ? 'text-amber-500' : 'text-slate-500'}`}
        >
          <Scale size={20} />
          <span className="text-[10px] font-mono mt-1">THEMIS</span>
        </button>
        <button 
          onClick={() => setMobileTab('chat')}
          className={`flex flex-col items-center p-2 ${mobileTab === 'chat' ? 'text-amber-500' : 'text-slate-500'}`}
        >
          <MessageSquare size={20} />
          <span className="text-[10px] font-mono mt-1">ASISTENTE</span>
        </button>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #020617; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #334155; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #fbbf24; }
      `}</style>
    </div>
  );
}
