import React, { useState } from 'react';
import { Header } from '../components/layout/Header';
import { useEcoStore } from '../store/useEcoStore';
import { NGO } from '../types';
import {
  Heart,
  HeartHandshake,
  Coins,
  ShieldCheck,
  CheckCircle2,
  PieChart,
  X,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { triggerEcoConfetti } from '../components/ui/RewardConfetti';

export const CharityHubPage: React.FC = () => {
  const { ngos, user, donateToNGO } = useEcoStore();
  const [selectedNGO, setSelectedNGO] = useState<NGO | null>(null);
  const [donationAmount, setDonationAmount] = useState<number>(250);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);

  const presetAmounts = [100, 250, 500, 1000];

  const handleDonateClick = (ngo: NGO) => {
    setSelectedNGO(ngo);
    setDonationAmount(250);
  };

  const handleConfirmDonation = () => {
    if (!selectedNGO) return;
    const finalAmount = customAmount ? parseInt(customAmount) : donationAmount;
    if (isNaN(finalAmount) || finalAmount <= 0) return;

    const success = donateToNGO(selectedNGO.id, finalAmount);
    if (success) {
      triggerEcoConfetti();
      setIsSuccessModalOpen(true);
    } else {
      alert('Insufficient Green Points in wallet! Please earn more GP through recycling.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F7FAF4] pb-16 selection:bg-emerald-200">
      <Header
        title="Charity & NGO Impact"
        subtitle="Donate your earned Green Points directly to verified environmental non-profits"
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* TRANSPARENCY 90/10 DISTRIBUTION BANNER */}
        <div className="bg-gradient-to-r from-emerald-950 via-forest to-emerald-900 rounded-4xl p-8 text-white shadow-2xl relative overflow-hidden">
          <div className="grid md:grid-cols-12 gap-8 items-center">
            <div className="md:col-span-8 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-300 bg-white/10 px-3 py-1 rounded-full border border-white/20">
                100% User Donation Transparency
              </span>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
                YOUR GREEN POINTS CAN CREATE REAL IMPACT
              </h2>
              <p className="text-xs sm:text-sm text-emerald-200/80 max-w-xl leading-relaxed font-medium">
                Every point you donate is directly converted into funding for vetted environmental initiatives, from ocean plastics cleanup to urban micro-reforestation.
              </p>

              {/* 90/10 Visual Stats */}
              <div className="pt-3 grid grid-cols-2 gap-4 max-w-md">
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 border border-white/15">
                  <div className="text-2xl font-black text-emerald-400 font-mono">90%</div>
                  <div className="text-xs font-bold text-white">Verified Cleaning NGOs</div>
                  <div className="text-[10px] text-emerald-300">Direct equipment & field sweeps</div>
                </div>
                <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3.5 border border-white/15">
                  <div className="text-2xl font-black text-amber-300 font-mono">10%</div>
                  <div className="text-xs font-bold text-white">Ops & Maintenance</div>
                  <div className="text-[10px] text-amber-200">Smart bin solar & network nodes</div>
                </div>
              </div>
            </div>

            {/* Circular Graphic */}
            <div className="md:col-span-4 flex justify-center">
              <div className="w-40 h-40 rounded-full border-8 border-emerald-400/80 border-t-amber-400 flex flex-col items-center justify-center text-center p-2 shadow-inner">
                <HeartHandshake className="w-8 h-8 text-emerald-300 mb-1" />
                <span className="text-xs font-black text-white">100% TRUST</span>
                <span className="text-[9px] text-emerald-300">ON-CHAIN AUDITED</span>
              </div>
            </div>
          </div>
        </div>

        {/* NGO CARDS GRID */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {ngos.map((ngo) => {
            const fundedPercent = Math.min(100, Math.round((ngo.raisedGP / ngo.goalGP) * 100));

            return (
              <div
                key={ngo.id}
                className="bg-white rounded-4xl p-6 border border-sage/80 shadow-eco hover:shadow-eco-lg transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <img
                      src={ngo.logo}
                      alt={ngo.name}
                      className="w-14 h-14 rounded-2xl object-cover border border-slate-200 shadow-sm"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-sm font-black text-charcoal">{ngo.name}</h3>
                        {ngo.verified && (
                          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                        )}
                      </div>
                      <span className="text-[10px] font-bold text-forest bg-emerald-50 px-2 py-0.5 rounded-full uppercase">
                        {ngo.category}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-muted leading-relaxed font-medium mb-4">{ngo.mission}</p>

                  {/* Funding progress */}
                  <div className="space-y-1.5 bg-slate-50 p-3.5 rounded-2xl border border-slate-100 mb-4">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-muted">Raised so far:</span>
                      <span className="font-mono text-forest font-black">
                        {ngo.raisedGP.toLocaleString()} / {ngo.goalGP.toLocaleString()} GP
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-forest to-emerald rounded-full"
                        style={{ width: `${fundedPercent}%` }}
                      ></div>
                    </div>
                    <div className="text-[10px] text-emerald-700 font-bold">{ngo.impactSummary}</div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    onClick={() => handleDonateClick(ngo)}
                    className="w-full py-3 bg-gradient-to-r from-forest to-emerald hover:from-forest-dark hover:to-emerald-dark text-white font-extrabold text-xs rounded-xl shadow-eco transition-all flex items-center justify-center gap-1.5 hover:scale-[1.02]"
                  >
                    <Heart className="w-3.5 h-3.5 fill-white" />
                    <span>Donate Green Points</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* DONATION MODAL */}
      {selectedNGO && !isSuccessModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none">
          <div
            onClick={() => setSelectedNGO(null)}
            className="absolute inset-0 bg-charcoal/70 backdrop-blur-sm"
          ></div>
          <div className="relative w-full max-w-md bg-white rounded-4xl p-6 sm:p-8 shadow-2xl border border-sage z-10 animate-in zoom-in-95">
            <button
              onClick={() => setSelectedNGO(null)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-charcoal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center mb-6">
              <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-2 text-2xl">
                💚
              </div>
              <h3 className="text-xl font-black text-charcoal">Donate to {selectedNGO.name}</h3>
              <p className="text-xs text-muted mt-0.5">Directly convert your points into environmental action.</p>
            </div>

            {/* Amount Presets */}
            <div className="grid grid-cols-4 gap-2 mb-4">
              {presetAmounts.map((amt) => (
                <button
                  key={amt}
                  onClick={() => {
                    setDonationAmount(amt);
                    setCustomAmount('');
                  }}
                  className={`py-2.5 rounded-xl font-mono text-xs font-bold transition-all border ${
                    donationAmount === amt && !customAmount
                      ? 'bg-forest text-white border-forest shadow-md'
                      : 'bg-slate-50 text-charcoal border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {amt} GP
                </button>
              ))}
            </div>

            {/* Balance Calculation Breakdown */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-2 text-xs mb-6">
              <div className="flex justify-between text-muted">
                <span>Your GP Balance:</span>
                <span className="font-mono font-bold text-charcoal">{user.greenPoints.toLocaleString()} GP</span>
              </div>
              <div className="flex justify-between text-rose-600 font-bold">
                <span>Donation Amount:</span>
                <span className="font-mono">-{customAmount ? customAmount : donationAmount} GP</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between font-black text-forest text-sm">
                <span>Remaining Balance:</span>
                <span className="font-mono">
                  {(user.greenPoints - (customAmount ? parseInt(customAmount) || 0 : donationAmount)).toLocaleString()} GP
                </span>
              </div>
            </div>

            <button
              onClick={handleConfirmDonation}
              className="w-full py-4 bg-gradient-to-r from-forest to-emerald text-white font-black text-xs rounded-xl shadow-eco hover:scale-[1.01] transition-all flex items-center justify-center gap-2"
            >
              <Heart className="w-4 h-4 fill-white" />
              <span>Confirm Donation</span>
            </button>
          </div>
        </div>
      )}

      {/* DONATION SUCCESS MODAL */}
      {isSuccessModalOpen && selectedNGO && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none">
          <div
            onClick={() => {
              setIsSuccessModalOpen(false);
              setSelectedNGO(null);
            }}
            className="absolute inset-0 bg-charcoal/75 backdrop-blur-md"
          ></div>
          <div className="relative w-full max-w-md bg-white rounded-4xl p-8 shadow-2xl border border-sage z-10 text-center animate-in zoom-in-95">
            <div className="w-20 h-20 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4 text-3xl animate-bounce">
              💚
            </div>
            <h3 className="text-2xl font-black text-charcoal">THANK YOU FOR YOUR IMPACT!</h3>
            <p className="text-xs text-muted mt-1 mb-6">
              Your donation of <strong>{donationAmount} GP</strong> to <strong>{selectedNGO.name}</strong> was successfully transferred.
            </p>
            <button
              onClick={() => {
                setIsSuccessModalOpen(false);
                setSelectedNGO(null);
              }}
              className="w-full py-3.5 bg-forest text-white font-extrabold text-xs rounded-xl shadow-eco"
            >
              Done & Return to NGO Hub
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
