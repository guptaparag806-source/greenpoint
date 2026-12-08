import React from 'react';
import { Header } from '../../components/layout/Header';
import { useEcoStore } from '../../store/useEcoStore';
import { Link } from 'react-router-dom';
import {
  Shield,
  Users,
  Trash2,
  AlertTriangle,
  Gift,
  HeartHandshake,
  TrendingUp,
  Activity,
  CheckCircle2,
  Truck,
  ArrowRight,
  Scale,
  CloudSun,
  Coins
} from 'lucide-react';

export const AdminDashboardPage: React.FC = () => {
  const { smartBins, reports, rewards, ngos } = useEcoStore();

  const pendingReports = reports.filter((r) => r.status === 'Pending').length;
  const criticalBins = smartBins.filter((b) => b.status === 'Collection Required').length;

  const adminStats = [
    { title: 'TOTAL USERS', val: '50,420', change: '+840 this week', icon: Users, color: 'text-blue-600 bg-blue-50' },
    { title: 'ACTIVE SMART BINS', val: '8,520', change: '99.8% Uptime', icon: Trash2, color: 'text-emerald-700 bg-emerald-50' },
    { title: 'WASTE RECYCLED', val: '320K KG', change: '+14.2K KG', icon: Scale, color: 'text-forest bg-sage' },
    { title: 'GP DISTRIBUTED', val: '2.4M GP', change: '+180K GP minted', icon: Coins, color: 'text-amber-700 bg-amber-50' },
    { title: 'CO₂ PREVENTED', val: '124K KG', change: '+6.2K KG', icon: CloudSun, color: 'text-teal-700 bg-teal-50' },
  ];

  const adminSubNav = [
    { name: 'City Overview', path: '/admin', icon: Shield, active: true },
    { name: 'Authorized Monitoring 🔐', path: '/admin/monitoring', icon: Activity, badge: criticalBins > 0 ? `${criticalBins} Urgent` : undefined },
    { name: 'Users & Roles', path: '/admin/users', icon: Users },
    { name: 'Smart Bins Node Manager', path: '/admin/bins', icon: Trash2 },
    { name: 'Citizen Waste Reports', path: '/admin/reports', icon: AlertTriangle, badge: pendingReports > 0 ? `${pendingReports} New` : undefined },
    { name: 'Rewards Inventory', path: '/admin/rewards', icon: Gift },
    { name: 'NGO Partner Audits', path: '/admin/charities', icon: HeartHandshake },
  ];

  return (
    <div className="min-h-screen bg-[#F7FAF4] pb-16 selection:bg-emerald-200">
      <Header
        title="Municipal Admin & IoT Dispatch Portal"
        subtitle="Metropolis Smart Waste Control Room • Real-time infrastructure management"
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Admin Section Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {adminSubNav.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 ${
                  item.active
                    ? 'bg-charcoal text-white shadow-sm'
                    : 'bg-white text-muted hover:text-charcoal border border-sage/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{item.name}</span>
                {item.badge && (
                  <span className="bg-amber-400 text-charcoal text-[9px] font-black px-1.5 py-0.2 rounded-full">
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        {/* 5 High Level KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {adminStats.map((st, i) => {
            const Icon = st.icon;
            return (
              <div key={i} className="bg-white p-4 rounded-3xl border border-sage/80 shadow-eco">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-muted">{st.title}</span>
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${st.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                </div>
                <div className="text-xl font-black text-charcoal font-mono">{st.val}</div>
                <div className="text-[10px] text-emerald-600 font-bold mt-1">{st.change}</div>
              </div>
            );
          })}
        </div>

        {/* Action Priority Callouts */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Critical Bins Alert */}
          <div className="bg-white rounded-4xl p-6 border border-sage/80 shadow-eco flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-black text-charcoal flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-500" />
                  <span>High Fill Capacity Bins ({criticalBins})</span>
                </h3>
                <span className="text-xs font-bold text-red-600 bg-red-50 px-2.5 py-0.5 rounded-full">
                  Action Required
                </span>
              </div>
              <p className="text-xs text-muted leading-relaxed">
                Smart bins exceeding 90% fill capacity have triggered automated truck route dispatches.
              </p>
            </div>

            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-mono text-charcoal font-bold">4 Trucks In Transit</span>
              <Link
                to="/collection"
                className="px-4 py-2 bg-forest hover:bg-forest-light text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5"
              >
                <span>Open Dispatch Optimizer</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Pending Waste Reports */}
          <div className="bg-white rounded-4xl p-6 border border-sage/80 shadow-eco flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-black text-charcoal flex items-center gap-2">
                  <Shield className="w-4 h-4 text-emerald-600" />
                  <span>Pending Waste Reports ({pendingReports})</span>
                </h3>
                <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full">
                  Verification Queue
                </span>
              </div>
              <p className="text-xs text-muted leading-relaxed">
                Review submitted citizen photos and GPS locations. Approving awards +20 GP to the reporter.
              </p>
            </div>

            <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-muted">Awaiting supervisor review</span>
              <Link
                to="/admin/reports"
                className="px-4 py-2 bg-charcoal hover:bg-charcoal-light text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5"
              >
                <span>Verify Citizen Reports</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
