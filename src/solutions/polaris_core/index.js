// Lightweight local simulators for Polaris modules.
// These are stubs to prototype UI and behavior before connecting the Gemini proxy.

export async function simulateClimateLedger(commission, context = {}){
  // Simulate auditing pledged funds vs delivered funds
  await new Promise(r => setTimeout(r, 600));
  const pledged = 1200; // millions (simulated)
  const delivered = 820; // millions (simulated)
  const gap = pledged - delivered;
  return {
    module: 'Climate Ledger',
    summary: `Auditoría rápida de compromisos climáticos para ${commission.name}`,
    assumptions: ['Datos de promesas tomados del registro público hipotético', 'Tipo de cambio y periodos estándar aplicados'],
    result: `Pledged: $${pledged}M, Delivered: $${delivered}M, Gap: $${gap}M`,
    recommendations: [`Solicitar conciliación inmediata por $${gap}M`, 'Priorizar proyectos de adaptación en PEID con criterios de impacto']
  }
}

export async function simulateWarGame(commission, context = {}){
  await new Promise(r => setTimeout(r, 700));
  const riskScore = Math.floor(Math.random()*100);
  return {
    module: 'War-Game Simulator',
    summary: `Simulación rápida de escenario crítico para ${commission.name}`,
    assumptions: ['Escenario base: interrupción logística regional', 'Horizonte: 30 días'],
    result: `Riesgo estimado (0-100): ${riskScore}`,
    recommendations: riskScore>60 ? ['Activación de canales de coordinación multinivel', 'Evaluar despliegue de asistencia humanitaria'] : ['Monitoreo continuo y verificación de indicadores']
  }
}

export async function simulateTrustBridge(commission, context = {}){
  await new Promise(r => setTimeout(r, 500));
  return {
    module: 'Trust Bridge',
    summary: `Chequeo de coherencia y trazabilidad para ${commission.name}`,
    assumptions: ['Se dispone de logs de transacciones y acuerdos básicos'],
    result: `Integridad verificada en 87% de las entradas muestreadas` ,
    recommendations: ['Reforzar auditorías en nodos con >10% de discrepancias', 'Habilitar control de acceso granular para datos sensibles']
  }
}

export async function runAll(commission, context = {}){
  const a = await simulateClimateLedger(commission, context);
  const b = await simulateWarGame(commission, context);
  const c = await simulateTrustBridge(commission, context);
  return [a,b,c];
}

export default {
  simulateClimateLedger,
  simulateWarGame,
  simulateTrustBridge,
  runAll
}
