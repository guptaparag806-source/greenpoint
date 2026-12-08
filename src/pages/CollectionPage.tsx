import React, { useState } from 'react';
import { Header } from '../components/layout/Header';
import { useEcoStore } from '../store/useEcoStore';
import { SmartBin } from '../types';
import { optimizeCollectionRoute, OptimizedRoutePlan, classifyBinUrgency } from '../utils/routeOptimizer';
import { useLiveLocation } from '../hooks/useLiveLocation';
import {
  Truck,
  Navigation,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Fuel,
  ArrowRight,
  TrendingDown,
  MapPin,
  RefreshCw,
  Flame,
  ShieldAlert,
  Locate
} from 'lucide-react';
import { soundEffects } from '../utils/audio';

export const CollectionPage: React.FC = () => {
  const { smartBins } = useEcoStore();
  const { location: userLoc, refreshLocation } = useLiveLocation();
  const [routePlan, setRoutePlan] = useState<OptimizedRoutePlan | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [taskStatuses, setTaskStatuses] = useState<{ [key: string]: string }>({
    'GP-103': 'In Transit',
    'GP-108': 'Assigned',
    'GP-112': 'Pending',
    'GP-118': 'Pending',
  });

  // Filter red bins (full or toxic gas) and yellow bins (filling up)
  const collectionCandidates = smartBins.filter((b) => {
    const urg = classifyBinUrgency(b);
    return urg.category === 'RED' || urg.category === 'YELLOW';
  });

  const toxicBins = smartBins.filter((b) => classifyBinUrgency(b).isToxicGas);

  const handleOptimizeRoute = () => {
    soundEffects.playScanBeep();
    setIsCalculating(true);

    setTimeout(() => {
      const plan = optimizeCollectionRoute(collectionCandidates, userLoc.latitude, userLoc.longitude);
      setRoutePlan(plan);
      setIsCalculating(false);
      soundEffects.playSuccess();
    }, 600);
  };

  const markCollected = (code: string) => {
    soundEffects.playSuccess();
    setTaskStatuses((prev) => ({ ...prev, [code]: 'Collected' }));
  };

  return (
    <div className="min-h-screen bg-[#F7FAF4] pb-16 selection:bg-emerald-200">
      <Header
        title="Smart Collection Management"
        subtitle="Automated municipal truck dispatch, priority routing, and fuel reduction matrix"
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* GPS ORIGIN & EMERGENCY TOXIC GAS ALERT BANNER */}
        <div className="flex flex-col gap-3">
          {/* Live Fleet GPS Origin Bar */}
          <div className="p-3.5 bg-white rounded-2xl border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-ping"></span>
              <span className="text-slate-500 font-bold uppercase tracking-wider text-[10px]">Fleet Truck Live GPS Origin:</span>
              <strong className="text-slate-900 font-bold">{userLoc.formattedAddress}</strong>
              <span className="text-[10px] font-mono text-slate-400">({userLoc.latitude.toFixed(4)}° N, {userLoc.longitude.toFixed(4)}° E)</span>
            </div>
            <button
              onClick={() => {
                soundEffects.playCoin();
                refreshLocation();
              }}
              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg font-bold text-[11px] text-slate-700 flex items-center gap-1 cursor-pointer"
            >
              <Locate className="w-3 h-3" />
              <span>Update GPS</span>
            </button>
          </div>

          {/* Toxic Gas Emergency Warning */}
          {toxicBins.length > 0 && (
            <div className="bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 text-white p-4 rounded-3xl shadow-lg flex items-center justify-between gap-3 text-xs font-bold animate-pulse">
              <div className="flex items-center gap-2.5">
                <Flame className="w-5 h-5 text-amber-300 animate-bounce shrink-0" />
                <div>
                  <div className="text-sm font-black uppercase tracking-wide">
                    ☣️ TOXIC GAS ALERT DETECTED ({toxicBins.length} STATIONS)
                  </div>
                  <div className="text-rose-100 font-medium text-[11px] mt-0.5">
                    Elevated volatile gas concentration at {toxicBins.map((b) => `${b.code} (${b.name})`).join(', ')}. Automated priority dispatch activated — collectors routed here first with hazard containment!
                  </div>
                </div>
              </div>
              <span className="bg-white/20 text-white text-[10px] font-mono font-black px-2.5 py-1 rounded-xl shrink-0">
                DISPATCH PRIORITY #1
              </span>
            </div>
          )}
        </div>

        {/* OPTIMIZE ROUTE HERO CALLOUT */}
        <div className="bg-gradient-to-r from-emerald-950 via-forest to-emerald-900 rounded-4xl p-6 sm:p-8 text-white shadow-2xl relative overflow-hidden">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-emerald-300 text-xs font-bold uppercase tracking-wider">
                <Truck className="w-4 h-4 text-emerald-400" />
                <span>AI Multi-Factor Dispatch Heuristic</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                OPTIMIZE COLLECTION ROUTING
              </h2>
              <p className="text-xs sm:text-sm text-emerald-200/80 max-w-lg leading-relaxed font-medium">
                Calculate the optimal Traveling Salesperson (TSP) path connecting {collectionCandidates.length} bins requiring emptying.
                {toxicBins.length > 0 && (
                  <strong className="block text-amber-300 mt-1 font-bold">
                    ⚠️ {toxicBins.length} hazardous toxic gas bins will be scheduled as Top Priority stops!
                  </strong>
                )}
              </p>
            </div>

            <button
              onClick={handleOptimizeRoute}
              disabled={isCalculating}
              className="w-full md:w-auto px-8 py-4 bg-gradient-to-r from-emerald-400 to-fresh hover:from-emerald-300 hover:to-fresh text-charcoal font-black text-sm rounded-2xl shadow-xl flex items-center justify-center gap-2 hover:scale-105 transition-all cursor-pointer"
            >
              {isCalculating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-charcoal" />
                  <span>Computing Optimal Path from Live GPS...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-charcoal" />
                  <span>Optimize Collection Route</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* OPTIMIZED ROUTE RESULTS (IF CALCULATED) */}
        {routePlan && (
          <div className="bg-white rounded-4xl p-6 sm:p-8 border border-sage/80 shadow-eco space-y-6 animate-in slide-in-from-top-4">
            <div className="flex flex-col sm:flex-row items-center justify-between pb-4 border-b border-slate-100 gap-2">
              <div>
                <span className="text-[10px] font-bold text-forest uppercase bg-emerald-50 px-2.5 py-1 rounded-full">
                  AI Solution Verified (From Live GPS)
                </span>
                <h3 className="text-xl font-black text-charcoal mt-1">Shortest Dispatch Route Plan</h3>
              </div>
              <div className="flex items-center gap-4 text-xs font-bold text-charcoal">
                <div className="flex items-center gap-1.5 text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl">
                  <Fuel className="w-4 h-4" />
                  <span>{routePlan.fuelSavedLiters} L Fuel Saved</span>
                </div>
                <div className="flex items-center gap-1.5 text-blue-700 bg-blue-50 px-3 py-1.5 rounded-xl">
                  <Clock className="w-4 h-4" />
                  <span>~{routePlan.estimatedMinutes} Mins Est.</span>
                </div>
              </div>
            </div>

            {/* Turn-by-Turn Dispatched Waypoints */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase text-muted tracking-wider">
                Turn-by-Turn Waypoints ({routePlan.stops.length} Bins)
              </h4>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {routePlan.stops.map((stop) => {
                  const isToxic = stop.urgency.isToxicGas;
                  const isRed = stop.urgency.category === 'RED';

                  return (
                    <div
                      key={stop.bin.id}
                      className={`p-4 rounded-3xl border relative transition-all ${
                        isToxic
                          ? 'bg-red-50/90 border-red-300 ring-2 ring-red-400'
                          : isRed
                          ? 'bg-rose-50/60 border-rose-200'
                          : 'bg-amber-50/60 border-amber-200'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className={`w-6 h-6 rounded-full text-white text-xs font-black flex items-center justify-center font-mono ${
                          isToxic ? 'bg-red-600' : 'bg-forest'
                        }`}>
                          {stop.order}
                        </span>
                        <div className="flex items-center gap-1">
                          {isToxic && (
                            <span className="text-[9px] font-black px-1.5 py-0.5 rounded-full bg-red-600 text-white animate-pulse">
                              ☣️ GAS
                            </span>
                          )}
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              isRed
                                ? 'bg-red-100 text-red-700'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {stop.bin.fillLevel}% Full
                          </span>
                        </div>
                      </div>

                      <div className="text-xs font-extrabold text-charcoal">{stop.bin.code}</div>
                      <div className="text-[11px] text-muted truncate mt-0.5">{stop.bin.locationName}</div>

                      <div className="mt-3 pt-2 border-t border-slate-200/60 text-[10px] text-slate-600 flex justify-between font-bold">
                        <span>+{stop.distanceFromPrevKm} KM</span>
                        <span className="text-forest">~{stop.estimatedFillKg} KG Payload</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* PRIORITY COLLECTION PIPELINE TABLE */}
        <div className="bg-white rounded-4xl p-6 sm:p-8 border border-sage/80 shadow-eco">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
            <div>
              <h3 className="text-lg font-black text-charcoal">Critical Smart Bins Queue</h3>
              <p className="text-xs text-muted">Bins approaching or exceeding operational fill capacity</p>
            </div>
            <span className="text-xs font-mono font-bold text-red-600 bg-red-50 px-3 py-1 rounded-xl">
              {collectionCandidates.length} Priority Targets
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 uppercase text-muted font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3">Priority</th>
                  <th className="p-3">Bin Node</th>
                  <th className="p-3">Location</th>
                  <th className="p-3">Fill Capacity</th>
                  <th className="p-3">Gas Status</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {collectionCandidates.map((bin: SmartBin) => {
                  const urg = classifyBinUrgency(bin);
                  const status = taskStatuses[bin.code] || (urg.category === 'RED' ? 'Pending' : 'Assigned');
                  const isToxic = urg.isToxicGas;

                  return (
                    <tr key={bin.id} className="hover:bg-slate-50/80">
                      <td className="p-3">
                        {isToxic ? (
                          <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-red-600 text-white animate-pulse">
                            ☣️ TOXIC HAZARD
                          </span>
                        ) : urg.category === 'RED' ? (
                          <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-red-100 text-red-700">
                            🔴 RED (FULL)
                          </span>
                        ) : (
                          <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                            🟡 YELLOW (FILLED)
                          </span>
                        )}
                      </td>
                      <td className="p-3 font-mono font-bold text-forest">{bin.code}</td>
                      <td className="p-3 font-semibold text-charcoal">{bin.locationName}</td>
                      <td className="p-3">
                        <span className="font-mono font-black text-charcoal">{bin.fillLevel}%</span>
                      </td>
                      <td className="p-3">
                        <span className={`text-[10px] font-bold ${isToxic ? 'text-red-600 font-black' : 'text-slate-600'}`}>
                          {bin.gasLevel}
                        </span>
                      </td>
                      <td className="p-3">
                        <span
                          className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                            status === 'Collected'
                              ? 'bg-emerald-100 text-emerald-800'
                              : status === 'In Transit'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {status}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        {status !== 'Collected' ? (
                          <button
                            onClick={() => markCollected(bin.code)}
                            className="px-3 py-1.5 bg-forest hover:bg-forest-light text-white text-[11px] font-bold rounded-xl shadow-sm transition-colors"
                          >
                            Mark Collected
                          </button>
                        ) : (
                          <span className="text-[11px] text-emerald-600 font-bold">Done ✓</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};
