import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Coins,
  Scale,
  CloudSun,
  Award,
  QrCode,
  Sparkles,
  AlertTriangle,
  Gift,
  HeartHandshake,
  ArrowRight,
  TrendingUp,
  MapPin,
  CheckCircle2,
  Trash2,
  Calendar,
  Trophy,
  Flame,
  Box,
  Lightbulb,
  Navigation,
  Clock,
  ShieldCheck
} from 'lucide-react';
import { Header } from '../components/layout/Header';
import { MetricCard } from '../components/ui/MetricCard';
import { LevelProgress } from '../components/ui/LevelProgress';
import { SmartBin3D } from '../components/3d/SmartBin3D';
import { QRScannerModal } from '../components/scan/QRScannerModal';
import { AIVerifierModal } from '../components/scan/AIVerifierModal';
import { SmartDisposalModal } from '../components/scan/SmartDisposalModal';
import { disposalApi, CooldownStatus, RewardTransaction } from '../services/disposalApi';
import { useEcoStore } from '../store/useEcoStore';
import { useLiveLocation } from '../hooks/useLiveLocation';
import { getBinsSortedByDistance } from '../utils/routeOptimizer';

export const DashboardPage: React.FC = () => {
  const { user, smartBins, wasteRecords, isFirebaseConnected } = useEcoStore();
  const { location: userLoc } = useLiveLocation();
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [isAIVerifierOpen, setIsAIVerifierOpen] = useState(false);
  const [isDisposalModalOpen, setIsDisposalModalOpen] = useState(false);
  const [activeScannedBin, setActiveScannedBin] = useState('GP-101');

  // Cooldown & Disposal Ledger State
  const [cooldownStatus, setCooldownStatus] = useState<CooldownStatus | null>(null);
  const [cooldownRemaining, setCooldownRemaining] = useState<number>(0);
  const [recentDisposalTx, setRecentDisposalTx] = useState<RewardTransaction[]>([]);

  const loadDisposalData = async () => {
    try {
      const status = await disposalApi.getCooldown(user.id);
      setCooldownStatus(status);
      setCooldownRemaining(status.remainingSeconds);
      const txs = await disposalApi.getTransactions();
      setRecentDisposalTx(txs);
    } catch {}
  };

  useEffect(() => {
    loadDisposalData();
  }, [user.greenPoints]);

  useEffect(() => {
    if (cooldownRemaining <= 0) return;
    const timer = setInterval(() => {
      setCooldownRemaining((prev) => {
        if (prev <= 1) {
          loadDisposalData();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownRemaining]);

  const formatCountdown = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes
      .toString()
      .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const sortedBins = getBinsSortedByDistance(smartBins, userLoc.latitude, userLoc.longitude);
  const nearestBinItem = sortedBins[0] || null;
  const primaryBin = nearestBinItem ? nearestBinItem.bin : (smartBins.find((b) => b.code === 'GP-101') || smartBins[0]);

  const quickActions = [
    {
      title: 'Smart Disposal',
      desc: 'Scan bin & earn +25 GP',
      icon: QrCode,
      action: () => setIsDisposalModalOpen(true),
      bg: 'bg-emerald-600 text-white shadow-soft hover:bg-emerald-700',
      badge: cooldownRemaining > 0 ? '⏳ Cooldown' : '⚡ +25 GP',
    },
    {
      title: 'AI Object Scanner',
      desc: 'Identify & Make Reusable',
      icon: Lightbulb,
      action: () => setIsAIVerifierOpen(true),
      bg: 'bg-sky-50 text-sky-900 border border-sky-200 hover:bg-sky-100 hover:border-sky-300 shadow-soft-xs',
      badge: '💡 DIY Reuse',
    },
    {
      title: 'Leaderboard',
      desc: 'Local, City & National',
      icon: Trophy,
      link: '/leaderboard',
      bg: 'bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100 shadow-soft-xs',
      badge: 'Rank #1',
    },
    {
      title: 'Redeem Rewards',
      desc: 'Eco-bottles & coupons',
      icon: Gift,
      link: '/rewards',
      bg: 'bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 shadow-soft-xs',
    },
    {
      title: 'Report Waste',
      desc: 'Flag overflowing bins',
      icon: AlertTriangle,
      link: '/report',
      bg: 'bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 shadow-soft-xs',
    },
    {
      title: 'Donate GP',
      desc: 'Support verified NGOs',
      icon: HeartHandshake,
      link: '/charity',
      bg: 'bg-white border border-slate-200 text-slate-800 hover:bg-slate-50 shadow-soft-xs',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] bg-mesh-glow pb-28 sm:pb-20 selection:bg-emerald-200">
      <Header
        title="Eco Warrior Dashboard"
        subtitle="Real-time IoT telemetry, AI waste verification, and environmental impact"
      />

      <main className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-4 sm:pt-6 space-y-5 sm:space-y-6">
        {/* DASHBOARD HERO BANNER WITH 3D SMART BIN */}
        <div className="bg-white/95 backdrop-blur-md rounded-2xl sm:rounded-4xl p-4 sm:p-8 border border-slate-200/80 shadow-soft-lg overflow-hidden relative">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-80 h-80 rounded-full bg-emerald-100/50 blur-3xl pointer-events-none"></div>
          <div className="absolute bottom-0 left-1/3 -mb-16 w-60 h-60 rounded-full bg-sky-100/40 blur-2xl pointer-events-none"></div>

          <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 items-center relative z-10">
            <div className="lg:col-span-7 space-y-3 sm:space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] sm:text-xs font-bold uppercase tracking-wider shadow-soft-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                <span>Bengaluru Smart Grid • Connected</span>
              </div>
              <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black text-charcoal tracking-tight leading-tight">
                Welcome back, <span className="gradient-text-emerald">{user.name.split(' ')[0]}</span> 👋
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 font-normal max-w-lg leading-relaxed">
                Together, we are creating a cleaner, smarter tomorrow. You are currently ranked in the top <strong className="text-emerald-700 font-semibold">5% of city eco-champions</strong> this month.
              </p>

              {/* Quick Status Pill Bar */}
              <div className="pt-1 sm:pt-2 flex flex-wrap items-center gap-1.5 sm:gap-2.5 text-xs font-semibold text-charcoal">
                <div className="bg-slate-50 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl sm:rounded-2xl border border-slate-200 flex items-center gap-1.5 sm:gap-2 shadow-soft-xs text-[11px] sm:text-xs">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>Station: <strong className="text-emerald-700 font-bold">Cubbon Park (GP-101)</strong></span>
                </div>
                <div className="bg-orange-50 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-xl sm:rounded-2xl border border-orange-200/80 text-orange-900 flex items-center gap-1.5 sm:gap-2 shadow-soft-xs font-mono text-[10px] sm:text-[11px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-ping"></span>
                  <span><strong>Live IoT:</strong> <span className="text-orange-700 font-bold">{primaryBin.temperature}°C • {primaryBin.humidity}%</span></span>
                </div>
                <div className="bg-amber-50 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl sm:rounded-2xl border border-amber-200/80 text-amber-900 flex items-center gap-1.5 shadow-soft-xs text-[11px] sm:text-xs">
                  <span>🔥 <strong className="font-bold">{user.streakDays}-Day</strong> Streak</span>
                </div>
                <div className="bg-sky-50 px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl sm:rounded-2xl border border-sky-200/80 text-sky-900 flex items-center gap-1.5 shadow-soft-xs text-[11px] sm:text-xs">
                  <span>🏆 <strong className="font-bold">Rank #1</strong> Citywide</span>
                </div>
              </div>
            </div>

            {/* Interactive 3D Mini Widget */}
            <div className="lg:col-span-5 relative">
              <div className="rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200/80 shadow-soft bg-slate-50/50">
                <SmartBin3D
                  fillLevel={primaryBin.fillLevel}
                  temperature={primaryBin.temperature}
                  humidity={primaryBin.humidity}
                  gasLevel={primaryBin.gasLevel}
                  battery={primaryBin.battery}
                  status={primaryBin.status}
                />
              </div>
            </div>
          </div>
        </div>

        {/* 4 KPI CARDS */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-6">
          <MetricCard
            title="GREEN POINTS"
            value={`${user.greenPoints.toLocaleString()} GP`}
            change="+120 this week"
            isPositive={true}
            icon={Coins}
            iconBgColor="bg-amber-100"
            iconColor="text-amber-800"
            chartData={[2100, 2200, 2310, 2380, 2410, 2450]}
          />

          <MetricCard
            title="WASTE RECYCLED"
            value={`${user.totalWasteRecycledKg} KG`}
            change="+12.5 KG this week"
            isPositive={true}
            icon={Scale}
            iconBgColor="bg-emerald-100"
            iconColor="text-forest"
            chartData={[28, 32, 38, 41, 45, 48.6]}
          />

          <div className="col-span-2 sm:col-span-1">
            <MetricCard
              title="CO₂ SAVED"
              value={`${user.totalCo2SavedKg} KG`}
              change="+5.6 KG this week"
              isPositive={true}
              icon={CloudSun}
              iconBgColor="bg-blue-100"
              iconColor="text-blue-700"
              chartData={[12, 14, 16, 18, 20, 21.4]}
            />
          </div>

          <div className="col-span-2 sm:col-span-2 lg:col-span-1">
            <LevelProgress
              level={user.level}
              rankTitle={user.rankTitle}
              currentXP={user.xp}
              targetXP={1200}
            />
          </div>
        </div>

        {/* ♻️ SMART DISPOSAL REWARD VERIFICATION SECTION */}
        <div className="bg-white rounded-2xl sm:rounded-4xl p-4 sm:p-7 border-2 border-emerald-500/20 shadow-soft-lg relative overflow-hidden bg-gradient-to-br from-emerald-50/40 via-white to-slate-50/50">
          <div className="grid lg:grid-cols-12 gap-5 sm:gap-6 items-center">
            {/* Left Box: The Requested Smart Disposal Terminal */}
            <div className="lg:col-span-5 bg-slate-950 text-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-emerald-500/40 shadow-xl space-y-3.5 sm:space-y-4">
              <div className="flex items-center justify-between border-b border-emerald-500/30 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl sm:rounded-2xl bg-emerald-500 text-slate-950 flex items-center justify-center font-black text-sm sm:text-base shadow-sm">
                    ♻️
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-black text-white">Smart Disposal</h4>
                    <span className="text-[10px] sm:text-[11px] text-emerald-400 font-mono">Scan a GreenPoints Bin</span>
                  </div>
                </div>
                <span className="text-[9px] sm:text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-950 border border-emerald-500/40 text-emerald-300">
                  Sensor-Verified
                </span>
              </div>

              {/* Action Button */}
              <div>
                <button
                  type="button"
                  onClick={() => setIsDisposalModalOpen(true)}
                  className="w-full py-3 sm:py-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm rounded-xl sm:rounded-2xl shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 cursor-pointer transition-all hover:scale-[1.01] active:scale-95"
                >
                  <QrCode className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span>[ Scan QR & Earn Points ]</span>
                </button>
              </div>

              {/* Today's Rewards & Next Reward Live Countdown */}
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3 pt-0.5 sm:pt-1">
                <div className="p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-slate-900 border border-white/10">
                  <div className="text-[9px] sm:text-[10px] uppercase font-extrabold text-slate-400">Today's Rewards</div>
                  <div className="text-lg sm:text-xl font-black text-emerald-400 font-mono mt-0.5">+25 GP</div>
                </div>

                <div className="p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-slate-900 border border-white/10">
                  <div className="text-[9px] sm:text-[10px] uppercase font-extrabold text-slate-400">Next Reward</div>
                  <div className={`text-xs sm:text-base font-black font-mono mt-0.5 ${cooldownRemaining > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                    {cooldownRemaining > 0 ? formatCountdown(cooldownRemaining) : '00:00:00 (Ready!)'}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Box: Verified Metrics & Recent Transaction History */}
            <div className="lg:col-span-7 space-y-3 sm:space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
                <div className="p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-[9px] sm:text-[10px] font-extrabold uppercase text-muted">Total Green Points</div>
                  <div className="text-xs sm:text-base font-black text-charcoal mt-0.5">{user.greenPoints.toLocaleString()} GP</div>
                </div>
                <div className="p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-[9px] sm:text-[10px] font-extrabold uppercase text-muted">Verified Disposals</div>
                  <div className="text-xs sm:text-base font-black text-forest mt-0.5">{user.totalDisposals || 12} Drops</div>
                </div>
                <div className="p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-[9px] sm:text-[10px] font-extrabold uppercase text-muted">Recycling Saved</div>
                  <div className="text-xs sm:text-base font-black text-charcoal mt-0.5">{user.totalCo2SavedKg} KG CO₂</div>
                </div>
                <div className="p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-[9px] sm:text-[10px] font-extrabold uppercase text-muted">Reward Policy</div>
                  <div className="text-xs sm:text-base font-black text-amber-600 mt-0.5">1x / 2 Hours</div>
                </div>
              </div>

              {/* Recent Reward Transactions Feed */}
              <div className="bg-slate-50 rounded-2xl p-3 sm:p-3.5 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-charcoal">
                  <span className="flex items-center gap-1.5 font-black text-charcoal">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Recent Verified Disposals</span>
                  </span>
                  <span className="text-[10px] text-muted">Server-Verified Ledger</span>
                </div>

                <div className="space-y-1.5 max-h-24 overflow-y-auto pr-1">
                  {recentDisposalTx.length > 0 ? (
                    recentDisposalTx.slice(0, 3).map((tx) => (
                      <div
                        key={tx.id}
                        className="p-2 rounded-xl bg-white border border-slate-200/80 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] font-bold bg-emerald-100 text-forest px-1.5 py-0.5 rounded">
                            {tx.id}
                          </span>
                          <span className="font-bold text-charcoal truncate max-w-[140px] sm:max-w-xs">
                            {tx.binCode} • {tx.category}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 font-mono">
                          <span className="font-black text-forest">+{tx.points} GP</span>
                          <span className="text-[10px] text-muted hidden sm:inline">{new Date(tx.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-[11px] text-muted text-center py-2">
                      No disposal transactions recorded yet. Tap [ Scan QR ] to make your first verified drop!
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* QUICK ACTIONS SECTION */}
        <div>
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <h3 className="text-base sm:text-lg font-black text-charcoal">Quick Actions</h3>
            <span className="text-[11px] sm:text-xs text-muted font-semibold">1-Click Hackathon Triggers</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
            {quickActions.map((action, i) => {
              const Icon = action.icon;
              const content = (
                <motion.div
                  whileHover={{ scale: 1.03, y: -2 }}
                  whileTap={{ scale: 0.96 }}
                  className={`p-3 sm:p-4 rounded-2xl sm:rounded-3xl cursor-pointer shadow-sm flex flex-col justify-between h-28 sm:h-32 ${action.bg}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                      <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                    </div>
                    {action.badge && (
                      <span className="text-[8px] sm:text-[9px] font-extrabold uppercase px-1.5 sm:px-2 py-0.5 rounded-full bg-white text-forest shadow-sm">
                        {action.badge}
                      </span>
                    )}
                  </div>
                  <div>
                    <div className="text-[11px] sm:text-xs font-black leading-tight truncate">{action.title}</div>
                    <div className="text-[9px] sm:text-[10px] opacity-80 mt-0.5 truncate">{action.desc}</div>
                  </div>
                </motion.div>
              );

              return action.link ? (
                <Link key={i} to={action.link}>
                  {content}
                </Link>
              ) : (
                <div key={i} onClick={action.action}>
                  {content}
                </div>
              );
            })}
          </div>
        </div>

        {/* LIVE CIVIC LEADERBOARD SHOWCASE BANNER */}
        <div className="bg-white/95 backdrop-blur-md rounded-3xl p-6 border border-slate-200/80 shadow-soft bg-gradient-to-r from-emerald-50/30 via-white to-sky-50/30">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-amber-400 text-slate-900 flex items-center justify-center shadow-soft-xs">
                <Trophy className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-black text-charcoal flex items-center gap-2">
                  Live Civic Leaderboard & Champions
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded-full uppercase">
                    3 Tiers Active
                  </span>
                </h3>
                <p className="text-xs text-muted font-medium">
                  Rankings across Local Ward 112, Bengaluru Metro, and All-India Swachh Bharat
                </p>
              </div>
            </div>

            <Link
              to="/leaderboard"
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-xl shadow-soft flex items-center justify-center gap-1.5 transition-all cursor-pointer shrink-0"
            >
              <span>View Full Leaderboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Top 3 Quick Champions Preview */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Rank 1: You (Aarav Sharma) */}
            <div className="p-3.5 rounded-2xl bg-white border-2 border-amber-400 shadow-soft-xs flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="text-xl">🥇</span>
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-10 h-10 rounded-full object-cover border-2 border-amber-400"
                />
                <div>
                  <div className="text-xs font-black text-charcoal">{user.name} (You)</div>
                  <div className="text-[10px] text-emerald-700 font-bold">Indiranagar Ward 112 • #1 Local</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs font-black text-emerald-700 font-mono">2,450 GP</div>
                <div className="text-[9px] text-amber-600 font-bold flex items-center gap-0.5 justify-end">
                  <Flame className="w-2.5 h-2.5 fill-amber-500 text-amber-500" />
                  5d streak
                </div>
              </div>
            </div>

            {/* Rank 2: Pooja Hegde */}
            <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-soft-xs flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="text-xl">🥈</span>
                <img
                  src="https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=100&q=80"
                  alt="Pooja Hegde"
                  className="w-10 h-10 rounded-full object-cover border border-slate-200"
                />
                <div>
                  <div className="text-xs font-black text-charcoal">Pooja Hegde</div>
                  <div className="text-[10px] text-muted font-medium">HAL 2nd Stage • #2 Local</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs font-black text-emerald-700 font-mono">2,190 GP</div>
                <div className="text-[9px] text-muted font-medium">104 items</div>
              </div>
            </div>

            {/* Rank 3: Karthik Somayaji (City Champion) */}
            <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-soft-xs flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="text-xl">👑</span>
                <img
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80"
                  alt="Karthik Somayaji"
                  className="w-10 h-10 rounded-full object-cover border border-sky-300"
                />
                <div>
                  <div className="text-xs font-black text-charcoal">Karthik Somayaji</div>
                  <div className="text-[10px] text-sky-700 font-bold">Koramangala • #1 City Metro</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs font-black text-sky-700 font-mono">4,120 GP</div>
                <div className="text-[9px] text-muted font-medium">195 items</div>
              </div>
            </div>
          </div>
        </div>

        {/* RECENT ACTIVITY & RECYCLING DISPOSALS */}
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Recent Waste Records */}
          <div className="lg:col-span-8 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-soft">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-base font-black text-charcoal">Recent Recycling Disposals</h3>
                <p className="text-xs text-muted">AI-verified smart bin deposits</p>
              </div>
              <Link to="/wallet" className="text-xs font-bold text-emerald-600 hover:underline">
                View All Ledger →
              </Link>
            </div>

            <div className="space-y-3">
              {wasteRecords.slice(0, 4).map((record) => (
                <div
                  key={record.id}
                  className="p-3.5 rounded-2xl bg-slate-50/80 hover:bg-emerald-50/50 border border-slate-200/80 transition-all flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-sm border border-emerald-200/60">
                      {record.category === 'Plastic'
                        ? '🥤'
                        : record.category === 'Metal'
                        ? '🥫'
                        : record.category === 'Paper'
                        ? '📦'
                        : record.category === 'Glass'
                        ? '🍾'
                        : '🌱'}
                    </div>
                    <div>
                      <div className="text-xs font-extrabold text-charcoal">{record.itemName}</div>
                      <div className="text-[10px] text-muted flex items-center gap-2 mt-0.5">
                        <span className="font-mono text-emerald-700 font-bold">{record.binCode}</span>
                        <span>•</span>
                        <span>{record.weightKg} KG</span>
                        <span>•</span>
                        <span className="text-emerald-700">96% AI Conf.</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xs font-black text-emerald-700 font-mono">
                      +{record.pointsEarned} GP
                    </div>
                    <div className="text-[10px] text-muted">{record.timestamp}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Connected Smart Bin Status with Actual Distance */}
          <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-soft flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-2">
                <div>
                  <h3 className="text-base font-black text-charcoal">Nearest EcoStation</h3>
                  <p className="text-[10px] text-muted">Auto-detected from your live GPS</p>
                </div>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded-full font-mono">
                  {primaryBin.code}
                </span>
              </div>
              <p className="text-xs text-muted mb-2 truncate">{primaryBin.locationName}</p>

              {/* Actual Distance Pill */}
              {nearestBinItem && (
                <div className="flex items-center justify-between bg-blue-50/90 border border-blue-200/80 rounded-2xl p-2.5 mb-3 text-xs">
                  <span className="text-blue-900 font-bold flex items-center gap-1.5 text-[11px]">
                    <Navigation className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                    <span>Actual Distance:</span>
                  </span>
                  <span className="font-mono font-black text-blue-700 text-xs">
                    {nearestBinItem.formattedDistance} (~{nearestBinItem.walkingMinutes} min walk)
                  </span>
                </div>
              )}

              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <span className="text-muted font-medium">Fill Capacity:</span>
                  <span className="font-bold text-charcoal">{primaryBin.fillLevel}% Full</span>
                </div>
                <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <span className="text-muted font-medium">Internal Temp:</span>
                  <span className="font-bold text-charcoal">{primaryBin.temperature}°C</span>
                </div>
                <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <span className="text-muted font-medium">Solar Battery:</span>
                  <span className="font-bold text-amber-600">{primaryBin.battery}% ⚡</span>
                </div>
                <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <span className="text-muted font-medium">Gas & Safety:</span>
                  <span className="font-bold text-emerald-700">{primaryBin.gasLevel}</span>
                </div>
              </div>

              {/* Other Nearby Bins by Proximity */}
              {sortedBins.length > 1 && (
                <div className="mt-3 pt-3 border-t border-slate-100">
                  <span className="text-[10px] uppercase font-bold text-muted tracking-wider block mb-2">
                    Other Stations Near You
                  </span>
                  <div className="space-y-1.5">
                    {sortedBins.slice(1, 3).map((item) => (
                      <div
                        key={item.bin.id}
                        className="p-2 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs"
                      >
                        <div className="min-w-0 pr-2">
                          <span className="font-mono font-bold text-forest text-[10px] mr-1">
                            {item.bin.code}
                          </span>
                          <span className="font-semibold text-charcoal truncate text-[11px]">
                            {item.bin.name}
                          </span>
                        </div>
                        <span className="font-mono font-black text-blue-700 text-[11px] shrink-0">
                          {item.formattedDistance}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-2 mt-4 pt-2">
              <a
                href={`https://www.google.com/maps/dir/?api=1&origin=${userLoc.latitude},${userLoc.longitude}&destination=${primaryBin.lat},${primaryBin.lng}`}
                target="_blank"
                rel="noreferrer"
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl text-center transition-colors flex items-center justify-center gap-1 shadow-sm"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Walk Route</span>
              </a>
              <Link
                to="/map"
                className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-xl text-center transition-colors flex items-center justify-center gap-1 shadow-soft-xs"
              >
                <span>Live Map</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* MODALS */}
      <QRScannerModal
        isOpen={isQRModalOpen}
        onClose={() => setIsQRModalOpen(false)}
        onBinScanned={(code) => {
          setActiveScannedBin(code);
          setIsAIVerifierOpen(true);
        }}
      />

      <AIVerifierModal
        isOpen={isAIVerifierOpen}
        onClose={() => setIsAIVerifierOpen(false)}
        binCode={activeScannedBin}
      />

      <SmartDisposalModal
        isOpen={isDisposalModalOpen}
        onClose={() => {
          setIsDisposalModalOpen(false);
          loadDisposalData();
        }}
        initialBinCode={activeScannedBin || 'GP-101'}
        onSuccessReward={() => {
          loadDisposalData();
        }}
      />
    </div>
  );
};
