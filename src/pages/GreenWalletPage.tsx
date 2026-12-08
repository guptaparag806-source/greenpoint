import React, { useState } from 'react';
import { Header } from '../components/layout/Header';
import { useEcoStore } from '../store/useEcoStore';
import { Link } from 'react-router-dom';
import {
  Coins,
  ArrowUpRight,
  ArrowDownLeft,
  HeartHandshake,
  Gift,
  Sparkles,
  Filter,
  CreditCard,
  Download,
  CheckCircle2
} from 'lucide-react';

export const GreenWalletPage: React.FC = () => {
  const { user, wasteRecords } = useEcoStore();
  const [filterType, setFilterType] = useState<'ALL' | 'EARNED' | 'SPENT' | 'DONATED'>('ALL');

  // Realistic transaction history
  const allTransactions = [
    {
      id: 'tx-1',
      title: 'Plastic Bottle AI Deposit',
      desc: 'Smart Bin GP-101 • 0.05 KG HDPE',
      type: 'EARNED',
      amount: 50,
      date: 'Today, 10:15 AM',
      icon: '🌱',
    },
    {
      id: 'tx-2',
      title: 'Clean Your Street Challenge Bonus',
      desc: 'Completed Community Mission',
      type: 'EARNED',
      amount: 100,
      date: 'Yesterday, 3:20 PM',
      icon: '🏆',
    },
    {
      id: 'tx-3',
      title: 'Eco Insulated Bottle Redemption',
      desc: 'Voucher GP-88421 • ZeroWaste Co',
      type: 'SPENT',
      amount: -500,
      date: '2 days ago',
      icon: '🎁',
    },
    {
      id: 'tx-4',
      title: 'Clean Earth Initiative NGO Donation',
      desc: 'Direct River Cleanup Fund',
      type: 'DONATED',
      amount: -250,
      date: '3 days ago',
      icon: '💚',
    },
    {
      id: 'tx-5',
      title: 'Aluminum Cans Bulk Recycle',
      desc: 'Smart Bin GP-103 • 0.35 KG Metal',
      type: 'EARNED',
      amount: 120,
      date: '4 days ago',
      icon: '🥫',
    },
    {
      id: 'tx-6',
      title: 'Urban Forest Tree Planting Grant',
      desc: 'NGO Contribution',
      type: 'DONATED',
      amount: -150,
      date: '5 days ago',
      icon: '🌳',
    }
  ];

  const filtered = allTransactions.filter((t) => {
    if (filterType === 'ALL') return true;
    return t.type === filterType;
  });

  return (
    <div className="min-h-screen bg-canvas pb-28 sm:pb-16 selection:bg-emerald-100">
      <Header
        title="Green Wallet"
        subtitle="Manage your earned Green Points, redemption vouchers, and verified charity contributions"
      />

      <main className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-4 sm:pt-6 space-y-5 sm:space-y-6">
        {/* WALLET HERO CARD WITH 3D/ANIMATED COIN */}
        <div className="bg-gradient-to-br from-emerald-600 via-emerald-700 to-forest-dark rounded-2xl sm:rounded-3xl p-5 sm:p-10 text-white shadow-soft-lg relative overflow-hidden border border-emerald-500/30">
          {/* Subtle gold particle ambient glow */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-amber-400/15 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-sky-400/15 rounded-full blur-3xl pointer-events-none"></div>

          <div className="grid md:grid-cols-12 gap-6 sm:gap-8 items-center relative z-10">
            <div className="md:col-span-8 space-y-3 sm:space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-emerald-100 text-xs font-semibold uppercase tracking-wider">
                <Coins className="w-3.5 h-3.5 text-amber-300" />
                <span>Verified Balance</span>
              </div>

              <div className="flex items-baseline gap-2 sm:gap-3">
                <span className="text-3xl sm:text-6xl font-black font-mono tracking-tight text-white">
                  {user.greenPoints.toLocaleString()}
                </span>
                <span className="text-xl sm:text-2xl font-black text-amber-300">GP</span>
              </div>

              <p className="text-xs sm:text-sm text-emerald-100/90 max-w-md font-normal leading-relaxed">
                Equivalent to approximately ₹{(user.greenPoints * 2.5).toLocaleString()} INR in sustainable merchant vouchers, FabIndia discounts & verified NGO credits.
              </p>

              {/* Action Buttons */}
              <div className="pt-1 sm:pt-2 flex items-center gap-2 sm:gap-3">
                <Link
                  to="/rewards"
                  className="flex-1 sm:flex-initial px-4 sm:px-5 py-2.5 sm:py-3 bg-amber-400 hover:bg-amber-300 text-slate-900 font-bold text-xs rounded-xl shadow-soft hover:shadow-soft-lg transition-all flex items-center justify-center gap-1.5"
                >
                  <Gift className="w-4 h-4" />
                  <span>Redeem Rewards</span>
                </Link>
                <Link
                  to="/charity"
                  className="flex-1 sm:flex-initial px-4 sm:px-5 py-2.5 sm:py-3 bg-white/15 hover:bg-white/25 text-white font-semibold text-xs rounded-xl border border-white/25 backdrop-blur-sm transition-all flex items-center justify-center gap-1.5"
                >
                  <HeartHandshake className="w-4 h-4 text-rose-300" />
                  <span>Donate to NGOs</span>
                </Link>
              </div>
            </div>

            {/* Big 3D Coin Badge Visual */}
            <div className="md:col-span-4 flex justify-center">
              <div className="relative w-32 h-32 sm:w-48 sm:h-48 rounded-full bg-gradient-to-tr from-amber-400 via-amber-200 to-amber-500 p-2 shadow-[0_12px_40px_rgba(245,158,11,0.35)] animate-float flex items-center justify-center border-4 border-white/30 backdrop-blur-sm">
                <div className="w-full h-full rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 flex flex-col items-center justify-center text-slate-900 border-2 border-amber-100 shadow-inner">
                  <span className="text-3xl sm:text-4xl mb-0.5 drop-shadow-sm">🌱</span>
                  <span className="text-[9px] sm:text-[11px] font-black tracking-widest uppercase font-mono">GREENPOINT</span>
                  <span className="text-[8px] sm:text-[9px] font-bold text-amber-950/80">VERIFIED TOKEN</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4 SUMMARY STATS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          <div className="glass-card p-5 rounded-2xl border border-slate-200/80 shadow-card hover:shadow-soft transition-all duration-300">
            <span className="text-[11px] text-muted font-semibold uppercase tracking-wider block mb-1">
              Total Points Earned
            </span>
            <div className="text-2xl font-black text-charcoal font-mono">3,850 GP</div>
            <div className="text-[11px] text-emerald-600 font-semibold mt-1">+120 this week</div>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-slate-200/80 shadow-card hover:shadow-soft transition-all duration-300">
            <span className="text-[11px] text-muted font-semibold uppercase tracking-wider block mb-1">
              Points Redeemed
            </span>
            <div className="text-2xl font-black text-charcoal font-mono">1,150 GP</div>
            <div className="text-[11px] text-muted font-medium mt-1">3 Eco Products Claimed</div>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-slate-200/80 shadow-card hover:shadow-soft transition-all duration-300">
            <span className="text-[11px] text-muted font-semibold uppercase tracking-wider block mb-1">
              Donated to NGOs
            </span>
            <div className="text-2xl font-black text-rose-600 font-mono">250 GP</div>
            <div className="text-[11px] text-rose-600 font-semibold mt-1">Clean Earth Initiative</div>
          </div>

          <div className="glass-card p-5 rounded-2xl border border-slate-200/80 shadow-card hover:shadow-soft transition-all duration-300">
            <span className="text-[11px] text-muted font-semibold uppercase tracking-wider block mb-1">
              Carbon Offset Equity
            </span>
            <div className="text-2xl font-black text-emerald-700 font-mono">21.4 KG CO₂</div>
            <div className="text-[11px] text-emerald-700 font-semibold mt-1">8 Trees Equivalent</div>
          </div>
        </div>

        {/* TRANSACTION LEDGER */}
        <div className="glass-card rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-card">
          <div className="flex flex-col sm:flex-row items-center justify-between pb-4 border-b border-slate-200/60 gap-4 mb-4">
            <div>
              <h3 className="text-lg font-bold text-charcoal">Transaction Ledger</h3>
              <p className="text-xs text-muted">Complete immutable log of all GP inflows & outflows</p>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1 bg-slate-100/90 p-1 rounded-xl border border-slate-200/50">
              {(['ALL', 'EARNED', 'SPENT', 'DONATED'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setFilterType(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    filterType === t
                      ? 'bg-white text-emerald-700 shadow-sm'
                      : 'text-muted hover:text-charcoal'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* List */}
          <div className="space-y-2.5">
            {filtered.map((tx) => (
              <div
                key={tx.id}
                className="p-4 rounded-xl bg-slate-50/70 hover:bg-white border border-slate-200/60 hover:shadow-card transition-all flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-white text-xl flex items-center justify-center shadow-sm border border-slate-200/80">
                    {tx.icon}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-charcoal">{tx.title}</h4>
                    <p className="text-[11px] text-muted mt-0.5">{tx.desc}</p>
                  </div>
                </div>

                <div className="text-right">
                  <div
                    className={`text-sm font-black font-mono ${
                      tx.amount > 0 ? 'text-emerald-700' : 'text-slate-700'
                    }`}
                  >
                    {tx.amount > 0 ? `+${tx.amount}` : tx.amount} GP
                  </div>
                  <div className="text-[10px] text-muted mt-0.5">{tx.date}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};
