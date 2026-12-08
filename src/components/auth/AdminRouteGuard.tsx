import React from 'react';
import { Link } from 'react-router-dom';
import { useEcoStore } from '../../store/useEcoStore';
import { isAuthorizedStaff } from '../../utils/rbac';
import { ShieldAlert, ArrowLeft, Lock, ShieldCheck, UserCheck } from 'lucide-react';

interface AdminRouteGuardProps {
  children: React.ReactNode;
}

export const AdminRouteGuard: React.FC<AdminRouteGuardProps> = ({ children }) => {
  const { user, isAuthenticated } = useEcoStore();
  const authorized = isAuthenticated && isAuthorizedStaff(user.role);

  if (!authorized) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4 selection:bg-rose-500 selection:text-white">
        <div className="max-w-xl w-full bg-slate-900/90 border-2 border-rose-500/50 rounded-3xl p-6 sm:p-10 shadow-2xl backdrop-blur-xl text-center space-y-6 relative overflow-hidden">
          {/* Subtle warning glow */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Shield Icon */}
          <div className="w-20 h-20 rounded-3xl bg-rose-500/20 border-2 border-rose-500 flex items-center justify-center mx-auto text-rose-400 shadow-lg shadow-rose-500/20">
            <ShieldAlert className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 bg-rose-500/20 text-rose-300 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border border-rose-500/40">
              <Lock className="w-3 h-3" />
              <span>403 FORBIDDEN • MUNICIPAL CLEARANCE REQUIRED</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Access Restricted to Municipal Staff
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
              This administrative portal contains confidential citywide waste infrastructure telemetry, citizen user database records, hardware provisioning, and automated dispatch operations.
            </p>
          </div>

          {/* User's current status pill */}
          <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 text-left space-y-2 text-xs">
            <div className="flex items-center justify-between text-slate-400">
              <span>Your Current Identity:</span>
              <span className="text-white font-bold">{user.name || 'Citizen Recycler'}</span>
            </div>
            <div className="flex items-center justify-between text-slate-400">
              <span>Assigned Security Role:</span>
              <span className="font-mono font-black text-amber-400 bg-amber-950/50 px-2 py-0.5 rounded border border-amber-800/60">
                {user.role || 'User'} (Public Citizen)
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-400">
              <span>Administrative Data Policy:</span>
              <span className="text-emerald-400 font-bold">Strictly Protected by RBAC</span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="grid sm:grid-cols-2 gap-3 pt-2">
            <Link
              to="/dashboard"
              className="py-3 px-4 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-black text-xs border border-slate-700 transition-all flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4 text-emerald-400" />
              <span>Citizen Dashboard</span>
            </Link>

            <Link
              to="/admin/login"
              className="py-3 px-4 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs shadow-lg shadow-rose-600/30 transition-all flex items-center justify-center gap-2 border border-rose-400"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Municipal Staff Login 🔐</span>
            </Link>
          </div>

          <div className="text-[11px] text-slate-400">
            Municipal Environmental Division • City of Bengaluru
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
