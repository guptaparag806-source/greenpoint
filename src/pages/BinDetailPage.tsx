import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { useEcoStore } from '../store/useEcoStore';
import {
  Activity,
  BatteryCharging,
  Thermometer,
  Droplets,
  Zap,
  Navigation,
  ArrowLeft,
  Calendar,
  AlertTriangle,
  Radio,
  Cpu,
  QrCode,
  ShieldCheck,
  Lock,
  Coins,
  CheckCircle2,
  Clock,
  Truck,
  Shield,
  MapPin,
  Flame
} from 'lucide-react';
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { QRScannerModal } from '../components/scan/QRScannerModal';
import { AIVerifierModal } from '../components/scan/AIVerifierModal';
import { SmartDisposalModal } from '../components/scan/SmartDisposalModal';
import { DustbinQRCodeCard } from '../components/bins/DustbinQRCodeCard';
import { canViewRawTelemetry, getPublicBinInfo, getAuthorizedBinCondition, getRoleBadge } from '../utils/rbac';

export const BinDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { smartBins, user, setUserRole, markBinCollected } = useEcoStore();
  const [activeTab, setActiveTab] = useState<'Overview' | 'Sensors' | 'History' | 'Collection'>('Overview');
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [isAIVerifierOpen, setIsAIVerifierOpen] = useState(false);
  const [isSmartDisposalOpen, setIsSmartDisposalOpen] = useState(false);

  const bin = smartBins.find((b) => b.id === id) || smartBins[0];
  const isAuthorized = canViewRawTelemetry(user.role);
  const roleBadge = getRoleBadge(user.role);
  const publicInfo = getPublicBinInfo(bin, 'GP-101 (Metro Plaza)');
  const condition = getAuthorizedBinCondition(bin);

  const telemetry24h = bin.history24h || [
    { time: '00:00', fill: 35, temp: 22, gasPpm: 12, battery: 90 },
    { time: '04:00', fill: 38, temp: 21, gasPpm: 14, battery: 88 },
    { time: '08:00', fill: 52, temp: 24, gasPpm: 18, battery: 85 },
    { time: '12:00', fill: 68, temp: 29, gasPpm: 25, battery: 94 },
    { time: '16:00', fill: 74, temp: 28, gasPpm: 22, battery: 89 },
    { time: '20:00', fill: bin.fillLevel, temp: bin.temperature, gasPpm: 20, battery: bin.battery },
  ];

  return (
    <div className="min-h-screen bg-canvas pb-16 selection:bg-emerald-200">
      <Header
        title={`${bin.code} — EcoStation Details`}
        subtitle={`${bin.name} • ${bin.locationName}`}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Navigation & Status Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <Link
            to="/smart-bins"
            className="inline-flex items-center gap-1.5 text-xs font-black text-slate-800 hover:text-black transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to EcoStations Directory</span>
          </Link>

          <div className="flex items-center gap-2">
            {(bin.code === 'GP-101' || bin.id === 'bin-101') && (
              <span className="flex items-center gap-1.5 text-[11px] font-black px-3 py-1 rounded-full border-2 text-orange-950 bg-orange-100 border-orange-400 font-mono shadow-sm">
                <span className="w-2 h-2 rounded-full bg-orange-500 animate-ping"></span>
                <span>Live Firebase RTDB IoT</span>
              </span>
            )}
            <span className={`flex items-center gap-1 text-[11px] font-black px-3 py-1 rounded-full border-2 ${
              isAuthorized ? 'text-blue-950 bg-blue-100 border-blue-400' : 'text-emerald-950 bg-emerald-100 border-emerald-400'
            }`}>
              {isAuthorized ? <ShieldCheck className="w-3.5 h-3.5" /> : <Shield className="w-3.5 h-3.5" />}
              <span>{roleBadge.label} View</span>
            </span>
            <button
              onClick={() => setIsSmartDisposalOpen(true)}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl text-xs font-black shadow-eco flex items-center gap-1.5 hover:scale-105 transition-all cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>Deposit at this Bin</span>
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* VIEW 1: CLEAN CITIZEN VIEW (When user is normal citizen) */}
        {/* ========================================================================= */}
        {!isAuthorized ? (
          <div className="space-y-6">
            <div className="bg-white rounded-4xl p-6 sm:p-8 border-2 border-slate-300 shadow-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b-2 border-slate-200 mb-6">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-mono text-sm font-black text-emerald-950 bg-emerald-100 px-3 py-1 rounded-xl border-2 border-emerald-500">
                      {bin.code}
                    </span>
                    <span className={`text-xs font-black uppercase px-3 py-1 rounded-full border-2 ${publicInfo.statusBg}`}>
                      {publicInfo.binStatus}
                    </span>
                  </div>
                  <h2 className="text-2xl font-black text-slate-950">{bin.name}</h2>
                  <p className="text-xs text-slate-700 font-bold flex items-center gap-1.5 mt-1">
                    <Navigation className="w-4 h-4 text-emerald-700" />
                    <span>{bin.locationName}</span>
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <div className="bg-amber-100 border-2 border-amber-300 p-3 rounded-2xl text-center min-w-[120px]">
                    <span className="text-[10px] text-amber-950 uppercase font-black block">Reward Earned</span>
                    <span className="text-base font-black text-amber-900 font-mono">+{publicInfo.greenPointsAward} GP</span>
                  </div>
                  <div className="bg-slate-100 border-2 border-slate-300 p-3 rounded-2xl text-center min-w-[140px]">
                    <span className="text-[10px] text-slate-800 uppercase font-black block">Collection Status</span>
                    <span className="text-xs font-black text-slate-950">{publicInfo.collectionStatus}</span>
                  </div>
                </div>
              </div>

              {/* Friendly Safety & Status Alert */}
              <div className={`p-4 rounded-3xl border-2 text-sm font-bold leading-relaxed mb-6 ${
                publicInfo.binStatus === 'Full'
                  ? 'bg-red-100 border-red-400 text-red-950'
                  : publicInfo.binStatus === 'Almost Full'
                  ? 'bg-amber-100 border-amber-400 text-amber-950'
                  : 'bg-emerald-100 border-emerald-400 text-emerald-950'
              }`}>
                <div className="font-black text-xs uppercase mb-1">Notice for Citizens:</div>
                {publicInfo.safetyMessage}
              </div>

              {/* Supported Materials Grid */}
              <div className="mb-6">
                <h4 className="text-xs font-black text-slate-950 uppercase tracking-wider mb-3">
                  Accepted Recyclables at this EcoStation:
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-black text-slate-950">
                  <div className="p-3 rounded-2xl bg-slate-100 border-2 border-slate-300 flex items-center gap-2">
                    <span>🥤</span>
                    <span>Plastics (PET, HDPE, PP)</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-100 border-2 border-slate-300 flex items-center gap-2">
                    <span>📦</span>
                    <span>Paper & Cardboard</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-100 border-2 border-slate-300 flex items-center gap-2">
                    <span>🥫</span>
                    <span>Aluminum & Metals</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-slate-100 border-2 border-slate-300 flex items-center gap-2">
                    <span>🫙</span>
                    <span>Flint & Clear Glass</span>
                  </div>
                </div>
              </div>

              {/* Official Specific Dustbin QR Code Plate */}
              <div className="mb-6 max-w-md mx-auto">
                <DustbinQRCodeCard
                  bin={bin}
                  onScanAndDeposit={() => setIsSmartDisposalOpen(true)}
                />
              </div>

              {/* Protected Telemetry Notice (Explaining why raw sensor values are protected) */}
              <div className="p-5 rounded-3xl bg-slate-950 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-2 border-black">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-white/15 text-amber-300 flex items-center justify-center shrink-0 border border-white/20">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="text-xs font-black text-white">
                      Raw Sensor Diagnostics & Telemetry are Protected
                    </h5>
                    <p className="text-xs text-slate-200 mt-0.5">
                      Technical graphs, methane gas ppm, thermal runaway curves, and battery voltages are reserved for Municipal Operators to keep public views clear and distraction-free.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setUserRole('Operator')}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-black text-xs rounded-xl shadow-md transition-all shrink-0 cursor-pointer self-start sm:self-center border border-blue-400"
                >
                  Switch to Operator Mode
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* ========================================================================= */
          /* VIEW 2: AUTHORIZED MUNICIPAL INSPECTOR (Operator / Admin) */
          /* ========================================================================= */
          <div className="space-y-6">
            {/* Top Metric Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div className="bg-white p-4 rounded-3xl border-2 border-slate-300 shadow-sm">
                <span className="text-[11px] text-slate-800 uppercase font-black block mb-1">Fill Capacity</span>
                <div className="text-xl font-black text-slate-950 font-mono flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-emerald-700" />
                  <span>{bin.fillLevel}%</span>
                </div>
                <span className="text-xs text-emerald-800 font-bold mt-1 block">Band: {condition.fillBand}</span>
              </div>

              <div className="bg-white p-4 rounded-3xl border-2 border-slate-300 shadow-sm">
                <span className="text-[11px] text-slate-800 uppercase font-black block mb-1">Internal Temp</span>
                <div className="text-xl font-black text-slate-950 font-mono flex items-center gap-1.5">
                  <Thermometer className="w-4 h-4 text-blue-700" />
                  <span>{bin.temperature}°C</span>
                </div>
                <span className="text-xs text-blue-800 font-bold mt-1 block">Thermal: {condition.thermalCondition}</span>
              </div>

              <div className="bg-white p-4 rounded-3xl border-2 border-slate-300 shadow-sm">
                <span className="text-[11px] text-slate-800 uppercase font-black block mb-1">Gas Spectrometry</span>
                <div className="text-xl font-black text-slate-950 font-mono flex items-center gap-1.5">
                  <Flame className="w-4 h-4 text-amber-600" />
                  <span>{bin.gasLevel}</span>
                </div>
                <span className="text-xs text-amber-800 font-bold mt-1 block">Risk: {condition.gasRiskLevel}</span>
              </div>

              <div className="bg-white p-4 rounded-3xl border-2 border-slate-300 shadow-sm">
                <span className="text-[11px] text-slate-800 uppercase font-black block mb-1">Battery (MPPT)</span>
                <div className="text-xl font-black text-slate-950 font-mono flex items-center gap-1.5">
                  <BatteryCharging className="w-4 h-4 text-purple-700" />
                  <span>{bin.battery}%</span>
                </div>
                <span className="text-xs text-purple-800 font-bold mt-1 block">12.6V Solar</span>
              </div>

              <div className="bg-white p-4 rounded-3xl border-2 border-slate-300 shadow-sm">
                <span className="text-[11px] text-slate-800 uppercase font-black block mb-1">Total Cleared</span>
                <div className="text-xl font-black text-slate-950 font-mono">
                  {bin.totalCollectedKg.toFixed(1)} KG
                </div>
                <span className="text-xs text-emerald-800 font-bold mt-1 block">Lifetime Diversion</span>
              </div>

              <div className="bg-white p-4 rounded-3xl border-2 border-slate-300 shadow-sm">
                <span className="text-[11px] text-slate-800 uppercase font-black block mb-1">Quick Dispatch</span>
                <button
                  type="button"
                  onClick={() => markBinCollected(bin.id)}
                  className="w-full mt-1 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white font-black text-xs rounded-xl shadow-xs transition-all cursor-pointer border border-emerald-900"
                >
                  Empty Bin
                </button>
              </div>
            </div>

            {/* 24-HOUR TELEMETRY GRAPHS */}
            <div className="bg-white rounded-4xl p-6 sm:p-8 border-2 border-slate-300 shadow-sm space-y-6">
              <div className="flex items-center justify-between pb-4 border-b-2 border-slate-200">
                <div>
                  <h3 className="text-base font-black text-slate-950 flex items-center gap-2">
                    <Activity className="w-5 h-5 text-emerald-700" />
                    <span>24-Hour Telemetry History Matrix</span>
                  </h3>
                  <p className="text-xs text-slate-700 font-bold">
                    Continuous ultrasonic fill rate vs internal temperature curves
                  </p>
                </div>
              </div>

              <div className="h-64 sm:h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={telemetry24h}>
                    <defs>
                      <linearGradient id="colorFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#059669" stopOpacity={0.6} />
                        <stop offset="95%" stopColor="#059669" stopOpacity={0.1} />
                      </linearGradient>
                      <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0284C7" stopOpacity={0.5} />
                        <stop offset="95%" stopColor="#0284C7" stopOpacity={0.1} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#CBD5E1" />
                    <XAxis dataKey="time" stroke="#334155" fontSize={11} fontWeight={700} />
                    <YAxis stroke="#334155" fontSize={11} fontWeight={700} domain={[0, 100]} />
                    <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#000000', borderWidth: 2, borderRadius: 12, fontWeight: 'bold' }} />
                    <Area type="monotone" dataKey="fill" name="Fill %" stroke="#047857" strokeWidth={3} fillOpacity={1} fill="url(#colorFill)" />
                    <Area type="monotone" dataKey="temp" name="Temperature (°C)" stroke="#0369A1" strokeWidth={3} fillOpacity={1} fill="url(#colorTemp)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* SMART DISPOSAL REWARD VERIFICATION MODAL */}
      <SmartDisposalModal
        isOpen={isSmartDisposalOpen}
        onClose={() => setIsSmartDisposalOpen(false)}
        initialBinCode={bin.code}
      />

      <QRScannerModal
        isOpen={isQRModalOpen}
        onClose={() => setIsQRModalOpen(false)}
        onBinScanned={() => setIsSmartDisposalOpen(true)}
      />

      <AIVerifierModal
        isOpen={isAIVerifierOpen}
        onClose={() => setIsAIVerifierOpen(false)}
        binCode={bin.code}
      />
    </div>
  );
};
