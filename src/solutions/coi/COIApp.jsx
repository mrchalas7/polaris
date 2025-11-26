import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Shield, 
  Globe, 
  Database, 
  Lock, 
  AlertTriangle, 
  Search, 
  FileText, 
  Activity, 
  Map as MapIcon, 
  Server, 
  Eye, 
  CheckCircle, 
  XCircle, 
  Terminal,
  Cpu,
  Scale,
  ArrowRight,
  Menu,
  X,
  MessageSquare,
  Book,
  Trophy,
  Medal
} from 'lucide-react';
import GlobePanel from '../../components/Earth3D';
import { useNavigate } from 'react-router-dom';
import ChatWidget from '../../components/ChatWidget';

// --- REAL DATA (IOC CONTEXT) ---

const COUNTRIES = [
  { id: 'ru', name: 'Russian Federation', tvi: 94, status: 'SUSPENDIDO', risk: 'Crítico', details: 'Violación de la Tregua Olímpica. Estatus actual: Atletas Neutrales Individuales (AIN).' },
  { id: 'by', name: 'Belarus', tvi: 88, status: 'SUSPENDIDO', risk: 'Alto', details: 'Apoyo a violación de la Tregua Olímpica. Estatus actual: Atletas Neutrales Individuales (AIN).' },
  { id: 'af', name: 'Afghanistan', tvi: 72, status: 'ALERTA', risk: 'Alto', details: 'Restricciones al acceso deportivo para mujeres (Violación Carta Olímpica).' },
  { id: 'gt', name: 'Guatemala', tvi: 15, status: 'RESTITUIDO', risk: 'Bajo', details: 'Suspensión levantada provisionalmente tras resolución de disputas del CON.' },
];

const EVIDENCE_FEED = [
  { id: 'ev1', type: 'SAT', source: 'SENTINEL-2', location: 'Eastern Europe', time: '08:30Z', confidence: '99%', desc: 'Monitoreo de integridad territorial según Carta Olímpica.' },
  { id: 'ev2', type: 'SOC', source: 'Official Statement', location: 'Minsk', time: '09:15Z', confidence: '100%', desc: 'Verificación de neutralidad de oficiales deportivos.' },
  { id: 'ev3', type: 'UN', source: 'UN HRC', location: 'Kabul', time: '10:00Z', confidence: '100%', desc: 'Informe sobre acceso al deporte femenino.' },
];

const BLOCKCHAIN_LEDGER = [
  { block: '#10421', hash: '0x8a...2b99', validator: 'IOC_Ethics_Node', action: 'AIN_VERIFY', target: 'Athlete_RU_042', timestamp: '2025-11-26 11:05:00' },
  { block: '#10420', hash: '0x4c...1d33', validator: 'POLARIS_AI', action: 'TVI_ALERT', target: 'Afghanistan', timestamp: '2025-11-26 11:04:45' },
  { block: '#10419', hash: '0x2e...8f11', validator: 'NOC_France', action: 'VOTE_ABSTAIN', target: 'Resolution_52', timestamp: '2025-11-26 10:58:12' },
];

// --- CHATBOT CONTEXT ---
const COI_SYSTEM_CONTEXT = `
Eres el Asesor de Ética y Cumplimiento de IA (POLARIS-ETHICS) para la Comisión de Ética del Comité Olímpico Internacional (COI).
Tu objetivo es asistir en la interpretación de la Carta Olímpica, la Tregua Olímpica y los principios de gobernanza deportiva para determinar la elegibilidad de Comités Olímpicos Nacionales (CONs) y atletas.

CONTEXTO ESPECÍFICO:
- Actualmente, el Comité Olímpico Ruso (ROC) y el de Bielorrusia están suspendidos por violar la Tregua Olímpica.
- Los atletas de estos países compiten como "Atletas Neutrales Individuales" (AIN) bajo condiciones estrictas.
- Afganistán está bajo escrutinio por negar el acceso al deporte a mujeres.

DIRECTRICES DE RESPUESTA:
1. Mantén un tono ético, imparcial y extremadamente profesional.
2. Cita artículos de la Carta Olímpica (ej. Regla 50, Misión del COI) cuando sea relevante.
3. No actúes como un juez legal, sino como un garante de los principios del Olimpismo.
4. Sé conciso y directo.
`;

// --- COMPONENTS ---

const StatCard = ({ label, value, sub, color = 'blue' }) => (
  <div className="bg-slate-900/50 border border-slate-800 p-4 rounded-lg">
    <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">{label}</div>
    <div className={`text-2xl font-mono font-bold text-${color}-400`}>{value}</div>
    {sub && <div className="text-[10px] text-slate-600 mt-1">{sub}</div>}
  </div>
);

const MetricsModule = () => {
  const [selectedCountry, setSelectedCountry] = useState(COUNTRIES[0]);

  return (
    <div className="w-full flex flex-col p-6 gap-6 pb-24 lg:pb-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-3 font-mono">
            <Activity className="text-red-500" />
            POLARIS METRICS <span className="text-slate-600 text-lg">| TVI ENGINE</span>
          </h2>
          <p className="text-slate-400 text-xs font-mono mt-2 max-w-2xl">
            CÁLCULO AUTOMATIZADO DEL ÍNDICE DE VIOLACIÓN DE TREGUA (TVI). UMBRAL DE SUSPENSIÓN: 75/100.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
        {/* Country List */}
        <div className="bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden flex flex-col min-h-[300px]">
          <div className="p-3 bg-slate-950 border-b border-slate-800 text-xs font-mono text-slate-400 flex justify-between">
            <span>ENTIDAD MONITOREADA</span>
            <span>TVI SCORE</span>
          </div>
          <div className="overflow-y-auto flex-1">
            {COUNTRIES.map(c => (
              <button
                key={c.id}
                onClick={() => setSelectedCountry(c)}
                className={`w-full p-4 border-b border-slate-800/50 flex justify-between items-center hover:bg-slate-800/30 transition-colors ${selectedCountry.id === c.id ? 'bg-slate-800/50 border-l-2 border-l-blue-500' : ''}`}
              >
                <div className="text-left">
                  <div className="text-sm font-bold text-slate-200">{c.name}</div>
                  <div className={`text-[10px] font-mono mt-1 px-1.5 py-0.5 rounded inline-block ${
                    c.status === 'SUSPENDIDO' ? 'bg-red-900/30 text-red-400 border border-red-900' : 
                    c.status === 'ALERTA' ? 'bg-amber-900/30 text-amber-400 border border-amber-900' : 
                    'bg-emerald-900/30 text-emerald-400 border border-emerald-900'
                  }`}>
                    {c.status}
                  </div>
                </div>
                <div className="text-right">
                  <div className={`text-xl font-mono font-bold ${c.tvi > 75 ? 'text-red-500' : c.tvi > 50 ? 'text-amber-500' : 'text-emerald-500'}`}>
                    {c.tvi}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Detail View */}
        <div className="lg:col-span-2 bg-slate-900/50 border border-slate-800 rounded-xl p-6 flex flex-col gap-6 relative overflow-hidden group min-h-[500px]">
          {/* Sports Background */}
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1461896836934-ffe607ba8211?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-10 group-hover:opacity-15 transition-opacity duration-700 mix-blend-luminosity"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/90 to-slate-950/50"></div>
          
          <div className="absolute top-0 right-0 p-6 opacity-20 rotate-12">
            <Trophy size={140} className="text-yellow-500" />
          </div>
          
          <div className="flex justify-between items-start z-10">
            <div>
              <h3 className="text-3xl font-bold text-white mb-1">{selectedCountry.name}</h3>
              <div className="flex gap-4 text-xs font-mono text-slate-400">
                <span>ID: {selectedCountry.id.toUpperCase()}</span>
                <span>ACTUALIZADO: T-00:05:00</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-500 mb-1">RIESGO CALCULADO</div>
              <div className={`text-2xl font-bold font-mono ${selectedCountry.risk === 'Crítico' ? 'text-red-500' : 'text-slate-300'}`}>
                {selectedCountry.risk}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 z-10">
            <StatCard label="ACLED EVENTS" value="142" sub="+12% vs semana anterior" color="amber" />
            <StatCard label="UN RESOLUTIONS" value="3" sub="Violaciones activas" color="red" />
            <StatCard label="ICJ RULINGS" value="1" sub="Caso pendiente" color="blue" />
          </div>

          <div className="flex-1 bg-slate-950/50 border border-slate-800 rounded-lg p-4 font-mono text-sm text-slate-300 z-10">
            <div className="text-xs text-slate-500 mb-2 border-b border-slate-800 pb-2">ANÁLISIS DE CAUSALIDAD (AI GENERATED)</div>
            <p className="leading-relaxed">
              <span className="text-blue-400">&gt;&gt; INICIO DE REPORTE</span><br/>
              El sistema ha detectado una correlación del 98% entre los movimientos de tropas en la región fronteriza y los reportes de desplazamiento civil. 
              <br/><br/>
              <span className="text-red-400">[ALERTA]</span> Se confirma violación del Artículo 4 de la Carta Olímpica. La invasión territorial califica como "agresión no provocada" según métricas del Consejo de Seguridad.
              <br/><br/>
              <span className="text-emerald-400">&gt;&gt; RECOMENDACIÓN:</span> Suspensión inmediata de derechos de participación.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const OsintModule = () => {
  return (
    <div className="w-full flex flex-col p-6 gap-6 pb-24 lg:pb-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-3 font-mono">
            <Eye className="text-blue-500" />
            POLARIS OSINT-VERIFY <span className="text-slate-600 text-lg">| FORENSIC DASHBOARD</span>
          </h2>
          <p className="text-slate-400 text-xs font-mono mt-2">
            VALIDACIÓN DE HECHOS MEDIANTE INTELIGENCIA DE FUENTES ABIERTAS Y SATELITALES.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-2 gap-6 flex-1 min-h-0">
        {/* Main Map - Takes up most space */}
        <div className="lg:col-span-8 lg:row-span-2 bg-slate-900 border border-slate-800 rounded-xl relative overflow-hidden group min-h-[400px]">
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5 pointer-events-none"></div>
          
          {/* Map Overlay UI */}
          <div className="absolute top-4 left-4 z-10 flex gap-2">
            <div className="bg-black/80 backdrop-blur border border-slate-700 px-3 py-1 text-xs font-mono text-emerald-400 flex items-center gap-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
              LIVE SATELLITE FEED
            </div>
            <div className="bg-black/80 backdrop-blur border border-slate-700 px-3 py-1 text-xs font-mono text-slate-400">
              RES: 0.5m/px
            </div>
          </div>

          {/* Scanning Effect */}
          <div className="absolute inset-0 pointer-events-none z-0 bg-[linear-gradient(transparent_0%,rgba(0,255,0,0.1)_50%,transparent_100%)] bg-[length:100%_4px] opacity-10"></div>
          <div className="absolute top-0 left-0 w-full h-1 bg-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.5)] animate-[scan_4s_linear_infinite]"></div>

          <GlobePanel 
            markers={[
              { lat: 48.37, lon: 31.16, label: "EASTERN EUROPE", color: "#ef4444", details: "Truce Violation Monitoring" },
              { lat: 34.55, lon: 69.20, label: "KABUL", color: "#8b5cf6", details: "Gender Access Monitoring" }
            ]}
          />
        </div>

        {/* Evidence Feed - Top Right */}
        <div className="lg:col-span-4 lg:row-span-1 bg-slate-900/50 border border-slate-800 rounded-xl flex flex-col overflow-hidden min-h-[300px]">
          <div className="p-3 border-b border-slate-800 bg-slate-950/50 flex justify-between items-center">
            <h3 className="text-xs font-bold text-slate-300 font-mono flex items-center gap-2">
              <Search size={12} /> INCOMING INTEL
            </h3>
            <span className="text-[10px] text-blue-400 font-mono animate-pulse">RECEIVING...</span>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar">
            {EVIDENCE_FEED.map(ev => (
              <div key={ev.id} className="p-3 bg-slate-800/20 border border-slate-700/30 rounded hover:bg-slate-800/50 hover:border-blue-500/50 transition-all cursor-pointer group">
                <div className="flex justify-between items-start mb-1">
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                    ev.type === 'SAT' ? 'bg-blue-950 text-blue-400 border-blue-900' : 
                    ev.type === 'UN' ? 'bg-purple-950 text-purple-400 border-purple-900' : 
                    'bg-amber-950 text-amber-400 border-amber-900'
                  }`}>
                    {ev.type}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">{ev.time}</span>
                </div>
                <p className="text-xs text-slate-300 font-mono mb-2 line-clamp-2 group-hover:text-white transition-colors">{ev.desc}</p>
                <div className="flex justify-between items-center text-[10px] text-slate-600 font-mono border-t border-slate-700/30 pt-2 mt-1">
                  <span>{ev.source}</span>
                  <span className="text-emerald-500">CONF: {ev.confidence}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Analytics / Stats - Bottom Right */}
        <div className="lg:col-span-4 lg:row-span-1 bg-slate-900/50 border border-slate-800 rounded-xl p-4 flex flex-col gap-4 min-h-[250px]">
          <div className="text-xs font-bold text-slate-300 font-mono border-b border-slate-800 pb-2">
            SYSTEM DIAGNOSTICS
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-950 p-3 rounded border border-slate-800">
              <div className="text-[10px] text-slate-500 mb-1">SOURCES SCANNED</div>
              <div className="text-xl font-mono font-bold text-white">14,205</div>
            </div>
            <div className="bg-slate-950 p-3 rounded border border-slate-800">
              <div className="text-[10px] text-slate-500 mb-1">VERIFIED EVENTS</div>
              <div className="text-xl font-mono font-bold text-emerald-400">892</div>
            </div>
          </div>

          <div className="flex-1 bg-black/30 rounded border border-slate-800 p-3 relative overflow-hidden">
             <div className="absolute inset-0 flex items-center justify-center opacity-20">
                <Globe size={64} className="text-blue-500 animate-spin-slow" />
             </div>
             <div className="relative z-10 space-y-2">
                <div className="flex justify-between text-[10px] font-mono text-slate-400">
                  <span>SATELLITE UPLINK</span>
                  <span className="text-emerald-500">CONNECTED</span>
                </div>
                <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 w-[98%]"></div>
                </div>
                
                <div className="flex justify-between text-[10px] font-mono text-slate-400 mt-2">
                  <span>SOCIAL SCRAPER</span>
                  <span className="text-amber-500">LATENCY 45ms</span>
                </div>
                <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 w-[75%]"></div>
                </div>
             </div>
          </div>
        </div>

      </div>
    </div>
  );
};

const ConsensusModule = () => {
  return (
    <div className="w-full flex flex-col p-6 gap-6 pb-24 lg:pb-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-3 font-mono">
            <Database className="text-purple-500" />
            POLARIS CONSENSUS <span className="text-slate-600 text-lg">| IMMUTABLE LEDGER</span>
          </h2>
          <p className="text-slate-400 text-xs font-mono mt-2">
            REGISTRO DISTRIBUIDO DE DECISIONES Y EVIDENCIAS (HYPERLEDGER FABRIC).
          </p>
        </div>
      </div>

      <div className="flex-1 bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden flex flex-col font-mono min-h-[400px]">
        <div className="overflow-x-auto">
          <div className="min-w-[800px] grid grid-cols-6 bg-slate-950 p-4 text-xs font-bold text-slate-500 border-b border-slate-800">
            <div className="col-span-1">BLOCK HEIGHT</div>
            <div className="col-span-1">TIMESTAMP</div>
            <div className="col-span-1">VALIDATOR (NODE)</div>
            <div className="col-span-1">ACTION TYPE</div>
            <div className="col-span-1">TARGET ENTITY</div>
            <div className="col-span-1 text-right">HASH</div>
          </div>
        </div>
        <div className="overflow-y-auto flex-1 overflow-x-auto">
          <div className="min-w-[800px]">
            {BLOCKCHAIN_LEDGER.map((block, i) => (
              <div key={i} className="grid grid-cols-6 p-4 border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors text-xs items-center">
                <div className="col-span-1 text-purple-400 font-bold">{block.block}</div>
                <div className="col-span-1 text-slate-400">{block.timestamp}</div>
                <div className="col-span-1 text-slate-300 flex items-center gap-2">
                  <Server size={12} className="text-slate-600" />
                  {block.validator}
                </div>
                <div className="col-span-1">
                  <span className={`px-2 py-1 rounded bg-slate-800 border border-slate-700 ${block.action === 'BAN_VOTE' ? 'text-red-400' : block.action === 'AIN_VERIFY' ? 'text-amber-400' : 'text-blue-400'}`}>
                    {block.action}
                  </span>
                </div>
                <div className="col-span-1 text-white">{block.target}</div>
                <div className="col-span-1 text-right text-slate-600 font-mono text-[10px]">{block.hash}</div>
              </div>
            ))}
            {/* Filler rows for visual density */}
            {[...Array(5)].map((_, i) => (
              <div key={`fill-${i}`} className="grid grid-cols-6 p-4 border-b border-slate-800/30 opacity-30 text-xs grayscale">
                <div className="col-span-1">#104{18-i}</div>
                <div className="col-span-1">2025-11-26 10:5{7-i}:00</div>
                <div className="col-span-1">SYSTEM_NODE</div>
                <div className="col-span-1">HEARTBEAT</div>
                <div className="col-span-1">-</div>
                <div className="col-span-1 text-right">0x00...0000</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const ChatModule = () => {
  return (
    <div className="w-full flex flex-col p-6 gap-6 pb-24 lg:pb-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-3 font-mono">
            <Shield className="text-yellow-500" />
            POLARIS COMPLIANCE <span className="text-slate-600 text-lg">| OLYMPIC GOVERNANCE</span>
          </h2>
          <p className="text-slate-400 text-xs font-mono mt-2">
            ASISTENTE DE GOBERNANZA PARA INTERPRETACIÓN DE LA CARTA OLÍMPICA Y ELEGIBILIDAD.
          </p>
        </div>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0">
        
        {/* Left Panel: Context & References */}
        <div className="lg:col-span-4 bg-slate-900/50 border border-slate-800 rounded-xl flex flex-col overflow-hidden min-h-[300px]">
          <div className="p-4 border-b border-slate-800 bg-slate-950/50 flex justify-between items-center">
            <h3 className="text-xs font-bold text-slate-300 font-mono flex items-center gap-2">
              <Book size={14} /> ACTIVE FRAMEWORKS
            </h3>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Active Document Card */}
            <div className="p-4 bg-slate-800/30 border border-yellow-500/30 rounded-lg relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                <Shield size={48} />
              </div>
              <div className="text-[10px] text-yellow-500 font-mono mb-1">PRIMARY SOURCE</div>
              <h4 className="text-sm font-bold text-white mb-2">Olympic Charter (2024)</h4>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                  <span>Rule 50: Advertising & Propaganda</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                  <span>Rule 27: Mission of NOCs</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                  <span>Bye-law to Rule 44: Invitations</span>
                </div>
              </div>
            </div>

            {/* Secondary Document Card */}
            <div className="p-4 bg-slate-800/30 border border-slate-700 rounded-lg">
              <div className="text-[10px] text-blue-400 font-mono mb-1">COMPLIANCE DATABASE</div>
              <h4 className="text-sm font-bold text-slate-200 mb-2">IOC Executive Board Decisions</h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Accessing 14,200+ decisions regarding eligibility, neutrality, and governance.
              </p>
            </div>

            {/* System Status */}
            <div className="mt-auto pt-4 border-t border-slate-800">
              <div className="flex justify-between items-center text-xs font-mono text-slate-500 mb-2">
                <span>COMPLIANCE ENGINE STATUS</span>
                <span className="text-emerald-500">OPTIMAL</span>
              </div>
              <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                <div className="bg-yellow-500 h-full w-[92%] animate-pulse"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel: Chat Interface */}
        <div className="lg:col-span-8 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col relative shadow-2xl min-h-[500px]">
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5 pointer-events-none"></div>
          
          {/* Chat Header */}
          <div className="h-10 bg-slate-950 border-b border-slate-800 flex items-center justify-between px-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
              <span className="text-xs font-mono text-slate-400">SECURE CHANNEL // ENCRYPTED</span>
            </div>
            <div className="text-[10px] font-mono text-slate-600">SESSION ID: IOC-GOV-8821</div>
          </div>

          <div className="flex-1 overflow-hidden relative z-10">
            <ChatWidget 
              initialSystem={COI_SYSTEM_CONTEXT}
              initialMessages={[
                { role: 'assistant', content: 'Bienvenido al sistema POLARIS-COMPLIANCE. Soy su asistente de gobernanza deportiva. Puedo analizar situaciones de conflicto, verificar elegibilidad de atletas (AIN) o interpretar la Regla 50 de la Carta Olímpica. ¿En qué puedo asistirle hoy?' }
              ]}
              domain="olympic_governance"
              darkMode={true}
              compact={false}
            />
          </div>
        </div>

      </div>
    </div>
  );
};

const NavButton = ({ id, label, icon: Icon, active, onClick }) => (
  <button
    onClick={() => onClick(id)}
    className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-mono transition-all border-l-2 ${
      active 
        ? 'bg-slate-800 border-blue-500 text-white' 
        : 'border-transparent text-slate-500 hover:bg-slate-900 hover:text-slate-300'
    }`}
  >
    <Icon size={16} />
    {label}
  </button>
);

const COIApp = () => {
  const [activeView, setActiveView] = useState('metrics');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const navigate = useNavigate();

  // Handle resize
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    
    handleResize(); // Initial check
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div data-version="v2-mobile-fix" className="h-screen w-full bg-[#050505] text-slate-200 flex overflow-hidden font-sans selection:bg-blue-500/30">
      
      {/* Mobile Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/80 z-30 lg:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-[#0a0a0a] border-r border-slate-800 flex-col transition-transform duration-300 lg:flex lg:relative lg:translate-x-0
        ${isSidebarOpen ? 'translate-x-0 flex' : '-translate-x-full hidden'}
      `}>
        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center overflow-hidden border border-yellow-500/30">
              <img 
                src="https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=100&h=100&fit=crop" 
                alt="COI Logo" 
                className="w-full h-full object-cover"
              />
            </div>
            <h1 className="font-bold text-xl tracking-tighter text-white font-mono">COI</h1>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-slate-500">
            <X size={20} />
          </button>
        </div>
        <div className="px-6 pb-2">
          <div className="text-[10px] text-slate-500 font-mono border border-slate-800 rounded px-2 py-1 inline-block">
            MODULE: IOC_COMPLIANCE
          </div>
        </div>

        <nav className="flex-1 py-6 space-y-1">
          <div className="px-4 mb-2 text-[10px] font-bold text-slate-600 uppercase tracking-widest">Core Modules</div>
          <NavButton id="metrics" label="METRICS ENGINE" icon={Activity} active={activeView === 'metrics'} onClick={(id) => { setActiveView(id); setIsSidebarOpen(false); }} />
          <NavButton id="osint" label="OSINT VERIFY" icon={Eye} active={activeView === 'osint'} onClick={(id) => { setActiveView(id); setIsSidebarOpen(false); }} />
          <NavButton id="consensus" label="CONSENSUS" icon={Database} active={activeView === 'consensus'} onClick={(id) => { setActiveView(id); setIsSidebarOpen(false); }} />
          <div className="px-4 mt-6 mb-2 text-[10px] font-bold text-slate-600 uppercase tracking-widest">Governance Support</div>
          <NavButton id="chat" label="COMPLIANCE CHAT" icon={MessageSquare} active={activeView === 'chat'} onClick={(id) => { setActiveView(id); setIsSidebarOpen(false); }} />
        </nav>

        <div className="p-4 border-t border-slate-800">
           <motion.button
            whileHover={{ scale: 1.02, backgroundColor: "rgba(30, 41, 59, 0.8)" }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/')}
            className="w-full py-3 px-4 bg-slate-900/50 border border-slate-700 rounded-lg text-slate-400 text-xs font-mono flex items-center justify-center gap-2 group relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:animate-shimmer" />
            <ArrowRight size={14} className="rotate-180 group-hover:-translate-x-1 transition-transform" />
            <span>RETURN TO HUB</span>
          </motion.button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden bg-[#050505]">
        {/* Desktop Header */}
        <header className="hidden lg:flex h-14 border-b border-slate-800 items-center justify-between px-6 bg-[#0a0a0a]">
          <div className="flex items-center gap-4 text-xs font-mono text-slate-500">
            <span className="text-blue-500 hidden sm:inline">SYSTEM_STATUS: ONLINE</span>
            <span className="hidden sm:inline">|</span>
            <span className="hidden sm:inline">LATENCY: 12ms</span>
            <span className="hidden sm:inline">|</span>
            <span className="hidden sm:inline">NODES: 142/142</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-xs font-bold text-slate-300 font-mono">LIVE AUDIT</span>
          </div>
        </header>

        {/* Mobile Header */}
        <header className="lg:hidden h-16 bg-[#0a0a0a] border-b border-slate-800 flex items-center justify-between px-4 z-20">
          <div className="flex items-center gap-3">
            <button onClick={() => setIsSidebarOpen(true)} className="text-slate-400">
              <Menu size={24} />
            </button>
            <span className="font-bold text-white font-mono">COI</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-xs font-bold text-slate-300 font-mono">LIVE</span>
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 relative overflow-y-auto overflow-x-hidden">
          <AnimatePresence mode="wait">
            {activeView === 'metrics' && (
              <motion.div
                key="metrics"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="w-full"
              >
                <MetricsModule />
              </motion.div>
            )}
            {activeView === 'osint' && (
              <motion.div
                key="osint"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="w-full"
              >
                <OsintModule />
              </motion.div>
            )}
            {activeView === 'consensus' && (
              <motion.div
                key="consensus"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="w-full"
              >
                <ConsensusModule />
              </motion.div>
            )}
            {activeView === 'chat' && (
              <motion.div
                key="chat"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="w-full"
              >
                <ChatModule />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Mobile Bottom Navigation */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-[#0a0a0a] border-t border-slate-800 px-6 py-3 flex justify-between items-center z-30 pb-safe">
          <button 
            onClick={() => setActiveView('metrics')}
            className={`flex flex-col items-center gap-1 ${activeView === 'metrics' ? 'text-blue-500' : 'text-slate-500'}`}
          >
            <Activity size={20} />
            <span className="text-[10px] font-medium">Metrics</span>
          </button>
          <button 
            onClick={() => setActiveView('osint')}
            className={`flex flex-col items-center gap-1 ${activeView === 'osint' ? 'text-blue-500' : 'text-slate-500'}`}
          >
            <Eye size={20} />
            <span className="text-[10px] font-medium">OSINT</span>
          </button>
          <button 
            onClick={() => setActiveView('consensus')}
            className={`flex flex-col items-center gap-1 ${activeView === 'consensus' ? 'text-blue-500' : 'text-slate-500'}`}
          >
            <Database size={20} />
            <span className="text-[10px] font-medium">Consensus</span>
          </button>
          <button 
            onClick={() => setActiveView('chat')}
            className={`flex flex-col items-center gap-1 ${activeView === 'chat' ? 'text-blue-500' : 'text-slate-500'}`}
          >
            <MessageSquare size={20} />
            <span className="text-[10px] font-medium">Chat</span>
          </button>
        </div>
      </main>
    </div>
  );
};

export default COIApp;
