import React, { useState, useRef } from 'react';
import { Header } from '../components/layout/Header';
import { useEcoStore } from '../store/useEcoStore';
import {
  User,
  Bell,
  Moon,
  Sun,
  Shield,
  Lock,
  Smartphone,
  Save,
  CheckCircle2,
  Trash2,
  Camera,
  Upload,
  Sparkles,
  Eye
} from 'lucide-react';
import { soundEffects } from '../utils/audio';

const AVATAR_PRESETS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
  'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=200&q=80',
];

export const SettingsPage: React.FC = () => {
  const { user, updateUserProfile, resetDemoData, theme, setTheme, isHighContrast, toggleHighContrast } = useEcoStore();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone);
  const [city, setCity] = useState(user.city);
  const [saved, setSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file (JPG, PNG, WEBP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        updateUserProfile({ avatar: e.target.result as string });
        soundEffects.playSuccess();
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleImageFile(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    soundEffects.playSuccess();
    updateUserProfile({ name, email, phone, city });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="min-h-screen bg-[#F7FAF4] pb-16 selection:bg-emerald-200">
      <Header
        title="Account & System Settings"
        subtitle="Manage your profile credentials, notification channels, and privacy preferences"
      />

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileInputChange}
        accept="image/*"
        className="hidden"
      />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Profile Picture Upload Card */}
        <div className="bg-white rounded-4xl p-6 sm:p-8 border border-sage/80 shadow-eco">
          <h3 className="text-lg font-black text-charcoal mb-4">Profile Photo</h3>
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div
              onClick={() => fileInputRef.current?.click()}
              className="relative group cursor-pointer"
              title="Click to upload your custom picture"
            >
              <img
                src={user.avatar}
                alt={user.name}
                className="w-24 h-24 rounded-full object-cover border-4 border-emerald-500 shadow-md group-hover:scale-105 transition-transform"
              />
              <div className="absolute inset-0 rounded-full bg-charcoal/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white">
                <Camera className="w-5 h-5 mb-0.5" />
                <span className="text-[9px] font-black uppercase">Change</span>
              </div>
            </div>

            <div className="flex-1 space-y-2 text-center sm:text-left">
              <div className="text-xs font-bold text-charcoal">Upload your custom portrait photo</div>
              <p className="text-[11px] text-muted leading-relaxed">
                Accepts JPG, PNG, WEBP files. Your photo will be visible across the Community, Leaderboard, and Green Wallet profile.
              </p>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 bg-forest hover:bg-forest-light text-white text-xs font-bold rounded-xl shadow-eco transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Choose Photo</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Account Info Form */}
        <div className="bg-white rounded-4xl p-6 sm:p-8 border border-sage/80 shadow-eco">
          <h3 className="text-lg font-black text-charcoal mb-4">Account Profile</h3>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-bold uppercase text-muted block mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-charcoal"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-muted block mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-charcoal"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-bold uppercase text-muted block mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-charcoal"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase text-muted block mb-1">
                  City / Eco-District
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-charcoal"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between">
              {saved && (
                <span className="text-xs font-bold text-forest flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Profile Updated!
                </span>
              )}
              <button
                type="submit"
                className="ml-auto px-6 py-2.5 bg-forest hover:bg-forest-light text-white text-xs font-bold rounded-xl shadow-eco transition-all flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        </div>

        {/* Appearance, OLED Dark Theme & Accessibility */}
        <div className="bg-white rounded-4xl p-6 sm:p-8 border-2 border-slate-300 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-black text-slate-950">Appearance, Theme & Accessibility</h3>
              <p className="text-xs text-slate-600">Customize color modes, pitch-black OLED dark theme, and WCAG AAA high contrast</p>
            </div>
            <span className="px-3 py-1 bg-emerald-100 text-emerald-950 border border-emerald-500 rounded-full text-xs font-black uppercase tracking-wider">
              WCAG 2.1 AAA
            </span>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 pt-2">
            {/* Theme Selector */}
            <div className="p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 space-y-3">
              <span className="text-xs font-black text-slate-950 uppercase tracking-wider block">
                Color Scheme
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={`p-3 rounded-xl border-2 font-black text-xs flex items-center justify-center gap-2 transition-all ${
                    theme === 'light'
                      ? 'bg-white text-emerald-800 border-emerald-600 shadow-md ring-2 ring-emerald-500/30'
                      : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-white'
                  }`}
                >
                  <Sun className="w-4 h-4 text-amber-500" />
                  <span>Light Theme</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={`p-3 rounded-xl border-2 font-black text-xs flex items-center justify-center gap-2 transition-all ${
                    theme === 'dark'
                      ? 'bg-black text-emerald-400 border-emerald-500 shadow-md ring-2 ring-emerald-400/40'
                      : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-white'
                  }`}
                >
                  <Moon className="w-4 h-4 text-emerald-400" />
                  <span>OLED Black</span>
                </button>
              </div>
              <p className="text-[11px] font-bold text-slate-600">
                OLED Dark uses pure #000000 pitch-black canvas with luminous emerald accents and maximum battery conservation.
              </p>
            </div>

            {/* WCAG AAA High Contrast Toggle */}
            <div className="p-4 rounded-2xl bg-slate-50 border-2 border-slate-200 space-y-3">
              <span className="text-xs font-black text-slate-950 uppercase tracking-wider block">
                High Contrast Mode (WCAG 2.1 AAA)
              </span>
              <button
                type="button"
                onClick={toggleHighContrast}
                className={`w-full p-3 rounded-xl border-2 font-black text-xs flex items-center justify-between transition-all ${
                  isHighContrast
                    ? 'bg-black text-yellow-300 border-yellow-400 shadow-md ring-2 ring-yellow-400/40'
                    : 'bg-white text-slate-900 border-slate-300 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  <span>High Contrast Mode</span>
                </div>
                <span className="font-mono text-[11px] px-2 py-0.5 rounded-full bg-slate-200 text-slate-950">
                  {isHighContrast ? 'ENABLED (AAA)' : 'STANDARD'}
                </span>
              </button>
              <p className="text-[11px] font-bold text-slate-600">
                Guarantees &gt;7.0:1 color contrast on all text, distinct colored status indicators, and 2px high-visibility element borders.
              </p>
            </div>
          </div>
        </div>

        {/* Preferences */}
        <div className="bg-white rounded-4xl p-6 sm:p-8 border border-sage/80 shadow-eco space-y-4">
          <h3 className="text-lg font-black text-charcoal">Preferences & Notifications</h3>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <div>
                <span className="font-bold text-charcoal block">Smart Bin Proximity Alerts</span>
                <span className="text-muted text-[11px]">Notify when passing nearby empty bins with open capacity</span>
              </div>
              <input type="checkbox" defaultChecked className="w-4 h-4 text-forest rounded" />
            </div>

            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <div>
                <span className="font-bold text-charcoal block">Daily Streak Reminders</span>
                <span className="text-muted text-[11px]">Keep your recycling streak active to earn XP bonuses</span>
              </div>
              <input type="checkbox" defaultChecked className="w-4 h-4 text-forest rounded" />
            </div>

            <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
              <div>
                <span className="font-bold text-charcoal block">Synthesizer Sound Effects</span>
                <span className="text-muted text-[11px]">Tactile audio chimes on coin minting and laser scanning</span>
              </div>
              <input type="checkbox" defaultChecked className="w-4 h-4 text-forest rounded" />
            </div>
          </div>
        </div>

        {/* Demo Management */}
        <div className="bg-white rounded-4xl p-6 sm:p-8 border border-sage/80 shadow-eco flex items-center justify-between">
          <div>
            <h3 className="text-base font-black text-charcoal">Reset Hackathon Demo Data</h3>
            <p className="text-xs text-muted">Restore starting state (2,450 GP, Level 4, initial smart bins)</p>
          </div>
          <button
            onClick={() => {
              if (window.confirm('Reset all demo data back to default starting state?')) {
                resetDemoData();
                soundEffects.playSuccess();
              }
            }}
            className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl border border-rose-200 transition-colors flex items-center gap-1.5"
          >
            <Trash2 className="w-4 h-4" />
            <span>Reset Demo Store</span>
          </button>
        </div>
      </main>
    </div>
  );
};
