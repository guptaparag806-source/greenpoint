import React, { useState, useEffect } from 'react';
import {
  X,
  Cpu,
  AlertTriangle,
  Battery,
  Thermometer,
  Droplets,
  Radio,
  Zap,
  Sparkles,
  CheckCircle2,
  Activity,
  Gauge,
  Wifi,
  Sun,
  Scale
} from 'lucide-react';
import { useEcoStore } from '../../store/useEcoStore';
import { generateIoTSensorPacket } from '../../utils/iotTelemetryEngine';
import { soundEffects } from '../../utils/audio';
import { canViewRawTelemetry } from '../../utils/rbac';

export const IoTSimulatorPanel: React.FC = () => {
  const {
    user,
    isIoTSimulatorOpen,
    setIoTSimulatorOpen,
    smartBins,
    activeDemoBinId,
    setActiveDemoBin,
    updateBinTelemetry,
  } = useEcoStore();

  const [isAutoPulsing, setIsAutoPulsing] = useState(false);

  const currentBin = smartBins.find((b) => b.id === activeDemoBinId) || smartBins[0];
  const packet = generateIoTSensorPacket(currentBin);

  // Background Auto Telemetry Pulse Generator
  useEffect(() => {
    let interval: any = null;
    if (isAutoPulsing && isIoTSimulatorOpen && canViewRawTelemetry(user?.role)) {
      interval = setInterval(() => {
        // Minor natural fluctuations in temperature & battery
        const tempDelta = (Math.random() - 0.5) * 0.4;
        const newTemp = Math.max(18, Math.min(42, currentBin.temperature + tempDelta));
        const solarWatts = Math.max(10, Math.min(65, (currentBin.solarPowerWatts || 45) + (Math.random() - 0.5) * 4));

        updateBinTelemetry(currentBin.id, {
          temperature: parseFloat(newTemp.toFixed(1)),
          solarPowerWatts: Math.round(solarWatts),
        });
      }, 3000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isAutoPulsing, isIoTSimulatorOpen, currentBin.id, currentBin.temperature, currentBin.solarPowerWatts, user?.role]);

  if (!isIoTSimulatorOpen || !canViewRawTelemetry(user?.role)) return null;

  const handleFillChange = (newFill: number) => {
    let newStatus = currentBin.status;
    let newGas = currentBin.gasLevel;

    if (newFill >= 90) {
      newStatus = 'Collection Required';
      newGas = 'Warning';
      soundEffects.playAlert();
    } else if (newFill >= 80) {
      newStatus = 'Almost Full';
      newGas = 'Moderate';
    } else if (newStatus !== 'Offline') {
      newStatus = 'Healthy';
      newGas = 'Normal';
    }

    updateBinTelemetry(currentBin.id, {
      fillLevel: newFill,
      status: newStatus,
      gasLevel: newGas,
    });
  };

  const handleTriggerOverflow = () => {
    handleFillChange(94);
    updateBinTelemetry(currentBin.id, {
      temperature: 34,
      gasLevel: 'Warning',
      status: 'Collection Required',
    });
    soundEffects.playAlert();
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 w-[420px] max-w-[95vw] bg-slate-950/95 backdrop-blur-2xl text-white rounded-4xl p-5 border-2 border-emerald-500/50 shadow-[0_20px_60px_rgba(0,0,0,0.6)] animate-in slide-in-from-bottom-5 select-none max-h-[85vh] overflow-y-auto">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/40">
            <Cpu className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-black text-white flex items-center gap-1.5">
              IoT HARDWARE TELEMETRY
              <span className="text-[9px] bg-emerald-500/20 text-emerald-300 font-mono px-2 py-0.5 rounded-full uppercase border border-emerald-500/40 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                LoRaWAN 868MHz
              </span>
            </h3>
            <p className="text-[10px] text-emerald-300 font-mono">Telemetry Node: {currentBin.code} • Active Stream</p>
          </div>
        </div>
        <button
          onClick={() => setIoTSimulatorOpen(false)}
          className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Target Node Dropdown */}
      <div className="mt-3.5">
        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
          Select Smart Bin Telemetry Node
        </label>
        <select
          value={currentBin.id}
          onChange={(e) => setActiveDemoBin(e.target.value)}
          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
        >
          {smartBins.map((b) => (
            <option key={b.id} value={b.id}>
              {b.code} — {b.locationName} ({b.fillLevel}% • {b.status})
            </option>
          ))}
        </select>
      </div>

      {/* LIVE SENSOR METRICS HUD */}
      <div className="grid grid-cols-3 gap-2 my-3.5 text-center text-xs">
        {/* 1. Ultrasonic Sensor */}
        <div className="p-2.5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <span className="text-[9px] text-emerald-400 block font-bold uppercase">Ultrasonic Depth</span>
          <span className="text-sm font-mono font-black text-white">{packet.ultrasonicDistanceCm} cm</span>
          <span className="text-[9px] text-slate-400 block mt-0.5">{packet.calculatedFillPercent}% Full</span>
        </div>

        {/* 2. MQ-4 Methane Sensor */}
        <div className="p-2.5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <span className="text-[9px] text-amber-400 block font-bold uppercase">MQ-4 Methane</span>
          <span className="text-sm font-mono font-black text-amber-300">{packet.methanePpm} ppm</span>
          <span className={`text-[9px] block font-bold mt-0.5 ${packet.gasStatus === 'Warning' ? 'text-rose-400 animate-pulse' : 'text-emerald-400'}`}>
            {packet.gasStatus}
          </span>
        </div>

        {/* 3. Solar & Battery */}
        <div className="p-2.5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <span className="text-[9px] text-blue-400 block font-bold uppercase">Solar Battery</span>
          <span className="text-sm font-mono font-black text-blue-300">{packet.batteryVoltageVolts}V</span>
          <span className="text-[9px] text-slate-400 block mt-0.5">{packet.batteryPercent}% ⚡</span>
        </div>
      </div>

      {/* HARDWARE OVERRIDE SLIDERS */}
      <div className="space-y-3 bg-slate-900/60 p-3.5 rounded-2xl border border-slate-800">
        {/* Fill Level Slider */}
        <div>
          <div className="flex justify-between items-center text-xs mb-1">
            <span className="font-bold text-slate-300 flex items-center gap-1">
              <Gauge className="w-3.5 h-3.5 text-emerald-400" />
              Fill Level Sensor (Ultrasonic):
            </span>
            <span className="font-mono font-black text-emerald-400">{currentBin.fillLevel}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={currentBin.fillLevel}
            onChange={(e) => handleFillChange(Number(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
          />
        </div>

        {/* Internal Temperature Slider */}
        <div>
          <div className="flex justify-between items-center text-xs mb-1">
            <span className="font-bold text-slate-300 flex items-center gap-1">
              <Thermometer className="w-3.5 h-3.5 text-rose-400" />
              Internal Temperature (DHT22):
            </span>
            <span className="font-mono font-black text-white">{currentBin.temperature}°C</span>
          </div>
          <input
            type="range"
            min="15"
            max="55"
            value={currentBin.temperature}
            onChange={(e) => updateBinTelemetry(currentBin.id, { temperature: Number(e.target.value) })}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500"
          />
        </div>

        {/* Solar Power Irradiance Slider */}
        <div>
          <div className="flex justify-between items-center text-xs mb-1">
            <span className="font-bold text-slate-300 flex items-center gap-1">
              <Sun className="w-3.5 h-3.5 text-amber-400" />
              Solar PV Generation (MPPT):
            </span>
            <span className="font-mono font-black text-amber-300">{currentBin.solarPowerWatts || 45} Watts</span>
          </div>
          <input
            type="range"
            min="0"
            max="75"
            value={currentBin.solarPowerWatts || 45}
            onChange={(e) => updateBinTelemetry(currentBin.id, { solarPowerWatts: Number(e.target.value) })}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
          />
        </div>
      </div>

      {/* QUICK HARDWARE TRIGGERS */}
      <div className="grid grid-cols-2 gap-2 mt-3.5">
        <button
          onClick={handleTriggerOverflow}
          className="py-2.5 px-3 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer"
        >
          <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
          <span>Trigger 94% Overflow</span>
        </button>

        <button
          onClick={() => {
            setIsAutoPulsing(!isAutoPulsing);
            soundEffects.playCoin();
          }}
          className={`py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all cursor-pointer border ${
            isAutoPulsing
              ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-md shadow-emerald-500/30'
              : 'bg-white/10 hover:bg-white/20 text-slate-300 border-white/10'
          }`}
        >
          <Activity className={`w-3.5 h-3.5 ${isAutoPulsing ? 'animate-spin' : ''}`} />
          <span>{isAutoPulsing ? 'Live Pulsing: ON' : 'Start Live Telemetry'}</span>
        </button>
      </div>
    </div>
  );
};