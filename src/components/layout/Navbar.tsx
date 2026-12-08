import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Leaf, Volume2, VolumeX, Cpu, ArrowRight, Menu, X, ShieldCheck } from 'lucide-react';
import { useEcoStore } from '../../store/useEcoStore';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isSoundEnabled, toggleSound, isIoTSimulatorOpen, setIoTSimulatorOpen, user, isAuthenticated } = useEcoStore();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: '3D Studio 🧊', path: '/3d' },
    { name: 'Leaderboard 🥇', path: '/leaderboard' },
    { name: 'Smart Bins', path: '/smart-bins' },
    { name: 'Rewards', path: '/rewards' },
    { name: 'Community', path: '/community' },
    { name: 'Analytics', path: '/analytics' },
    { name: 'Pitch Hub 🏆', path: '/pitch' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-soft-xs py-3'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500 flex items-center justify-center text-white shadow-soft group-hover:scale-105 transition-transform">
            <Leaf className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xl font-extrabold tracking-tight text-charcoal flex items-center gap-1.5">
              GREENPOINTS
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                Eco
              </span>
            </div>
            <p className="text-[10px] font-semibold tracking-widest text-muted uppercase">
              Smart Waste Ecosystem
            </p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1 bg-white/85 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-200/80 shadow-soft-xs">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-all ${
                location.pathname === link.path
                  ? 'bg-emerald-500 text-white shadow-soft font-bold'
                  : 'text-slate-600 hover:text-charcoal hover:bg-slate-50'
              }`}
            >
              {link.name}
            </Link>
          ))}
        </nav>

        {/* Action Controls & Auth */}
        <div className="hidden sm:flex items-center gap-2.5">
          {/* Sound Toggle */}
          <button
            onClick={toggleSound}
            title={isSoundEnabled ? 'Disable Audio FX' : 'Enable Audio FX'}
            className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-muted hover:text-charcoal hover:border-slate-300 transition-colors shadow-soft-xs cursor-pointer"
          >
            {isSoundEnabled ? <Volume2 className="w-4 h-4 text-emerald-600" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* IoT Simulator HUD Toggle */}
          <button
            onClick={() => setIoTSimulatorOpen(!isIoTSimulatorOpen)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              isIoTSimulatorOpen
                ? 'bg-amber-50 border-amber-300 text-amber-800 shadow-soft-xs'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300 shadow-soft-xs'
            }`}
          >
            <Cpu className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
            <span>IoT Simulator</span>
          </button>

          {/* User Auth CTA */}
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-bold shadow-soft hover:scale-[1.02] transition-all"
            >
              <span>Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:text-charcoal transition-colors"
              >
                Login
              </Link>
              <Link
                to="/onboarding"
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-bold transition-all shadow-soft"
              >
                <span>Get Started</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}
        </div>

        {/* Mobile menu trigger */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            onClick={() => setIoTSimulatorOpen(!isIoTSimulatorOpen)}
            className="p-2 rounded-xl bg-white border border-sage text-amber-600"
          >
            <Cpu className="w-4 h-4" />
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-xl bg-white border border-sage text-charcoal"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white/95 backdrop-blur-xl border-b border-sage px-6 py-4 space-y-3 mt-2 shadow-xl">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-base font-medium text-charcoal hover:text-forest border-b border-sage/40"
            >
              {link.name}
            </Link>
          ))}
          <div className="pt-2 flex flex-col gap-2">
            <Link
              to="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full py-2.5 rounded-xl bg-forest text-white text-center font-semibold text-sm shadow-md"
            >
              Go to Dashboard ({user.greenPoints} GP)
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
