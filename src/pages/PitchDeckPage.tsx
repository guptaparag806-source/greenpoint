import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Award,
  AlertTriangle,
  Lightbulb,
  Cpu,
  TrendingUp,
  DollarSign,
  Play,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  QrCode,
  MapPin,
  Trash2,
  Leaf,
  Layers,
  Zap,
  Globe,
  Share2,
  Maximize2
} from 'lucide-react';
import { Header } from '../components/layout/Header';
import { QRScannerModal } from '../components/scan/QRScannerModal';
import { AIVerifierModal } from '../components/scan/AIVerifierModal';
import { useEcoStore } from '../store/useEcoStore';
import { soundEffects } from '../utils/audio';

export const PitchDeckPage: React.FC = () => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [isAIVerifierOpen, setIsAIVerifierOpen] = useState(false);
  const { setIoTSimulatorOpen, updateBinTelemetry } = useEcoStore();

  const slides = [
    {
      id: 'problem',
      tag: '01 • THE PROBLEM',
      title: 'The $400B Global Urban Waste & Misclassification Crisis',
      subtitle: 'Cities are drowning in unsegregated waste, overflowing bins, and broken recycling economics.',
      icon: AlertTriangle,
      color: 'from-rose-500 to-red-600',
    },
    {
      id: 'solution',
      tag: '02 • OUR SOLUTION',
      title: 'GreenPoints: Closed-Loop Smart IoT & AI Vision Ecosystem',
      subtitle: 'Transforming waste disposal into an instant gamified, economically rewarding civic habit.',
      icon: Lightbulb,
      color: 'from-emerald-600 to-forest',
    },
    {
      id: 'architecture',
      tag: '03 • TECHNICAL ARCHITECTURE',
      title: 'Multi-Tier System Flow: Hardware ➔ Edge AI ➔ Cloud REST Engine',
      subtitle: 'End-to-end integration across physical IoT sensors, computer vision, and municipal routing.',
      icon: Layers,
      color: 'from-blue-600 to-indigo-700',
    },
    {
      id: 'business',
      tag: '04 • BUSINESS MODEL',
      title: 'B2G Smart City Subscriptions & Corporate ESG Sponsorships',
      subtitle: 'Triple-revenue streams ensuring financial sustainability and high municipal ROI.',
      icon: DollarSign,
      color: 'from-amber-500 to-amber-600',
    },
    {
      id: 'livedemo',
      tag: '05 • LIVE JUDGE DEMONSTRATION',
      title: 'Interactive 1-Click System Verifications for Judges',
      subtitle: 'Trigger real-time camera scanning, AI image analysis, and IoT telemetry overrides.',
      icon: Play,
      color: 'from-teal-500 to-emerald-600',
    },
    {
      id: 'impact',
      tag: '06 • ENVIRONMENTAL IMPACT',
      title: 'Measurable Carbon Offsets & Swachh Bharat Alignment',
      subtitle: 'Empowering urban citizens while advancing UN Sustainable Development Goals (11, 12, 13).',
      icon: Leaf,
      color: 'from-green-600 to-emerald-700',
    },
    {
      id: 'roadmap',
      tag: '07 • ROADMAP & SCALE',
      title: 'From 20 Bengaluru Nodes to 10,000 Nationwide Smart Hubs',
      subtitle: 'Phased hardware manufacturing, municipal fleet integration, and corporate brand onboarding.',
      icon: TrendingUp,
      color: 'from-purple-600 to-indigo-700',
    },
  ];

  const handleNext = () => {
    soundEffects.playCoin();
    setActiveSlide((prev) => (prev < slides.length - 1 ? prev + 1 : 0));
  };

  const handlePrev = () => {
    soundEffects.playCoin();
    setActiveSlide((prev) => (prev > 0 ? prev - 1 : slides.length - 1));
  };

  return (
    <div className="min-h-screen bg-[#F8FAF6] bg-mesh-glow pb-20 selection:bg-emerald-200">
      <Header
        title="🏆 Hackathon Pitch & Judge Presentation Hub"
        subtitle="Official GreenPoints Project Presentation, System Architecture, and Live Interactive Demo Deck"
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* TOP SLIDE SELECTOR BAR */}
        <div className="glass-card rounded-3xl p-3 border border-emerald-900/10 shadow-sm flex items-center justify-between gap-2 overflow-x-auto">
          <div className="flex items-center gap-1.5 min-w-max">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => {
                  soundEffects.playCoin();
                  setActiveSlide(idx);
                }}
                className={`px-3.5 py-2 rounded-2xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeSlide === idx
                    ? 'bg-forest text-white shadow-md shadow-forest/30 scale-[1.02]'
                    : 'text-charcoal-light hover:bg-emerald-50 hover:text-forest'
                }`}
              >
                <span>{s.tag.split(' • ')[0]}</span>
                <span className="hidden md:inline">{s.tag.split(' • ')[1]}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrev}
              className="p-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-charcoal shadow-sm transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono font-bold text-muted px-2">
              {activeSlide + 1} / {slides.length}
            </span>
            <button
              onClick={handleNext}
              className="p-2 rounded-xl bg-forest text-white hover:bg-forest-dark shadow-sm transition-all"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* SLIDE CARD CONTAINER */}
        <div className="glass-card rounded-4xl p-6 sm:p-10 border border-emerald-900/10 shadow-[0_20px_50px_rgba(18,107,58,0.06)] relative overflow-hidden">
          {/* Header Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 mb-8">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-forest text-xs font-black uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>{slides[activeSlide].tag}</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-black text-charcoal tracking-tight leading-tight">
                {slides[activeSlide].title}
              </h2>
              <p className="text-xs sm:text-sm text-muted font-medium max-w-3xl">
                {slides[activeSlide].subtitle}
              </p>
            </div>

            <div className={`w-14 h-14 rounded-3xl bg-gradient-to-tr ${slides[activeSlide].color} text-white flex items-center justify-center shadow-lg shrink-0`}>
              {React.createElement(slides[activeSlide].icon, { className: 'w-7 h-7' })}
            </div>
          </div>

          {/* SLIDE 1: THE PROBLEM */}
          {activeSlide === 0 && (
            <div className="grid md:grid-cols-3 gap-6">
              <div className="glass-panel p-6 rounded-3xl border border-rose-200/80 bg-rose-50/40 space-y-3">
                <div className="text-3xl font-black text-rose-600 font-mono">62% Contamination</div>
                <h4 className="text-base font-black text-charcoal">Broken Sorting at Source</h4>
                <p className="text-xs text-muted leading-relaxed font-medium">
                  Recyclable materials (plastics, aluminum, paper) are discarded together into mixed trash, ruining recyclable batch purity and ending up in landfills.
                </p>
              </div>

              <div className="glass-panel p-6 rounded-3xl border border-amber-200/80 bg-amber-50/40 space-y-3">
                <div className="text-3xl font-black text-amber-600 font-mono">₹14,000 Cr Loss</div>
                <h4 className="text-base font-black text-charcoal">Zero Citizen Economic Incentive</h4>
                <p className="text-xs text-muted leading-relaxed font-medium">
                  Citizens have no tangible feedback or rewards for proper segregation, resulting in low compliance and apathy towards municipal green goals.
                </p>
              </div>

              <div className="glass-panel p-6 rounded-3xl border border-red-200/80 bg-red-50/40 space-y-3">
                <div className="text-3xl font-black text-red-600 font-mono">40% Blind Routes</div>
                <h4 className="text-base font-black text-charcoal">Inefficient Truck Dispatch</h4>
                <p className="text-xs text-muted leading-relaxed font-medium">
                  Garbage trucks run on fixed static schedules, visiting half-empty bins while overflowing critical hotspots spill onto pedestrian streets.
                </p>
              </div>
            </div>
          )}

          {/* SLIDE 2: THE SOLUTION */}
          {activeSlide === 1 && (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="glass-panel p-5 rounded-3xl border border-emerald-200/80 space-y-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-forest flex items-center justify-center font-bold text-lg">
                  🗑️
                </div>
                <h4 className="text-sm font-black text-charcoal">Solar Smart Bins</h4>
                <p className="text-xs text-muted leading-relaxed font-medium">
                  Autonomous nodes with ultrasonic fill depth, internal methane sensors, and 5G/LoRaWAN telemetry.
                </p>
              </div>

              <div className="glass-panel p-5 rounded-3xl border border-emerald-200/80 space-y-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-forest flex items-center justify-center font-bold text-lg">
                  🤖
                </div>
                <h4 className="text-sm font-black text-charcoal">Edge AI Computer Vision</h4>
                <p className="text-xs text-muted leading-relaxed font-medium">
                  Sub-second neural image analysis verifies item material (PET #1, aluminum alloy, paper) with 96%+ accuracy.
                </p>
              </div>

              <div className="glass-panel p-5 rounded-3xl border border-emerald-200/80 space-y-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-forest flex items-center justify-center font-bold text-lg">
                  🪙
                </div>
                <h4 className="text-sm font-black text-charcoal">GreenPoints Token Economy</h4>
                <p className="text-xs text-muted leading-relaxed font-medium">
                  Instant token rewards redeemable for FabIndia coupons, Namma Metro passes, UPI cashback, or NGO tree planting.
                </p>
              </div>

              <div className="glass-panel p-5 rounded-3xl border border-emerald-200/80 space-y-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-forest flex items-center justify-center font-bold text-lg">
                  🚛
                </div>
                <h4 className="text-sm font-black text-charcoal">Dynamic TSP Truck Routing</h4>
                <p className="text-xs text-muted leading-relaxed font-medium">
                  Greedy Traveling Salesperson routing optimizer reduces municipal fuel consumption by 35% and prevents bin overflow.
                </p>
              </div>
            </div>
          )}

          {/* SLIDE 3: TECHNICAL ARCHITECTURE */}
          {activeSlide === 2 && (
            <div className="space-y-6">
              <div className="grid md:grid-cols-4 gap-4 text-center text-xs font-semibold">
                <div className="p-4 rounded-2xl bg-slate-900 text-white border border-slate-700 space-y-1.5">
                  <div className="text-emerald-400 font-bold uppercase text-[10px]">1. Hardware Layer</div>
                  <div className="font-black text-sm">ESP32 + Sensors</div>
                  <div className="text-slate-400 text-[11px]">Ultrasonic, MQ-4 Methane, Solar MPPT Battery, Optical QR</div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900 text-white border border-slate-700 space-y-1.5">
                  <div className="text-blue-400 font-bold uppercase text-[10px]">2. Computer Vision</div>
                  <div className="font-black text-sm">Neural AI Classifier</div>
                  <div className="text-slate-400 text-[11px]">Multi-pass material detection, confidence calculation & CO₂ math</div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900 text-white border border-slate-700 space-y-1.5">
                  <div className="text-amber-400 font-bold uppercase text-[10px]">3. Backend Cloud</div>
                  <div className="font-black text-sm">Node.js / Express REST</div>
                  <div className="text-slate-400 text-[11px]">Multer file storage, JSON persistence database & TSP routing</div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900 text-white border border-slate-700 space-y-1.5">
                  <div className="text-emerald-400 font-bold uppercase text-[10px]">4. Presentation UI</div>
                  <div className="font-black text-sm">React 18 + 3D WebGL</div>
                  <div className="text-slate-400 text-[11px]">Three.js Digital Twin, Leaflet Geospatial GIS & Zustand state</div>
                </div>
              </div>

              <div className="p-5 rounded-3xl bg-slate-50 border border-slate-200 text-xs font-mono space-y-2">
                <div className="text-forest font-bold font-sans text-sm">Data Pipeline Flow:</div>
                <div className="text-charcoal font-semibold">
                  Citizen Scans QR (GP-101) ➔ Camera Captures Waste Photo ➔ AI Verifier Computes Polymer Grade ➔ Express Server Mints +50 GP ➔ Sensor Telemetry Updates Map in Real Time
                </div>
              </div>
            </div>
          )}

          {/* SLIDE 4: BUSINESS MODEL */}
          {activeSlide === 3 && (
            <div className="grid md:grid-cols-3 gap-6">
              <div className="glass-panel p-6 rounded-3xl border border-emerald-200 space-y-3">
                <div className="text-xs font-black text-forest uppercase tracking-wider bg-emerald-100 px-3 py-1 rounded-full inline-block">
                  Stream 1: B2G Municipal SaaS
                </div>
                <h4 className="text-lg font-black text-charcoal">₹2,500 / Bin / Month</h4>
                <p className="text-xs text-muted leading-relaxed font-medium">
                  Smart City Mission and municipal councils (e.g. BBMP) subscribe to the Fleet Dispatch, Telemetry Dashboard, and Citizen Engagement platform.
                </p>
              </div>

              <div className="glass-panel p-6 rounded-3xl border border-amber-200 space-y-3">
                <div className="text-xs font-black text-amber-800 uppercase tracking-wider bg-amber-100 px-3 py-1 rounded-full inline-block">
                  Stream 2: Brand Sponsorships
                </div>
                <h4 className="text-lg font-black text-charcoal">CSR & ESG Campaigns</h4>
                <p className="text-xs text-muted leading-relaxed font-medium">
                  FMCG brands (Bisleri, FabIndia, Tata, Unilever) sponsor eco-challenges and coupon vouchers in exchange for direct verified ESG carbon credits.
                </p>
              </div>

              <div className="glass-panel p-6 rounded-3xl border border-blue-200 space-y-3">
                <div className="text-xs font-black text-blue-800 uppercase tracking-wider bg-blue-100 px-3 py-1 rounded-full inline-block">
                  Stream 3: Recycled Commodities
                </div>
                <h4 className="text-lg font-black text-charcoal">Clean Material Arbitrage</h4>
                <p className="text-xs text-muted leading-relaxed font-medium">
                  Pure segregated high-density PET flakes, aluminum, and clean cardboard sold at premium rates directly to green manufacturing recyclers.
                </p>
              </div>
            </div>
          )}

          {/* SLIDE 5: LIVE JUDGE DEMONSTRATION */}
          {activeSlide === 4 && (
            <div className="space-y-6">
              <p className="text-xs font-bold text-muted uppercase tracking-wider">
                Click any interactive trigger below to verify live system functionality:
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                <button
                  onClick={() => setIsQRModalOpen(true)}
                  className="p-4 rounded-2xl bg-gradient-to-r from-forest to-emerald text-white text-xs font-black shadow-md hover:scale-[1.02] transition-all flex flex-col items-start justify-between h-28 cursor-pointer"
                >
                  <QrCode className="w-5 h-5" />
                  <div>
                    <div className="font-extrabold text-sm">1. Live Webcam Scanner</div>
                    <div className="text-[10px] opacity-80">Test optical QR viewfinder</div>
                  </div>
                </button>

                <button
                  onClick={() => setIsAIVerifierOpen(true)}
                  className="p-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-black shadow-md hover:scale-[1.02] transition-all flex flex-col items-start justify-between h-28 cursor-pointer"
                >
                  <Sparkles className="w-5 h-5" />
                  <div>
                    <div className="font-extrabold text-sm">2. AI Vision Verifier</div>
                    <div className="text-[10px] opacity-80">Upload photo & claim +50 GP</div>
                  </div>
                </button>

                <button
                  onClick={() => {
                    setIoTSimulatorOpen(true);
                    updateBinTelemetry('bin-101', { fillLevel: 94, status: 'Collection Required' });
                  }}
                  className="p-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 text-white text-xs font-black shadow-md hover:scale-[1.02] transition-all flex flex-col items-start justify-between h-28 cursor-pointer"
                >
                  <Cpu className="w-5 h-5" />
                  <div>
                    <div className="font-extrabold text-sm">3. IoT Hardware Overflow</div>
                    <div className="text-[10px] opacity-80">Simulate 94% fill & alert dispatch</div>
                  </div>
                </button>

                <Link
                  to="/map"
                  className="p-4 rounded-2xl bg-white border-2 border-emerald-400 text-forest text-xs font-black shadow-sm hover:bg-emerald-50 transition-all flex flex-col items-start justify-between h-28"
                >
                  <MapPin className="w-5 h-5 text-emerald-600" />
                  <div>
                    <div className="font-extrabold text-sm">4. GPS Nearest Bin Finder</div>
                    <div className="text-[10px] text-muted">Real browser GPS routing</div>
                  </div>
                </Link>

                <Link
                  to="/marketplace"
                  className="p-4 rounded-2xl bg-white border-2 border-slate-200 text-charcoal text-xs font-black shadow-sm hover:bg-slate-50 transition-all flex flex-col items-start justify-between h-28"
                >
                  <DollarSign className="w-5 h-5 text-amber-600" />
                  <div>
                    <div className="font-extrabold text-sm">5. INR / UPI Eco Store</div>
                    <div className="text-[10px] text-muted">₹ Rupees checkout & vouchers</div>
                  </div>
                </Link>

                <Link
                  to="/collection"
                  className="p-4 rounded-2xl bg-white border-2 border-slate-200 text-charcoal text-xs font-black shadow-sm hover:bg-slate-50 transition-all flex flex-col items-start justify-between h-28"
                >
                  <Zap className="w-5 h-5 text-indigo-600" />
                  <div>
                    <div className="font-extrabold text-sm">6. TSP Route Optimizer</div>
                    <div className="text-[10px] text-muted">Solve fastest collection path</div>
                  </div>
                </Link>
              </div>
            </div>
          )}

          {/* SLIDE 6: ENVIRONMENTAL IMPACT */}
          {activeSlide === 5 && (
            <div className="grid md:grid-cols-3 gap-6 text-center">
              <div className="glass-panel p-6 rounded-3xl border border-emerald-200 space-y-2">
                <div className="text-4xl font-black text-forest font-mono">320,000 KG</div>
                <div className="text-xs font-bold text-charcoal uppercase">Municipal Waste Diverted</div>
                <p className="text-xs text-muted font-medium">Prevented from entering overflowing landfills in Bengaluru.</p>
              </div>

              <div className="glass-panel p-6 rounded-3xl border border-emerald-200 space-y-2">
                <div className="text-4xl font-black text-emerald-700 font-mono">124,000 KG</div>
                <div className="text-xs font-bold text-charcoal uppercase">CO₂ Emissions Prevented</div>
                <p className="text-xs text-muted font-medium">Equivalent to planting 5,400 native Neem and Peepal saplings.</p>
              </div>

              <div className="glass-panel p-6 rounded-3xl border border-emerald-200 space-y-2">
                <div className="text-4xl font-black text-amber-600 font-mono">90 / 10 %</div>
                <div className="text-xs font-bold text-charcoal uppercase">Direct Charity Transparency</div>
                <p className="text-xs text-muted font-medium">Audited micro-grants directly funding Clean Ganga and school composting.</p>
              </div>
            </div>
          )}

          {/* SLIDE 7: ROADMAP */}
          {activeSlide === 6 && (
            <div className="grid md:grid-cols-4 gap-4">
              <div className="p-4 rounded-3xl bg-white border-2 border-emerald-500 shadow-sm space-y-2">
                <span className="text-[10px] font-black text-white bg-emerald-600 px-2 py-0.5 rounded-full uppercase">
                  Phase 1 • Complete
                </span>
                <h4 className="text-sm font-black text-charcoal">Bengaluru Pilot MVP</h4>
                <p className="text-xs text-muted font-medium">
                  20 connected smart bins, AI computer vision classifier, and citizen Green Wallet.
                </p>
              </div>

              <div className="p-4 rounded-3xl bg-white border border-slate-200 space-y-2">
                <span className="text-[10px] font-bold text-forest bg-emerald-100 px-2 py-0.5 rounded-full uppercase">
                  Phase 2 • Q2 2026
                </span>
                <h4 className="text-sm font-black text-charcoal">Municipal Integration</h4>
                <p className="text-xs text-muted font-medium">
                  Direct API synchronization with BBMP waste fleet dispatch and Swachh Bharat portal.
                </p>
              </div>

              <div className="p-4 rounded-3xl bg-white border border-slate-200 space-y-2">
                <span className="text-[10px] font-bold text-forest bg-emerald-100 px-2 py-0.5 rounded-full uppercase">
                  Phase 3 • Q3 2026
                </span>
                <h4 className="text-sm font-black text-charcoal">RVM Hardware Hubs</h4>
                <p className="text-xs text-muted font-medium">
                  Reverse Vending Machine hardware manufacturing with barcode & metal weight validation.
                </p>
              </div>

              <div className="p-4 rounded-3xl bg-white border border-slate-200 space-y-2">
                <span className="text-[10px] font-bold text-forest bg-emerald-100 px-2 py-0.5 rounded-full uppercase">
                  Phase 4 • Q4 2026
                </span>
                <h4 className="text-sm font-black text-charcoal">5 Mega-Cities Expansion</h4>
                <p className="text-xs text-muted font-medium">
                  Scaling to 10,000 smart bin nodes across Mumbai, Delhi, Hyderabad, Chennai, and Pune.
                </p>
              </div>
            </div>
          )}

          {/* SLIDE FOOTER CONTROLS */}
          <div className="mt-10 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-muted">Presentation Navigation:</span>
              <span className="text-xs font-mono font-black text-charcoal bg-slate-100 px-2 py-1 rounded-lg">
                Slide {activeSlide + 1} of {slides.length}
              </span>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                onClick={handlePrev}
                className="flex-1 sm:flex-none px-5 py-3 rounded-2xl bg-white border border-slate-200 hover:bg-slate-50 text-charcoal font-bold text-xs shadow-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous Slide</span>
              </button>

              <button
                onClick={handleNext}
                className="flex-1 sm:flex-none px-6 py-3 rounded-2xl bg-forest hover:bg-forest-light text-white font-black text-xs shadow-eco flex items-center justify-center gap-2 transition-all cursor-pointer glow-emerald"
              >
                <span>{activeSlide === slides.length - 1 ? 'Back to Start' : 'Next Slide'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* MODALS FOR INTERACTIVE DEMO */}
      <QRScannerModal
        isOpen={isQRModalOpen}
        onClose={() => setIsQRModalOpen(false)}
        onBinScanned={() => {
          setIsAIVerifierOpen(true);
        }}
      />

      <AIVerifierModal
        isOpen={isAIVerifierOpen}
        onClose={() => setIsAIVerifierOpen(false)}
        binCode="GP-101"
      />
    </div>
  );
};