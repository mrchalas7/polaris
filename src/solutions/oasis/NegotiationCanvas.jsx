import React, { useState, useEffect, useRef } from 'react';
import MarkdownRenderer from '../../components/MarkdownRenderer';

export default function NegotiationCanvas({ activeIsland, onUpdate }) {
  const [draft, setDraft] = useState(`
# BORRADOR DE POSICIÓN CONJUNTA AOSIS (COP30)
## Artículo 8: Pérdidas y Daños

1. La Conferencia de las Partes decide operacionalizar el Fondo de Pérdidas y Daños con efecto inmediato.
2. Se reconoce la necesidad de financiación adicional, predecible y adecuada.
3. ...
`);

  const [analysis, setAnalysis] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const analyzeText = async () => {
    setIsAnalyzing(true);
    setAnalysis(null); // Reset previous analysis
    try {
      // Direct connection to backend to avoid proxy issues without restart
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pregunta: `Analiza este borrador de negociación para la COP30 desde la perspectiva de AOSIS. Identifica debilidades, sugiere lenguaje más fuerte (vinculante) y estima el impacto financiero. Texto: ${draft}`,
          dominio: "OASIS Negotiation Strategy",
          commission: "oasis",
          modo: "Analista Legal Senior"
        })
      });
      
      if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
      
      const data = await response.json();
      if (data.error) throw new Error(data.error);
      
      if (!data.respuesta) throw new Error("La IA no devolvió ninguna respuesta.");

      setAnalysis(data.respuesta);
      if(onUpdate) onUpdate(data.respuesta);
    } catch (e) {
      console.error("Error en análisis:", e);
      alert(`Error al conectar con el estratega: ${e.message}\n\nAsegúrate de que el servidor backend (puerto 5003) esté corriendo.`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#001233] border-r border-cyan-500/20">
      {/* Toolbar */}
      <div className="h-16 border-b border-cyan-500/20 flex items-center px-6 gap-4 bg-[#023e8a]/10">
        <div className="mr-auto">
          <h2 className="text-sm font-bold text-cyan-400 uppercase tracking-wider">Editor de Tratados</h2>
          <p className="text-[10px] text-cyan-600">Redacta cláusulas y verifica su impacto legal</p>
        </div>
        
        <button 
          onClick={analyzeText}
          disabled={isAnalyzing}
          className={`px-4 py-2 text-xs font-bold rounded flex items-center gap-2 transition-all shadow-lg ${
            isAnalyzing 
              ? 'bg-cyan-900 text-cyan-500 cursor-wait' 
              : 'bg-cyan-600 hover:bg-cyan-500 text-white hover:shadow-cyan-500/50'
          }`}
        >
          {isAnalyzing ? <span className="animate-spin">↻</span> : <span>⚡</span>}
          {isAnalyzing ? 'ANALIZANDO...' : 'EJECUTAR ANÁLISIS LEGAL'}
        </button>
      </div>

      {/* Editor Area */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Text Input */}
        <div className="flex-1 p-6 relative flex flex-col">
          <label className="text-xs font-bold text-cyan-500 mb-2 block">BORRADOR DE TEXTO (INPUT)</label>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Escribe aquí el texto del tratado o la propuesta de negociación..."
            className="flex-1 w-full bg-[#001845] text-cyan-100 font-mono text-sm p-4 rounded border border-cyan-500/20 focus:border-cyan-400 focus:outline-none resize-none leading-relaxed shadow-inner"
            spellCheck="false"
          />
          <div className="text-right mt-2 text-[10px] text-cyan-600 font-mono">
            {draft.length} CARACTERES
          </div>
        </div>

        {/* AI Analysis Panel */}
        <div className={`w-full md:w-1/2 border-l border-cyan-500/20 bg-[#000a1a]/50 flex flex-col transition-all ${!analysis ? 'opacity-50' : 'opacity-100'}`}>
          <div className="p-4 border-b border-cyan-500/10 bg-cyan-900/10 flex justify-between items-center">
            <span className="text-xs font-bold text-white">ANÁLISIS ESTRATÉGICO (OUTPUT)</span>
            {analysis && <button onClick={() => setAnalysis(null)} className="text-cyan-500 hover:text-white text-xs">LIMPIAR</button>}
          </div>
          <div className="flex-1 overflow-y-auto p-6 text-xs text-cyan-200/90 font-mono leading-relaxed">
            {analysis ? (
              <MarkdownRenderer text={analysis} />
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-cyan-500/30">
                <div className="text-4xl mb-2">⚖️</div>
                <p className="text-center max-w-xs">
                  El análisis de fortalezas, debilidades y sugerencias de redacción aparecerá aquí tras ejecutar el análisis.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
