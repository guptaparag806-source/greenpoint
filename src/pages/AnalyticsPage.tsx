import React, { useState } from 'react';
import { Header } from '../components/layout/Header';
import { useEcoStore } from '../store/useEcoStore';
import { wasteTrendsData, categoryBreakdown } from '../data/mockAnalytics';
import {
  Scale,
  CloudSun,
  Coins,
  Trees,
  Calendar,
  PieChart as PieIcon,
  TrendingUp,
  BarChart2,
  Activity
} from 'lucide-react';
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

export const AnalyticsPage: React.FC = () => {
  const { user } = useEcoStore();
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '1y'>('7d');

  const currentTrends = wasteTrendsData[timeRange];

  return (
    <div className="min-h-screen bg-[#F7FAF4] pb-16 selection:bg-emerald-200">
      <Header
        title="Impact Analytics"
        subtitle="Granular data analysis of your personal recycling habits and city environmental metrics"
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Top Filter Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-muted uppercase tracking-wider">Analysis Range:</span>
            <div className="flex items-center gap-1 bg-white p-1 rounded-2xl border border-sage shadow-sm">
              {(['7d', '30d', '1y'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setTimeRange(r)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    timeRange === r
                      ? 'bg-forest text-white shadow-sm'
                      : 'text-muted hover:text-charcoal'
                  }`}
                >
                  {r === '7d' ? 'Last 7 Days' : r === '30d' ? 'Last 30 Days' : 'Past Year'}
                </button>
              ))}
            </div>
          </div>

          <span className="text-xs font-bold text-forest bg-emerald-100 px-3 py-1 rounded-full border border-emerald-200">
            🌱 Carbon Equity Score: 98.4 / 100
          </span>
        </div>

        {/* 4 Impact Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-3xl border border-sage/80 shadow-eco">
            <span className="text-[10px] text-muted font-bold uppercase tracking-wider block mb-1">
              Waste Diverted
            </span>
            <div className="text-2xl font-black text-charcoal font-mono">{user.totalWasteRecycledKg} KG</div>
            <div className="text-[11px] text-emerald-600 font-bold mt-1">+12.5 KG this cycle</div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-sage/80 shadow-eco">
            <span className="text-[10px] text-muted font-bold uppercase tracking-wider block mb-1">
              CO₂ Saved
            </span>
            <div className="text-2xl font-black text-blue-600 font-mono">{user.totalCo2SavedKg} KG</div>
            <div className="text-[11px] text-blue-600 font-bold mt-1">Verified reduction</div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-sage/80 shadow-eco">
            <span className="text-[10px] text-muted font-bold uppercase tracking-wider block mb-1">
              Trees Equivalent
            </span>
            <div className="text-2xl font-black text-forest font-mono">8 Trees</div>
            <div className="text-[11px] text-muted font-medium mt-1">Oxygen production balance</div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-sage/80 shadow-eco">
            <span className="text-[10px] text-muted font-bold uppercase tracking-wider block mb-1">
              Items Sorted
            </span>
            <div className="text-2xl font-black text-amber-600 font-mono">{user.itemsRecycledCount} Items</div>
            <div className="text-[11px] text-muted font-medium mt-1">Across 5 material types</div>
          </div>
        </div>

        {/* CHARTS GRID */}
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Chart 1: Waste Recycled Trend Line */}
          <div className="lg:col-span-8 bg-white rounded-4xl p-6 border border-sage/80 shadow-eco">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-black text-charcoal">Recycling Volume & Carbon Offset Trend</h3>
                <p className="text-xs text-muted">Weekly comparison across verified smart bins</p>
              </div>
              <span className="text-xs font-mono font-bold text-forest">{timeRange.toUpperCase()}</span>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={currentTrends}>
                  <defs>
                    <linearGradient id="wasteGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#20A85A" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#20A85A" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="co2Grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0F5EE" />
                  <XAxis dataKey="name" stroke="#6B756E" fontSize={11} />
                  <YAxis stroke="#6B756E" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '1rem',
                      border: '1px solid #DDEEDC',
                      boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                    }}
                  />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="recycledKg"
                    stroke="#126B3A"
                    strokeWidth={3}
                    fill="url(#wasteGrad)"
                    name="Waste Recycled (KG)"
                  />
                  <Area
                    type="monotone"
                    dataKey="co2SavedKg"
                    stroke="#2563EB"
                    strokeWidth={3}
                    fill="url(#co2Grad)"
                    name="CO₂ Saved (KG)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Category Breakdown Donut */}
          <div className="lg:col-span-4 bg-white rounded-4xl p-6 border border-sage/80 shadow-eco flex flex-col justify-between">
            <div>
              <h3 className="text-base font-black text-charcoal">Waste by Category</h3>
              <p className="text-xs text-muted mb-2">Material distribution breakdown</p>

              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryBreakdown}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {categoryBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-slate-100 text-[11px] font-bold">
              {categoryBreakdown.map((item) => (
                <div key={item.name} className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></span>
                  <span className="text-muted truncate">{item.name}: {item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Chart 3: Green Points Earned Bar Chart */}
        <div className="bg-white rounded-4xl p-6 border border-sage/80 shadow-eco">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-black text-charcoal">Green Points Minting Velocity</h3>
              <p className="text-xs text-muted">Daily GP rewards generated by verified disposals</p>
            </div>
            <span className="text-xs font-mono font-black text-amber-800 bg-amber-50 px-3 py-1 rounded-xl">
              Avg +280 GP / Day
            </span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={currentTrends}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0F5EE" />
                <XAxis dataKey="name" stroke="#6B756E" fontSize={11} />
                <YAxis stroke="#6B756E" fontSize={11} />
                <Tooltip />
                <Bar dataKey="gpEarned" fill="#20A85A" radius={[6, 6, 0, 0]} name="GP Earned" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </main>
    </div>
  );
};
