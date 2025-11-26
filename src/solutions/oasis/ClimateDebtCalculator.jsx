import React, { useState } from 'react';

export default function ClimateDebtCalculator() {
  const [params, setParams] = useState({
    gdpLoss: 15, // % of GDP lost annually
    populationDisplaced: 2000, // people
    infrastructureDamage: 50, // million USD
    culturalHeritageLoss: 100, // arbitrary units / million USD valuation
    years: 10
  });

  const [result, setResult] = useState(null);

  const calculate = () => {
    // A simple "revolutionary" formula for demonstration
    // Base Cost = Infra + (Pop * $50k relocation)
    // Multiplier = (1 + GDP_Loss/100)^Years
    // Total = Base * Multiplier + Cultural
    
    const baseCost = params.infrastructureDamage * 1000000 + (params.populationDisplaced * 50000);
    const multiplier = Math.pow((1 + params.gdpLoss / 100), params.years);
    const total = (baseCost * multiplier) + (params.culturalHeritageLoss * 1000000);
    
    setResult(total);
  };

  return (
    <div className="h-full p-6 bg-[#001233] text-cyan-100 overflow-y-auto">
      <h2 className="text-xl font-bold text-white mb-6 border-b border-cyan-500/30 pb-2">
        CALCULADORA DE DEUDA CLIMÁTICA (MECANISMO DE VARSOVIA)
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="bg-[#001845] p-4 rounded border border-cyan-500/20">
            <label className="block text-xs font-bold text-cyan-400 mb-2">PÉRDIDA ANUAL PIB (%)</label>
            <input 
              type="range" min="0" max="50" 
              value={params.gdpLoss} 
              onChange={e => setParams({...params, gdpLoss: parseInt(e.target.value)})}
              className="w-full accent-cyan-500"
            />
            <div className="text-right font-mono text-lg">{params.gdpLoss}%</div>
          </div>

          <div className="bg-[#001845] p-4 rounded border border-cyan-500/20">
            <label className="block text-xs font-bold text-cyan-400 mb-2">POBLACIÓN DESPLAZADA</label>
            <input 
              type="number" 
              value={params.populationDisplaced} 
              onChange={e => setParams({...params, populationDisplaced: parseInt(e.target.value)})}
              className="w-full bg-transparent border-b border-cyan-500/50 focus:outline-none font-mono text-lg"
            />
          </div>

          <div className="bg-[#001845] p-4 rounded border border-cyan-500/20">
            <label className="block text-xs font-bold text-cyan-400 mb-2">DAÑO INFRAESTRUCTURA (M USD)</label>
            <input 
              type="number" 
              value={params.infrastructureDamage} 
              onChange={e => setParams({...params, infrastructureDamage: parseInt(e.target.value)})}
              className="w-full bg-transparent border-b border-cyan-500/50 focus:outline-none font-mono text-lg"
            />
          </div>

          <button 
            onClick={calculate}
            className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded shadow-[0_0_15px_rgba(8,145,178,0.5)] transition-all"
          >
            CALCULAR REPARACIONES
          </button>
        </div>

        <div className="flex flex-col justify-center items-center bg-[#001845]/50 rounded border border-cyan-500/10 p-8">
          {result !== null ? (
            <div className="text-center animate-pulse">
              <div className="text-sm text-cyan-400 mb-2">DEUDA TOTAL ESTIMADA</div>
              <div className="text-4xl md:text-5xl font-bold text-white font-mono tracking-tighter">
                ${(result / 1000000).toFixed(2)} M
              </div>
              <div className="text-xs text-cyan-600 mt-4 max-w-xs mx-auto">
                *Cálculo basado en proyección compuesta de pérdida económica y valoración de activos no económicos según Art. 8 del Acuerdo de París.
              </div>
            </div>
          ) : (
            <div className="text-cyan-500/30 text-center">
              <div className="text-6xl mb-4">∑</div>
              <div>INGRESE PARÁMETROS PARA ESTIMACIÓN</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
