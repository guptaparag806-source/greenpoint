import React, { useState } from 'react';
import { Header } from '../components/layout/Header';
import { useEcoStore } from '../store/useEcoStore';
import {
  AlertTriangle,
  Camera,
  MapPin,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Building2,
  Clock,
  Award,
  Info,
  ChevronRight,
  XCircle,
  FileText
} from 'lucide-react';
import { WasteReport } from '../types';
import { soundEffects } from '../utils/audio';

export const WasteReportingPage: React.FC = () => {
  const { submitWasteReport, reports, user } = useEcoStore();
  const [issueType, setIssueType] = useState<WasteReport['issueType']>('Overflowing bin');
  const [locationName, setLocationName] = useState('Cubbon Park Metro Promenade, Bengaluru');
  const [description, setDescription] = useState('Smart Bin GP-101 has litter piling around the base after the Sunday flower show.');
  const [severity, setSeverity] = useState<WasteReport['severity']>('High');
  const [photoUrl, setPhotoUrl] = useState('https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?auto=format&fit=crop&w=800&q=80');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    soundEffects.playCoin();
    submitWasteReport({
      issueType,
      locationName,
      lat: 12.9763,
      lng: 77.5929,
      description,
      photoUrl,
      severity,
    });
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 4000);
  };

  const pendingReportsCount = reports.filter((r) => r.status === 'Pending').length;
  const verifiedReportsCount = reports.filter((r) => r.status === 'Verified').length;

  return (
    <div className="min-h-screen bg-[#F7FAF4] dark:bg-black text-slate-950 dark:text-slate-100 pb-20 selection:bg-emerald-200">
      <Header
        title="Report Waste Issue"
        subtitle="Flag overflowing bins or illegal dumping to municipal authorities • Receive official response"
      />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
        {/* Top Info Banner for Citizens */}
        <div className="bg-emerald-900 text-white rounded-3xl p-5 sm:p-6 shadow-xl border-2 border-emerald-700 relative overflow-hidden">
          <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-800 text-emerald-200 text-[10px] font-black uppercase tracking-wider border border-emerald-600">
                <Building2 className="w-3.5 h-3.5" />
                <span>Municipal Citizen Care Hotline</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white">
                BBMP Solid Waste Management Response Cell
              </h2>
              <p className="text-xs sm:text-sm text-emerald-100 max-w-xl leading-relaxed font-medium">
                Submit waste overflow incidents with geotagged photo evidence. Every report is audited by authorized municipal operators. You will receive an official administrative action update and <strong className="text-amber-300 font-black">+20 GreenPoints</strong> upon verified resolution.
              </p>
            </div>

            <div className="flex sm:flex-col items-center sm:items-end gap-2 shrink-0 bg-emerald-950/60 p-3 rounded-2xl border border-emerald-700/50">
              <div className="text-[10px] font-black uppercase tracking-wider text-emerald-300">
                Community Bounty
              </div>
              <div className="flex items-center gap-1.5 text-amber-300 font-black text-lg">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <span>+20 GP</span>
              </div>
              <div className="text-[10px] text-emerald-200">Per verified incident</div>
            </div>
          </div>
        </div>

        {/* Report Submission Form Card */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border-2 border-slate-200 dark:border-slate-800 shadow-soft-sm">
          <div className="flex items-center justify-between pb-4 border-b-2 border-slate-100 dark:border-slate-800 mb-6">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-900 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-300 dark:border-emerald-800">
                New Incident Submission
              </span>
              <h3 className="text-xl font-black text-slate-950 dark:text-white mt-2">
                FILE A CITIZEN WASTE REPORT
              </h3>
            </div>
            <div className="text-right hidden sm:block">
              <span className="text-xs font-black text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700">
                Logged in as: <span className="text-emerald-700 dark:text-emerald-400 font-black">{user.name}</span>
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-slate-200 block mb-1.5">
                  Issue Category *
                </label>
                <select
                  value={issueType}
                  onChange={(e) => setIssueType(e.target.value as WasteReport['issueType'])}
                  className="w-full bg-slate-50 dark:bg-slate-950 border-2 border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-950 dark:text-white focus:outline-none focus:border-emerald-600"
                >
                  <option value="Overflowing bin">Overflowing Smart Bin (GP-101 / GP-104)</option>
                  <option value="Illegal dumping">Illegal Sidewalk / Alley Dumping</option>
                  <option value="Damaged bin">Damaged Sensor / Solar / Lid Hardware</option>
                  <option value="Pollution">Public Park / Waterway Litter Hotspot</option>
                  <option value="Waste hotspot">Hazardous Electronic / Battery Waste</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-slate-200 block mb-1.5">
                  Severity Urgency Level *
                </label>
                <select
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value as WasteReport['severity'])}
                  className="w-full bg-slate-50 dark:bg-slate-950 border-2 border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-950 dark:text-white focus:outline-none focus:border-emerald-600"
                >
                  <option value="Low">Low – Non-urgent aesthetic litter</option>
                  <option value="Medium">Medium – Needs scheduled clearing within 24h</option>
                  <option value="High">High – Severe pedestrian blockage or odor</option>
                  <option value="Critical">Critical – Hazardous chemicals or health risk</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-slate-200 block mb-1.5">
                Exact Incident Location / Landmark *
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-emerald-700 dark:text-emerald-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  value={locationName}
                  onChange={(e) => setLocationName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-950 border-2 border-slate-300 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-950 dark:text-white focus:outline-none focus:border-emerald-600"
                  placeholder="e.g. Metro Station Exit 2, MG Road, Bengaluru"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-slate-200 block mb-1.5">
                Incident Description & Observations *
              </label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border-2 border-slate-300 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-950 dark:text-white focus:outline-none focus:border-emerald-600"
                placeholder="Describe what you observed (e.g. bin chamber full, bags piled on sidewalk)..."
              />
            </div>

            {/* Photo Attachment preview */}
            <div>
              <label className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-slate-200 block mb-1.5">
                Geotagged Photographic Proof (Attached)
              </label>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-3 bg-slate-50 dark:bg-slate-950 border-2 border-slate-300 dark:border-slate-700 rounded-2xl">
                <img
                  src={photoUrl}
                  alt="Report evidence"
                  className="w-full sm:w-28 h-20 object-cover rounded-xl border-2 border-slate-300 dark:border-slate-700 shadow-sm"
                />
                <div className="flex-1 text-xs space-y-1">
                  <div className="font-black text-slate-950 dark:text-white flex items-center gap-1.5">
                    <Camera className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
                    <span>GPS Metadata Verified: Lat 12.9763° N, Lng 77.5929° E</span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                    Photo timestamped and geotagged. Evidence is forwarded directly to municipal dispatchers for field verification.
                  </p>
                </div>
              </div>
            </div>

            {submitted ? (
              <div className="w-full py-4 px-6 bg-emerald-100 dark:bg-emerald-950/80 border-2 border-emerald-500 text-emerald-950 dark:text-emerald-200 font-black text-sm rounded-2xl text-center flex items-center justify-center gap-2 shadow-sm animate-in zoom-in-95">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span>Report Submitted to Municipal Dispatch! You will receive an official response once reviewed.</span>
              </div>
            ) : (
              <button
                type="submit"
                className="w-full py-3.5 px-6 bg-emerald-700 hover:bg-emerald-800 text-white font-black text-sm rounded-2xl shadow-soft hover:shadow-soft-lg transition-all flex items-center justify-center gap-2 cursor-pointer border-2 border-emerald-800"
              >
                <span>Submit Waste Report to Municipal Authority (+20 GP Pending)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </form>
        </div>

        {/* Existing Reports Feed with Official Municipal Responses */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-black text-slate-950 dark:text-white tracking-tight">
                Your Waste Reports & Official Responses
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">
                Track real-time resolution status and official municipal authority dispatches
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-black">
              <span className="px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-950 dark:text-amber-300 border border-amber-400">
                {pendingReportsCount} Pending
              </span>
              <span className="px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-950 dark:text-emerald-300 border border-emerald-400">
                {verifiedReportsCount} Resolved
              </span>
            </div>
          </div>

          {reports.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border-2 border-slate-200 dark:border-slate-800 text-center space-y-2">
              <FileText className="w-10 h-10 text-slate-400 mx-auto" />
              <div className="font-black text-slate-900 dark:text-white text-base">
                No Waste Reports Submitted Yet
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm mx-auto">
                Help keep the city clean by reporting overflowing smart bins or illegal waste piles using the form above.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {reports.map((r) => {
                const isVerified = r.status === 'Verified';
                const isPending = r.status === 'Pending';
                const isRejected = r.status === 'Rejected';

                return (
                  <div
                    key={r.id}
                    className="bg-white dark:bg-slate-900 rounded-3xl p-5 sm:p-6 border-2 border-slate-200 dark:border-slate-800 shadow-soft-sm space-y-4"
                  >
                    {/* Top Row: Category, Severity, and Status */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b-2 border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-200 border border-slate-300 dark:border-slate-700">
                          {r.issueType}
                        </span>
                        <span
                          className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                            r.severity === 'Critical' || r.severity === 'High'
                              ? 'bg-red-100 text-red-950 dark:bg-red-950/60 dark:text-red-300 border border-red-400'
                              : 'bg-amber-100 text-amber-950 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-400'
                          }`}
                        >
                          {r.severity} Priority
                        </span>
                      </div>

                      {/* Status Badge */}
                      <div>
                        {isVerified && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-950 dark:text-emerald-300 text-xs font-black border-2 border-emerald-500">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                            <span>Verified & Resolved (+20 GP)</span>
                          </span>
                        )}
                        {isPending && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-950 dark:text-amber-300 text-xs font-black border-2 border-amber-500">
                            <Clock className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                            <span>Pending Municipal Audit</span>
                          </span>
                        )}
                        {isRejected && (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-100 dark:bg-rose-950/80 text-rose-950 dark:text-rose-300 text-xs font-black border-2 border-rose-500">
                            <XCircle className="w-3.5 h-3.5 text-rose-700 dark:text-rose-400" />
                            <span>Closed / Ineligible</span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Middle: Details & Photo */}
                    <div className="flex flex-col sm:flex-row gap-4">
                      {r.photoUrl && (
                        <div className="w-full sm:w-36 h-28 shrink-0 rounded-2xl overflow-hidden border-2 border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-950">
                          <img
                            src={r.photoUrl}
                            alt="Incident Evidence"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-xs font-black text-slate-900 dark:text-slate-100">
                          <MapPin className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400 shrink-0" />
                          <span>{r.locationName}</span>
                        </div>
                        <p className="text-xs text-slate-700 dark:text-slate-300 font-medium leading-relaxed">
                          {r.description}
                        </p>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                          Submitted by {r.userName || 'You'} • {r.createdAt}
                        </div>
                      </div>
                    </div>

                    {/* OFFICIAL MUNICIPAL RESPONSE SECTION */}
                    {r.adminResponse ? (
                      <div className="mt-3 p-4 rounded-2xl bg-emerald-50/90 dark:bg-emerald-950/50 border-2 border-emerald-500 dark:border-emerald-700 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200 dark:border-emerald-800 pb-2">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-lg bg-emerald-700 text-white flex items-center justify-center">
                              <Building2 className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="text-xs font-black text-emerald-950 dark:text-emerald-200 flex items-center gap-1">
                                <span>🏛️ Municipal Authority Official Response</span>
                              </div>
                              <div className="text-[10px] text-emerald-800 dark:text-emerald-400 font-bold">
                                Officer: {r.respondedBy || 'Municipal Environmental Inspector'} • {r.respondedAt || 'Recently'}
                              </div>
                            </div>
                          </div>

                          {isVerified && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-400/30 text-amber-950 dark:text-amber-300 font-black text-[11px] border border-amber-500/60">
                              <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                              <span>+20 GP Awarded</span>
                            </span>
                          )}
                        </div>

                        {r.actionTaken && (
                          <div className="text-xs font-black text-emerald-950 dark:text-emerald-100 flex items-center gap-2">
                            <span className="bg-emerald-700 text-white px-2 py-0.5 rounded text-[10px] uppercase font-black tracking-wider">
                              Action Taken
                            </span>
                            <span>{r.actionTaken}</span>
                          </div>
                        )}

                        <div className="text-xs text-slate-800 dark:text-slate-200 bg-white/80 dark:bg-slate-900/80 p-3 rounded-xl border border-emerald-200 dark:border-emerald-800 leading-relaxed font-medium italic">
                          "{r.adminResponse}"
                        </div>
                      </div>
                    ) : (
                      <div className="mt-2 p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border-2 border-amber-300 dark:border-amber-800 flex items-start gap-2.5 text-xs">
                        <Clock className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                        <div className="space-y-0.5">
                          <div className="font-black text-amber-950 dark:text-amber-200">
                            ⏳ Under Review by Municipal Environmental Cell
                          </div>
                          <p className="text-[11px] text-amber-900 dark:text-amber-300 font-medium leading-relaxed">
                            Our field inspection team audits reports within 2–4 hours. Once verified and resolved by an authorized administrator, the official dispatch update will appear here and +20 GreenPoints will be credited to your wallet.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
