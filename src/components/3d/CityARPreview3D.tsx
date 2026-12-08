import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Float } from '@react-three/drei';
import * as THREE from 'three';

function CityBuildings() {
  const cityRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (cityRef.current) {
      cityRef.current.rotation.y += delta * 0.15;
    }
  });

  const buildings = [
    { pos: [-1.2, 0.6, -1], size: [0.6, 1.2, 0.6], color: '#20A85A' },
    { pos: [1.1, 0.9, -0.8], size: [0.7, 1.8, 0.7], color: '#126B3A' },
    { pos: [-0.8, 0.4, 1.2], size: [0.5, 0.8, 0.5], color: '#65C466' },
    { pos: [0.9, 0.7, 1.1], size: [0.6, 1.4, 0.6], color: '#1B874B' },
    { pos: [0, 1.2, 0], size: [0.8, 2.4, 0.8], color: '#0C4B28' }, // Central Tower
  ];

  return (
    <group ref={cityRef} position={[0, -0.6, 0]}>
      {/* Island base */}
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <cylinderGeometry args={[2.5, 2.7, 0.2, 32]} />
        <meshStandardMaterial color="#DDEEDC" roughness={0.7} />
      </mesh>

      {/* Buildings with green roofs */}
      {buildings.map((b, i) => (
        <mesh key={i} position={b.pos as [number, number, number]} castShadow receiveShadow>
          <boxGeometry args={b.size as [number, number, number]} />
          <meshStandardMaterial color={b.color} metalness={0.2} roughness={0.4} />
        </mesh>
      ))}

      {/* Connected IoT Laser Ring */}
      <mesh position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.0, 2.05, 64]} />
        <meshBasicMaterial color="#20A85A" side={THREE.DoubleSide} />
      </mesh>

      {/* Smart Bin Node Lights */}
      {[
        [-1.4, 0.1, 0.8],
        [1.5, 0.1, -0.6],
        [-0.4, 0.1, -1.8],
        [0.6, 0.1, 1.7],
      ].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshStandardMaterial color="#65C466" emissive="#65C466" emissiveIntensity={1.5} />
        </mesh>
      ))}
    </group>
  );
}

export const CityARPreview3D: React.FC = () => {
  return (
    <div className="w-full h-80 rounded-3xl overflow-hidden bg-gradient-to-b from-[#17201B] to-[#0D1410] border border-emerald-500/20 shadow-2xl relative">
      <Canvas camera={{ position: [0, 2.5, 5], fov: 45 }}>
        <ambientLight intensity={0.9} />
        <directionalLight position={[5, 10, 5]} intensity={1.5} color="#A7F3D0" />
        <pointLight position={[-4, 2, -2]} intensity={0.8} color="#20A85A" />
        <Float speed={1.5} rotationIntensity={0.1} floatIntensity={0.2}>
          <CityBuildings />
        </Float>
        <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={1} />
      </Canvas>
      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-emerald-300/80 bg-charcoal/80 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-emerald-500/30">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          AR Spatial Grid Connected
        </span>
        <span className="font-mono text-emerald-400">8,520 NODES ONLINE</span>
      </div>
    </div>
  );
};
