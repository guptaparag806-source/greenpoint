import React, { useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  MapPin,
  QrCode,
  Trophy,
  Menu,
  X,
  Gift,
  ShoppingBag,
  Wallet,
  Users,
  AlertTriangle,
  HeartHandshake,
  BarChart3,
  Truck,
  Sparkles,
  Settings,
  Shield,
  User,
  Leaf,
  ChevronRight,
  Flame,
  Coins,
  Box
} from 'lucide-react';
import { useEcoStore } from '../../store/useEcoStore';
import { soundEffects } from '../../utils/audio';
import { isAuthorizedStaff } from '../../utils/rbac';

export const MobileNav: React.FC = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { user, cart } = useEcoStore();
  const location = useLocation();
  const isStaff = isAuthorizedStaff(user?.role);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const mainBottomTabs = [
    { name: 'Home', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Live Map', path: '/map', icon: MapPin },
    { name: 'Scan & Earn', path: '/scan', icon: QrCode, primary: true },
    { name: 'Rankings', path: '/leaderboard', icon: Trophy },
    { name: 'Menu', action: () => setDrawerOpen(true), icon: Menu, isMenuTrigger: true },
  ];

  const drawerNavSections = [
    {
      title: 'Ecosystem & Rewards',
      items: [
        { name: 'Rewards Store', path: '/rewards', icon: Gift, color: 'text-amber-600 bg-amber-50' },
        { name: 'Eco Marketplace', path: '/marketplace', icon: ShoppingBag, color: 'text-emerald-600 bg-emerald-50' },
        { name: 'Eco Cart & Orders 🛒', path: '/cart', icon: ShoppingBag, color: 'text-amber-600 bg-amber-50 font-bold' },
        { name: 'Green Wallet & Ledger', path: '/wallet', icon: Wallet, color: 'text-blue-600 bg-blue-50' },
        { name: 'Charity Giving Impact', path: '/charity', icon: HeartHandshake, color: 'text-rose-600 bg-rose-50' },
      ],
    },
    {
      title: 'Community & Action',
      items: [
        { name: 'Community Feed', path: '/community', icon: Users, color: 'text-purple-600 bg-purple-50' },
        { name: 'Eco Challenges', path: '/challenges', icon: Trophy, color: 'text-amber-600 bg-amber-50' },
        { name: 'Report Overflow Waste', path: '/report', icon: AlertTriangle, color: 'text-red-600 bg-red-50' },
        { name: 'Analytics & Carbon Saved', path: '/analytics', icon: BarChart3, color: 'text-teal-600 bg-teal-50' },
      ],
    },
    {
      title: 'Smart City & Admin',
      items: [
        { name: '🧊 3D Digital Twin Studio', path: '/3d', icon: Box, color: 'text-emerald-600 bg-emerald-100 font-bold' },
        { name: '🏆 Pitch Deck & Judge Hub', path: '/pitch', icon: Sparkles, color: 'text-amber-600 bg-amber-100 font-black' },
        { name: 'Smart Collection Fleet', path: '/collection', icon: Truck, color: 'text-slate-700 bg-slate-100' },
        ...(isStaff ? [
          { name: 'Authorized Monitoring 🔐', path: '/admin/monitoring', icon: Shield, color: 'text-sky-600 bg-sky-50 font-bold' },
          { name: 'Admin Control Portal', path: '/admin', icon: Shield, color: 'text-indigo-600 bg-indigo-50 font-bold' },
        ] : [
          { name: 'Municipal Staff Portal 🔐', path: '/admin/login', icon: Shield, color: 'text-slate-700 bg-slate-100' },
        ]),
        { name: 'Profile & Custom Avatar', path: '/profile', icon: User, color: 'text-emerald-600 bg-emerald-50' },
        { name: 'Settings & Diagnostics', path: '/settings', icon: Settings, color: 'text-slate-600 bg-slate-100' },
      ],
    },
  ];

  return (
    <>
      {/* BOTTOM FLOATING NAV BAR */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl border-t border-slate-200/80 dark:border-slate-800 px-2 sm:px-4 py-1.5 flex items-center justify-around shadow-soft-lg pb-safe select-none transition-colors">
        {mainBottomTabs.map((tab, idx) => {
          const Icon = tab.icon;

          if (tab.primary) {
            return (
              <NavLink
                key={tab.path || idx}
                to={tab.path!}
                onClick={() => soundEffects.playCoin()}
                className="relative -top-5 flex flex-col items-center group cursor-pointer"
              >
                <div className="w-14 h-14 rounded-full bg-emerald-500 dark:bg-emerald-600 text-white flex items-center justify-center shadow-soft border-4 border-white dark:border-slate-950 group-hover:scale-105 active:scale-95 transition-all">
                  <Icon className="w-6 h-6 animate-pulse" />
                </div>
                <span className="text-[10px] font-black text-emerald-700 dark:text-emerald-400 mt-0.5 tracking-tight">
                  Scan & Earn
                </span>
              </NavLink>
            );
          }

          if (tab.isMenuTrigger) {
            return (
              <button
                key={idx}
                onClick={() => {
                  soundEffects.playCoin();
                  tab.action?.();
                }}
                className="flex flex-col items-center justify-center py-1 px-3 rounded-2xl text-charcoal-light dark:text-slate-400 hover:text-forest dark:hover:text-emerald-400 active:scale-95 transition-all cursor-pointer"
              >
                <div className="relative">
                  <Icon className="w-5 h-5" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-500"></span>
                  )}
                </div>
                <span className="text-[10px] font-bold mt-0.5">{tab.name}</span>
              </button>
            );
          }

          return (
            <NavLink
              key={tab.path}
              to={tab.path!}
              onClick={() => soundEffects.playCoin()}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1 px-3 rounded-2xl transition-all cursor-pointer ${
                  isActive
                    ? 'text-forest dark:text-emerald-400 font-black scale-105'
                    : 'text-muted dark:text-slate-400 hover:text-charcoal dark:hover:text-slate-200 active:scale-95'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className="relative">
                    <Icon className="w-5 h-5" />
                    {isActive && (
                      <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-forest dark:bg-emerald-400"></span>
                    )}
                  </div>
                  <span className="text-[10px] mt-0.5">{tab.name}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* FULL-SCREEN SLIDE-OVER MOBILE DRAWER */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex justify-end">
          {/* Backdrop */}
          <div
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-charcoal/70 dark:bg-black/80 backdrop-blur-sm transition-opacity"
          ></div>

          {/* Drawer Sheet */}
          <div className="relative w-4/5 max-w-sm bg-white dark:bg-slate-900 h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-right duration-300">
            {/* Header User Profile Banner */}
            <div className="p-5 bg-gradient-to-tr from-forest to-emerald text-white flex items-center justify-between shadow-md">
              <Link
                to="/profile"
                onClick={() => setDrawerOpen(false)}
                className="flex items-center gap-3"
              >
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-12 h-12 rounded-2xl object-cover border-2 border-white shadow-md"
                />
                <div>
                  <div className="text-sm font-black truncate">{user.name}</div>
                  <div className="text-[11px] text-emerald-200 font-medium flex items-center gap-1.5">
                    <Coins className="w-3 h-3 text-amber-300" />
                    <span>{user.greenPoints.toLocaleString()} GP</span>
                    <span>•</span>
                    <span className="flex items-center gap-0.5 text-orange-200">
                      <Flame className="w-3 h-3" />
                      {user.streakDays}d
                    </span>
                  </div>
                </div>
              </Link>

              <button
                onClick={() => setDrawerOpen(false)}
                className="w-8 h-8 rounded-xl bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Navigation Sections */}
            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              {drawerNavSections.map((sec, i) => (
                <div key={i} className="space-y-1.5">
                  <div className="text-[10px] font-black text-muted dark:text-slate-400 uppercase tracking-wider px-2">
                    {sec.title}
                  </div>
                  <div className="space-y-1">
                    {sec.items.map((item) => {
                      const ItemIcon = item.icon;
                      const isCurrent = location.pathname === item.path;

                      return (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={() => {
                            soundEffects.playCoin();
                            setDrawerOpen(false);
                          }}
                          className={`p-2.5 rounded-2xl flex items-center justify-between transition-all ${
                            isCurrent
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-forest dark:text-emerald-300 font-black border border-emerald-200 dark:border-emerald-800 shadow-sm'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800/80 text-charcoal dark:text-slate-200'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${item.color}`}>
                              <ItemIcon className="w-4 h-4" />
                            </div>
                            <span className="text-xs font-bold">{item.name}</span>
                          </div>
                          <ChevronRight className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* Drawer Footer */}
            <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex items-center justify-between text-xs font-bold text-muted dark:text-slate-400">
              <span className="flex items-center gap-1.5 text-forest dark:text-emerald-400">
                <Leaf className="w-3.5 h-3.5" />
                GreenPoints Eco v2.0
              </span>
              <Link
                to="/pitch"
                onClick={() => setDrawerOpen(false)}
                className="text-amber-700 dark:text-amber-400 font-extrabold hover:underline"
              >
                🏆 Pitch Deck
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
};