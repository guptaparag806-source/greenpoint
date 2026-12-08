import React, { useState, useEffect } from 'react';
import { Header } from '../components/layout/Header';
import { QRScannerModal } from '../components/scan/QRScannerModal';
import { AIVerifierModal } from '../components/scan/AIVerifierModal';
import { SmartDisposalModal } from '../components/scan/SmartDisposalModal';
import { DustbinQRCodeCard } from '../components/bins/DustbinQRCodeCard';
import { disposalApi, CooldownStatus } from '../services/disposalApi';
import {
  QrCode,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  Leaf,
  Coins,
  Radio,
  Clock,
  Cpu,
  Trash2,
  Search,
  MapPin,
  ExternalLink,
  Printer,
  X,
  AlertTriangle,
} from 'lucide-react';
import { useEcoStore } from '../store/useEcoStore';
import { soundEffects } from '../utils/audio';
import { SmartBin } from '../types';

export const ScanAndRecyclePage: React.FC = () => {
  const { user, smartBins } = useEcoStore();
  const [isSmartDisposalOpen, setIsSmartDisposalOpen] = useState(false);
  const [isQRScannerOpen, setIsQRScannerOpen] = useState(false);
  const [isAIVerifierOpen, setIsAIVerifierOpen] = useState(false);
  const [selectedBinCode, setSelectedBinCode] = useState('GP-101');
  const [plateModalBin, setPlateModalBin] = useState<SmartBin | null>(null);
  const [binSearch, setBinSearch] = useState('');

  const [cooldown, setCooldown] = useState<CooldownStatus | null>(null);
  const [cooldownRemaining, setCooldownRemaining] = useState<number>(0);

  const loadCooldown = async () => {
    const res = await disposalApi.getCooldown(user.id);
    setCooldown(res);
    setCooldownRemaining(res.remainingSeconds);
  };

  useEffect(() => {
    loadCooldown();
  }, [user.greenPoints]);

  useEffect(() => {
    if (cooldownRemaining <= 0) return;
    const timer = setInterval(() => {
      setCooldownRemaining((prev) => {
        if (prev <= 1) {
          loadCooldown();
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

  const filteredBins = smartBins.filter(
    (b) =>
      b.code.toLowerCase().includes(binSearch.toLowerCase()) ||
      b.name.toLowerCase().includes(binSearch.toLowerCase()) ||
      b.locationName.toLowerCase().includes(binSearch.toLowerCase())
  );

  const handleLaunchDisposal = (code: string) => {
    setSelectedBinCode(code);
    setIsSmartDisposalOpen(true);
    soundEffects.playScanBeep();
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-28 sm:pb-20 selection:bg-emerald-200">
      <Header
        title="Smart Disposal & Verification"
        subtitle="Every smart dustbin has its own unique QR code. Scan the dustbin, deposit your waste, and get rewarded!"
      />

      <main className="max-w-6xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-4 sm:pt-8 space-y-6 sm:space-y-8">
        {/* 2-HOUR COOLDOWN STATUS BANNER */}
        {cooldownRemaining > 0 ? (
          <div className="p-4 sm:p-5 rounded-2xl sm:rounded-3xl bg-amber-50 border-2 border-amber-300 text-amber-900 shadow-sm flex items-start justify-between gap-3 sm:gap-4">
            <div className="flex items-start gap-3 sm:gap-3.5">
              <div className="p-2 sm:p-2.5 bg-amber-200/80 text-amber-900 rounded-xl sm:rounded-2xl shrink-0">
                <Clock className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
              </div>
              <div className="space-y-1">
                <div className="text-[11px] sm:text-xs font-black uppercase tracking-wider flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <span>2-HOUR COOLDOWN ACTIVE</span>
                  <span className="font-mono text-xs bg-amber-200 px-2 py-0.5 rounded-full font-black">
                    {formatCountdown(cooldownRemaining)}
                  </span>
                </div>
                <p className="text-[11px] sm:text-xs text-amber-800 font-medium max-w-xl leading-relaxed">
                  You already claimed a disposal reward recently. To prevent abuse, GreenPoints enforces a strict 2-hour cooldown. You can earn your next verified reward in <strong>{Math.ceil(cooldownRemaining / 60)} minutes</strong>.
                </p>
              </div>
            </div>

            <span className="text-[10px] sm:text-[11px] font-mono font-bold text-amber-700 bg-white/60 px-2.5 py-1 rounded-xl shrink-0 hidden sm:inline">
              1x / 2 Hours Limit
            </span>
          </div>
        ) : (
          <div className="p-3.5 sm:p-4 rounded-2xl sm:rounded-3xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping shrink-0"></span>
              <span className="text-xs font-black">REWARD ELIGIBLE: Scan any dustbin's unique QR code & deposit waste to earn +25 Green Points</span>
            </div>
            <span className="text-[11px] sm:text-xs font-mono font-bold bg-emerald-200/80 px-2.5 py-0.5 rounded-full text-emerald-800 shrink-0">
              Ready to Claim
            </span>
          </div>
        )}

        {/* PRIMARY SMART DISPOSAL CTA CARD */}
        <div className="bg-white rounded-2xl sm:rounded-4xl p-5 sm:p-10 border border-slate-200/80 shadow-soft-lg text-center relative overflow-hidden bg-gradient-to-b from-white via-white to-slate-50/50">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl sm:rounded-3xl bg-gradient-to-tr from-emerald-600 to-forest text-white flex items-center justify-center mx-auto shadow-lg shadow-forest/20 text-2xl sm:text-3xl mb-4 sm:mb-5">
            <Trash2 className="w-8 h-8 sm:w-10 sm:h-10" />
          </div>

          <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            Autonomous Hardware Verification
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-charcoal tracking-tight mt-2 sm:mt-3">
            SMART WASTE DISPOSAL & REWARD
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto mt-2 leading-relaxed font-normal">
            Every GreenPoints smart dustbin has a <strong>unique QR code</strong>. When you scan it and drop your waste inside, the dustbin's ultrasonic and weight sensors verify the deposit and automatically credit Green Points!
          </p>

          {/* Quick preset selector */}
          <div className="mt-6 sm:mt-8 pt-5 sm:pt-6 border-t border-slate-100 max-w-xl mx-auto space-y-3 sm:space-y-4">
            <div>
              <label className="text-[10px] sm:text-[11px] font-bold text-muted uppercase tracking-wider block mb-2">
                Select Connected Smart Bin Node
              </label>
              <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2">
                {smartBins.map((b) => (
                  <button
                    key={b.id}
                    onClick={() => {
                      setSelectedBinCode(b.code);
                      soundEffects.playScanBeep();
                    }}
                    className={`py-1.5 sm:py-2 px-2.5 sm:px-3 rounded-xl text-[11px] sm:text-xs font-mono font-bold transition-all border cursor-pointer flex items-center gap-1.5 ${
                      selectedBinCode === b.code
                        ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                        : 'bg-slate-50 text-charcoal border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>{b.code}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Launch Modal Buttons */}
            <div className="space-y-2 sm:space-y-2.5 pt-1 sm:pt-2">
              <button
                type="button"
                onClick={() => handleLaunchDisposal(selectedBinCode)}
                className="w-full py-3.5 sm:py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-sm sm:text-base rounded-2xl shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-95 transition-all cursor-pointer"
              >
                <QrCode className="w-4 h-4 sm:w-5 sm:h-5" />
                <span>Scan {selectedBinCode} & Verify Disposal</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsAIVerifierOpen(true)}
                className="w-full py-2.5 sm:py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-emerald-600" />
                <span>AI Material Object Classifier (24+ Polymers)</span>
              </button>
            </div>
          </div>
        </div>

        {/* ALL SMART DUSTBINS & THEIR SPECIFIC QR CODES SECTION */}
        <div className="bg-white rounded-2xl sm:rounded-4xl p-4 sm:p-8 border border-slate-200/90 shadow-soft-md space-y-5 sm:space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 border-b border-slate-100 pb-4 sm:pb-5">
            <div>
              <div className="flex items-center gap-2">
                <QrCode className="w-5 h-5 text-forest" />
                <h3 className="text-lg sm:text-xl font-black text-charcoal tracking-tight">
                  All Dustbins & Their Unique QR Codes
                </h3>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-500 mt-1 max-w-xl">
                Every dustbin below has its own distinct QR code plate. Tap <strong>Deposit</strong> on any dustbin to start your verified disposal!
              </p>
            </div>

            {/* Search Box */}
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search dustbin code or location..."
                value={binSearch}
                onChange={(e) => setBinSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-charcoal outline-none focus:ring-2 focus:ring-forest/20"
              />
            </div>
          </div>

          {/* Grid of Dustbins with Specific QR Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredBins.map((bin) => (
              <div
                key={bin.id}
                className="bg-slate-50/70 rounded-3xl p-5 border border-slate-200 hover:border-emerald-500/60 hover:shadow-soft transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-xs font-black text-emerald-950 bg-emerald-100 px-2.5 py-1 rounded-xl border border-emerald-300">
                      {bin.code}
                    </span>
                    <span
                      className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border ${
                        bin.status === 'Healthy'
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                          : bin.status === 'Almost Full'
                          ? 'bg-amber-100 text-amber-800 border-amber-300'
                          : 'bg-rose-100 text-rose-800 border-rose-300'
                      }`}
                    >
                      {bin.status}
                    </span>
                  </div>

                  <h4 className="text-sm font-black text-charcoal">{bin.name}</h4>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-1 truncate">
                    <MapPin className="w-3.5 h-3.5 text-forest shrink-0" />
                    <span className="truncate">{bin.locationName}</span>
                  </p>

                  {/* QR Plate Mini Preview */}
                  <div
                    onClick={() => setPlateModalBin(bin)}
                    className="my-3 p-3 bg-white rounded-2xl border border-slate-200 text-center cursor-pointer hover:bg-slate-50 transition-all group"
                  >
                    <div className="text-[10px] uppercase font-bold text-muted mb-1 flex items-center justify-center gap-1">
                      <QrCode className="w-3 h-3 text-forest" />
                      <span>Official Dustbin Plate</span>
                    </div>
                    <div className="text-xs font-black font-mono text-forest group-hover:scale-105 transition-transform">
                      {bin.code} • Tap to Enlarge
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5 font-mono">
                      greenpoints://deposit?bin={bin.code}
                    </div>
                  </div>

                  {/* Fill Level */}
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-2">
                    <span>Fill Capacity:</span>
                    <span className="font-mono font-bold">{bin.fillLevel}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden mb-3">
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

                {/* Card Actions */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => setPlateModalBin(bin)}
                    className="py-2 px-2 bg-white hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold border border-slate-200 flex items-center justify-center gap-1 transition-colors"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>View QR</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleLaunchDisposal(bin.code)}
                    className="py-2 px-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1 shadow-xs transition-all active:scale-95"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Deposit</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4-STEP VERIFICATION SPECIFICATION */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-black text-charcoal">How Smart Verification Works</h3>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-3 py-1 rounded-full">
              Anti-Fraud Engine
            </span>
          </div>

          <div className="grid sm:grid-cols-4 gap-3 text-xs font-medium pt-2">
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
              <span className="font-mono text-emerald-700 font-black block">01 • SCAN SPECIFIC QR</span>
              <p className="text-slate-600 text-[11px]">
                Scan the dustbin's unique QR code or select it in the app to open a 120s session locked to that bin.
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
              <span className="font-mono text-emerald-700 font-black block">02 • DEPOSIT IN THAT BIN</span>
              <p className="text-slate-600 text-[11px]">
                Drop waste into that specific dustbin. The depth & weight sensors detect physical entry.
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
              <span className="font-mono text-emerald-700 font-black block">03 • SENSOR MATCH</span>
              <p className="text-slate-600 text-[11px]">
                Backend matches the sensor event with the session and verifies the 2-hour cooldown.
              </p>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
              <span className="font-mono text-emerald-700 font-black block">04 • POINTS CREDITED</span>
              <p className="text-slate-600 text-[11px]">
                Green Points are credited to your account with an immutable receipt!
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* DUSTBIN QR CODE MODAL */}
      {plateModalBin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none">
          <div
            onClick={() => setPlateModalBin(null)}
            className="absolute inset-0 bg-charcoal/70 backdrop-blur-sm"
          ></div>
          <div className="relative w-full max-w-md z-10">
            <DustbinQRCodeCard
              bin={plateModalBin}
              onClose={() => setPlateModalBin(null)}
              onScanAndDeposit={(code) => {
                setPlateModalBin(null);
                handleLaunchDisposal(code);
              }}
            />
          </div>
        </div>
      )}

      {/* SMART DISPOSAL VERIFICATION MODAL */}
      <SmartDisposalModal
        isOpen={isSmartDisposalOpen}
        onClose={() => {
          setIsSmartDisposalOpen(false);
          loadCooldown();
        }}
        initialBinCode={selectedBinCode}
        onSuccessReward={() => {
          loadCooldown();
        }}
      />

      {/* AI CLASSIFIER MODAL */}
      <AIVerifierModal
        isOpen={isAIVerifierOpen}
        onClose={() => setIsAIVerifierOpen(false)}
        binCode={selectedBinCode}
      />
    </div>
  );
};
