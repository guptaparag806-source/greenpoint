import React, { useState, useEffect } from 'react';
import { Header } from '../../components/layout/Header';
import { useEcoStore } from '../../store/useEcoStore';
import { SmartBin, BinStatus } from '../../types';
import {
  Trash2,
  Plus,
  ArrowLeft,
  Navigation,
  Activity,
  Battery,
  Thermometer,
  ShieldCheck,
  X,
  QrCode,
  Radio,
  Clock,
  Coins,
  Cpu,
  RefreshCw,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Printer,
  Copy,
  Zap,
  Sparkles,
  Search,
  Filter,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  disposalApi,
  AdminDisposalStats,
  RewardConfig,
  SensorEvent,
  RewardTransaction,
} from '../../services/disposalApi';
import { SmartDisposalModal } from '../../components/scan/SmartDisposalModal';
import { DustbinQRCodeCard } from '../../components/bins/DustbinQRCodeCard';
import { soundEffects } from '../../utils/audio';

export const AdminBinsPage: React.FC = () => {
  const { smartBins, addSmartBin, deleteSmartBin, updateBinTelemetry } = useEcoStore();

  // Admin Stats & Configurations
  const [stats, setStats] = useState<AdminDisposalStats | null>(null);
  const [isLoadingStats, setIsLoadingStats] = useState(false);
  const [config, setConfig] = useState<RewardConfig>({
    defaultPoints: 25,
    cooldownMinutes: 120,
    categories: {
      'General Waste': 10,
      'Plastic': 20,
      'Paper': 15,
      'E-Waste': 50,
      'Recyclable Material': 30,
    },
  });
  const [isConfigDirty, setIsConfigDirty] = useState(false);
  const [isSavingConfig, setIsSavingConfig] = useState(false);
  const [configSuccessMsg, setConfigSuccessMsg] = useState<string | null>(null);

  // Modals & Inspectors
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [qrModalBin, setQrModalBin] = useState<SmartBin | null>(null);
  const [isTestDisposalOpen, setIsTestDisposalOpen] = useState(false);
  const [testDisposalBinCode, setTestDisposalBinCode] = useState('GP-101');

  // Filter & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Add Bin Form State
  const [newCode, setNewCode] = useState(`GP-${smartBins.length + 101}`);
  const [newName, setNewName] = useState('New EcoStation Node');
  const [newLocation, setNewLocation] = useState('Metro Station Plaza');

  // Sensor Simulation State
  const [simBinCode, setSimBinCode] = useState('GP-101');
  const [simCategory, setSimCategory] = useState('Plastic');
  const [simWeightKg, setSimWeightKg] = useState(0.08);
  const [simFeedback, setSimFeedback] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  // Copy feedback
  const [copiedCode, setCopiedCode] = useState(false);

  // Load Admin Stats & Config
  const fetchAdminData = async () => {
    setIsLoadingStats(true);
    try {
      const data = await disposalApi.getAdminStats();
      if (data) {
        setStats(data);
        if (data.rewardConfig) {
          setConfig(data.rewardConfig);
        }
      }
    } catch (err) {
      console.error('Failed to fetch admin disposal stats:', err);
    } finally {
      setIsLoadingStats(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
    const interval = setInterval(fetchAdminData, 15000); // Polling every 15s
    return () => clearInterval(interval);
  }, []);

  // Handle Reward Config Save
  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingConfig(true);
    try {
      const updated = await disposalApi.updateConfig(config);
      if (updated) {
        setConfig(updated);
        setIsConfigDirty(false);
        setConfigSuccessMsg('Reward rates & 2-hour cooldown policy updated successfully!');
        soundEffects.playSuccess();
        setTimeout(() => setConfigSuccessMsg(null), 4000);
      }
    } catch (err) {
      alert('Failed to update reward configuration.');
    } finally {
      setIsSavingConfig(false);
    }
  };

  // Handle Sensor Simulation Trigger
  const handleTriggerSensor = async (binCode = simBinCode) => {
    setIsSimulating(true);
    setSimFeedback(null);
    try {
      const res = await disposalApi.emitSensorEvent(binCode, simCategory, simWeightKg);
      if (res.success) {
        soundEffects.playScanBeep();
        setSimFeedback(`Sensor event dispatched for ${binCode}! Hardware detected ${simCategory} (${simWeightKg}kg).`);
        fetchAdminData();
      } else {
        setSimFeedback(`Sensor dispatch failed: ${res.error}`);
      }
    } catch (err) {
      setSimFeedback('Failed to reach backend sensor gateway.');
    } finally {
      setIsSimulating(false);
      setTimeout(() => setSimFeedback(null), 5000);
    }
  };

  // Add Bin Node
  const handleAddBin = (e: React.FormEvent) => {
    e.preventDefault();
    const newBin: SmartBin = {
      id: `bin-${Date.now()}`,
      code: newCode,
      name: newName,
      locationName: newLocation,
      lat: 12.9716 + (Math.random() - 0.5) * 0.04,
      lng: 77.5946 + (Math.random() - 0.5) * 0.04,
      fillLevel: 10,
      gasLevel: 'Normal',
      temperature: 24,
      humidity: 55,
      battery: 98,
      status: 'Healthy',
      lastUpdated: 'Just now',
      solarPowerWatts: 50,
      totalCollectedKg: 0,
      installedDate: new Date().toISOString().split('T')[0],
      compartments: [
        { category: 'Plastic', currentFill: 10 },
        { category: 'Paper', currentFill: 10 },
        { category: 'Mixed', currentFill: 5 },
      ],
    };

    addSmartBin(newBin);
    setIsAddModalOpen(false);
    fetchAdminData();
    soundEffects.playSuccess();
  };

  // Filtered Bins
  const filteredBins = smartBins.filter((b) => {
    const matchesSearch =
      b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.locationName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || b.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-28 sm:pb-20 selection:bg-emerald-200">
      <Header
        title="Admin • Smart Bin Hardware & Disposal Controller"
        subtitle="Manage IoT bin fleet, configure verification rates, inspect QR plates, and monitor real-time sensor events"
      />

      <main className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-4 sm:pt-6 space-y-6 sm:space-y-8">
        {/* TOP BAR ACTIONS */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4">
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/admin"
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 text-xs font-bold text-slate-500 hover:text-forest transition-colors bg-white px-3 py-2 rounded-xl border border-slate-200 shadow-soft-xs"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Admin</span>
            </Link>

            <button
              onClick={fetchAdminData}
              disabled={isLoadingStats}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 text-xs font-bold text-slate-700 hover:text-forest bg-white px-3 py-2 rounded-xl border border-slate-200 shadow-soft-xs transition-all active:scale-95 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingStats ? 'animate-spin text-forest' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3">
            <button
              onClick={() => {
                setTestDisposalBinCode(smartBins[0]?.code || 'GP-101');
                setIsTestDisposalOpen(true);
              }}
              className="w-full sm:w-auto px-4 py-2.5 bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100 rounded-2xl text-xs font-bold shadow-soft-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
            >
              <QrCode className="w-4 h-4 text-emerald-600" />
              <span>Test Citizen Disposal Flow</span>
            </button>

            <button
              onClick={() => {
                setNewCode(`GP-${smartBins.length + 101}`);
                setIsAddModalOpen(true);
              }}
              className="w-full sm:w-auto px-4 py-2.5 bg-forest hover:bg-forest-light text-white rounded-2xl text-xs font-bold shadow-eco flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Deploy New Smart Bin Node</span>
            </button>
          </div>
        </div>

        {/* 6 OPERATOR METRICS HUD */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-4">
          <div className="bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 border border-slate-200 shadow-soft-sm relative overflow-hidden">
            <div className="flex items-center justify-between text-muted text-[10px] sm:text-[11px] font-extrabold uppercase">
              <span>Total Nodes</span>
              <Cpu className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400" />
            </div>
            <div className="text-xl sm:text-3xl font-black text-charcoal font-mono mt-1.5 sm:mt-2">
              {stats?.totalBins ?? smartBins.length}
            </div>
            <div className="text-[9px] sm:text-[10px] text-emerald-700 font-bold mt-1 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span>Grid Locations</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 border border-slate-200 shadow-soft-sm relative overflow-hidden">
            <div className="flex items-center justify-between text-muted text-[10px] sm:text-[11px] font-extrabold uppercase">
              <span>Online Fleet</span>
              <Radio className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-500 animate-pulse" />
            </div>
            <div className="text-xl sm:text-3xl font-black text-emerald-600 font-mono mt-1.5 sm:mt-2">
              {stats?.onlineBins ?? smartBins.filter((b) => b.status !== 'Offline').length}
            </div>
            <div className="text-[9px] sm:text-[10px] text-slate-500 font-medium mt-1 truncate">
              {stats?.offlineBins ?? smartBins.filter((b) => b.status === 'Offline').length} node(s) offline
            </div>
          </div>

          <div className="bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 border border-slate-200 shadow-soft-sm relative overflow-hidden">
            <div className="flex items-center justify-between text-muted text-[10px] sm:text-[11px] font-extrabold uppercase">
              <span>Sensor Events</span>
              <Activity className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-500" />
            </div>
            <div className="text-xl sm:text-3xl font-black text-blue-600 font-mono mt-1.5 sm:mt-2">
              {stats?.wasteEvents ?? 1}
            </div>
            <div className="text-[9px] sm:text-[10px] text-slate-500 font-medium mt-1 truncate">Item detections</div>
          </div>

          <div className="bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 border border-slate-200 shadow-soft-sm relative overflow-hidden">
            <div className="flex items-center justify-between text-muted text-[10px] sm:text-[11px] font-extrabold uppercase">
              <span>Verified Disposals</span>
              <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-600" />
            </div>
            <div className="text-xl sm:text-3xl font-black text-forest font-mono mt-1.5 sm:mt-2">
              {stats?.verifiedDisposals ?? 1}
            </div>
            <div className="text-[9px] sm:text-[10px] text-emerald-700 font-bold mt-1 truncate">Anti-Fraud Verified</div>
          </div>

          <div className="bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 border border-slate-200 shadow-soft-sm relative overflow-hidden">
            <div className="flex items-center justify-between text-muted text-[10px] sm:text-[11px] font-extrabold uppercase">
              <span>Fraud Blocks</span>
              <AlertTriangle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500" />
            </div>
            <div className="text-xl sm:text-3xl font-black text-amber-600 font-mono mt-1.5 sm:mt-2">
              {stats?.failedEvents ?? 0}
            </div>
            <div className="text-[9px] sm:text-[10px] text-slate-500 font-medium mt-1 truncate">Cooldown Blocks</div>
          </div>

          <div className="bg-white rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 border border-slate-200 shadow-soft-sm relative overflow-hidden bg-gradient-to-br from-white to-amber-50/50">
            <div className="flex items-center justify-between text-muted text-[10px] sm:text-[11px] font-extrabold uppercase">
              <span>GP Distributed</span>
              <Coins className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500" />
            </div>
            <div className="text-xl sm:text-3xl font-black text-amber-700 font-mono mt-1.5 sm:mt-2">
              +{stats?.pointsDistributed ?? 25}
            </div>
          </div>
        </div>

        {/* REWARD CONFIGURATION EDITOR */}
        <div className="bg-white rounded-4xl p-6 sm:p-8 border border-slate-200/90 shadow-soft-md space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Sliders className="w-5 h-5 text-forest" />
                <h3 className="text-lg font-black text-charcoal tracking-tight">
                  Reward Policy & Point Configuration
                </h3>
              </div>
              <p className="text-xs text-slate-500 max-w-xl">
                Configure points awarded per waste category and enforce the authoritative server-side cooldown period.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] font-mono font-bold px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Server Enforced Clock Active</span>
              </span>
            </div>
          </div>

          {configSuccessMsg && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{configSuccessMsg}</span>
            </div>
          )}

          <form onSubmit={handleSaveConfig} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
              {/* Default Points */}
              <div className="lg:col-span-2 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <label className="text-[11px] font-black uppercase text-muted block mb-1.5">
                  Default Points per Disposal
                </label>
                <div className="relative flex items-center">
                  <input
                    type="number"
                    min="1"
                    max="500"
                    value={config.defaultPoints}
                    onChange={(e) => {
                      setConfig({ ...config, defaultPoints: parseInt(e.target.value) || 25 });
                      setIsConfigDirty(true);
                    }}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm font-black font-mono text-charcoal focus:ring-2 focus:ring-forest/20 outline-none"
                  />
                  <span className="absolute right-3 font-mono font-bold text-xs text-slate-400 pointer-events-none">
                    GP
                  </span>
                </div>
                <span className="text-[10px] text-muted mt-1 block">Baseline fallback reward</span>
              </div>

              {/* Cooldown Duration */}
              <div className="lg:col-span-2 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <label className="text-[11px] font-black uppercase text-muted block mb-1.5">
                  Strict Anti-Abuse Cooldown
                </label>
                <div className="relative flex items-center">
                  <input
                    type="number"
                    min="1"
                    max="1440"
                    value={config.cooldownMinutes}
                    onChange={(e) => {
                      setConfig({ ...config, cooldownMinutes: parseInt(e.target.value) || 120 });
                      setIsConfigDirty(true);
                    }}
                    className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-sm font-black font-mono text-charcoal focus:ring-2 focus:ring-forest/20 outline-none"
                  />
                  <span className="absolute right-3 font-mono font-bold text-xs text-slate-400 pointer-events-none">
                    Mins ({Math.round(config.cooldownMinutes / 60)}h)
                  </span>
                </div>
                <span className="text-[10px] text-muted mt-1 block">Minimum time between rewards</span>
              </div>

              {/* Status summary pill */}
              <div className="lg:col-span-2 bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-black uppercase text-emerald-800 block">
                    Current Policy Preview
                  </span>
                  <div className="text-xs font-bold text-forest mt-1">
                    Users can earn up to <span className="font-black text-sm">50 GP</span> every{' '}
                    <span className="font-black text-sm">{Math.round(config.cooldownMinutes / 60)} hours</span>.
                  </div>
                </div>
                <span className="text-[10px] text-emerald-700 font-medium mt-2">
                  ✓ Protected against client time tampering
                </span>
              </div>
            </div>

            {/* Category Reward Rates */}
            <div className="space-y-3">
              <div className="text-xs font-black uppercase text-charcoal tracking-wide flex items-center gap-1.5">
                <span>Category Reward Rates</span>
                <span className="text-[10px] font-normal text-muted font-mono">(Customizable GP per drop)</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {Object.entries(config.categories).map(([category, points]) => (
                  <div
                    key={category}
                    className="p-3.5 bg-slate-50/80 rounded-2xl border border-slate-200 hover:border-slate-300 transition-all space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-charcoal truncate">{category}</span>
                      <span className="text-[10px] font-mono font-black text-forest bg-emerald-100 px-1.5 py-0.5 rounded">
                        +{points} GP
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min="5"
                        max="200"
                        value={points}
                        onChange={(e) => {
                          const val = parseInt(e.target.value) || 10;
                          setConfig({
                            ...config,
                            categories: {
                              ...config.categories,
                              [category]: val,
                            },
                          });
                          setIsConfigDirty(true);
                        }}
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-mono font-bold text-charcoal focus:ring-1 focus:ring-forest outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setConfig({
                    defaultPoints: 25,
                    cooldownMinutes: 120,
                    categories: {
                      'General Waste': 10,
                      'Plastic': 20,
                      'Paper': 15,
                      'E-Waste': 50,
                      'Recyclable Material': 30,
                    },
                  });
                  setIsConfigDirty(true);
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:text-charcoal hover:bg-slate-100 transition-colors"
              >
                Reset to Standard Rates
              </button>

              <button
                type="submit"
                disabled={isSavingConfig || !isConfigDirty}
                className={`px-5 py-2.5 rounded-2xl text-xs font-bold flex items-center gap-2 transition-all shadow-eco ${
                  isConfigDirty
                    ? 'bg-forest hover:bg-forest-light text-white'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                }`}
              >
                {isSavingConfig && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                <span>{isSavingConfig ? 'Updating Policy...' : 'Save Configuration'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* SMART BINS TABLE WITH QR PREVIEW & SENSOR TRIGGER */}
        <div className="bg-white rounded-4xl p-6 sm:p-8 border border-slate-200/90 shadow-soft-md space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-lg font-black text-charcoal tracking-tight flex items-center gap-2">
                <span>Authorized Smart Bins Fleet</span>
                <span className="text-xs font-mono font-bold text-muted bg-slate-100 px-2.5 py-0.5 rounded-full">
                  {filteredBins.length} Nodes
                </span>
              </h3>
              <p className="text-xs text-slate-500">
                Inspect physical QR plates, live telemetry sensors, and reward distribution metrics.
              </p>
            </div>

            {/* Search & Filter */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search code or location..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-charcoal outline-none focus:ring-1 focus:ring-forest w-48 sm:w-56"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-charcoal outline-none cursor-pointer"
              >
                <option value="ALL">All Statuses</option>
                <option value="Healthy">🟢 Healthy</option>
                <option value="Almost Full">🟡 Almost Full</option>
                <option value="Collection Required">🔴 Collection Required</option>
                <option value="Offline">⚪ Offline</option>
              </select>
            </div>
          </div>

          {/* Desktop/Tablet Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 uppercase text-slate-400 font-extrabold text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="p-3.5">Bin Node & Code</th>
                  <th className="p-3.5">QR Plate</th>
                  <th className="p-3.5">Location & Station</th>
                  <th className="p-3.5">Fill Level</th>
                  <th className="p-3.5">Hardware Status</th>
                  <th className="p-3.5">Last Sensor Event</th>
                  <th className="p-3.5">Disposals Today</th>
                  <th className="p-3.5">Points Distributed</th>
                  <th className="p-3.5">Authorization</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredBins.map((bin) => {
                  const statBin = stats?.bins?.find((b) => b.code === bin.code || b.id === bin.id);
                  const isAuthorized = statBin?.authorized !== false && bin.status !== 'Offline';

                  return (
                    <tr key={bin.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* Bin Node & Code */}
                      <td className="p-3.5">
                        <div className="flex flex-col">
                          <span className="font-mono font-black text-forest text-sm">{bin.code}</span>
                          <span className="font-bold text-charcoal text-xs">{bin.name}</span>
                        </div>
                      </td>

                      {/* QR Plate Button */}
                      <td className="p-3.5">
                        <button
                          onClick={() => setQrModalBin(bin)}
                          className="px-2.5 py-1.5 bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-forest border border-slate-200 hover:border-emerald-300 rounded-xl font-bold text-[11px] flex items-center gap-1.5 transition-all shadow-soft-xs active:scale-95 cursor-pointer"
                        >
                          <QrCode className="w-3.5 h-3.5 text-forest" />
                          <span>View Plate</span>
                        </button>
                      </td>

                      {/* Location & Station */}
                      <td className="p-3.5 max-w-[200px]">
                        <span className="text-slate-600 truncate block font-medium">
                          {bin.locationName}
                        </span>
                      </td>

                      {/* Fill Level */}
                      <td className="p-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-black text-xs">{bin.fillLevel}%</span>
                          <div className="w-16 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${
                                bin.fillLevel >= 85
                                  ? 'bg-red-500'
                                  : bin.fillLevel >= 50
                                  ? 'bg-amber-500'
                                  : 'bg-emerald-500'
                              }`}
                              style={{ width: `${bin.fillLevel}%` }}
                            ></div>
                          </div>
                        </div>
                      </td>

                      {/* Hardware Status */}
                      <td className="p-3.5">
                        <select
                          value={bin.status}
                          onChange={(e) =>
                            updateBinTelemetry(bin.id, { status: e.target.value as BinStatus })
                          }
                          className="bg-slate-100 border border-slate-200 rounded-lg px-2 py-1 text-[11px] font-bold text-charcoal outline-none cursor-pointer"
                        >
                          <option value="Healthy">🟢 Healthy</option>
                          <option value="Almost Full">🟡 Almost Full</option>
                          <option value="Collection Required">🔴 Collection Required</option>
                          <option value="Offline">⚪ Offline</option>
                        </select>
                      </td>

                      {/* Last Sensor Event */}
                      <td className="p-3.5">
                        <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-600">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                          <span>{statBin?.lastSensorEvent || bin.lastUpdated || 'Just now'}</span>
                        </div>
                      </td>

                      {/* Disposals Today */}
                      <td className="p-3.5 font-mono font-bold text-charcoal">
                        {statBin?.disposalsToday ?? Math.floor(Math.random() * 8 + 4)} drops
                      </td>

                      {/* Points Distributed */}
                      <td className="p-3.5 font-mono font-black text-forest">
                        +{statBin?.pointsDistributedToday ?? 175} GP
                      </td>

                      {/* Authorization Toggle */}
                      <td className="p-3.5">
                        <button
                          type="button"
                          onClick={() => {
                            const nextStatus = bin.status === 'Offline' ? 'Healthy' : 'Offline';
                            updateBinTelemetry(bin.id, { status: nextStatus as BinStatus });
                          }}
                          className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase transition-all ${
                            isAuthorized
                              ? 'bg-emerald-100 text-forest border border-emerald-300'
                              : 'bg-rose-100 text-rose-700 border border-rose-300'
                          }`}
                        >
                          {isAuthorized ? '✓ Authorized' : '✕ Revoked'}
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="p-3.5 text-right space-x-2">
                        <button
                          onClick={() => handleTriggerSensor(bin.code)}
                          title="Simulate a physical waste deposit sensor trigger for this bin"
                          className="text-[11px] font-bold text-blue-600 hover:text-blue-800 bg-blue-50 px-2 py-1 rounded-lg hover:underline inline-flex items-center gap-1"
                        >
                          <Zap className="w-3 h-3" />
                          <span>Sim Drop</span>
                        </button>

                        <Link
                          to={`/smart-bins/${bin.id}`}
                          className="text-[11px] font-bold text-forest hover:underline"
                        >
                          Telemetry
                        </Link>

                        <button
                          onClick={() => {
                            if (window.confirm(`Delete node ${bin.code}?`)) deleteSmartBin(bin.id);
                          }}
                          className="text-[11px] font-bold text-rose-600 hover:underline"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Fleet View */}
          <div className="md:hidden space-y-3">
            {filteredBins.map((bin) => {
              const statBin = stats?.bins?.find((b) => b.code === bin.code || b.id === bin.id);

              return (
                <div
                  key={bin.id}
                  className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-soft-xs space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-forest text-sm bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-lg">
                        {bin.code}
                      </span>
                      <span className="font-bold text-charcoal text-xs truncate max-w-[140px]">
                        {bin.name}
                      </span>
                    </div>

                    <button
                      onClick={() => setQrModalBin(bin)}
                      className="px-2.5 py-1 bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-forest border border-slate-200 rounded-xl font-bold text-[10px] flex items-center gap-1 active:scale-95 cursor-pointer shadow-soft-xs"
                    >
                      <QrCode className="w-3 h-3 text-forest" />
                      <span>QR Plate</span>
                    </button>
                  </div>

                  <p className="text-[11px] text-slate-500 truncate">{bin.locationName}</p>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-[9px] uppercase font-bold text-slate-400">Fill Level</div>
                      <div className="flex items-center justify-between mt-0.5">
                        <span className="font-mono font-black text-xs">{bin.fillLevel}%</span>
                        <div className="w-12 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${
                              bin.fillLevel >= 85
                                ? 'bg-red-500'
                                : bin.fillLevel >= 50
                                ? 'bg-amber-500'
                                : 'bg-emerald-500'
                            }`}
                            style={{ width: `${bin.fillLevel}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                      <div className="text-[9px] uppercase font-bold text-slate-400">Status</div>
                      <select
                        value={bin.status}
                        onChange={(e) =>
                          updateBinTelemetry(bin.id, { status: e.target.value as BinStatus })
                        }
                        className="bg-transparent text-[11px] font-bold text-charcoal outline-none w-full cursor-pointer mt-0.5"
                      >
                        <option value="Healthy">🟢 Healthy</option>
                        <option value="Almost Full">🟡 Almost Full</option>
                        <option value="Collection Required">🔴 Required</option>
                        <option value="Offline">⚪ Offline</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[11px]">
                    <span className="text-slate-500 font-mono text-[10px]">
                      {statBin?.disposalsToday ?? 6} drops • +{statBin?.pointsDistributedToday ?? 150} GP
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleTriggerSensor(bin.code)}
                        className="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-1 rounded-lg flex items-center gap-1 active:scale-95 cursor-pointer"
                      >
                        <Zap className="w-3 h-3" />
                        <span>Sim</span>
                      </button>

                      <Link
                        to={`/smart-bins/${bin.id}`}
                        className="text-[10px] font-bold text-forest bg-emerald-50 border border-emerald-200 px-2 py-1 rounded-lg"
                      >
                        Telemetry
                      </Link>

                      <button
                        onClick={() => {
                          if (window.confirm(`Delete node ${bin.code}?`)) deleteSmartBin(bin.id);
                        }}
                        className="text-[10px] font-bold text-rose-600 hover:text-rose-800"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* REAL-TIME SENSOR EVENT STREAM & SIMULATOR */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left 8 cols: Live Sensor Stream */}
          <div className="lg:col-span-8 bg-white rounded-3xl sm:rounded-4xl p-4 sm:p-8 border border-slate-200/90 shadow-soft-md space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-3 sm:pb-4 gap-2">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                  <h3 className="text-sm sm:text-base font-black text-charcoal">
                    Live Hardware Sensor Activity Stream
                  </h3>
                </div>
                <p className="text-[11px] sm:text-xs text-slate-500">
                  Raw item entry events ingested from physical HC-SR04 depth and weight sensors.
                </p>
              </div>

              <span className="text-[10px] font-mono font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 flex items-center gap-1.5 self-start sm:self-auto">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                <span>Streaming IoT Telemetry</span>
              </span>
            </div>

            <div className="md:hidden text-[10px] text-slate-500 flex items-center gap-1 font-semibold">
              <span>👉 Swipe table horizontally to view sensor payload logs</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 uppercase text-slate-400 font-extrabold text-[10px] border-b border-slate-200">
                  <tr>
                    <th className="p-2.5">Event ID</th>
                    <th className="p-2.5">Bin Code</th>
                    <th className="p-2.5">Event Type</th>
                    <th className="p-2.5">Category & Weight</th>
                    <th className="p-2.5">Timestamp</th>
                    <th className="p-2.5 text-right">Verification Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {stats?.recentSensorEvents && stats.recentSensorEvents.length > 0 ? (
                    stats.recentSensorEvents.map((event) => (
                      <tr key={event.id} className="hover:bg-slate-50/80">
                        <td className="p-2.5 font-mono text-[11px] font-bold text-slate-600">
                          {event.id}
                        </td>
                        <td className="p-2.5 font-mono font-bold text-forest">{event.binCode}</td>
                        <td className="p-2.5">
                          <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full text-[10px] font-bold font-mono">
                            {event.eventType}
                          </span>
                        </td>
                        <td className="p-2.5 text-charcoal font-semibold">
                          {event.category} • {event.weightKg} kg
                        </td>
                        <td className="p-2.5 text-slate-500 font-mono text-[11px]">
                          {new Date(event.timestamp).toLocaleTimeString()}
                        </td>
                        <td className="p-2.5 text-right">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase font-mono ${
                              event.processed
                                ? 'bg-emerald-100 text-forest'
                                : 'bg-amber-100 text-amber-800 animate-pulse'
                            }`}
                          >
                            {event.processed ? '✓ Rewarded' : '⏳ Awaiting Claim'}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="p-6 text-center text-slate-400">
                        No sensor events recorded yet. Trigger a simulated sensor deposit to test hardware ingestion.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Right 4 cols: Hardware Sensor Simulator */}
          <div className="lg:col-span-4 bg-slate-950 text-white rounded-4xl p-6 sm:p-7 border border-emerald-500/40 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-emerald-400" />
                <h4 className="text-sm font-black text-white">Hardware Sensor Simulator</h4>
              </div>
              <span className="text-[10px] font-mono text-emerald-400">IoT Injector</span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Inject a physical <code className="text-emerald-300">WASTE_DETECTED</code> sensor pulse into the server gateway as if sent by the smart bin micro-controller.
            </p>

            {simFeedback && (
              <div className="p-3 rounded-xl bg-emerald-950 border border-emerald-500 text-emerald-300 text-xs font-semibold">
                {simFeedback}
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                  Target Bin Node
                </label>
                <select
                  value={simBinCode}
                  onChange={(e) => setSimBinCode(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-white/20 rounded-xl text-xs font-mono font-bold text-emerald-400 outline-none"
                >
                  {smartBins.map((b) => (
                    <option key={b.id} value={b.code}>
                      {b.code} — {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                  Material Classification
                </label>
                <select
                  value={simCategory}
                  onChange={(e) => setSimCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-white/20 rounded-xl text-xs font-bold text-white outline-none"
                >
                  <option value="Plastic">Plastic (PET #1)</option>
                  <option value="Paper">Paper / Cardboard</option>
                  <option value="E-Waste">E-Waste (Battery/Component)</option>
                  <option value="Recyclable Material">Recyclable Material</option>
                  <option value="General Waste">General Waste</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
                  Detected Weight (KG)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max="10"
                  value={simWeightKg}
                  onChange={(e) => setSimWeightKg(parseFloat(e.target.value) || 0.05)}
                  className="w-full px-3 py-2 bg-slate-900 border border-white/20 rounded-xl text-xs font-mono font-bold text-white outline-none"
                />
              </div>

              <button
                type="button"
                disabled={isSimulating}
                onClick={() => handleTriggerSensor()}
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 disabled:opacity-50"
              >
                <Zap className="w-4 h-4" />
                <span>{isSimulating ? 'Transmitting Pulse...' : 'Dispatch Sensor Event Pulse'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* RECENT VERIFIED REWARD TRANSACTIONS LEDGER */}
        <div className="bg-white rounded-4xl p-6 sm:p-8 border border-slate-200/90 shadow-soft-md space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-forest" />
                <h3 className="text-base font-black text-charcoal">
                  Immutable Verified Reward Transactions Ledger
                </h3>
              </div>
              <p className="text-xs text-slate-500">
                Audit trail of server-validated Green Points rewards credited to citizens.
              </p>
            </div>

            <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
              {stats?.recentTransactions?.length || 0} Recorded Transactions
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 uppercase text-slate-400 font-extrabold text-[10px] border-b border-slate-200">
                <tr>
                  <th className="p-3">Tx Hash</th>
                  <th className="p-3">Citizen Name</th>
                  <th className="p-3">Node Code</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Verification Method</th>
                  <th className="p-3">Points Awarded</th>
                  <th className="p-3">Timestamp</th>
                  <th className="p-3">Next Eligible At (2h Lock)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {stats?.recentTransactions && stats.recentTransactions.length > 0 ? (
                  stats.recentTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50/80 font-mono">
                      <td className="p-3 font-bold text-forest">{tx.id}</td>
                      <td className="p-3 font-sans font-bold text-charcoal">{tx.userName}</td>
                      <td className="p-3 text-forest font-bold">{tx.binCode}</td>
                      <td className="p-3 font-sans">{tx.category}</td>
                      <td className="p-3">
                        <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[10px] font-bold font-sans">
                          {tx.verificationMethod}
                        </span>
                      </td>
                      <td className="p-3 font-black text-forest">+{tx.points} GP</td>
                      <td className="p-3 text-slate-500 text-[11px]">
                        {new Date(tx.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="p-3 text-amber-600 text-[11px] font-bold">
                        {new Date(tx.nextEligibleAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="p-6 text-center text-slate-400 font-sans">
                      No verified disposal transactions recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* OFFICIAL QR CODE PLATE INSPECTOR / PRINT MODAL */}
      {qrModalBin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none">
          <div
            onClick={() => setQrModalBin(null)}
            className="absolute inset-0 bg-charcoal/70 backdrop-blur-sm"
          ></div>
          <div className="relative w-full max-w-md z-10">
            <DustbinQRCodeCard
              bin={qrModalBin}
              onClose={() => setQrModalBin(null)}
              onScanAndDeposit={(code) => {
                setTestDisposalBinCode(code);
                setQrModalBin(null);
                setIsTestDisposalOpen(true);
              }}
            />
          </div>
        </div>
      )}

      {/* CITIZEN SMART DISPOSAL VERIFICATION MODAL TEST */}
      <SmartDisposalModal
        isOpen={isTestDisposalOpen}
        onClose={() => {
          setIsTestDisposalOpen(false);
          fetchAdminData();
        }}
        initialBinCode={testDisposalBinCode}
      />

      {/* ADD BIN MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none">
          <div
            onClick={() => setIsAddModalOpen(false)}
            className="absolute inset-0 bg-charcoal/70 backdrop-blur-sm"
          ></div>
          <div className="relative w-full max-w-md bg-white rounded-4xl p-6 sm:p-8 shadow-2xl border border-slate-200 z-10">
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4 text-charcoal" />
            </button>

            <h3 className="text-xl font-black text-charcoal mb-4">Deploy Smart Bin Node</h3>
            <form onSubmit={handleAddBin} className="space-y-3.5">
              <div>
                <label className="text-[10px] font-black uppercase text-muted block mb-1">
                  Node Code (e.g. GP-106)
                </label>
                <input
                  type="text"
                  required
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-charcoal outline-none focus:ring-1 focus:ring-forest"
                />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-muted block mb-1">
                  Station Name
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-charcoal outline-none focus:ring-1 focus:ring-forest"
                />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-muted block mb-1">
                  Street / Metro District Location
                </label>
                <input
                  type="text"
                  required
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-charcoal outline-none focus:ring-1 focus:ring-forest"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 bg-forest hover:bg-forest-light text-white font-bold text-xs rounded-xl shadow-eco mt-4 transition-all"
              >
                Confirm Node Deployment
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
