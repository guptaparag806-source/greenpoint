import React, { useRef, useState, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Float, Html } from '@react-three/drei';
import * as THREE from 'three';
import {
  Activity,
  Flame,
  Droplets,
  Thermometer,
  Zap,
  Hand,
  Maximize2,
  Layers,
  Eye,
  RotateCcw,
  Sparkles,
  Cpu
} from 'lucide-react';
import { soundEffects } from '../../utils/audio';

export interface CampusRideTelemetry {
  dustbinDistance: number; // in cm (e.g. 18.45)
  full: boolean;
  handDistance: number;    // in cm (e.g. -1.0 or 8.5)
  humidity: number;        // in % (e.g. 96.4)
  moisture: number;        // integer (e.g. 0 or >0)
  mqValue: number;         // PPM (e.g. 0 to 500)
  temperature: number;     // in °C (e.g. 30.7)
}

export type ViewMode = 'SOLID' | 'XRAY' | 'EXPLODED';

interface CampusRideSmartBin3DProps {
  telemetry: CampusRideTelemetry;
  viewMode?: ViewMode;
  onViewModeChange?: (mode: ViewMode) => void;
  isSimulated?: boolean;
  className?: string;
}

// -------------------------------------------------------------
// TOXIC GAS FUMES PARTICLE EMITTER (Triggers when mqValue >= 100)
// -------------------------------------------------------------
function ToxicGasParticles({ active = false, intensity = 1 }: { active: boolean; intensity?: number }) {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 45;

  const [positions, velocities] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 0.5;
      pos[i * 3 + 1] = 1.9 + Math.random() * 0.4;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 0.5;

      vel[i * 3] = (Math.random() - 0.5) * 0.008;
      vel[i * 3 + 1] = 0.015 + Math.random() * 0.02;
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.008;
    }
    return [pos, vel];
  }, [count]);

  useFrame(() => {
    if (!pointsRef.current || !active) return;
    const posAttr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;

    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] += velocities[i * 3 + 1] * intensity;
      arr[i * 3] += velocities[i * 3];
      arr[i * 3 + 2] += velocities[i * 3 + 2];

      if (arr[i * 3 + 1] > 3.2) {
        arr[i * 3 + 1] = 1.9;
        arr[i * 3] = (Math.random() - 0.5) * 0.4;
        arr[i * 3 + 2] = (Math.random() - 0.5) * 0.4;
      }
    }
    posAttr.needsUpdate = true;
  });

  if (!active) return null;

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.12}
        color="#EF4444"
        transparent
        opacity={0.7}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// -------------------------------------------------------------
// CORE 3D HARDWARE MODEL OF THE CAMPUSRIDE DUSTBIN
// -------------------------------------------------------------
export function BinPhysicalModel({
  telemetry,
  viewMode = 'SOLID',
  selectedHotspot,
  onSelectHotspot,
}: {
  telemetry: CampusRideTelemetry;
  viewMode: ViewMode;
  selectedHotspot: string | null;
  onSelectHotspot: (name: string | null) => void;
}) {
  const lidGroupRef = useRef<THREE.Group>(null);
  const depthSonarRingRef = useRef<THREE.Mesh>(null);
  const handSonarArcRef = useRef<THREE.Mesh>(null);
  const statusHaloRef = useRef<THREE.Mesh>(null);

  // Derive calculated metrics
  const isHandNear = telemetry.handDistance > 0 && telemetry.handDistance <= 22;
  const isLidOpen = isHandNear;

  // Depth calculation: Standard bin chamber is ~22 cm deep
  // 18.45 cm distance means waste layer is near the bottom (~16% full)
  // 3.00 cm distance means bin is ~86% full
  const calculatedFillRatio = Math.max(
    0.05,
    Math.min(1.0, (22 - Math.max(0, telemetry.dustbinDistance)) / 22)
  );
  const fillPercent = Math.round(calculatedFillRatio * 100);

  // Status Colors based on telemetry
  const isToxicGas = telemetry.mqValue >= 100;
  const isWarningGas = telemetry.mqValue >= 40 && telemetry.mqValue < 100;
  const isFull = telemetry.full || fillPercent >= 85;

  let haloColor = '#10B981'; // Green
  if (isToxicGas || isFull) {
    haloColor = '#EF4444'; // Red Alert
  } else if (isWarningGas || fillPercent >= 65) {
    haloColor = '#F59E0B'; // Amber Warning
  }

  // Exploded View Offsets
  const isExploded = viewMode === 'EXPLODED';
  const isXRay = viewMode === 'XRAY';

  const lidOffsetY = isExploded ? 0.9 : 0;
  const collarOffsetY = isExploded ? 0.45 : 0;
  const shellOffsetY = 0;
  const baseOffsetY = isExploded ? -0.4 : 0;

  // Dynamic animations per frame
  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();

    // 1. Servo Lid Opening Physics
    if (lidGroupRef.current) {
      const targetRotation = isLidOpen ? -Math.PI / 2.3 : 0; // ~78 degrees open
      lidGroupRef.current.rotation.x = THREE.MathUtils.damp(
        lidGroupRef.current.rotation.x,
        targetRotation,
        8,
        delta
      );
    }

    // 2. Downward Depth Sonar Ripple Effect
    if (depthSonarRingRef.current) {
      const pulse = (t * 2.5) % 1;
      depthSonarRingRef.current.position.y = 1.85 - pulse * 1.2;
      depthSonarRingRef.current.scale.set(0.4 + pulse * 0.4, 0.4 + pulse * 0.4, 1);
      const mat = depthSonarRingRef.current.material as THREE.MeshBasicMaterial;
      if (mat) {
        mat.opacity = (1 - pulse) * 0.6;
      }
    }

    // 3. Front Hand Proximity Sonar Arc Pulse
    if (handSonarArcRef.current) {
      if (isHandNear) {
        const ping = (t * 4) % 1;
        handSonarArcRef.current.scale.set(0.6 + ping * 0.6, 0.6 + ping * 0.6, 1);
        const mat = handSonarArcRef.current.material as THREE.MeshBasicMaterial;
        if (mat) {
          mat.opacity = (1 - ping) * 0.9;
        }
      } else {
        const mat = handSonarArcRef.current.material as THREE.MeshBasicMaterial;
        if (mat) mat.opacity = 0.15;
      }
    }

    // 4. Status Halo Breathing Glow
    if (statusHaloRef.current) {
      const mat = statusHaloRef.current.material as THREE.MeshBasicMaterial;
      if (mat) {
        const breath = (Math.sin(t * (isToxicGas ? 8 : 3)) + 1) * 0.5;
        mat.opacity = 0.4 + breath * 0.5;
      }
    }
  });

  const bodyOpacity = isXRay ? 0.35 : 1.0;
  const bodyTransparent = isXRay;

  return (
    <group position={[0, -1.1, 0]}>
      {/* ----------------------------------------------------------- */}
      {/* 1. BASE MODULE (Moisture Prongs + Weight Load Cell Mount) */}
      {/* ----------------------------------------------------------- */}
      <group position={[0, baseOffsetY, 0]}>
        {/* Rubber Feet Platform */}
        <mesh position={[0, 0.05, 0]} receiveShadow>
          <cylinderGeometry args={[0.78, 0.82, 0.1, 32]} />
          <meshStandardMaterial color="#0F172A" roughness={0.7} metalness={0.2} />
        </mesh>

        {/* Moisture Sensor PCB & Copper Dual Prongs at Floor Level */}
        <group
          position={[0.25, 0.12, 0.2]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectHotspot('moisture');
          }}
        >
          {/* Dual Copper Probes */}
          <mesh position={[-0.04, 0.05, 0]} castShadow>
            <boxGeometry args={[0.02, 0.12, 0.04]} />
            <meshStandardMaterial
              color="#F59E0B"
              metalness={0.9}
              roughness={0.2}
              emissive={telemetry.moisture > 0 ? '#38BDF8' : '#000000'}
              emissiveIntensity={0.6}
            />
          </mesh>
          <mesh position={[0.04, 0.05, 0]} castShadow>
            <boxGeometry args={[0.02, 0.12, 0.04]} />
            <meshStandardMaterial
              color="#F59E0B"
              metalness={0.9}
              roughness={0.2}
              emissive={telemetry.moisture > 0 ? '#38BDF8' : '#000000'}
              emissiveIntensity={0.6}
            />
          </mesh>
          {/* Probe Base PCB */}
          <mesh position={[0, 0.12, 0]}>
            <boxGeometry args={[0.14, 0.03, 0.08]} />
            <meshStandardMaterial color="#047857" roughness={0.4} />
          </mesh>
        </group>

        {/* Moisture Indicator Hotspot Tooltip */}
        {selectedHotspot === 'moisture' && (
          <Html position={[0.4, 0.25, 0.3]} distanceFactor={5}>
            <div className="bg-slate-950/95 text-white text-[11px] p-2 rounded-xl border border-sky-400 shadow-2xl backdrop-blur-md whitespace-nowrap min-w-[160px] animate-in fade-in">
              <div className="flex items-center gap-1.5 font-black text-sky-400">
                <Droplets className="w-3.5 h-3.5" />
                <span>Moisture Sensor</span>
              </div>
              <div className="text-[10px] text-slate-300 mt-1">
                Value: <span className="font-mono font-bold text-white">{telemetry.moisture}</span> (
                {telemetry.moisture > 0 ? '💧 Wet Waste Detected' : '🍂 Dry Waste'})
              </div>
            </div>
          </Html>
        )}
      </group>

      {/* ----------------------------------------------------------- */}
      {/* 2. MAIN CYLINDER CHAMBER (Outer Shell & Internal Waste) */}
      {/* ----------------------------------------------------------- */}
      <group position={[0, shellOffsetY, 0]}>
        {/* Outer Cylindrical Chassis */}
        <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.7, 0.65, 1.8, 32]} />
          <meshStandardMaterial
            color={isXRay ? '#047857' : '#0F291E'}
            roughness={0.25}
            metalness={0.4}
            transparent={bodyTransparent}
            opacity={bodyOpacity}
          />
        </mesh>

        {/* Brushed Metal Vertical Accent Rails */}
        {[-0.66, 0.66].map((x, i) => (
          <mesh key={i} position={[x, 1.05, 0]} castShadow>
            <cylinderGeometry args={[0.025, 0.025, 1.82, 16]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.85} roughness={0.15} />
          </mesh>
        ))}

        {/* Dynamic Internal Waste Layer (Height driven by dustbinDistance) */}
        {(isXRay || isExploded) && (
          <group position={[0, 0.15 + (calculatedFillRatio * 1.5) / 2, 0]}>
            <mesh castShadow>
              <cylinderGeometry
                args={[
                  0.62 * calculatedFillRatio,
                  0.6,
                  Math.max(0.12, calculatedFillRatio * 1.5),
                  24,
                ]}
              />
              <meshStandardMaterial
                color={isFull ? '#EF4444' : fillPercent >= 60 ? '#F59E0B' : '#10B981'}
                roughness={0.8}
                transparent
                opacity={0.85}
              />
            </mesh>
            {/* Top Waste Surface Texture */}
            <mesh
              position={[0, (calculatedFillRatio * 1.5) / 2, 0]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <circleGeometry args={[0.62 * calculatedFillRatio, 24]} />
              <meshStandardMaterial color="#064E3B" roughness={0.9} />
            </mesh>
          </group>
        )}

        {/* Downward Depth Ultrasonic Ripple Waves (showing distance reading) */}
        <mesh
          ref={depthSonarRingRef}
          position={[0, 1.7, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[0.15, 0.35, 32]} />
          <meshBasicMaterial color="#38BDF8" transparent opacity={0.6} side={THREE.DoubleSide} />
        </mesh>

        {/* ----------------------------------------------------------- */}
        {/* FRONT OLED HUD DISPLAY SCREEN & CONSOLE */}
        {/* ----------------------------------------------------------- */}
        <group position={[0, 1.15, 0.69]}>
          {/* Screen Bezel Box */}
          <mesh castShadow>
            <boxGeometry args={[0.55, 0.72, 0.06]} />
            <meshStandardMaterial color="#020617" roughness={0.2} metalness={0.8} />
          </mesh>

          {/* Glowing OLED Glass Screen Face */}
          <mesh position={[0, 0.02, 0.035]}>
            <planeGeometry args={[0.48, 0.62]} />
            <meshStandardMaterial
              color="#051E14"
              emissive="#064E3B"
              emissiveIntensity={0.4}
              roughness={0.1}
            />
          </mesh>

          {/* Screen Digital Readout (Html overlay in 3D) */}
          <Html position={[0, 0.02, 0.04]} transform distanceFactor={2.4}>
            <div className="w-[180px] p-2 font-mono text-[9px] text-emerald-400 bg-black/90 rounded-lg border border-emerald-500/40 shadow-inner select-none pointer-events-none">
              <div className="flex items-center justify-between border-b border-emerald-500/30 pb-1 mb-1">
                <span className="font-extrabold tracking-wider text-white flex items-center gap-1">
                  <Cpu className="w-2.5 h-2.5 text-emerald-400" />
                  <span>CAMPUSRIDE</span>
                </span>
                <span className="text-[7px] text-emerald-300 font-bold px-1 bg-emerald-950 rounded">
                  RTDB
                </span>
              </div>

              <div className="space-y-0.5 leading-tight">
                <div className="flex justify-between">
                  <span className="text-slate-400">DEPTH DIST:</span>
                  <span className="font-bold text-white">{telemetry.dustbinDistance.toFixed(1)} cm</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">CAPACITY:</span>
                  <span
                    className={`font-bold ${
                      isFull ? 'text-red-400 animate-pulse' : 'text-emerald-300'
                    }`}
                  >
                    {fillPercent}% {telemetry.full ? '[FULL]' : '[OK]'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">HAND SONAR:</span>
                  <span
                    className={`font-bold ${
                      isHandNear ? 'text-amber-300 animate-pulse' : 'text-slate-400'
                    }`}
                  >
                    {telemetry.handDistance < 0
                      ? 'IDLE (-1cm)'
                      : `${telemetry.handDistance.toFixed(1)}cm [WAVE]`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">TEMP / HUM:</span>
                  <span className="text-amber-300 font-bold">
                    {telemetry.temperature}°C | {telemetry.humidity}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">MQ GAS / MOIST:</span>
                  <span
                    className={`font-bold ${
                      isToxicGas ? 'text-red-400 animate-pulse' : 'text-emerald-400'
                    }`}
                  >
                    {telemetry.mqValue} PPM | {telemetry.moisture > 0 ? 'WET' : 'DRY'}
                  </span>
                </div>
              </div>

              <div className="mt-1 pt-0.5 border-t border-emerald-500/20 flex items-center justify-between text-[8px]">
                <span className="text-slate-500">SERVO LID:</span>
                <span
                  className={`font-black ${
                    isLidOpen ? 'text-amber-400' : 'text-slate-400'
                  }`}
                >
                  {isLidOpen ? 'OPENING (AUTO)' : 'SECURED'}
                </span>
              </div>
            </div>
          </Html>
        </group>
      </group>

      {/* ----------------------------------------------------------- */}
      {/* 3. HARDWARE COLLAR (Sensor Array: HC-SR04, MQ-135, DHT22) */}
      {/* ----------------------------------------------------------- */}
      <group position={[0, 1.95 + collarOffsetY, 0]}>
        {/* Collar Perimeter Ring */}
        <mesh position={[0, 0.05, 0]} castShadow>
          <cylinderGeometry args={[0.73, 0.71, 0.14, 32]} />
          <meshStandardMaterial color="#1E293B" metalness={0.7} roughness={0.25} />
        </mesh>

        {/* 360° NeoPixel LED Status Halo Ring */}
        <mesh ref={statusHaloRef} position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.67, 0.73, 32]} />
          <meshBasicMaterial color={haloColor} side={THREE.DoubleSide} transparent opacity={0.8} />
        </mesh>

        {/* SENSOR A: FRONT HC-SR04 HAND PROXIMITY SENSOR (Dual Eyes) */}
        <group
          position={[0, 0.04, 0.7]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectHotspot('hand');
          }}
        >
          {/* Blue Sensor PCB */}
          <mesh castShadow>
            <boxGeometry args={[0.26, 0.1, 0.03]} />
            <meshStandardMaterial color="#1E40AF" roughness={0.4} />
          </mesh>

          {/* Left Ultrasonic Transducer Cylinder (Trigger) */}
          <mesh position={[-0.07, 0, 0.03]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.035, 0.035, 0.04, 16]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[-0.07, 0, 0.052]}>
            <circleGeometry args={[0.028, 16]} />
            <meshBasicMaterial color="#334155" />
          </mesh>

          {/* Right Ultrasonic Transducer Cylinder (Echo) */}
          <mesh position={[0.07, 0, 0.03]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.035, 0.035, 0.04, 16]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0.07, 0, 0.052]}>
            <circleGeometry args={[0.028, 16]} />
            <meshBasicMaterial color="#334155" />
          </mesh>

          {/* Animated Hand Sonar Pulse Arc */}
          <mesh ref={handSonarArcRef} position={[0, 0, 0.12]}>
            <ringGeometry args={[0.08, 0.14, 16, 1, 0, Math.PI]} />
            <meshBasicMaterial
              color={isHandNear ? '#F59E0B' : '#38BDF8'}
              transparent
              opacity={0.5}
              side={THREE.DoubleSide}
            />
          </mesh>

          {/* Hotspot Tooltip */}
          {selectedHotspot === 'hand' && (
            <Html position={[0, 0.25, 0.1]} distanceFactor={5}>
              <div className="bg-slate-950/95 text-white text-[11px] p-2.5 rounded-xl border border-amber-400 shadow-2xl backdrop-blur-md whitespace-nowrap min-w-[180px] animate-in fade-in">
                <div className="flex items-center gap-1.5 font-black text-amber-400">
                  <Hand className="w-3.5 h-3.5" />
                  <span>HC-SR04 Proximity Sensor</span>
                </div>
                <div className="text-[10px] text-slate-300 mt-1">
                  Hand Distance:{' '}
                  <span className="font-mono font-bold text-white">
                    {telemetry.handDistance < 0
                      ? 'None (-1.0 cm)'
                      : `${telemetry.handDistance.toFixed(1)} cm`}
                  </span>
                </div>
                <div className="text-[9px] text-slate-400 mt-0.5">
                  Triggers touchless SG-90 servo lid opening when hand is within 20cm.
                </div>
              </div>
            </Html>
          )}
        </group>

        {/* SENSOR B: MQ-135 TOXIC GAS / AIR QUALITY SENSOR (Left Collar) */}
        <group
          position={[-0.6, 0.08, 0.3]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectHotspot('mq');
          }}
        >
          {/* Cylindrical Metallic Mesh Sensor Body */}
          <mesh castShadow>
            <cylinderGeometry args={[0.055, 0.055, 0.09, 16]} />
            <meshStandardMaterial
              color="#94A3B8"
              metalness={0.9}
              roughness={0.2}
              wireframe={false}
            />
          </mesh>

          {/* Internal Glowing Heating Coil */}
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.06, 12]} />
            <meshStandardMaterial
              color="#EF4444"
              emissive={isToxicGas ? '#EF4444' : '#F97316'}
              emissiveIntensity={isToxicGas ? 1.5 : 0.6}
            />
          </mesh>

          {/* Hotspot Tooltip */}
          {selectedHotspot === 'mq' && (
            <Html position={[-0.1, 0.25, 0]} distanceFactor={5}>
              <div className="bg-slate-950/95 text-white text-[11px] p-2.5 rounded-xl border border-red-400 shadow-2xl backdrop-blur-md whitespace-nowrap min-w-[190px] animate-in fade-in">
                <div className="flex items-center gap-1.5 font-black text-red-400">
                  <Flame className="w-3.5 h-3.5" />
                  <span>MQ-135 Gas & Smoke Sensor</span>
                </div>
                <div className="text-[10px] text-slate-300 mt-1">
                  Gas Value:{' '}
                  <span
                    className={`font-mono font-bold ${
                      isToxicGas ? 'text-red-400' : 'text-emerald-400'
                    }`}
                  >
                    {telemetry.mqValue} PPM
                  </span>{' '}
                  ({isToxicGas ? '☣️ Hazardous' : isWarningGas ? '⚠️ Elevated' : '🌿 Normal'})
                </div>
              </div>
            </Html>
          )}
        </group>

        {/* SENSOR C: DHT22 TEMPERATURE & HUMIDITY (Right Collar) */}
        <group
          position={[0.6, 0.08, 0.3]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectHotspot('dht');
          }}
        >
          {/* White Slotted DHT Enclosure */}
          <mesh castShadow>
            <boxGeometry args={[0.08, 0.1, 0.05]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.3} />
          </mesh>
          {/* Sensor Vent Grids */}
          <mesh position={[0, 0.02, 0.026]}>
            <planeGeometry args={[0.06, 0.05]} />
            <meshBasicMaterial color="#334155" />
          </mesh>

          {/* Hotspot Tooltip */}
          {selectedHotspot === 'dht' && (
            <Html position={[0.1, 0.25, 0]} distanceFactor={5}>
              <div className="bg-slate-950/95 text-white text-[11px] p-2.5 rounded-xl border border-emerald-400 shadow-2xl backdrop-blur-md whitespace-nowrap min-w-[180px] animate-in fade-in">
                <div className="flex items-center gap-1.5 font-black text-emerald-400">
                  <Thermometer className="w-3.5 h-3.5" />
                  <span>DHT22 Temp & Humidity</span>
                </div>
                <div className="text-[10px] text-slate-300 mt-1">
                  Temp: <span className="font-mono font-bold text-white">{telemetry.temperature}°C</span>
                  <br />
                  Humidity: <span className="font-mono font-bold text-white">{telemetry.humidity}%</span>
                </div>
              </div>
            </Html>
          )}
        </group>
      </group>

      {/* ----------------------------------------------------------- */}
      {/* 4. MOTORIZED SERVO LID ASSEMBLY (Opens on Hand Approach) */}
      {/* ----------------------------------------------------------- */}
      <group position={[0, 2.08 + lidOffsetY, 0]}>
        {/* Micro Servo Motor Mount at the rear hinge */}
        <group
          position={[0, 0.04, -0.68]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectHotspot('servo');
          }}
        >
          {/* Servo Blue Plastic Body (SG90) */}
          <mesh castShadow>
            <boxGeometry args={[0.14, 0.12, 0.08]} />
            <meshStandardMaterial color="#2563EB" roughness={0.4} />
          </mesh>
          {/* Servo Metal Gear / Horn */}
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.03, 16]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.9} roughness={0.1} />
          </mesh>

          {/* Servo Hotspot Tooltip */}
          {selectedHotspot === 'servo' && (
            <Html position={[0, 0.2, -0.1]} distanceFactor={5}>
              <div className="bg-slate-950/95 text-white text-[11px] p-2.5 rounded-xl border border-blue-400 shadow-2xl backdrop-blur-md whitespace-nowrap min-w-[180px] animate-in fade-in">
                <div className="flex items-center gap-1.5 font-black text-blue-400">
                  <Zap className="w-3.5 h-3.5" />
                  <span>SG90 High-Torque Servo</span>
                </div>
                <div className="text-[10px] text-slate-300 mt-1">
                  State:{' '}
                  <span className="font-mono font-bold text-white">
                    {isLidOpen ? 'OPEN (78° Active Angle)' : 'CLOSED (0° Idle)'}
                  </span>
                </div>
                <div className="text-[9px] text-slate-400 mt-0.5">
                  PWM controlled touchless lid actuator.
                </div>
              </div>
            </Html>
          )}
        </group>

        {/* Hinged Articulated Lid Group */}
        <group ref={lidGroupRef} position={[0, 0.06, -0.66]}>
          {/* Circular Lid Disc */}
          <mesh position={[0, 0.04, 0.66]} castShadow>
            <cylinderGeometry args={[0.72, 0.74, 0.08, 32]} />
            <meshStandardMaterial
              color="#047857"
              roughness={0.2}
              metalness={0.3}
              transparent={bodyTransparent}
              opacity={bodyOpacity}
            />
          </mesh>

          {/* Top Photovoltaic Solar Disc on Lid */}
          <mesh position={[0, 0.085, 0.66]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.62, 32]} />
            <meshStandardMaterial color="#0F172A" metalness={0.9} roughness={0.15} />
          </mesh>

          {/* Hexagonal Solar Cell Grid Detail */}
          <mesh position={[0, 0.088, 0.66]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.35, 0.58, 6]} />
            <meshBasicMaterial color="#38BDF8" wireframe transparent opacity={0.3} />
          </mesh>

          {/* INTERNAL DOWNWARD ULTRASONIC SENSOR (Depth Measurement) */}
          <group
            position={[0, -0.04, 0.66]}
            rotation={[Math.PI, 0, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectHotspot('depth');
            }}
          >
            {/* Sensor PCB */}
            <mesh>
              <boxGeometry args={[0.18, 0.06, 0.02]} />
              <meshStandardMaterial color="#1E40AF" roughness={0.4} />
            </mesh>
            {/* Dual Transducers facing DOWN */}
            <mesh position={[-0.05, 0, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.025, 0.025, 0.03, 16]} />
              <meshStandardMaterial color="#94A3B8" metalness={0.8} />
            </mesh>
            <mesh position={[0.05, 0, 0.02]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.025, 0.025, 0.03, 16]} />
              <meshStandardMaterial color="#94A3B8" metalness={0.8} />
            </mesh>

            {/* Hotspot Tooltip */}
            {selectedHotspot === 'depth' && (
              <Html position={[0, 0.15, 0]} distanceFactor={5}>
                <div className="bg-slate-950/95 text-white text-[11px] p-2.5 rounded-xl border border-sky-400 shadow-2xl backdrop-blur-md whitespace-nowrap min-w-[190px] animate-in fade-in">
                  <div className="flex items-center gap-1.5 font-black text-sky-400">
                    <Activity className="w-3.5 h-3.5" />
                    <span>Depth Ultrasonic Sensor</span>
                  </div>
                  <div className="text-[10px] text-slate-300 mt-1">
                    Distance to Trash:{' '}
                    <span className="font-mono font-bold text-white">
                      {telemetry.dustbinDistance.toFixed(2)} cm
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-300">
                    Fill Capacity:{' '}
                    <span
                      className={`font-mono font-bold ${
                        isFull ? 'text-red-400' : 'text-emerald-400'
                      }`}
                    >
                      {fillPercent}% ({telemetry.full ? 'FULL' : 'OK'})
                    </span>
                  </div>
                </div>
              </Html>
            )}
          </group>
        </group>
      </group>

      {/* ----------------------------------------------------------- */}
      {/* 5. TOXIC GAS PARTICLE SYSTEM */}
      {/* ----------------------------------------------------------- */}
      <ToxicGasParticles active={isToxicGas} intensity={1.4} />
    </group>
  );
}

// -------------------------------------------------------------
// MAIN EXPORTED COMPONENT WITH CONTROLS & CAMERA
// -------------------------------------------------------------
export const CampusRideSmartBin3D: React.FC<CampusRideSmartBin3DProps> = ({
  telemetry,
  viewMode: controlledViewMode,
  onViewModeChange,
  isSimulated = false,
  className = '',
}) => {
  const [internalViewMode, setInternalViewMode] = useState<ViewMode>('SOLID');
  const [selectedHotspot, setSelectedHotspot] = useState<string | null>(null);
  const [autoRotate, setAutoRotate] = useState(false);

  const viewMode = controlledViewMode || internalViewMode;
  const setViewMode = (mode: ViewMode) => {
    setInternalViewMode(mode);
    if (onViewModeChange) onViewModeChange(mode);
    soundEffects.playCoin();
  };

  const isHandNear = telemetry.handDistance > 0 && telemetry.handDistance <= 22;
  const isFull = telemetry.full || telemetry.dustbinDistance < 4;
  const isToxic = telemetry.mqValue >= 100;

  return (
    <div className={`relative w-full h-full min-h-[460px] rounded-3xl overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-emerald-950 border border-emerald-900/40 shadow-2xl flex flex-col ${className}`}>
      {/* TOP FLOATING OVERLAY BAR */}
      <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* Hardware Identity Tag */}
        <div className="glass-card bg-slate-950/80 backdrop-blur-md px-3 py-1.5 rounded-2xl border border-emerald-500/30 text-white flex items-center gap-2 pointer-events-auto shadow-lg">
          <div className="relative">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 block"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 block absolute top-0 left-0 animate-ping"></span>
          </div>
          <div>
            <div className="text-[10px] font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1">
              <span>CampusRide RTDB IoT Node</span>
            </div>
            <div className="text-[11px] font-bold text-slate-200">
              ESP32 Dual-Sonar + MQ Gas Model
            </div>
          </div>
        </div>

        {/* View Mode Switcher */}
        <div className="glass-card bg-slate-950/85 backdrop-blur-md p-1 rounded-2xl border border-white/10 flex items-center gap-1 pointer-events-auto shadow-lg">
          {(
            [
              { id: 'SOLID', label: 'Solid Chassis', icon: Layers },
              { id: 'XRAY', label: 'X-Ray Glass', icon: Eye },
              { id: 'EXPLODED', label: 'Exploded CAD', icon: Maximize2 },
            ] as const
          ).map((mode) => {
            const Icon = mode.icon;
            const active = viewMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setViewMode(mode.id)}
                className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                  active
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{mode.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => {
              setAutoRotate(!autoRotate);
              soundEffects.playCoin();
            }}
            title="Toggle 360° Auto Orbit"
            className={`p-1.5 rounded-xl transition-all cursor-pointer ${
              autoRotate
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <RotateCcw className={`w-3.5 h-3.5 ${autoRotate ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* WEBGL 3D CANVAS */}
      <div className="flex-1 w-full h-full relative cursor-grab active:cursor-grabbing min-h-[380px]">
        <Canvas
          camera={{ position: [2.5, 1.8, 3.2], fov: 42 }}
          shadows
          gl={{ antialias: true, alpha: true }}
          onClick={() => setSelectedHotspot(null)}
        >
          {/* Lighting Rig */}
          <ambientLight intensity={0.7} />
          <directionalLight
            position={[5, 8, 5]}
            intensity={1.5}
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />
          <pointLight position={[-4, 3, -3]} intensity={0.8} color="#38BDF8" />
          <pointLight position={[0, -1, 3]} intensity={0.6} color="#10B981" />

          {/* The Physical 3D Dustbin */}
          <Float speed={autoRotate ? 0 : 1} rotationIntensity={0.1} floatIntensity={0.1}>
            <BinPhysicalModel
              telemetry={telemetry}
              viewMode={viewMode}
              selectedHotspot={selectedHotspot}
              onSelectHotspot={setSelectedHotspot}
            />
          </Float>

          {/* Interactive OrbitControls */}
          <OrbitControls
            enablePan={true}
            enableZoom={true}
            autoRotate={autoRotate}
            autoRotateSpeed={1.5}
            minDistance={1.8}
            maxDistance={7}
            maxPolarAngle={Math.PI / 2 + 0.05}
          />
        </Canvas>
      </div>

      {/* BOTTOM TELEMETRY STATUS DOCK */}
      <div className="p-3 bg-slate-950/90 backdrop-blur-md border-t border-emerald-900/30 flex flex-wrap items-center justify-between gap-3 text-xs z-10">
        {/* Live Status Chips */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Servo Lid State */}
          <div
            className={`px-2.5 py-1 rounded-xl font-bold flex items-center gap-1.5 ${
              isHandNear
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse'
                : 'bg-slate-800 text-slate-300'
            }`}
          >
            <Hand className="w-3.5 h-3.5" />
            <span>
              Lid: <strong>{isHandNear ? 'Auto OPEN (Hand Detected)' : 'Closed'}</strong>
            </span>
          </div>

          {/* Trash Fill State */}
          <div
            className={`px-2.5 py-1 rounded-xl font-bold flex items-center gap-1.5 ${
              isFull
                ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>
              Depth: <strong>{telemetry.dustbinDistance.toFixed(1)} cm</strong>
            </span>
          </div>

          {/* Gas Sensor */}
          <div
            className={`px-2.5 py-1 rounded-xl font-bold flex items-center gap-1.5 ${
              isToxic
                ? 'bg-red-500/20 text-red-400 border border-red-500/40 animate-pulse'
                : 'bg-slate-800 text-slate-300'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>
              MQ Gas: <strong>{telemetry.mqValue} PPM</strong>
            </span>
          </div>

          {/* Moisture */}
          <div className="px-2.5 py-1 rounded-xl bg-slate-800 text-slate-300 font-bold flex items-center gap-1.5">
            <Droplets className="w-3.5 h-3.5 text-sky-400" />
            <span>
              Waste: <strong>{telemetry.moisture > 0 ? 'Wet Waste' : 'Dry Waste'}</strong>
            </span>
          </div>
        </div>

        {/* Instructions Hint */}
        <div className="text-[11px] text-slate-400 flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Click on any sensor pin to inspect CAD specs</span>
        </div>
      </div>
    </div>
  );
};
