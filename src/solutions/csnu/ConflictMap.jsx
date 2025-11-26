import React, { useEffect, useRef, useState } from 'react'

export default function ConflictMap({ activeTheater, onSelectTheater }) {
  const mapRef = useRef(null)
  const containerRef = useRef(null)
  const [loaded, setLoaded] = useState(false)
  const markersRef = useRef({})

  // Conflict Zones Data
  const CONFLICT_ZONES = [
    { id: 'gaza', lat: 31.4, lon: 34.35, title: "Franja de Gaza", type: 'conflict', severity: 5, details: "Hostilidades Activas / Crisis Humanitaria" },
    { id: 'ukraine', lat: 48.0, lon: 37.8, title: "Este de Ucrania", type: 'conflict', severity: 5, details: "Operaciones de Combate en el Frente" },
    { id: 'sudan', lat: 15.5, lon: 32.5, title: "Jartum, Sudán", type: 'civil_war', severity: 5, details: "Enfrentamientos SAF vs RSF" },
    { id: 'yemen', lat: 14.5, lon: 43.0, title: "Mar Rojo / Yemen", type: 'maritime', severity: 4, details: "Seguridad Marítima / Actividad Houthi" },
    { id: 'haiti', lat: 18.59, lon: -72.30, title: "Puerto Príncipe", type: 'instability', severity: 4, details: "Violencia de Pandillas / Despliegue MSSM" },
    { id: 'drc', lat: -1.65, lon: 29.22, title: "Kivu Norte, RDC", type: 'conflict', severity: 4, details: "Insurgencia M23" },
    { id: 'lebanon', lat: 33.2, lon: 35.4, title: "Sur del Líbano", type: 'border', severity: 4, details: "Tensiones en la Línea Azul" }
  ]

  useEffect(() => {
    const cssId = 'leaflet-css-csnu'
    if (!document.getElementById(cssId)) {
      const link = document.createElement('link')
      link.id = cssId
      link.rel = 'stylesheet'
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'
      link.crossOrigin = ''
      document.head.appendChild(link)
    }

    const scriptId = 'leaflet-js-csnu'
    function init() {
      if (window.L && containerRef.current && !mapRef.current) {
        const L = window.L
        // Initialize map with a "Political/Light" theme or Dark depending on preference. 
        // User asked for "ONU/NASA" -> Maybe a clean dark blue or grayscale.
        // Let's stick to Dark Matter for consistency but maybe we can find a "Voyager" style later.
        mapRef.current = L.map(containerRef.current, { 
            worldCopyJump: true, 
            zoomControl: false, 
            attributionControl: false,
            minZoom: 2,
            maxBounds: [[-90, -180], [90, 180]],
            maxBoundsViscosity: 1.0
        }).setView([20, 0], 2)

        L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
          attribution: '&copy; OpenStreetMap &copy; CARTO',
          subdomains: 'abcd',
          maxZoom: 19
        }).addTo(mapRef.current)

        // Force background color to match tiles to avoid white flashes
        containerRef.current.style.backgroundColor = '#262626';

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

    CONFLICT_ZONES.forEach(zone => {
        if(markersRef.current[zone.id]) return // already added

        const color = zone.severity === 5 ? '#ef4444' : (zone.severity === 4 ? '#f97316' : '#eab308')
        
        const m = L.circleMarker([zone.lat, zone.lon], {
            radius: 6,
            color: color,
            fillColor: color,
            fillOpacity: 0.8,
            weight: 2,
            className: zone.severity >= 4 ? 'animate-pulse' : ''
        })

        m.on('click', () => {
            if (onSelectTheater) {
                onSelectTheater(zone.id);
            }
        });

        // Custom Popup
        const popupContent = `
            <div class="font-sans text-slate-900 p-2 min-w-[200px]">
                <div class="text-[10px] font-bold tracking-widest text-slate-500 mb-1">MONITOREO CSNU</div>
                <h3 class="text-sm font-bold text-slate-800 border-b border-slate-200 pb-1 mb-1">${zone.title}</h3>
                <div class="text-xs text-slate-600 mb-2">${zone.details}</div>
                <div class="flex justify-between items-center">
                    <span class="text-[10px] font-mono bg-slate-100 px-1 rounded">LAT: ${zone.lat.toFixed(2)}</span>
                    <span class="text-[10px] font-bold px-2 py-0.5 rounded text-white" style="background:${color}">
                        NIVEL ${zone.severity}
                    </span>
                </div>
            </div>
        `

        m.bindPopup(popupContent)
        m.addTo(mapRef.current)
        
        m.on('click', () => {
            if(onSelectTheater) onSelectTheater(zone.id)
            mapRef.current.setView([zone.lat, zone.lon], 6, { animate: true })
        })

        markersRef.current[zone.id] = m
    })

  }, [loaded, onSelectTheater])

  // Handle Resize
  useEffect(() => {
    if (!mapRef.current || !containerRef.current) return;

    const resizeObserver = new ResizeObserver(() => {
      if (mapRef.current) {
        mapRef.current.invalidateSize();
      }
    });

    resizeObserver.observe(containerRef.current);

    return () => {
      resizeObserver.disconnect();
    };
  }, [loaded]);

  // React to external selection
  useEffect(() => {
      if(!loaded || !mapRef.current || !activeTheater) return
      const zone = CONFLICT_ZONES.find(z => z.id === activeTheater)
      if(zone) {
          mapRef.current.setView([zone.lat, zone.lon], 6, { animate: true })
          const m = markersRef.current[zone.id]
          if(m) m.openPopup()
      } else if (activeTheater === 'global') {
          mapRef.current.setView([20, 0], 2, { animate: true })
          if(mapRef.current.closePopup) mapRef.current.closePopup()
      }
  }, [activeTheater, loaded])

  return (
    <div className="relative w-full h-full bg-[#262626]">
        <div ref={containerRef} className="absolute inset-0 w-full h-full z-0 bg-[#262626]" />
        
        {/* Overlay UI Elements for Map */}
        <div className="absolute bottom-4 left-4 z-[400] bg-black/60 backdrop-blur border border-white/10 p-3 rounded text-white/80 text-xs">
            <div className="font-bold mb-2 text-white">ZONAS DE CONFLICTO ACTIVAS</div>
            <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span> Crítico (Nvl 5)</div>
                <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-orange-500"></span> Severo (Nvl 4)</div>
                <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-yellow-500"></span> Inestable (Nvl 3)</div>
            </div>
        </div>
    </div>
  )
}
