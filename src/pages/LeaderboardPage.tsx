import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Header } from '../components/layout/Header';
import {
  multiTierLeaderboardData,
  topCitiesRanking,
  topLocalWardsRanking,
  LeaderboardUser
} from '../data/mockLeaderboardData';
import {
  Trophy,
  Medal,
  Award,
  Coins,
  Flame,
  Sparkles,
  MapPin,
  Building2,
  Globe2,
  TrendingUp,
  Leaf,
  ShieldCheck,
  Zap,
  Users
} from 'lucide-react';
import { soundEffects } from '../utils/audio';

export const LeaderboardPage: React.FC = () => {
  const [tier, setTier] = useState<'local' | 'city' | 'country'>('local');
  const [timeframe, setTimeframe] = useState<'today' | 'thisWeek' | 'thisMonth' | 'allTime'>('thisWeek');
  const [activeTab, setActiveTab] = useState<'citizens' | 'regions'>('citizens');

  const currentList: LeaderboardUser[] = multiTierLeaderboardData[tier][timeframe] || [];

  const tierLabels = {
    local: {
      title: 'Local Ward Level',
      icon: MapPin,
      desc: 'Indiranagar Ward 112, Koramangala & Surrounding Neighborhoods',
      color: 'from-emerald-600 to-forest',
    },
    city: {
      title: 'City Metro Level',
      icon: Building2,
      desc: 'Bengaluru Smart City Metro & Urban Municipal Zones',
      color: 'from-blue-600 to-indigo-700',
    },
    country: {
      title: 'Pan-India National Level',
      icon: Globe2,
      desc: 'All-India Swachh Bharat Mission 2.0 Eco Champions',
      color: 'from-amber-500 to-orange-600',
    },
  };

  return (
    <div className="min-h-screen bg-[#F8FAF6] bg-mesh-glow pb-20 selection:bg-emerald-200">
      <Header
        title="🏆 Green Champions & Leaderboard"
        subtitle="Multi-tier civic rankings across Local Ward, City Metro, and Pan-India National levels"
      />

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* TIER LEVEL SELECTOR (LOCAL vs CITY vs COUNTRY) */}
        <div className="glass-card rounded-3xl p-3 border border-emerald-900/10 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-x-auto pb-1.5 sm:pb-0 whitespace-nowrap">
            <button
              onClick={() => {
                setTier('local');
                soundEffects.playCoin();
              }}
              className={`px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-2xl text-xs font-black transition-all flex items-center justify-center gap-1.5 shrink-0 cursor-pointer ${
                tier === 'local'
                  ? 'bg-forest text-white shadow-md shadow-forest/20 scale-[1.02]'
                  : 'text-charcoal hover:bg-emerald-50 hover:text-forest'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>📍 Local Ward Level</span>
            </button>

            <button
              onClick={() => {
                setTier('city');
                soundEffects.playCoin();
              }}
              className={`px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-2xl text-xs font-black transition-all flex items-center justify-center gap-1.5 shrink-0 cursor-pointer ${
                tier === 'city'
                  ? 'bg-blue-700 text-white shadow-md shadow-blue-700/20 scale-[1.02]'
                  : 'text-charcoal hover:bg-blue-50 hover:text-blue-700'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>🏙️ City Metro Level</span>
            </button>

            <button
              onClick={() => {
                setTier('country');
                soundEffects.playCoin();
              }}
              className={`px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-2xl text-xs font-black transition-all flex items-center justify-center gap-1.5 shrink-0 cursor-pointer ${
                tier === 'country'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-md shadow-amber-500/20 scale-[1.02]'
                  : 'text-charcoal hover:bg-amber-50 hover:text-amber-700'
              }`}
            >
              <Globe2 className="w-3.5 h-3.5" />
              <span>🇮🇳 Pan-India National</span>
            </button>
          </div>

          {/* Citizen vs Regional Tab */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl w-full sm:w-auto justify-center">
            <button
              onClick={() => setActiveTab('citizens')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'citizens' ? 'bg-white text-charcoal shadow-sm' : 'text-muted hover:text-charcoal'
              }`}
            >
              Top Citizens
            </button>
            <button
              onClick={() => setActiveTab('regions')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'regions' ? 'bg-white text-charcoal shadow-sm' : 'text-muted hover:text-charcoal'
              }`}
            >
              Ward & City Impact
            </button>
          </div>
        </div>

        {/* TIMEFRAME SELECTOR */}
        {activeTab === 'citizens' && (
          <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1">
            <div className="flex items-center gap-1.5">
              {[
                { id: 'today', label: 'Today (Live)' },
                { id: 'thisWeek', label: 'This Week' },
                { id: 'thisMonth', label: 'This Month' },
                { id: 'allTime', label: 'All Time Legends' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    setTimeframe(t.id as typeof timeframe);
                    soundEffects.playCoin();
                  }}
                  className={`px-3.5 py-1.5 text-xs font-black rounded-xl transition-all cursor-pointer ${
                    timeframe === t.id
                      ? 'bg-charcoal text-white shadow-sm scale-105'
                      : 'bg-white/80 text-muted hover:text-charcoal border border-slate-200'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="hidden sm:flex items-center gap-1.5 text-xs font-bold text-muted">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              <span>Live Sensor Sync</span>
            </div>
          </div>
        )}

        {/* CITIZENS VIEW */}
        {activeTab === 'citizens' && (
          <div className="space-y-6">
            {/* TOP 3 PODIUM */}
            <div className="grid grid-cols-3 gap-3 sm:gap-5 items-end pt-4 max-w-2xl mx-auto">
              {/* #2 Rank (Silver) */}
              {currentList[1] && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -6, scale: 1.03 }}
                  className="glass-card rounded-4xl p-4 border border-slate-300/80 shadow-eco text-center flex flex-col items-center cursor-pointer"
                >
                  <div className="relative mb-2">
                    <img
                      src={currentList[1].avatar}
                      alt={currentList[1].name}
                      className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover border-4 border-slate-300 shadow-md"
                    />
                    <span className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-slate-300 text-charcoal font-black text-xs flex items-center justify-center shadow-md border-2 border-white">
                      🥈
                    </span>
                  </div>
                  <h4 className="text-xs font-black text-charcoal truncate max-w-full">{currentList[1].name}</h4>
                  <span className="text-[10px] text-muted truncate max-w-full font-medium">{currentList[1].location}</span>
                  <div className="text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-full mt-1">
                    {currentList[1].badge}
                  </div>
                  <div className="text-sm font-black text-forest font-mono mt-1.5">{currentList[1].gp} GP</div>
                </motion.div>
              )}

              {/* #1 Rank (Gold - Tallest) */}
              {currentList[0] && (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -10, scale: 1.05 }}
                  className="glass-card rounded-4xl p-5 border-2 border-amber-400 bg-gradient-to-b from-amber-50/80 to-white shadow-[0_15px_35px_rgba(245,158,11,0.2)] text-center flex flex-col items-center -translate-y-4 cursor-pointer glow-amber"
                >
                  <div className="text-amber-500 mb-1">
                    <Trophy className="w-7 h-7 animate-bounce" />
                  </div>
                  <div className="relative mb-2">
                    <img
                      src={currentList[0].avatar}
                      alt={currentList[0].name}
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover border-4 border-amber-400 shadow-xl ring-4 ring-amber-300/30"
                    />
                    <span className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-amber-400 text-amber-950 font-black text-sm flex items-center justify-center shadow-md border-2 border-white">
                      🥇
                    </span>
                  </div>
                  <h4 className="text-sm font-black text-charcoal truncate max-w-full">{currentList[0].name}</h4>
                  <span className="text-[10px] text-muted truncate max-w-full font-medium">{currentList[0].location}</span>
                  <div className="text-[10px] font-black text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-full mt-1 border border-amber-300">
                    {currentList[0].badge}
                  </div>
                  <div className="text-base sm:text-lg font-black text-forest font-mono mt-1.5">
                    {currentList[0].gp} GP
                  </div>
                </motion.div>
              )}

              {/* #3 Rank (Bronze) */}
              {currentList[2] && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -6, scale: 1.03 }}
                  className="glass-card rounded-4xl p-4 border border-amber-700/40 shadow-eco text-center flex flex-col items-center cursor-pointer"
                >
                  <div className="relative mb-2">
                    <img
                      src={currentList[2].avatar}
                      alt={currentList[2].name}
                      className="w-14 h-14 sm:w-16 sm:h-16 rounded-full object-cover border-4 border-amber-700/60 shadow-md"
                    />
                    <span className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-amber-700 text-white font-black text-xs flex items-center justify-center shadow-md border-2 border-white">
                      🥉
                    </span>
                  </div>
                  <h4 className="text-xs font-black text-charcoal truncate max-w-full">{currentList[2].name}</h4>
                  <span className="text-[10px] text-muted truncate max-w-full font-medium">{currentList[2].location}</span>
                  <div className="text-xs font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full mt-1">
                    {currentList[2].badge}
                  </div>
                  <div className="text-sm font-black text-forest font-mono mt-1.5">{currentList[2].gp} GP</div>
                </motion.div>
              )}
            </div>

            {/* FULL RANKING TABLE */}
            <div className="glass-card rounded-4xl p-5 sm:p-7 border border-emerald-900/10 shadow-eco">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 text-xs font-bold text-muted uppercase tracking-wider">
                <span>Rank & Citizen</span>
                <span className="hidden sm:inline">Impact Stats (Waste & CO₂)</span>
                <span>Green Points</span>
              </div>

              <div className="space-y-2.5 mt-3">
                {currentList.map((entry) => (
                  <div
                    key={entry.id}
                    className={`p-3.5 sm:p-4 rounded-3xl border transition-all flex items-center justify-between gap-3 ${
                      entry.isCurrentUser
                        ? 'bg-emerald-50/90 border-emerald-400 shadow-md shadow-emerald-600/10 ring-2 ring-emerald-400/50'
                        : 'bg-white/80 border-slate-200/80 hover:border-emerald-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 font-mono font-black text-base text-center shrink-0">
                        {entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : entry.rank === 3 ? '🥉' : `#0${entry.rank}`}
                      </div>
                      <div className="relative shrink-0">
                        <img
                          src={entry.avatar}
                          alt={entry.name}
                          className="w-11 h-11 rounded-2xl object-cover border-2 border-white shadow-sm"
                        />
                        {entry.isCurrentUser && (
                          <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-500 border border-white"></span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs sm:text-sm font-black text-charcoal truncate">
                            {entry.name}
                          </span>
                          {entry.isCurrentUser && (
                            <span className="text-[9px] font-black bg-forest text-white px-1.5 py-0.2 rounded-full uppercase">
                              You
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-muted truncate flex items-center gap-1.5 mt-0.5 font-medium">
                          <span>{entry.location}</span>
                          <span>•</span>
                          <span className="text-forest font-bold">{entry.badge}</span>
                        </div>
                      </div>
                    </div>

                    {/* Middle Impact Metric */}
                    <div className="hidden sm:flex items-center gap-4 text-xs font-semibold text-charcoal">
                      <div className="text-center">
                        <span className="text-[10px] text-muted block uppercase">Recycled</span>
                        <span className="font-mono font-bold text-forest">{entry.wasteKg} KG</span>
                      </div>
                      <div className="text-center">
                        <span className="text-[10px] text-muted block uppercase">Offset</span>
                        <span className="font-mono font-bold text-emerald-700">-{entry.co2SavedKg} KG CO₂</span>
                      </div>
                      <div className="text-center">
                        <span className="text-[10px] text-muted block uppercase">Streak</span>
                        <span className="font-mono font-bold text-amber-600 flex items-center gap-0.5">
                          <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                          {entry.streakDays}d
                        </span>
                      </div>
                    </div>

                    {/* Right GP Counter */}
                    <div className="text-right shrink-0">
                      <div className="text-sm sm:text-base font-black text-forest font-mono">
                        +{entry.gp} GP
                      </div>
                      <span className="text-[10px] text-muted font-medium">{entry.items} items</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* REGIONAL WARD & CITY LEADERBOARD VIEW */}
        {activeTab === 'regions' && (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Local Wards Ranking */}
              <div className="glass-card rounded-4xl p-6 border border-emerald-900/10 shadow-eco space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-emerald-100 text-forest flex items-center justify-center font-bold">
                      📍
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-charcoal">Top Bengaluru Wards</h4>
                      <p className="text-[10px] text-muted font-medium">Ranked by diversion rate & smart bin volume</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {topLocalWardsRanking.map((ward) => (
                    <div
                      key={ward.rank}
                      className="p-3.5 rounded-2xl bg-white border border-slate-200/80 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono font-black text-forest w-5 text-center">0{ward.rank}</span>
                        <div>
                          <div className="font-black text-charcoal">{ward.name}</div>
                          <div className="text-[10px] text-muted font-medium">
                            {ward.activeCitizens.toLocaleString()} Active Citizens • {(ward.totalWasteKg / 1000).toFixed(1)}T Recycled
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-black text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                          {ward.diversionRatePercent}% Diversion
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* National Cities Ranking */}
              <div className="glass-card rounded-4xl p-6 border border-emerald-900/10 shadow-eco space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
                      🏙️
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-charcoal">All-India Smart Cities Ranking</h4>
                      <p className="text-[10px] text-muted font-medium">Swachh Survekshan & GreenPoints Metric</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {topCitiesRanking.map((city) => (
                    <div
                      key={city.rank}
                      className="p-3.5 rounded-2xl bg-white border border-slate-200/80 flex items-center justify-between text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono font-black text-blue-700 w-5 text-center">0{city.rank}</span>
                        <div>
                          <div className="font-black text-charcoal">{city.name}</div>
                          <div className="text-[10px] text-muted font-medium">
                            {city.state} • {city.activeCitizens.toLocaleString()} Citizens • {(city.totalWasteKg / 1000).toFixed(0)} Tons
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-black text-blue-800 bg-blue-100 px-2 py-0.5 rounded-full">
                          {city.diversionRatePercent}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};