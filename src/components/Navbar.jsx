import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleScroll = (id) => {
    setIsMobileMenuOpen(false);
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(() => {
        const element = document.getElementById(id);
        if (element) element.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } else {
      const element = document.getElementById(id);
      if (element) element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <nav className="sticky top-0 z-40 bg-gradient-to-r from-[rgba(2,8,23,0.6)] to-[rgba(2,16,36,0.45)] backdrop-blur-md border-b border-white/6 shadow-lg w-full py-3 px-6">
      <div className="flex items-center justify-between">
        <Link to="/" className="flex items-center gap-4 group">
          <div className="text-2xl font-extrabold text-white tracking-wide lowercase group-hover:text-[#87f2fd] transition-colors">polaris</div>
          <div className="h-8 w-px bg-white/6 hidden sm:block" />
          <div className="text-sm text-white/70 hidden sm:block">Sistema de Gobernanza Global</div>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-6">
          <button onClick={() => handleScroll("comisiones")} className="px-3 py-2 rounded-md bg-[#06263a] text-[#87f2fd] font-medium hover:bg-[#0b3b52] transition">Comisiones</button>
          <button onClick={() => handleScroll("about")} className="text-[#87f2fd] font-medium hover:text-white transition">Sobre</button>
          <button onClick={() => handleScroll("footer")} className="text-[#87f2fd] font-medium hover:text-white transition">Contacto</button>
          <button onClick={() => handleScroll("footer")} className="ml-3 inline-block px-4 py-2 rounded-lg bg-gradient-to-r from-[#00d0ff] to-[#3fb3ff] text-black font-semibold hover:shadow-[0_0_15px_rgba(0,208,255,0.5)] transition-all">Unirse</button>
        </div>

        {/* Mobile Menu Button */}
        <button 
          className="md:hidden text-white p-2"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden absolute top-full left-0 w-full bg-[#020817] border-b border-white/10 shadow-xl flex flex-col p-4 gap-4 animate-in slide-in-from-top-5">
          <button onClick={() => handleScroll("comisiones")} className="text-left px-4 py-3 rounded-md bg-[#06263a] text-[#87f2fd] font-medium hover:bg-[#0b3b52] transition">Comisiones</button>
          <button onClick={() => handleScroll("about")} className="text-left px-4 py-2 text-[#87f2fd] font-medium hover:text-white transition">Sobre</button>
          <button onClick={() => handleScroll("footer")} className="text-left px-4 py-2 text-[#87f2fd] font-medium hover:text-white transition">Contacto</button>
          <button onClick={() => handleScroll("footer")} className="text-center px-4 py-3 rounded-lg bg-gradient-to-r from-[#00d0ff] to-[#3fb3ff] text-black font-semibold hover:shadow-[0_0_15px_rgba(0,208,255,0.5)] transition-all">Unirse</button>
        </div>
      )}
    </nav>
  );
}