import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, FileText, Activity, MessageSquare, ChevronDown } from 'lucide-react';
import ChatWidget from '../../components/ChatWidget';
import Navbar from '../../components/Navbar';

// --- ICONOS SVG (Estilo Técnico/Minimalista) ---
const Icons = {
  Audit: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>,
  Simulate: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>,
  Network: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>,
  Alert: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>,
  Check: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
};

// --- DATOS SIMULADOS (Contratos Públicos) ---
const MOCK_CONTRACTS = [
  { id: 'LPN-2025-042', title: 'Construcción Viaducto Línea 3 Metro', amount: '$450,000,000', vendor: 'Consorcio Infraestructura Global', date: '2025-11-20', risk: 'low' },
  { id: 'ADQ-2025-118', title: 'Suministro de Tablets Educativas (Fase II)', amount: '$28,500,000', vendor: 'Tecnología Educativa S.A.', date: '2025-11-22', risk: 'high' },
  { id: 'SER-2025-099', title: 'Mantenimiento Flota Aérea Seguridad', amount: '$12,200,000', vendor: 'AeroServices Defense', date: '2025-11-23', risk: 'medium' },
  { id: 'LPN-2025-055', title: 'Servicio Limpieza Hospitalaria Red Norte', amount: '$5,400,000', vendor: 'Limpieza Total Corp.', date: '2025-11-24', risk: 'low' },
  { id: 'ADQ-2025-130', title: 'Adquisición Vacunas Campaña 2026', amount: '$18,900,000', vendor: 'BioPharma International', date: '2025-11-25', risk: 'low' },
];

export default function PSPLApp({ commission }) {
  const [activeTab, setActiveTab] = useState('audit'); // 'audit' | 'simulate'
  const [mobileView, setMobileView] = useState('workspace'); // 'workspace' | 'chat'
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [auditInput, setAuditInput] = useState('');
  const [auditResult, setAuditResult] = useState(null);
  const [isAuditing, setIsAuditing] = useState(false);

  const [policyDraft, setPolicyDraft] = useState('');
  const [simResult, setSimResult] = useState(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  // Función para auditar un contrato usando Polaris AI
  const runAudit = async () => {
    if (!auditInput.trim()) return;
    setIsAuditing(true);
    setAuditResult(null);
    try {
      const prompt = `Analiza críticamente el siguiente texto (borrador de resolución, contrato o política pública).
      
      Texto a analizar:
      "${auditInput}"
      
      Identifica:
      1. Vacíos legales o ambigüedades.
      2. Riesgos de corrupción o ineficiencia.
      3. Contradicciones con estándares internacionales.
      
      Devuelve un JSON con este formato: { "riskScore": number (0-100), "verdict": "string", "findings": ["string", "string", "string"] }`;

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          pregunta: prompt, 
          dominio: 'Public Strategy', 
          commission: 'pspl',
          modo: 'pspl' // Activa contexto_pspl.txt
        })
      });
      
      const data = await res.json();
      // Intentar parsear el JSON de la respuesta de texto de la IA (que a veces viene envuelta en markdown)
      let cleanJson = {};
      try {
        const text = data.respuesta || data.output || "";
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          cleanJson = JSON.parse(jsonMatch[0]);
        } else {
          // Fallback si la IA no devuelve JSON puro
          cleanJson = { riskScore: 50, verdict: "Análisis Textual", findings: [text] };
        }
      } catch (e) {
        cleanJson = { riskScore: 0, verdict: "Error de Análisis", findings: ["No se pudo procesar la respuesta de la IA."] };
      }
      setAuditResult(cleanJson);
    } catch (e) {
      console.error(e);
    } finally {
      setIsAuditing(false);
    }
  };

  // Función para simular política
  const runSimulation = async () => {
    if (!policyDraft.trim()) return;
    setIsSimulating(true);
    setSimResult(null);
    try {
      const prompt = `Simula el impacto de la siguiente política pública a 5 años. Sé crítico y realista.
      
      Política Propuesta: "${policyDraft}"
      
      Devuelve un análisis estructurado con: Impacto Fiscal, Aceptación Social y Riesgos Ocultos.`;

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          pregunta: prompt, 
          dominio: 'Public Strategy', 
          commission: 'pspl',
          modo: 'pspl' 
        })
      });
      const data = await res.json();
      setSimResult(data.respuesta || data.output);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <div className="h-screen bg-[#f8fafc] text-slate-800 font-sans selection:bg-indigo-500 selection:text-white overflow-hidden flex flex-col">
      <Navbar />
      
      {/* --- HEADER INSTITUCIONAL --- */}
      <header className="pt-20 pb-4 px-4 lg:px-6 bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-20 flex justify-between items-end shadow-sm">
        <div className="flex items-center gap-4">
          <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden text-slate-400">
            <Menu size={24} />
          </button>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center text-white font-bold">P</div>
              <h1 className="text-xl lg:text-2xl font-bold tracking-tight text-slate-900">
                POLARIS <span className="font-light text-slate-400">| PSPL</span>
              </h1>
            </div>
            <p className="text-[10px] lg:text-xs font-mono text-slate-500 uppercase tracking-widest pl-11 hidden sm:block">
              Public Strategy & Policy Lab — United Nations
            </p>
          </div>
        </div>
        <div className="flex gap-6 text-xs font-bold font-mono items-center hidden sm:flex">
          <button 
            onClick={() => setShowHelp(!showHelp)}
            className="text-slate-400 hover:text-indigo-600 transition-colors flex items-center gap-1"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            AYUDA
          </button>
          <div className="flex flex-col items-end">
            <span className="text-slate-400">SYSTEM STATUS</span>
            <span className="text-emerald-600 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              OPERATIONAL
            </span>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {showHelp && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-indigo-50 border-b border-indigo-100 overflow-hidden"
          >
            <div className="max-w-[1600px] mx-auto px-6 py-4 grid grid-cols-1 md:grid-cols-3 gap-8 text-sm text-slate-600">
              <div>
                <h4 className="font-bold text-indigo-900 mb-1 flex items-center gap-2"><Icons.Audit /> Análisis de Propuestas</h4>
                <p>Pega el texto de cualquier resolución, contrato o borrador de ley. La IA detectará vacíos legales, riesgos de corrupción y contradicciones lógicas.</p>
              </div>
              <div>
                <h4 className="font-bold text-indigo-900 mb-1 flex items-center gap-2"><Icons.Simulate /> Simulador Político</h4>
                <p>Escribe un borrador de ley o política pública. El motor predictivo estimará el impacto fiscal, la aceptación social y posibles efectos secundarios a 5 años.</p>
              </div>
              <div>
                <h4 className="font-bold text-indigo-900 mb-1 flex items-center gap-2">🤖 Asistente Estratégico</h4>
                <p>Usa el chat a la derecha para hacer preguntas libres sobre datos del estado, pedir resúmenes o solicitar asistencia técnica en tiempo real.</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-1 p-4 lg:p-6 flex lg:grid lg:grid-cols-[280px_1fr_380px] gap-6 overflow-hidden max-w-[1800px] mx-auto w-full relative">
        
        {/* MOBILE SIDEBAR OVERLAY */}
        {isSidebarOpen && (
            <div className="fixed inset-0 bg-black/50 z-50 lg:hidden backdrop-blur-sm" onClick={() => setIsSidebarOpen(false)} />
        )}

        {/* --- SIDEBAR DE NAVEGACIÓN --- */}
        <nav className={`
            fixed inset-y-0 left-0 z-50 w-72 bg-[#f8fafc] border-r border-slate-200 p-4 flex flex-col gap-2 transition-transform duration-300 lg:relative lg:translate-x-0 lg:w-auto lg:bg-transparent lg:border-none lg:p-0
            ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}>
          <div className="flex justify-between items-center mb-4 lg:hidden">
             <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Menú PSPL</h2>
             <button onClick={() => setIsSidebarOpen(false)} className="text-slate-400"><X size={20}/></button>
          </div>

          <NavButton 
            active={activeTab === 'audit'} 
            onClick={() => { setActiveTab('audit'); setMobileView('workspace'); setIsSidebarOpen(false); }}
            icon={<Icons.Audit />}
            label="Análisis de Propuestas"
            desc="Auditoría de resoluciones"
          />
          <NavButton 
            active={activeTab === 'simulate'} 
            onClick={() => { setActiveTab('simulate'); setMobileView('workspace'); setIsSidebarOpen(false); }}
            icon={<Icons.Simulate />}
            label="Simulador Político"
            desc="Impacto legislativo"
          />
          
          <div className="mt-auto bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-[10px] font-bold text-slate-400 uppercase mb-2">Alertas en Tiempo Real</div>
            <div className="space-y-2">
              <div className="flex items-start gap-2 text-xs">
                <span className="text-amber-500 mt-0.5"><Icons.Alert /></span>
                <span className="text-slate-600 leading-tight">Desvío detectado en partida presupuestaria #492 (Educación).</span>
              </div>
              <div className="flex items-start gap-2 text-xs">
                <span className="text-indigo-500 mt-0.5"><Icons.Network /></span>
                <span className="text-slate-600 leading-tight">Nueva red de proveedores fantasma identificada en región sur.</span>
              </div>
            </div>
          </div>
        </nav>

        {/* --- ÁREA DE TRABAJO PRINCIPAL --- */}
        <div className={`
            bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden relative flex-col min-w-0
            ${mobileView === 'workspace' ? 'flex flex-1' : 'hidden lg:flex lg:flex-1'}
        `}>
          <AnimatePresence mode="wait">
            
            {/* VISTA: AUDITORÍA */}
            {activeTab === 'audit' && (
              <motion.div 
                key="audit"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex-1 flex flex-col h-full p-4 lg:p-8 overflow-y-auto custom-scrollbar"
              >
                <div className="max-w-2xl mx-auto w-full flex flex-col h-full pb-20 lg:pb-0">
                  <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl mx-auto flex items-center justify-center mb-4">
                      <Icons.Audit />
                    </div>
                    <h2 className="text-xl lg:text-2xl font-bold text-slate-900">Análisis de Propuestas</h2>
                    <p className="text-sm lg:text-base text-slate-500 mt-2">
                      Herramienta de contra-inteligencia para detectar vacíos legales, riesgos ocultos y contradicciones.
                    </p>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-1 focus-within:ring-2 focus-within:ring-indigo-500 transition-all">
                    <textarea 
                      value={auditInput}
                      onChange={(e) => setAuditInput(e.target.value)}
                      placeholder="Pega aquí el texto de la resolución, cláusula o contrato que deseas auditar..."
                      className="w-full h-32 p-4 resize-none outline-none text-slate-700 placeholder:text-slate-300 text-sm"
                    />
                    <div className="bg-slate-50 p-2 flex flex-col sm:flex-row justify-between items-center rounded-b-lg border-t border-slate-100 gap-2">
                      <span className="text-xs text-slate-400 font-mono pl-2">AI MODEL: GEMINI-2.0-FLASH</span>
                      <button 
                        onClick={runAudit}
                        disabled={isAuditing || !auditInput}
                        className="w-full sm:w-auto bg-indigo-600 text-white px-6 py-2 rounded-lg text-sm font-bold hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                      >
                        {isAuditing ? 'Analizando...' : 'Ejecutar Análisis'}
                      </button>
                    </div>
                  </div>

                  {auditResult && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="mt-8 bg-white rounded-xl border border-slate-200 p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 shadow-sm"
                    >
                      <div className="col-span-1 flex flex-col items-center justify-center p-4 bg-slate-50 rounded-lg border border-slate-100">
                        <div className="text-xs font-bold text-slate-400 uppercase mb-2">Nivel de Riesgo</div>
                        <div className={`text-4xl font-black ${
                          auditResult.riskScore > 70 ? 'text-red-500' : auditResult.riskScore > 40 ? 'text-amber-500' : 'text-emerald-500'
                        }`}>
                          {auditResult.riskScore}%
                        </div>
                        <div className="text-xs font-bold mt-1 text-slate-600 text-center">{auditResult.verdict}</div>
                      </div>
                      <div className="col-span-1 sm:col-span-2">
                        <h4 className="text-xs font-bold text-slate-400 uppercase mb-2">Vulnerabilidades Detectadas</h4>
                        <ul className="space-y-2">
                          {auditResult.findings.map((f, i) => (
                            <li key={i} className="text-sm text-slate-700 flex items-start gap-2">
                              <span className="text-red-500 mt-1">⚠</span>
                              {f}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}

            {/* VISTA: SIMULADOR */}
            {activeTab === 'simulate' && (
              <motion.div 
                key="simulate"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex-1 flex flex-col h-full p-4 lg:p-8 overflow-y-auto custom-scrollbar"
              >
                <div className="max-w-2xl mx-auto w-full flex flex-col h-full pb-20 lg:pb-0">
                  <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl mx-auto flex items-center justify-center mb-4">
                      <Icons.Simulate />
                    </div>
                    <h2 className="text-xl lg:text-2xl font-bold text-slate-900">Simulador de Políticas</h2>
                    <p className="text-sm lg:text-base text-slate-500 mt-2">
                      Motor predictivo basado en IA para evaluar el impacto socioeconómico.
                    </p>
                  </div>

                  <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-1 focus-within:ring-2 focus-within:ring-indigo-500 transition-all">
                    <textarea 
                      value={policyDraft}
                      onChange={(e) => setPolicyDraft(e.target.value)}
                      placeholder="Escribe aquí el borrador de la ley o política..."
                      className="w-full h-32 p-4 resize-none outline-none text-slate-700 placeholder:text-slate-300 text-sm"
                    />
                    <div className="bg-slate-50 p-2 flex flex-col sm:flex-row justify-between items-center rounded-b-lg border-t border-slate-100 gap-2">
                      <span className="text-xs text-slate-400 font-mono pl-2">AI MODEL: GEMINI-2.0-FLASH</span>
                      <button 
                        onClick={runSimulation}
                        disabled={isSimulating || !policyDraft}
                        className="w-full sm:w-auto bg-indigo-600 text-white px-6 py-2 rounded-lg text-sm font-bold hover:bg-indigo-700 disabled:opacity-50 transition-colors"
                      >
                        {isSimulating ? 'Simulando...' : 'Generar Proyección'}
                      </button>
                    </div>
                  </div>

                  {simResult && (
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-8 bg-slate-50 rounded-xl border border-slate-200 p-6 overflow-y-auto flex-1 custom-scrollbar"
                    >
                      <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                        <Icons.Check /> Informe de Impacto Proyectado
                      </h3>
                      <div className="prose prose-sm prose-slate max-w-none">
                        <div className="whitespace-pre-wrap text-slate-600 leading-relaxed">
                          {simResult}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* --- PANEL DERECHO (CHAT CONTEXTUAL) --- */}
        <div className={`
            flex-col gap-4 h-full
            ${mobileView === 'chat' ? 'flex flex-1' : 'hidden lg:flex lg:w-[380px]'}
        `}>
          {/* TARJETA DE INTELIGENCIA DE DEBATE */}
          <div className="bg-slate-900 rounded-2xl p-6 text-white shadow-xl shadow-slate-900/20 relative overflow-hidden flex flex-col transition-all duration-500 shrink-0">
            {/* Decoración de fondo */}
            <div className="absolute -right-6 -top-6 opacity-10 rotate-12">
              <svg className="w-40 h-40" fill="currentColor" viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>
            </div>
            
            <div className="relative z-10 flex-1 flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="text-[10px] font-bold text-indigo-400 mb-1 tracking-widest uppercase">Estrategia de Debate</div>
                  <h3 className="text-xl font-bold text-white leading-tight">
                    {auditResult ? "Análisis Completado" : simResult ? "Proyección Lista" : "Centro de Mando"}
                  </h3>
                </div>
                <div className={`w-2.5 h-2.5 rounded-full shadow-[0_0_10px_currentColor] ${auditResult || simResult ? 'bg-emerald-500 text-emerald-500 animate-pulse' : 'bg-slate-600 text-slate-600'}`}></div>
              </div>

              {/* CONTENIDO DINÁMICO */}
              <div className="flex-1">
                {!auditResult && !simResult && (
                  <div className="text-slate-400 text-sm flex flex-col gap-3 h-full justify-center">
                    <p className="leading-relaxed">
                      Sistema en espera. Utiliza las herramientas para generar inteligencia.
                    </p>
                  </div>
                )}

                {auditResult && (
                  <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-4">
                    <div className={`p-3 rounded-lg border ${auditResult.riskScore > 50 ? 'bg-red-500/10 border-red-500/30' : 'bg-emerald-500/10 border-emerald-500/30'}`}>
                      <div className="text-[10px] font-bold uppercase opacity-70 mb-1">Postura Recomendada</div>
                      <div className={`text-lg font-black tracking-tight ${auditResult.riskScore > 50 ? 'text-red-400' : 'text-emerald-400'}`}>
                        {auditResult.riskScore > 50 ? "RECHAZAR / ENMENDAR" : "APOYAR PROPUESTA"}
                      </div>
                    </div>
                  </div>
                )}

                {simResult && (
                  <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-4">
                    <div className="bg-indigo-500/10 border border-indigo-500/30 p-3 rounded-lg">
                      <div className="text-[10px] font-bold uppercase opacity-70 mb-1">Estado de la Simulación</div>
                      <div className="text-lg font-black text-indigo-400 tracking-tight">PROYECCIÓN GENERADA</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col mb-20 lg:mb-0">
            <div className="p-3 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
              <span className="text-xs font-bold text-slate-500 uppercase">Asistente Estratégico</span>
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="Online"></div>
            </div>
            <div className="flex-1 relative bg-slate-50/30">
              {/* ChatWidget embebido con estilo personalizado */}
              <div className="absolute inset-0">
                <ChatWidget 
                  initialSystem="Eres el asistente experto del PSPL (Public Strategy & Policy Lab). Tu misión es ayudar a los delegados a interpretar datos complejos, redactar borradores de leyes y auditar cuentas públicas. Sé breve, directo y profesional. Usa terminología gubernamental."
                  mode="pspl"
                  domain="Public Strategy"
                  compact={true} 
                />
              </div>
            </div>
          </div>
        </div>

      </main>

      {/* MOBILE BOTTOM NAV */}
      <div className="lg:hidden bg-white border-t border-slate-200 flex justify-around items-center pb-safe pt-2 h-16 fixed bottom-0 w-full z-50 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
        <button 
          onClick={() => { setActiveTab('audit'); setMobileView('workspace'); }}
          className={`flex flex-col items-center p-2 ${activeTab === 'audit' && mobileView === 'workspace' ? 'text-indigo-600' : 'text-slate-400'}`}
        >
          <FileText size={20} />
          <span className="text-[10px] font-bold mt-1">AUDITORÍA</span>
        </button>
        <button 
          onClick={() => { setActiveTab('simulate'); setMobileView('workspace'); }}
          className={`flex flex-col items-center p-2 ${activeTab === 'simulate' && mobileView === 'workspace' ? 'text-indigo-600' : 'text-slate-400'}`}
        >
          <Activity size={20} />
          <span className="text-[10px] font-bold mt-1">SIMULADOR</span>
        </button>
        <button 
          onClick={() => setMobileView('chat')}
          className={`flex flex-col items-center p-2 ${mobileView === 'chat' ? 'text-indigo-600' : 'text-slate-400'}`}
        >
          <MessageSquare size={20} />
          <span className="text-[10px] font-bold mt-1">ASISTENTE</span>
        </button>
      </div>
    </div>
  );
}

// --- COMPONENTES AUXILIARES ---

function Tooltip({ children, text }) {
  return (
    <div className="group relative flex items-center">
      {children}
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block w-max max-w-xs bg-slate-800 text-white text-xs rounded py-1 px-2 z-50 shadow-lg">
        {text}
        <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-800"></div>
      </div>
    </div>
  );
}

function NavButton({ active, onClick, icon, label, desc }) {
  return (
    <button 
      onClick={onClick}
      className={`p-4 rounded-xl text-left transition-all duration-200 border group ${
        active 
          ? 'bg-white border-indigo-500 shadow-lg shadow-indigo-100 ring-1 ring-indigo-500 z-10' 
          : 'bg-transparent border-transparent hover:bg-white hover:border-slate-200 hover:shadow-sm'
      }`}
    >
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${
          active ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500 group-hover:bg-indigo-50 group-hover:text-indigo-600'
        }`}>
          {icon}
        </div>
        <div>
          <div className={`font-bold text-sm ${active ? 'text-indigo-900' : 'text-slate-700'}`}>{label}</div>
          <div className="text-xs text-slate-500">{desc}</div>
        </div>
      </div>
    </button>
  );
}

function Metric({ label, value, color }) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1 text-indigo-100">
        <span>{label}</span>
        <span className="font-bold text-white">{value}</span>
      </div>
      <div className="h-1.5 bg-indigo-950/50 rounded-full overflow-hidden">
        <div className={`h-full ${color}`} style={{ width: value }}></div>
      </div>
    </div>
  );
}
