import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BookOpen, 
  Globe, 
  MessageCircle, 
  Radio, 
  Users, 
  Database, 
  Wifi, 
  WifiOff, 
  FileText, 
  Smartphone, 
  Share2, 
  Lock, 
  Activity, 
  AlertTriangle,
  Search,
  School,
  ArrowRight,
  ArrowLeft,
  Home,
  Menu,
  X,
  CheckCircle,
  Eye,
  Map,
  List
} from 'lucide-react';
import GlobePanel from '../../components/Earth3D';
import ChatWidget from '../../components/ChatWidget';

// --- MOCK DATA & CONFIG ---

const ALERTS = [
  { id: 'a1', region: 'Sahel Central', type: 'Vulnerabilidad Educativa', sentiment: 'Alta Deserción', trend: '+15%', risk: 'Alto', narrative: 'Cierre de escuelas por inestabilidad aumenta riesgo de reclutamiento.' },
  { id: 'a2', region: 'Europa del Este', type: 'Desinformación Digital', sentiment: 'Polarización', trend: '+22%', risk: 'Medio', narrative: 'Narrativas falsas sobre minorías circulando en redes sociales juveniles.' },
  { id: 'a3', region: 'Sudeste Asiático', type: 'Radicalización Online', sentiment: 'Aislamiento', trend: '+10%', risk: 'Medio', narrative: 'Grupos extremistas apuntando a jóvenes en foros de juegos.' },
];

const COOP_LOGS = [
  { id: 'tx1', hash: '0x7f...3a21', from: 'UNICEF_Edu', to: 'MinEdu_Local', action: 'Envío_Material', resource: 'Kit_Alfabetización_Digital', timestamp: '10:42:05', verified: false },
  { id: 'tx2', hash: '0x3b...9c11', from: 'UNESCO', to: 'ONG_Puente', action: 'Validación_Guía', resource: 'Guía_Pensamiento_Crítico', timestamp: '10:41:58', verified: false },
  { id: 'tx3', hash: '0x1d...5f99', from: 'Alianza_Sur', to: 'Escuelas_Rurales', action: 'Sinc_Contenido', resource: 'Podcast_Historia_Local', timestamp: '10:40:12', verified: false },
];

const MARKERS_DATA = [
    { lat: 15, lon: 10, label: "Crisis Escolar Sahel", color: "#ef4444", details: "3,000 escuelas cerradas. Se requiere despliegue urgente de educación radial." },
    { lat: 50, lon: 30, label: "Foco Desinformación", color: "#f59e0b", details: "Necesidad de módulos de verificación de hechos para secundaria." },
    { lat: -10, lon: -55, label: "Brecha Digital", color: "#3b82f6", details: "Comunidades desconectadas requieren materiales impresos." }
];

// --- SUB-COMPONENTS ---

const NavTab = ({ id, label, icon: Icon, active, onClick }) => (
  <button
    onClick={() => onClick(id)}
    className={`flex items-center gap-3 px-6 py-4 w-full transition-all border-l-2 ${
      active 
        ? 'bg-slate-800/50 border-blue-500 text-white' 
        : 'border-transparent text-slate-400 hover:bg-slate-800/30 hover:text-slate-200'
    }`}
  >
    <Icon size={20} className={active ? 'text-blue-400' : ''} />
    <span className="font-medium tracking-wide text-sm uppercase">{label}</span>
  </button>
);

// --- MODULES ---

const ObservatoryModule = () => {
  const [selectedMarker, setSelectedMarker] = useState(null);

  return (
    <div className="w-full flex flex-col gap-6 p-6 pb-24 lg:pb-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <Globe className="text-blue-500" />
            Observatorio Global <span className="text-slate-500 text-lg font-normal">| Diagnóstico de Vulnerabilidad</span>
          </h2>
          <p className="text-slate-400 text-sm mt-1 max-w-2xl">
            Identificación de zonas donde la falta de educación y la desinformación crean riesgos de radicalización. Priorización para la cooperación internacional.
          </p>
        </div>
        <div className="flex gap-2">
          <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-full flex items-center gap-2">
            <Users size={12} /> Datos Demográficos: Anonimizados
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-[600px] lg:min-h-0">
        {/* Map / Graph Visualization Placeholder */}
        <div className="lg:col-span-2 bg-slate-900/50 border border-slate-700 rounded-xl relative overflow-hidden group flex flex-col min-h-[400px] lg:min-h-0">
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 pointer-events-none"></div>
          <div className="absolute top-4 left-4 z-10 bg-black/60 backdrop-blur px-3 py-1 rounded border border-slate-700 text-xs text-slate-300 pointer-events-none">
            Mapa de Necesidades Educativas (Interactivo)
          </div>
          
          <div className="flex-1 relative">
             <GlobePanel 
                markers={MARKERS_DATA} 
                arcs={[
                    { startLat: 46, startLon: 2, endLat: 15, endLon: 10, color: "#3b82f6" } // Geneva to Sahel
                ]}
                onMarkerClick={(marker) => setSelectedMarker(marker)}
             />
          </div>

          {/* Marker Details Overlay */}
          <AnimatePresence>
            {selectedMarker && (
              <motion.div 
                initial={{ y: 100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 100, opacity: 0 }}
                className="absolute bottom-4 left-4 right-4 bg-slate-900/90 backdrop-blur-md border border-blue-500/30 p-4 rounded-lg shadow-2xl z-20"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: selectedMarker.color }} />
                      {selectedMarker.label}
                    </h3>
                    <p className="text-slate-300 text-sm mt-1">{selectedMarker.details}</p>
                    <div className="flex gap-4 mt-3 text-xs text-slate-400 font-mono">
                      <span>LAT: {selectedMarker.lat}</span>
                      <span>LON: {selectedMarker.lon}</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => setSelectedMarker(null)}
                    className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-white"
                  >
                    <X size={18} />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Alerts Feed */}
        <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-4 flex flex-col min-h-[300px] lg:min-h-0">
          <h3 className="text-sm font-bold text-slate-300 uppercase mb-4 flex items-center gap-2">
            <AlertTriangle size={16} className="text-amber-500" />
            Alertas de Riesgo Social
          </h3>
          <div className="space-y-3 overflow-y-auto flex-1 pr-2">
            {ALERTS.map(alert => (
              <div key={alert.id} className="p-3 bg-slate-800/50 border border-slate-700 hover:border-blue-500/50 rounded-lg transition-colors cursor-pointer group">
                <div className="flex justify-between items-start mb-1">
                  <span className="text-xs font-bold text-white">{alert.region}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded ${alert.risk === 'Alto' ? 'bg-red-500/20 text-red-400' : 'bg-amber-500/20 text-amber-400'}`}>{alert.risk}</span>
                </div>
                <p className="text-xs text-slate-400 mb-2 line-clamp-2">{alert.narrative}</p>
                <div className="flex items-center gap-3 text-[10px] text-slate-500">
                  <span className="flex items-center gap-1"><Activity size={10} /> {alert.trend}</span>
                  <span className="flex items-center gap-1"><School size={10} /> {alert.type}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const EducationModule = () => {
  const [mode, setMode] = useState('online'); // online, mesh

  return (
    <div className="w-full flex flex-col p-6 pb-24 lg:pb-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
            <BookOpen className="text-emerald-500" />
            Aula Resiliente <span className="text-slate-500 text-lg font-normal">| Educación para la Paz</span>
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            Plataforma de alfabetización mediática y pensamiento crítico. Fomenta la resiliencia ante narrativas de odio.
          </p>
        </div>
        <button 
          onClick={() => setMode(mode === 'online' ? 'mesh' : 'online')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all ${
            mode === 'online' 
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
              : 'bg-amber-500/10 border-amber-500/30 text-amber-400'
          }`}
        >
          {mode === 'online' ? <Wifi size={16} /> : <WifiOff size={16} />}
          <span className="text-xs font-bold uppercase">{mode === 'online' ? 'Conectado a la Nube' : 'Modo Offline (Escuela Rural)'}</span>
        </button>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-[600px] lg:min-h-0">
        {/* Chat Interface */}
        <div className="lg:col-span-2 bg-slate-900/50 border border-slate-700 rounded-xl overflow-hidden flex flex-col relative min-h-[400px] lg:min-h-0">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 via-blue-500 to-emerald-500 opacity-50"></div>
          <div className="flex-1 p-4">
             <ChatWidget 
                compact={true} 
                darkMode={true}
                context="education_peace" 
                initialSystem="Eres un tutor educativo de la ONU. Tu objetivo es enseñar pensamiento crítico y alfabetización digital. Ayuda al estudiante a cuestionar fuentes y detectar sesgos sin imponer opiniones."
                initialMessages={[
                    { role: 'system', content: 'Módulo de Pensamiento Crítico Iniciado.' },
                    { role: 'assistant', content: 'Hola. Hoy vamos a analizar una noticia que circula en redes. ¿Qué es lo primero que deberíamos verificar antes de compartirla?' }
                ]}
             />
          </div>
        </div>

        {/* Educational Goals Sidebar */}
        <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-4 space-y-6 min-h-[300px] lg:min-h-0">
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase mb-3">Competencias Desarrolladas</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Verificación de Fuentes</span>
                  <span className="text-emerald-400">85%</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: '85%' }} className="h-full bg-emerald-500" />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">Empatía Digital</span>
                  <span className="text-blue-400">60%</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: '60%' }} className="h-full bg-blue-500" />
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
            <h3 className="text-xs font-bold text-slate-400 uppercase mb-2 flex items-center gap-2">
              <School size={12} /> Enfoque Pedagógico
            </h3>
            <p className="text-[10px] text-slate-500 leading-relaxed">
              Basado en los principios de la UNESCO para la Educación para la Ciudadanía Mundial (ECM).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const HybridDeliveryModule = () => {
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState(null);

  const handleGenerate = () => {
    if (!selectedFormat) return;
    setGenerating(true);
    setTimeout(() => {
      setGenerating(false);
      setGenerated(true);
    }, 2000);
  };

  const reset = () => {
    setGenerated(false);
    setGenerating(false);
    setSelectedFormat(null);
  }

  return (
    <div className="w-full flex flex-col p-6 pb-24 lg:pb-6">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white flex items-center gap-3">
          <Radio className="text-amber-500" />
          Estrategia Híbrida <span className="text-slate-500 text-lg font-normal">| Cobertura Total</span>
        </h2>
        <p className="text-slate-400 text-sm mt-1">
          Adaptación de contenidos educativos a formatos accesibles para comunidades vulnerables sin internet (Radio, SMS, Papel).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input / Trigger */}
        <div className="space-y-6">
          <div className="bg-slate-900/50 border border-slate-700 p-6 rounded-xl">
            <h3 className="text-sm font-bold text-white mb-4">1. Contenido Educativo Base</h3>
            <div className="p-4 bg-slate-800 rounded-lg border border-slate-600 mb-4">
              <div className="flex items-center gap-2 mb-2">
                <BookOpen size={14} className="text-blue-400" />
                <span className="text-xs font-bold text-blue-300">Módulo: Detectando Mentiras en la Red</span>
              </div>
              <p className="text-sm text-slate-300 italic">"Lección sobre cómo identificar imágenes manipuladas y noticias falsas para estudiantes de secundaria."</p>
            </div>
            
            <h3 className="text-sm font-bold text-white mb-4">2. Formato de Salida (Contexto Vulnerable)</h3>
            <div className="grid grid-cols-3 gap-3 mb-6">
              <button 
                onClick={() => setSelectedFormat('sms')}
                className={`p-3 rounded-lg flex flex-col items-center gap-2 transition-all border ${
                  selectedFormat === 'sms' 
                    ? 'bg-blue-900/30 border-blue-500 ring-1 ring-blue-500' 
                    : 'bg-slate-800 hover:bg-slate-700 border-slate-600'
                }`}
              >
                <Smartphone size={20} className={selectedFormat === 'sms' ? 'text-blue-400' : 'text-slate-400'} />
                <span className={`text-[10px] font-bold ${selectedFormat === 'sms' ? 'text-white' : 'text-slate-300'}`}>Micro-Lección SMS</span>
              </button>
              
              <button 
                onClick={() => setSelectedFormat('radio')}
                className={`p-3 rounded-lg flex flex-col items-center gap-2 transition-all border ${
                  selectedFormat === 'radio' 
                    ? 'bg-amber-900/30 border-amber-500 ring-1 ring-amber-500' 
                    : 'bg-slate-800 hover:bg-slate-700 border-slate-600'
                }`}
              >
                <Radio size={20} className={selectedFormat === 'radio' ? 'text-amber-400' : 'text-slate-400'} />
                <span className={`text-[10px] font-bold ${selectedFormat === 'radio' ? 'text-white' : 'text-slate-300'}`}>Guion Radial</span>
              </button>
              
              <button 
                onClick={() => setSelectedFormat('pdf')}
                className={`p-3 rounded-lg flex flex-col items-center gap-2 transition-all border ${
                  selectedFormat === 'pdf' 
                    ? 'bg-emerald-900/30 border-emerald-500 ring-1 ring-emerald-500' 
                    : 'bg-slate-800 hover:bg-slate-700 border-slate-600'
                }`}
              >
                <FileText size={20} className={selectedFormat === 'pdf' ? 'text-emerald-400' : 'text-slate-400'} />
                <span className={`text-[10px] font-bold ${selectedFormat === 'pdf' ? 'text-white' : 'text-slate-300'}`}>Guía Impresa</span>
              </button>
            </div>

            <button 
              onClick={handleGenerate}
              disabled={generating || generated || !selectedFormat}
              className={`w-full py-3 font-bold rounded-lg shadow-lg flex items-center justify-center gap-2 transition-all ${
                !selectedFormat 
                  ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                  : generating || generated
                    ? 'bg-slate-700 text-slate-300'
                    : 'bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-500 hover:to-emerald-500 text-white shadow-blue-900/20'
              }`}
            >
              {generating ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Adaptando Contenido...
                </>
              ) : generated ? (
                <>
                  <CheckCircle size={18} /> Material Listo
                </>
              ) : (
                <>
                  <School size={18} /> Generar Material Educativo
                </>
              )}
            </button>
          </div>
        </div>

        {/* Output Preview */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-6 relative overflow-hidden min-h-[300px]">
          {!generated && !generating && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600 text-sm">
              <School size={48} className="mb-4 opacity-20" />
              <p>Selecciona un formato para adaptar la lección.</p>
            </div>
          )}
          
          {generating && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-sm z-10">
              <div className="font-mono text-amber-400 text-xs mb-2">&gt; Simplificando Lenguaje...</div>
              <div className="font-mono text-emerald-400 text-xs mb-2">&gt; Creando Analogías Locales...</div>
              <div className="font-mono text-blue-400 text-xs">&gt; Formateando Salida...</div>
            </div>
          )}

          {generated && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full flex flex-col">
              <div className="flex justify-between items-center mb-4 border-b border-slate-800 pb-4">
                <h3 className="font-bold text-white">
                  Vista Previa: {selectedFormat === 'sms' ? 'Lección SMS' : selectedFormat === 'radio' ? 'Guion para Radio Comunitaria' : 'Cuadernillo de Trabajo'}
                </h3>
                <div className="flex gap-2">
                  <button onClick={reset} className="text-xs text-slate-400 hover:text-white px-2 py-1 rounded hover:bg-slate-800">
                    Reiniciar
                  </button>
                  <button className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 px-2 py-1 rounded bg-blue-900/20 border border-blue-500/30">
                    <Share2 size={12} /> Enviar a Zona
                  </button>
                </div>
              </div>
              
              <div className="font-mono text-sm text-slate-300 space-y-4 bg-slate-900 p-4 rounded border border-slate-800 flex-1 overflow-y-auto min-h-[200px]">
                {selectedFormat === 'radio' && (
                  <>
                    <p><span className="text-amber-500">[MÚSICA LOCAL INTRO]</span></p>
                    <p><span className="text-blue-400">MAESTRO:</span> ¡Buenos días estudiantes! Hoy en "La Escuela en el Aire" aprenderemos a ser detectives de noticias.</p>
                    <p><span className="text-blue-400">MAESTRO:</span> Imaginen que alguien les cuenta un chisme increíble sobre un vecino. ¿Lo creerían de inmediato? ¡No! Primero preguntarían a otros.</p>
                    <p><span className="text-blue-400">MAESTRO:</span> En internet es igual. Si una foto te da mucha rabia o miedo, ¡detente! Respira y pregunta: ¿Quién tomó esta foto?</p>
                    <p><span className="text-amber-500">[CIERRE MUSICAL]</span></p>
                  </>
                )}
                {selectedFormat === 'sms' && (
                  <>
                    <p className="text-emerald-400">// LECCIÓN 1/3 - VERDAD DIGITAL</p>
                    <p>Hola! Para no ser engañado en redes: 1. Si una noticia te enoja mucho, duda. 2. Busca la misma noticia en otros lados. 3. No compartas si no estas seguro. #EduPaz</p>
                  </>
                )}
                {selectedFormat === 'pdf' && (
                  <div className="flex flex-col items-center justify-center h-full text-slate-500">
                    <FileText size={48} className="mb-2" />
                    <p>[VISTA PREVIA DE CUADERNILLO]</p>
                    <p className="text-xs">Ejercicios prácticos para el aula.</p>
                    <p className="text-xs">Ilustraciones simples para fotocopiado económico.</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

const CooperationModule = () => {
  const [logs, setLogs] = useState(COOP_LOGS);

  const verifyLog = (id) => {
    setLogs(prev => prev.map(log => {
      if (log.id === id) return { ...log, verified: true };
      return log;
    }));
  };

  return (
    <div className="w-full flex flex-col p-6 pb-24 lg:pb-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white flex items-center gap-3">
          <Users className="text-purple-500" />
          Cooperación Multilateral <span className="text-slate-500 text-lg font-normal">| Red de Apoyo</span>
        </h2>
        <p className="text-slate-400 text-sm mt-1">
          Plataforma transparente para coordinar ayuda internacional, compartir recursos educativos y evitar duplicidad de esfuerzos.
        </p>
      </div>

      <div className="bg-slate-900/50 border border-slate-700 rounded-xl overflow-hidden flex-1 flex flex-col min-h-[400px]">
        <div className="overflow-x-auto">
          <div className="min-w-[800px]">
            <div className="grid grid-cols-6 bg-slate-800/50 p-3 text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-700">
              <div className="col-span-1">Hora</div>
              <div className="col-span-1">Organización</div>
              <div className="col-span-1">Beneficiario</div>
              <div className="col-span-1">Acción</div>
              <div className="col-span-1 text-right">ID Transacción</div>
              <div className="col-span-1 text-center">Estado</div>
            </div>
            
            <div className="overflow-y-auto flex-1">
              {logs.map((log, i) => (
                <div key={log.id} className="grid grid-cols-6 p-4 border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors text-sm font-mono items-center">
                  <div className="col-span-1 text-slate-500">{log.timestamp}</div>
                  <div className="col-span-1 text-blue-400">{log.from}</div>
                  <div className="col-span-1 text-purple-400">{log.to}</div>
                  <div className="col-span-1 text-white flex items-center gap-2">
                    {log.action === 'Envío_Material' && <Share2 size={12} className="text-emerald-500" />}
                    {log.action === 'Validación_Guía' && <CheckCircle size={12} className="text-amber-500" />}
                    {log.action === 'Sinc_Contenido' && <Radio size={12} className="text-blue-500" />}
                    {log.action.replace(/_/g, ' ')}
                  </div>
                  <div className="col-span-1 text-right text-slate-600 flex justify-end items-center gap-2 text-xs">
                    {log.hash}
                  </div>
                  <div className="col-span-1 flex justify-center">
                    {log.verified ? (
                      <span className="px-2 py-1 bg-emerald-500/20 text-emerald-400 text-[10px] rounded border border-emerald-500/30 flex items-center gap-1">
                        <CheckCircle size={10} /> CONFIRMADO
                      </span>
                    ) : (
                      <button 
                        onClick={() => verifyLog(log.id)}
                        className="px-2 py-1 bg-slate-700 hover:bg-slate-600 text-slate-300 text-[10px] rounded border border-slate-600 transition-colors"
                      >
                        Validar Entrega
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- MAIN APP LAYOUT ---

const AG3App = () => {
  const navigate = useNavigate();
  const [activeView, setActiveView] = useState('observatory');
  const [isSidebarOpen, setSidebarOpen] = useState(window.innerWidth >= 1024);
  const [isMobile, setIsMobile] = useState(false);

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

  return (
    <div className="h-screen w-full bg-[#020617] text-slate-200 flex overflow-hidden font-sans selection:bg-blue-500/30">
      
      {/* MOBILE HEADER */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-[#0a101f]/90 backdrop-blur z-50 border-b border-slate-800 flex items-center justify-between px-4">
        <div className="flex items-center gap-3">
           <button onClick={() => setSidebarOpen(true)} className="text-blue-400">
             <Menu size={24} />
           </button>
           <span className="font-bold text-white tracking-widest">POLARIS AG3</span>
        </div>
        <div className="w-8 h-8 rounded bg-gradient-to-br from-blue-600 to-emerald-600 flex items-center justify-center shadow-lg shadow-blue-900/20">
           <Globe className="text-white" size={18} />
        </div>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`h-full bg-[#0a101f] border-r border-slate-800 flex-col z-[60] ${isMobile ? (isSidebarOpen ? 'fixed inset-y-0 left-0 flex w-64 shadow-2xl' : 'hidden') : 'flex w-64'}`}>
        <div className="p-6 border-b border-slate-800/50 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-gradient-to-br from-blue-600 to-emerald-600 flex items-center justify-center shadow-lg shadow-blue-900/20">
              <Globe className="text-white" size={18} />
            </div>
            <h1 className="font-bold text-lg tracking-tight text-white">POLARIS</h1>
          </div>
          {isMobile && <button onClick={() => setSidebarOpen(false)}><X size={20} className="text-slate-500" /></button>}
        </div>
        {!isMobile && <p className="px-6 py-2 text-[10px] text-slate-500 font-mono uppercase tracking-widest">Plataforma de Cooperación</p>}

        <nav className="flex-1 py-4 space-y-1 overflow-y-auto">
          <NavTab id="observatory" label="Observatorio" icon={Globe} active={activeView === 'observatory'} onClick={(id) => { setActiveView(id); if(isMobile) setSidebarOpen(false); }} />
          <NavTab id="education" label="Aula Resiliente" icon={BookOpen} active={activeView === 'education'} onClick={(id) => { setActiveView(id); if(isMobile) setSidebarOpen(false); }} />
          <NavTab id="hybrid" label="Estrategia Híbrida" icon={Radio} active={activeView === 'hybrid'} onClick={(id) => { setActiveView(id); if(isMobile) setSidebarOpen(false); }} />
          <NavTab id="cooperation" label="Cooperación" icon={Users} active={activeView === 'cooperation'} onClick={(id) => { setActiveView(id); if(isMobile) setSidebarOpen(false); }} />
        </nav>

        <div className="p-6 border-t border-slate-800/50">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/')}
            className="w-full mb-6 py-3 px-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl text-white font-bold shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 relative overflow-hidden"
          >
            <motion.div 
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
              initial={{ x: '-100%' }}
              whileHover={{ x: '100%' }}
              transition={{ duration: 0.5 }}
            />
            <ArrowLeft size={18} />
            <span>Volver al Inicio</span>
          </motion.button>

          <div className="bg-slate-900 rounded-lg p-3 border border-slate-800">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-xs font-bold text-emerald-400">RED ACTIVA</span>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>ONGs Conectadas</span>
                <span>142</span>
              </div>
              <div className="flex justify-between text-[10px] text-slate-500">
                <span>Escuelas</span>
                <span>1,402</span>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-gradient-to-br from-[#020617] to-[#0f172a] pt-16 lg:pt-0">
        {/* Top Bar */}
        <header className="hidden lg:flex h-16 border-b border-slate-800/50 items-center justify-between px-8 bg-[#0a101f]/50 backdrop-blur-sm z-10">
          <div className="flex items-center gap-4 text-sm text-slate-400">
            <span className="text-blue-400 font-mono">AG3-SOCHUM-EDU-2025</span>
            <span className="text-slate-700">|</span>
            <div className="flex flex-col leading-tight">
              <span className="font-bold text-slate-300">Tercera Comisión de la Asamblea General</span>
              <span className="text-[10px] text-slate-500">Estrategias Educativas Híbridas</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 rounded-full border border-slate-700">
              <Globe size={14} className="text-emerald-400" />
              <span className="text-xs font-bold text-slate-300">Cooperación Global Activa</span>
            </div>
          </div>
        </header>

        {/* Module Container */}
        <div className="flex-1 relative overflow-y-auto overflow-x-hidden">
          <AnimatePresence mode="wait">
            {activeView === 'observatory' && (
              <motion.div
                key="observatory"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="w-full"
              >
                <ObservatoryModule />
              </motion.div>
            )}
            {activeView === 'education' && (
              <motion.div
                key="education"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="w-full"
              >
                <EducationModule />
              </motion.div>
            )}
            {activeView === 'hybrid' && (
              <motion.div
                key="hybrid"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="w-full"
              >
                <HybridDeliveryModule />
              </motion.div>
            )}
            {activeView === 'cooperation' && (
              <motion.div
                key="cooperation"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="w-full"
              >
                <CooperationModule />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* MOBILE BOTTOM NAV */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 h-16 bg-[#0a101f] border-t border-slate-800 flex justify-around items-center z-50 pb-safe">
        <button onClick={() => setActiveView('observatory')} className={`flex flex-col items-center gap-1 ${activeView === 'observatory' ? 'text-blue-400' : 'text-slate-500'}`}>
          <Globe size={20} />
          <span className="text-[10px]">Observatorio</span>
        </button>
        <button onClick={() => setActiveView('education')} className={`flex flex-col items-center gap-1 ${activeView === 'education' ? 'text-blue-400' : 'text-slate-500'}`}>
          <BookOpen size={20} />
          <span className="text-[10px]">Aula</span>
        </button>
        <button onClick={() => setActiveView('hybrid')} className={`flex flex-col items-center gap-1 ${activeView === 'hybrid' ? 'text-blue-400' : 'text-slate-500'}`}>
          <Radio size={20} />
          <span className="text-[10px]">Híbrido</span>
        </button>
        <button onClick={() => setActiveView('cooperation')} className={`flex flex-col items-center gap-1 ${activeView === 'cooperation' ? 'text-blue-400' : 'text-slate-500'}`}>
          <Users size={20} />
          <span className="text-[10px]">Coop</span>
        </button>
      </div>
    </div>
  );
};

export default AG3App;
