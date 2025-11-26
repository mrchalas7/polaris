import React from 'react'
import ReactDOM from 'react-dom'

export default function Modal({ open, title, children, onClose, onConfirm, confirmLabel='Confirmar', cancelLabel='Cancelar' }){
  if(!open) return null
  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-gradient-to-b from-[#071225] to-[#0b2032] glass p-6 rounded-lg w-full max-w-md border border-white/6">
        <h3 className="text-lg font-semibold mb-3">{title}</h3>
        <div className="mb-4">{children}</div>
        <div className="flex gap-3 justify-end">
          <button className="ghost-button" onClick={onClose}>{cancelLabel}</button>
          <button className="btn-accent" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>,
    document.body
  )
}
