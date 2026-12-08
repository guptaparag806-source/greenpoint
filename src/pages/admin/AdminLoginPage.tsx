import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Lock,
  Mail,
  KeyRound,
  Shield,
  ArrowRight,
  ArrowLeft,
  AlertTriangle,
  UserCheck,
  CheckCircle2,
  Building2,
  Cpu,
  Truck
} from 'lucide-react';
import { useEcoStore } from '../../store/useEcoStore';
import { soundEffects } from '../../utils/audio';
import { UserRole } from '../../types';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useEcoStore();

  const [email, setEmail] = useState('');
  const [passcode, setPasscode] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('Admin');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !email.includes('@')) {
      setError('Please enter a valid municipal/official email address.');
      return;
    }
    if (!passcode || passcode.length < 4) {
      setError('Administrative passcode must be at least 4 characters.');
      return;
    }

    soundEffects.playSuccess();
    setSuccessMsg('Identity verified! Granting security clearance...');

    const staffName =
      selectedRole === 'Admin'
        ? 'Dr. Radhakrishnan'
        : selectedRole === 'Operator'
        ? 'Kavita Rao'
        : 'Ramesh Kumar';

    login(
      email.trim(),
      staffName,
      selectedRole,
      '+91 98450 11223',
      'Bengaluru Municipal Command HQ'
    );

    setTimeout(() => {
      if (selectedRole === 'Operator') {
        navigate('/admin/monitoring');
      } else if (selectedRole === 'Collector') {
        navigate('/collection');
      } else {
        navigate('/admin');
      }
    }, 600);
  };

  const handleQuickClearance = (
    demoEmail: string,
    demoName: string,
    role: UserRole,
    dest: string
  ) => {
    soundEffects.playSuccess();
    login(demoEmail, demoName, role, '+91 98450 11223', 'Bengaluru Municipal Command HQ');
    navigate(dest);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 selection:bg-purple-600 selection:text-white relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-3 relative z-10">
        <div className="inline-flex items-center gap-2 bg-purple-500/20 text-purple-300 text-[10px] font-black uppercase tracking-widest px-3.5 py-1 rounded-full border border-purple-500/40">
          <Shield className="w-3.5 h-3.5" />
          <span>OFFICIAL MUNICIPAL COMMAND PORTAL</span>
        </div>

        <div className="flex items-center justify-center gap-3 pt-1">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-700 to-indigo-600 flex items-center justify-center text-white shadow-xl shadow-purple-900/30 border border-purple-400/40">
            <Building2 className="w-6 h-6" />
          </div>
          <div className="text-left">
            <h1 className="text-2xl font-black tracking-tight text-white leading-tight">
              MUNICIPAL INTRANET
            </h1>
            <p className="text-[10px] font-mono uppercase tracking-wider text-purple-300">
              City of Bengaluru • Environmental Dept
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-400 max-w-sm mx-auto">
          Authorized personnel access for infrastructure monitoring, fleet telemetry, citizen database, and waste report verification.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="bg-slate-900/90 border-2 border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-md space-y-6">
          {/* Official Security Warning Banner */}
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div className="text-[11px] leading-relaxed">
              <strong className="block text-amber-200">RESTRICTED ACCESS ONLY</strong>
              Normal citizens must use the public eco-portal. All administrative sessions are cryptographically logged.
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Clearance Role Selector */}
            <div>
              <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1.5">
                Select Administrative Clearance Role
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { role: 'Admin', label: 'Admin', icon: Shield },
                  { role: 'Operator', label: 'Operator', icon: Cpu },
                  { role: 'Collector', label: 'Collector', icon: Truck },
                ].map((item) => {
                  const Icon = item.icon;
                  const isSelected = selectedRole === item.role;
                  return (
                    <button
                      key={item.role}
                      type="button"
                      onClick={() => setSelectedRole(item.role as UserRole)}
                      className={`p-2.5 rounded-xl border-2 text-xs font-black flex flex-col items-center gap-1 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-purple-600/30 border-purple-500 text-white shadow-md'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                      }`}
                    >
                      <Icon className="w-4 h-4 text-purple-400" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Official Email */}
            <div>
              <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                Official Staff / Gov Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. admin@greenpoints.eco or officer@bbmp.gov.in"
                  className="w-full pl-10 pr-3 py-2.5 bg-slate-950 border-2 border-slate-800 focus:border-purple-500 rounded-xl text-xs text-white placeholder:text-slate-600 focus:outline-none"
                />
              </div>
            </div>

            {/* Passcode */}
            <div>
              <label className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1">
                Security Passcode / Master Key
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Enter administrative passcode (e.g. admin123)"
                  className="w-full pl-10 pr-3 py-2.5 bg-slate-950 border-2 border-slate-800 focus:border-purple-500 rounded-xl text-xs text-white placeholder:text-slate-600 focus:outline-none"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-purple-700/30 transition-all flex items-center justify-center gap-2 border border-purple-400/30 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>Authorize & Enter Command Room 🔐</span>
            </button>
          </form>

          {/* Quick Clearance 1-Click Testing Buttons */}
          <div className="pt-4 border-t border-slate-800 space-y-2.5">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 block text-center">
              Quick 1-Click Authorized Staff Testing
            </span>
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() =>
                  handleQuickClearance(
                    'admin.radha@bbmp.gov.in',
                    'Dr. Radhakrishnan (Chief Admin)',
                    'Admin',
                    '/admin'
                  )
                }
                className="w-full px-3 py-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-purple-500/50 rounded-xl text-xs text-left flex items-center justify-between transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Shield className="w-3.5 h-3.5 text-purple-400" />
                  <span className="font-bold text-white">Dr. Radhakrishnan</span>
                  <span className="text-[10px] text-slate-400 font-mono">Chief Administrator</span>
                </div>
                <span className="text-[10px] font-black text-purple-400">ADMIN →</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  handleQuickClearance(
                    'kavita.operator@bbmp.gov.in',
                    'Kavita Rao (Command Operator)',
                    'Operator',
                    '/admin/monitoring'
                  )
                }
                className="w-full px-3 py-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-blue-500/50 rounded-xl text-xs text-left flex items-center justify-between transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Cpu className="w-3.5 h-3.5 text-blue-400" />
                  <span className="font-bold text-white">Kavita Rao</span>
                  <span className="text-[10px] text-slate-400 font-mono">Telemetry Operator</span>
                </div>
                <span className="text-[10px] font-black text-blue-400">MONITORING →</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  handleQuickClearance(
                    'ramesh.fleet@cleanfleet.eco',
                    'Ramesh Kumar (Fleet Dispatcher)',
                    'Collector',
                    '/collection'
                  )
                }
                className="w-full px-3 py-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-amber-500/50 rounded-xl text-xs text-left flex items-center justify-between transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <Truck className="w-3.5 h-3.5 text-amber-400" />
                  <span className="font-bold text-white">Ramesh Kumar</span>
                  <span className="text-[10px] text-slate-400 font-mono">Fleet Supervisor</span>
                </div>
                <span className="text-[10px] font-black text-amber-400">COLLECTION →</span>
              </button>
            </div>
          </div>

          {/* Citizen Link */}
          <div className="pt-2 text-center">
            <Link
              to="/login"
              className="text-xs text-slate-400 hover:text-emerald-400 flex items-center justify-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Are you a public citizen? Go to Citizen Eco-Portal</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
