import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { useEcoStore, DEFAULT_AVATAR } from '../store/useEcoStore';
import { LevelProgress } from '../components/ui/LevelProgress';
import {
  User,
  Coins,
  Scale,
  CloudSun,
  Award,
  Flame,
  Calendar,
  MapPin,
  Mail,
  Phone,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Camera,
  Upload,
  Sparkles,
  Trash2,
  LogOut,
  Edit3,
  Save,
  Check,
  RefreshCw
} from 'lucide-react';
import { soundEffects } from '../utils/audio';

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, achievements, wasteRecords, updateUserProfile, logout } = useEcoStore();
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Edit form state
  const [editName, setEditName] = useState(user.name);
  const [editEmail, setEditEmail] = useState(user.email);
  const [editPhone, setEditPhone] = useState(user.phone);
  const [editCity, setEditCity] = useState(user.city);

  const unlockedCount = achievements.filter((a) => a.unlocked).length;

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
        setUploadSuccess('Profile picture updated successfully!');
        setTimeout(() => setUploadSuccess(null), 3000);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleImageFile(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleImageFile(file);
  };

  const handleResetAvatar = () => {
    updateUserProfile({ avatar: DEFAULT_AVATAR });
    soundEffects.playCoin();
    setUploadSuccess('Profile picture reset to default avatar.');
    setTimeout(() => setUploadSuccess(null), 3000);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      name: editName,
      email: editEmail,
      phone: editPhone,
      city: editCity,
    });
    setIsEditing(false);
    soundEffects.playSuccess();
    setUploadSuccess('Profile details saved successfully!');
    setTimeout(() => setUploadSuccess(null), 3000);
  };

  const handleLogout = () => {
    soundEffects.playCoin();
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#F7FAF4] bg-mesh-glow pb-20 selection:bg-emerald-200">
      <Header
        title="User Profile & Settings"
        subtitle="Manage your personal profile, custom photo, and recycling achievements"
      />

      {/* Hidden File Input for Device Image Upload */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileInputChange}
        accept="image/*"
        className="hidden"
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* SUCCESS TOAST ALERT */}
        {uploadSuccess && (
          <div className="p-4 bg-emerald-100 border border-emerald-300 rounded-3xl text-xs font-black text-emerald-900 flex items-center justify-between shadow-md animate-in slide-in-from-top-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-forest shrink-0" />
              <span>{uploadSuccess}</span>
            </div>
            <button
              onClick={() => setUploadSuccess(null)}
              className="text-emerald-700 hover:text-emerald-950 font-bold"
            >
              ✕
            </button>
          </div>
        )}

        {/* HERO PROFILE CARD */}
        <div className="bg-white/95 backdrop-blur-xl rounded-4xl p-6 sm:p-8 border border-emerald-900/10 shadow-eco">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
            {/* Custom Avatar Upload Area */}
            <div className="relative group shrink-0">
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="relative cursor-pointer transition-transform group-hover:scale-105"
                title="Click to upload a photo from your computer or phone"
              >
                <img
                  src={user.avatar || DEFAULT_AVATAR}
                  alt={user.name}
                  className="w-28 h-28 sm:w-32 sm:h-32 rounded-full object-cover border-4 border-emerald-500 shadow-eco-lg group-hover:border-forest transition-all bg-emerald-50"
                />

                {/* Hover camera upload overlay */}
                <div className="absolute inset-0 rounded-full bg-charcoal/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white backdrop-blur-[2px]">
                  <Camera className="w-6 h-6 mb-1" />
                  <span className="text-[10px] font-black uppercase tracking-wider">Upload Photo</span>
                </div>
              </div>

              {/* Level Badge */}
              <span className="absolute bottom-1 right-1 w-8 h-8 rounded-full bg-forest text-white text-xs font-black flex items-center justify-center border-2 border-white shadow-md">
                {user.level}
              </span>
            </div>

            {/* User Info Details & Actions */}
            <div className="flex-1 text-center md:text-left space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black text-charcoal flex items-center justify-center md:justify-start gap-2">
                    <span>{user.name}</span>
                    <ShieldCheck className="w-6 h-6 text-emerald-600" />
                  </h2>
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 text-xs font-bold text-muted mt-1">
                    <span className="text-forest">{user.rankTitle} (Level {user.level})</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      {user.email}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                      {user.city}
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3.5 py-2 bg-forest hover:bg-forest-light text-white text-xs font-black rounded-2xl shadow-eco transition-all flex items-center gap-1.5 cursor-pointer glow-emerald"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload My Photo</span>
                  </button>

                  <button
                    onClick={handleResetAvatar}
                    title="Reset to default neutral icon"
                    className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-charcoal text-xs font-bold rounded-2xl transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-slate-500" />
                    <span>Reset Icon</span>
                  </button>

                  <button
                    onClick={() => setIsEditing(!isEditing)}
                    className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-forest text-xs font-black rounded-2xl border border-emerald-200 transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{isEditing ? 'Cancel Edit' : 'Edit Profile'}</span>
                  </button>

                  <button
                    onClick={handleLogout}
                    className="px-3.5 py-2 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-black rounded-2xl border border-red-200 transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Log Out</span>
                  </button>
                </div>
              </div>

              {/* EDIT PROFILE FORM */}
              {isEditing && (
                <form
                  onSubmit={handleSaveProfile}
                  className="p-5 bg-slate-50 border border-slate-200 rounded-3xl space-y-4 animate-in slide-in-from-top-2"
                >
                  <div className="text-xs font-black text-charcoal flex items-center gap-1.5">
                    <Edit3 className="w-4 h-4 text-emerald-600" />
                    <span>Update Account Details</span>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-black text-charcoal uppercase tracking-wider mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-charcoal focus:outline-none focus:border-forest"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-black text-charcoal uppercase tracking-wider mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={editEmail}
                        onChange={(e) => setEditEmail(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-charcoal focus:outline-none focus:border-forest"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-black text-charcoal uppercase tracking-wider mb-1">
                        Phone Number
                      </label>
                      <input
                        type="text"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-charcoal focus:outline-none focus:border-forest"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-black text-charcoal uppercase tracking-wider mb-1">
                        City & Ward
                      </label>
                      <input
                        type="text"
                        value={editCity}
                        onChange={(e) => setEditCity(e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-charcoal focus:outline-none focus:border-forest"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="px-4 py-2 bg-white border border-slate-200 text-charcoal text-xs font-bold rounded-xl"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-forest hover:bg-forest-light text-white text-xs font-black rounded-xl shadow-eco flex items-center gap-1.5"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Changes</span>
                    </button>
                  </div>
                </form>
              )}

              {/* Interest Badges */}
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-1.5 pt-1">
                {user.interests.map((interest) => (
                  <span
                    key={interest}
                    className="text-[10px] font-bold text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded-full"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 4 SUMMARY STATS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-3xl border border-sage/80 shadow-eco text-center sm:text-left">
            <span className="text-[10px] text-muted font-bold uppercase tracking-wider block mb-1">
              Waste Recycled
            </span>
            <div className="text-2xl font-black text-charcoal font-mono">{user.totalWasteRecycledKg} KG</div>
            <div className="text-[11px] text-emerald-600 font-bold mt-1">Diverted from Landfill</div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-sage/80 shadow-eco text-center sm:text-left">
            <span className="text-[10px] text-muted font-bold uppercase tracking-wider block mb-1">
              Items Recycled
            </span>
            <div className="text-2xl font-black text-charcoal font-mono">{user.itemsRecycledCount}</div>
            <div className="text-[11px] text-muted font-medium mt-1">AI Verified Disposals</div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-sage/80 shadow-eco text-center sm:text-left">
            <span className="text-[10px] text-muted font-bold uppercase tracking-wider block mb-1">
              CO₂ Saved
            </span>
            <div className="text-2xl font-black text-blue-600 font-mono">{user.totalCo2SavedKg} KG</div>
            <div className="text-[11px] text-blue-600 font-bold mt-1">Verified Offset</div>
          </div>

          <div className="bg-white p-5 rounded-3xl border border-sage/80 shadow-eco text-center sm:text-left">
            <span className="text-[10px] text-muted font-bold uppercase tracking-wider block mb-1">
              Achievements
            </span>
            <div className="text-2xl font-black text-amber-600 font-mono">
              {unlockedCount} / {achievements.length}
            </div>
            <div className="text-[11px] text-amber-700 font-bold mt-1">Unlocked Badges</div>
          </div>
        </div>

        {/* Level Progression Component */}
        <LevelProgress
          level={user.level}
          rankTitle={user.rankTitle}
          currentXP={user.xp}
          targetXP={1200}
        />

        {/* ACHIEVEMENTS GRID */}
        <div className="bg-white rounded-4xl p-6 sm:p-8 border border-sage/80 shadow-eco">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
            <div>
              <h3 className="text-lg font-black text-charcoal">Badges & Achievements</h3>
              <p className="text-xs text-muted">Complete environmental milestones to earn GP and rank up</p>
            </div>
            <span className="text-xs font-mono font-bold text-forest bg-emerald-50 px-3 py-1 rounded-full">
              {unlockedCount} UNLOCKED
            </span>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {achievements.map((ach) => (
              <div
                key={ach.id}
                className={`p-4 rounded-3xl border transition-all flex items-start gap-3.5 ${
                  ach.unlocked
                    ? 'bg-emerald-50/40 border-emerald-300 shadow-sm'
                    : 'bg-slate-50 border-slate-200/80 opacity-60'
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 shadow-sm ${
                    ach.unlocked ? 'bg-white border border-emerald-300' : 'bg-slate-200 grayscale'
                  }`}
                >
                  {ach.icon}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-black text-charcoal truncate">{ach.title}</h4>
                    {ach.unlocked ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    )}
                  </div>
                  <p className="text-[11px] text-muted mt-1 leading-snug">{ach.description}</p>
                  <div className="mt-2 text-[10px] font-bold text-forest font-mono">
                    +{ach.gpReward} GP • +{ach.xpReward} XP
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};