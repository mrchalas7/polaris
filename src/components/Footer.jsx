import React from "react";

export default function Footer() {
  return (
    <footer
      id="footer"
      className="w-full bg-gradient-to-tr from-[#102044ee] to-[#275790e6] py-8 px-4 flex flex-col items-center text-center shadow-inner mt-8"
    >
      <div className="mb-6 text-white font-bold text-lg tracking-wide lowercase">polaris ecosystem</div>
      
      <div className="flex flex-col md:flex-row gap-8 mb-8 text-sm">
        <div className="flex flex-col items-center">
          <span className="text-[#65faff] font-semibold mb-1">Email</span>
          <a href="mailto:polarisminumexvi@yahoo.com" className="text-white/80 hover:text-white transition-colors">
            polarisminumexvi@yahoo.com
          </a>
        </div>
        <div className="flex flex-col items-center">
          <span className="text-[#65faff] font-semibold mb-1">Instagram</span>
          <a href="https://instagram.com/proyecto_polaris01" target="_blank" rel="noopener noreferrer" className="text-white/80 hover:text-white transition-colors">
            @proyecto_polaris01
          </a>
        </div>
      </div>

      <div className="text-[#acdbfc] text-xs mb-2">
        &copy; {new Date().getFullYear()} polaris. Todos los derechos reservados.
      </div>
      
      <div className="mt-4 pt-4 border-t border-white/5 w-full max-w-xs">
        <p className="text-white/40 text-[10px] uppercase tracking-widest">
          Arquitectura & Desarrollo por <span className="text-white/70 font-semibold">Jaime Chalas</span>
        </p>
      </div>
    </footer>
  );
}