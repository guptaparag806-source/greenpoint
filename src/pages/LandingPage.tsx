import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  QrCode,
  Sparkles,
  Award,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Zap,
  Globe,
  Leaf,
  Activity,
  ChevronRight,
  Truck,
  HeartHandshake,
  CheckCircle2,
  Box,
  Flame,
  Coins
} from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { SmartBin3D } from '../components/3d/SmartBin3D';
import { Hero3DScene } from '../components/3d/Hero3DScene';
import { QRScannerModal } from '../components/scan/QRScannerModal';
import { AIVerifierModal } from '../components/scan/AIVerifierModal';
import { initialRewards } from '../data/mockRewards';
import { initialSmartBins } from '../data/mockBins';
import { soundEffects } from '../utils/audio';

export const LandingPage: React.FC = () => {
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [isAIVerifierOpen, setIsAIVerifierOpen] = useState(false);
  const [scannedBin, setScannedBin] = useState('GP-101');
  const [selectedSensorHotspot, setSelectedSensorHotspot] = useState<string | null>(null);

  const demoBin = initialSmartBins[0];

  const counters = [
    { value: '320K+ KG', label: 'Waste Recycled', icon: '♻️' },
    { value: '2.4M+', label: 'Green Points Earned', icon: '🪙' },
    { value: '150K+', label: 'Active Citizens', icon: '🌱' },
    { value: '8,500+', label: 'Smart Bins Deployed', icon: '🗑️' },
    { value: '124K KG', label: 'CO₂ Emissions Offset', icon: '🌍' },
  ];

  const steps = [
    {
      num: '01',
      title: 'SCAN QR',
      desc: 'Scan the optical QR code on any solar IoT Smart Bin in your local neighborhood.',
      color: 'from-emerald-400 to-emerald-600',
      icon: QrCode,
    },
    {
      num: '02',
      title: 'DEPOSIT',
      desc: 'Deposit your segregated plastic, metal, paper, glass, or e-waste items.',
      color: 'from-forest to-emerald-800',
      icon: Leaf,
    },
    {
      num: '03',
      title: 'AI VERIFY',
      desc: 'Edge neural vision camera verifies resin code, mass, and purity in sub-seconds.',
      color: 'from-blue-500 to-indigo-600',
      icon: Sparkles,
    },
    {
      num: '04',
      title: 'EARN GP',
      desc: 'Receive instant Green Points to redeem FabIndia vouchers, metro passes, or plant saplings.',
      color: 'from-amber-400 to-orange-500',
      icon: Coins,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAF6] bg-mesh-glow text-charcoal selection:bg-emerald-200 overflow-hidden">
      <Navbar />

      {/* HERO SECTION */}
      <section className="relative pt-32 pb-20 lg:pt-36 lg:pb-28 overflow-hidden">
        {/* Animated Background Orbs */}
        <motion.div
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.35, 0.55, 0.35],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-10 left-1/2 -translate-x-1/2 w-[900px] h-[550px] bg-gradient-to-tr from-emerald-300/40 via-teal-200/30 to-transparent rounded-full blur-3xl pointer-events-none -z-10"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            {/* Left Hero Content with Motion */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="lg:col-span-6 space-y-6 text-center lg:text-left"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold tracking-wide shadow-soft-xs">
                <Leaf className="w-3.5 h-3.5 text-emerald-600" />
                <span>Next-Gen Smart Waste Infrastructure</span>
              </div>

              <h1 className="text-4xl sm:text-6xl lg:text-6xl font-black text-charcoal tracking-tight leading-[1.08]">
                TURN WASTE INTO <span className="gradient-text-emerald">REWARDS.</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-xl mx-auto lg:mx-0 font-normal leading-relaxed">
                Dispose smarter. Earn Green Points. Create measurable environmental impact through connected IoT Smart Bins and real-time AI computer vision verification.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <button
                  onClick={() => {
                    soundEffects.playCoin();
                    setIsQRModalOpen(true);
                  }}
                  className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-base shadow-soft hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <QrCode className="w-5 h-5" />
                  <span>Start Recycling Now</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <Link
                  to="/dashboard"
                  onClick={() => soundEffects.playCoin()}
                  className="w-full sm:w-auto px-7 py-4 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-bold text-base hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 shadow-soft-xs"
                >
                  <span>Launch Dashboard</span>
                  <ChevronRight className="w-4 h-4 text-emerald-600" />
                </Link>
              </div>

              {/* Live Status Tag */}
              <div className="flex items-center justify-center lg:justify-start gap-3 pt-2 text-xs text-muted font-medium">
                <span className="flex items-center gap-1.5 text-emerald-700 font-semibold">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                  Live IoT Sensor Grid Active
                </span>
                <span>•</span>
                <span className="text-slate-700 font-semibold">Instant Real GPS & AI Verification</span>
              </div>
            </motion.div>

            {/* Right 3D Interactive Model Showcase */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="lg:col-span-6 relative"
            >
              <div className="rounded-3xl p-2 bg-white/80 backdrop-blur-md border border-slate-200/80 shadow-soft-lg">
                <Hero3DScene fillLevel={demoBin.fillLevel} />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* LIVE ENVIRONMENT COUNTERS */}
      <section className="py-12 bg-white/90 backdrop-blur-xl border-y border-slate-200/80 shadow-soft-xs relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 sm:gap-6 text-center">
            {counters.map((c, i) => (
              <motion.div
                key={i}
                whileHover={{ scale: 1.03, y: -2 }}
                className="p-5 rounded-3xl bg-slate-50/70 border border-slate-200/80 hover:border-emerald-300 hover:bg-white transition-all shadow-soft-xs"
              >
                <div className="text-2xl mb-1">{c.icon}</div>
                <div className="text-2xl sm:text-3xl font-black text-charcoal font-mono tracking-tight">
                  {c.value}
                </div>
                <div className="text-[11px] font-bold text-muted mt-1 uppercase tracking-wider">
                  {c.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section id="how-it-works" className="py-20 lg:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-2">
          <span className="text-xs font-black uppercase tracking-widest text-forest bg-emerald-100 px-3.5 py-1 rounded-full border border-emerald-200">
            Loop Architecture
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-charcoal tracking-tight">
            HOW GREENPOINTS WORKS
          </h2>
          <p className="text-sm text-muted font-medium max-w-xl mx-auto">
            A frictionless closed-loop experience bridging urban IoT hardware with instant gamified incentives.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-6">
          {steps.map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={i}
                whileHover={{ y: -8, scale: 1.02 }}
                className="bg-white rounded-4xl p-6 border border-emerald-900/10 shadow-eco hover:shadow-2xl transition-all group relative overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-3xl font-black text-slate-300 group-hover:text-forest transition-colors font-mono">
                      {s.num}
                    </span>
                    <div className={`w-10 h-10 rounded-2xl bg-gradient-to-tr ${s.color} text-white flex items-center justify-center shadow-md`}>
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                  <h3 className="text-lg font-black text-charcoal mb-2">{s.title}</h3>
                  <p className="text-xs text-muted leading-relaxed font-medium">{s.desc}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-bold text-forest">
                  <span>Step {s.num} of 04</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* 3D DIGITAL TWIN LAB TEASER */}
      <section className="py-16 bg-gradient-to-br from-white via-slate-50 to-emerald-50/50 text-charcoal border border-slate-200/80 rounded-4xl max-w-7xl mx-4 sm:mx-auto px-6 lg:px-12 my-12 shadow-soft-lg relative overflow-hidden">
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold uppercase tracking-wider">
              <Box className="w-3.5 h-3.5" />
              <span>Interactive 3D Digital Twin Studio</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-black text-charcoal tracking-tight">
              Inspect Hardware in Full 3D & X-Ray Mode
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl leading-relaxed font-normal">
              Experience our WebGL digital twin studio. Open and close the automated lid, inspect internal waste compaction in transparent X-Ray mode, view exploded resin tags on PET bottles, and track autonomous municipal EV trucks.
            </p>
          </div>

          <div className="lg:col-span-4 flex justify-start lg:justify-end">
            <Link
              to="/3d"
              onClick={() => soundEffects.playCoin()}
              className="px-6 py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm rounded-2xl shadow-soft hover:scale-[1.02] transition-all flex items-center gap-2 cursor-pointer"
            >
              <Box className="w-5 h-5" />
              <span>Open 3D Studio</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* MINIMAL CLEAN FOOTER */}
      <footer className="border-t border-slate-200/80 bg-white/80 py-12 px-4 sm:px-6 lg:px-8 mt-16">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-500 flex items-center justify-center text-white shadow-soft">
              <Leaf className="w-4 h-4" />
            </div>
            <div>
              <div className="font-extrabold text-charcoal text-sm leading-tight">GREENPOINTS</div>
              <div className="text-[10px] text-muted font-medium">Smart Waste • Green Rewards • Better Tomorrow</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-600 font-medium">
            <Link to="/dashboard" className="hover:text-emerald-600 transition-colors">Dashboard</Link>
            <Link to="/smart-bins" className="hover:text-emerald-600 transition-colors">Smart Bins</Link>
            <Link to="/3d" className="hover:text-emerald-600 transition-colors">3D Studio</Link>
            <Link to="/leaderboard" className="hover:text-emerald-600 transition-colors">Leaderboard</Link>
            <Link to="/rewards" className="hover:text-emerald-600 transition-colors">Rewards</Link>
            <Link to="/pitch" className="hover:text-emerald-600 transition-colors">Pitch Hub</Link>
          </div>

          <div className="text-xs text-slate-400">
            © 2026 GreenPoints Inc. All rights reserved.
          </div>
        </div>
      </footer>

      {/* MODALS */}
      <QRScannerModal
        isOpen={isQRModalOpen}
        onClose={() => setIsQRModalOpen(false)}
        onBinScanned={(code) => {
          setScannedBin(code);
          setIsAIVerifierOpen(true);
        }}
      />

      <AIVerifierModal
        isOpen={isAIVerifierOpen}
        onClose={() => setIsAIVerifierOpen(false)}
        binCode={scannedBin}
      />
    </div>
  );
};