import React from 'react'

export default function DocsList({ docs = [] }){
  return (
    <div className="bg-white/3 p-4 rounded">
      <h3 className="font-semibold">Documentos</h3>
      <ul className="mt-2 text-sm">
        {docs.length ? docs.map((d,idx)=> (
          <li key={idx}><a className="text-cyan-300" href={d.href||d} target="_blank" rel="noreferrer">{d.title || `Documento ${idx+1}`}</a></li>
        )) : <li className="text-white/60">No hay documentos adjuntos.</li>}
      </ul>
    </div>
  )
}
