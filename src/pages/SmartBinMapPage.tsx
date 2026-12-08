import React, { useState, useEffect } from 'react';
import { Header } from '../components/layout/Header';
import { SmartBinMap } from '../components/map/SmartBinMap';
import { useEcoStore } from '../store/useEcoStore';
import { SmartBin } from '../types';
import { Link } from 'react-router-dom';
import { MapPin, Navigation, Activity, Battery, Thermometer, ExternalLink, QrCode } from 'lucide-react';
import { QRScannerModal } from '../components/scan/QRScannerModal';
import { AIVerifierModal } from '../components/scan/AIVerifierModal';
import { useLiveLocation } from '../hooks/useLiveLocation';
import { calculateDistanceKm } from '../utils/routeOptimizer';

export const SmartBinMapPage: React.FC = () => {
  const { smartBins } = useEcoStore();
  const { location: userLoc } = useLiveLocation();
  const [selectedBin, setSelectedBin] = useState<SmartBin>(smartBins[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [isAIVerifierOpen, setIsAIVerifierOpen] = useState(false);
  const [scannedBin, setScannedBin] = useState('GP-101');
  const [isMobile, setIsMobile] = useState(typeof window !== 'undefined' ? window.innerWidth < 640 : false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const distKm = selectedBin ? calculateDistanceKm(userLoc.latitude, userLoc.longitude, selectedBin.lat, selectedBin.lng) : 0;
  const distMeters = Math.round(distKm * 1000);
  const walkingMinutes = Math.max(1, Math.round((distKm / 4.8) * 60));

  const filteredBins = smartBins.filter(
    (b) =>
      b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.locationName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#F7FAF4] pb-28 sm:pb-16 selection:bg-emerald-200">
      <Header
        title="Smart Bin Live Map"
        subtitle="Explore 8,500+ solar IoT eco-stations with real-time fill & gas telemetry"
      />

      <main className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-4 sm:pt-6 space-y-5 sm:space-y-6">
        {/* Top Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4">
          <div className="w-full sm:w-80">
            <input
              type="text"
              placeholder="Search bin by code or street..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2.5 bg-white border border-sage rounded-2xl text-xs font-semibold text-charcoal focus:outline-none focus:border-forest shadow-sm"
            />
          </div>

          <button
            onClick={() => setIsQRModalOpen(true)}
            className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-forest to-emerald text-white rounded-2xl text-xs font-bold shadow-eco flex items-center justify-center gap-2 hover:scale-105 transition-all cursor-pointer"
          >
            <QrCode className="w-4 h-4" />
            <span>Scan Selected Bin QR</span>
          </button>
        </div>

        {/* Interactive Map */}
        <div className="grid lg:grid-cols-12 gap-5 sm:gap-6">
          <div className="lg:col-span-8">
            <SmartBinMap
              bins={filteredBins}
              onSelectBin={(bin) => setSelectedBin(bin)}
              height={isMobile ? '360px' : '580px'}
            />
          </div>

          {/* Right Floating Bin Telemetry Inspector */}
          <div className="lg:col-span-4 bg-white rounded-3xl sm:rounded-4xl p-5 sm:p-6 border border-sage/80 shadow-eco flex flex-col justify-between">
            {selectedBin ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div>
                    <span className="text-[10px] font-bold text-forest font-mono uppercase bg-emerald-50 px-2 py-0.5 rounded-full">
                      {selectedBin.code}
                    </span>
                    <h3 className="text-lg font-black text-charcoal mt-1">{selectedBin.name}</h3>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                      selectedBin.status === 'Collection Required'
                        ? 'bg-red-100 text-red-700 font-extrabold animate-pulse'
                        : selectedBin.status === 'Almost Full'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {selectedBin.status}
                  </span>
                </div>

                <p className="text-xs text-muted flex items-center gap-1.5">
                  <Navigation className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  {selectedBin.locationName}
                </p>

                {/* Live Distance & Walking ETA from User */}
                <div className="flex items-center justify-between bg-blue-50/90 border border-blue-200/90 rounded-2xl p-3 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold shadow-xs">
                      <Navigation className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[10px] text-blue-800 uppercase font-black tracking-wider block">Live Distance</span>
                      <span className="font-mono font-black text-blue-900 text-sm">
                        {distMeters < 1000 ? `${distMeters} m` : `${distKm} km`}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-blue-700 font-bold block">Walking ETA</span>
                    <span className="text-xs font-black text-blue-900">~{walkingMinutes} mins walk</span>
                  </div>
                </div>

                {/* Telemetry Grid */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <span className="text-[10px] text-muted block uppercase font-bold">Fill Level</span>
                    <span className="text-lg font-black text-charcoal font-mono">
                      {selectedBin.fillLevel}%
                    </span>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <span className="text-[10px] text-muted block uppercase font-bold">Temperature</span>
                    <span className="text-lg font-black text-blue-600 font-mono">
                      {selectedBin.temperature}°C
                    </span>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <span className="text-[10px] text-muted block uppercase font-bold">Solar Battery</span>
                    <span className="text-lg font-black text-amber-600 font-mono">
                      {selectedBin.battery}%
                    </span>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                    <span className="text-[10px] text-muted block uppercase font-bold">Gas Safety</span>
                    <span className="text-lg font-black text-emerald-700 font-mono">
                      {selectedBin.gasLevel}
                    </span>
                  </div>
                </div>

                {/* Compartment Fill Bars */}
                <div>
                  <h4 className="text-[11px] font-bold text-charcoal uppercase tracking-wider mb-2">
                    Compartment Capacities
                  </h4>
                  <div className="space-y-1.5">
                    {selectedBin.compartments.map((comp) => (
                      <div key={comp.category} className="text-xs">
                        <div className="flex justify-between text-[10px] text-muted font-bold mb-0.5">
                          <span>{comp.category}</span>
                          <span>{comp.currentFill}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              comp.currentFill >= 90
                                ? 'bg-red-500'
                                : comp.currentFill >= 80
                                ? 'bg-amber-400'
                                : 'bg-emerald-500'
                            }`}
                            style={{ width: `${comp.currentFill}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 text-muted text-xs">
                Select a marker on the map to view real-time telemetry.
              </div>
            )}

            {selectedBin && (
              <div className="pt-4 mt-4 border-t border-slate-100 space-y-2">
                <a
                  href={`https://www.google.com/maps/dir/?api=1&origin=${userLoc.latitude},${userLoc.longitude}&destination=${selectedBin.lat},${selectedBin.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black rounded-xl text-center flex items-center justify-center gap-1.5 transition-colors shadow-sm cursor-pointer"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Start Walking Directions ({distMeters < 1000 ? `${distMeters}m` : `${distKm}km`})</span>
                </a>
                <Link
                  to={`/smart-bins/${selectedBin.id}`}
                  className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-charcoal text-xs font-bold rounded-xl text-center flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>Detailed 24-Hour Telemetry Graphs</span>
                  <ExternalLink className="w-3.5 h-3.5 text-muted" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </main>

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
