import React from 'react'

export default function Notes({ value = '', onChange }){
  return (
    <div className="bg-white/3 p-4 rounded">
      <h3 className="font-semibold">Notas / Plan de acción</h3>
      <textarea value={value} onChange={(e)=>onChange && onChange(e.target.value)} rows={6} className="w-full mt-2 bg-transparent border border-white/6 p-3 rounded" />
    </div>
  )
}
