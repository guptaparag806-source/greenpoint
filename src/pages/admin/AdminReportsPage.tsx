import React, { useState } from 'react';
import { Header } from '../../components/layout/Header';
import { useEcoStore } from '../../store/useEcoStore';
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  MapPin,
  Sparkles,
  Building2,
  Clock,
  Send,
  Award,
  ShieldCheck,
  Edit3,
  Filter,
  Check,
  FileCheck2,
  Truck
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { WasteReport } from '../../types';
import { soundEffects } from '../../utils/audio';

const ACTION_PRESETS = [
  'Sanitation Truck ST-402 Dispatched • Area cleared and disinfected',
  'Rapid Action Sanitation Crew deployed • Roadside litter removed',
  'Smart Bin ultrasonic & gas sensor inspected and serviced by field technician',
  'Eco-Enforcement Officer issued notice to nearby commercial vendor; area cleared',
  'Chamber mechanical lid mechanism and hinge serviced',
  'Scheduled for routine weekly neighborhood collection'
];

export const AdminReportsPage: React.FC = () => {
  const { reports, respondToWasteReport, user } = useEcoStore();
  const [filter, setFilter] = useState<'all' | 'pending' | 'verified'>('all');

  // Local form state for responding to reports
  const [selectedPresets, setSelectedPresets] = useState<{ [reportId: string]: string }>({});
  const [customMessages, setCustomMessages] = useState<{ [reportId: string]: string }>({});
  const [officerNames, setOfficerNames] = useState<{ [reportId: string]: string }>({});
  const [successNotifs, setSuccessNotifs] = useState<{ [reportId: string]: string }>({});

  const defaultOfficer = `${user.name || 'Dr. Radhakrishnan'} (${user.role || 'Admin'})`;

  const getSelectedPreset = (reportId: string) => selectedPresets[reportId] || ACTION_PRESETS[0];
  const getCustomMessage = (reportId: string, defaultPreset: string) => {
    if (customMessages[reportId] !== undefined) return customMessages[reportId];
    return `Citizen Report Verified. Thank you for reporting this issue. Our municipal field team has verified the site and executed: "${defaultPreset}". +20 GreenPoints have been credited to your citizen wallet.`;
  };
  const getOfficerName = (reportId: string) => officerNames[reportId] || defaultOfficer;

  const handleSelectPreset = (reportId: string, preset: string) => {
    setSelectedPresets((prev) => ({ ...prev, [reportId]: preset }));
    setCustomMessages((prev) => ({
      ...prev,
      [reportId]: `Citizen Report Verified. Thank you for reporting this issue. Our municipal field team has verified the site and executed: "${preset}". +20 GreenPoints have been credited to your citizen wallet.`
    }));
  };

  const handleApprove = (r: WasteReport) => {
    const preset = getSelectedPreset(r.id);
    const message = getCustomMessage(r.id, preset);
    const officer = getOfficerName(r.id);

    soundEffects.playCoin();
    respondToWasteReport(r.id, true, message, preset);

    setSuccessNotifs((prev) => ({
      ...prev,
      [r.id]: '✅ Official response dispatched! +20 GP credited to citizen wallet.'
    }));

    setTimeout(() => {
      setSuccessNotifs((prev) => {
        const copy = { ...prev };
        delete copy[r.id];
        return copy;
      });
    }, 4000);
  };

  const handleReject = (r: WasteReport) => {
    const officer = getOfficerName(r.id);
    const reason =
      customMessages[r.id] ||
      'Municipal field team inspected this location, but no active overflow or obstruction was observed. Report closed.';

    soundEffects.playCoin();
    respondToWasteReport(r.id, false, reason, 'Rejected - Insufficient Evidence on Site');

    setSuccessNotifs((prev) => ({
      ...prev,
      [r.id]: '❌ Report rejected and citizen notified with reason.'
    }));

    setTimeout(() => {
      setSuccessNotifs((prev) => {
        const copy = { ...prev };
        delete copy[r.id];
        return copy;
      });
    }, 4000);
  };

  const filteredReports = reports.filter((r) => {
    if (filter === 'pending') return r.status === 'Pending';
    if (filter === 'verified') return r.status === 'Verified';
    return true;
  });

  const pendingCount = reports.filter((r) => r.status === 'Pending').length;
  const verifiedCount = reports.filter((r) => r.status === 'Verified').length;

  return (
    <div className="min-h-screen bg-[#F7FAF4] dark:bg-black text-slate-950 dark:text-slate-100 pb-20 selection:bg-emerald-200">
      <Header
        title="Admin • Citizen Waste Report Verification"
        subtitle="Review community field reports, inspect geotagged photos, dispatch field crews, and issue official responses"
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Navigation & Controls */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border-2 border-slate-200 dark:border-slate-800 shadow-soft-xs">
          <Link
            to="/admin"
            className="inline-flex items-center gap-2 text-xs font-black text-slate-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Municipal Overview</span>
          </Link>

          {/* Filter tabs */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black border-2 transition-all cursor-pointer ${
                filter === 'all'
                  ? 'bg-slate-950 text-white border-slate-950 dark:bg-white dark:text-slate-950'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              All Reports ({reports.length})
            </button>
            <button
              onClick={() => setFilter('pending')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black border-2 transition-all cursor-pointer ${
                filter === 'pending'
                  ? 'bg-amber-500 text-white border-amber-600'
                  : 'bg-amber-100 dark:bg-amber-950/60 text-amber-950 dark:text-amber-300 border-amber-300 dark:border-amber-800'
              }`}
            >
              Pending ({pendingCount})
            </button>
            <button
              onClick={() => setFilter('verified')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black border-2 transition-all cursor-pointer ${
                filter === 'verified'
                  ? 'bg-emerald-600 text-white border-emerald-700'
                  : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-950 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
              }`}
            >
              Resolved ({verifiedCount})
            </button>
          </div>
        </div>

        {/* Reports Grid */}
        <div className="grid lg:grid-cols-2 gap-6">
          {filteredReports.map((r) => {
            const isPending = r.status === 'Pending';
            const isVerified = r.status === 'Verified';
            const currentPreset = getSelectedPreset(r.id);
            const currentMessage = getCustomMessage(r.id, currentPreset);
            const currentOfficer = getOfficerName(r.id);
            const notif = successNotifs[r.id];

            return (
              <div
                key={r.id}
                className="bg-white dark:bg-slate-900 rounded-3xl p-6 border-2 border-slate-200 dark:border-slate-800 shadow-soft-sm flex flex-col justify-between space-y-5"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b-2 border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-200 border border-slate-300 dark:border-slate-700">
                        {r.issueType}
                      </span>
                      <span
                        className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                          r.severity === 'Critical' || r.severity === 'High'
                            ? 'bg-red-100 text-red-950 dark:bg-red-950/80 dark:text-red-300 border border-red-400'
                            : 'bg-amber-100 text-amber-950 dark:bg-amber-950/80 dark:text-amber-300 border border-amber-400'
                        }`}
                      >
                        {r.severity} Severity
                      </span>
                    </div>

                    <span
                      className={`text-xs font-black px-3 py-1 rounded-full border-2 ${
                        isVerified
                          ? 'bg-emerald-100 text-emerald-950 dark:bg-emerald-950/80 dark:text-emerald-300 border-emerald-500'
                          : isPending
                          ? 'bg-amber-100 text-amber-950 dark:bg-amber-950/80 dark:text-amber-300 border-amber-500'
                          : 'bg-rose-100 text-rose-950 dark:bg-rose-950/80 dark:text-rose-300 border-rose-500'
                      }`}
                    >
                      {r.status === 'Verified' ? '✅ Verified & Responded' : r.status}
                    </span>
                  </div>

                  {/* Incident Summary */}
                  <div className="mt-3 space-y-2">
                    <h4 className="text-base font-black text-slate-950 dark:text-white flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                      <span>{r.locationName}</span>
                    </h4>
                    <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
                      {r.description}
                    </p>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                      Reported by: <strong className="text-slate-900 dark:text-slate-200">{r.userName || 'Citizen'}</strong> • {r.createdAt} • GPS: {r.lat.toFixed(4)}°N, {r.lng.toFixed(4)}°E
                    </div>
                  </div>

                  {/* Geotagged Photo Preview */}
                  {r.photoUrl && (
                    <div className="mt-3 rounded-2xl overflow-hidden h-44 border-2 border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950">
                      <img
                        src={r.photoUrl}
                        alt="Citizen proof"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  {/* Success banner if just responded */}
                  {notif && (
                    <div className="mt-3 p-3 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 border-2 border-emerald-500 text-emerald-950 dark:text-emerald-200 text-xs font-black animate-in fade-in">
                      {notif}
                    </div>
                  )}

                  {/* ALREADY RESPONDED SECTION */}
                  {r.adminResponse && (
                    <div className="mt-4 p-4 rounded-2xl bg-emerald-50/90 dark:bg-emerald-950/40 border-2 border-emerald-500 dark:border-emerald-700 space-y-2 text-xs">
                      <div className="flex items-center justify-between font-black text-emerald-950 dark:text-emerald-200 border-b border-emerald-200 dark:border-emerald-800 pb-1.5">
                        <div className="flex items-center gap-1.5">
                          <Building2 className="w-4 h-4" />
                          <span>Official Response Dispatched</span>
                        </div>
                        <span className="text-[10px] font-mono text-emerald-800 dark:text-emerald-400">
                          {r.respondedAt || 'Recently'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400">
                        Officer: <strong className="text-slate-900 dark:text-slate-100">{r.respondedBy || defaultOfficer}</strong>
                      </div>
                      {r.actionTaken && (
                        <div className="font-bold text-emerald-900 dark:text-emerald-300">
                          🛠️ Action: {r.actionTaken}
                        </div>
                      )}
                      <div className="bg-white/90 dark:bg-slate-900 p-2.5 rounded-xl border border-emerald-200 dark:border-emerald-800 text-slate-800 dark:text-slate-200 italic">
                        "{r.adminResponse}"
                      </div>
                    </div>
                  )}
                </div>

                {/* OFFICIAL RESPONSE ACTION FORM (ONLY ADMIN CAN RESPOND) */}
                <div className="pt-4 border-t-2 border-slate-100 dark:border-slate-800 space-y-3">
                  <div className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-slate-200 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                      <span>Compose Municipal Response to Citizen</span>
                    </span>
                    <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-mono">
                      Clearance: {user.role || 'Admin'}
                    </span>
                  </div>

                  {/* Rapid Presets */}
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 block mb-1">
                      Select Action Taken Preset:
                    </label>
                    <select
                      value={currentPreset}
                      onChange={(e) => handleSelectPreset(r.id, e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-950 border-2 border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-950 dark:text-white focus:outline-none focus:border-emerald-600"
                    >
                      {ACTION_PRESETS.map((p, idx) => (
                        <option key={idx} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Custom Message to Citizen */}
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 block mb-1">
                      Official Statement (Visible to Citizen):
                    </label>
                    <textarea
                      rows={2}
                      value={currentMessage}
                      onChange={(e) =>
                        setCustomMessages((prev) => ({ ...prev, [r.id]: e.target.value }))
                      }
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border-2 border-slate-300 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-950 dark:text-white focus:outline-none focus:border-emerald-600"
                      placeholder="Enter official statement sent to the citizen..."
                    />
                  </div>

                  {/* Responding Officer */}
                  <div className="flex items-center gap-2">
                    <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 shrink-0">
                      Officer:
                    </label>
                    <input
                      type="text"
                      value={currentOfficer}
                      onChange={(e) =>
                        setOfficerNames((prev) => ({ ...prev, [r.id]: e.target.value }))
                      }
                      className="flex-1 px-2.5 py-1 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-xs font-semibold text-slate-950 dark:text-white"
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => handleApprove(r)}
                      className="flex-1 py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs rounded-xl shadow-soft transition-all flex items-center justify-center gap-2 cursor-pointer border border-emerald-800"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Approve & Dispatch +20 GP</span>
                    </button>
                    <button
                      onClick={() => handleReject(r)}
                      className="px-4 py-3 bg-slate-100 hover:bg-rose-100 text-rose-700 font-black text-xs rounded-xl border border-slate-300 hover:border-rose-400 transition-all cursor-pointer"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
};
