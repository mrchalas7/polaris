import React from 'react'
import { jsPDF } from 'jspdf'

export default function ExportButtons({ commission, issues = [], notes = '' }){
  const exportPDF = () => {
    const doc = new jsPDF()
    doc.setFontSize(16)
    doc.text(`${commission.name} - Reporte`, 14, 20)
    doc.setFontSize(11)
    doc.text(`Resumen: ${commission.topic || ''}`, 14, 30)
    doc.text(`Notas: ${notes || '—'}`, 14, 40)
    doc.text('Incidentes:', 14, 56)
    issues.slice(0, 20).forEach((it, idx)=>{
      doc.text(`- ${it.text} [${it.status}]`, 14, 64 + idx*6)
    })
    doc.save(`${commission.id}_report.pdf`)
  }

  return (
    <div className="flex gap-2">
      <button onClick={exportPDF} className="px-4 py-2 btn-primary rounded">Exportar PDF</button>
    </div>
  )
}
