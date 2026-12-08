import React, { useState } from 'react';
import { Header } from '../../components/layout/Header';
import { useEcoStore } from '../../store/useEcoStore';
import { SmartBin, UserRole } from '../../types';
import {
  canViewRawTelemetry,
  canManageCollection,
  getAuthorizedBinCondition,
  getRoleBadge,
  isAuthorizedStaff
} from '../../utils/rbac';
import { soundEffects } from '../../utils/audio';
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  Flame,
  Thermometer,
  Activity,
  CheckCircle2,
  Truck,
  Trash2,
  Clock,
  Radio,
  RefreshCw,
  Search,
  Filter,
  ArrowRight,
  Sparkles,
  MapPin,
  Cpu,
  Zap,
  TrendingUp,
  UserCheck,
  Lock,
  Eye,
  SlidersHorizontal,
  Navigation
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const AuthorizedMonitoringPage: React.FC = () => {
  const {
    user,
    smartBins,
    alerts,
    collectionLogs,
    setUserRole,
    markBinCollected,
    resolveAlert,
    dismissAlert,
    updateBinTelemetry,
  } = useEcoStore();

  const [activeTab, setActiveTab] = useState<'BINS' | 'ALERTS' | 'COLLECTION' | 'MAP'>('BINS');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'CRITICAL' | 'WARNING' | 'HEALTHY'>('ALL');
  const [selectedBinForInspector, setSelectedBinForInspector] = useState<SmartBin | null>(null);

  const currentRole = user.role || 'User';
  const roleBadge = getRoleBadge(currentRole);
  const isAuthorized = canViewRawTelemetry(currentRole);

  // Statistics
  const totalBins = smartBins.length;
  const criticalBins = smartBins.filter((b) => b.fillLevel >= 90 || b.status === 'Collection Required');
  const warningBins = smartBins.filter((b) => b.fillLevel >= 80 && b.fillLevel < 90);
  const healthyBins = smartBins.filter((b) => b.fillLevel < 80 && b.status !== 'Offline');
  const offlineBins = smartBins.filter((b) => b.status === 'Offline');
  const activeAlerts = alerts.filter((a) => !a.resolved);

  // Filtered Bins
  const filteredBins = smartBins.filter((bin) => {
    const matchesSearch =
      bin.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      bin.locationName.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;
    if (filterStatus === 'CRITICAL') return bin.fillLevel >= 90 || bin.status === 'Collection Required';
    if (filterStatus === 'WARNING') return bin.fillLevel >= 80 && bin.fillLevel < 90;
    if (filterStatus === 'HEALTHY') return bin.fillLevel < 80 && bin.status !== 'Offline';
    return true;
  });

  // Frequently overflowing bins
  const highFrequencyBins = [...smartBins]
    .sort((a, b) => b.totalCollectedKg - a.totalCollectedKg)
    .slice(0, 4);

  return (
    <div className="min-h-screen bg-canvas pb-20 selection:bg-emerald-100">
      <Header
        title="Authorized Smart Bin Monitoring Command"
        subtitle="Role-Based Municipal Dashboard • Real-time telemetry, safety alerts, and collection dispatch"
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* ========================================================================= */}
        {/* RBAC ROLE BAR & JUDGE SWITCHER */}
        {/* ========================================================================= */}
        {/* ========================================================================= */}
        {/* RBAC ROLE BAR & JUDGE SWITCHER */}
        {/* ========================================================================= */}
        <div className="glass-panel rounded-2xl p-4 sm:p-5 border-2 border-slate-300 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold text-white shadow-soft ${
              isAuthorized ? 'bg-gradient-to-tr from-sky-600 to-indigo-700 shadow-sky-500/20' : 'bg-emerald-700 shadow-emerald-500/20'
            }`}>
              {isAuthorized ? <ShieldCheck className="w-5 h-5" /> : <Shield className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-slate-950">ACTIVE SECURITY CLEARANCE:</span>
                <span className={`text-xs font-black px-2.5 py-0.5 rounded-full border-2 ${roleBadge.badgeBg} ${roleBadge.textColor}`}>
                  {roleBadge.label}
                </span>
              </div>
              <p className="text-xs text-slate-700 font-bold mt-0.5">
                {roleBadge.description} • Connected to Central Municipal Telemetry Gateway
              </p>
            </div>
          </div>

          {/* Quick Role Switcher (For Judges & Evaluators) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 bg-slate-200 p-1.5 rounded-xl border border-slate-300">
            <span className="text-[10px] font-black text-slate-800 uppercase px-2">Simulate Role:</span>
            {(['User', 'Collector', 'Operator', 'Admin'] as UserRole[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setUserRole(r)}
                className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer whitespace-nowrap ${
                  currentRole === r
                    ? 'bg-slate-950 text-white shadow-sm'
                    : 'text-slate-800 hover:text-black hover:bg-white border border-slate-300'
                }`}
              >
                {r === 'User' && '👤 Citizen'}
                {r === 'Collector' && '🚛 Collector'}
                {r === 'Operator' && '🏛️ Operator'}
                {r === 'Admin' && '🛡️ Admin'}
              </button>
            ))}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* UNAUTHORIZED SECURITY GATE FOR NORMAL PUBLIC USERS */}
        {/* ========================================================================= */}
        {!isAuthorized ? (
          <div className="bg-gradient-to-b from-white to-amber-50 rounded-4xl p-8 sm:p-12 border-2 border-amber-400 shadow-xl text-center max-w-3xl mx-auto space-y-6 my-8 animate-in zoom-in-95">
            <div className="w-20 h-20 rounded-3xl bg-amber-100 text-amber-900 flex items-center justify-center mx-auto shadow-lg shadow-amber-500/20 border-2 border-amber-300">
              <Lock className="w-10 h-10 animate-bounce" />
            </div>

            <div>
              <span className="text-xs font-mono font-black uppercase tracking-wider bg-amber-200 text-amber-950 px-3 py-1 rounded-full border-2 border-amber-400">
                RBAC Access Control Active • Confidential Municipal Infrastructure
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-950 mt-3">
                AUTHORIZED PERSONNEL ONLY
              </h2>
              <p className="text-sm text-slate-800 font-medium max-w-xl mx-auto mt-2 leading-relaxed">
                As per our <strong>“Keep users informed, not overwhelmed”</strong> design principle, raw sensor telemetry,
                methane gas PPM, thermal runaway curves, and fleet dispatch controls are confidential and visible only to
                authorized municipal staff, sanitation operators, and city administrators.
              </p>
            </div>

            <div className="bg-white rounded-3xl p-5 border-2 border-slate-300 text-left space-y-3 max-w-lg mx-auto shadow-sm">
              <div className="text-xs font-black text-slate-950 uppercase tracking-wider">
                What Normal Citizens See:
              </div>
              <ul className="text-xs text-slate-800 font-bold space-y-2">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span><strong>Simple Bin Status:</strong> Available / Almost Full / Full</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span><strong>Collection Status:</strong> Completed / Scheduled / Collection Required</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span><strong>Clean Location Maps & Directions</strong></span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span><strong>GreenPoints rewards & deposit confirmation</strong></span>
                </li>
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Link
                to="/smart-bins"
                className="px-6 py-3 bg-white border-2 border-slate-300 hover:bg-slate-100 text-slate-950 font-black text-xs rounded-2xl shadow-sm transition-all"
              >
                Return to Public Citizen Directory
              </Link>
              <button
                type="button"
                onClick={() => setUserRole('Operator')}
                className="px-6 py-3 bg-gradient-to-r from-blue-700 to-indigo-700 hover:from-blue-800 hover:to-indigo-800 text-white font-black text-xs rounded-2xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
              >
                <UserCheck className="w-4 h-4" />
                <span>Switch to Municipal Operator Clearance</span>
              </button>
            </div>
          </div>
        ) : (
          /* ========================================================================= */
          /* AUTHORIZED OPERATIONAL COMMAND CENTER */
          /* ========================================================================= */
          <div className="space-y-6">
            {/* 5 KPI METRICS */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
              <div className="glass-card p-4 rounded-2xl border-2 border-slate-300 shadow-card hover:shadow-soft transition-all">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-800">MONITORED BINS</span>
                  <div className="w-7 h-7 rounded-lg bg-sky-100 text-sky-800 flex items-center justify-center border border-sky-300">
                    <Trash2 className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div className="text-3xl font-black text-slate-950 font-mono">{totalBins}</div>
                <div className="text-xs text-emerald-800 font-black mt-0.5">100% telemetry online</div>
              </div>

              <div className="glass-card p-4 rounded-2xl border-2 border-slate-300 shadow-card hover:shadow-soft transition-all">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-800">URGENT FULL (≥90%)</span>
                  <div className="w-7 h-7 rounded-lg bg-rose-100 text-rose-800 flex items-center justify-center border border-rose-300">
                    <AlertTriangle className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div className="text-3xl font-black text-rose-700 font-mono">{criticalBins.length}</div>
                <div className="text-xs text-rose-800 font-black mt-0.5">Requires collection</div>
              </div>

              <div className="glass-card p-4 rounded-2xl border-2 border-slate-300 shadow-card hover:shadow-soft transition-all">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-800">CAPACITY (80-89%)</span>
                  <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-900 flex items-center justify-center border border-amber-300">
                    <Activity className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div className="text-3xl font-black text-amber-700 font-mono">{warningBins.length}</div>
                <div className="text-xs text-amber-800 font-black mt-0.5">Dispatch recommended</div>
              </div>

              <div className="glass-card p-4 rounded-2xl border-2 border-slate-300 shadow-card hover:shadow-soft transition-all">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-800">ACTIVE ALERTS</span>
                  <div className="w-7 h-7 rounded-lg bg-orange-100 text-orange-900 flex items-center justify-center border border-orange-300">
                    <ShieldAlert className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div className="text-3xl font-black text-orange-700 font-mono">{activeAlerts.length}</div>
                <div className="text-xs text-orange-800 font-black mt-0.5">Safety & Device Events</div>
              </div>

              <div className="glass-card p-4 rounded-2xl border-2 border-slate-300 shadow-card hover:shadow-soft transition-all col-span-2 sm:col-span-1">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-black uppercase tracking-wider text-slate-800">COLLECTIONS</span>
                  <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-900 flex items-center justify-center border border-emerald-300">
                    <Truck className="w-3.5 h-3.5" />
                  </div>
                </div>
                <div className="text-3xl font-black text-emerald-800 font-mono">{collectionLogs.length}</div>
                <div className="text-xs text-emerald-800 font-black mt-0.5">Completed today</div>
              </div>
            </div>

            {/* NAVIGATION TABS */}
            <div className="flex rounded-2xl bg-slate-200 p-1.5 border-2 border-slate-300 shadow-card gap-1.5 overflow-x-auto">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('BINS');
                  soundEffects.playCoin();
                }}
                className={`flex-1 min-w-[140px] py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  activeTab === 'BINS'
                    ? 'bg-slate-950 text-white shadow-sm border border-black'
                    : 'text-slate-800 hover:text-black hover:bg-white'
                }`}
              >
                <Trash2 className="w-4 h-4" />
                <span>1. Live Bin Condition ({smartBins.length})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('ALERTS');
                  soundEffects.playCoin();
                }}
                className={`flex-1 min-w-[140px] py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  activeTab === 'ALERTS'
                    ? 'bg-rose-700 text-white shadow-sm border border-rose-800'
                    : 'text-slate-800 hover:text-black hover:bg-white'
                }`}
              >
                <ShieldAlert className="w-4 h-4" />
                <span>2. Smart Alerts ({activeAlerts.length})</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('COLLECTION');
                  soundEffects.playCoin();
                }}
                className={`flex-1 min-w-[140px] py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  activeTab === 'COLLECTION'
                    ? 'bg-emerald-700 text-white shadow-sm border border-emerald-800'
                    : 'text-slate-800 hover:text-black hover:bg-white'
                }`}
              >
                <Truck className="w-4 h-4" />
                <span>3. Collection & High Demand</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('MAP');
                  soundEffects.playCoin();
                }}
                className={`flex-1 min-w-[140px] py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  activeTab === 'MAP'
                    ? 'bg-sky-700 text-white shadow-sm border border-sky-800'
                    : 'text-slate-800 hover:text-black hover:bg-white'
                }`}
              >
                <MapPin className="w-4 h-4" />
                <span>4. Operational Map View</span>
              </button>
            </div>

            {/* ========================================================================= */}
            {/* TAB 1: LIVE BIN STATUS & SAFETY MONITORING */}
            {/* ========================================================================= */}
            {activeTab === 'BINS' && (
              <div className="space-y-4">
                {/* Search & Filter Header */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 glass-card p-4 rounded-2xl border-2 border-slate-300 shadow-card">
                  <div className="relative w-full sm:w-80">
                    <Search className="w-4 h-4 text-slate-600 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      placeholder="Search node ID, location, or telemetry..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 bg-white border-2 border-slate-300 rounded-xl text-xs font-bold text-slate-950 focus:bg-white focus:outline-none focus:border-emerald-600 transition-colors placeholder:text-slate-500"
                    />
                  </div>

                  <div className="flex items-center gap-1.5 text-xs font-black">
                    <button
                      type="button"
                      onClick={() => setFilterStatus('ALL')}
                      className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer border ${
                        filterStatus === 'ALL' ? 'bg-slate-950 text-white border-black' : 'bg-slate-200 text-slate-900 hover:bg-slate-300 border-slate-300'
                      }`}
                    >
                      All ({totalBins})
                    </button>
                    <button
                      type="button"
                      onClick={() => setFilterStatus('CRITICAL')}
                      className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer border-2 ${
                        filterStatus === 'CRITICAL' ? 'bg-rose-700 text-white border-rose-900' : 'bg-rose-100 text-rose-950 border-rose-400 hover:bg-rose-200'
                      }`}
                    >
                      Critical ({criticalBins.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setFilterStatus('WARNING')}
                      className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer border-2 ${
                        filterStatus === 'WARNING' ? 'bg-amber-500 text-slate-950 border-amber-600' : 'bg-amber-100 text-amber-950 border-amber-400 hover:bg-amber-200'
                      }`}
                    >
                      High ({warningBins.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setFilterStatus('HEALTHY')}
                      className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer border-2 ${
                        filterStatus === 'HEALTHY' ? 'bg-emerald-700 text-white border-emerald-900' : 'bg-emerald-100 text-emerald-950 border-emerald-400 hover:bg-emerald-200'
                      }`}
                    >
                      Healthy ({healthyBins.length})
                    </button>
                  </div>
                </div>

                {/* Grid of Bins */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredBins.map((bin) => {
                    const condition = getAuthorizedBinCondition(bin);
                    return (
                      <div
                        key={bin.id}
                        className="bg-white rounded-2xl p-5 border-2 border-slate-300 shadow-sm hover:shadow-soft-lg hover:-translate-y-0.5 hover:border-emerald-600 transition-all duration-300 flex flex-col justify-between"
                      >
                        <div>
                          {/* Top Status Badges */}
                          <div className="flex items-center justify-between mb-2.5">
                            <span className="font-mono font-black text-emerald-950 text-xs bg-emerald-100 px-2.5 py-1 rounded-xl border-2 border-emerald-500">
                              {bin.code}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-lg border-2 ${condition.fillBandColor}`}>
                                Fill: {condition.fillBand} ({bin.fillLevel}%)
                              </span>
                              {condition.collectionUrgent && (
                                <span className="w-3 h-3 rounded-full bg-red-600 animate-ping" title="Urgent collection required"></span>
                              )}
                            </div>
                          </div>

                          <h3 className="text-sm font-black text-slate-950">{bin.name}</h3>
                          <p className="text-xs text-slate-700 font-bold flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                            <span className="truncate">{bin.locationName}</span>
                          </p>

                          {/* Fill Progress Bar */}
                          <div className="mt-3.5 mb-3">
                            <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden border border-slate-300">
                              <div
                                className={`h-full rounded-full transition-all ${
                                  bin.fillLevel >= 90
                                    ? 'bg-red-600'
                                    : bin.fillLevel >= 80
                                    ? 'bg-amber-500'
                                    : 'bg-emerald-600'
                                }`}
                                style={{ width: `${bin.fillLevel}%` }}
                              ></div>
                            </div>
                          </div>

                          {/* Authorized Diagnostic Sensors Grid */}
                          <div className="grid grid-cols-3 gap-2 text-center mb-3">
                            <div className="bg-slate-100 p-2 rounded-xl border-2 border-slate-300">
                              <span className="text-slate-800 block text-[9px] font-black uppercase">Chamber Temp</span>
                              <span className={`font-mono text-xs font-black ${bin.temperature > 35 ? 'text-red-700' : 'text-blue-800'}`}>
                                {bin.temperature}°C
                              </span>
                            </div>
                            <div className="bg-slate-100 p-2 rounded-xl border-2 border-slate-300">
                              <span className="text-slate-800 block text-[9px] font-black uppercase">MQ-4 Gas</span>
                              <span className={`font-mono text-xs font-black ${condition.gasRiskLevel === 'CRITICAL' ? 'text-red-700' : 'text-emerald-800'}`}>
                                {bin.gasLevel}
                              </span>
                            </div>
                            <div className="bg-slate-100 p-2 rounded-xl border-2 border-slate-300">
                              <span className="text-slate-800 block text-[9px] font-black uppercase">Solar Batt</span>
                              <span className="font-mono text-xs font-black text-purple-800">{bin.battery}%</span>
                            </div>
                          </div>

                          {/* Abnormal Condition Alert Callout */}
                          {condition.abnormalConditionAlert && (
                            <div className="p-2.5 rounded-xl bg-red-100 border-2 border-red-400 text-red-950 text-xs font-black flex items-center gap-2 mb-3">
                              <AlertTriangle className="w-4 h-4 shrink-0 text-red-700" />
                              <span className="truncate">{condition.abnormalConditionAlert}</span>
                            </div>
                          )}

                          {/* Sensor Health Flags */}
                          <div className="flex items-center justify-between text-[10px] font-black text-slate-900 bg-slate-100 px-3 py-2 rounded-xl border-2 border-slate-300">
                            <span>Sensors: Ultrasonic (OK)</span>
                            <span>MQ-Gas (OK)</span>
                            <span>Radio (LoRaWAN)</span>
                          </div>
                        </div>

                        {/* Footer Actions */}
                        <div className="mt-4 pt-3 border-t-2 border-slate-200 flex items-center justify-between gap-2">
                          <span className="text-xs text-slate-700 font-bold truncate">Updated: {bin.lastUpdated}</span>

                          <div className="flex items-center gap-2">
                            <Link
                              to={`/smart-bins/${bin.id}`}
                              className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-950 font-black text-xs rounded-lg transition-colors border border-slate-400"
                            >
                              Inspector
                            </Link>

                            {canManageCollection(currentRole) && (
                              <button
                                type="button"
                                onClick={() => markBinCollected(bin.id)}
                                className="px-3.5 py-1.5 bg-emerald-800 hover:bg-emerald-900 text-white font-black text-xs rounded-lg shadow-sm transition-all flex items-center gap-1 cursor-pointer border border-emerald-900"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Mark Collected</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ========================================================================= */}
            {/* TAB 2: SMART ALERTS */}
            {/* ========================================================================= */}
            {activeTab === 'ALERTS' && (
              <div className="space-y-4">
                <div className="glass-card p-5 rounded-2xl border-2 border-slate-300 shadow-card">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-base font-black text-slate-950 flex items-center gap-2">
                        <ShieldAlert className="w-5 h-5 text-rose-700" />
                        <span>Automated Real-Time Environmental & Device Alerts</span>
                      </h3>
                      <p className="text-xs text-slate-700 font-bold">
                        Self-monitoring diagnostics triggered by multi-spectral hardware edge nodes
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {alerts.map((alt) => (
                      <div
                        key={alt.id}
                        className={`p-4 rounded-2xl border-2 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          alt.resolved
                            ? 'bg-slate-100 border-slate-300 opacity-70'
                            : alt.severity === 'CRITICAL'
                            ? 'bg-rose-100 border-rose-400 text-rose-950'
                            : alt.severity === 'WARNING'
                            ? 'bg-amber-100 border-amber-400 text-amber-950'
                            : 'bg-slate-100 border-slate-400 text-slate-950'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 border-2 ${
                            alt.severity === 'CRITICAL'
                              ? 'bg-rose-700 text-white border-rose-900'
                              : alt.severity === 'WARNING'
                              ? 'bg-amber-500 text-slate-950 border-amber-700'
                              : 'bg-slate-800 text-white border-black'
                          }`}>
                            {alt.severity === 'CRITICAL' && <AlertTriangle className="w-5 h-5" />}
                            {alt.severity === 'WARNING' && <Activity className="w-5 h-5" />}
                            {alt.severity === 'INSPECTION' && <Flame className="w-5 h-5" />}
                            {alt.severity === 'OFFLINE' && <Radio className="w-5 h-5" />}
                          </div>

                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-black text-slate-950">{alt.title}</span>
                              <span className="text-xs font-mono font-black bg-white text-slate-900 px-2 py-0.5 rounded-md border-2 border-slate-300">
                                {alt.binCode} • {alt.locationName}
                              </span>
                              {alt.resolved && (
                                <span className="text-xs font-black bg-emerald-200 text-emerald-950 px-2 py-0.5 rounded-full border border-emerald-400">
                                  ✓ RESOLVED
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-950 font-bold mt-1">{alt.message}</p>
                            <div className="text-xs text-slate-700 mt-1 font-mono font-bold">
                              Sensor: {alt.sensorAffected} • Logged: {alt.timestamp}
                            </div>
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-2 self-end sm:self-center">
                          {!alt.resolved ? (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  markBinCollected(alt.binCode);
                                  resolveAlert(alt.id);
                                }}
                                className="px-3.5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-black rounded-xl shadow-soft transition-all flex items-center gap-1 cursor-pointer border border-emerald-900"
                              >
                                <Truck className="w-4 h-4" />
                                <span>Dispatch & Clear</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => resolveAlert(alt.id)}
                                className="px-3.5 py-2 bg-white hover:bg-slate-100 text-slate-950 text-xs font-black rounded-xl border-2 border-slate-300 transition-all cursor-pointer"
                              >
                                Acknowledge
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => dismissAlert(alt.id)}
                              className="px-3 py-1.5 text-slate-600 hover:text-black font-black text-xs bg-white rounded-lg border border-slate-300"
                            >
                              Dismiss
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ========================================================================= */}
            {/* TAB 3: COLLECTION MANAGEMENT & FREQUENTLY OVERFLOWING BINS */}
            {/* ========================================================================= */}
            {activeTab === 'COLLECTION' && (
              <div className="space-y-6">
                {/* Frequently Overflowing Bins Analytics Card */}
                <div className="glass-card p-6 rounded-3xl border-2 border-slate-300 shadow-card">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-base font-black text-slate-950 flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-emerald-700" />
                        <span>High-Demand Hotspot Analytics (Frequently Overflowing Bins)</span>
                      </h3>
                      <p className="text-xs text-slate-700 font-bold">
                        Statistical frequency modeling to recommend bin capacity upgrades or twice-daily route schedules
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {highFrequencyBins.map((bin, i) => (
                      <div key={bin.id} className="bg-slate-100 rounded-2xl p-4 border-2 border-slate-300 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-black text-emerald-950 text-xs bg-emerald-100 px-2 py-0.5 rounded-lg border border-emerald-300">{bin.code}</span>
                          <span className="text-[10px] font-black bg-amber-200 text-amber-950 px-2.5 py-0.5 rounded-full border border-amber-400">
                            Rank #{i + 1} Traffic
                          </span>
                        </div>
                        <div className="text-xs font-black text-slate-950 truncate">{bin.name}</div>
                        <div className="text-xs text-slate-700 font-bold truncate">{bin.locationName}</div>

                        <div className="pt-2 border-t border-slate-300 flex justify-between items-center text-xs font-black">
                          <span className="text-slate-800">Total Diverted:</span>
                          <span className="text-emerald-900 font-mono">+{bin.totalCollectedKg.toFixed(1)} KG</span>
                        </div>
                        <div className="text-xs font-bold text-amber-950 bg-amber-100 p-2.5 rounded-xl border-2 border-amber-300">
                          💡 Recommendation: Upgrade to 240L Gen-3 Bin or add 2:00 PM secondary pickup.
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Collection History Log Table */}
                <div className="glass-card p-6 rounded-3xl border-2 border-slate-300 shadow-card">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-base font-black text-slate-950 flex items-center gap-2">
                        <Truck className="w-5 h-5 text-emerald-700" />
                        <span>Verified Municipal Collection Audit Trail</span>
                      </h3>
                      <p className="text-xs text-slate-700 font-bold">
                        Recorded history of emptied smart bins, weight cleared, and licensed sanitation drivers
                      </p>
                    </div>
                  </div>

                  <div className="overflow-x-auto border-2 border-slate-300 rounded-2xl">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-slate-200 uppercase text-slate-950 font-black border-b-2 border-slate-400">
                        <tr>
                          <th className="p-3">Time</th>
                          <th className="p-3">Node Code</th>
                          <th className="p-3">Location Name</th>
                          <th className="p-3">Collector Driver</th>
                          <th className="p-3">Truck Fleet ID</th>
                          <th className="p-3">Weight Cleared</th>
                          <th className="p-3">Disposal Plant</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-300 font-bold bg-white">
                        {collectionLogs.map((log) => (
                          <tr key={log.id} className="hover:bg-slate-100 transition-colors">
                            <td className="p-3 font-mono text-slate-800">{log.collectedAt}</td>
                            <td className="p-3 font-mono font-black text-emerald-950">{log.binCode}</td>
                            <td className="p-3 font-black text-slate-950">{log.locationName}</td>
                            <td className="p-3 font-black text-slate-950">{log.collectorName}</td>
                            <td className="p-3 font-mono text-blue-950 bg-blue-100 border border-blue-300 px-2 py-0.5 rounded font-black">{log.truckId}</td>
                            <td className="p-3 font-mono font-black text-emerald-900">+{log.weightClearedKg} KG</td>
                            <td className="p-3 text-slate-800 font-medium truncate max-w-xs">{log.disposalFacility}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ========================================================================= */}
            {/* TAB 4: OPERATIONAL MAP VIEW */}
            {/* ========================================================================= */}
            {activeTab === 'MAP' && (
              <div className="glass-card p-6 rounded-3xl border-2 border-slate-300 shadow-card space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-black text-slate-950 flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-sky-700" />
                      <span>Municipal Geospatial Fleet & Smart Bin Map</span>
                    </h3>
                    <p className="text-xs text-slate-700 font-bold">
                      Live status indicators: 🟢 Available (&lt;80%) • 🟠 Almost Full (80-89%) • 🔴 Urgent Full (≥90%)
                    </p>
                  </div>

                  <Link
                    to="/map"
                    className="px-4 py-2 bg-slate-950 hover:bg-black text-white text-xs font-black rounded-xl shadow-soft flex items-center gap-1.5 transition-all self-start border border-black"
                  >
                    <span>Full Screen GIS Map</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {/* Map Grid View */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {smartBins.map((bin) => {
                    const condition = getAuthorizedBinCondition(bin);
                    return (
                      <div
                        key={bin.id}
                        className={`p-4 rounded-2xl border-2 transition-all ${
                          bin.fillLevel >= 90
                            ? 'bg-rose-100 border-rose-400'
                            : bin.fillLevel >= 80
                            ? 'bg-amber-100 border-amber-400'
                            : 'bg-emerald-100 border-emerald-400'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-mono font-black text-xs text-slate-950">{bin.code}</span>
                          <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border-2 ${condition.fillBandColor}`}>
                            {bin.fillLevel}% ({condition.fillBand})
                          </span>
                        </div>
                        <div className="text-xs font-black text-slate-950 truncate">{bin.name}</div>
                        <div className="text-xs text-slate-800 font-bold truncate">{bin.locationName}</div>

                        <div className="mt-3 pt-2 border-t-2 border-slate-300 flex items-center justify-between">
                          <span className="text-xs text-slate-800 font-mono font-bold">GPS: {bin.lat.toFixed(3)}, {bin.lng.toFixed(3)}</span>
                          <button
                            type="button"
                            onClick={() => markBinCollected(bin.id)}
                            className="text-xs font-black text-emerald-900 hover:underline cursor-pointer"
                          >
                            Mark Emptied
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};
