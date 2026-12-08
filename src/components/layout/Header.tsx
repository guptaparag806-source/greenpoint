import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bell,
  Cpu,
  Flame,
  Volume2,
  VolumeX,
  Coins,
  Sparkles,
  ShoppingBag,
  RotateCcw,
  Trophy,
  Radio,
  Eye,
  SunDim,
  Moon,
  Sun
} from 'lucide-react';
import { useEcoStore } from '../../store/useEcoStore';
import { NotificationDrawer } from './NotificationDrawer';
import { canViewRawTelemetry, getRoleBadge, isAuthorizedStaff } from '../../utils/rbac';
import { UserRole } from '../../types';
import { ShieldCheck, ChevronDown, UserCheck } from 'lucide-react';

interface HeaderProps {
  title?: string;
  subtitle?: string;
}

export const Header: React.FC<HeaderProps> = ({ title, subtitle }) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const {
    user,
    cart,
    notifications,
    isSoundEnabled,
    toggleSound,
    isHighContrast,
    toggleHighContrast,
    theme,
    toggleTheme,
    isIoTSimulatorOpen,
    setIoTSimulatorOpen,
    isHardwareBridgeOpen,
    setHardwareBridgeOpen,
    resetDemoData,
    setUserRole,
  } = useEcoStore();
  const currentRole = user.role || 'User';
  const roleBadge = getRoleBadge(currentRole);
  const isStaff = isAuthorizedStaff(currentRole);
  const isAuthorized = canViewRawTelemetry(currentRole);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <>
      <header className="sticky top-0 z-20 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md border-b-2 border-slate-200 dark:border-slate-800 px-2.5 sm:px-6 py-2 sm:py-3 flex items-center justify-between shadow-soft-xs gap-1.5 sm:gap-2 transition-colors">
        {/* Left Title / Subtitle */}
        <div className="min-w-0 flex-1">
          {title ? (
            <div>
              <h1 className="text-xs sm:text-xl lg:text-2xl font-black tracking-tight text-slate-950 dark:text-white truncate">
                {title}
              </h1>
              {subtitle && <p className="text-[10px] sm:text-xs text-slate-600 dark:text-slate-400 font-bold truncate hidden sm:block mt-0.5">{subtitle}</p>}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="w-2 sm:w-2.5 h-2 sm:h-2.5 rounded-full bg-emerald-600 animate-ping"></span>
              <span className="text-[10px] sm:text-xs font-black text-emerald-950 dark:text-emerald-300 uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950/80 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full border-2 border-emerald-500 truncate">
                GreenPoints Live
              </span>
            </div>
          )}
        </div>

        {/* Right Status Counters & Triggers */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* OLED BLACK DARK THEME TOGGLE */}
          <button
            type="button"
            onClick={toggleTheme}
            className={`flex items-center justify-center gap-1.5 w-8 h-8 sm:w-auto sm:px-3 sm:py-1.5 rounded-xl text-xs font-black border-2 transition-all cursor-pointer shadow-soft-xs ${
              theme === 'dark'
                ? 'bg-black text-emerald-300 border-emerald-500 shadow-md ring-2 ring-emerald-500/40'
                : 'bg-white text-slate-900 border-slate-300 hover:bg-slate-100 hover:text-black hover:border-slate-400'
            }`}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to OLED Pitch Black Dark Theme'}
          >
            {theme === 'dark' ? (
              <Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-400" />
            ) : (
              <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500" />
            )}
            <span className="hidden md:inline">
              {theme === 'dark' ? 'OLED Dark' : 'Light Theme'}
            </span>
          </button>

          {/* HIGH CONTRAST MODE TOGGLE (WCAG AAA ACCESSIBILITY) - Desktop/tablet only */}
          <button
            type="button"
            onClick={toggleHighContrast}
            className={`hidden sm:flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-black border-2 transition-all cursor-pointer shadow-soft-xs ${
              isHighContrast
                ? 'bg-black text-yellow-300 border-yellow-400 ring-2 ring-yellow-400'
                : 'bg-white text-slate-900 border-slate-300 hover:bg-slate-100 hover:text-black hover:border-slate-400'
            }`}
            title={isHighContrast ? 'Disable High Contrast Mode' : 'Enable WCAG AAA High Contrast Mode'}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>
              {isHighContrast ? 'AAA (ON)' : 'Standard'}
            </span>
          </button>

          {/* RBAC ROLE BADGE & CONTROL */}
          {isStaff ? (
            <div className="relative">
              <button
                onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
                className={`hidden sm:flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-black border-2 transition-all cursor-pointer shadow-soft-xs ${roleBadge.badgeBg} ${roleBadge.textColor}`}
                title="Municipal Clearance Active • Click to switch staff clearance level"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span className="hidden md:inline">{roleBadge.label}</span>
                <span className="md:hidden">{currentRole}</span>
                <ChevronDown className="w-3 h-3 opacity-70" />
              </button>

              {isRoleDropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 rounded-2xl p-2 shadow-soft-xl border-2 border-slate-300 dark:border-slate-700 z-50 animate-in zoom-in-95">
                  <div className="text-[10px] font-black uppercase text-slate-900 dark:text-slate-200 px-2 py-1 border-b border-slate-200 dark:border-slate-800 mb-1">
                    Municipal Clearance Role
                  </div>
                  {(['Collector', 'Operator', 'Admin'] as UserRole[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        setUserRole(r);
                        setIsRoleDropdownOpen(false);
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-black transition-all flex items-center justify-between cursor-pointer ${
                        currentRole === r
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'text-slate-900 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span>
                        {r === 'Collector' && '🚛 Waste Collector'}
                        {r === 'Operator' && '🏛️ Municipal Operator'}
                        {r === 'Admin' && '🛡️ System Admin'}
                      </span>
                      {currentRole === r && <span className="text-[10px] font-mono font-black">ACTIVE</span>}
                    </button>
                  ))}
                  <div className="border-t border-slate-200 dark:border-slate-800 my-1"></div>
                  <button
                    type="button"
                    onClick={() => {
                      setUserRole('User');
                      setIsRoleDropdownOpen(false);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all flex items-center gap-1.5"
                  >
                    <span>👤 Switch to Citizen View</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div
              className={`hidden sm:flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-black border-2 shadow-soft-xs ${roleBadge.badgeBg} ${roleBadge.textColor}`}
              title="Registered Citizen Recycler Account • Clean distraction-free view"
            >
              <UserCheck className="w-3.5 h-3.5 text-emerald-800" />
              <span className="hidden md:inline">Citizen Recycler</span>
              <span className="md:hidden">Citizen</span>
            </div>
          )}

          {/* Authorized Monitoring Shortcut Link (If Staff/Admin) */}
          {isAuthorized && (
            <Link
              to="/admin/monitoring"
              className="hidden lg:flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-black bg-sky-100 text-sky-950 border-2 border-sky-400 hover:bg-sky-200 shadow-soft-xs transition-all hover:scale-105 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-sky-800" />
              <span>Monitoring 🔐</span>
            </Link>
          )}
          {/* Leaderboard Link (Visible on sm+) */}
          <Link
            to="/leaderboard"
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-white border-2 border-slate-300 dark:border-slate-700 shadow-soft-xs transition-all hover:scale-105 cursor-pointer"
          >
            <Trophy className="w-3.5 h-3.5 text-amber-600" />
            <span>🥇 Leaderboard</span>
          </Link>

          {/* Hackathon Pitch Deck Link (Visible on lg+) */}
          <Link
            to="/pitch"
            className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-white border-2 border-slate-300 dark:border-slate-700 shadow-soft-xs transition-all hover:scale-105 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>🏆 Pitch Hub</span>
          </Link>

          {/* IoT Telemetry Edge Controller Trigger (Authorized Staff Only) */}
          {isAuthorized && (
            <button
              onClick={() => setIoTSimulatorOpen(!isIoTSimulatorOpen)}
              className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black border-2 transition-all cursor-pointer ${
                isIoTSimulatorOpen
                  ? 'bg-emerald-700 text-white border-emerald-800 shadow-soft'
                  : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white border-slate-300 dark:border-slate-700 hover:bg-slate-100 hover:border-emerald-400'
              }`}
            >
              <Cpu className="w-4 h-4 text-emerald-700" />
              <span>IoT Controller</span>
            </button>
          )}

          {/* Hardware ESP32 BLE / Wi-Fi / GPS Bridge Trigger (Authorized Staff Only) */}
          {isAuthorized && (
            <button
              onClick={() => setHardwareBridgeOpen(!isHardwareBridgeOpen)}
              className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black border-2 transition-all cursor-pointer ${
                isHardwareBridgeOpen
                  ? 'bg-sky-700 text-white border-sky-800 shadow-soft'
                  : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white border-slate-300 dark:border-slate-700 hover:bg-slate-100 hover:border-sky-400'
              }`}
            >
              <Radio className="w-3.5 h-3.5 text-sky-700" />
              <span>ESP32 Lab</span>
            </button>
          )}

          {/* Sound Toggle (Visible on sm+) */}
          <button
            onClick={toggleSound}
            title={isSoundEnabled ? 'Audio FX Enabled' : 'Audio FX Muted'}
            className="hidden sm:flex w-9 h-9 rounded-xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 items-center justify-center text-slate-700 dark:text-slate-300 hover:text-black hover:border-slate-400 transition-colors cursor-pointer shadow-soft-xs"
          >
            {isSoundEnabled ? <Volume2 className="w-4 h-4 text-emerald-700" /> : <VolumeX className="w-4 h-4 text-slate-600" />}
          </button>

          {/* Daily Streak Badge */}
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-100 dark:bg-amber-950/80 border-2 border-amber-400 text-amber-950 dark:text-amber-300 text-xs font-black shadow-soft-xs">
            <Flame className="w-4 h-4 text-amber-600" />
            <span>{user.streakDays} Day Streak</span>
          </div>

          {/* Green Points Live Counter Pill */}
          <Link
            to="/wallet"
            className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs sm:text-sm border-2 border-emerald-800 shadow-soft hover:scale-[1.02] transition-transform"
          >
            <Coins className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300 shrink-0" />
            <span className="font-mono">{user.greenPoints.toLocaleString()}</span>
            <span className="hidden xs:inline text-[10px] font-bold text-emerald-200">GP</span>
          </Link>

          {/* Cart Icon */}
          <Link
            to="/cart"
            className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 flex items-center justify-center text-slate-900 dark:text-white hover:border-slate-400 transition-colors shadow-soft-xs"
          >
            <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-emerald-700 text-white text-[10px] font-black flex items-center justify-center shadow-xs">
                {cartCount}
              </span>
            )}
          </Link>

          {/* Notification Bell */}
          <button
            onClick={() => setNotifOpen(true)}
            className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white dark:bg-slate-900 border-2 border-slate-300 dark:border-slate-700 flex items-center justify-center text-slate-900 dark:text-white hover:border-slate-400 transition-colors cursor-pointer shadow-soft-xs"
          >
            <Bell className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full bg-red-600 border-2 border-white animate-pulse"></span>
            )}
          </button>

          {/* User Profile Avatar Pill */}
          <Link
            to="/profile"
            className="hidden md:flex items-center gap-2 pl-2 pr-3 py-1 rounded-full bg-white border-2 border-slate-300 hover:border-slate-400 transition-all shadow-soft-xs group"
          >
            <div className="relative">
              <img
                src={user.avatar}
                alt={user.name}
                className="w-7 h-7 rounded-full object-cover ring-2 ring-emerald-400/50"
              />
              <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-500 border border-white"></span>
            </div>
            <span className="text-xs font-bold text-charcoal group-hover:text-forest truncate max-w-[100px]">
              {user.name.split(' ')[0]}
            </span>
          </Link>
        </div>
      </header>

      {/* Slide-over Notification Drawer */}
      <NotificationDrawer isOpen={notifOpen} onClose={() => setNotifOpen(false)} />
    </>
  );
};
