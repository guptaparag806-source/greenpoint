import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  MapPin,
  QrCode,
  Trash2,
  Wallet,
  Gift,
  ShoppingBag,
  Users,
  Trophy,
  HeartHandshake,
  BarChart3,
  User,
  Settings,
  Shield,
  Truck,
  Sparkles,
  AlertTriangle,
  Leaf,
  Box,
  LogOut
} from 'lucide-react';
import { useEcoStore } from '../../store/useEcoStore';
import { soundEffects } from '../../utils/audio';
import { isAuthorizedStaff } from '../../utils/rbac';

export const Sidebar: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useEcoStore();
  const isStaff = isAuthorizedStaff(user?.role);

  const mainNav = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: '3D Digital Twin 🧊', path: '/3d', icon: Box, highlight: true },
    { name: 'Leaderboard 🥇', path: '/leaderboard', icon: Trophy },
    { name: 'Pitch Hub 🏆', path: '/pitch', icon: Sparkles },
    { name: 'Smart Bin Map', path: '/map', icon: MapPin },
    { name: 'Scan & Recycle', path: '/scan', icon: QrCode },
    { name: 'Smart Bins', path: '/smart-bins', icon: Trash2 },
    { name: 'Green Wallet', path: '/wallet', icon: Wallet },
    { name: 'Rewards Store', path: '/rewards', icon: Gift },
    { name: 'Eco Marketplace', path: '/marketplace', icon: ShoppingBag },
    { name: 'Eco Cart & Orders 🛒', path: '/cart', icon: ShoppingBag },
    { name: 'Community', path: '/community', icon: Users },
    { name: 'Challenges', path: '/challenges', icon: Trophy },
    { name: 'Report Waste', path: '/report', icon: AlertTriangle },
    { name: 'Charity Impact', path: '/charity', icon: HeartHandshake },
    { name: 'Analytics', path: '/analytics', icon: BarChart3 },
    { name: 'Smart Collection', path: '/collection', icon: Truck },
    { name: 'Green Rush 2030', path: '/future', icon: Sparkles },
  ];

  const bottomNav = [
    { name: 'Profile & XP', path: '/profile', icon: User },
    ...(isStaff
      ? [
          { name: 'Authorized Monitoring 🔐', path: '/admin/monitoring', icon: Shield, badge: 'Operator' },
          { name: 'Admin Portal', path: '/admin', icon: Shield, badge: 'City Gov' },
        ]
      : [
          { name: 'Municipal Staff Portal 🔐', path: '/admin/login', icon: Shield, badge: 'Gov' },
        ]),
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <aside className="hidden md:flex flex-col w-64 bg-white/95 backdrop-blur-md border-r-2 border-slate-300 h-screen sticky top-0 z-30 select-none shadow-soft-xs">
      {/* Brand Header */}
      <div className="p-5 border-b-2 border-slate-200 flex items-center gap-3">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-emerald-700 flex items-center justify-center text-white shadow-soft group-hover:scale-105 transition-transform">
            <Leaf className="w-5 h-5" />
          </div>
          <div>
            <div className="font-black text-slate-950 text-base leading-tight tracking-tight">
              GREENPOINTS
            </div>
            <div className="text-[10px] font-black text-emerald-800 tracking-wider uppercase">
              Smart Ecosystem
            </div>
          </div>
        </Link>
      </div>

      {/* Main Navigation links */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        <div className="px-3 pb-2 text-[10px] font-black uppercase tracking-wider text-slate-900">
          Eco Workspace
        </div>
        {mainNav.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                  isActive
                    ? item.highlight
                      ? 'bg-emerald-700 text-white shadow-soft font-black border-2 border-emerald-800'
                      : 'bg-emerald-100 text-emerald-950 font-black border-2 border-emerald-500 shadow-soft-xs'
                    : item.highlight
                    ? 'bg-sky-100 text-sky-950 hover:bg-sky-200 border-2 border-sky-400 font-bold'
                    : 'text-slate-800 hover:text-black hover:bg-slate-100'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive && !item.highlight ? 'text-emerald-800' : ''}`} />
                    <span>{item.name}</span>
                  </div>
                  {item.highlight && (
                    <span className="w-2.5 h-2.5 rounded-full bg-sky-500 animate-ping"></span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}

        <div className="pt-4 px-3 pb-2 text-[10px] font-black uppercase tracking-wider text-slate-900">
          System & Control
        </div>
        {bottomNav.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center justify-between px-3.5 py-2 rounded-xl text-sm font-bold transition-all ${
                  isActive
                    ? 'bg-emerald-100 text-emerald-950 font-black border-2 border-emerald-500 shadow-soft-xs'
                    : 'text-slate-800 hover:text-black hover:bg-slate-100'
                }`
              }
            >
              <div className="flex items-center gap-3">
                <Icon className="w-4 h-4" />
                <span>{item.name}</span>
              </div>
              {item.badge && (
                <span className="text-[9px] font-black uppercase px-2 py-0.5 rounded bg-slate-200 text-slate-900 border border-slate-400">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </div>

      {/* User Profile Mini Card at Bottom */}
      <div className="p-3 border-t-2 border-slate-200 bg-slate-50 flex items-center justify-between gap-1">
        <Link
          to="/profile"
          className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-white transition-all border border-transparent hover:border-slate-300 shadow-soft-xs group flex-1 min-w-0"
        >
          <img
            src={user.avatar}
            alt={user.name}
            className="w-9 h-9 rounded-full object-cover border-2 border-emerald-600 shadow-soft-xs bg-emerald-50"
          />
          <div className="flex-1 min-w-0">
            <div className="text-xs font-black text-slate-950 truncate group-hover:text-emerald-800">
              {user.name}
            </div>
            <div className="text-[10px] font-black text-emerald-900 flex items-center gap-1">
              <span className="truncate">{user.rankTitle}</span>
            </div>
          </div>
        </Link>

        {/* 1-Click Logout Button */}
        <button
          onClick={() => {
            soundEffects.playCoin();
            logout();
            navigate('/login');
          }}
          title="Log Out of GreenPoints"
          className="w-8 h-8 rounded-xl bg-white hover:bg-red-100 text-slate-700 hover:text-red-700 border-2 border-slate-300 flex items-center justify-center transition-colors cursor-pointer shrink-0 shadow-soft-xs"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
};
