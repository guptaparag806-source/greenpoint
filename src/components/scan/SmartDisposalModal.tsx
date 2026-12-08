import React, { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import {
  X,
  QrCode,
  Radio,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Flame,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
  Camera,
  MapPin,
  Trash2,
  Coins,
  Cpu,
  Layers,
  ChevronRight,
  ExternalLink,
  Volume2
} from 'lucide-react';
import {
  disposalApi,
  CooldownStatus,
  DisposalSession,
  RewardTransaction,
} from '../../services/disposalApi';
import { useEcoStore } from '../../store/useEcoStore';
import { soundEffects } from '../../utils/audio';
import { DustbinQRCodeCard } from '../bins/DustbinQRCodeCard';

interface SmartDisposalModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialBinCode?: string;
  onSuccessReward?: (points: number, tx: RewardTransaction) => void;
}

type VerificationMethod = 'QR_SCAN' | 'PROXIMITY';
type Step = 'INIT' | 'WAITING_FOR_SENSOR' | 'VERIFYING' | 'SUCCESS' | 'ERROR';

export const SmartDisposalModal: React.FC<SmartDisposalModalProps> = ({
  isOpen,
  onClose,
  initialBinCode = 'GP-101',
  onSuccessReward,
}) => {
  const { user, smartBins, updateUserProfile } = useEcoStore();

  const [method, setMethod] = useState<VerificationMethod>('QR_SCAN');
  const [step, setStep] = useState<Step>('INIT');
  const [selectedBinCode, setSelectedBinCode] = useState(initialBinCode);
  const [selectedCategory, setSelectedCategory] = useState<string>('Plastic');

  // Cooldown & Timers
  const [cooldown, setCooldown] = useState<CooldownStatus | null>(null);
  const [cooldownRemaining, setCooldownRemaining] = useState<number>(0);
  const [sessionRemaining, setSessionRemaining] = useState<number>(120);

  // Active Session & Transaction
  const [activeSession, setActiveSession] = useState<DisposalSession | null>(null);
  const [rewardTx, setRewardTx] = useState<RewardTransaction | null>(null);
  const [pointsAwarded, setPointsAwarded] = useState<number>(25);

  // Error States
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [errorCode, setErrorCode] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // Camera scanner preview simulation
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Load cooldown status on modal open
  useEffect(() => {
    if (isOpen) {
      loadCooldown();
      setStep('INIT');
      setErrorMessage('');
      setErrorCode('');
      setSelectedBinCode(initialBinCode);
    } else {
      stopCamera();
    }
  }, [isOpen, initialBinCode]);

  const loadCooldown = async () => {
    const status = await disposalApi.getCooldown(user?.id || 'u-demo-1');
    setCooldown(status);
    setCooldownRemaining(status.remainingSeconds);
  };

  // Cooldown countdown tick loop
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

  // Active session 120s countdown tick loop
  useEffect(() => {
    if (step !== 'WAITING_FOR_SENSOR' || sessionRemaining <= 0) return;
    const timer = setInterval(() => {
      setSessionRemaining((prev) => {
        if (prev <= 1) {
          handleSessionTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [step, sessionRemaining]);

  const handleSessionTimeout = () => {
    soundEffects.playAlert();
    setStep('ERROR');
    setErrorCode('SENSOR_TIMEOUT');
    setErrorMessage("We couldn't verify the disposal. Please try again.");
  };

  const startCamera = async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 640 } },
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
        setIsCameraActive(true);
      }
    } catch {
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const formatCountdown = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes
      .toString()
      .padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // -------------------------------------------------------------
  // ACTION: START DISPOSAL SESSION (Step 1 -> Step 2)
  // -------------------------------------------------------------
  const handleStartSession = async () => {
    if (cooldownRemaining > 0) {
      soundEffects.playAlert();
      setErrorCode('COOLDOWN_ACTIVE');
      setErrorMessage(
        `Reward cooldown active. You can earn your next Green Points reward in ${Math.ceil(
          cooldownRemaining / 60
        )} minutes.`
      );
      setStep('ERROR');
      return;
    }

    setIsProcessing(true);
    soundEffects.playScanBeep();
    stopCamera();

    try {
      const res = await disposalApi.startSession(selectedBinCode, method);
      setIsProcessing(false);

      if (!res.success || !res.session) {
        soundEffects.playAlert();
        setStep('ERROR');
        setErrorCode(res.error || 'SESSION_FAILED');
        setErrorMessage(res.message || 'Failed to start disposal session.');
        if (res.remainingSeconds) {
          setCooldownRemaining(res.remainingSeconds);
        }
        return;
      }

      // Success starting session
      setActiveSession(res.session);
      setSessionRemaining(120); // 2 minutes
      setStep('WAITING_FOR_SENSOR');
      soundEffects.playSuccess();
    } catch {
      setIsProcessing(false);
      setStep('ERROR');
      setErrorCode('NETWORK_ERROR');
      setErrorMessage('Could not connect to smart disposal server.');
    }
  };

  // -------------------------------------------------------------
  // ACTION: SIMULATE OR RECEIVE SENSOR EVENT (Step 2 -> Step 3 -> Step 4)
  // -------------------------------------------------------------
  const handleTriggerSensorAndVerify = async () => {
    if (!activeSession) return;

    setIsProcessing(true);
    setStep('VERIFYING');
    soundEffects.playCoin();

    try {
      // 1. Emit IoT sensor event to backend (simulating smart bin item entry)
      const sensorRes = await disposalApi.emitSensorEvent(
        activeSession.binCode,
        selectedCategory,
        0.08
      );

      if (!sensorRes.success || !sensorRes.event) {
        throw new Error('Failed to register smart bin sensor event');
      }

      // 2. Short pause for realistic optical + weight sensor verification
      await new Promise((r) => setTimeout(r, 1200));

      // 3. Call backend verification endpoint
      const verifyRes = await disposalApi.verifyDisposal(
        activeSession.id,
        sensorRes.event.id,
        selectedCategory
      );

      setIsProcessing(false);

      if (!verifyRes.success || !verifyRes.transaction) {
        soundEffects.playAlert();
        setStep('ERROR');
        setErrorCode(verifyRes.error || 'VERIFICATION_FAILED');
        setErrorMessage(verifyRes.message || 'Verification could not be completed.');
        return;
      }

      // 4. Success!
      setRewardTx(verifyRes.transaction);
      setPointsAwarded(verifyRes.pointsAwarded || 25);
      setCooldownRemaining(verifyRes.remainingCooldownSeconds || 7200);

      // Update local user store
      if (verifyRes.user) {
        updateUserProfile({
          greenPoints: verifyRes.user.greenPoints,
          xp: verifyRes.user.xp,
        });
      }

      if (onSuccessReward) {
        onSuccessReward(verifyRes.pointsAwarded || 25, verifyRes.transaction);
      }

      setStep('SUCCESS');
      soundEffects.playSuccess();

      // Confetti celebration
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#10B981', '#34D399', '#F59E0B', '#38BDF8'],
      });
    } catch (err: any) {
      setIsProcessing(false);
      setStep('ERROR');
      setErrorCode('VERIFY_ERROR');
      setErrorMessage(err.message || 'Disposal verification error.');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 select-none">
      {/* Backdrop */}
      <div
        onClick={() => {
          stopCamera();
          onClose();
        }}
        className="absolute inset-0 bg-slate-950/75 backdrop-blur-md transition-opacity"
      ></div>

      {/* Main Modal Card */}
      <div className="relative w-full max-w-xl bg-white text-charcoal rounded-3xl sm:rounded-4xl p-4 sm:p-7 shadow-2xl border border-slate-200 z-10 animate-in zoom-in-95 max-h-[92vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={() => {
            stopCamera();
            onClose();
          }}
          className="absolute top-3.5 right-3.5 sm:top-5 sm:right-5 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-charcoal flex items-center justify-center transition-colors cursor-pointer z-10"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-2.5 sm:gap-3 mb-3.5 sm:mb-4 pr-8">
          <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-tr from-emerald-600 to-forest text-white flex items-center justify-center shadow-md shadow-emerald-600/20 shrink-0">
            <Trash2 className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              <h3 className="text-base sm:text-xl font-black text-charcoal tracking-tight">
                Smart Waste Disposal
              </h3>
              <span className="text-[9px] sm:text-[10px] font-black bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full uppercase tracking-wider">
                Autonomous
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-muted">
              Deposit waste into an authorized smart bin to earn verified Green Points.
            </p>
          </div>
        </div>

        {/* ============================================================ */}
        {/* STEP 1: INITIATION (SCAN QR OR PROXIMITY) */}
        {/* ============================================================ */}
        {step === 'INIT' && (
          <div className="space-y-5 animate-in fade-in-50">
            {/* 2-HOUR COOLDOWN WARNING BANNER (IF ACTIVE) */}
            {cooldownRemaining > 0 && (
              <div className="p-4 rounded-3xl bg-amber-50 border-2 border-amber-300 text-amber-900 shadow-sm flex items-start gap-3">
                <div className="p-2 bg-amber-200/70 text-amber-800 rounded-xl shrink-0">
                  <Clock className="w-5 h-5 animate-spin" />
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-black uppercase tracking-wide flex items-center gap-2">
                    <span>2-HOUR REWARD COOLDOWN ACTIVE</span>
                    <span className="font-mono text-[11px] bg-amber-200 px-2 py-0.5 rounded-full font-black">
                      {formatCountdown(cooldownRemaining)}
                    </span>
                  </div>
                  <p className="text-xs text-amber-800 font-medium">
                    You already earned a reward recently. You can earn your next verified Green Points reward in{' '}
                    <strong>{Math.ceil(cooldownRemaining / 60)} minutes</strong>.
                  </p>
                </div>
              </div>
            )}

            {/* VERIFICATION METHOD SWITCHER */}
            <div className="flex rounded-2xl bg-slate-100 p-1.5 border border-slate-200 gap-1">
              <button
                type="button"
                onClick={() => {
                  setMethod('QR_SCAN');
                  soundEffects.playCoin();
                }}
                className={`flex-1 py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  method === 'QR_SCAN'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-charcoal hover:bg-white/50'
                }`}
              >
                <QrCode className="w-4 h-4" />
                <span>Method A: QR Scan</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMethod('PROXIMITY');
                  soundEffects.playCoin();
                }}
                className={`flex-1 py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  method === 'PROXIMITY'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-charcoal hover:bg-white/50'
                }`}
              >
                <Radio className="w-4 h-4" />
                <span>Method B: Proximity (&lt;15m)</span>
              </button>
            </div>

            {/* METHOD A: CAMERA QR SCANNER OR PRESET PICKER */}
            {method === 'QR_SCAN' && (
              <div className="space-y-4">
                {/* Camera Viewfinder Box */}
                <div className="relative h-40 sm:h-52 rounded-2xl sm:rounded-3xl overflow-hidden bg-slate-950 border-2 border-slate-300 flex items-center justify-center text-white">
                  {isCameraActive ? (
                    <video ref={videoRef} className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-center p-4 space-y-2">
                      <QrCode className="w-12 h-12 text-emerald-400 mx-auto animate-pulse" />
                      <div className="text-xs font-black">Align Camera with Dustbin QR Code</div>
                      <p className="text-[11px] text-slate-400 max-w-xs mx-auto">
                        Point your camera at the QR code plate mounted on the GreenPoints smart dustbin collar.
                      </p>
                    </div>
                  )}

                  {/* QR Aiming Crosshair */}
                  <div className="absolute inset-8 pointer-events-none border-2 border-dashed border-emerald-400/80 rounded-2xl flex items-center justify-center">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                  </div>

                  {/* Camera toggle pill */}
                  <button
                    type="button"
                    onClick={() => {
                      if (isCameraActive) stopCamera();
                      else startCamera();
                    }}
                    className="absolute bottom-3 right-3 px-3 py-1.5 bg-black/70 hover:bg-black/90 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 backdrop-blur-md cursor-pointer border border-white/20"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>{isCameraActive ? 'Stop Camera' : 'Launch Camera'}</span>
                  </button>
                </div>

                {/* Dustbin Selection & Specific QR Code Matcher */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-extrabold uppercase text-muted tracking-wider">
                      Specific Dustbin QR Code:
                    </label>
                    <span className="text-[10px] font-bold text-forest font-mono">
                      {smartBins.length} Nodes Available
                    </span>
                  </div>

                  {/* Manual QR Code String or Deep Link Input */}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Paste QR string (e.g. GP-103 or greenpoints://deposit?bin=GP-103)..."
                      value={selectedBinCode}
                      onChange={(e) => {
                        let val = e.target.value.trim();
                        if (val.includes('bin=')) {
                          const m = val.match(/bin=([a-zA-Z0-9-]+)/i);
                          if (m) val = m[1];
                        } else if (val.includes('/')) {
                          const parts = val.split('/').filter(Boolean);
                          val = parts[parts.length - 1];
                        }
                        setSelectedBinCode(val.toUpperCase());
                      }}
                      className="flex-1 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold text-charcoal outline-none focus:ring-2 focus:ring-forest/20"
                    />
                  </div>

                  {/* Quick Dustbin Chips (All Bins) */}
                  <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto pr-1">
                    {smartBins.map((bin) => (
                      <button
                        key={bin.id}
                        type="button"
                        onClick={() => {
                          setSelectedBinCode(bin.code);
                          soundEffects.playScanBeep();
                        }}
                        className={`py-1.5 px-2.5 rounded-xl text-xs font-mono font-bold transition-all border cursor-pointer flex items-center gap-1.5 ${
                          selectedBinCode === bin.code
                            ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                            : 'bg-slate-50 text-charcoal border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <QrCode className="w-3 h-3" />
                        <span>{bin.code}</span>
                      </button>
                    ))}
                  </div>

                  {/* Selected Dustbin Card & QR Plate Preview */}
                  {(() => {
                    const currentBin = smartBins.find(
                      (b) => b.code?.toUpperCase() === selectedBinCode?.toUpperCase() || b.id === selectedBinCode
                    ) || smartBins[0];
                    if (!currentBin) return null;

                    return (
                      <div className="p-3 bg-emerald-50/70 rounded-2xl border border-emerald-200 flex items-center justify-between gap-3 text-left">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-black text-xs text-forest bg-emerald-100 px-2 py-0.5 rounded-lg border border-emerald-300">
                              {currentBin.code}
                            </span>
                            <span className="text-xs font-black text-charcoal truncate">
                              {currentBin.name}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600 truncate mt-1 flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-emerald-700 shrink-0" />
                            <span>{currentBin.locationName}</span>
                          </p>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-white border border-emerald-300 text-emerald-800">
                            {currentBin.status !== 'Offline' ? '🟢 Ready for Waste' : '🔴 Offline'}
                          </span>
                          <div className="text-[10px] text-muted mt-1 font-mono">Fill: {currentBin.fillLevel}%</div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>
            )}

            {/* METHOD B: PROXIMITY SENSING */}
            {method === 'PROXIMITY' && (
              <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200 text-center space-y-3">
                <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
                  <div className="w-20 h-20 rounded-full bg-emerald-500/20 animate-ping absolute"></div>
                  <div className="w-14 h-14 rounded-full bg-emerald-500/40 animate-pulse absolute"></div>
                  <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center relative shadow-md">
                    <Radio className="w-5 h-5" />
                  </div>
                </div>
                <div className="text-sm font-black text-charcoal">
                  Proximity Beacon Detected (<span className="text-forest font-mono">4.2 meters</span>)
                </div>
                <p className="text-xs text-muted max-w-sm mx-auto">
                  Your device is within immediate proximity of <strong>{selectedBinCode} (Cubbon Park Central Station)</strong>. Proximity will be paired with the smart-bin deposit sensor.
                </p>
              </div>
            )}

            {/* Selected Waste Category */}
            <div>
              <label className="text-[11px] font-extrabold uppercase text-muted tracking-wider block mb-2">
                Expected Waste Category:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 sm:gap-2 [&>*:nth-child(5)]:col-span-2 sm:[&>*:nth-child(5)]:col-span-1">
                {[
                  { id: 'Plastic', label: '🥤 Plastic', points: '+20 GP' },
                  { id: 'Paper', label: '📰 Paper', points: '+15 GP' },
                  { id: 'E-Waste', label: '🔋 E-Waste', points: '+50 GP' },
                  { id: 'Recyclable Material', label: '🥫 Metal', points: '+30 GP' },
                  { id: 'General Waste', label: '🍂 General', points: '+10 GP' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(item.id);
                      soundEffects.playCoin();
                    }}
                    className={`p-2 rounded-xl text-center transition-all border cursor-pointer ${
                      selectedCategory === item.id
                        ? 'bg-forest text-white border-forest shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <div className="text-xs font-bold">{item.label}</div>
                    <div className={`text-[10px] font-mono mt-0.5 ${selectedCategory === item.id ? 'text-emerald-200' : 'text-forest font-bold'}`}>
                      {item.points}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Initiate Button */}
            <button
              type="button"
              onClick={handleStartSession}
              disabled={isProcessing || cooldownRemaining > 0}
              className={`w-full py-4 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md ${
                cooldownRemaining > 0
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30'
              }`}
            >
              {isProcessing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Validating Bin & Session...</span>
                </>
              ) : cooldownRemaining > 0 ? (
                <>
                  <Clock className="w-4 h-4" />
                  <span>Cooldown Active ({formatCountdown(cooldownRemaining)})</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Initiate Disposal Session ({selectedBinCode})</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        )}

        {/* ============================================================ */}
        {/* STEP 2: WAITING FOR SENSOR DETECTION */}
        {/* ============================================================ */}
        {step === 'WAITING_FOR_SENSOR' && activeSession && (
          <div className="space-y-5 animate-in fade-in-50 text-center">
            {/* Session Timer & Bin Pill */}
            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs">
              <div className="flex items-center gap-2 font-bold text-charcoal">
                <MapPin className="w-4 h-4 text-forest" />
                <span>Bin: <strong>{activeSession.binCode}</strong> ({activeSession.binName})</span>
              </div>
              <div className="flex items-center gap-1.5 font-mono font-bold text-amber-600 bg-amber-100 px-2.5 py-0.5 rounded-full">
                <Clock className="w-3.5 h-3.5 animate-spin" />
                <span>Session Expires: {sessionRemaining}s</span>
              </div>
            </div>

            {/* Animated Smart Bin Sonar Graphic */}
            <div className="relative w-24 h-24 sm:w-36 sm:h-36 mx-auto flex items-center justify-center my-2 sm:my-4">
              <div className="w-24 h-24 sm:w-36 sm:h-36 rounded-full bg-emerald-500/10 animate-ping absolute"></div>
              <div className="w-20 h-20 sm:w-28 sm:h-28 rounded-full bg-emerald-500/20 animate-pulse absolute"></div>
              <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-2xl sm:rounded-3xl bg-gradient-to-tr from-forest to-emerald-500 text-white flex items-center justify-center text-2xl sm:text-3xl shadow-xl shadow-forest/20 relative">
                🗑️
              </div>
            </div>

            <div className="space-y-1">
              <h4 className="text-base sm:text-lg font-black text-charcoal">
                Waiting for waste detection...
              </h4>
              <p className="text-xs text-muted max-w-sm mx-auto">
                Please place your <strong>{selectedCategory}</strong> waste inside the smart dustbin opening. The internal depth & weight sensors will automatically register entry.
              </p>
            </div>

            {/* Explicit Specific Dustbin Deposit Requirement Notice */}
            <div className="p-3.5 rounded-2xl bg-amber-50 border-2 border-amber-300 text-left space-y-1.5 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-950">
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                <span>Dustbin-Specific Verification Enforced</span>
              </div>
              <p className="text-xs text-amber-900 font-medium leading-relaxed">
                You must place your waste into <strong>{activeSession.binCode} ({activeSession.binName})</strong>.
                Green Points will strictly <strong>ONLY</strong> be awarded once the physical item entry sensor on <strong>{activeSession.binCode}</strong> triggers!
              </p>
            </div>

            {/* Physical / Simulated IoT Trigger Button */}
            <div className="pt-1">
              <button
                type="button"
                onClick={handleTriggerSensorAndVerify}
                disabled={isProcessing}
                className="w-full py-4 bg-gradient-to-r from-emerald-600 to-forest hover:from-emerald-500 hover:to-forest text-white font-black text-sm rounded-2xl shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 cursor-pointer transition-all hover:scale-[1.01] active:scale-95"
              >
                <Cpu className="w-4 h-4 animate-pulse" />
                <span>Deposit Waste in {activeSession.binCode} & Claim Reward</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <div className="text-[11px] text-slate-500 mt-2 font-mono">
                ⚡ Dispatches sensor detection specifically to node {activeSession.binCode}
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* STEP 3: VERIFYING STATE */}
        {/* ============================================================ */}
        {step === 'VERIFYING' && (
          <div className="py-12 text-center space-y-4 animate-in fade-in-50">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-forest flex items-center justify-center mx-auto shadow-inner">
              <RefreshCw className="w-8 h-8 animate-spin" />
            </div>
            <div className="space-y-1">
              <h4 className="text-lg font-black text-charcoal">
                Verifying Physical Disposal...
              </h4>
              <p className="text-xs text-muted max-w-sm mx-auto">
                Validating sensor event hash, bin authorization, and anti-fraud server timestamps...
              </p>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* STEP 4: SUCCESS REWARD SCREEN */}
        {/* ============================================================ */}
        {step === 'SUCCESS' && rewardTx && (
          <div className="space-y-5 animate-in zoom-in-95 text-center py-2">
            {/* Green Points Badge Icon */}
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-emerald-500 via-forest to-emerald-700 text-white flex items-center justify-center mx-auto shadow-xl shadow-forest/30 glow-emerald">
              <Coins className="w-10 h-10 animate-bounce" />
            </div>

            <div className="space-y-1">
              <span className="text-xs font-black uppercase tracking-wider text-forest bg-emerald-100 px-3 py-1 rounded-full">
                🌱 Waste Successfully Deposited!
              </span>
              <h3 className="text-3xl sm:text-4xl font-black text-charcoal mt-2">
                +{pointsAwarded} Green Points
              </h3>
              <p className="text-xs text-muted max-w-sm mx-auto">
                Your waste disposal has been verified by the smart bin sensor array.
              </p>
            </div>

            {/* Verification Receipt Card */}
            <div className="p-4 rounded-3xl bg-slate-50 border border-slate-200 text-left space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span className="text-muted">Reward ID:</span>
                <span className="font-mono font-bold text-charcoal">{rewardTx.id}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span className="text-muted">Smart Bin:</span>
                <span className="font-bold text-charcoal">{rewardTx.binCode} ({rewardTx.binName})</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span className="text-muted">Verification Method:</span>
                <span className="font-bold text-forest flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{rewardTx.verificationMethod}</span>
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-200/60">
                <span className="text-muted">Current Total Balance:</span>
                <span className="font-bold text-charcoal">{user?.greenPoints || 2450} GP</span>
              </div>
              <div className="flex justify-between py-1 pt-2">
                <span className="text-amber-800 font-bold flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Next Reward Available In:</span>
                </span>
                <span className="font-mono font-black text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                  {formatCountdown(cooldownRemaining)}
                </span>
              </div>
            </div>

            {/* Close Button */}
            <button
              type="button"
              onClick={() => {
                stopCamera();
                onClose();
              }}
              className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm rounded-2xl shadow-md transition-all cursor-pointer"
            >
              Done & Return to Workspace
            </button>
          </div>
        )}

        {/* ============================================================ */}
        {/* STEP 5: ERROR / FAILED VERIFICATION STATES */}
        {/* ============================================================ */}
        {step === 'ERROR' && (
          <div className="space-y-5 animate-in fade-in-50 text-center py-4">
            <div className="w-16 h-16 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto shadow-sm">
              <AlertTriangle className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <h4 className="text-lg font-black text-red-700">
                Disposal Verification Alert
              </h4>
              <p className="text-xs text-slate-700 max-w-sm mx-auto font-medium">
                {errorMessage}
              </p>
            </div>

            {cooldownRemaining > 0 && (
              <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-900 font-bold flex items-center justify-center gap-2">
                <Clock className="w-4 h-4 text-amber-600" />
                <span>Remaining Cooldown: {formatCountdown(cooldownRemaining)}</span>
              </div>
            )}

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStep('INIT')}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-charcoal font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                Try Again
              </button>
              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  onClose();
                }}
                className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
