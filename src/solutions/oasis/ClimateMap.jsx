import React, { useEffect, useRef, useState } from 'react'

export default function ClimateMap({ activeIsland, onSelectIsland }) {
  const mapRef = useRef(null)
  const containerRef = useRef(null)
  const [loaded, setLoaded] = useState(false)
  const markersRef = useRef({})

  // Island Data (Vulnerable SIDS)
  const ISLANDS = [
    { id: 'tuvalu', lat: -7.1095, lon: 177.6493, title: "Tuvalu", risk: "EXISTENCIAL", rise: "+4.2mm/año", details: "Riesgo de sumersión total para 2050." },
    { id: 'maldives', lat: 3.2028, lon: 73.2207, title: "Maldivas", risk: "CRÍTICO", rise: "+3.8mm/año", details: "Erosión costera severa en 80% de islas." },
    { id: 'kiribati', lat: 1.8709, lon: -157.3632, title: "Kiribati", risk: "CRÍTICO", rise: "+4.0mm/año", details: "Intrusión salina en acuíferos de agua dulce." },
    { id: 'marshall', lat: 7.1315, lon: 171.1845, title: "Islas Marshall", risk: "ALTO", rise: "+3.5mm/año", details: "Daños recurrentes por marejadas ciclónicas." },
    { id: 'fiji', lat: -17.7134, lon: 178.0650, title: "Fiji", risk: "ALTO", rise: "+3.2mm/año", details: "Desplazamiento de comunidades costeras (Vunidogoloa)." },
    { id: 'solomon', lat: -9.6457, lon: 160.1562, title: "Islas Salomón", risk: "ALTO", rise: "+3.6mm/año", details: "Pérdida de 5 islas de arrecife desde 1947." }
  ]

  useEffect(() => {
    const cssId = 'leaflet-css-oasis'
    if (!document.getElementById(cssId)) {
      const link = document.createElement('link')
      link.id = cssId
      link.rel = 'stylesheet'
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
      link.crossOrigin = ''
      document.head.appendChild(link)
    }

    const scriptId = 'leaflet-js-oasis'
    function init() {
      if (window.L && containerRef.current && !mapRef.current) {
        const L = window.L
        
        // Initialize map
        mapRef.current = L.map(containerRef.current, { 
            worldCopyJump: true, 
            zoomControl: false, 
            attributionControl: false,
            minZoom: 2,
            maxBounds: [[-90, -180], [90, 180]],
            maxBoundsViscosity: 1.0
        }).setView([0, 160], 3) // Focus on Pacific

        // Satellite / Ocean Style Layer
        // Using Esri World Imagery for "Realism" or CartoDB Dark for "Tech". 
        // Let's go with CartoDB Dark but maybe we can overlay something blue?
        // Actually, Esri World Imagery looks very "NASA".
        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
          attribution: 'Tiles &copy; Esri',
          maxZoom: 17
        }).addTo(mapRef.current)

        // Add a dark overlay to make it look like a "Monitor"
        const overlay = L.rectangle([[-90, -180], [90, 180]], {
            color: '#023e8a',
            fillColor: '#023e8a',
            fillOpacity: 0.4,
            stroke: false
        }).addTo(mapRef.current);

        setLoaded(true)
      } else if (!window.L) {
        setTimeout(init, 200)
      }
    }

    if (!document.getElementById(scriptId)) {
      const s = document.createElement('script')
      s.id = scriptId
      s.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'
      s.onload = init
      document.body.appendChild(s)
    } else {
      init()
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove()
        mapRef.current = null
      }
    }
  }, [])

  // Add Markers
  useEffect(() => {
    if (!loaded || !mapRef.current) return
    const L = window.L

    ISLANDS.forEach(island => {
        if(markersRef.current[island.id]) return 

        const color = island.risk === 'EXISTENCIAL' ? '#ef4444' : '#06b6d4'; // Red or Cyan
        
        // Pulse effect for rising sea levels
        const m = L.circleMarker([island.lat, island.lon], {
            radius: 8,
            color: color,
            fillColor: color,
            fillOpacity: 0.6,
            weight: 2,
            className: 'animate-pulse'
        })

        m.on('click', () => {
            if (onSelectIsland) {
                onSelectIsland(island.id);
            }
        });

        // Custom Popup
        const popupContent = `
            <div class="font-sans text-slate-900 p-2 min-w-[200px]">
                <div class="text-[10px] font-bold tracking-widest text-slate-500 mb-1">MONITOR CLIMÁTICO</div>
                <h3 class="text-sm font-bold text-slate-800 border-b border-slate-200 pb-1 mb-1">${island.title}</h3>
                <div class="text-xs text-slate-600 mb-2">${island.details}</div>
                <div class="flex justify-between items-center bg-blue-50 p-1 rounded">
                    <span class="text-[10px] font-bold text-blue-800">NIVEL DEL MAR</span>
                    <span class="text-[10px] font-mono text-red-600 font-bold">${island.rise}</span>
                </div>
            </div>
        `
        m.bindPopup(popupContent)
        m.addTo(mapRef.current)
        markersRef.current[island.id] = m
    })

  }, [loaded])

  // Handle View Changes
  useEffect(() => {
      if(!mapRef.current || !loaded) return
      
      const island = ISLANDS.find(i => i.id === activeIsland)
      if(island) {
          mapRef.current.setView([island.lat, island.lon], 6, { animate: true })
          const m = markersRef.current[island.id]
          if(m) m.openPopup()
      } else if (activeIsland === 'global') {
          mapRef.current.setView([0, 160], 3, { animate: true })
          if(mapRef.current.closePopup) mapRef.current.closePopup()
      }
  }, [activeIsland, loaded])

  return (
    <div className="relative w-full h-full bg-[#001233] group overflow-hidden">
        <div ref={containerRef} className="absolute inset-0 w-full h-full z-0 bg-[#001233]" />
        
        {/* Vignette Overlay */}
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,transparent_50%,#001233_100%)] z-[400]" />
        
        {/* Grid Overlay */}
        <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(6,182,212,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.03)_1px,transparent_1px)] bg-[size:40px_40px] z-[400]" />

        {/* Overlay UI Elements for Map */}
        <div className="absolute bottom-6 left-6 z-[500] bg-[#001845]/90 backdrop-blur border border-cyan-500/30 p-3 rounded text-cyan-100 text-xs shadow-lg">
            <div className="font-bold mb-2 text-cyan-400 tracking-widest">ANOMALÍAS TÉRMICAS</div>
            <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span> Riesgo Existencial (&gt; +1.5°C)</div>
                <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-cyan-400"></span> Riesgo Crítico</div>
            </div>
        </div>
    </div>
  )
}
