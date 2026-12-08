import React, { useState } from 'react';
import { Header } from '../components/layout/Header';
import { useEcoStore } from '../store/useEcoStore';
import { Link } from 'react-router-dom';
import {
  Trash2,
  Navigation,
  CheckCircle2,
  AlertTriangle,
  QrCode,
  Search,
  Filter,
  Coins,
  Shield,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  MapPin,
  Clock
} from 'lucide-react';
import { QRScannerModal } from '../components/scan/QRScannerModal';
import { AIVerifierModal } from '../components/scan/AIVerifierModal';
import { SmartDisposalModal } from '../components/scan/SmartDisposalModal';
import { DustbinQRCodeCard } from '../components/bins/DustbinQRCodeCard';
import { SmartBin } from '../types';
import { canViewRawTelemetry, getPublicBinInfo, getRoleBadge } from '../utils/rbac';
import { useLiveLocation } from '../hooks/useLiveLocation';
import { calculateDistanceKm } from '../utils/routeOptimizer';

export const SmartBinsListPage: React.FC = () => {
  const { smartBins, user } = useEcoStore();
  const { location: userLoc } = useLiveLocation();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState<'DISTANCE' | 'FILL' | 'NAME'>('DISTANCE');
  const [distanceFilter, setDistanceFilter] = useState<'ALL' | '1KM' | '3KM'>('ALL');
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [isAIVerifierOpen, setIsAIVerifierOpen] = useState(false);
  const [isSmartDisposalOpen, setIsSmartDisposalOpen] = useState(false);
  const [scannedBin, setScannedBin] = useState('GP-101');
  const [qrModalBin, setQrModalBin] = useState<SmartBin | null>(null);

  const isAuthorized = canViewRawTelemetry(user.role);
  const roleBadge = getRoleBadge(user.role);

  const binsWithDistance = smartBins.map((bin) => {
    const distKm = calculateDistanceKm(userLoc.latitude, userLoc.longitude, bin.lat, bin.lng);
    const distMeters = Math.round(distKm * 1000);
    const walkingMinutes = Math.max(1, Math.round((distKm / 4.8) * 60));
    return {
      ...bin,
      distKm,
      distMeters,
      formattedDistance: distMeters < 1000 ? `${distMeters} m` : `${distKm} km`,
      walkingMinutes,
    };
  });

  const filtered = binsWithDistance
    .filter((b) => {
      const matchesSearch =
        b.name.toLowerCase().includes(search.toLowerCase()) ||
        b.code.toLowerCase().includes(search.toLowerCase()) ||
        b.locationName.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' || b.status === statusFilter;
      const matchesDistance =
        distanceFilter === 'ALL'
          ? true
          : distanceFilter === '1KM'
          ? b.distKm <= 1.0
          : b.distKm <= 3.0;
      return matchesSearch && matchesStatus && matchesDistance;
    })
    .sort((a, b) => {
      if (sortBy === 'DISTANCE') return a.distMeters - b.distMeters;
      if (sortBy === 'FILL') return a.fillLevel - b.fillLevel;
      return a.name.localeCompare(b.name);
    });

  return (
    <div className="min-h-screen bg-canvas pb-28 sm:pb-16 selection:bg-emerald-200">
      <Header
        title="Public EcoStations Directory"
        subtitle="Find clean recycling bins, view availability, and earn GreenPoints"
      />

      <main className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-4 sm:pt-6 space-y-5 sm:space-y-6">
        {/* AUTHORIZED OPERATOR PERSPECTIVE BANNER */}
        {isAuthorized && (
          <div className="bg-gradient-to-r from-blue-900 to-indigo-950 rounded-2xl sm:rounded-3xl p-4 sm:p-5 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-2 border-blue-700">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/15 flex items-center justify-center border border-white/20 shrink-0">
                <ShieldCheck className="w-5 h-5 text-blue-200" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black uppercase tracking-wider text-blue-200">
                    Municipal Security Clearance Active ({roleBadge.label})
                  </span>
                </div>
                <p className="text-xs text-slate-200 font-medium mt-0.5 leading-relaxed">
                  Raw sensor diagnostics, gas PPM, and collection dispatch are protected in the Authorized Monitoring Command.
                </p>
              </div>
            </div>

            <Link
              to="/admin/monitoring"
              className="px-4 py-2 bg-blue-400 hover:bg-blue-300 text-slate-950 text-xs font-black rounded-xl shadow-sm transition-all flex items-center justify-center gap-1.5 shrink-0 w-full sm:w-auto border border-white"
            >
              <span>Open Authorized Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* CONTROLS & SEARCH */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 sm:gap-4">
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full md:w-auto">
            <div className="relative col-span-2 sm:flex-1 sm:w-64">
              <Search className="w-4 h-4 text-slate-600 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="Search by ID or street..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white border-2 border-slate-300 rounded-2xl text-xs font-bold text-slate-950 placeholder:text-slate-500 focus:outline-none focus:border-forest shadow-sm"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-white border-2 border-slate-300 rounded-2xl px-2.5 sm:px-3 py-2 sm:py-2.5 text-xs font-black text-slate-950 focus:outline-none shadow-sm cursor-pointer"
            >
              <option value="DISTANCE">📍 Nearest (GPS)</option>
              <option value="FILL">⚡ Cleanest First</option>
              <option value="NAME">🔤 Name (A-Z)</option>
            </select>

            <select
              value={distanceFilter}
              onChange={(e) => setDistanceFilter(e.target.value as any)}
              className="bg-white border-2 border-slate-300 rounded-2xl px-2.5 sm:px-3 py-2 sm:py-2.5 text-xs font-black text-slate-950 focus:outline-none shadow-sm cursor-pointer"
            >
              <option value="ALL">All Distances</option>
              <option value="1KM">⚡ &lt; 1 KM</option>
              <option value="3KM">🚲 &lt; 3 KM</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="col-span-2 sm:col-span-1 bg-white border-2 border-slate-300 rounded-2xl px-2.5 sm:px-3 py-2 sm:py-2.5 text-xs font-black text-slate-950 focus:outline-none shadow-sm cursor-pointer"
            >
              <option value="ALL">All Bins ({smartBins.length})</option>
              <option value="Healthy">Available Only</option>
              <option value="Almost Full">Almost Full</option>
              <option value="Collection Required">Full / Busy</option>
            </select>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <Link
              to="/map"
              className="flex-1 md:flex-initial px-4 py-2.5 bg-white border-2 border-slate-300 hover:border-slate-400 text-slate-950 rounded-2xl text-xs font-black shadow-sm transition-colors flex items-center justify-center gap-1.5"
            >
              <MapPin className="w-3.5 h-3.5 text-forest" />
              <span>View Map</span>
            </Link>
            <button
              onClick={() => setIsQRModalOpen(true)}
              className="flex-1 md:flex-initial px-4 sm:px-5 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-2xl text-xs font-black shadow-eco flex items-center justify-center gap-1.5 hover:scale-105 transition-all cursor-pointer border border-emerald-900"
            >
              <QrCode className="w-4 h-4" />
              <span>Scan Nearest Bin</span>
            </button>
          </div>
        </div>

        {/* CLEAN CITIZEN BIN CARDS (No raw sensor noise!) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((bin) => {
            const publicInfo = getPublicBinInfo(bin, 'GP-101 (Metro Plaza)');
            return (
              <div
                key={bin.id}
                className="bg-white rounded-3xl p-5 border-2 border-slate-300 shadow-sm hover:shadow-soft hover:border-emerald-600 transition-all group flex flex-col justify-between"
              >
                <div>
                  {/* Header Badges */}
                  <div className="flex items-center justify-between pb-3 border-b-2 border-slate-200 mb-3">
                    <span className="font-mono text-xs font-black text-emerald-950 bg-emerald-100 px-2.5 py-1 rounded-xl border-2 border-emerald-500">
                      {bin.code}
                    </span>
                    <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border-2 ${publicInfo.statusBg}`}>
                      {publicInfo.binStatus}
                    </span>
                  </div>

                  {/* Name & Street Location */}
                  <h3 className="text-sm font-black text-slate-950">{bin.name}</h3>
                  <p className="text-xs text-slate-700 font-bold mt-1 flex items-center gap-1">
                    <Navigation className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span className="truncate">{bin.locationName}</span>
                  </p>

                  {/* Clean Collection Status Indicator */}
                  <div className="mt-3.5 p-2.5 rounded-2xl bg-slate-100 border-2 border-slate-300 flex items-center justify-between text-xs font-black">
                    <span className="text-slate-800 text-[11px] flex items-center gap-1 font-bold">
                      <Clock className="w-3.5 h-3.5 text-slate-700" />
                      <span>Collection Status:</span>
                    </span>
                    <span className={`text-[11px] font-black ${
                      publicInfo.collectionStatus === 'Collection Required'
                        ? 'text-red-700'
                        : publicInfo.collectionStatus === 'Scheduled Today'
                        ? 'text-amber-800'
                        : 'text-emerald-800'
                    }`}>
                      {publicInfo.collectionStatus}
                    </span>
                  </div>

                  {/* Actual Distance from User GPS */}
                  <div className="mt-2.5 p-2.5 rounded-2xl bg-blue-50/90 border-2 border-blue-200 flex items-center justify-between text-xs font-black">
                    <span className="text-blue-900 text-[11px] flex items-center gap-1.5 font-extrabold">
                      <Navigation className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span>Actual Distance:</span>
                    </span>
                    <span className="font-mono font-black text-blue-700">
                      {bin.formattedDistance} (~{bin.walkingMinutes} min walk)
                    </span>
                  </div>

                  {/* Actionable Safety / Status Message */}
                  <div className={`mt-2.5 p-2.5 rounded-2xl border-2 text-xs font-bold leading-relaxed ${
                    publicInfo.binStatus === 'Full'
                      ? 'bg-red-100 border-red-400 text-red-950'
                      : publicInfo.binStatus === 'Almost Full'
                      ? 'bg-amber-100 border-amber-400 text-amber-950'
                      : 'bg-emerald-100 border-emerald-400 text-emerald-950'
                  }`}>
                    {publicInfo.safetyMessage}
                  </div>

                  {/* GreenPoints Reward Incentive Banner */}
                  <div className="mt-2.5 flex items-center justify-between text-xs font-black text-slate-950 bg-amber-100 p-2 rounded-xl border-2 border-amber-300">
                    <span className="text-amber-950 flex items-center gap-1 text-[11px]">
                      <Coins className="w-3.5 h-3.5 text-amber-700" />
                      <span>Earn per Verified Deposit:</span>
                    </span>
                    <span className="font-mono font-black text-amber-900">+{publicInfo.greenPointsAward} GP</span>
                  </div>
                </div>

                {/* Footer Action */}
                <div className="mt-4 pt-3 border-t-2 border-slate-200 flex flex-wrap items-center justify-between gap-2">
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&origin=${userLoc.latitude},${userLoc.longitude}&destination=${bin.lat},${bin.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-800 text-xs font-black rounded-xl border border-blue-200 transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Route</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => setQrModalBin(bin)}
                    className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black rounded-xl border border-slate-300 transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    <QrCode className="w-3.5 h-3.5 text-forest" />
                    <span>View QR</span>
                  </button>

                  {publicInfo.isAvailableForDeposit ? (
                    <button
                      type="button"
                      onClick={() => {
                        setScannedBin(bin.code);
                        setIsSmartDisposalOpen(true);
                      }}
                      className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-black rounded-xl shadow-xs transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Deposit</span>
                    </button>
                  ) : (
                    <Link
                      to="/map"
                      className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-950 text-xs font-black rounded-xl transition-colors border border-slate-300"
                    >
                      Find Safe Bin
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* DUSTBIN QR CODE MODAL */}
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
                setQrModalBin(null);
                setScannedBin(code);
                setIsSmartDisposalOpen(true);
              }}
            />
          </div>
        </div>
      )}

      {/* SMART DISPOSAL REWARD VERIFICATION MODAL */}
      <SmartDisposalModal
        isOpen={isSmartDisposalOpen}
        onClose={() => setIsSmartDisposalOpen(false)}
        initialBinCode={scannedBin}
      />

      {/* MODALS */}
      <QRScannerModal
        isOpen={isQRModalOpen}
        onClose={() => setIsQRModalOpen(false)}
        onBinScanned={(code) => {
          setScannedBin(code);
          setIsSmartDisposalOpen(true);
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
