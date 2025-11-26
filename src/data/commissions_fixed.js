// Clean, fixed commissions list — CEAP first (used to avoid corrupted file issues).
const commissions = [
  {
    id: 'ceap',
    name: 'CEAP',
    logo: '📊',
    color: 'from-emerald-700 to-teal-400',
    topic: 'Gobernanza multinivel y coordinación intergubernamental para mitigar riesgos emergentes.',
    level: 'Avanzado',
    documents: [ { title: 'Contexto Polaris (CEAP)', href: '/assets/documents/ceap/contexto_polaris.txt' } ]
  },
  { id: 'oasis', name: 'OASIS', logo: '🌊', color: 'from-blue-800 to-cyan-400', topic: 'Adaptación climática y pérdidas y daños', level: 'Intermedio-Avanzado' },
  { id: 'foromayores', name: 'Foro de Alcaldes', logo: '🏙️', color: 'from-sky-800 to-indigo-500', topic: 'Ciudades inteligentes', level: 'Intermedio' },
  { id: 'csw', name: 'CSW', logo: '♀️', color: 'from-pink-800 to-rose-400', topic: 'Protección de mujeres y niñas', level: 'Avanzado' },
  { id: 'peacebuilding', name: 'Peacebuilding Commission', logo: '🕊️', color: 'from-emerald-700 to-cyan-400', topic: 'Reconciliación y estabilidad', level: 'Avanzado' },
  { id: 'csnu-extremo', name: 'CSNU-Extremo', logo: '⚔️', color: 'from-gray-900 to-red-600', topic: 'Seguridad regional', level: 'Avanzado' },
  { id: 'cij', name: 'CIJ', logo: '⚖️', color: 'from-slate-800 to-indigo-500', topic: 'Derecho internacional', level: 'Avanzado' },
  { id: 'carp', name: 'CARP', logo: '🛡️', color: 'from-blue-800 to-sky-400', topic: 'Reforma policial', level: 'Intermedio-Avanzado' },
  { id: 'segunda', name: 'Segunda Comisión', logo: '💼', color: 'from-indigo-800 to-cyan-400', topic: 'Asuntos económicos y financieros', level: 'Intermedio-Avanzado' },
  { id: 'onuturismo', name: 'ONU Turismo', logo: '🌴', color: 'from-yellow-700 to-amber-400', topic: 'Turismo sostenible', level: 'Intermedio' },
  { id: 'tercera', name: 'Tercera Comisión', logo: '🌍', color: 'from-amber-700 to-rose-400', topic: 'Asuntos sociales y culturales', level: 'Intermedio' },
  { id: 'publiclab', name: 'Public Strategy and Policy Lab', logo: '🧭', color: 'from-indigo-700 to-sky-400', topic: 'Innovación en gobernanza', level: 'Intermedio-Avanzado' },
  { id: 'oms', name: 'OMS', logo: '🩺', color: 'from-green-800 to-emerald-400', topic: 'Soberanía sanitaria global y respuesta multilateral ante pandemias', level: 'Intermedio' }
]

export default commissions
