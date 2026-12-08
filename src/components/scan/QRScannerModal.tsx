import React, { useState, useRef, useEffect } from 'react';
import { X, QrCode, Camera, CheckCircle2, ArrowRight, Zap, Video, VideoOff, RefreshCw } from 'lucide-react';
import { useEcoStore } from '../../store/useEcoStore';
import { soundEffects } from '../../utils/audio';

interface QRScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBinScanned: (binCode: string) => void;
}

export const QRScannerModal: React.FC<QRScannerModalProps> = ({
  isOpen,
  onClose,
  onBinScanned,
}) => {
  const { smartBins } = useEcoStore();
  const [selectedPreset, setSelectedPreset] = useState<string>('GP-101');
  const [isScanning, setIsScanning] = useState(true);
  const [useRealCamera, setUseRealCamera] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Initialize or cleanup live camera stream
  useEffect(() => {
    if (isOpen && useRealCamera) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [isOpen, useRealCamera]);

  const startCamera = async () => {
    try {
      setCameraError(null);
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 640 } }
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
      } else {
        setCameraError('Camera access not supported on this browser.');
      }
    } catch (err: any) {
      console.warn('Camera access denied or unavailable:', err);
      setCameraError('Camera access denied or not available. Using Smart QR Lens simulation.');
      setUseRealCamera(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  if (!isOpen) return null;

  const handleSimulateScan = (code: string) => {
    soundEffects.playScanBeep();
    setIsScanning(false);
    stopCamera();
    setTimeout(() => {
      onBinScanned(code);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none">
      {/* Backdrop */}
      <div 
        onClick={() => {
          stopCamera();
          onClose();
        }}
        className="absolute inset-0 bg-slate-900/45 backdrop-blur-md transition-opacity"
      ></div>

      {/* Modal Card */}
      <div className="relative w-full max-w-lg bg-white/95 backdrop-blur-xl rounded-3xl p-5 sm:p-7 shadow-2xl border border-slate-200/80 z-10 animate-in zoom-in-95 max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          onClick={() => {
            stopCamera();
            onClose();
          }}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-charcoal flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center mb-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60 text-xs font-semibold uppercase tracking-wider mb-2">
            <QrCode className="w-3.5 h-3.5" />
            Smart IoT Lens
          </div>
          <h3 className="text-2xl font-black text-charcoal">SCAN SMART BIN QR</h3>
          <p className="text-xs text-muted mt-0.5">Align QR code or point camera at any smart bin label</p>
        </div>

        {/* Camera / Simulator Mode Switcher */}
        <div className="flex items-center justify-center gap-2 mb-4">
          <button
            onClick={() => setUseRealCamera(false)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
              !useRealCamera
                ? 'bg-emerald-600 text-white shadow-soft'
                : 'bg-slate-100 text-muted hover:text-charcoal'
            }`}
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>Digital QR Lens</span>
          </button>
          <button
            onClick={() => setUseRealCamera(true)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
              useRealCamera
                ? 'bg-emerald-600 text-white shadow-soft'
                : 'bg-slate-100 text-muted hover:text-charcoal'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Live Device Webcam</span>
          </button>
        </div>

        {cameraError && (
          <div className="mb-3 p-2 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-800 text-center font-medium">
            {cameraError}
          </div>
        )}

        {/* Viewfinder Camera Simulation / Live Stream */}
        <div className="relative w-full aspect-square max-w-[280px] mx-auto rounded-2xl bg-slate-900 border-2 border-slate-800 overflow-hidden flex flex-col items-center justify-center shadow-card">
          {useRealCamera ? (
            <video
              ref={videoRef}
              playsInline
              muted
              className="w-full h-full object-cover"
            />
          ) : (
            /* QR Code Graphic in Center */
            <div className="w-36 h-36 bg-white rounded-2xl p-2.5 shadow-soft flex flex-col items-center justify-center text-charcoal border border-emerald-500/40">
              <QrCode className="w-24 h-24 text-emerald-600" />
              <span className="text-[10px] font-mono font-bold text-emerald-700 mt-0.5">{selectedPreset}</span>
            </div>
          )}

          {/* Animated Laser Scanning Line */}
          {isScanning && (
            <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_12px_#10B981] animate-bounce"></div>
          )}

          {/* Viewfinder Reticle Corners */}
          <div className="absolute inset-5 pointer-events-none">
            <div className="absolute top-0 left-0 w-7 h-7 border-t-2 border-l-2 border-emerald-400 rounded-tl-lg"></div>
            <div className="absolute top-0 right-0 w-7 h-7 border-t-2 border-r-2 border-emerald-400 rounded-tr-lg"></div>
            <div className="absolute bottom-0 left-0 w-7 h-7 border-b-2 border-l-2 border-emerald-400 rounded-bl-lg"></div>
            <div className="absolute bottom-0 right-0 w-7 h-7 border-b-2 border-r-2 border-emerald-400 rounded-br-lg"></div>
          </div>

          <div className="absolute bottom-3 bg-slate-900/80 backdrop-blur-sm text-white text-[11px] font-mono px-3.5 py-1 rounded-full border border-white/20 flex items-center gap-1.5 z-10">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            GREENPOINTS://BIN/{selectedPreset}
          </div>
        </div>

        {/* 1-Click Preset Selector for Hackathon Demo */}
        <div className="mt-4 pt-3 border-t border-slate-200/60">
          <label className="text-[10px] font-bold text-muted uppercase tracking-wider block mb-2 text-center">
            Select Smart Bin Station Node
          </label>
          <div className="grid grid-cols-5 gap-1.5">
            {['GP-101', 'GP-102', 'GP-103', 'GP-104', 'GP-105'].map((code) => (
              <button
                key={code}
                onClick={() => {
                  setSelectedPreset(code);
                  soundEffects.playCoin();
                }}
                className={`py-1.5 px-1 rounded-xl text-xs font-mono font-bold transition-all border ${
                  selectedPreset === code
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-soft scale-105'
                    : 'bg-slate-50 text-charcoal border-slate-200/80 hover:bg-slate-100'
                }`}
              >
                {code}
              </button>
            ))}
          </div>
        </div>

        {/* Scan Confirmation Button */}
        <div className="mt-4">
          <button
            onClick={() => handleSimulateScan(selectedPreset)}
            className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl shadow-soft hover:shadow-soft-lg flex items-center justify-center gap-2 hover:scale-[1.01] transition-all cursor-pointer"
          >
            <span>Scan & Connect to {selectedPreset}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
