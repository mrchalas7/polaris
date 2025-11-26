import React from 'react'

export default function AboutSection(){
  const handleScroll = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="about" className="py-20 px-4 bg-gradient-to-b from-[#001023] via-[#021426] to-[#001018] text-center">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-4xl md:text-5xl font-futuristic font-extrabold text-white mb-6">Polaris — La Arquitectura del Futuro Global</h2>
        <p className="text-lg md:text-xl text-white/85 leading-relaxed mb-6">Polaris no es solo una plataforma; es el sistema operativo definitivo para la diplomacia de alto nivel. Diseñado para erradicar la ineficiencia burocrática y resolver conflictos existenciales con precisión quirúrgica, Polaris fusiona inteligencia estratégica avanzada con una capacidad de ejecución sin precedentes.</p>

        <p className="text-md text-white/80 mb-8">Capaz de procesar crisis humanitarias, estabilizar mercados volátiles y neutralizar amenazas globales en tiempo real. Polaris empodera a los líderes mundiales con herramientas de análisis predictivo que redefinen lo posible. Es la evolución final de la gobernanza: autoridad absoluta, claridad total y soluciones definitivas para un mundo que no puede esperar.</p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button onClick={() => handleScroll('comisiones')} className="inline-block px-6 py-3 rounded-xl bg-gradient-to-r from-[#00d0ff] to-[#3fb3ff] font-semibold text-black hover:shadow-[0_0_20px_rgba(0,208,255,0.4)] transition-all">Explorar Comisiones</button>
          <button onClick={() => handleScroll('footer')} className="inline-block px-6 py-3 rounded-xl border border-white/10 text-white/90 hover:bg-white/5 transition-colors">Contactar Equipo</button>
        </div>
      </div>
    </section>
  )
}
