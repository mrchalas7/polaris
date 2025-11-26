import React from "react";
import { motion } from "framer-motion";
import CommissionCard from "../components/CommissionCard";
import commissions from "../data/commissions";
import { useNavigate } from 'react-router-dom'

export default function CommissionsSection() {
  const navigate = useNavigate();
  // Clicking a commission navigates to its dedicated presentation page
  return (
    <section id="comisiones" className="max-w-6xl mx-auto mb-20 px-4 pt-16 relative">
      <motion.h2
        className="text-3xl md:text-4xl font-bold text-white/95 text-center mb-8 drop-shadow lowercase"
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        viewport={{ once: true }}
      >
        comisiones
      </motion.h2>

      <motion.div
        className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch"
        initial="hidden"
        whileInView="visible"
        transition={{ staggerChildren: 0.12, delayChildren: 0.12 }}
        viewport={{ once: true }}
      >
        {commissions.map((c) => (
          <motion.div
            key={c.id}
            className="h-full"
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7 }}
            viewport={{ once: true }}
          >
            <div className="h-full">
              <CommissionCard 
                id={c.id} 
                name={c.name} 
                topic={c.topic} 
                logo={c.logo} 
                color={c.color} 
                onClick={() => navigate(`/commission/${c.id}`)}
              />
            </div>
          </motion.div>
        ))}
      </motion.div>
      
    </section>
  );
}