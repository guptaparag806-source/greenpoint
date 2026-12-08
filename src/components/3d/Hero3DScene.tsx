import React, { useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { Zap, ShieldCheck, Coins } from 'lucide-react';

interface Hero3DSceneProps {
  fillLevel?: number;
}

// -------------------------------------------------------------
// Interactive Parallax Rig
// -------------------------------------------------------------
function ParallaxRig({ children }: { children: React.ReactNode }) {
  const groupRef = useRef<THREE.Group>(null);
  const { pointer } = useThree();

  useFrame(() => {
    if (groupRef.current) {
      const targetRotY = pointer.x * 0.18;
      const targetRotX = -pointer.y * 0.12;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, 0.05);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, 0.05);
    }
  });

  return <group ref={groupRef}>{children}</group>;
}

// -------------------------------------------------------------
// Floating 3D Eco Leaf
// -------------------------------------------------------------
function FloatingLeaf({ position }: { position: [number, number, number] }) {
  const leafRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (leafRef.current) {
      leafRef.current.rotation.y = Math.sin(state.clock.getElapsedTime() * 0.8) * 0.3;
      leafRef.current.rotation.z = Math.cos(state.clock.getElapsedTime() * 0.6) * 0.2;
    }
  });

  return (
    <Float speed={2.5} rotationIntensity={0.8} floatIntensity={1.2} position={position}>
      <group ref={leafRef}>
        <mesh castShadow>
          <coneGeometry args={[0.22, 0.65, 4]} />
          <meshStandardMaterial
            color="#10B981"
            roughness={0.25}
            metalness={0.1}
          />
        </mesh>
        <mesh position={[0, -0.38, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.2, 8]} />
          <meshStandardMaterial color="#047857" roughness={0.5} />
        </mesh>
      </group>
    </Float>
  );
}

// -------------------------------------------------------------
// Floating 3D GreenPoints Token
// -------------------------------------------------------------
function FloatingToken({ position }: { position: [number, number, number] }) {
  const coinRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (coinRef.current) {
      coinRef.current.rotation.y = state.clock.getElapsedTime() * 1.2;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={1} position={position}>
      <group ref={coinRef}>
        <mesh castShadow>
          <cylinderGeometry args={[0.32, 0.32, 0.06, 32]} />
          <meshStandardMaterial
            color="#10B981"
            roughness={0.2}
            metalness={0.7}
          />
        </mesh>
        <mesh>
          <torusGeometry args={[0.33, 0.02, 16, 32]} />
          <meshStandardMaterial color="#38BDF8" roughness={0.1} metalness={0.9} />
        </mesh>
      </group>
    </Float>
  );
}

// -------------------------------------------------------------
// Floating 3D AI Sensor Crystal
// -------------------------------------------------------------
function FloatingCrystal({ position }: { position: [number, number, number] }) {
  const crystalRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (crystalRef.current) {
      crystalRef.current.rotation.x = state.clock.getElapsedTime() * 0.5;
      crystalRef.current.rotation.y = state.clock.getElapsedTime() * 0.7;
    }
  });

  return (
    <Float speed={1.8} rotationIntensity={0.6} floatIntensity={0.9} position={position}>
      <mesh ref={crystalRef} castShadow>
        <octahedronGeometry args={[0.26, 0]} />
        <meshStandardMaterial
          color="#38BDF8"
          roughness={0.1}
          metalness={0.3}
          transparent
          opacity={0.85}
        />
      </mesh>
    </Float>
  );
}

// -------------------------------------------------------------
// Modern Apple-Style Smart Bin 3D Model
// -------------------------------------------------------------
function ModernSmartBin({ fillLevel = 45 }: { fillLevel?: number }) {
  const [isOpen, setIsOpen] = useState(false);
  const lidRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (lidRef.current) {
      const targetRot = isOpen ? -Math.PI / 2.3 : 0;
      lidRef.current.rotation.x = THREE.MathUtils.damp(lidRef.current.rotation.x, targetRot, 8, delta);
    }
  });

  return (
    <group position={[0, -1.05, 0]}>
      {/* Soft Ground Shadow Disc */}
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.5, 32]} />
        <meshBasicMaterial color="#CBD5E1" transparent opacity={0.35} />
      </mesh>

      {/* Main Base Ring */}
      <mesh position={[0, 0.08, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[0.82, 0.88, 0.14, 48]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.4} metalness={0.2} />
      </mesh>

      {/* Main Cylindrical Shell (Clean Pearl Matte White) */}
      <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.78, 0.75, 2.0, 48]} />
        <meshStandardMaterial
          color="#F8FAFC"
          roughness={0.25}
          metalness={0.08}
        />
      </mesh>

      {/* Vertical Emerald Accent Spine */}
      <mesh position={[0, 1.15, 0.76]} castShadow>
        <boxGeometry args={[0.08, 1.8, 0.02]} />
        <meshStandardMaterial color="#10B981" roughness={0.3} metalness={0.4} />
      </mesh>

      {/* Flush Modern OLED Sensor Panel */}
      <mesh position={[0, 1.35, 0.77]} castShadow>
        <boxGeometry args={[0.55, 0.85, 0.02]} />
        <meshStandardMaterial color="#0F172A" roughness={0.15} metalness={0.8} />
      </mesh>

      {/* OLED Screen Content Display Plane */}
      <mesh position={[0, 1.48, 0.782]}>
        <planeGeometry args={[0.48, 0.3]} />
        <meshBasicMaterial color="#020617" />
      </mesh>

      {/* Live Fill Visualizer Tube */}
      <mesh position={[0, 1.12, 0.782]}>
        <planeGeometry args={[0.42, 0.16]} />
        <meshBasicMaterial color="#064E3B" />
      </mesh>
      {/* Fill Bar Indicator */}
      <mesh position={[-0.21 + ((fillLevel / 100) * 0.42) / 2, 1.12, 0.783]}>
        <planeGeometry args={[Math.max(0.02, (fillLevel / 100) * 0.42), 0.12]} />
        <meshBasicMaterial color="#10B981" />
      </mesh>

      {/* Brushed Aluminium Solar Bevel Collar */}
      <mesh position={[0, 2.18, 0]} castShadow>
        <cylinderGeometry args={[0.82, 0.78, 0.08, 48]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.7} roughness={0.2} />
      </mesh>

      {/* Interactive Lid with Opening Pivot */}
      <group ref={lidRef} position={[0, 2.22, -0.65]}>
        <mesh
          position={[0, 0.06, 0.65]}
          castShadow
          onClick={() => setIsOpen(!isOpen)}
          onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
          onPointerOut={() => { document.body.style.cursor = 'default'; }}
        >
          <cylinderGeometry args={[0.8, 0.82, 0.12, 48]} />
          <meshStandardMaterial
            color="#059669"
            roughness={0.2}
            metalness={0.3}
          />
        </mesh>
        
        {/* Photovoltaic Solar Disc on Lid Top */}
        <mesh position={[0, 0.13, 0.65]}>
          <cylinderGeometry args={[0.7, 0.7, 0.02, 32]} />
          <meshStandardMaterial color="#0F172A" roughness={0.1} metalness={0.9} />
        </mesh>
      </group>
    </group>
  );
}

// -------------------------------------------------------------
// Main Hero 3D Scene Component
// -------------------------------------------------------------
export const Hero3DScene: React.FC<Hero3DSceneProps> = ({ fillLevel = 42 }) => {
  return (
    <div className="w-full h-[460px] sm:h-[540px] relative select-none">
      {/* Interactive Floating HTML Badges */}
      <div className="absolute top-4 left-4 z-10 bg-white/90 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-slate-200/80 shadow-soft flex items-center gap-2.5 animate-float">
        <div className="w-7 h-7 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xs border border-emerald-200/60">
          <Zap className="w-3.5 h-3.5" />
        </div>
        <div>
          <div className="text-[9px] text-muted font-bold uppercase tracking-wider">Solar MPPT</div>
          <div className="text-xs font-black text-charcoal">45W Autonomous</div>
        </div>
      </div>

      <div className="absolute top-16 right-4 z-10 bg-white/90 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-slate-200/80 shadow-soft flex items-center gap-2.5 animate-float-slow">
        <div className="w-7 h-7 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center font-bold text-xs border border-sky-200/60">
          <Coins className="w-3.5 h-3.5" />
        </div>
        <div>
          <div className="text-[9px] text-muted font-bold uppercase tracking-wider">Instant Rewards</div>
          <div className="text-xs font-black text-charcoal">+50 GP / Deposit</div>
        </div>
      </div>

      <div className="absolute bottom-4 right-4 z-10 bg-white/90 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-slate-200/80 shadow-soft flex items-center gap-2.5 animate-float">
        <div className="w-7 h-7 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xs border border-emerald-200/60">
          <ShieldCheck className="w-3.5 h-3.5" />
        </div>
        <div>
          <div className="text-[9px] text-muted font-bold uppercase tracking-wider">AI Edge Vision</div>
          <div className="text-xs font-black text-emerald-700">98.4% Accuracy</div>
        </div>
      </div>

      {/* Helpful Hint Pill */}
      <div className="absolute bottom-4 left-4 z-10 bg-white/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-200/60 shadow-xs flex items-center gap-1.5 text-[11px] font-semibold text-muted">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
        <span>Click lid or drag to inspect 3D bin</span>
      </div>

      {/* Three.js R3F Canvas */}
      <Canvas
        shadows
        camera={{ position: [0, 1.2, 4.2], fov: 42 }}
        className="w-full h-full"
      >
        {/* Soft Studio Lighting */}
        <ambientLight intensity={0.8} />
        <hemisphereLight args={['#F0F9FF', '#F8FAFC', 0.6]} />
        
        {/* Warm Studio Key Light */}
        <directionalLight
          position={[4, 6, 4]}
          intensity={1.4}
          castShadow
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        
        {/* Soft Cool Fill Light */}
        <directionalLight position={[-4, 3, 2]} intensity={0.6} color="#BAE6FD" />
        
        {/* Subtle Rim Light */}
        <directionalLight position={[0, 4, -4]} intensity={0.9} color="#A7F3D0" />

        {/* Parallax Container */}
        <ParallaxRig>
          <ModernSmartBin fillLevel={fillLevel} />
          <FloatingLeaf position={[-1.6, 0.8, 0.4]} />
          <FloatingToken position={[1.5, 0.7, 0.6]} />
          <FloatingCrystal position={[-1.3, -0.4, 0.7]} />
          <FloatingLeaf position={[1.4, -0.5, 0.3]} />
        </ParallaxRig>

        {/* Orbit Controls with Restricted Rotation for Premium Clean Experience */}
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          maxPolarAngle={Math.PI / 2 - 0.05}
          minPolarAngle={Math.PI / 4}
          maxAzimuthAngle={Math.PI / 3}
          minAzimuthAngle={-Math.PI / 3}
          dampingFactor={0.06}
        />
      </Canvas>
    </div>
  );
};
