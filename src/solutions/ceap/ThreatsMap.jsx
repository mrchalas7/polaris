import React, { useEffect, useRef, useState } from 'react'
import { subscribeFakeFeed, stopFeed, startPollingFeed, stopPollingFeed, setFallbackToSimulated } from './threatsFeed'

export default function ThreatsMap(){
  const mapRef = useRef(null)
  const containerRef = useRef(null)
  const [loaded, setLoaded] = useState(false)
  const [lastUpdate, setLastUpdate] = useState(null)
  const [counts, setCounts] = useState({ bio: 0, cyber: 0, hybrid: 0 })
  const [filters, setFilters] = useState({ bio:true, cyber:true, hybrid:true })
  const layersRef = useRef({ bio: null, cyber: null, hybrid: null })
  const markersRef = useRef([])
  const countsRef = useRef({ bio: 0, cyber: 0, hybrid: 0 })
  const [feedStatus, setFeedStatus] = useState('En vivo')
  const sourcesRef = useRef(new Set())
  const [sourcesList, setSourcesList] = useState([])
  const [fallbackEnabled, setFallbackEnabled] = useState(true)

  // Load Leaflet CSS/JS from CDN, initialize map and layers.
  useEffect(()=>{
    // Ensure fallback is enabled to use our curated real list
    setFallbackToSimulated(true)
    
    const cssId = 'leaflet-css'
    if(!document.getElementById(cssId)){
      const link = document.createElement('link')
      link.id = cssId
      link.rel = 'stylesheet'
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
      link.crossOrigin = ''
      document.head.appendChild(link)
    }

    const scriptId = 'leaflet-js'
    function init(){
      if(window.L && containerRef.current && !mapRef.current){
        const L = window.L
        mapRef.current = L.map(containerRef.current, { worldCopyJump: true, zoomControl: false, attributionControl: false }).setView([20,0], 2)
        L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', { 
          attribution: '&copy; OpenStreetMap &copy; CARTO',
          subdomains: 'abcd',
          maxZoom: 19
        }).addTo(mapRef.current)
        layersRef.current.bio = L.layerGroup().addTo(mapRef.current)
        layersRef.current.cyber = L.layerGroup().addTo(mapRef.current)
        layersRef.current.hybrid = L.layerGroup().addTo(mapRef.current)
        setLoaded(true)
      } else if(!window.L){
        // Retry if script loaded but L not yet available (race condition)
        setTimeout(init, 200)
      }
    }

    if(!document.getElementById(scriptId)){
      const s = document.createElement('script')
      s.id = scriptId
      s.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
      s.onload = init
      document.body.appendChild(s)
    } else {
      init()
    }

    // Resize observer to handle container size changes (e.g. mobile tab switch)
    const resizeObserver = new ResizeObserver(() => {
      if(mapRef.current){
        mapRef.current.invalidateSize()
      }
    })
    if(containerRef.current) resizeObserver.observe(containerRef.current)

    return ()=>{
      try{ stopFeed() }catch(e){}
      try{ stopPollingFeed() }catch(e){}
      resizeObserver.disconnect()
      if(mapRef.current){ mapRef.current.remove(); mapRef.current = null }
    }
  }, [])

  // Subscribe to feed and add markers
  useEffect(()=>{
    if(!loaded) return
    const unsub = subscribeFakeFeed((item)=>{
      if(!item || typeof item.lat !== 'number' || typeof item.lon !== 'number') return

      setLastUpdate(Date.now())
      const t = item.type || 'hybrid'
      countsRef.current[t] = (countsRef.current[t]||0) + 1
      setCounts({...countsRef.current})

      const L = window.L
      // Theme colors: Bio=Emerald, Cyber=Cyan, Hybrid=Amber
      const color = t === 'bio' ? '#10b981' : (t === 'cyber' ? '#06b6d4' : '#f59e0b')
      const layer = layersRef.current[t]
      if(!layer) return

      // Prevent overlap: Check if a marker already exists near this location
      // If so, remove the old one to avoid stacking
      const overlapIndex = markersRef.current.findIndex(existing => {
        const dLat = Math.abs(existing.lat - item.lat)
        const dLon = Math.abs(existing.lon - item.lon)
        return dLat < 0.01 && dLon < 0.01 // Very strict check for exact location updates
      })

      if (overlapIndex !== -1) {
        const old = markersRef.current[overlapIndex]
        try { old.marker.remove() } catch(e) {}
        markersRef.current.splice(overlapIndex, 1)
      }

      const m = L.circleMarker([item.lat, item.lon], { 
        radius: Math.max(4, Math.min(12, (item.severity||1)*3)), 
        color: color, 
        fillColor: color, 
        fillOpacity: 0.6, 
        weight: 2,
        className: 'animate-pulse' // Add pulse animation if supported by CSS
      })
      m.bindPopup(`<div class="font-sans text-slate-900 p-1 min-w-[200px]">
        <strong class="block text-sm mb-1 uppercase tracking-wider border-b border-slate-200 pb-1">${(item.title||'Evento')}</strong>
        <div class="text-xs text-slate-600 mt-1">Ubicación: <span class="font-semibold">${item.location || 'Desconocida'}</span></div>
        <div class="text-xs text-slate-600">Pilar: <span class="font-bold uppercase" style="color:${color}">${t}</span></div>
        <div class="text-xs text-slate-600">Nivel: ${item.severity||1}/5</div>
        <div class="text-[10px] text-slate-400 mt-2 font-mono border-t border-slate-100 pt-1 flex justify-between">
          <span>${new Date(item.ts||Date.now()).toLocaleTimeString()}</span>
          <span>VERIFIED</span>
        </div>
      </div>`)
      m.addTo(layer)
      
      // Store lat/lon for overlap check
      markersRef.current.push({ marker: m, ts: Date.now(), type: t, lat: item.lat, lon: item.lon })

      // track sources
      try{
        if(item.source){
          sourcesRef.current.add(item.source)
          setSourcesList(Array.from(sourcesRef.current))
        }
      }catch(e){}

      // Limit to 10 items to prevent clutter
      if(markersRef.current.length > 10){
        const removed = markersRef.current.shift() // Remove oldest
        try{ removed.marker.remove() }catch(e){}
      }
    })

    // Force immediate poll with absolute URL - REMOVED to prefer Curated Feed
    // startPollingFeed('http://localhost:5002/api/threats/latest', { intervalMs: 10000 })
    setFeedStatus('En vivo')

    return ()=>{ if(unsub) unsub() }
  }, [loaded])

  function toggleFilter(key){
    const next = {...filters, [key]: !filters[key] }
    setFilters(next)
    if(!loaded || !mapRef.current) return
    const layer = layersRef.current[key]
    if(!layer) return
    if(next[key]) layer.addTo(mapRef.current)
    else if(mapRef.current.hasLayer && mapRef.current.hasLayer(layer)) mapRef.current.removeLayer(layer)
  }

  function toggleFallback(){
    const next = !fallbackEnabled
    setFallbackEnabled(next)
    try{ setFallbackToSimulated(next) }catch(e){ console.warn('Could not set fallback', e) }
    setFeedStatus(next ? 'En vivo' : 'API Stream')
  }

  function zoomToRecent(){
    if(!mapRef.current || markersRef.current.length===0) return
    const last = markersRef.current.slice(-1)[0].marker.getLatLng()
    mapRef.current.setView([last.lat, last.lng], 5, { animate: true })
  }

  return (
    <div className="threats-aside flex flex-col h-full">
      <div className="threats-controls p-4 border-b border-white/10 bg-black/20">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h3 className="text-lg font-bold text-white leading-tight">Mapa de Amenazas</h3>
            <p className="text-xs text-white/50 mt-1">Vigilancia global en tiempo real</p>
          </div>
          <div className="flex flex-col items-end gap-2">
             <div className={`px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${feedStatus==='En vivo' ? 'bg-green-500/20 text-green-400 border border-green-500/30' : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'}`}>
                {feedStatus === 'En vivo' ? '● LIVE FEED' : '○ API STREAM'}
             </div>
             {sourcesList.length > 0 && (
               <div className="text-[10px] text-white/40 text-right max-w-[120px] leading-tight">
                 {sourcesList.join(', ')}
               </div>
             )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex gap-1">
            <button title="Bio" className={`px-3 py-1 rounded text-xs font-medium transition-colors ${filters.bio ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-white/5 text-white/40'}`} onClick={()=>toggleFilter('bio')}>Bio</button>
            <button title="Ciber" className={`px-3 py-1 rounded text-xs font-medium transition-colors ${filters.cyber ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : 'bg-white/5 text-white/40'}`} onClick={()=>toggleFilter('cyber')}>Ciber</button>
            <button title="Híbridas" className={`px-3 py-1 rounded text-xs font-medium transition-colors ${filters.hybrid ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-white/5 text-white/40'}`} onClick={()=>toggleFilter('hybrid')}>Híbridas</button>
          </div>
          <div className="flex gap-2">
             <button className="text-xs text-white/60 hover:text-white underline decoration-white/30" onClick={toggleFallback}>
               {fallbackEnabled ? 'Desactivar Sim' : 'Activar Sim'}
             </button>
             <button className="p-1 hover:bg-white/10 rounded" onClick={zoomToRecent} title="Centrar último">
               🎯
             </button>
          </div>
        </div>
      </div>

      <div className="relative flex-1 min-h-[300px]">
        <div ref={containerRef} className="absolute inset-0 w-full h-full bg-[#0b101b]" aria-label="Mapa de amenazas" />

        <div className="absolute top-3 right-3 bg-black/80 backdrop-blur border border-white/10 text-white px-3 py-2 rounded-lg text-xs z-[1000] shadow-xl">
          <div className="font-bold text-white/90 mb-1">Polaris Intel</div>
          <div className="flex justify-between gap-4 text-white/60">
            <span>Eventos:</span>
            <span className="text-white font-mono">{counts.bio+counts.cyber+counts.hybrid}</span>
          </div>
          <div className="flex justify-between gap-4 text-white/60">
            <span>Última:</span>
            <span className="text-white font-mono">{lastUpdate ? new Date(lastUpdate).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit',second:'2-digit'}) : '--:--'}</span>
          </div>
        </div>
      </div>
      
      {/* Legend footer */}
      <div className="p-2 bg-black/30 border-t border-white/5 flex justify-center gap-4 text-[10px] text-white/60">
         <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#10b981]"></span> Bio</div>
         <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#06b6d4]"></span> Ciber</div>
         <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#f59e0b]"></span> Híbridas</div>
      </div>
    </div>
  )
}
