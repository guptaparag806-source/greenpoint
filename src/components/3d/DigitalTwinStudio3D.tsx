import React, { useRef, useState, useMemo, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Html, OrbitControls, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import {
  Layers,
  Eye,
  RotateCw,
  Sun,
  Moon,
  Zap,
  Activity,
  Maximize2,
  Sparkles,
  Info,
  Thermometer,
  BatteryCharging,
  Gauge,
  Play,
  Pause,
  SlidersHorizontal,
  Radio
} from 'lucide-react';
import { soundEffects } from '../../utils/audio';
import { BinPhysicalModel } from './CampusRideSmartBin3D';
import { firebaseRtdbService, FirebaseStreamState } from '../../services/firebaseRtdb';

export type ThreeDModelType = 'campusride-bin' | 'smart-bin' | 'eco-globe' | 'pet-bottle' | 'ev-truck';

interface StudioProps {
  initialModel?: ThreeDModelType;
  fillLevel?: number;
  temperature?: number;
  battery?: number;
}

// -------------------------------------------------------------
// AMBIENT FLOATING CYBER-ECO PARTICLES
// -------------------------------------------------------------
function EcoParticleCloud({ count = 80 }: { count?: number }) {
  const pointsRef = useRef<THREE.Points>(null);

  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const palette = [
      new THREE.Color('#20A85A'),
      new THREE.Color('#38BDF8'),
      new THREE.Color('#F59E0B'),
      new THREE.Color('#10B981'),
    ];

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 8;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 6;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 8;

      const c = palette[Math.floor(Math.random() * palette.length)];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return [pos, col];
  }, [count]);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.05;
      pointsRef.current.rotation.x += delta * 0.02;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={colors.length / 3}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.06}
        vertexColors
        transparent
        opacity={0.65}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// -------------------------------------------------------------
// MODEL 1: SMART BIN IoT DIGITAL TWIN
// -------------------------------------------------------------
function SmartBinMesh({
  fillLevel = 65,
  isXRay = false,
  isOpen = false,
  isWireframe = false,
  animSpeed = 1,
  compactorActive = false,
}: {
  fillLevel?: number;
  isXRay?: boolean;
  isOpen?: boolean;
  isWireframe?: boolean;
  animSpeed?: number;
  compactorActive?: boolean;
}) {
  const lidRef = useRef<THREE.Group>(null);
  const compactorRef = useRef<THREE.Group>(null);
  const radarWaveRef = useRef<THREE.Mesh>(null);
  const solarRaysRef = useRef<THREE.Group>(null);

  const statusColor = fillLevel >= 90 ? '#EF4444' : fillLevel >= 80 ? '#F59E0B' : '#20A85A';

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime() * animSpeed;

    if (lidRef.current) {
      const targetRotation = isOpen ? -Math.PI / 2.2 : 0;
      lidRef.current.rotation.x = THREE.MathUtils.damp(lidRef.current.rotation.x, targetRotation, 8 * animSpeed, delta);
    }

    if (radarWaveRef.current) {
      const scale = (Math.sin(t * 3) + 1) * 0.5;
      radarWaveRef.current.scale.set(0.6 + scale * 0.4, 1, 0.6 + scale * 0.4);
      const mat = radarWaveRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.8 - scale * 0.7;
    }

    if (compactorRef.current) {
      if (compactorActive) {
        const stroke = (Math.sin(t * 4) + 1) * 0.5;
        compactorRef.current.position.y = 2.0 - stroke * 0.9;
      } else {
        compactorRef.current.position.y = THREE.MathUtils.damp(compactorRef.current.position.y, 2.0, 5 * animSpeed, delta);
      }
    }

    if (solarRaysRef.current) {
      solarRaysRef.current.rotation.y += delta * 1.5 * animSpeed;
    }
  });

  const opacity = isXRay ? 0.35 : 1;
  const transparent = isXRay;

  return (
    <group position={[0, -1.2, 0]}>
      {/* Base Platform */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <cylinderGeometry args={[1.3, 1.4, 0.1, 32]} />
        <meshStandardMaterial color="#E2EBE0" roughness={0.6} wireframe={isWireframe} />
      </mesh>

      {/* Main Bin Cylinder Body */}
      <mesh position={[0, 1.1, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.7, 0.6, 2.2, 32]} />
        <meshStandardMaterial
          color="#126B3A"
          roughness={0.3}
          metalness={0.2}
          transparent={transparent}
          opacity={opacity}
          wireframe={isWireframe}
        />
      </mesh>

      {/* Internal Waste Level (Visible in X-Ray mode) */}
      {isXRay && (
        <mesh position={[0, 0.1 + (fillLevel / 100) * 0.85, 0]}>
          <cylinderGeometry args={[0.62, 0.55, Math.max(0.1, (fillLevel / 100) * 1.7), 24]} />
          <meshStandardMaterial color={statusColor} transparent opacity={0.7} roughness={0.5} />
        </mesh>
      )}

      {/* Hydraulic Compactor Ram */}
      <group ref={compactorRef} position={[0, 2.0, 0]}>
        <mesh>
          <cylinderGeometry args={[0.58, 0.58, 0.08, 24]} />
          <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.25, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 0.5, 16]} />
          <meshStandardMaterial color="#64748B" metalness={0.9} roughness={0.1} />
        </mesh>
      </group>

      {/* Ultrasonic Sensor Radar Wave Pulse */}
      <mesh ref={radarWaveRef} position={[0, 1.9, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.2, 0.5, 32]} />
        <meshBasicMaterial color="#38BDF8" transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>

      {/* Front Glass Control Console */}
      <mesh position={[0, 1.2, 0.62]} castShadow>
        <boxGeometry args={[0.6, 1.2, 0.08]} />
        <meshStandardMaterial color="#17201B" roughness={0.1} metalness={0.8} wireframe={isWireframe} />
      </mesh>

      {/* OLED Screen Screen Display */}
      <mesh position={[0, 1.45, 0.67]}>
        <planeGeometry args={[0.45, 0.45]} />
        <meshBasicMaterial color="#0A1810" />
      </mesh>

      {/* Live Fill Bar Indicator on Screen */}
      <mesh position={[0, 0.95 + (fillLevel / 100) * 0.15, 0.68]}>
        <planeGeometry args={[0.3, Math.max(0.04, (fillLevel / 100) * 0.3)]} />
        <meshBasicMaterial color={statusColor} />
      </mesh>

      {/* Top Solar Panel Mount Ring */}
      <mesh position={[0, 2.22, 0]} castShadow>
        <cylinderGeometry args={[0.74, 0.72, 0.08, 32]} />
        <meshStandardMaterial color="#2A3830" metalness={0.7} roughness={0.2} wireframe={isWireframe} />
      </mesh>

      {/* Interactive Opening Lid */}
      <group ref={lidRef} position={[0, 2.26, -0.65]}>
        <mesh position={[0, 0.06, 0.65]} castShadow>
          <cylinderGeometry args={[0.72, 0.74, 0.12, 32]} />
          <meshStandardMaterial
            color="#20A85A"
            roughness={0.2}
            metalness={0.3}
            transparent={transparent}
            opacity={opacity}
            wireframe={isWireframe}
          />
        </mesh>

        {/* Solar Cells Grid Texture on top */}
        <mesh position={[0, 0.13, 0.65]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.6, 32]} />
          <meshStandardMaterial color="#1E293B" metalness={0.9} roughness={0.1} />
        </mesh>

        {/* Rotating Solar Energy Flow Ring */}
        <group ref={solarRaysRef} position={[0, 0.16, 0.65]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.4, 0.58, 24]} />
          <meshBasicMaterial color="#FBBF24" wireframe transparent opacity={0.4} />
        </group>
      </group>

      {/* Floating Sensor Tooltip Hotspots */}
      <Html position={[0.75, 2.1, 0]} distanceFactor={6}>
        <div className="bg-slate-950/90 text-white text-[10px] font-mono px-2 py-1 rounded-lg border border-amber-400/60 shadow-xl pointer-events-none whitespace-nowrap flex items-center gap-1.5 animate-bounce">
          <Zap className="w-3.5 h-3.5 text-amber-400" />
          <span>Solar MPPT 45W</span>
        </div>
      </Html>

      <Html position={[-0.75, 1.4, 0]} distanceFactor={6}>
        <div className="bg-slate-950/90 text-white text-[10px] font-mono px-2 py-1 rounded-lg border border-emerald-400/60 shadow-xl pointer-events-none whitespace-nowrap flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 text-emerald-400" />
          <span>Ultrasonic: {fillLevel}%</span>
        </div>
      </Html>

      {compactorActive && (
        <Html position={[0, 0.6, 0.8]} distanceFactor={5}>
          <div className="bg-amber-950/95 text-amber-300 text-[10px] font-mono px-2.5 py-1 rounded-full border border-amber-400 shadow-2xl font-black tracking-wider flex items-center gap-1 animate-pulse">
            <Radio className="w-3.5 h-3.5 text-amber-400 animate-spin" />
            <span>HYDRAULIC COMPACTOR ENGAGED</span>
          </div>
        </Html>
      )}
    </group>
  );
}

function EcoGlobeMesh({
  isWireframe = false,
  animSpeed = 1,
}: {
  isWireframe?: boolean;
  animSpeed?: number;
}) {
  const globeRef = useRef<THREE.Group>(null);
  const satellite1Ref = useRef<THREE.Group>(null);
  const satellite2Ref = useRef<THREE.Group>(null);
  const atmosphereRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime() * animSpeed;

    if (globeRef.current) {
      globeRef.current.rotation.y += delta * 0.2 * animSpeed;
    }

    if (satellite1Ref.current) {
      satellite1Ref.current.rotation.y = t * 0.8;
      satellite1Ref.current.rotation.x = Math.sin(t * 0.4) * 0.2;
    }

    if (satellite2Ref.current) {
      satellite2Ref.current.rotation.z = -t * 0.6;
      satellite2Ref.current.rotation.y = t * 0.5;
    }

    if (atmosphereRef.current) {
      const breath = (Math.sin(t * 1.5) + 1) * 0.03;
      atmosphereRef.current.scale.set(1 + breath, 1 + breath, 1 + breath);
    }
  });

  const cityNodes = useMemo(
    () => [
      { name: 'Bengaluru (320T)', lat: 12.97, lng: 77.59, color: '#20A85A' },
      { name: 'Mumbai (285T)', lat: 19.07, lng: 72.87, color: '#3B82F6' },
      { name: 'Indore (412T)', lat: 22.71, lng: 75.85, color: '#F59E0B' },
      { name: 'Delhi-NCR (210T)', lat: 28.61, lng: 77.2, color: '#10B981' },
      { name: 'Tokyo (540T)', lat: 35.67, lng: 139.65, color: '#8B5CF6' },
      { name: 'London (380T)', lat: 51.5, lng: -0.12, color: '#06B6D4' },
    ],
    []
  );

  return (
    <group position={[0, 0, 0]}>
      {/* Central Rotating Globe */}
      <group ref={globeRef}>
        {/* Core Sphere */}
        <mesh castShadow receiveShadow>
          <sphereGeometry args={[1.5, 64, 64]} />
          <meshStandardMaterial
            color="#0B132B"
            roughness={0.4}
            metalness={0.4}
            wireframe={isWireframe}
          />
        </mesh>

        {/* Pulsing Atmosphere Halo */}
        <mesh ref={atmosphereRef}>
          <sphereGeometry args={[1.58, 32, 32]} />
          <meshBasicMaterial color="#20A85A" wireframe transparent opacity={0.22} />
        </mesh>

        {/* Glowing City Telemetry Spikes & Light Beacons */}
        {cityNodes.map((city, i) => {
          const phi = (90 - city.lat) * (Math.PI / 180);
          const theta = (city.lng + 180) * (Math.PI / 180);
          const r = 1.52;
          const x = -(r * Math.sin(phi) * Math.cos(theta));
          const z = r * Math.sin(phi) * Math.sin(theta);
          const y = r * Math.cos(phi);

          return (
            <group key={i} position={[x, y, z]}>
              {/* City Node Sphere */}
              <mesh>
                <sphereGeometry args={[0.07, 16, 16]} />
                <meshBasicMaterial color={city.color} />
              </mesh>

              {/* Holographic Vertical City Light Spike */}
              <mesh position={[0, 0.2, 0]}>
                <cylinderGeometry args={[0.015, 0.03, 0.4, 12]} />
                <meshBasicMaterial color={city.color} transparent opacity={0.8} />
              </mesh>

              <Html distanceFactor={7}>
                <div className="bg-slate-900/90 text-white text-[9px] font-mono px-2 py-0.5 rounded-full border border-emerald-400/60 whitespace-nowrap shadow-lg flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                  <span>{city.name}</span>
                </div>
              </Html>
            </group>
          );
        })}
      </group>

      {/* Orbiting Satellite 1 (Equatorial / Inclined) */}
      <group ref={satellite1Ref}>
        <group position={[2.4, 0, 0]}>
          <mesh>
            <boxGeometry args={[0.12, 0.08, 0.12]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.9} />
          </mesh>
          <mesh position={[0.16, 0, 0]}>
            <boxGeometry args={[0.18, 0.01, 0.08]} />
            <meshStandardMaterial color="#0284C7" />
          </mesh>
          <mesh position={[-0.16, 0, 0]}>
            <boxGeometry args={[0.18, 0.01, 0.08]} />
            <meshStandardMaterial color="#0284C7" />
          </mesh>
        </group>
      </group>

      {/* Orbiting Satellite 2 (Polar Orbit) */}
      <group ref={satellite2Ref}>
        <group position={[0, 2.6, 0]}>
          <mesh>
            <sphereGeometry args={[0.07, 16, 16]} />
            <meshBasicMaterial color="#10B981" />
          </mesh>
        </group>
      </group>
    </group>
  );
}

// -------------------------------------------------------------
// MODEL 3: 3D RECYCLABLE PET BOTTLE WITH LASER SCANNING BEAM
// -------------------------------------------------------------
function PetBottleMesh({
  isExploded = false,
  isWireframe = false,
  animSpeed = 1,
}: {
  isExploded?: boolean;
  isWireframe?: boolean;
  animSpeed?: number;
}) {
  const bottleGroup = useRef<THREE.Group>(null);
  const scanLaserRef = useRef<THREE.Mesh>(null);
  const capGroupRef = useRef<THREE.Group>(null);
  const labelGroupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime() * animSpeed;

    if (bottleGroup.current) {
      bottleGroup.current.rotation.y += delta * 0.3 * animSpeed;
    }

    if (scanLaserRef.current) {
      scanLaserRef.current.position.y = 0.6 + Math.sin(t * 2.5) * 0.7;
    }

    if (capGroupRef.current) {
      const targetY = isExploded ? 2.55 : 1.85;
      capGroupRef.current.position.y = THREE.MathUtils.damp(
        capGroupRef.current.position.y,
        targetY,
        6 * animSpeed,
        delta
      );
    }

    if (labelGroupRef.current) {
      const targetScale = isExploded ? 1.4 : 1.0;
      labelGroupRef.current.scale.x = THREE.MathUtils.damp(
        labelGroupRef.current.scale.x,
        targetScale,
        6 * animSpeed,
        delta
      );
      labelGroupRef.current.scale.z = THREE.MathUtils.damp(
        labelGroupRef.current.scale.z,
        targetScale,
        6 * animSpeed,
        delta
      );
    }
  });

  return (
    <group ref={bottleGroup} position={[0, -0.6, 0]}>
      {/* 1. Main Transparent Optical PET Polymer Body */}
      <mesh position={[0, 0.6, 0]} castShadow>
        <cylinderGeometry args={[0.45, 0.45, 1.4, 32]} />
        <meshPhysicalMaterial
          color="#BAE6FD"
          transmission={0.92}
          opacity={1}
          transparent
          roughness={0.08}
          ior={1.5}
          thickness={0.5}
          wireframe={isWireframe}
        />
      </mesh>

      {/* Bottle Shoulder Cone */}
      <mesh position={[0, 1.45, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.45, 0.3, 32]} />
        <meshPhysicalMaterial
          color="#BAE6FD"
          transmission={0.92}
          opacity={1}
          transparent
          roughness={0.08}
          ior={1.5}
          thickness={0.5}
          wireframe={isWireframe}
        />
      </mesh>

      {/* Bottle Neck Thread */}
      <mesh position={[0, 1.7, 0]}>
        <cylinderGeometry args={[0.18, 0.18, 0.2, 32]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.2} wireframe={isWireframe} />
      </mesh>

      {/* Animated Optical Laser Sweep Disc */}
      <mesh ref={scanLaserRef} position={[0, 0.6, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.42, 0.54, 32]} />
        <meshBasicMaterial color="#10B981" transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>

      {/* 2. Plastic Screw Cap (PP #5) */}
      <group ref={capGroupRef} position={[0, 1.85, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.22, 0.22, 0.15, 32]} />
          <meshStandardMaterial color="#2563EB" roughness={0.3} metalness={0.1} wireframe={isWireframe} />
        </mesh>
        {isExploded && (
          <Html position={[0.4, 0, 0]} distanceFactor={6}>
            <span className="bg-blue-600 text-white text-[9px] font-mono px-2 py-0.5 rounded-md whitespace-nowrap shadow-lg animate-pulse">
              CAP: PP #5 Polypropylene
            </span>
          </Html>
        )}
      </group>

      {/* 3. Outer Film Sleeve Label (BOPP Film) */}
      <group ref={labelGroupRef} position={[0, 0.6, 0]}>
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.46, 0.46, 0.7, 32, 1, true]} />
          <meshStandardMaterial color="#10B981" roughness={0.4} side={THREE.DoubleSide} wireframe={isWireframe} />
        </mesh>
        {isExploded && (
          <Html position={[0.7, 0, 0]} distanceFactor={6}>
            <span className="bg-emerald-600 text-white text-[9px] font-mono px-2 py-0.5 rounded-md whitespace-nowrap shadow-lg animate-pulse">
              BODY: 100% PET #1 Polymer
            </span>
          </Html>
        )}
      </group>
    </group>
  );
}

// -------------------------------------------------------------
// MODEL 4: 3D AUTONOMOUS MUNICIPAL EV TRUCK WITH ROTATING WHEELS & LIDAR CONE
// -------------------------------------------------------------
function EvTruckMesh({
  isWireframe = false,
  animSpeed = 1,
}: {
  isWireframe?: boolean;
  animSpeed?: number;
}) {
  const truckRef = useRef<THREE.Group>(null);
  const lidarRef = useRef<THREE.Group>(null);
  const wheelsRef = useRef<THREE.Group[]>([]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime() * animSpeed;

    if (truckRef.current) {
      truckRef.current.rotation.y += delta * 0.2 * animSpeed;
      truckRef.current.position.y = -0.4 + Math.sin(t * 3) * 0.02;
    }

    if (lidarRef.current) {
      lidarRef.current.rotation.y += delta * 8 * animSpeed;
    }

    wheelsRef.current.forEach((w) => {
      if (w) w.rotation.x += delta * 6 * animSpeed;
    });
  });

  return (
    <group ref={truckRef} position={[0, -0.4, 0]} scale={0.9}>
      {/* Main Chassis Base */}
      <mesh position={[0, 0.3, 0]} castShadow>
        <boxGeometry args={[1.5, 0.2, 3.2]} />
        <meshStandardMaterial color="#1E293B" metalness={0.7} roughness={0.3} wireframe={isWireframe} />
      </mesh>

      {/* Driver Cab */}
      <mesh position={[0, 0.8, 1.0]} castShadow>
        <boxGeometry args={[1.4, 0.9, 1.0]} />
        <meshStandardMaterial color="#126B3A" roughness={0.3} wireframe={isWireframe} />
      </mesh>

      {/* Windshield Glass */}
      <mesh position={[0, 0.9, 1.52]}>
        <planeGeometry args={[1.2, 0.5]} />
        <meshStandardMaterial color="#38BDF8" roughness={0.1} metalness={0.9} />
      </mesh>

      {/* Recyclable Waste Compaction Tank */}
      <mesh position={[0, 1.0, -0.6]} castShadow>
        <boxGeometry args={[1.45, 1.3, 2.0]} />
        <meshStandardMaterial color="#20A85A" roughness={0.4} wireframe={isWireframe} />
      </mesh>

      {/* Solar MPPT Roof Panels */}
      <mesh position={[0, 1.68, -0.6]}>
        <boxGeometry args={[1.3, 0.04, 1.8]} />
        <meshStandardMaterial color="#0F172A" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* 4 Animated Rotating Wheels */}
      {[
        [-0.8, 0.2, 0.9],
        [0.8, 0.2, 0.9],
        [-0.8, 0.2, -0.9],
        [0.8, 0.2, -0.9],
      ].map((pos, idx) => (
        <group
          key={idx}
          ref={(el) => {
            if (el) wheelsRef.current[idx] = el;
          }}
          position={pos as [number, number, number]}
        >
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.3, 0.3, 0.2, 24]} />
            <meshStandardMaterial color="#0F172A" roughness={0.8} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.15, 0.15, 0.21, 16]} />
            <meshStandardMaterial color="#20A85A" metalness={0.8} />
          </mesh>
        </group>
      ))}

      {/* Rotating 360° Lidar Scanner with Sweeping Beam Cone */}
      <group ref={lidarRef} position={[0, 1.35, 1.0]}>
        <mesh>
          <cylinderGeometry args={[0.12, 0.12, 0.15, 16]} />
          <meshStandardMaterial color="#EF4444" emissive="#EF4444" emissiveIntensity={0.8} />
        </mesh>
        <mesh position={[0, 0, 0.6]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.6, 1.2, 16, 1, true]} />
          <meshBasicMaterial color="#10B981" transparent opacity={0.25} side={THREE.DoubleSide} />
        </mesh>
      </group>

      <Html position={[0, 1.8, 1.0]} distanceFactor={6}>
        <span className="bg-slate-900/90 text-white text-[9px] font-mono px-2 py-0.5 rounded-full border border-emerald-400 shadow-md whitespace-nowrap flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
          <span>⚡ Autonomous Zero-Emission Fleet</span>
        </span>
      </Html>
    </group>
  );
}

// -------------------------------------------------------------
// MAIN DIGITAL TWIN 3D STUDIO CONTAINER
// -------------------------------------------------------------
export const DigitalTwinStudio3D: React.FC<StudioProps> = ({
  initialModel = 'smart-bin',
  fillLevel = 65,
  temperature = 26,
  battery = 88,
}) => {
  const [activeModel, setActiveModel] = useState<ThreeDModelType>(initialModel);
  const [isXRay, setIsXRay] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isWireframe, setIsWireframe] = useState(false);
  const [isExploded, setIsExploded] = useState(false);
  const [compactorActive, setCompactorActive] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speedMultiplier, setSpeedMultiplier] = useState<number>(1);
  const [lighting, setLighting] = useState<'day' | 'cyberpunk'>('cyberpunk');

  const [firebaseState, setFirebaseState] = useState<FirebaseStreamState>(firebaseRtdbService.getState());

  useEffect(() => {
    const unsub = firebaseRtdbService.subscribe((state) => {
      setFirebaseState(state);
    });
    return () => unsub();
  }, []);

  const models = [
    { id: 'campusride-bin', label: '🔥 CampusRide RTDB Bin', desc: 'Live Dual-Sonar & MQ Gas' },
    { id: 'smart-bin', label: '🗑️ Smart Bin Gen-2', desc: 'IoT Sensor Array & Solar MPPT' },
    { id: 'eco-globe', label: '🌍 3D Global Grid', desc: 'Real-time City Telemetry Spikes' },
    { id: 'pet-bottle', label: '🍾 PET Bottle Item', desc: 'Polymer Material Separation' },
    { id: 'ev-truck', label: '🚛 Municipal EV Truck', desc: 'Autonomous Fleet Telemetry' },
  ];

  const handleRunCompactor = () => {
    soundEffects.playSuccess();
    setCompactorActive(true);
    setTimeout(() => {
      setCompactorActive(false);
    }, 4500);
  };

  const animSpeed = isPlaying ? speedMultiplier : 0;

  return (
    <div className="relative w-full h-[620px] rounded-3xl overflow-hidden glass-card border border-slate-200/80 shadow-soft-lg bg-gradient-to-b from-slate-50 via-white to-slate-100/70 text-charcoal select-none">
      {/* TOP MODEL PICKER TABS */}
      <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-auto">
        <div className="flex items-center gap-1.5 bg-white/90 backdrop-blur-md p-1.5 rounded-2xl border border-slate-200/80 shadow-card overflow-x-auto">
          {models.map((m) => (
            <button
              key={m.id}
              onClick={() => {
                setActiveModel(m.id as ThreeDModelType);
                soundEffects.playCoin();
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                activeModel === m.id
                  ? 'bg-emerald-600 text-white shadow-soft scale-105'
                  : 'text-slate-600 hover:text-charcoal hover:bg-slate-100'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* RIGHT CONTROL ACTIONS */}
        <div className="flex items-center gap-1.5 bg-white/90 backdrop-blur-md p-1.5 rounded-2xl border border-slate-200/80 shadow-card">
          {/* Play / Pause Animation */}
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            title={isPlaying ? 'Pause 3D Animations' : 'Play 3D Animations'}
            className="p-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 transition-all cursor-pointer"
          >
            {isPlaying ? <Pause className="w-4 h-4 text-emerald-600" /> : <Play className="w-4 h-4 text-amber-600" />}
          </button>

          {/* Speed Multiplier */}
          <button
            onClick={() => {
              const next = speedMultiplier === 1 ? 2 : speedMultiplier === 2 ? 4 : 1;
              setSpeedMultiplier(next);
              soundEffects.playCoin();
            }}
            title="Animation Speed (1x, 2x, 4x)"
            className="px-2.5 py-1 rounded-xl text-[11px] font-mono font-bold bg-slate-100 text-emerald-700 hover:bg-slate-200 transition-all cursor-pointer"
          >
            {speedMultiplier}x
          </button>

          {/* Wireframe Toggle */}
          <button
            onClick={() => setIsWireframe(!isWireframe)}
            title="Toggle Wireframe Mesh"
            className={`p-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              isWireframe ? 'bg-emerald-600 text-white shadow-soft' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Layers className="w-4 h-4" />
          </button>

          {/* Model-specific controls */}
          {activeModel === 'smart-bin' && (
            <>
              <button
                onClick={() => setIsXRay(!isXRay)}
                title="X-Ray Internal Compartment Cutaway"
                className={`p-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isXRay ? 'bg-emerald-600 text-white shadow-soft' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Eye className="w-4 h-4" />
              </button>

              <button
                onClick={() => {
                  setIsOpen(!isOpen);
                  soundEffects.playCoin();
                }}
                title="Open / Close Automated Lid"
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isOpen ? 'bg-amber-500 text-white shadow-soft' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200/60'
                }`}
              >
                {isOpen ? 'Lid Open' : 'Open Lid'}
              </button>

              <button
                onClick={handleRunCompactor}
                disabled={compactorActive}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1 ${
                  compactorActive
                    ? 'bg-amber-400 text-slate-950 animate-pulse'
                    : 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-soft'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>{compactorActive ? 'Compacting...' : 'Compact Waste'}</span>
              </button>
            </>
          )}

          {activeModel === 'pet-bottle' && (
            <button
              onClick={() => {
                setIsExploded(!isExploded);
                soundEffects.playCoin();
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                isExploded ? 'bg-amber-500 text-white shadow-soft' : 'bg-emerald-600 text-white shadow-soft'
              }`}
            >
              {isExploded ? 'Assembled' : 'Exploded View'}
            </button>
          )}

          {/* Studio Lighting Toggle */}
          <button
            onClick={() => setLighting(lighting === 'day' ? 'cyberpunk' : 'day')}
            title="Toggle Studio Lighting"
            className="p-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
          >
            {lighting === 'day' ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-sky-600" />}
          </button>
        </div>
      </div>

      {/* 3D THREE.JS CANVAS */}
      <Canvas shadows gl={{ antialias: true, alpha: true }}>
        <PerspectiveCamera makeDefault position={[0, 1.2, 4.5]} fov={45} />
        <OrbitControls
          enablePan={false}
          maxPolarAngle={Math.PI / 2 + 0.1}
          minDistance={2.5}
          maxDistance={8}
          autoRotate={isPlaying && activeModel === 'eco-globe'}
          autoRotateSpeed={0.8 * speedMultiplier}
        />

        {/* Dynamic Studio Lighting */}
        <ambientLight intensity={lighting === 'day' ? 0.9 : 0.5} />
        <directionalLight position={[5, 8, 5]} intensity={1.8} castShadow />
        <pointLight
          position={[-4, 4, -4]}
          intensity={lighting === 'cyberpunk' ? 1.5 : 0.6}
          color={lighting === 'cyberpunk' ? '#0EA5E9' : '#FFFFFF'}
        />
        <pointLight
          position={[4, -2, 3]}
          intensity={lighting === 'cyberpunk' ? 1.2 : 0.5}
          color={lighting === 'cyberpunk' ? '#10B981' : '#F1F5F9'}
        />

        {/* Animated Subtle Floating Particles in Studio */}
        <EcoParticleCloud count={60} />

        {/* Render Model with Smooth Float Physics */}
        <Float speed={1.5 * animSpeed} rotationIntensity={0.2} floatIntensity={0.3}>
          {activeModel === 'campusride-bin' && (
            <BinPhysicalModel
              telemetry={firebaseState.telemetry}
              viewMode={isExploded ? 'EXPLODED' : isXRay ? 'XRAY' : 'SOLID'}
              selectedHotspot={null}
              onSelectHotspot={() => {}}
            />
          )}
          {activeModel === 'smart-bin' && (
            <SmartBinMesh
              fillLevel={fillLevel}
              isXRay={isXRay}
              isOpen={isOpen}
              isWireframe={isWireframe}
              animSpeed={animSpeed}
              compactorActive={compactorActive}
            />
          )}
          {activeModel === 'eco-globe' && (
            <EcoGlobeMesh isWireframe={isWireframe} animSpeed={animSpeed} />
          )}
          {activeModel === 'pet-bottle' && (
            <PetBottleMesh isExploded={isExploded} isWireframe={isWireframe} animSpeed={animSpeed} />
          )}
          {activeModel === 'ev-truck' && (
            <EvTruckMesh isWireframe={isWireframe} animSpeed={animSpeed} />
          )}
        </Float>
      </Canvas>

      {/* BOTTOM HUD STATUS OVERLAY */}
      <div className="absolute bottom-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        <div className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-xl border border-slate-200/80 text-xs font-mono flex items-center gap-3 shadow-card text-charcoal pointer-events-auto">
          <div className="flex items-center gap-1.5 text-emerald-600 font-bold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span>60 FPS WebGL Engine Active</span>
          </div>
          <span className="text-slate-300">|</span>
          <span className="text-muted">Drag to Orbit • Scroll to Zoom</span>
        </div>

        <div className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-xl border border-slate-200/80 text-xs font-mono flex items-center gap-3 shadow-card text-charcoal pointer-events-auto">
          <span className="text-amber-600 font-bold">Model: {activeModel.toUpperCase()}</span>
          <span className="text-slate-300">|</span>
          <span className="text-muted">Speed: {speedMultiplier}x</span>
        </div>
      </div>
    </div>
  );
};