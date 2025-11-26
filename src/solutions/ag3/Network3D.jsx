import React, { useRef, useMemo, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere, Line, Text, Html, Float, Stars, Environment } from '@react-three/drei';
import * as THREE from 'three';

// --- Visual Constants ---
const COLOR_HEALTHY = "#3b82f6"; // Blue
const COLOR_INFECTED = "#ef4444"; // Red
const COLOR_IMMUNE = "#10b981";   // Emerald
const COLOR_VULNERABLE = "#f59e0b"; // Amber

const Node = ({ position, status, size = 0.5, onClick, id }) => {
  const mesh = useRef();
  const [hovered, setHover] = useState(false);

  useFrame((state) => {
    if (!mesh.current) return;
    // Breathing animation
    const t = state.clock.getElapsedTime();
    const baseScale = hovered ? 1.5 : 1;
    const pulse = status === 'infected' ? Math.sin(t * 10) * 0.2 : Math.sin(t * 2) * 0.05;
    mesh.current.scale.setScalar(baseScale + pulse);
  });

  const color = useMemo(() => {
    switch (status) {
      case 'infected': return COLOR_INFECTED;
      case 'immune': return COLOR_IMMUNE;
      case 'vulnerable': return COLOR_VULNERABLE;
      default: return COLOR_HEALTHY;
    }
  }, [status]);

  return (
    <group position={position}>
      <mesh 
        ref={mesh} 
        onClick={(e) => { e.stopPropagation(); onClick(id); }}
        onPointerOver={() => setHover(true)}
        onPointerOut={() => setHover(false)}
      >
        <sphereGeometry args={[size, 32, 32]} />
        <meshStandardMaterial 
          color={color} 
          emissive={color}
          emissiveIntensity={status === 'infected' ? 2 : 0.5}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>
      {status === 'infected' && (
        <Html distanceFactor={15}>
          <div className="px-2 py-1 bg-red-500/80 text-white text-[8px] font-bold rounded backdrop-blur-sm whitespace-nowrap border border-red-400/50 shadow-[0_0_10px_rgba(239,68,68,0.5)]">
            RADICALIZADO
          </div>
        </Html>
      )}
    </group>
  );
};

const Connection = ({ start, end, status }) => {
  const ref = useRef();
  
  useFrame((state) => {
    if (ref.current && status === 'transmitting') {
      ref.current.material.opacity = 0.5 + Math.sin(state.clock.getElapsedTime() * 15) * 0.5;
    }
  });

  const points = useMemo(() => [start, end], [start, end]);
  const color = status === 'transmitting' ? COLOR_INFECTED : "#1e293b";
  const lineWidth = status === 'transmitting' ? 3 : 1;

  return (
    <Line 
      ref={ref}
      points={points} 
      color={color} 
      transparent 
      opacity={status === 'transmitting' ? 0.8 : 0.1} 
      lineWidth={lineWidth} 
    />
  );
};

export default function NetworkCanvas({ nodes, links, onNodeClick }) {
  return (
    <div className="w-full h-full absolute inset-0 bg-[#020617]">
      <Canvas camera={{ position: [0, 0, 20], fov: 45 }}>
        <color attach="background" args={['#020617']} />
        <fog attach="fog" args={['#020617', 10, 40]} />
        
        <ambientLight intensity={0.2} />
        <pointLight position={[10, 10, 10]} intensity={1} color="#818cf8" />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#c084fc" />
        
        <group>
          {links.map((link, i) => {
            const startNode = nodes.find(n => n.id === link.source);
            const endNode = nodes.find(n => n.id === link.target);
            if (!startNode || !endNode) return null;
            
            // Determine link status based on nodes
            let status = 'normal';
            if (startNode.status === 'infected' && endNode.status === 'vulnerable') status = 'transmitting';

            return (
              <Connection 
                key={i} 
                start={startNode.position} 
                end={endNode.position} 
                status={status}
              />
            );
          })}
          
          {nodes.map(node => (
            <Node 
              key={node.id} 
              {...node} 
              onClick={onNodeClick} 
            />
          ))}
        </group>

        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        <OrbitControls enablePan={false} minDistance={5} maxDistance={30} autoRotate autoRotateSpeed={0.5} />
      </Canvas>
    </div>
  );
}
