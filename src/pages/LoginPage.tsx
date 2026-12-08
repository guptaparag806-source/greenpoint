import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Leaf,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Mail,
  Lock,
  User,
  CheckCircle2,
  AlertCircle,
  Phone,
  MapPin,
  Camera,
  Upload,
  Eye,
  EyeOff,
  Locate,
  UserPlus,
  LogIn,
  Shield
} from 'lucide-react';
import { useEcoStore, DEFAULT_AVATAR } from '../store/useEcoStore';
import { soundEffects } from '../utils/audio';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, registerUser } = useEcoStore();

  // Mode: 'signin' | 'signup'
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');

  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [avatar, setAvatar] = useState<string>(DEFAULT_AVATAR);
  const [rememberMe, setRememberMe] = useState(true);

  // UI state
  const [showPassword, setShowPassword] = useState(false);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Real GPS Geolocation auto-detection
  const handleDetectLiveLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      return;
    }

    setIsDetectingLocation(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`
          );
          const data = await res.json();
          const detectedCity =
            data.address?.suburb ||
            data.address?.neighbourhood ||
            data.address?.city ||
            data.address?.state_district ||
            data.address?.state ||
            'Bengaluru, India';
          setCity(detectedCity);
          soundEffects.playSuccess();
        } catch (e) {
          setCity('Live GPS Location Detected');
        } finally {
          setIsDetectingLocation(false);
        }
      },
      () => {
        setIsDetectingLocation(false);
        setError('Location permission denied. You can type your city manually.');
      },
      { timeout: 10000, maximumAge: 60000 }
    );
  };

  // Handle Photo File Upload
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError('Please choose an image file (JPG, PNG, WEBP).');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setAvatar(event.target.result as string);
          soundEffects.playSuccess();
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Submit Handler - Strictly User Role for Citizens
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (authMode === 'signup') {
      if (!name.trim()) {
        setError('Please enter your full real name.');
        return;
      }

      soundEffects.playSuccess();
      registerUser({
        email: email.trim(),
        name: name.trim(),
        phone: phone.trim() || undefined,
        city: city.trim() || undefined,
        avatar: avatar !== DEFAULT_AVATAR ? avatar : undefined,
        role: 'User', // Strictly Citizen Role
      });

      setSuccessMsg('Citizen Profile created successfully! Redirecting...');
      setTimeout(() => {
        navigate('/dashboard');
      }, 700);
    } else {
      // Citizen Sign In
      soundEffects.playSuccess();
      login(
        email.trim(),
        name.trim() || undefined,
        'User', // Strictly Citizen Role
        phone.trim() || undefined,
        city.trim() || undefined,
        avatar !== DEFAULT_AVATAR ? avatar : undefined
      );

      navigate('/dashboard');
    }
  };

  // 1-Click Quick Demo Sign In strictly for Citizens
  const handleQuickDemo = (
    demoEmail: string,
    demoName: string,
    demoCity: string
  ) => {
    setEmail(demoEmail);
    setName(demoName);
    setCity(demoCity);
    soundEffects.playSuccess();
    login(demoEmail, demoName, 'User', '+91 98765 43210', demoCity);
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#F7FAF4] dark:bg-black flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8 selection:bg-emerald-200">
      {/* Hidden File Input for Real Photo */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handlePhotoUpload}
        accept="image/*"
        className="hidden"
      />

      {/* BRAND LOGO */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="inline-flex items-center gap-3 mb-3 group">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-800 to-emerald-600 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
            <Leaf className="w-6 h-6" />
          </div>
          <div className="text-left">
            <span className="text-2xl font-black text-slate-950 dark:text-white tracking-tight block">
              GREENPOINTS
            </span>
            <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider block -mt-1">
              Citizen Eco-Portal
            </span>
          </div>
        </Link>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-950 dark:text-white tracking-tight">
          {authMode === 'signup' ? 'Join as an Eco Citizen 🌱' : 'Citizen Sign In 👋'}
        </h2>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 font-medium">
          {authMode === 'signup'
            ? 'Sign up to track your recycled waste, earn GreenPoints, and claim rewards.'
            : 'Access your citizen dashboard, recycling history, and GreenPoints wallet.'}
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white dark:bg-zinc-900 py-8 px-6 shadow-xl rounded-4xl border-2 border-slate-200 dark:border-zinc-800 sm:px-10 space-y-5">
          {/* TAB TOGGLES: Sign In vs Sign Up */}
          <div className="flex bg-slate-100 dark:bg-zinc-800 p-1 rounded-2xl border border-slate-200 dark:border-zinc-700">
            <button
              type="button"
              onClick={() => {
                setAuthMode('signin');
                setError(null);
                setSuccessMsg(null);
              }}
              className={`flex-1 py-2 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                authMode === 'signin'
                  ? 'bg-white dark:bg-zinc-900 text-slate-950 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-950'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Citizen Sign In</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setAuthMode('signup');
                setError(null);
                setSuccessMsg(null);
              }}
              className={`flex-1 py-2 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                authMode === 'signup'
                  ? 'bg-white dark:bg-zinc-900 text-slate-950 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-950'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>New Registration</span>
            </button>
          </div>

          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl text-red-800 dark:text-red-300 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* FULL NAME (Shown in Sign Up) */}
            {authMode === 'signup' && (
              <div>
                <label className="block text-xs font-black text-slate-950 dark:text-white uppercase tracking-wider mb-1">
                  Your Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-2xl text-xs font-bold text-slate-900 dark:text-white focus:bg-white focus:outline-none focus:border-emerald-600"
                    required
                  />
                </div>
              </div>
            )}

            {/* EMAIL */}
            <div>
              <label className="block text-xs font-black text-slate-950 dark:text-white uppercase tracking-wider mb-1">
                Citizen Email Address <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. citizen@gmail.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-2xl text-xs font-bold text-slate-900 dark:text-white focus:bg-white focus:outline-none focus:border-emerald-600"
                  required
                />
              </div>
            </div>

            {/* PHONE & CITY (Shown in Sign Up) */}
            {authMode === 'signup' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black text-slate-950 dark:text-white uppercase tracking-wider mb-1">
                    Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full pl-10 pr-3 py-2.5 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-2xl text-xs font-bold text-slate-900 dark:text-white focus:bg-white focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-black text-slate-950 dark:text-white uppercase tracking-wider">
                      City / Ward
                    </label>
                    <button
                      type="button"
                      onClick={handleDetectLiveLocation}
                      className="text-[10px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-0.5 cursor-pointer"
                      title="Auto-detect using GPS"
                    >
                      <Locate className={`w-3 h-3 ${isDetectingLocation ? 'animate-spin' : ''}`} />
                      <span>{isDetectingLocation ? 'Detecting...' : 'Auto GPS'}</span>
                    </button>
                  </div>
                  <div className="relative">
                    <MapPin className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Indiranagar, Bengaluru"
                      className="w-full pl-10 pr-3 py-2.5 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-2xl text-xs font-bold text-slate-900 dark:text-white focus:bg-white focus:outline-none focus:border-emerald-600"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* PASSWORD */}
            <div>
              <label className="block text-xs font-black text-slate-950 dark:text-white uppercase tracking-wider mb-1">
                Password <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-10 py-2.5 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-2xl text-xs font-bold text-slate-900 dark:text-white focus:bg-white focus:outline-none focus:border-emerald-600"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-2.5 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-4 rounded-2xl bg-emerald-700 hover:bg-emerald-600 text-white font-black text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer border-2 border-emerald-800"
            >
              <span>{authMode === 'signup' ? 'Create Citizen Profile 🚀' : 'Sign In as Citizen 🌿'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* 1-CLICK QUICK CITIZEN DEMO ACCOUNTS */}
          <div className="pt-3 border-t border-slate-100 dark:border-zinc-800 space-y-2">
            <div className="text-[10px] uppercase font-black tracking-wider text-slate-500 text-center">
              Quick Citizen Demo Profiles
            </div>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() =>
                  handleQuickDemo(
                    'aarav.sharma@greenpoints.eco',
                    'Aarav Sharma',
                    'Indiranagar Ward 112, Bengaluru'
                  )
                }
                className="p-2 rounded-xl bg-slate-50 dark:bg-zinc-800 hover:bg-emerald-50 dark:hover:bg-zinc-700 text-slate-900 dark:text-slate-200 border border-slate-200 dark:border-zinc-700 text-[11px] font-bold text-center transition-all cursor-pointer"
              >
                🌱 Aarav (Warrior)
              </button>

              <button
                type="button"
                onClick={() =>
                  handleQuickDemo(
                    'priya.patel@gmail.com',
                    'Priya Patel',
                    'Koramangala 4th Block'
                  )
                }
                className="p-2 rounded-xl bg-slate-50 dark:bg-zinc-800 hover:bg-emerald-50 dark:hover:bg-zinc-700 text-slate-900 dark:text-slate-200 border border-slate-200 dark:border-zinc-700 text-[11px] font-bold text-center transition-all cursor-pointer"
              >
                🌿 Priya (Citizen)
              </button>

              <button
                type="button"
                onClick={() =>
                  handleQuickDemo(
                    'rohan.v@greenpoints.eco',
                    'Rohan Verma',
                    'HSR Layout Sector 1'
                  )
                }
                className="p-2 rounded-xl bg-slate-50 dark:bg-zinc-800 hover:bg-emerald-50 dark:hover:bg-zinc-700 text-slate-900 dark:text-slate-200 border border-slate-200 dark:border-zinc-700 text-[11px] font-bold text-center transition-all cursor-pointer"
              >
                🍃 Rohan (Eco Club)
              </button>
            </div>
          </div>

          {/* OFFICIAL SEPARATE ADMIN PORTAL ACCESS CALLOUT */}
          <div className="p-3.5 rounded-2xl bg-purple-50 dark:bg-zinc-800 border-2 border-purple-200 dark:border-purple-800/60 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-purple-700 dark:text-purple-400 shrink-0" />
              <span className="font-bold text-slate-800 dark:text-slate-200 text-center sm:text-left">
                Are you a Municipal Environmental Officer?
              </span>
            </div>
            <Link
              to="/admin/login"
              className="font-black text-purple-700 dark:text-purple-300 hover:text-purple-900 dark:hover:text-purple-100 flex items-center gap-1 shrink-0"
            >
              <span>Admin Portal 🔐</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
