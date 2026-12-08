import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Header } from '../components/layout/Header';
import { DigitalTwinStudio3D } from '../components/3d/DigitalTwinStudio3D';
import {
  CampusRideSmartBin3D,
  CampusRideTelemetry,
  ViewMode
} from '../components/3d/CampusRideSmartBin3D';
import { firebaseRtdbService, FirebaseStreamState } from '../services/firebaseRtdb';
import {
  Cpu,
  Zap,
  Activity,
  Thermometer,
  Droplets,
  Flame,
  Hand,
  Sparkles,
  Shield,
  CheckCircle2,
  AlertTriangle,
  Radio,
  RefreshCw,
  SlidersHorizontal,
  Box,
  Database,
  ExternalLink,
  Layers,
  Eye,
  Maximize2,
  Terminal,
  Volume2
} from 'lucide-react';
import { soundEffects } from '../utils/audio';

export const DigitalTwin3DPage: React.FC = () => {
  // Page Tab: Primary CampusRide Firebase IoT model vs Multi-Asset Studio
  const [selectedTab, setSelectedTab] = useState<'CAMPUSRIDE_FIREBASE' | 'MULTI_STUDIO'>('CAMPUSRIDE_FIREBASE');

  // Firebase Realtime DB Live State
  const [firebaseState, setFirebaseState] = useState<FirebaseStreamState>(firebaseRtdbService.getState());
  const [isRefreshing, setIsRefreshing] = useState(false);

  // View mode for CampusRide 3D Model
  const [viewMode, setViewMode] = useState<ViewMode>('SOLID');

  // Simulation Override State (allows users to test all animations even if hardware is static)
  const [isSimulating, setIsSimulating] = useState(false);
  const [simTelemetry, setSimTelemetry] = useState<CampusRideTelemetry>({
    dustbinDistance: 18.45,
    full: false,
    handDistance: -1.0,
    humidity: 96.4,
    moisture: 0,
    mqValue: 0,
    temperature: 30.7,
  });

  // Subscribe to real-time Firebase RTDB updates
  useEffect(() => {
    const unsubscribe = firebaseRtdbService.subscribe((newState) => {
      setFirebaseState(newState);
      if (!isSimulating) {
        setSimTelemetry(newState.telemetry);
      }
    });

    return () => unsubscribe();
  }, [isSimulating]);

  const activeTelemetry: CampusRideTelemetry = isSimulating ? simTelemetry : firebaseState.telemetry;

  // Manual Refresh Handler
  const handleForceRefresh = async () => {
    setIsRefreshing(true);
    soundEffects.playCoin();
    await firebaseRtdbService.forceRefresh();
    setTimeout(() => setIsRefreshing(false), 600);
  };

  // Hardware Simulation Presets
  const triggerWaveHand = () => {
    setIsSimulating(true);
    soundEffects.playSuccess();
    setSimTelemetry((prev) => ({ ...prev, handDistance: 8.5 }));
  };

  const triggerRemoveHand = () => {
    setIsSimulating(true);
    soundEffects.playCoin();
    setSimTelemetry((prev) => ({ ...prev, handDistance: -1.0 }));
  };

  const triggerFillBin = () => {
    setIsSimulating(true);
    soundEffects.playAlert();
    setSimTelemetry((prev) => ({ ...prev, dustbinDistance: 3.2, full: true }));
  };

  const triggerEmptyBin = () => {
    setIsSimulating(true);
    soundEffects.playSuccess();
    setSimTelemetry((prev) => ({ ...prev, dustbinDistance: 20.5, full: false }));
  };

  const triggerToxicGas = () => {
    setIsSimulating(true);
    soundEffects.playAlert();
    setSimTelemetry((prev) => ({ ...prev, mqValue: 380 }));
  };

  const triggerCleanAir = () => {
    setIsSimulating(true);
    soundEffects.playSuccess();
    setSimTelemetry((prev) => ({ ...prev, mqValue: 0 }));
  };

  const triggerWetWaste = () => {
    setIsSimulating(true);
    soundEffects.playCoin();
    setSimTelemetry((prev) => ({ ...prev, moisture: 75 }));
  };

  const resetToRealFirebase = () => {
    setIsSimulating(false);
    setSimTelemetry(firebaseState.telemetry);
    soundEffects.playSuccess();
  };

  const calculatedFill = Math.max(
    5,
    Math.min(100, Math.round(((22 - activeTelemetry.dustbinDistance) / 22) * 100))
  );

  return (
    <div className="min-h-screen bg-[#F8FAF6] bg-mesh-glow pb-20 selection:bg-emerald-200">
      <Header
        title="3D Hardware Digital Twin"
        subtitle="Real-time WebGL interactive 3D model streaming from physical IoT Firebase Realtime Database"
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
        {/* HERO BANNER & PRIMARY TAB SWITCHER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white/90 backdrop-blur-xl p-5 sm:p-6 rounded-4xl border border-emerald-900/10 shadow-eco">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-3xl bg-gradient-to-tr from-emerald-600 via-forest to-slate-900 text-white flex items-center justify-center shadow-lg shadow-forest/20 glow-emerald shrink-0">
              <Cpu className="w-7 h-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                  <span>Firebase RTDB Connected</span>
                </span>
                <span className="text-xs text-muted font-bold">Three.js • WebGL 60 FPS • Real-time IoT</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-charcoal mt-1">
                IoT Smart Dustbin 3D Digital Twin
              </h1>
            </div>
          </div>

          {/* Model Mode Switcher */}
          <div className="flex items-center bg-slate-100 p-1.5 rounded-2xl border border-slate-200 self-start md:self-auto">
            <button
              type="button"
              onClick={() => {
                setSelectedTab('CAMPUSRIDE_FIREBASE');
                soundEffects.playCoin();
              }}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer ${
                selectedTab === 'CAMPUSRIDE_FIREBASE'
                  ? 'bg-emerald-700 text-white shadow-md shadow-emerald-700/30'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Database className="w-4 h-4 text-emerald-300" />
              <span>CampusRide RTDB Model</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedTab('MULTI_STUDIO');
                soundEffects.playCoin();
              }}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 cursor-pointer ${
                selectedTab === 'MULTI_STUDIO'
                  ? 'bg-slate-900 text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Box className="w-4 h-4 text-sky-400" />
              <span>Multi-Asset Studio</span>
            </button>
          </div>
        </div>

        {/* ============================================================ */}
        {/* TAB 1: CAMPUSRIDE FIREBASE RTDB 3D MODEL */}
        {/* ============================================================ */}
        {selectedTab === 'CAMPUSRIDE_FIREBASE' && (
          <div className="space-y-6">
            {/* LIVE CONNECTION STATUS BAR */}
            <div className="p-4 bg-slate-950 text-white rounded-3xl border border-emerald-500/30 shadow-xl flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-3 h-3 rounded-full bg-emerald-400 shadow-[0_0_12px_#34D399] animate-pulse shrink-0"></div>
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-emerald-400 flex items-center gap-2">
                    <span>LIVE FIREBASE RTDB TELEMETRY LINK</span>
                    <span className="text-[10px] font-mono px-2 py-0.2 rounded-full bg-emerald-950 border border-emerald-700/50 text-emerald-300">
                      Mode: {firebaseState.mode}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-slate-300 truncate">
                    {firebaseRtdbService.getDatabaseUrl()}/dustbin.json
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono text-slate-400 hidden sm:inline">
                  Last Sync: {firebaseState.lastUpdated}
                </span>

                <button
                  type="button"
                  onClick={handleForceRefresh}
                  disabled={isRefreshing}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                  <span>Sync Now</span>
                </button>

                <a
                  href={`${firebaseRtdbService.getDatabaseUrl()}/dustbin.json`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-all"
                  title="View Raw Firebase JSON"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* 3D INTERACTIVE VIEWER CONTAINER */}
            <div className="h-[520px] w-full rounded-4xl overflow-hidden shadow-2xl border border-emerald-900/20">
              <CampusRideSmartBin3D
                telemetry={activeTelemetry}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                isSimulated={isSimulating}
              />
            </div>

            {/* REAL-TIME TELEMETRY CARDS (ALL 7 SENSORS) */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
              {/* 1. Dustbin Distance (Depth) */}
              <div className="p-3.5 bg-white rounded-3xl border border-sage/80 shadow-xs hover:border-emerald-300 transition-all">
                <div className="flex items-center justify-between text-muted text-[10px] font-extrabold uppercase">
                  <span>Depth Sonar</span>
                  <Activity className="w-3.5 h-3.5 text-forest" />
                </div>
                <div className="text-lg font-black text-charcoal mt-1">
                  {activeTelemetry.dustbinDistance.toFixed(1)} <span className="text-xs text-muted">cm</span>
                </div>
                <div className="text-[10px] font-bold text-forest mt-0.5">
                  {calculatedFill}% Full
                </div>
              </div>

              {/* 2. Hand Distance (Proximity) */}
              <div className={`p-3.5 rounded-3xl border shadow-xs transition-all ${
                activeTelemetry.handDistance > 0 && activeTelemetry.handDistance <= 22
                  ? 'bg-amber-50/80 border-amber-300'
                  : 'bg-white border-sage/80'
              }`}>
                <div className="flex items-center justify-between text-muted text-[10px] font-extrabold uppercase">
                  <span>Hand Proximity</span>
                  <Hand className="w-3.5 h-3.5 text-amber-500" />
                </div>
                <div className="text-lg font-black text-charcoal mt-1">
                  {activeTelemetry.handDistance < 0 ? 'None' : `${activeTelemetry.handDistance.toFixed(1)} cm`}
                </div>
                <div className={`text-[10px] font-bold mt-0.5 ${
                  activeTelemetry.handDistance > 0 && activeTelemetry.handDistance <= 22
                    ? 'text-amber-700 animate-pulse'
                    : 'text-muted'
                }`}>
                  {activeTelemetry.handDistance > 0 && activeTelemetry.handDistance <= 22
                    ? '👐 Lid Open'
                    : '💤 Lid Closed'}
                </div>
              </div>

              {/* 3. MQ Gas Value */}
              <div className={`p-3.5 rounded-3xl border shadow-xs transition-all ${
                activeTelemetry.mqValue >= 100
                  ? 'bg-red-50/80 border-red-300'
                  : 'bg-white border-sage/80'
              }`}>
                <div className="flex items-center justify-between text-muted text-[10px] font-extrabold uppercase">
                  <span>MQ-135 Gas</span>
                  <Flame className="w-3.5 h-3.5 text-red-500" />
                </div>
                <div className="text-lg font-black text-charcoal mt-1">
                  {activeTelemetry.mqValue} <span className="text-xs text-muted">PPM</span>
                </div>
                <div className={`text-[10px] font-bold mt-0.5 ${
                  activeTelemetry.mqValue >= 100 ? 'text-red-700 animate-pulse' : 'text-forest'
                }`}>
                  {activeTelemetry.mqValue >= 100 ? '☣️ Hazardous' : '🌿 Clean Air'}
                </div>
              </div>

              {/* 4. Temperature */}
              <div className="p-3.5 bg-white rounded-3xl border border-sage/80 shadow-xs">
                <div className="flex items-center justify-between text-muted text-[10px] font-extrabold uppercase">
                  <span>Temperature</span>
                  <Thermometer className="w-3.5 h-3.5 text-amber-500" />
                </div>
                <div className="text-lg font-black text-charcoal mt-1">
                  {activeTelemetry.temperature.toFixed(1)} <span className="text-xs text-muted">°C</span>
                </div>
                <div className="text-[10px] font-bold text-muted mt-0.5">
                  Internal DHT22
                </div>
              </div>

              {/* 5. Humidity */}
              <div className="p-3.5 bg-white rounded-3xl border border-sage/80 shadow-xs">
                <div className="flex items-center justify-between text-muted text-[10px] font-extrabold uppercase">
                  <span>Humidity</span>
                  <Droplets className="w-3.5 h-3.5 text-sky-500" />
                </div>
                <div className="text-lg font-black text-charcoal mt-1">
                  {activeTelemetry.humidity.toFixed(1)} <span className="text-xs text-muted">%</span>
                </div>
                <div className="text-[10px] font-bold text-muted mt-0.5">
                  Relative Chamber
                </div>
              </div>

              {/* 6. Moisture Probe */}
              <div className="p-3.5 bg-white rounded-3xl border border-sage/80 shadow-xs">
                <div className="flex items-center justify-between text-muted text-[10px] font-extrabold uppercase">
                  <span>Moisture</span>
                  <Droplets className="w-3.5 h-3.5 text-blue-500" />
                </div>
                <div className="text-lg font-black text-charcoal mt-1">
                  {activeTelemetry.moisture}
                </div>
                <div className={`text-[10px] font-bold mt-0.5 ${
                  activeTelemetry.moisture > 0 ? 'text-blue-600' : 'text-muted'
                }`}>
                  {activeTelemetry.moisture > 0 ? '💧 Wet Waste' : '🍂 Dry Waste'}
                </div>
              </div>

              {/* 7. Capacity Status */}
              <div className={`p-3.5 rounded-3xl border shadow-xs ${
                activeTelemetry.full ? 'bg-red-50 border-red-300' : 'bg-white border-sage/80'
              }`}>
                <div className="flex items-center justify-between text-muted text-[10px] font-extrabold uppercase">
                  <span>Status</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-forest" />
                </div>
                <div className="text-lg font-black text-charcoal mt-1">
                  {activeTelemetry.full ? 'FULL' : 'OK'}
                </div>
                <div className={`text-[10px] font-bold mt-0.5 ${
                  activeTelemetry.full ? 'text-red-600' : 'text-forest'
                }`}>
                  {activeTelemetry.full ? '🚨 Pickup Req.' : '✅ Operational'}
                </div>
              </div>
            </div>

            {/* HARDWARE SIMULATION & TEST CONTROLS */}
            <div className="bg-white rounded-4xl p-6 border border-sage/80 shadow-eco space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-emerald-100 text-forest rounded-xl">
                    <SlidersHorizontal className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-charcoal">
                      Hardware Testing & Simulation Deck
                    </h3>
                    <p className="text-xs text-muted">
                      Trigger interactive physical events to watch the 3D model react in real time
                    </p>
                  </div>
                </div>

                {isSimulating && (
                  <button
                    type="button"
                    onClick={resetToRealFirebase}
                    className="px-3 py-1.5 rounded-xl text-xs font-black bg-emerald-100 text-forest hover:bg-emerald-200 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Restore Live Firebase RTDB Values</span>
                  </button>
                )}
              </div>

              {/* Quick Preset Action Buttons */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                {/* Wave Hand */}
                <button
                  type="button"
                  onClick={triggerWaveHand}
                  className="p-3 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-2xl text-xs font-bold transition-all text-left cursor-pointer flex flex-col gap-1 shadow-xs"
                >
                  <span className="flex items-center gap-1 font-black text-amber-700">
                    <Hand className="w-4 h-4" />
                    <span>Wave Hand</span>
                  </span>
                  <span className="text-[10px] text-amber-800">
                    Sets handDistance = 8.5cm &rarr; Opens 3D servo lid
                  </span>
                </button>

                {/* Remove Hand */}
                <button
                  type="button"
                  onClick={triggerRemoveHand}
                  className="p-3 bg-slate-50 hover:bg-slate-100 text-slate-800 border border-slate-200 rounded-2xl text-xs font-bold transition-all text-left cursor-pointer flex flex-col gap-1 shadow-xs"
                >
                  <span className="flex items-center gap-1 font-black text-slate-700">
                    <Hand className="w-4 h-4" />
                    <span>Remove Hand</span>
                  </span>
                  <span className="text-[10px] text-slate-500">
                    Sets handDistance = -1.0cm &rarr; Closes lid
                  </span>
                </button>

                {/* Fill Bin */}
                <button
                  type="button"
                  onClick={triggerFillBin}
                  className="p-3 bg-red-50 hover:bg-red-100 text-red-900 border border-red-200 rounded-2xl text-xs font-bold transition-all text-left cursor-pointer flex flex-col gap-1 shadow-xs"
                >
                  <span className="flex items-center gap-1 font-black text-red-700">
                    <Activity className="w-4 h-4" />
                    <span>Fill Bin (3.2cm)</span>
                  </span>
                  <span className="text-[10px] text-red-800">
                    Raises trash volume & triggers full alert ring
                  </span>
                </button>

                {/* Empty Bin */}
                <button
                  type="button"
                  onClick={triggerEmptyBin}
                  className="p-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200 rounded-2xl text-xs font-bold transition-all text-left cursor-pointer flex flex-col gap-1 shadow-xs"
                >
                  <span className="flex items-center gap-1 font-black text-forest">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Empty Bin (20.5cm)</span>
                  </span>
                  <span className="text-[10px] text-emerald-700">
                    Lowers waste level & clears full flag
                  </span>
                </button>

                {/* Spike Toxic Gas */}
                <button
                  type="button"
                  onClick={triggerToxicGas}
                  className="p-3 bg-rose-50 hover:bg-rose-100 text-rose-900 border border-rose-200 rounded-2xl text-xs font-bold transition-all text-left cursor-pointer flex flex-col gap-1 shadow-xs"
                >
                  <span className="flex items-center gap-1 font-black text-rose-700">
                    <Flame className="w-4 h-4" />
                    <span>Spike Gas (380 PPM)</span>
                  </span>
                  <span className="text-[10px] text-rose-800">
                    Activates toxic alarm & rising smoke particles
                  </span>
                </button>

                {/* Wet Waste */}
                <button
                  type="button"
                  onClick={triggerWetWaste}
                  className="p-3 bg-sky-50 hover:bg-sky-100 text-sky-900 border border-sky-200 rounded-2xl text-xs font-bold transition-all text-left cursor-pointer flex flex-col gap-1 shadow-xs"
                >
                  <span className="flex items-center gap-1 font-black text-sky-700">
                    <Droplets className="w-4 h-4" />
                    <span>Wet Waste (75)</span>
                  </span>
                  <span className="text-[10px] text-sky-800">
                    Illuminates copper moisture probe LED
                  </span>
                </button>
              </div>

              {/* Interactive Sliders Row */}
              <div className="grid md:grid-cols-3 gap-5 pt-3 border-t border-slate-100">
                {/* Distance Slider */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-charcoal">
                    <span>Depth Distance (HC-SR04)</span>
                    <span className="font-mono text-forest">{activeTelemetry.dustbinDistance.toFixed(1)} cm</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="22"
                    step="0.5"
                    value={activeTelemetry.dustbinDistance}
                    onChange={(e) => {
                      setIsSimulating(true);
                      setSimTelemetry((prev) => ({
                        ...prev,
                        dustbinDistance: parseFloat(e.target.value),
                        full: parseFloat(e.target.value) < 4,
                      }));
                    }}
                    className="w-full accent-forest cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-muted font-mono">
                    <span>1cm (Full)</span>
                    <span>11cm (Mid)</span>
                    <span>22cm (Empty)</span>
                  </div>
                </div>

                {/* Hand Proximity Slider */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-charcoal">
                    <span>Hand Proximity (Touchless Sensor)</span>
                    <span className="font-mono text-amber-600">
                      {activeTelemetry.handDistance < 0 ? 'No Hand (-1)' : `${activeTelemetry.handDistance.toFixed(1)} cm`}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="-1"
                    max="35"
                    step="1"
                    value={activeTelemetry.handDistance}
                    onChange={(e) => {
                      setIsSimulating(true);
                      setSimTelemetry((prev) => ({
                        ...prev,
                        handDistance: parseFloat(e.target.value),
                      }));
                    }}
                    className="w-full accent-amber-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-muted font-mono">
                    <span>-1cm (Idle)</span>
                    <span>15cm (Wave Hand)</span>
                    <span>35cm (Far)</span>
                  </div>
                </div>

                {/* Gas Slider */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-charcoal">
                    <span>Gas PPM (MQ-135 Sensor)</span>
                    <span className="font-mono text-rose-600">{activeTelemetry.mqValue} PPM</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="500"
                    step="10"
                    value={activeTelemetry.mqValue}
                    onChange={(e) => {
                      setIsSimulating(true);
                      setSimTelemetry((prev) => ({
                        ...prev,
                        mqValue: parseInt(e.target.value),
                      }));
                    }}
                    className="w-full accent-rose-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-muted font-mono">
                    <span>0 (Clean)</span>
                    <span>100 (Threshold)</span>
                    <span>500 (Hazard)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* HARDWARE BOM & SENSOR SPECIFICATIONS */}
            <div className="bg-white rounded-4xl p-6 border border-sage/80 shadow-eco">
              <h3 className="text-base font-black text-charcoal mb-4 flex items-center gap-2">
                <Shield className="w-4 h-4 text-emerald-600" />
                <span>Physical IoT Hardware Component Architecture</span>
              </h3>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {[
                  {
                    sensor: 'Dual HC-SR04 Sonar Modules',
                    role: 'Hand proximity detection (front) + trash depth measurement (internal lid).',
                    spec: 'Operating Voltage 5V, ±2mm ultrasonic precision, 15° cone.',
                  },
                  {
                    sensor: 'SG90 / MG996R Servo Actuator',
                    role: 'Touchless automatic motorized lid opening when hand is within 20cm.',
                    spec: 'PWM Duty Cycle 50Hz, 1.8kg·cm torque, 0.1s response.',
                  },
                  {
                    sensor: 'MQ-135 Gas & Air Quality Sensor',
                    role: 'Monitors ammonia, methane, sulfide, and toxic fumes from decomposing waste.',
                    spec: 'Heated SnO2 sensing layer, 10-1000 PPM sensitivity.',
                  },
                  {
                    sensor: 'DHT22 Environmental Sensor',
                    role: 'Monitors chamber internal temperature and relative humidity.',
                    spec: '-40 to 80°C range, 0-100% RH range, ±0.5°C accuracy.',
                  },
                  {
                    sensor: 'Resistive Soil / Waste Moisture Probe',
                    role: 'Distinguishes between wet and dry waste categories.',
                    spec: 'Analog voltage comparator with LM393 chip, nickel-plated probes.',
                  },
                  {
                    sensor: 'ESP32 Dual-Core Microcontroller',
                    role: 'Processes ADC sensor readings and pushes live telemetry to Firebase RTDB.',
                    spec: 'Wi-Fi 802.11 b/g/n, FreeRTOS dual-task loop, HTTPS JSON client.',
                  },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:border-emerald-200 transition-colors"
                  >
                    <div className="text-xs font-extrabold text-charcoal">{item.sensor}</div>
                    <div className="text-[11px] text-slate-600 mt-1 font-medium">{item.role}</div>
                    <div className="text-[10px] text-muted font-mono mt-1.5 pt-1.5 border-t border-slate-200/60">
                      {item.spec}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* TAB 2: MULTI-ASSET 3D DIGITAL TWIN STUDIO */}
        {/* ============================================================ */}
        {selectedTab === 'MULTI_STUDIO' && (
          <div className="space-y-6">
            <DigitalTwinStudio3D
              initialModel="campusride-bin"
              fillLevel={calculatedFill}
              temperature={activeTelemetry.temperature}
              battery={92}
            />
          </div>
        )}
      </main>
    </div>
  );
};