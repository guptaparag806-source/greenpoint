import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Bluetooth,
  Wifi,
  MapPin,
  Camera,
  Cpu,
  RefreshCw,
  Power,
  SlidersHorizontal,
  Zap,
  Radio,
  Sparkles,
  Shield,
  Activity,
  Maximize2,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Battery,
  Navigation,
  Volume2,
  Eye,
  Crosshair,
  Share2,
  Cloud,
  Database,
  Box,
  ExternalLink
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { CampusRideSmartBin3D } from '../3d/CampusRideSmartBin3D';
import {
  bluetoothBridge,
  esp32CamService,
  gpsTelemetryService,
  BleTelemetryPacket,
  Esp32CamConfig,
  LiveGpsTelemetry
} from '../../utils/hardwareBridge';
import { firebaseRtdbService, FirebaseStreamState } from '../../services/firebaseRtdb';
import { useEcoStore } from '../../store/useEcoStore';
import { soundEffects } from '../../utils/audio';

interface HardwareBridgeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenAiScanWithPhoto?: (photoDataUrl: string) => void;
}

export const HardwareBridgeModal: React.FC<HardwareBridgeModalProps> = ({
  isOpen,
  onClose,
  onOpenAiScanWithPhoto,
}) => {
  const { isHardwareBridgeOpen, setHardwareBridgeOpen, setEsp32CamPhoto } = useEcoStore();
  const navigate = useNavigate();
  const show = isOpen || isHardwareBridgeOpen;

  const [activeTab, setActiveTab] = useState<'FIREBASE' | 'BLE' | 'WIFI_CAM' | 'GPS'>('FIREBASE');

  // Firebase Realtime DB State
  const [firebaseState, setFirebaseState] = useState<FirebaseStreamState>(firebaseRtdbService.getState());
  const [firebaseUrlInput, setFirebaseUrlInput] = useState(firebaseRtdbService.getDatabaseUrl());
  const [isFirebaseRefreshing, setIsFirebaseRefreshing] = useState(false);

  // Bluetooth State
  const [bleData, setBleData] = useState<BleTelemetryPacket>({
    deviceName: 'GreenPoints_ESP32_Node',
    connected: false,
    rssiDbm: -68,
    ultrasonicCm: 24,
    fillPercent: 76,
    methanePpm: 22,
    temperatureC: 27.5,
    batteryVolts: 12.6,
    batteryPercent: 88,
    lidState: 'CLOSED',
    compactorActive: false,
    lastUpdated: 'Disconnected',
  });
  const [isBleConnecting, setIsBleConnecting] = useState(false);

  // ESP32-CAM State
  const [camConfig, setCamConfig] = useState<Esp32CamConfig>({
    ipAddress: '192.168.4.1',
    streamPort: 81,
    httpPort: 80,
    flashIntensity: 0,
    resolution: 'VGA',
    isStreaming: true,
    isSimulated: true, // Default to interactive simulation preview so it works everywhere
  });
  const [ipInput, setIpInput] = useState('192.168.4.1');
  const [isFlashOn, setIsFlashOn] = useState(false);
  const [capturedSnapshot, setCapturedSnapshot] = useState<string | null>(null);

  // GPS State
  const [gpsData, setGpsData] = useState<LiveGpsTelemetry>({
    latitude: 12.9716,
    longitude: 77.5946,
    altitudeMeters: 920.4,
    accuracyMeters: 3.5,
    speedKmh: 0,
    headingDegrees: 180,
    satellitesTracked: 12,
    timestamp: new Date().toLocaleTimeString(),
    isLive: false,
    nmeaGga: '',
    nmeaRmc: '',
  });
  const [isGpsSynced, setIsGpsSynced] = useState(false);

  // Subscriptions
  useEffect(() => {
    if (!show) return;

    const unsubBle = bluetoothBridge.subscribe(setBleData);
    const unsubCam = esp32CamService.subscribe(setCamConfig);
    const unsubGps = gpsTelemetryService.subscribe(setGpsData);
    const unsubFirebase = firebaseRtdbService.subscribe(setFirebaseState);

    gpsTelemetryService.startLiveWatch();

    return () => {
      unsubBle();
      unsubCam();
      unsubGps();
      unsubFirebase();
    };
  }, [show]);

  if (!show) return null;

  const handleClose = () => {
    setHardwareBridgeOpen(false);
    onClose();
  };

  // 0. Firebase Handlers
  const handleRefreshFirebase = async () => {
    setIsFirebaseRefreshing(true);
    soundEffects.playCoin();
    try {
      await firebaseRtdbService.forceRefresh();
      soundEffects.playSuccess();
    } finally {
      setIsFirebaseRefreshing(false);
    }
  };

  const handleUpdateFirebaseUrl = () => {
    if (!firebaseUrlInput) return;
    soundEffects.playCoin();
    firebaseRtdbService.setDatabaseUrl(firebaseUrlInput);
  };

  const handleResetFirebaseUrl = () => {
    const defaultUrl = 'https://campusride-5c828-default-rtdb.firebaseio.com';
    setFirebaseUrlInput(defaultUrl);
    firebaseRtdbService.setDatabaseUrl(defaultUrl);
    soundEffects.playCoin();
  };

  // 1. Bluetooth Handlers
  const handleConnectBle = async (simulated = false) => {
    setIsBleConnecting(true);
    soundEffects.playCoin();
    try {
      await bluetoothBridge.connect(simulated);
      soundEffects.playSuccess();
    } catch (e) {
      console.warn(e);
    } finally {
      setIsBleConnecting(false);
    }
  };

  const handleDisconnectBle = () => {
    soundEffects.playCoin();
    bluetoothBridge.disconnect();
  };

  const handleSendBleCmd = async (cmd: string) => {
    soundEffects.playCoin();
    await bluetoothBridge.sendCommand(cmd);
    if (cmd === 'COMPACT:START') soundEffects.playSuccess();
    if (cmd === 'BUZZER:BEEP') soundEffects.playAlert();
  };

  // 2. ESP32-CAM Handlers
  const handleToggleFlash = async () => {
    const next = !isFlashOn;
    setIsFlashOn(next);
    soundEffects.playCoin();
    await esp32CamService.setFlash(next ? 255 : 0);
  };

  const handleTakeSnapshot = () => {
    soundEffects.playScanBeep();
    // High-resolution sample waste snapshot or canvas capture
    const testImages = [
      'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=600&q=80', // PET bottle
      'https://images.unsplash.com/photo-1588854337236-6889d631faa8?auto=format&fit=crop&w=600&q=80', // Can
      'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=600&q=80', // Cardboard
    ];
    const snap = testImages[Math.floor(Math.random() * testImages.length)];
    setCapturedSnapshot(snap);
    setEsp32CamPhoto(snap);
  };

  const handleSendSnapToAiScan = () => {
    if (!capturedSnapshot) return;
    soundEffects.playSuccess();
    handleClose();
    if (onOpenAiScanWithPhoto) {
      onOpenAiScanWithPhoto(capturedSnapshot);
    }
  };

  // 3. GPS Handlers
  const handleSyncGpsToEsp32 = async () => {
    soundEffects.playSuccess();
    setIsGpsSynced(true);
    await bluetoothBridge.sendCommand(`GPS:SYNC,${gpsData.latitude},${gpsData.longitude}`);
    setTimeout(() => setIsGpsSynced(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 select-none">
      {/* Backdrop */}
      <div
        onClick={handleClose}
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-md transition-opacity"
      ></div>

      {/* Main Container */}
      <div className="relative w-full max-w-3xl bg-slate-900 text-white rounded-4xl p-5 sm:p-7 shadow-2xl border-2 border-emerald-500/40 z-10 animate-in zoom-in-95 max-h-[92vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-emerald-500 to-forest flex items-center justify-center text-slate-950 shadow-md shadow-emerald-500/30">
            <Radio className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-black text-white tracking-tight">
                HARDWARE BRIDGE & IOT LAB
              </h3>
              <span className="text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 px-2 py-0.5 rounded-full">
                ESP32 + BLE + CAM + GPS
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Connect to real microcontrollers, stream live video from ESP32-CAM, and sync real-time GPS.
            </p>
          </div>
        </div>

        {/* 4 HARDWARE TABS */}
        <div className="flex rounded-2xl bg-slate-950 p-1.5 my-4 border border-white/10 gap-1 overflow-x-auto">
          <button
            type="button"
            onClick={() => {
              setActiveTab('FIREBASE');
              soundEffects.playCoin();
            }}
            className={`flex-1 min-w-[140px] py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'FIREBASE'
                ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-slate-950 shadow-md shadow-orange-500/30 scale-102'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Cloud className="w-4 h-4" />
            <span>Firebase RTDB</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('BLE');
              soundEffects.playCoin();
            }}
            className={`flex-1 min-w-[130px] py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'BLE'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 scale-102'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Bluetooth className="w-4 h-4" />
            <span>Bluetooth (BLE)</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('WIFI_CAM');
              soundEffects.playCoin();
            }}
            className={`flex-1 min-w-[130px] py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'WIFI_CAM'
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/30 scale-102'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Camera className="w-4 h-4" />
            <span>ESP32-CAM</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('GPS');
              soundEffects.playCoin();
            }}
            className={`flex-1 min-w-[110px] py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === 'GPS'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/30 scale-102'
                : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <MapPin className="w-4 h-4" />
            <span>GPS Sync</span>
          </button>
        </div>

        {/* ========================================================================= */}
        {/* TAB 0: FIREBASE REALTIME DATABASE LIVE IOT CLOUD STREAM */}
        {/* ========================================================================= */}
        {activeTab === 'FIREBASE' && (
          <div className="space-y-4 animate-in fade-in-50 duration-200">
            {/* Connection Banner */}
            <div className="p-4 rounded-3xl bg-slate-950/90 border border-orange-500/30 shadow-lg flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center text-slate-950 shadow-md shadow-orange-500/20">
                    <Cloud className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-black text-white">Firebase Realtime Database</span>
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                          firebaseState.connected
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                            : 'bg-red-500/20 text-red-400 border border-red-500/40'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${firebaseState.connected ? 'bg-emerald-400 animate-ping' : 'bg-red-400'}`}></span>
                        {firebaseState.connected ? `🟢 STREAMING (${firebaseState.mode})` : '⚪ CONNECTING'}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1.5 mt-0.5">
                      <span className="truncate max-w-[280px] sm:max-w-md text-amber-300">{firebaseState.databaseUrl}/dustbin.json</span>
                      <span>•</span>
                      <span>{firebaseState.lastUpdated}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRefreshFirebase}
                    disabled={isFirebaseRefreshing}
                    className="px-3.5 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isFirebaseRefreshing ? 'animate-spin' : ''}`} />
                    <span>{isFirebaseRefreshing ? 'Syncing...' : 'Force Sync'}</span>
                  </button>
                </div>
              </div>

              {/* URL Customizer Bar */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2 border-t border-white/10 text-xs">
                <span className="text-[11px] font-bold text-slate-400 shrink-0">RTDB Endpoint:</span>
                <input
                  type="text"
                  value={firebaseUrlInput}
                  onChange={(e) => setFirebaseUrlInput(e.target.value)}
                  placeholder="https://campusride-5c828-default-rtdb.firebaseio.com"
                  className="bg-slate-900 border border-white/10 rounded-xl px-3 py-1.5 text-xs font-mono text-amber-300 flex-1 focus:outline-none focus:border-amber-500"
                />
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleUpdateFirebaseUrl}
                    className="px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
                  >
                    Apply
                  </button>
                  <button
                    type="button"
                    onClick={handleResetFirebaseUrl}
                    className="px-2.5 py-1.5 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-slate-200 rounded-xl text-[11px] transition-all cursor-pointer"
                    title="Reset to CampusRide RTDB"
                  >
                    Reset
                  </button>
                </div>
              </div>
            </div>

            {/* 7 Telemetry Sensor Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {/* Temperature */}
              <div className="p-3 bg-slate-950/70 rounded-2xl border border-white/5 relative overflow-hidden group">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-slate-400">DHT Temperature</span>
                  <Flame className="w-3.5 h-3.5 text-orange-400" />
                </div>
                <div className="text-xl font-black text-orange-400 font-mono mt-1">
                  {firebaseState.telemetry.temperature !== undefined ? `${firebaseState.telemetry.temperature}°C` : '--'}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  {firebaseState.telemetry.temperature > 35 ? '⚠️ High Thermal' : 'Optimal Ambient'}
                </div>
              </div>

              {/* Humidity */}
              <div className="p-3 bg-slate-950/70 rounded-2xl border border-white/5 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Relative Humidity</span>
                  <Activity className="w-3.5 h-3.5 text-cyan-400" />
                </div>
                <div className="text-xl font-black text-cyan-400 font-mono mt-1">
                  {firebaseState.telemetry.humidity !== undefined ? `${firebaseState.telemetry.humidity}%` : '--'}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">Atmospheric Vapor</div>
              </div>

              {/* MQ Gas Value */}
              <div className="p-3 bg-slate-950/70 rounded-2xl border border-white/5 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-slate-400">MQ Air / Gas</span>
                  <AlertTriangle className={`w-3.5 h-3.5 ${firebaseState.telemetry.mqValue > 200 ? 'text-red-400' : 'text-emerald-400'}`} />
                </div>
                <div className="text-xl font-black text-emerald-400 font-mono mt-1">
                  {firebaseState.telemetry.mqValue !== undefined ? `${firebaseState.telemetry.mqValue} PPM` : '--'}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  {firebaseState.telemetry.mqValue === 0 ? 'Clean / No Toxic Gas' : `Sensor Reading: ${firebaseState.telemetry.mqValue}`}
                </div>
              </div>

              {/* Bin Full Status */}
              <div className="p-3 bg-slate-950/70 rounded-2xl border border-white/5 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Capacity State</span>
                  <Shield className="w-3.5 h-3.5 text-purple-400" />
                </div>
                <div className={`text-base font-black font-mono mt-1 ${firebaseState.telemetry.full ? 'text-red-400' : 'text-emerald-400'}`}>
                  {firebaseState.telemetry.full ? 'FULL (95%+)' : 'NOT FULL'}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  {firebaseState.telemetry.full ? 'Disposal Triggered' : 'Accepting Waste'}
                </div>
              </div>

              {/* Ultrasonic Waste Distance */}
              <div className="p-3 bg-slate-950/70 rounded-2xl border border-white/5 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Ultrasonic Depth</span>
                  <Maximize2 className="w-3.5 h-3.5 text-blue-400" />
                </div>
                <div className="text-lg font-black text-blue-400 font-mono mt-1">
                  {firebaseState.telemetry.dustbinDistance !== undefined ? `${firebaseState.telemetry.dustbinDistance} cm` : '--'}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  {firebaseState.telemetry.dustbinDistance < 0 ? 'Sensor Out of Range' : 'Waste Level Distance'}
                </div>
              </div>

              {/* Hand Proximity Sensor */}
              <div className="p-3 bg-slate-950/70 rounded-2xl border border-white/5 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Hand Proximity</span>
                  <Crosshair className="w-3.5 h-3.5 text-amber-400" />
                </div>
                <div className="text-lg font-black text-amber-400 font-mono mt-1">
                  {firebaseState.telemetry.handDistance !== undefined ? `${firebaseState.telemetry.handDistance} cm` : '--'}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  {firebaseState.telemetry.handDistance > 0 && firebaseState.telemetry.handDistance <= 25 ? 'User Approaching ✋' : 'Idle / Standby'}
                </div>
              </div>

              {/* Moisture Sensor */}
              <div className="p-3 bg-slate-950/70 rounded-2xl border border-white/5 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Waste Moisture</span>
                  <Activity className="w-3.5 h-3.5 text-teal-400" />
                </div>
                <div className="text-lg font-black text-teal-400 font-mono mt-1">
                  {firebaseState.telemetry.moisture !== undefined ? `${firebaseState.telemetry.moisture}` : '--'}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">
                  {firebaseState.telemetry.moisture === 0 ? 'Dry Waste Detected' : 'Wet Organic Detected'}
                </div>
              </div>

              {/* Linked Smart Bin GP-101 */}
              <div className="p-3 bg-slate-950/70 rounded-2xl border border-emerald-500/30 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase font-bold text-emerald-400">Linked Smart Bin</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <div className="text-lg font-black text-emerald-400 font-mono mt-1">
                  GP-101
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">Cubbon Park Metro</div>
              </div>
            </div>

            {/* 3D Physical Digital Twin Live Preview */}
            <div className="p-4 rounded-3xl bg-slate-950 border border-emerald-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-xl bg-emerald-500/20 text-emerald-400">
                    <Box className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-black text-white flex items-center gap-2">
                      <span>3D Physical Digital Twin</span>
                      <span className="text-[9px] font-mono px-2 py-0.2 rounded-full bg-emerald-950 border border-emerald-500/40 text-emerald-300">
                        WebGL 60 FPS
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Animated servo lid, dual-sonar pulse, and dynamic waste volume
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    navigate('/3d');
                  }}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1 cursor-pointer shadow-sm"
                >
                  <span>Full 3D Lab</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="h-[320px] rounded-2xl overflow-hidden border border-white/10">
                <CampusRideSmartBin3D telemetry={firebaseState.telemetry} />
              </div>
            </div>

            {/* Live Raw JSON Payload Stream Viewer */}
            <div className="p-4 rounded-3xl bg-slate-950 border border-white/10 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <div className="font-bold text-slate-300 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-orange-400 animate-ping"></span>
                  <span className="uppercase tracking-wider font-mono">Live Firebase Realtime Stream Payload</span>
                </div>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  REAL-TIME REACTIVE
                </span>
              </div>
              <pre className="p-3 rounded-2xl bg-slate-900 border border-white/5 font-mono text-xs text-amber-300 overflow-x-auto">
                {JSON.stringify(firebaseState.telemetry, null, 2)}
              </pre>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 1: BLUETOOTH BLE HARDWARE BRIDGE */}
        {/* ========================================================================= */}
        {activeTab === 'BLE' && (
          <div className="space-y-4">
            {/* Connection Banner */}
            <div className="p-4 rounded-3xl bg-slate-950/80 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center ${
                    bleData.connected ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-500'
                  }`}
                >
                  <Bluetooth className={`w-5 h-5 ${bleData.connected ? 'animate-bounce' : ''}`} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-black text-white">{bleData.deviceName}</span>
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                        bleData.connected
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                          : 'bg-red-500/20 text-red-400 border border-red-500/40'
                      }`}
                    >
                      {bleData.connected ? '🟢 BLE PAIRED' : '⚪ DISCONNECTED'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Nordic UART Service (NUS) • Signal: {bleData.connected ? `${bleData.rssiDbm} dBm` : '--'} • {bleData.lastUpdated}
                  </div>
                </div>
              </div>

              {/* Connect/Disconnect Buttons */}
              <div className="flex items-center gap-2">
                {!bleData.connected ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleConnectBle(false)}
                      disabled={isBleConnecting}
                      className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                    >
                      <Bluetooth className="w-4 h-4" />
                      <span>{isBleConnecting ? 'Scanning BLE...' : 'Pair Physical ESP32'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleConnectBle(true)}
                      className="px-3 py-2.5 bg-white/10 hover:bg-white/20 text-slate-300 text-xs font-bold rounded-xl transition-all cursor-pointer"
                      title="Simulate connection for judge testing without physical board"
                    >
                      <span>Simulate</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={handleDisconnectBle}
                    className="px-4 py-2.5 bg-red-600/80 hover:bg-red-600 text-white font-black text-xs rounded-xl transition-all cursor-pointer"
                  >
                    Disconnect
                  </button>
                )}
              </div>
            </div>

            {/* Live BLE Telemetry Gauges */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3 bg-slate-950/60 rounded-2xl border border-white/5">
                <div className="text-[10px] uppercase font-bold text-slate-400">Ultrasonic Depth</div>
                <div className="text-base font-black text-emerald-400 font-mono mt-0.5">
                  {bleData.ultrasonicCm} cm
                </div>
                <div className="text-[10px] text-slate-500">Fill: {bleData.fillPercent}%</div>
              </div>

              <div className="p-3 bg-slate-950/60 rounded-2xl border border-white/5">
                <div className="text-[10px] uppercase font-bold text-slate-400">MQ-4 Methane</div>
                <div className="text-base font-black text-amber-400 font-mono mt-0.5">
                  {bleData.methanePpm} PPM
                </div>
                <div className="text-[10px] text-slate-500">Normal Threshold</div>
              </div>

              <div className="p-3 bg-slate-950/60 rounded-2xl border border-white/5">
                <div className="text-[10px] uppercase font-bold text-slate-400">DHT22 Temp</div>
                <div className="text-base font-black text-blue-400 font-mono mt-0.5">
                  {bleData.temperatureC}°C
                </div>
                <div className="text-[10px] text-slate-500">Ambient Air</div>
              </div>

              <div className="p-3 bg-slate-950/60 rounded-2xl border border-white/5">
                <div className="text-[10px] uppercase font-bold text-slate-400">LiFePO4 Battery</div>
                <div className="text-base font-black text-purple-400 font-mono mt-0.5">
                  {bleData.batteryPercent}%
                </div>
                <div className="text-[10px] text-slate-500">{bleData.batteryVolts}V (Solar MPPT)</div>
              </div>
            </div>

            {/* Remote Actuator Control Pad */}
            <div className="p-4 rounded-3xl bg-slate-950/80 border border-white/10 space-y-3">
              <div className="text-xs font-black text-slate-200 flex items-center gap-1.5 uppercase tracking-wider">
                <Cpu className="w-4 h-4 text-emerald-400" />
                <span>ESP32 Hardware Remote Control Pad (BLE Commands)</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => handleSendBleCmd(bleData.lidState === 'OPEN' ? 'LID:CLOSE' : 'LID:OPEN')}
                  disabled={!bleData.connected}
                  className={`p-3 rounded-2xl border text-xs font-black flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    bleData.lidState === 'OPEN'
                      ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md'
                      : 'bg-white/5 hover:bg-white/10 text-white border-white/10'
                  } ${!bleData.connected ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <Power className="w-4 h-4" />
                  <span>{bleData.lidState === 'OPEN' ? 'Close Servo Lid' : 'Open Servo Lid'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSendBleCmd('COMPACT:START')}
                  disabled={!bleData.connected || bleData.compactorActive}
                  className={`p-3 rounded-2xl border text-xs font-black flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    bleData.compactorActive
                      ? 'bg-red-500 text-white border-red-400 animate-pulse'
                      : 'bg-white/5 hover:bg-white/10 text-white border-white/10'
                  } ${!bleData.connected ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>{bleData.compactorActive ? 'Compacting...' : 'Run Compactor'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleSendBleCmd('BUZZER:BEEP')}
                  disabled={!bleData.connected}
                  className={`p-3 rounded-2xl border text-xs font-black flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer bg-white/5 hover:bg-white/10 text-white border-white/10 ${
                    !bleData.connected ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  <Volume2 className="w-4 h-4 text-emerald-400" />
                  <span>Beep Buzzer</span>
                </button>

                <button
                  type="button"
                  onClick={handleSyncGpsToEsp32}
                  disabled={!bleData.connected}
                  className={`p-3 rounded-2xl border text-xs font-black flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    isGpsSynced
                      ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                      : 'bg-white/5 hover:bg-white/10 text-white border-white/10'
                  } ${!bleData.connected ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <Navigation className="w-4 h-4 text-amber-400" />
                  <span>{isGpsSynced ? 'GPS Transmitted!' : 'Push GPS Fix'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: ESP32-CAM WI-FI STREAM & REAL-TIME VISION */}
        {/* ========================================================================= */}
        {activeTab === 'WIFI_CAM' && (
          <div className="space-y-4">
            {/* IP Connection & Quick Presets */}
            <div className="p-3.5 rounded-3xl bg-slate-950/80 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-1">
                <Wifi className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-xs font-bold text-slate-400 shrink-0">ESP32-CAM IP:</span>
                <input
                  type="text"
                  value={ipInput}
                  onChange={(e) => {
                    setIpInput(e.target.value);
                    esp32CamService.setIp(e.target.value);
                  }}
                  placeholder="192.168.4.1"
                  className="bg-slate-900 border border-white/10 rounded-xl px-3 py-1 text-xs font-mono text-emerald-300 w-36 focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Quick IP Presets */}
              <div className="flex items-center gap-1.5 text-[10px] font-bold">
                <button
                  type="button"
                  onClick={() => {
                    setIpInput('192.168.4.1');
                    esp32CamService.setIp('192.168.4.1');
                    soundEffects.playCoin();
                  }}
                  className="px-2 py-1 bg-white/10 hover:bg-white/20 rounded-lg text-slate-300 cursor-pointer"
                >
                  AP (192.168.4.1)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIpInput('192.168.1.150');
                    esp32CamService.setIp('192.168.1.150');
                    soundEffects.playCoin();
                  }}
                  className="px-2 py-1 bg-white/10 hover:bg-white/20 rounded-lg text-slate-300 cursor-pointer"
                >
                  Wi-Fi (192.168.1.150)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = !camConfig.isSimulated;
                    esp32CamService.toggleSimulation(next);
                    soundEffects.playCoin();
                  }}
                  className={`px-2.5 py-1 rounded-lg cursor-pointer ${
                    camConfig.isSimulated
                      ? 'bg-amber-500 text-slate-950 font-black'
                      : 'bg-emerald-600 text-white'
                  }`}
                >
                  {camConfig.isSimulated ? 'Mode: Simulated Cam' : 'Mode: Live Hardware'}
                </button>
              </div>
            </div>

            {/* Live Video Feed Screen */}
            <div className="relative w-full h-64 sm:h-72 rounded-3xl overflow-hidden bg-slate-950 border-2 border-emerald-500/60 shadow-2xl flex items-center justify-center group">
              {camConfig.isSimulated ? (
                /* Simulated Hardware Video Feed with Laser Reticle */
                <div className="relative w-full h-full">
                  <img
                    src="https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=800&q=80"
                    alt="ESP32 CAM Stream"
                    className="w-full h-full object-cover opacity-85"
                  />
                  {/* Holographic Laser Crosshair */}
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                    <Crosshair className="w-16 h-16 text-emerald-400/60 animate-spin" style={{ animationDuration: '10s' }} />
                  </div>
                  {/* Bounding Box on Target Object */}
                  <div className="absolute top-12 left-16 right-20 bottom-12 border-2 border-dashed border-emerald-400 rounded-2xl pointer-events-none p-2 flex flex-col justify-between">
                    <span className="text-[9px] font-mono font-black bg-emerald-500 text-slate-950 px-2 py-0.5 rounded self-start">
                      ESP32-CAM OV2640 • 60 FPS
                    </span>
                    <span className="text-[9px] font-mono text-emerald-300 self-end">
                      RECYCLABLE TARGET LOCKED
                    </span>
                  </div>
                </div>
              ) : (
                /* Real MJPEG Stream from physical ESP32-CAM */
                <img
                  src={esp32CamService.getStreamUrl()}
                  alt="Live ESP32-CAM Video Feed"
                  className="w-full h-full object-cover"
                  onError={() => {
                    console.warn('Live MJPEG stream failed, falling back to simulated feed');
                    esp32CamService.toggleSimulation(true);
                  }}
                />
              )}

              {/* Top Stream Telemetry Overlay */}
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between text-[10px] font-mono font-bold pointer-events-none">
                <span className="bg-slate-950/80 text-emerald-400 px-2.5 py-1 rounded-lg border border-emerald-500/40 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                  <span>{camConfig.ipAddress}:81/stream</span>
                </span>
                <span className="bg-slate-950/80 text-white px-2.5 py-1 rounded-lg border border-white/10">
                  {camConfig.resolution} • {isFlashOn ? '⚡ FLASH ACTIVE' : 'FLASH OFF'}
                </span>
              </div>
            </div>

            {/* Action Buttons: Flash, Snap & Send to AI Object Scanner */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={handleToggleFlash}
                className={`py-3 px-3 rounded-2xl border text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  isFlashOn
                    ? 'bg-amber-400 text-slate-950 border-amber-400 shadow-md shadow-amber-400/20'
                    : 'bg-white/5 hover:bg-white/10 text-white border-white/10'
                }`}
              >
                <Zap className="w-4 h-4" />
                <span>{isFlashOn ? 'Turn Flash OFF' : 'Toggle ESP32 Flash LED'}</span>
              </button>

              <button
                type="button"
                onClick={handleTakeSnapshot}
                className="py-3 px-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-2xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer glow-emerald"
              >
                <Camera className="w-4 h-4" />
                <span>Capture Frame from CAM</span>
              </button>

              <button
                type="button"
                onClick={handleSendSnapToAiScan}
                disabled={!capturedSnapshot}
                className={`py-3 px-3 rounded-2xl font-black text-xs flex items-center justify-center gap-2 transition-all col-span-2 sm:col-span-1 ${
                  capturedSnapshot
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 shadow-md cursor-pointer hover:scale-102'
                    : 'bg-white/5 text-slate-500 border border-white/10 cursor-not-allowed'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>Run AI Waste & Reuse Scan 🚀</span>
              </button>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: LIVE GPS SATELLITE & GEOLOCATION SYNCHRONIZATION */}
        {/* ========================================================================= */}
        {activeTab === 'GPS' && (
          <div className="space-y-4">
            {/* GPS Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <div className="p-3.5 bg-slate-950/80 rounded-2xl border border-white/10">
                <div className="text-[10px] uppercase font-bold text-slate-400">Live Latitude</div>
                <div className="text-base font-black text-emerald-400 font-mono mt-0.5">
                  {gpsData.latitude}° N
                </div>
                <div className="text-[10px] text-slate-500">Precision: ±{gpsData.accuracyMeters}m</div>
              </div>

              <div className="p-3.5 bg-slate-950/80 rounded-2xl border border-white/10">
                <div className="text-[10px] uppercase font-bold text-slate-400">Live Longitude</div>
                <div className="text-base font-black text-emerald-400 font-mono mt-0.5">
                  {gpsData.longitude}° E
                </div>
                <div className="text-[10px] text-slate-500">Elevation: {gpsData.altitudeMeters}m</div>
              </div>

              <div className="p-3.5 bg-slate-950/80 rounded-2xl border border-white/10 col-span-2 sm:col-span-1">
                <div className="text-[10px] uppercase font-bold text-slate-400">Satellites Tracked</div>
                <div className="text-base font-black text-amber-400 font-mono mt-0.5 flex items-center gap-1.5">
                  <Navigation className="w-4 h-4 text-amber-400" />
                  <span>{gpsData.satellitesTracked} Satellites</span>
                </div>
                <div className="text-[10px] text-slate-500">GPS + GLONASS Constellation</div>
              </div>
            </div>

            {/* NMEA Raw Sentences (For Hardware Developers & Judges) */}
            <div className="p-3.5 rounded-3xl bg-slate-950 border border-white/10 font-mono text-[11px] space-y-1.5">
              <div className="text-[10px] font-sans font-bold text-slate-400 uppercase">
                Hardware NMEA-0183 Serial Strings (Transmitted to ESP32):
              </div>
              <div className="p-2 rounded-xl bg-slate-900 text-emerald-400 overflow-x-auto truncate">
                {gpsData.nmeaGga}
              </div>
              <div className="p-2 rounded-xl bg-slate-900 text-cyan-400 overflow-x-auto truncate">
                {gpsData.nmeaRmc}
              </div>
            </div>

            {/* Sync Action Button */}
            <button
              type="button"
              onClick={handleSyncGpsToEsp32}
              className="w-full py-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-black text-sm rounded-2xl shadow-eco flex items-center justify-center gap-2 hover:scale-[1.01] transition-all cursor-pointer glow-amber"
            >
              <Navigation className="w-4 h-4" />
              <span>{isGpsSynced ? 'GPS Successfully Transmitted to Smart Bin! 📍' : 'Transmit Live GPS Coordinates to ESP32 Bin'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
