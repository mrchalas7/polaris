import React, { Suspense, useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Stars, useTexture, Html } from "@react-three/drei";
import * as THREE from 'three'
import { EffectComposer, Bloom } from '@react-three/postprocessing'

function PulsingMarker({ color }) {
  const ref = useRef();
  const ringRef = useRef();
  
  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    
    // Core pulse
    const scale = 1 + Math.sin(t * 4) * 0.3;
    if (ref.current) ref.current.scale.set(scale, scale, scale);
    
    // Ring expansion
    if (ringRef.current) {
      const ringScale = 1 + (t % 1.5) * 2; // Expands from 1 to 4
      const opacity = 1 - (t % 1.5) / 1.5; // Fades out
      ringRef.current.scale.set(ringScale, ringScale, ringScale);
      ringRef.current.material.opacity = opacity * 0.5;
    }
  });

  return (
    <group>
      {/* Core Sphere */}
      <mesh ref={ref}>
         <sphereGeometry args={[0.025, 16, 16]} />
         <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      {/* Expanding Ring */}
      <mesh ref={ringRef}>
        <ringGeometry args={[0.03, 0.035, 32]} />
        <meshBasicMaterial color={color} transparent side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      {/* Vertical Pin Line */}
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.002, 0.002, 0.1, 8]} />
        <meshBasicMaterial color={color} transparent opacity={0.6} />
      </mesh>
    </group>
  );
}

function RotatingEarth({ segments, markers = [], arcs = [], focusOn, onMarkerClick }) {
  const groupRef = useRef();
  const earthRef = useRef();
  const colorMap = useTexture(
    "https://threejs.org/examples/textures/land_ocean_ice_cloud_2048.jpg"
  );

  // Smooth rotation logic
  useFrame((state, delta) => {
    if (!groupRef.current) return;

    if (focusOn) {
      // Target rotation to face the coordinate
      // Longitude: Rotate Y. 0 lon is usually at +Z or -Z depending on texture offset.
      // Trial and error or standard: -lon * DEG2RAD - PI/2
      const targetY = -focusOn.lon * (Math.PI / 180) - Math.PI / 2;
      const targetX = focusOn.lat * (Math.PI / 180);

      // Smooth damping (Lerp)
      // We use a small factor for "heavy" feel
      const damping = 2.0 * delta;
      
      // Handle Y rotation wrapping (shortest path)
      let currentY = groupRef.current.rotation.y;
      // Normalize angles
      while (currentY - targetY > Math.PI) currentY -= Math.PI * 2;
      while (currentY - targetY < -Math.PI) currentY += Math.PI * 2;
      
      groupRef.current.rotation.y = THREE.MathUtils.lerp(currentY, targetY, damping);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetX, damping);
      
    } else {
      // Idle rotation - Slow and majestic orbit
      groupRef.current.rotation.y += delta * 0.05; 
    }
  });

  const getPosition = (lat, lon, radius = 1.66) => {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);
    const x = -(radius * Math.sin(phi) * Math.cos(theta));
    const z = radius * Math.sin(phi) * Math.sin(theta);
    const y = radius * Math.cos(phi);
    return [x, y, z];
  };

  return (
    <group ref={groupRef}>
      {/* Earth Sphere */}
      <mesh ref={earthRef}>
        <sphereGeometry args={[1.65, segments, segments]} />
        <meshStandardMaterial map={colorMap} metalness={0.1} roughness={0.7} />
      </mesh>

      {/* Markers */}
      {markers.map((marker, i) => {
        const pos = getPosition(marker.lat, marker.lon);
        return (
          <group key={i} position={pos} onClick={(e) => {
            e.stopPropagation();
            if (onMarkerClick) onMarkerClick(marker);
          }}>
            <mesh>
              <sphereGeometry args={[0.02, 16, 16]} />
              <meshBasicMaterial color={marker.color || "red"} toneMapped={false} />
            </mesh>
            {/* Pulse Effect */}
            <PulsingMarker color={marker.color || "red"} />
            
            {marker.label && (
              <Html 
                distanceFactor={1.5} 
                zIndexRange={[1000, 0]}
                style={{
                  transition: 'all 0.2s',
                  opacity: 1,
                  transform: 'scale(1)',
                  cursor: 'pointer',
                }}
              >
                <div 
                  className="pointer-events-auto select-none flex flex-col items-center group cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onMarkerClick) onMarkerClick(marker);
                  }}
                >
                  {/* Connecting Line - Elegant & Thin */}
                  <div className="h-8 w-px bg-gradient-to-b from-transparent to-emerald-400/80" />
                  
                  {/* Label Container - Glassmorphism & Sleek */}
                  <div className="bg-[#0a101f]/90 backdrop-blur-md border border-emerald-500/30 px-4 py-2 rounded-sm shadow-[0_0_20px_rgba(16,185,129,0.2)] flex items-center gap-3 hover:bg-emerald-950 hover:border-emerald-400 transition-all duration-300 group-hover:scale-105">
                    {/* Status Dot */}
                    <div className="w-2 h-2 rounded-full animate-pulse bg-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.8)]" style={{ backgroundColor: marker.color || '#34d399' }} />
                    
                    {/* Text Content */}
                    <span className="text-xs font-bold text-white tracking-widest whitespace-nowrap font-mono uppercase">
                      {marker.label}
                    </span>
                  </div>
                </div>
              </Html>
            )}
          </group>
        );
      })}

      {/* Arcs (Energy Grid) */}
      {arcs.map((arc, i) => {
        // Simple curve between two points
        const start = new THREE.Vector3(...getPosition(arc.startLat, arc.startLon));
        const end = new THREE.Vector3(...getPosition(arc.endLat, arc.endLon));
        
        // Bezier curve control points (elevated)
        const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(2.0); // Higher than surface
        
        const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
        const points = curve.getPoints(20);
        const geometry = new THREE.BufferGeometry().setFromPoints(points);

        return (
          <line key={`arc-${i}`} geometry={geometry}>
            <lineBasicMaterial color={arc.color || "cyan"} linewidth={1} transparent opacity={0.6} />
          </line>
        );
      })}
    </group>
  );
}

export default function Earth3D({ quality = 'auto', markers = [], arcs = [], focusOn, onMarkerClick }) {
  const segments = useMemo(() => {
    if (quality === 'high') return 64;
    if (quality === 'low') return 32;
    // auto
    if (typeof window === 'undefined') return 48;
    return window.innerWidth < 900 ? 40 : 56;
  }, [quality]);

  return (
    <div style={{ width: "100%", height: "100%", margin: "0 auto" }}>
      <Canvas camera={{ position: [0, 0, 4.5], fov: 40 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 3, 5]} intensity={1.5} color="#ffffff" />
        <pointLight position={[-5, -2, -5]} intensity={0.5} color="#0044ff" />
        <Suspense fallback={null}>
          <RotatingEarth segments={segments} markers={markers} arcs={arcs} focusOn={focusOn} onMarkerClick={onMarkerClick} />
          <Stars radius={300} depth={50} count={2000} factor={4} saturation={0} fade speed={0.5} />
          <EffectComposer>
            <Bloom luminanceThreshold={0.2} luminanceSmoothing={0.9} height={300} intensity={0.4} />
          </EffectComposer>
        </Suspense>
        <OrbitControls enableZoom={false} enablePan={false} autoRotate={false} />
      </Canvas>
    </div>
  );
}