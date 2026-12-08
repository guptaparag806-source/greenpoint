import React from 'react';
import { Header } from '../components/layout/Header';
import { useEcoStore } from '../store/useEcoStore';
import { Trophy, Coins, Zap, Users, Calendar, CheckCircle2, ArrowRight } from 'lucide-react';
import { triggerEcoConfetti } from '../components/ui/RewardConfetti';

export const ChallengesPage: React.FC = () => {
  const { challenges, joinChallenge } = useEcoStore();

  const handleJoin = (id: string, isJoined: boolean) => {
    if (!isJoined) triggerEcoConfetti();
    joinChallenge(id);
  };

  return (
    <div className="min-h-screen bg-[#F7FAF4] pb-16 selection:bg-emerald-200">
      <Header
        title="Community Challenges"
        subtitle="Team up with fellow citizens to hit collective city targets and earn mega GP bonuses"
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        <div className="grid md:grid-cols-2 gap-6">
          {challenges.map((ch) => {
            const percent = ch.totalTargetKg && ch.currentProgressKg
              ? Math.min(100, Math.round((ch.currentProgressKg / ch.totalTargetKg) * 100))
              : 65;

            return (
              <div
                key={ch.id}
                className="bg-white rounded-4xl overflow-hidden border border-sage/80 shadow-eco hover:shadow-eco-lg transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-48 w-full bg-slate-100">
                    <img src={ch.bannerImage} alt={ch.title} className="w-full h-full object-cover" />
                    <div className="absolute top-3 right-3 bg-charcoal/85 backdrop-blur-sm text-white text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-1.5">
                      <Calendar className="w-3 h-3 text-amber-400" />
                      <span>{ch.deadline}</span>
                    </div>
                  </div>

                  <div className="p-6 space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {ch.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[10px] font-bold text-forest bg-emerald-50 px-2.5 py-0.5 rounded-full"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <h3 className="text-xl font-black text-charcoal">{ch.title}</h3>
                    <p className="text-xs text-muted leading-relaxed font-medium">{ch.description}</p>

                    {/* Progress Bar */}
                    <div className="pt-2">
                      <div className="flex justify-between text-xs font-bold mb-1">
                        <span className="text-muted">Community Progress</span>
                        <span className="font-mono text-forest">
                          {ch.currentProgressKg} / {ch.totalTargetKg} KG ({percent}%)
                        </span>
                      </div>
                      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-forest to-emerald rounded-full"
                          style={{ width: `${percent}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6 pt-0 border-t border-slate-100 flex items-center justify-between mt-4">
                  <div className="flex items-center gap-3">
                    <div className="text-xs font-black text-charcoal font-mono flex items-center gap-1">
                      <Coins className="w-4 h-4 text-amber-500" />
                      +{ch.rewardGP} GP
                    </div>
                    <div className="text-xs font-bold text-amber-700 flex items-center gap-1">
                      <Zap className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                      +{ch.rewardXP} XP
                    </div>
                  </div>

                  <button
                    onClick={() => handleJoin(ch.id, ch.isJoined)}
                    className={`px-5 py-2.5 rounded-xl text-xs font-black transition-all ${
                      ch.isJoined
                        ? 'bg-emerald-100 text-forest border border-emerald-300'
                        : 'bg-forest hover:bg-forest-light text-white shadow-eco hover:scale-105'
                    }`}
                  >
                    {ch.isJoined ? 'Joined ✓' : 'Join Mission'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
};
