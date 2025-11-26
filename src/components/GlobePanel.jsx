import React, { useRef, useMemo, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { OrbitControls, useTexture, Stars, QuadraticBezierLine } from '@react-three/drei'
import * as THREE from 'three'

function latLonToVector3(lat, lon, radius){
  const phi = (90 - lat) * (Math.PI / 180)
  const theta = (lon + 180) * (Math.PI / 180)
  const x = -(radius) * Math.sin(phi) * Math.cos(theta)
  const z = (radius) * Math.sin(phi) * Math.sin(theta)
  const y = (radius) * Math.cos(phi)
  return new THREE.Vector3(x,y,z)
}

function Marker({ lat, lon, label, onClick, color = '#00d0ff' }){
  const ref = useRef()
  const pos = useMemo(()=> latLonToVector3(lat, lon, 1.01), [lat, lon])
  return (
    <mesh ref={ref} position={pos} onClick={(e)=>{ e.stopPropagation(); onClick && onClick({lat,lon,label}) }}>
      <sphereGeometry args={[0.025, 16, 16]} />
      <meshStandardMaterial emissive={color} emissiveIntensity={2} color={'#ffffff'} toneMapped={false} />
      <pointLight distance={0.2} intensity={2} color={color} />
    </mesh>
  )
}

function Arc({ start, end, color = '#d4af37' }) {
  const startPos = useMemo(() => latLonToVector3(start.lat, start.lon, 1.0), [start])
  const endPos = useMemo(() => latLonToVector3(end.lat, end.lon, 1.0), [end])
  const midPos = useMemo(() => {
    const mid = startPos.clone().add(endPos).multiplyScalar(0.5).normalize().multiplyScalar(1.3) // Arc height
    return mid
  }, [startPos, endPos])

  return (
    <QuadraticBezierLine
      start={startPos}
      end={endPos}
      mid={midPos}
      color={color}
      lineWidth={1.5}
      transparent
      opacity={0.6}
    />
  )
}

function GlobeScene({ markers = [], onMarkerClick, showArcs = false }){
  const texture = useTexture('https://threejs.org/examples/textures/land_ocean_ice_cloud_2048.jpg')
  const earthRef = useRef()
  const cloudsRef = useRef()

  useFrame((state, delta) => {
    if (earthRef.current) earthRef.current.rotation.y += 0.001 * delta * 60
    if (cloudsRef.current) cloudsRef.current.rotation.y += 0.0015 * delta * 60
  })

  return (
    <>
      <ambientLight intensity={0.2} />
      <directionalLight position={[10,10,5]} intensity={1.5} color="#ffffff" />
      <pointLight position={[-10,-10,-5]} intensity={0.5} color="#0040ff" />
      
      <Stars radius={300} depth={60} count={5000} factor={7} saturation={0} fade speed={1} />

      {/* Earth */}
      <mesh ref={earthRef}>
        <sphereGeometry args={[1, 64, 64]} />
        <meshStandardMaterial 
          map={texture} 
          metalness={0.6} 
          roughness={0.4} 
          emissive="#001020"
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* Atmosphere Glow */}
      <mesh scale={[1.02, 1.02, 1.02]}>
        <sphereGeometry args={[1, 64, 64]} />
        <meshBasicMaterial color="#00d0ff" transparent opacity={0.05} side={THREE.BackSide} />
      </mesh>

      {markers.map((m, i) => (
        <Marker key={i} lat={m.lat} lon={m.lon} label={m.label} onClick={onMarkerClick} color={m.color} />
      ))}

      {showArcs && markers.length > 1 && markers.map((m, i) => {
        if (i === markers.length - 1) return null
        return <Arc key={`arc-${i}`} start={m} end={markers[(i+1) % markers.length]} />
      })}
      {showArcs && markers.length > 2 && <Arc start={markers[markers.length-1]} end={markers[0]} />}
    </>
  )
}

export default function GlobePanel({ onSelect = ()=>{}, commissionId }){
  const isPolarisTOS = commissionId === 'onu_turismo'

  const sampleMarkers = useMemo(() => {
    if (isPolarisTOS) {
      return [
        { lat: 40.7128, lon: -74.0060, label: 'New York (HQ)', color: '#d4af37' },
        { lat: 48.8566, lon: 2.3522, label: 'Paris (Hub)', color: '#00d0ff' },
        { lat: 35.6762, lon: 139.6503, label: 'Tokyo (Hub)', color: '#00d0ff' },
        { lat: -33.8688, lon: 151.2093, label: 'Sydney (Node)', color: '#00d0ff' },
        { lat: -22.9068, lon: -43.1729, label: 'Rio (Node)', color: '#00d0ff' },
        { lat: 25.2048, lon: 55.2708, label: 'Dubai (Hub)', color: '#d4af37' },
      ]
    }
    return [
      { lat: 20.6736, lon: -103.344, label: 'Guadalajara, MEX' },
      { lat: 18.1096, lon: -77.2975, label: 'Montego Bay, JAM' },
      { lat: 48.8566, lon: 2.3522, label: 'Paris, FRA' },
      { lat: -13.1631, lon: -72.5450, label: 'Machu Picchu, PER' },
    ]
  }, [isPolarisTOS])

  const [selected, setSelected] = useState(null)

  return (
    <div className={`w-full h-96 rounded-md overflow-hidden relative ${isPolarisTOS ? 'border border-[#d4af37]/30 shadow-[0_0_30px_rgba(212,175,55,0.1)]' : 'bg-black/20'}`}>
      <Canvas camera={{ position: [0,0,2.8] }}>
        <OrbitControls enablePan={false} minDistance={1.5} maxDistance={6} autoRotate={isPolarisTOS} autoRotateSpeed={0.5} />
        <GlobeScene markers={sampleMarkers} onMarkerClick={(m)=>{ setSelected(m); onSelect(m) }} showArcs={isPolarisTOS} />
      </Canvas>

      <div className="absolute top-4 left-4 pointer-events-none">
        <div className={`text-xs font-mono ${isPolarisTOS ? 'text-[#d4af37]' : 'text-white/50'}`}>
          {isPolarisTOS ? 'POLARIS ORBITAL VIEW // LIVE FEED' : 'GLOBAL VIEW'}
        </div>
      </div>

      {selected && (
        <div className={`absolute right-6 top-6 p-3 rounded-md backdrop-blur-md max-w-xs transition-all ${isPolarisTOS ? 'bg-[#001529]/80 border border-[#d4af37]/50 text-[#d4af37]' : 'bg-white/5 border border-white/10 text-white'}`}>
          <div className="font-bold text-sm tracking-wider">{selected.label.toUpperCase()}</div>
          <div className={`text-xs ${isPolarisTOS ? 'text-[#00d0ff]' : 'text-white/70'}`}>Lat: {selected.lat.toFixed(2)} · Lon: {selected.lon.toFixed(2)}</div>
          <div className="mt-3">
            <button onClick={()=>alert('Abrir ficha de destino')} className={`px-3 py-1 rounded text-xs font-bold uppercase tracking-wide ${isPolarisTOS ? 'bg-[#d4af37] text-black hover:bg-white' : 'bg-gradient-to-r from-[#00d0ff] to-[#3fb3ff] text-black'}`}>
              {isPolarisTOS ? 'Analyze Node' : 'Abrir Ficha'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
