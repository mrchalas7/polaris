// commissions canonical list — CEAP (id: 'ceap') MUST be first.
// Minimal, valid JS to avoid parser errors.
const commissions = [
  {
    id: 'ceap',
    name: 'CEAP',
    logo: '📊',
    color: 'from-emerald-700 to-teal-400',
    topic: 'Gobernanza multinivel y coordinación intergubernamental como pilares para mitigar riesgos emergentes: biotecnología, ciberseguridad y amenazas híbridas.',
    level: 'Avanzado',
    documents: [ { title: 'Contexto Polaris (CEAP)', href: '/assets/documents/ceap/contexto_polaris.txt' } ],
    problem: "La velocidad de la innovación tecnológica ha superado la capacidad de regulación de los estados. Las amenazas híbridas operan en zonas grises legales, dejando a las naciones vulnerables ante ataques que no son ni guerra ni paz.",
    solution: "Polaris CEAP despliega una red neuronal de vigilancia legislativa que anticipa riesgos biotecnológicos y cibernéticos antes de que se materialicen, coordinando respuestas instantáneas entre múltiples niveles de gobierno.",
    features: [
      { icon: "🧬", title: "Bio-Vigilancia", desc: "Detección temprana de patógenos sintéticos y amenazas biológicas." },
      { icon: "🔐", title: "Ciber-Defensa", desc: "Protección de infraestructuras críticas contra ataques estatales." },
      { icon: "🤝", title: "Nexo Federal", desc: "Protocolos de respuesta unificada entre agencias dispares." }
    ],
    conflictImg: "https://images.unsplash.com/photo-1530595467537-0b5996c41f2d?w=800&auto=format&fit=crop"
  },
  { 
    id: 'ag2', 
    name: 'AG2', 
    logo: '💼', 
    color: 'from-indigo-800 to-cyan-400', 
    topic: 'Comercio internacional y tensiones geopolíticas: Análisis del impacto de sanciones de EE.UU., China y Rusia sobre países en vías de desarrollo y la interrupción de la cadena de suministros.', 
    level: 'Intermedio-Avanzado',
    problem: "La guerra económica global ha convertido el comercio en un arma. Las sanciones unilaterales y la volatilidad de los mercados están asfixiando a las economías emergentes, creando crisis de suministro que desestabilizan regiones enteras.",
    solution: "Polaris AG2 utiliza algoritmos de modelado financiero para rediseñar rutas comerciales en tiempo real, eludiendo bloqueos geopolíticos y garantizando la soberanía económica mediante sistemas de intercambio descentralizados.",
    features: [
      { icon: "📉", title: "Anti-Bloqueo", desc: "Rutas comerciales alternativas generadas por IA." },
      { icon: "💱", title: "Forex Dinámico", desc: "Cobertura automática contra fluctuaciones monetarias." },
      { icon: "🚢", title: "Logística IA", desc: "Optimización de cadenas de suministro en zonas de conflicto." }
    ],
    conflictImg: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&auto=format&fit=crop"
  },
  { 
    id: 'csnu-extremo', 
    name: 'CSNU-Extremo', 
    logo: '⚔️', 
    color: 'from-gray-900 to-red-600', 
    topic: 'I. Corredores Militares Israelies en la Franja de Gaza: Fragmentación Territorial у Escalada de Tensiones en Oriente Medio. II. Yemen y seguridad marítima en el Mar Rojo. III. Haití: Revisión del mandato de la MSSM. IV. Repercusiones del acuerdo militar saudí-pakistaní.', 
    level: 'Avanzado',
    problem: "El Consejo de Seguridad está paralizado por el veto mientras los conflictos se multiplican. Desde Gaza hasta el Mar Rojo, la falta de acción decisiva está costando miles de vidas y amenazando la seguridad global.",
    solution: "Polaris CSNU-Extremo rompe el estancamiento diplomático mediante simulaciones de conflicto de alta fidelidad que obligan a las potencias a confrontar las consecuencias de su inacción, generando hojas de ruta vinculantes para la paz inmediata.",
    features: [
      { icon: "💣", title: "Simulación Bélica", desc: "Proyección de bajas y daños colaterales en tiempo real." },
      { icon: "🕊️", title: "Paz Forzada", desc: "Generación automática de tratados de alto el fuego." },
      { icon: "🗺️", title: "Mapeo Táctico", desc: "Visualización 3D de corredores humanitarios seguros." }
    ],
    conflictImg: "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?w=800&auto=format&fit=crop"
  },
  { 
    id: 'carp', 
    name: 'CARP', 
    logo: '🛡️', 
    color: 'from-blue-800 to-sky-400', 
    topic: 'Reforma, modernización y profesionalización operativa у administrativa de la Policía Nacional: Uso de la fuerza, protección de derechos humanos, capacitación y rendición de cuentas.', 
    level: 'Intermedio-Avanzado',
    problem: "Las fuerzas de seguridad han perdido la confianza pública debido a la corrupción y el abuso de poder. La delincuencia evoluciona más rápido que la policía, creando un vacío de autoridad que es llenado por el crimen organizado.",
    solution: "Polaris CARP implementa protocolos de transparencia algorítmica y entrenamiento en realidad virtual para reformar las fuerzas policiales desde la raíz, garantizando la seguridad ciudadana sin sacrificar los derechos humanos.",
    features: [
      { icon: "👮", title: "Reforma Digital", desc: "Auditoría continua de procedimientos policiales." },
      { icon: "👁️", title: "Bodycam AI", desc: "Análisis automático de interacciones con civiles." },
      { icon: "⚖️", title: "Justicia Interna", desc: "Sistemas de denuncia anónima y protección de testigos." }
    ],
    conflictImg: "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?w=800&auto=format&fit=crop"
  },
  { 
    id: 'cij', 
    name: 'CIJ', 
    logo: '⚖️', 
    color: 'from-amber-800 to-slate-600', 
    topic: 'Situación de Derechos Humanos en Nicaragua: Crímenes de Lesa Humanidad y Desmantelamiento del Estado de Derecho', 
    level: 'Avanzado',
    problem: "La impunidad se ha institucionalizado. Los regímenes autoritarios desmantelan el estado de derecho y cometen crímenes de lesa humanidad a plena luz del día, confiando en la lentitud de la justicia internacional.",
    solution: "Polaris CIJ digitaliza la evidencia forense y automatiza la construcción de casos legales irrefutables, acelerando los juicios internacionales y asegurando que ningún crimen quede sin castigo, sin importar el poder del perpetrador.",
    features: [
      { icon: "📂", title: "Evidencia Digital", desc: "Blockchain para la cadena de custodia de pruebas." },
      { icon: "⚖️", title: "Juicio Rápido", desc: "Asistentes legales IA para redacción de sentencias." },
      { icon: "🌍", title: "Jurisdicción Universal", desc: "Coordinación global para la captura de criminales." }
    ],
    conflictImg: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=800&auto=format&fit=crop"
  },
  { 
    id: 'publiclab', 
    name: 'Public Strategy and Policy Lab', 
    logo: '🧭', 
    color: 'from-indigo-700 to-sky-400', 
    topic: 'Innovación y tecnología en la gobernanza: enfoques estratégicos para combatir la corrupción, mejorar la eficiencia del gasto público y fortalecer la confianza ciudadana.', 
    level: 'Intermedio-Avanzado',
    problem: "El sector público opera con herramientas del siglo XX para problemas del siglo XXI. La ineficiencia y la opacidad en el gasto público están erosionando los cimientos de la democracia.",
    solution: "Polaris PSPL es el cerebro digital del estado moderno. Audita cada centavo en tiempo real y simula el impacto de cada ley antes de su aprobación, creando una administración pública a prueba de fallos y corrupción.",
    features: [
      { icon: "🧠", title: "Cerebro Estatal", desc: "Centralización de datos para decisiones informadas." },
      { icon: "💸", title: "Auditoría Real", desc: "Rastreo de fondos públicos en tiempo real." },
      { icon: "⚡", title: "Simulación Legislativa", desc: "Predicción de impacto de leyes antes de su aprobación." }
    ],
    conflictImg: "https://images.unsplash.com/photo-1484291470158-b8f8d608850d?w=800&auto=format&fit=crop"
  },
  { 
    id: 'oasis', 
    name: 'OASIS', 
    logo: '🌊', 
    color: 'from-blue-800 to-cyan-400', 
    topic: 'Construcción de la posición conjunta de AOSIS para la COP30: Adaptación y Pérdidas y Daños, dos demandas para la supervivencia insular de los PEID.', 
    level: 'Intermedio-Avanzado',
    problem: "Las pequeñas islas enfrentan una amenaza existencial inmediata. Mientras las grandes potencias debaten objetivos a largo plazo, el aumento del nivel del mar y los eventos climáticos extremos están borrando naciones enteras del mapa hoy.",
    solution: "Polaris OASIS no es solo una herramienta de monitoreo, es un motor de negociación asimétrica. Provee datos satelitales irrefutables y argumentos legales vinculantes para exigir reparaciones financieras y acción climática inmediata.",
    features: [
      { icon: "🌊", title: "Monitor SLR", desc: "Rastreo satelital del aumento del nivel del mar en tiempo real." },
      { icon: "⚖️", title: "Justicia Climática", desc: "Cálculo automático de deuda climática y reparaciones." },
      { icon: "🏛️", title: "Estrategia COP", desc: "Generación de borradores de tratados y cláusulas vinculantes." }
    ],
    conflictImg: "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=800&auto=format&fit=crop"
  },
  { 
    id: 'foromayores', 
    name: 'Foro de Alcaldes', 
    logo: '🏙️', 
    color: 'from-sky-800 to-indigo-500', 
    topic: 'La transformación digital en la gestión local: oportunidades y desafíos de las ciudades inteligentes para mejorar la calidad de vida urbana.', 
    level: 'Intermedio',
    problem: "Los alcaldes toman decisiones complejas a ciegas. La falta de datos predictivos lleva a políticas fallidas, crisis mal gestionadas y una desconexión creciente con las necesidades reales de los ciudadanos.",
    solution: "Polaris Urban Nexus es el 'Sistema Operativo' de la ciudad. Un gemelo digital que permite simular el impacto de políticas antes de aprobarlas y gestionar crisis en tiempo real desde un centro de comando unificado.",
    features: [
      { icon: "🧪", title: "Policy Lab", desc: "Entorno de pruebas (Sandbox) para simular futuros alternativos y predecir consecuencias de leyes antes de aprobarlas." },
      { icon: "🚨", title: "War Room", desc: "Gestión de crisis y asignación de recursos en tiempo real." },
      { icon: "📊", title: "Vital Signs", desc: "Tablero de métricas de calidad de vida urbana." }
    ],
    conflictImg: "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=800&auto=format&fit=crop"
  },
  { 
    id: 'csw', 
    name: 'CSW', 
    logo: '⚖️', 
    color: 'from-purple-900 to-pink-600', 
    topic: 'Fortalecimiento del marco legal para protección de niñas, adolescentes у mujeres en situaciones de conflicto; enfocado en detener los crímenes humanitarios cometidos en Gaza/Israel.', 
    level: 'Avanzado',
    problem: "La impunidad en zonas de guerra y la falta de documentación forense inmediata dejan a mujeres y niñas desprotegidas ante crímenes sistemáticos. El derecho internacional existe, pero su aplicación es lenta e ineficaz.",
    solution: "Polaris Aegis actúa como un 'Fiscal Digital' autónomo. Monitorea incidentes en tiempo real, los cruza automáticamente con el Derecho Internacional Humanitario y redacta resoluciones de protección instantáneas listas para el Consejo de Seguridad.",
    features: [
      { icon: "⚖️", title: "Fiscalía AI", desc: "Análisis jurídico automático de incidentes de guerra." },
      { icon: "📜", title: "Legislación", desc: "Redacción instantánea de resoluciones y mandatos." },
      { icon: "🛡️", title: "Escudo", desc: "Mapeo de violaciones al IV Convenio de Ginebra." }
    ],
    conflictImg: "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=800&auto=format&fit=crop"
  },
  { 
    id: 'peacebuilding', 
    name: 'Peacebuilding Commission', 
    logo: '🕊️', 
    color: 'from-emerald-700 to-cyan-400', 
    topic: 'Plataforma de Estabilización Regional: Simulación avanzada de conflictos en Medio Oriente y África Oriental mediante análisis de interdependencia de recursos y diplomacia algorítmica.', 
    level: 'Avanzado',
    problem: "La diplomacia tradicional es ciega ante la complejidad sistémica de los conflictos modernos. En regiones como Yemen o el Valle del Jordán, la escasez de agua y energía detona ciclos de violencia que los tratados convencionales no pueden predecir ni contener.",
    solution: "Polaris Peace Room despliega un Globo Digital Interactivo que monitorea en tiempo real zonas críticas (Yemen, Cuerno de África, Valle del Jordán). Utiliza IA para modelar el nexo Agua-Energía-Alimentos y calcular 'Equilibrios de Nash' para acuerdos de paz sostenibles.",
    features: [
      { icon: "🌍", title: "Globo Táctico 3D", desc: "Navegación inmersiva por zonas de conflicto activas con datos en tiempo real." },
      { icon: "💧", title: "Simulación Nexus", desc: "Modelado predictivo de crisis por escasez de recursos (Agua-Energía-Alimentos)." },
      { icon: "🤖", title: "Diplomacia AI", desc: "Algoritmos de Teoría de Juegos que generan hojas de ruta para la paz." }
    ],
    conflictImg: "https://images.unsplash.com/photo-1488085061387-422e29b40080?w=800&auto=format&fit=crop"
  },

  { 
    id: 'onu_turismo', 
    name: 'ONU Turismo', 
    logo: '🛰️', 
    color: 'from-[#001529] to-[#d4af37]', 
    topic: 'El turismo como plataforma de innovación tecnológica, social y ambiental en la era digital: retos para la sostenibilidad económica, la cooperación internacional y la competitividad global.', 
    level: 'Avanzado - Experimental',
    problem: "El turismo masivo está erosionando los ecosistemas y culturas que lo sustentan. La gestión actual es reactiva y fragmentada, incapaz de equilibrar el crecimiento económico con la preservación planetaria.",
    solution: "Polaris T-OS (Tourism Operating System) es la primera plataforma de gestión planetaria para el turismo. Integra datos satelitales, IA predictiva y modelos económicos para orquestar flujos turísticos en armonía con la capacidad de carga de la Tierra.",
    features: [
      { icon: "🌐", title: "Orbital Flow", desc: "Visualización y redirección de flujos turísticos en tiempo real." },
      { icon: "⚖️", title: "Eco-Balance", desc: "Algoritmos de compensación automática de huella de carbono." },
      { icon: "🏛️", title: "Heritage Shield", desc: "Protección predictiva de sitios patrimoniales mediante sensores IoT." }
    ],
    conflictImg: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800&auto=format&fit=crop"
  },
  { 
    id: 'ag3', 
    name: 'AG3 - Tercera Comisión', 
    logo: '🧠', 
    color: 'from-purple-900 to-indigo-600', 
    topic: 'Rol de la Cooperación Internacional en la Formulación de Estrategias Educativas Híbridas para Prevenir la Radicalización Violenta y la Desinformación Digital en Contextos de Vulnerabilidad.', 
    level: 'Avanzado - Cyber-Social',
    problem: "La guerra cognitiva es la nueva frontera. Actores maliciosos utilizan la desinformación viral y la radicalización algorítmica para desestabilizar sociedades desde adentro, explotando vulnerabilidades psicológicas en poblaciones jóvenes.",
    solution: "Polaris AG3 es un 'Sistema Inmunológico Cognitivo'. Utiliza IA para detectar campañas de desinformación en tiempo real y despliega 'vacunas digitales' (narrativas educativas preventivas) para proteger el tejido social.",
    features: [
      { icon: "🛡️", title: "Escudo Cognitivo", desc: "Detección y neutralización de deepfakes y propaganda." },
      { icon: "💉", title: "Vacuna Digital", desc: "Despliegue de módulos educativos de pensamiento crítico." },
      { icon: "🌐", title: "Red Neuronal", desc: "Coordinación global de nodos de resistencia informativa." }
    ],
    conflictImg: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&auto=format&fit=crop"
  },
  { 
    id: 'coi', 
    name: 'COI', 
    logo: '🥇', 
    color: 'from-slate-900 to-blue-900', 
    topic: 'Sistema de Auditoría de Cumplimiento de la Carta Olímpica y Monitoreo de la Tregua Olímpica.', 
    level: 'Experto',
    problem: "La politización del deporte y los conflictos globales desafían la neutralidad del COI. La verificación de la elegibilidad de atletas (AIN) y el cumplimiento de la Tregua Olímpica requiere un análisis imparcial y basado en evidencia.",
    solution: "Polaris COI actúa como un 'Juez Digital' autónomo. Integra inteligencia satelital, análisis forense de fuentes abiertas y un motor jurídico de IA para determinar violaciones a la Carta Olímpica con precisión quirúrgica.",
    features: [
      { icon: "📊", title: "TVI Engine", desc: "Índice de Violación de Tregua en tiempo real." },
      { icon: "⚖️", title: "Legal AI", desc: "Asistente jurídico experto en la Carta Olímpica." },
      { icon: "🌍", title: "OSINT Monitor", desc: "Vigilancia satelital de zonas de conflicto." }
    ],
    conflictImg: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&auto=format&fit=crop"
  }
]

export default commissions
