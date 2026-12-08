import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { Zap, Activity, Thermometer, Droplets, BatteryCharging, ChevronUp } from 'lucide-react';

interface SmartBinModelProps {
  fillLevel: number;
  temperature: number;
  humidity: number;
  gasLevel: string;
  battery: number;
  status: string;
  isOpen?: boolean;
  onHotspotClick?: (sensor: string) => void;
}

function BinGeometry({
  fillLevel,
  temperature,
  humidity,
  gasLevel,
  battery,
  status,
  isOpen = false,
  onHotspotClick
}: SmartBinModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const lidRef = useRef<THREE.Group>(null);

  // Status color
  const statusColor = status === 'Collection Required' ? '#EF4444' : status === 'Almost Full' ? '#EAB308' : '#20A85A';

  // Smooth lid animation
  useFrame((_, delta) => {
    if (lidRef.current) {
      const targetRotation = isOpen ? -Math.PI / 2.5 : 0;
      lidRef.current.rotation.x = THREE.MathUtils.damp(lidRef.current.rotation.x, targetRotation, 8, delta);
    }
  });

  return (
    <group ref={groupRef} position={[0, -1.2, 0]}>
      {/* Base Platform */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <cylinderGeometry args={[1.3, 1.4, 0.1, 32]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.4} />
      </mesh>

      {/* Main Bin Body (Premium Pearl-White / Emerald Satin) */}
      <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.7, 0.6, 2.2, 32]} />
        <meshStandardMaterial
          color="#059669"
          roughness={0.25}
          metalness={0.2}
        />
      </mesh>

      {/* Front Accent Panel with Glass/Screen effect */}
      <mesh position={[0, 1.2, 0.62]} castShadow>
        <boxGeometry args={[0.6, 1.2, 0.08]} />
        <meshStandardMaterial
          color="#0F172A"
          roughness={0.1}
          metalness={0.8}
        />
      </mesh>

      {/* OLED Status Screen Display on Front */}
      <mesh position={[0, 1.45, 0.67]}>
        <planeGeometry args={[0.45, 0.45]} />
        <meshBasicMaterial color="#020617" />
      </mesh>

      {/* Dynamic Fill Level Tube Graphic on Screen */}
      <mesh position={[0, 0.95, 0.67]}>
        <planeGeometry args={[0.4, 0.35]} />
        <meshBasicMaterial color="#064E3B" />
      </mesh>

      {/* Fill Bar Visualizer */}
      <mesh position={[0, 0.8 + (fillLevel / 100) * 0.15, 0.68]}>
        <planeGeometry args={[0.3, Math.max(0.02, (fillLevel / 100) * 0.3)]} />
        <meshBasicMaterial color={statusColor} />
      </mesh>

      {/* Solar Panel Top Rim */}
      <mesh position={[0, 2.22, 0]} castShadow>
        <cylinderGeometry args={[0.74, 0.72, 0.08, 32]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.7} roughness={0.2} />
      </mesh>

      {/* Interactive Lid with Opening Pivot */}
      <group ref={lidRef} position={[0, 2.26, -0.65]}>
        <mesh position={[0, 0.06, 0.65]} castShadow>
          <cylinderGeometry args={[0.72, 0.74, 0.12, 32]} />
          <meshStandardMaterial color="#10B981" roughness={0.2} metalness={0.3} />
        </mesh>
        
        {/* Solar Cell Panel on Top */}
        <mesh position={[0, 0.13, 0.65]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.55, 32]} />
          <meshStandardMaterial color="#0F172A" metalness={0.9} roughness={0.1} />
        </mesh>

        {/* Recycling Aperture Handle */}
        <mesh position={[0, 0.22, 0.65]}>
          <torusGeometry args={[0.15, 0.025, 16, 32, Math.PI]} />
          <meshStandardMaterial color="#FFFFFF" metalness={0.8} />
        </mesh>
      </group>

      {/* IoT Antenna Module */}
      <mesh position={[-0.45, 2.45, -0.4]} castShadow>
        <cylinderGeometry args={[0.015, 0.015, 0.4, 16]} />
        <meshStandardMaterial color="#64748B" metalness={0.9} />
      </mesh>
      <mesh position={[-0.45, 2.65, -0.4]}>
        <sphereGeometry args={[0.04, 16, 16]} />
        <meshStandardMaterial color={statusColor} emissive={statusColor} emissiveIntensity={0.8} />
      </mesh>

      {/* Pulsing Status LED Ring at the base of top collar */}
      <mesh position={[0, 2.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.73, 0.02, 16, 32]} />
        <meshStandardMaterial color={statusColor} emissive={statusColor} emissiveIntensity={1.2} />
      </mesh>

      {/* HOTSPOT 1: Fill Sensor (Front Center) */}
      <Html position={[0, 1.45, 0.75]} center distanceFactor={6}>
        <button
          onClick={() => onHotspotClick?.('fill')}
          className="group relative flex items-center justify-center w-7 h-7 rounded-full bg-emerald-500 text-white shadow-soft hover:scale-125 transition-transform cursor-pointer border-2 border-white"
        >
          <Activity className="w-3.5 h-3.5 animate-pulse" />
          <div className="absolute left-9 bg-white/95 backdrop-blur-md text-charcoal text-xs font-bold px-3 py-1.5 rounded-xl shadow-soft-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity border border-slate-200 flex items-center gap-1.5 z-50">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            Fill Level: <span className="text-emerald-600 font-extrabold">{fillLevel}%</span>
          </div>
        </button>
      </Html>

      {/* HOTSPOT 2: Solar & Battery (Top Left) */}
      <Html position={[-0.55, 2.3, 0.4]} center distanceFactor={6}>
        <button
          onClick={() => onHotspotClick?.('battery')}
          className="group relative flex items-center justify-center w-7 h-7 rounded-full bg-amber-500 text-white shadow-soft hover:scale-125 transition-transform cursor-pointer border-2 border-white"
        >
          <BatteryCharging className="w-3.5 h-3.5" />
          <div className="absolute left-9 bg-white/95 backdrop-blur-md text-charcoal text-xs font-bold px-3 py-1.5 rounded-xl shadow-soft-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity border border-slate-200 flex items-center gap-1.5 z-50">
            <Zap className="w-3 h-3 text-amber-500" />
            Solar Battery: <span className="text-amber-600 font-extrabold">{battery}%</span>
          </div>
        </button>
      </Html>

      {/* HOTSPOT 3: Environment Temp & Gas (Right Side) */}
      <Html position={[0.65, 1.2, 0.2]} center distanceFactor={6}>
        <button
          onClick={() => onHotspotClick?.('env')}
          className="group relative flex items-center justify-center w-7 h-7 rounded-full bg-sky-500 text-white shadow-soft hover:scale-125 transition-transform cursor-pointer border-2 border-white"
        >
          <Thermometer className="w-3.5 h-3.5" />
          <div className="absolute left-9 bg-white/95 backdrop-blur-md text-charcoal text-xs font-bold px-3 py-1.5 rounded-xl shadow-soft-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity border border-slate-200 flex items-center gap-2 z-50">
            <span className="text-slate-700">{temperature}°C</span> • <span className="text-slate-700">{humidity}% RH</span> • <span className="text-emerald-600 font-extrabold">{gasLevel}</span>
          </div>
        </button>
      </Html>
    </group>
  );
}

// 2D Interactive Fallback in case of WebGL initialization issue
export function SmartBin2DFallback({
  fillLevel,
  temperature,
  humidity,
  gasLevel,
  battery,
  status,
  onHotspotClick,
}: SmartBinModelProps) {
  const [lidOpen, setLidOpen] = useState(false);

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center p-6 select-none">
      {/* Interactive Bin Graphic */}
      <div 
        onClick={() => setLidOpen(!lidOpen)} 
        className="relative w-64 h-80 flex flex-col items-center cursor-pointer transition-transform hover:scale-105"
      >
        {/* Antenna */}
        <div className="absolute -top-10 left-12 w-2 h-10 bg-slate-600 rounded-t flex flex-col items-center">
          <span className="w-3 h-3 -top-1.5 absolute rounded-full bg-emerald-500 animate-ping"></span>
          <span className="w-3 h-3 -top-1.5 absolute rounded-full bg-emerald-500"></span>
        </div>

        {/* Lid */}
        <div 
          className={`w-48 h-10 bg-gradient-to-r from-emerald-600 to-forest rounded-t-2xl shadow-lg border-b-2 border-emerald-800 flex items-center justify-center transition-all duration-500 origin-bottom-left ${
            lidOpen ? '-rotate-45 -translate-y-4' : ''
          }`}
        >
          <div className="w-24 h-2 bg-slate-800 rounded-full"></div>
        </div>

        {/* Bin Body */}
        <div className="w-44 flex-1 bg-gradient-to-b from-forest via-forest-light to-forest-dark rounded-b-3xl shadow-2xl p-4 flex flex-col items-center justify-between border-2 border-emerald-600/40 relative overflow-hidden">
          {/* Glass Display HUD */}
          <div className="w-full bg-charcoal/90 rounded-xl p-3 border border-emerald-500/40 text-center shadow-inner">
            <div className="flex items-center justify-between text-[11px] text-emerald-400 font-mono mb-1">
              <span>GP-101</span>
              <span className="flex items-center gap-1 text-[10px] text-orange-400 font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse"></span>
                LIVE RTDB
              </span>
            </div>
            <div className="text-xl font-bold text-white tracking-tight">{fillLevel}% FULL</div>
            {/* Progress fill bar */}
            <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden mt-1.5 p-0.5 border border-slate-700">
              <div 
                className={`h-full rounded-full transition-all duration-700 ${fillLevel >= 90 ? 'bg-red-500' : fillLevel >= 80 ? 'bg-amber-400' : 'bg-emerald-400'}`}
                style={{ width: `${fillLevel}%` }}
              ></div>
            </div>
          </div>

          {/* Eco Leaf Badge */}
          <div className="w-16 h-16 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 text-white font-bold text-2xl shadow-lg">
            🌱
          </div>

          {/* Sensor Quick Chips */}
          <div className="w-full grid grid-cols-3 gap-1 text-[10px] text-emerald-100/90 text-center font-medium">
            <div className="bg-white/10 rounded px-1 py-0.5">{temperature}°C</div>
            <div className="bg-white/10 rounded px-1 py-0.5">{humidity}% 💧</div>
            <div className="bg-white/10 rounded px-1 py-0.5">{gasLevel}</div>
          </div>
        </div>

        {/* Base shadow */}
        <div className="w-48 h-4 bg-emerald-950/20 rounded-full blur-sm mt-2"></div>
      </div>

      <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-muted bg-white/80 px-3 py-1.5 rounded-full border border-sage shadow-sm">
        <ChevronUp className="w-3.5 h-3.5 text-emerald-600 animate-bounce" />
        Click the lid or hotspots to inspect IoT sensors
      </div>
    </div>
  );
}

export const SmartBin3D: React.FC<SmartBinModelProps> = (props) => {
  const [hasWebGL, setHasWebGL] = useState(true);

  return (
    <div className="relative w-full h-[360px] md:h-[420px] rounded-3xl overflow-hidden bg-gradient-to-b from-white via-slate-50 to-slate-100/80 border border-slate-200/80 shadow-soft flex items-center justify-center">
      {hasWebGL ? (
        <React.Suspense fallback={<SmartBin2DFallback {...props} />}>
          <Canvas
            shadows
            camera={{ position: [0, 1.2, 4.2], fov: 45 }}
            onCreated={({ gl }) => {
              if (!gl) setHasWebGL(false);
            }}
            className="w-full h-full cursor-grab active:cursor-grabbing"
          >
            <ambientLight intensity={0.8} />
            <directionalLight
              position={[5, 8, 5]}
              intensity={1.2}
              castShadow
              shadow-mapSize-width={1024}
              shadow-mapSize-height={1024}
            />
            <pointLight position={[-4, 3, -2]} intensity={0.4} color="#65C466" />
            <Float speed={2} rotationIntensity={0.2} floatIntensity={0.3}>
              <BinGeometry {...props} />
            </Float>
            <OrbitControls
              enableZoom={false}
              maxPolarAngle={Math.PI / 2 + 0.1}
              minPolarAngle={Math.PI / 4}
              autoRotate
              autoRotateSpeed={0.8}
            />
          </Canvas>
        </React.Suspense>
      ) : (
        <SmartBin2DFallback {...props} />
      )}
    </div>
  );
};
