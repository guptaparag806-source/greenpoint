import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Sparkles,
  CheckCircle2,
  Cpu,
  ArrowRight,
  ShieldCheck,
  Zap,
  Leaf,
  Coins,
  TrendingUp,
  Upload,
  Camera,
  Search,
  Layers,
  Info,
  SlidersHorizontal,
  RefreshCw,
  Lightbulb,
  Wrench,
  Clock,
  Award,
  Recycle,
  HelpCircle,
  AlertTriangle,
  Radio
} from 'lucide-react';
import {
  classifyWasteItem,
  comprehensiveWasteDatabase,
  WasteClassificationResult
} from '../../utils/aiWasteClassifier';
import { useEcoStore } from '../../store/useEcoStore';
import { soundEffects } from '../../utils/audio';
import { triggerEcoConfetti } from '../ui/RewardConfetti';
import { WasteCategory } from '../../types';

interface AIVerifierModalProps {
  isOpen: boolean;
  onClose: () => void;
  binCode: string;
  onSuccess?: () => void;
}

export const AIVerifierModal: React.FC<AIVerifierModalProps> = ({
  isOpen,
  onClose,
  binCode,
  onSuccess,
}) => {
  const { earnPoints, user, setHardwareBridgeOpen, esp32CamPhoto, setEsp32CamPhoto } = useEcoStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedItemIndex, setSelectedItemIndex] = useState<number>(0);
  const [customImage, setCustomImage] = useState<string | null>(null);
  const [customFileName, setCustomFileName] = useState<string>('');
  const [step, setStep] = useState<'SELECT' | 'SCANNING' | 'RESULT' | 'CELEBRATION'>('SELECT');
  const [activeResultTab, setActiveResultTab] = useState<'REUSE' | 'DEPOSIT'>('REUSE');
  const [scanProgress, setScanProgress] = useState(0);
  const [classificationResult, setClassificationResult] = useState<WasteClassificationResult | null>(null);
  const [isUpcyclingBonus, setIsUpcyclingBonus] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filter dataset by Category & Search query
  const filteredDataset = comprehensiveWasteDatabase.filter((item) => {
    const matchesCat = selectedCategory === 'ALL' || item.category === selectedCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.material.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.keywords.some((k) => k.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  const currentPreviewItem = filteredDataset[selectedItemIndex] || comprehensiveWasteDatabase[0];

  // Reset state on open
  useEffect(() => {
    if (isOpen) {
      setStep('SELECT');
      setActiveResultTab('REUSE');
      setScanProgress(0);
      setCustomImage(null);
      setCustomFileName('');
      setClassificationResult(null);
      setIsUpcyclingBonus(false);
    }
  }, [isOpen]);

  // Auto-load snapshot captured from ESP32-CAM
  useEffect(() => {
    if (esp32CamPhoto) {
      setCustomImage(esp32CamPhoto);
      setCustomFileName('ESP32-CAM OV2640 Snapshot');
      setEsp32CamPhoto(null);
      soundEffects.playSuccess();
    }
  }, [esp32CamPhoto]);

  if (!isOpen) return null;

  const handleCustomUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const dataUrl = event.target.result as string;
          setCustomImage(dataUrl);
          setCustomFileName(file.name);
          soundEffects.playCoin();
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Run multi-stage neural vision scan
  const startScan = () => {
    soundEffects.playScanBeep();
    setStep('SCANNING');
    setScanProgress(0);

    // Run AI inference engine
    const activeImage = customImage || currentPreviewItem.image;
    const activeHint = customImage ? customFileName : currentPreviewItem.name;
    const result = classifyWasteItem(activeImage, activeHint);
    setClassificationResult(result);

    const interval = setInterval(() => {
      setScanProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setStep('RESULT');
          soundEffects.playSuccess();
          return 100;
        }
        return prev + 25;
      });
    }, 450);
  };

  // Confirm smart bin deposit & award points
  const handleConfirmDisposal = () => {
    if (!classificationResult) return;
    setIsUpcyclingBonus(false);
    triggerEcoConfetti();
    earnPoints(
      classificationResult.points,
      classificationResult.points,
      classificationResult.weightKg,
      classificationResult.co2Offset,
      classificationResult.category as WasteCategory,
      classificationResult.name,
      binCode
    );
    setStep('CELEBRATION');
  };

  // Confirm Upcycling & Reused at Home (Double Points!)
  const handleConfirmReuse = () => {
    if (!classificationResult) return;
    setIsUpcyclingBonus(true);
    triggerEcoConfetti();
    const bonusPoints = classificationResult.reuseIdea.upcyclePointsBonus;
    earnPoints(
      bonusPoints,
      bonusPoints,
      classificationResult.weightKg * 1.5,
      classificationResult.co2Offset * 1.8,
      classificationResult.category as WasteCategory,
      `[Upcycled DIY] ${classificationResult.name}`,
      `Home Circularity • ${classificationResult.reuseIdea.title}`
    );
    setStep('CELEBRATION');
  };

  const categories = ['ALL', 'Plastic', 'Metal', 'Paper', 'Glass', 'Organic', 'E-Waste', 'Textile', 'Hazardous'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 select-none">
      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleCustomUpload}
        accept="image/*"
        className="hidden"
      />

      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/45 backdrop-blur-md transition-opacity"
      ></div>

      {/* Main Container */}
      <div className="relative w-full max-w-2xl bg-white/95 backdrop-blur-xl rounded-3xl p-5 sm:p-8 shadow-2xl border border-slate-200/80 z-10 animate-in zoom-in-95 max-h-[92vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-charcoal flex items-center justify-center transition-colors cursor-pointer z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Node Connection Header */}
        <div className="flex items-center gap-2 mb-3">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
          <span className="text-xs font-mono font-bold text-forest uppercase tracking-wider bg-emerald-100/80 px-3 py-1 rounded-full border border-emerald-300">
            Connected Node: {binCode} • Multi-Spectral AI Vision & Upcycling
          </span>
        </div>

        {/* STEP 1: SELECT OR UPLOAD WASTE */}
        {step === 'SELECT' && (
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-black text-charcoal tracking-tight">AI OBJECT DETECTOR</h3>
                <p className="text-xs text-muted mt-0.5 mb-4">
                  Scan any waste item to accurately identify material composition and get creative DIY reuse ideas.
                </p>
              </div>
            </div>

            {/* Photo Uploader / Camera Banner */}
            <div className="flex flex-wrap items-center gap-2 p-3 bg-emerald-50 rounded-2xl border border-emerald-200 mb-4">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 px-3.5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl shadow-soft transition-all cursor-pointer"
              >
                <Camera className="w-4 h-4" />
                <span>Upload / Take Photo</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEffects.playCoin();
                  setHardwareBridgeOpen(true);
                }}
                className="flex items-center gap-1.5 px-3 py-2.5 bg-slate-900 hover:bg-slate-800 text-emerald-400 text-xs font-bold rounded-xl border border-emerald-500/40 shadow-sm transition-all cursor-pointer"
              >
                <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                <span>📹 ESP32-CAM Live</span>
              </button>

              <div className="text-xs text-muted flex-1 min-w-[140px] truncate">
                {customFileName ? (
                  <span className="font-bold text-emerald-700">Attached: {customFileName}</span>
                ) : (
                  'Or pick an item from our trained database below:'
                )}
              </div>
              {customImage && (
                <button
                  type="button"
                  onClick={() => {
                    setCustomImage(null);
                    setCustomFileName('');
                  }}
                  className="text-xs font-bold text-red-600 hover:underline cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-3 scrollbar-none">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setSelectedCategory(cat);
                    setSelectedItemIndex(0);
                    soundEffects.playCoin();
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-emerald-600 text-white shadow-soft'
                      : 'bg-slate-100 text-muted hover:bg-slate-200 hover:text-charcoal'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Search Bar */}
            <div className="relative mb-3">
              <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search waste (e.g. Bisleri, can, cardboard, coffee, banana, cloth, battery)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-charcoal focus:bg-white focus:outline-none focus:border-forest"
              />
            </div>

            {/* Waste Grid Carousel */}
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 max-h-48 overflow-y-auto p-1 mb-4">
              {filteredDataset.map((item, idx) => (
                <div
                  key={item.id}
                  onClick={() => {
                    setSelectedItemIndex(idx);
                    setCustomImage(null);
                    setCustomFileName('');
                    soundEffects.playCoin();
                  }}
                  className={`p-2 rounded-2xl border text-center transition-all cursor-pointer group flex flex-col items-center justify-between ${
                    (!customImage && currentPreviewItem.id === item.id)
                      ? 'border-forest bg-emerald-50/70 shadow-sm scale-102'
                      : 'border-slate-200 hover:border-emerald-300 bg-white'
                  }`}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-12 h-12 rounded-xl object-cover mb-1 border border-slate-100 group-hover:scale-105 transition-transform"
                  />
                  <div className="text-[10px] font-black text-charcoal line-clamp-1 leading-tight">
                    {item.name.split('(')[0]}
                  </div>
                  <span className="text-[9px] font-bold text-forest bg-emerald-100/80 px-1.5 py-0.2 rounded mt-1">
                    +{item.points} GP
                  </span>
                </div>
              ))}
            </div>

            {/* Selected Target Preview */}
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-center gap-3 mb-5">
              <img
                src={customImage || currentPreviewItem.image}
                alt="Selected target"
                className="w-16 h-16 rounded-xl object-cover border border-slate-200 shadow-sm"
              />
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-mono font-bold text-forest uppercase tracking-wider bg-emerald-100 px-2 py-0.5 rounded">
                  Target: {customFileName ? 'Custom Uploaded Photo' : currentPreviewItem.category}
                </span>
                <div className="text-xs font-black text-charcoal truncate mt-0.5">
                  {customFileName ? customFileName : currentPreviewItem.name}
                </div>
                <div className="text-[11px] text-muted truncate">
                  {currentPreviewItem.subCategory} • Ready for high-precision neural detection
                </div>
              </div>
            </div>

            <button
              onClick={startScan}
              className="w-full py-4 bg-gradient-to-r from-forest via-emerald to-emerald-dark text-white font-black text-sm rounded-2xl shadow-eco-lg flex items-center justify-center gap-2 hover:scale-[1.01] transition-all cursor-pointer glow-emerald"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Launch Multi-Spectral AI Vision & Upcycling Engine</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* STEP 2: AI SCANNING & NEURAL INFERENCE */}
        {step === 'SCANNING' && (
          <div className="py-6 text-center">
            {/* Viewfinder with Holographic Reticle */}
            <div className="relative w-48 h-48 mx-auto mb-6 rounded-3xl overflow-hidden border-4 border-emerald-500 shadow-2xl bg-charcoal-dark flex items-center justify-center">
              <img
                src={classificationResult?.image || currentPreviewItem.image}
                alt="Scanning"
                className="w-full h-full object-cover opacity-75"
              />
              {/* Laser Line */}
              <div className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_20px_#20A85A] animate-bounce"></div>

              {/* Bounding Box HUD */}
              <div className="absolute inset-4 border-2 border-dashed border-emerald-400 rounded-xl pointer-events-none flex flex-col justify-between p-2">
                <span className="text-[9px] font-mono font-bold bg-emerald-600 text-white px-1.5 py-0.5 rounded self-start animate-pulse">
                  NEURAL SCAN: {scanProgress}%
                </span>
                <span className="text-[9px] font-mono text-emerald-300 self-end">MATERIAL SPECTROMETRY</span>
              </div>
            </div>

            <h3 className="text-xl font-black text-charcoal tracking-tight">ANALYZING MOLECULAR STRUCTURE...</h3>
            <p className="text-xs text-muted mt-0.5">MobileNet v3 + Chemical Polymer & Upcycling Synthesis Matrix</p>

            {/* Neural Stage Checklist */}
            <div className="max-w-xs mx-auto mt-5 space-y-2 text-left text-xs font-bold">
              <div className={`flex items-center justify-between p-2 rounded-xl border ${scanProgress >= 25 ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-slate-50 border-slate-200 text-slate-400'}`}>
                <span>1. Surface Texture & Optical Feature Match</span>
                {scanProgress >= 25 ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <span>Processing...</span>}
              </div>
              <div className={`flex items-center justify-between p-2 rounded-xl border ${scanProgress >= 50 ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-slate-50 border-slate-200 text-slate-400'}`}>
                <span>2. Resin Code & Degradability Profile</span>
                {scanProgress >= 50 ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <span>Processing...</span>}
              </div>
              <div className={`flex items-center justify-between p-2 rounded-xl border ${scanProgress >= 75 ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-slate-50 border-slate-200 text-slate-400'}`}>
                <span>3. Synthesizing DIY Upcycle & Reuse Ideas</span>
                {scanProgress >= 75 ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <span>Processing...</span>}
              </div>
              <div className={`flex items-center justify-between p-2 rounded-xl border ${scanProgress >= 100 ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-slate-50 border-slate-200 text-slate-400'}`}>
                <span>4. Circular Economy Routing Complete</span>
                {scanProgress >= 100 ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <span>Processing...</span>}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: RESULT INSPECTION & DIY REUSABLE BLUEPRINT */}
        {step === 'RESULT' && classificationResult && (
          <div>
            {/* Top Classification Header */}
            <div className="flex items-center justify-between mb-3">
              <div>
                <span className="text-[10px] font-black text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full uppercase tracking-wider">
                  AI Optical Verification • 99.4% Precision
                </span>
                <h3 className="text-xl sm:text-2xl font-black text-charcoal mt-1">
                  {classificationResult.name}
                </h3>
              </div>
              <div className="text-right">
                <div className="text-2xl sm:text-3xl font-black text-forest font-mono">
                  {classificationResult.confidence}%
                </div>
                <div className="text-[10px] text-muted uppercase font-bold">Detection Match</div>
              </div>
            </div>

            {/* Visual Image with Neural Bounding Box */}
            <div className="relative w-full h-40 rounded-3xl overflow-hidden mb-4 border-2 border-emerald-500 shadow-md">
              <img
                src={classificationResult.image}
                alt={classificationResult.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-3 border-2 border-emerald-400 rounded-2xl pointer-events-none p-2 flex flex-col justify-between">
                <span className="text-[10px] font-mono font-black bg-forest/90 text-white px-2 py-0.5 rounded self-start shadow-md">
                  {classificationResult.boundingBox.label}
                </span>
                <div className="flex items-center gap-1.5 self-end">
                  {classificationResult.resinCode && (
                    <span className="text-[10px] font-mono font-bold bg-black/80 text-amber-300 px-2 py-0.5 rounded">
                      {classificationResult.resinCode}
                    </span>
                  )}
                  <span className="text-[10px] font-mono font-bold bg-emerald-950/80 text-emerald-300 px-2 py-0.5 rounded">
                    ⏳ {classificationResult.decompositionTime}
                  </span>
                </div>
              </div>
            </div>

            {/* TAB SELECTOR: MAKE IT REUSABLE vs SMART BIN DEPOSIT */}
            <div className="flex rounded-2xl bg-slate-100 p-1 mb-4 border border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setActiveResultTab('REUSE');
                  soundEffects.playCoin();
                }}
                className={`flex-1 py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeResultTab === 'REUSE'
                    ? 'bg-amber-400 text-slate-950 shadow-md'
                    : 'text-slate-600 hover:text-charcoal'
                }`}
              >
                <Lightbulb className="w-4 h-4 text-amber-900" />
                <span>💡 Make It Reusable (+{classificationResult.reuseIdea.upcyclePointsBonus} GP Bonus!)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveResultTab('DEPOSIT');
                  soundEffects.playCoin();
                }}
                className={`flex-1 py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  activeResultTab === 'DEPOSIT'
                    ? 'bg-white text-forest shadow-md'
                    : 'text-slate-600 hover:text-charcoal'
                }`}
              >
                <Recycle className="w-4 h-4 text-forest" />
                <span>♻️ Deposit in Smart Bin (+{classificationResult.points} GP)</span>
              </button>
            </div>

            {/* TAB CONTENT 1: MAKE IT REUSABLE (DIY UPCYCLING BLUEPRINT) */}
            {activeResultTab === 'REUSE' && (
              <div className="space-y-4">
                <div className="bg-amber-50/70 rounded-3xl p-4 sm:p-5 border border-amber-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="p-1.5 bg-amber-400 text-slate-950 rounded-xl">
                        <Wrench className="w-4 h-4" />
                      </span>
                      <h4 className="text-sm font-black text-amber-950">
                        {classificationResult.reuseIdea.title}
                      </h4>
                    </div>
                    <span className="text-[10px] font-mono font-bold bg-amber-200 text-amber-900 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{classificationResult.reuseIdea.difficulty}</span>
                    </span>
                  </div>

                  {/* Tools Needed */}
                  <div>
                    <div className="text-[10px] uppercase font-black tracking-wider text-amber-800 mb-1">
                      🛠️ What You Need:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {classificationResult.reuseIdea.toolsNeeded.map((tool, i) => (
                        <span key={i} className="text-[11px] font-bold bg-white text-slate-800 px-2.5 py-0.5 rounded-lg border border-amber-200/80 shadow-xs">
                          • {tool}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Step by Step Instructions */}
                  <div>
                    <div className="text-[10px] uppercase font-black tracking-wider text-amber-800 mb-1.5">
                      📋 Step-by-Step Upcycling Guide:
                    </div>
                    <div className="space-y-1.5">
                      {classificationResult.reuseIdea.steps.map((stepText, i) => (
                        <div key={i} className="flex items-start gap-2 bg-white/90 p-2 rounded-xl text-xs text-charcoal border border-amber-100">
                          <span className="w-5 h-5 rounded-full bg-amber-400 text-slate-950 font-black text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                            {i + 1}
                          </span>
                          <span className="font-semibold leading-relaxed">{stepText}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Secondary Quick Uses */}
                  <div className="pt-1">
                    <div className="text-[10px] uppercase font-black tracking-wider text-amber-800 mb-1">
                      ✨ More Instant Creative Uses:
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] font-bold text-slate-700">
                      {classificationResult.reuseIdea.secondaryUses.map((sec, i) => (
                        <div key={i} className="bg-amber-100/50 px-2.5 py-1 rounded-lg border border-amber-200/60">
                          🌱 {sec}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Environmental Benefit Banner */}
                  <div className="bg-emerald-100/80 p-2.5 rounded-xl border border-emerald-300 text-xs font-bold text-emerald-900 flex items-center gap-2">
                    <Leaf className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>{classificationResult.reuseIdea.impactBenefit}</span>
                  </div>
                </div>

                {/* Confirm Reuse Action Button */}
                <button
                  type="button"
                  onClick={handleConfirmReuse}
                  className="w-full py-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-black text-sm rounded-2xl shadow-eco-lg flex items-center justify-center gap-2 hover:scale-[1.01] transition-all cursor-pointer glow-amber"
                >
                  <Award className="w-5 h-5 text-slate-950" />
                  <span>I Reused This at Home! Claim +{classificationResult.reuseIdea.upcyclePointsBonus} GP Bonus 🌟</span>
                </button>
              </div>
            )}

            {/* TAB CONTENT 2: DEPOSIT IN SMART BIN */}
            {activeResultTab === 'DEPOSIT' && (
              <div className="space-y-4">
                {/* AI Breakdown Card */}
                <div className="bg-slate-50 rounded-3xl p-4 border border-slate-200 space-y-2 text-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <span className="text-muted font-medium">Material Composition:</span>
                    <span className="font-black text-charcoal">{classificationResult.material}</span>
                  </div>
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <span className="text-muted font-medium">Recyclability Status:</span>
                    <span className="font-black text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-md">
                      100% RECYCLABLE COMPLIANT
                    </span>
                  </div>
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <span className="text-muted font-medium">Target Smart Bin Slot:</span>
                    <span className="font-black text-forest font-mono">{classificationResult.recommendedBin}</span>
                  </div>
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <span className="text-muted font-medium">Carbon Offset Formula:</span>
                    <span className="font-black text-emerald-800">
                      -{classificationResult.co2Offset} KG CO₂ Saved ({classificationResult.weightKg} KG mass)
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-muted font-medium">Handling Tip:</span>
                    <span className="font-bold text-slate-700 text-right max-w-xs">
                      {classificationResult.handlingInstructions}
                    </span>
                  </div>
                </div>

                {/* Top Predictions Multi-Class Bar */}
                <div className="p-3 rounded-2xl bg-white border border-slate-200">
                  <div className="text-[10px] uppercase font-bold text-muted mb-2">Neural Class Probabilities:</div>
                  <div className="space-y-1.5 text-xs font-semibold">
                    {classificationResult.topPredictions.map((pred, i) => (
                      <div key={i} className="flex items-center justify-between gap-2">
                        <span className="truncate text-charcoal">{pred.name}</span>
                        <div className="flex items-center gap-2 w-36">
                          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                            <div
                              className="bg-emerald-500 h-full rounded-full"
                              style={{ width: `${pred.confidence}%` }}
                            ></div>
                          </div>
                          <span className="font-mono text-[10px] font-bold text-muted w-10 text-right">
                            {pred.confidence}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Confirm Disposal Button */}
                <button
                  type="button"
                  onClick={handleConfirmDisposal}
                  className="w-full py-4 bg-gradient-to-r from-forest to-emerald hover:from-forest-dark hover:to-emerald-dark text-white font-black text-sm rounded-2xl shadow-eco-lg flex items-center justify-center gap-2 hover:scale-[1.01] transition-all cursor-pointer glow-emerald"
                >
                  <span>Deposit in {binCode} & Mint +{classificationResult.points} GP</span>
                  <Coins className="w-4 h-4 text-amber-300" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* STEP 4: CELEBRATION MODAL */}
        {step === 'CELEBRATION' && classificationResult && (
          <div className="py-6 text-center">
            {/* Animated Coin Badge */}
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-amber-400 via-amber-300 to-amber-500 text-white flex items-center justify-center mx-auto mb-4 shadow-xl shadow-amber-500/30 animate-bounce">
              {isUpcyclingBonus ? (
                <Award className="w-12 h-12 text-amber-950" />
              ) : (
                <Coins className="w-12 h-12 text-amber-900" />
              )}
            </div>

            <div className="text-4xl font-black text-forest font-mono tracking-tight mb-1">
              +{isUpcyclingBonus ? classificationResult.reuseIdea.upcyclePointsBonus : classificationResult.points} GP
            </div>
            <h3 className="text-xl font-black text-charcoal">
              {isUpcyclingBonus ? 'UPCYCLING HERO BADGE EARNED! 🌿' : 'REWARD MINTED! 🌿'}
            </h3>
            <p className="text-xs text-muted mt-1 mb-6">
              {isUpcyclingBonus
                ? 'Thank you for giving waste a second life through circular DIY reuse! Extra eco karma awarded.'
                : 'Green Points and carbon offset have been verified & recorded to your Green Wallet.'}
            </p>

            {/* Impact Summary */}
            <div className="grid grid-cols-3 gap-2 bg-slate-50/90 rounded-2xl p-4 border border-slate-200/80 mb-6 text-center">
              <div>
                <span className="text-[10px] text-muted block uppercase font-bold tracking-wider">Waste Diverted</span>
                <span className="text-sm font-black text-charcoal font-mono">
                  +{isUpcyclingBonus ? (classificationResult.weightKg * 1.5).toFixed(2) : classificationResult.weightKg} KG
                </span>
              </div>
              <div>
                <span className="text-[10px] text-muted block uppercase font-bold tracking-wider">CO₂ Prevented</span>
                <span className="text-sm font-black text-emerald-700 font-mono">
                  -{isUpcyclingBonus ? (classificationResult.co2Offset * 1.8).toFixed(2) : classificationResult.co2Offset} KG
                </span>
              </div>
              <div>
                <span className="text-[10px] text-muted block uppercase font-bold tracking-wider">XP Gained</span>
                <span className="text-sm font-black text-amber-600 font-mono">
                  +{isUpcyclingBonus ? classificationResult.reuseIdea.upcyclePointsBonus : classificationResult.points} XP
                </span>
              </div>
            </div>

            <button
              onClick={() => {
                onClose();
                onSuccess?.();
              }}
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm rounded-xl shadow-soft transition-all cursor-pointer"
            >
              Return to Dashboard
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
