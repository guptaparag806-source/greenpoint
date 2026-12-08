import React, { useState, useMemo } from 'react';
import { SmartBin } from '../../types';
import {
  QrCode,
  Copy,
  Printer,
  Download,
  CheckCircle2,
  Trash2,
  Navigation,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  X,
  ExternalLink,
} from 'lucide-react';
import { soundEffects } from '../../utils/audio';

interface DustbinQRCodeCardProps {
  bin: SmartBin;
  onScanAndDeposit?: (binCode: string) => void;
  variant?: 'card' | 'plate' | 'compact';
  onClose?: () => void;
}

/**
 * Deterministic PRNG to generate a visually unique, reproducible QR matrix
 * for each specific smart dustbin node code.
 */
function generateDeterministicQRMatrix(code: string, size = 17): boolean[][] {
  // Simple hash of code
  let hash = 0;
  for (let i = 0; i < code.length; i++) {
    hash = (hash << 5) - hash + code.charCodeAt(i);
    hash |= 0;
  }

  const matrix: boolean[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => false)
  );

  // Position Detection Patterns (Corners)
  const drawCorner = (startX: number, startY: number) => {
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        if (r === 0 || r === 4 || c === 0 || c === 4 || (r >= 1 && r <= 3 && c >= 1 && c <= 3 && (r === 2 && c === 2))) {
          matrix[startY + r][startX + c] = true;
        }
      }
    }
  };

  drawCorner(0, 0); // Top-left
  drawCorner(size - 5, 0); // Top-right
  drawCorner(0, size - 5); // Bottom-left

  // Timing lines
  for (let i = 5; i < size - 5; i++) {
    matrix[4][i] = i % 2 === 0;
    matrix[i][4] = i % 2 === 0;
  }

  // Pseudo-random data fill using seeded linear congruential generator
  let seed = Math.abs(hash) + 1;
  const nextRandom = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      // Don't overwrite corner markers
      const inTopLeft = r < 6 && c < 6;
      const inTopRight = r < 6 && c >= size - 6;
      const inBottomLeft = r >= size - 6 && c < 6;
      // Center logo area
      const inCenter = r >= 6 && r <= 10 && c >= 6 && c <= 10;

      if (!inTopLeft && !inTopRight && !inBottomLeft && !inCenter) {
        matrix[r][c] = nextRandom() > 0.48;
      }
    }
  }

  return matrix;
}

export const DustbinQRCodeCard: React.FC<DustbinQRCodeCardProps> = ({
  bin,
  onScanAndDeposit,
  variant = 'card',
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const matrix = useMemo(() => generateDeterministicQRMatrix(bin.code, 17), [bin.code]);
  const qrPayload = `greenpoints://deposit?bin=${bin.code}&id=${bin.id}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(qrPayload);
    setCopied(true);
    soundEffects.playScanBeep();
    setTimeout(() => setCopied(false), 2200);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    const svgElement = document.getElementById(`qr-svg-${bin.code}`);
    if (!svgElement) return;

    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgElement);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `GreenPoints-Plate-${bin.code}.svg`;
    link.click();
    URL.revokeObjectURL(url);
    soundEffects.playScanBeep();
  };

  // Compact Badge Variant
  if (variant === 'compact') {
    return (
      <div className="bg-white rounded-2xl p-3 border border-slate-200 shadow-sm flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-emerald-400 flex items-center justify-center p-1 shrink-0">
            <QrCode className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="font-mono font-black text-xs text-forest">{bin.code}</div>
            <div className="text-[11px] text-slate-600 truncate font-semibold">{bin.name}</div>
          </div>
        </div>

        {onScanAndDeposit && (
          <button
            type="button"
            onClick={() => onScanAndDeposit(bin.code)}
            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black shrink-0 transition-all active:scale-95 shadow-xs"
          >
            Scan & Deposit
          </button>
        )}
      </div>
    );
  }

  // Full Card or Printable Plate
  return (
    <div className="relative bg-white rounded-3xl sm:rounded-4xl p-4 sm:p-6 border-2 border-slate-900 shadow-xl overflow-hidden text-center flex flex-col justify-between max-w-sm sm:max-w-md mx-auto">
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 sm:top-4 sm:right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors z-10"
        >
          <X className="w-4 h-4 text-charcoal" />
        </button>
      )}

      {/* Official Header Strip */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-700 text-white text-[9px] sm:text-[10px] font-black uppercase tracking-wider mb-2 shadow-sm">
          <ShieldCheck className="w-3 h-3 text-emerald-300" />
          <span>Official Smart Dustbin Node Plate</span>
        </div>

        <h3 className="text-xl sm:text-3xl font-black text-slate-950 font-mono tracking-tight">
          {bin.code}
        </h3>
        <p className="text-xs font-bold text-slate-600 mt-0.5 max-w-xs mx-auto truncate px-2">
          {bin.name}
        </p>
        <p className="text-[10px] sm:text-[11px] text-slate-400 font-medium truncate flex items-center justify-center gap-1 mt-0.5 px-2">
          <Navigation className="w-3 h-3 text-slate-400 shrink-0" />
          <span className="truncate">{bin.locationName}</span>
        </p>

        {/* Dynamic Deterministic SVG QR Code */}
        <div className="my-3 sm:my-4 p-3 sm:p-4 bg-slate-50 border-2 border-slate-900 rounded-2xl inline-block shadow-inner relative group">
          <svg
            id={`qr-svg-${bin.code}`}
            className="w-36 h-36 sm:w-44 sm:h-44 mx-auto text-slate-950"
            viewBox="0 0 170 170"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* White background */}
            <rect width="170" height="170" fill="white" />

            {/* Matrix Data Cells */}
            {matrix.map((row, rIdx) =>
              row.map((cell, cIdx) => {
                if (!cell) return null;
                return (
                  <rect
                    key={`${rIdx}-${cIdx}`}
                    x={cIdx * 10}
                    y={rIdx * 10}
                    width="10"
                    height="10"
                    fill="#020617"
                  />
                );
              })
            )}

            {/* Center GreenPoints Eco Leaf Shield */}
            <rect x="60" y="60" width="50" height="50" rx="10" fill="#047857" stroke="white" strokeWidth="2" />
            <path
              d="M85 70C80 75 77 83 77 89C77 95 81 99 85 99C89 99 93 95 93 89C93 83 90 75 85 70Z"
              fill="white"
            />
            <path
              d="M85 80C83 83 81 87 81 90"
              stroke="#047857"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>

          <div className="absolute inset-x-2 bottom-1 text-[8px] sm:text-[9px] font-mono font-bold text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
            Token: {bin.code}
          </div>
        </div>

        {/* Instructions */}
        <div className="space-y-0.5 text-center max-w-xs mx-auto px-1">
          <div className="text-[11px] sm:text-xs font-black text-slate-900 uppercase tracking-wide">
            Scan with GreenPoints App
          </div>
          <p className="text-[10px] sm:text-[11px] text-slate-600 leading-snug">
            1. Scan QR &rarr; 2. Deposit waste &rarr; 3. Sensor verifies &rarr; 4. Earn GP!
          </p>
        </div>

        {/* GPS Coordinates & Node Info */}
        <div className="mt-2.5 sm:mt-3 py-1.5 sm:py-2 px-2.5 sm:px-3 bg-slate-100 rounded-xl text-[9px] sm:text-[10px] font-mono text-slate-600 flex items-center justify-between">
          <span>GPS: {bin.lat?.toFixed(4)}°N, {bin.lng?.toFixed(4)}°E</span>
          <span className="font-bold text-emerald-800">
            {bin.status !== 'Offline' ? '🟢 Ready' : '⚪ Offline'}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-slate-200 space-y-2">
        {onScanAndDeposit && (
          <button
            type="button"
            onClick={() => onScanAndDeposit(bin.code)}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs sm:text-sm rounded-xl shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Scan This Dustbin & Deposit Waste</span>
          </button>
        )}

        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="py-2 px-1 bg-slate-100 hover:bg-slate-200 text-charcoal rounded-xl text-[10px] sm:text-[11px] font-bold flex items-center justify-center gap-1 transition-colors"
          >
            <Copy className="w-3.5 h-3.5 text-slate-600" />
            <span>{copied ? 'Copied!' : 'Copy'}</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="py-2 px-1 bg-slate-100 hover:bg-slate-200 text-charcoal rounded-xl text-[10px] sm:text-[11px] font-bold flex items-center justify-center gap-1 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            <span>SVG</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="py-2 px-1 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-[10px] sm:text-[11px] font-bold flex items-center justify-center gap-1 transition-colors"
          >
            <Printer className="w-3.5 h-3.5 text-white" />
            <span>Print</span>
          </button>
        </div>
      </div>
    </div>
  );
};
