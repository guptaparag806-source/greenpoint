import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  change?: string;
  isPositive?: boolean;
  icon: LucideIcon;
  iconBgColor?: string;
  iconColor?: string;
  subtext?: string;
  chartData?: number[];
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  change,
  isPositive = true,
  icon: Icon,
  iconBgColor = 'bg-emerald-100',
  iconColor = 'text-forest',
  subtext,
  chartData = [35, 42, 58, 65, 78, 92, 100],
}) => {
  const max = Math.max(...chartData);
  const min = Math.min(...chartData);

  return (
    <div className="bg-white/95 backdrop-blur-md rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 border border-slate-200/80 shadow-soft hover:shadow-soft-lg hover:border-emerald-300 transition-all group relative overflow-hidden flex flex-col justify-between">
      {/* Decorative subtle background aura */}
      <div className="absolute -right-8 -bottom-8 w-28 h-28 bg-emerald-50 rounded-full blur-2xl group-hover:bg-emerald-100/60 transition-colors pointer-events-none"></div>

      <div className="flex items-start justify-between relative z-10 gap-2">
        <div className="min-w-0">
          <span className="text-[10px] sm:text-[11px] font-bold text-muted uppercase tracking-wider block mb-0.5 sm:mb-1 truncate">
            {title}
          </span>
          <div className="text-lg sm:text-2xl lg:text-3xl font-black text-charcoal tracking-tight font-sans truncate">
            {value}
          </div>
        </div>
        <div className={`w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl ${iconBgColor} ${iconColor} flex items-center justify-center shadow-soft-xs group-hover:scale-105 transition-transform shrink-0`}>
          <Icon className="w-4 h-4 sm:w-6 sm:h-6" />
        </div>
      </div>

      {/* Mini Sparkline Chart */}
      <div className="mt-3 sm:mt-4 pt-2.5 sm:pt-3 border-t border-slate-100 flex items-end justify-between relative z-10 gap-1.5">
        <div className="flex items-center gap-1 sm:gap-1.5 text-xs font-bold min-w-0">
          {change && (
            <span className={`inline-flex items-center gap-0.5 sm:gap-1 px-1.5 sm:px-2 py-0.5 rounded-lg text-[9px] sm:text-[11px] font-bold truncate ${isPositive ? 'text-emerald-700 bg-emerald-50 border border-emerald-200/60' : 'text-rose-700 bg-rose-50 border border-rose-200/60'}`}>
              {isPositive ? <TrendingUp className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" /> : <TrendingDown className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" />}
              <span className="truncate">{change}</span>
            </span>
          )}
          {subtext && <span className="text-muted text-[10px] sm:text-[11px] font-medium hidden sm:inline">{subtext}</span>}
        </div>

        {/* CSS Sparkline bars */}
        <div className="hidden xs:flex sm:flex items-end gap-1 sm:gap-1.5 h-5 sm:h-6 shrink-0">
          {chartData.map((d, i) => {
            const heightPercent = Math.max(25, Math.round(((d - min) / (max - min || 1)) * 100));
            return (
              <div
                key={i}
                className="w-1 sm:w-1.5 rounded-full bg-emerald-200 group-hover:bg-emerald-600 transition-colors"
                style={{ height: `${heightPercent}%` }}
              ></div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
