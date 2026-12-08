import React from 'react';
import { Header } from '../../components/layout/Header';
import { useEcoStore } from '../../store/useEcoStore';
import { HeartHandshake, ShieldCheck, ArrowLeft, CheckCircle2, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export const AdminCharitiesPage: React.FC = () => {
  const { ngos } = useEcoStore();

  return (
    <div className="min-h-screen bg-[#F7FAF4] pb-16 selection:bg-emerald-200">
      <Header
        title="Admin • NGO Partner & Audit Hub"
        subtitle="Verify environmental credentials, inspect 90/10 fund distribution, and approve grant allocations"
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-muted hover:text-forest transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Admin Overview</span>
          </Link>
          <span className="text-xs font-mono font-bold text-forest bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            {ngos.length} Verified Partners Active
          </span>
        </div>

        {/* NGOs Table */}
        <div className="bg-white rounded-4xl p-6 sm:p-8 border border-sage/80 shadow-eco">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 uppercase text-muted font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3">NGO Organization</th>
                  <th className="p-3">Domain Category</th>
                  <th className="p-3">Total GP Raised</th>
                  <th className="p-3">Campaign Goal</th>
                  <th className="p-3">Active Donors</th>
                  <th className="p-3">Audit Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {ngos.map((ngo) => (
                  <tr key={ngo.id} className="hover:bg-slate-50/80">
                    <td className="p-3 font-bold text-charcoal flex items-center gap-2">
                      <img src={ngo.logo} alt={ngo.name} className="w-8 h-8 rounded-lg object-cover" />
                      <span>{ngo.name}</span>
                    </td>
                    <td className="p-3 text-muted">{ngo.category}</td>
                    <td className="p-3 font-mono font-black text-forest">{ngo.raisedGP.toLocaleString()} GP</td>
                    <td className="p-3 font-mono text-muted">{ngo.goalGP.toLocaleString()} GP</td>
                    <td className="p-3 font-bold text-charcoal">{ngo.donorCount} Supporters</td>
                    <td className="p-3">
                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full flex items-center gap-1 w-fit">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Verified (90% Direct)
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};
