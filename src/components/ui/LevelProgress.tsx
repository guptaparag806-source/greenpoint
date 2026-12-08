import React from 'react';
import { Award, Zap } from 'lucide-react';

interface LevelProgressProps {
  level: number;
  rankTitle: string;
  currentXP: number;
  targetXP?: number;
}

export const LevelProgress: React.FC<LevelProgressProps> = ({
  level,
  rankTitle,
  currentXP,
  targetXP = 1200,
}) => {
  const percent = Math.min(100, Math.round((currentXP / targetXP) * 100));

  const ranks = [
    { lvl: 1, name: 'Eco Starter' },
    { lvl: 2, name: 'Green Explorer' },
    { lvl: 3, name: 'Eco Warrior' },
    { lvl: 4, name: 'Green Champion' },
    { lvl: 5, name: 'Planet Guardian' },
  ];

  return (
    <div className="bg-white/95 backdrop-blur-md rounded-3xl p-5 border border-slate-200/80 shadow-soft hover:shadow-soft-lg hover:border-emerald-300 transition-all">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-400 text-slate-900 flex items-center justify-center shadow-soft-xs font-black text-lg">
            {level}
          </div>
          <div>
            <div className="text-xs font-bold text-muted uppercase tracking-wider">Current Rank</div>
            <div className="text-base font-black text-charcoal">{rankTitle}</div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs font-bold text-emerald-700 flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 fill-emerald-500 text-emerald-500" />
            <span className="font-mono">{currentXP} / {targetXP} XP</span>
          </div>
          <div className="text-[11px] text-muted">{targetXP - currentXP} XP to Level {level + 1}</div>
        </div>
      </div>

      {/* Progress Track */}
      <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200/80">
        <div
          className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-forest to-emerald-600 transition-all duration-700 relative overflow-hidden"
          style={{ width: `${percent}%` }}
        >
          {/* Shimmer line */}
          <div className="absolute inset-0 bg-white/30 skew-x-12 animate-pulse"></div>
        </div>
      </div>

      {/* Rank milestone stepper */}
      <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-5 gap-1 text-center">
        {ranks.map((r) => {
          const isCompleted = r.lvl < level;
          const isCurrent = r.lvl === level;
          return (
            <div key={r.lvl} className="flex flex-col items-center">
              <div
                className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center mb-1 transition-all ${
                  isCompleted
                    ? 'bg-emerald-600 text-white'
                    : isCurrent
                    ? 'bg-amber-500 text-white ring-2 ring-amber-300 ring-offset-1'
                    : 'bg-slate-100 text-slate-400'
                }`}
              >
                {r.lvl}
              </div>
              <span className={`text-[9px] truncate max-w-full font-medium ${isCurrent ? 'text-charcoal font-bold' : 'text-muted'}`}>
                {r.name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
