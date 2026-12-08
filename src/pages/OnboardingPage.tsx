import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Leaf, ArrowRight, CheckCircle2, MapPin, Sparkles, Trophy, Compass, Heart } from 'lucide-react';
import { useEcoStore } from '../store/useEcoStore';
import { soundEffects } from '../utils/audio';

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const { updateUserProfile, user } = useEcoStore();
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(user.interests || ['Recycling']);

  const interestOptions = [
    { id: 'Recycling', label: 'Recycling & Sorting', icon: '♻️' },
    { id: 'Clean Cities', label: 'Clean Streets & Parks', icon: '🏙️' },
    { id: 'Climate Action', label: 'Carbon Reduction', icon: '🌍' },
    { id: 'Community', label: 'Neighborhood Action', icon: '👥' },
    { id: 'Charity', label: 'NGO Direct Giving', icon: '💚' },
    { id: 'Sustainable Shopping', label: 'Eco Marketplace', icon: '🛍️' },
  ];

  const toggleInterest = (id: string) => {
    soundEffects.playCoin();
    if (selectedInterests.includes(id)) {
      setSelectedInterests(selectedInterests.filter((i) => i !== id));
    } else {
      setSelectedInterests([...selectedInterests, id]);
    }
  };

  const handleNext = () => {
    soundEffects.playSuccess();
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    } else {
      updateUserProfile({ interests: selectedInterests });
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-[#F7FAF4] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 selection:bg-emerald-200">
      <div className="max-w-lg mx-auto w-full">
        {/* Step Indicator */}
        <div className="flex items-center justify-between mb-6 px-4">
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className="flex items-center">
              <div
                className={`w-8 h-8 rounded-full text-xs font-extrabold flex items-center justify-center transition-all ${
                  s === currentStep
                    ? 'bg-forest text-white ring-4 ring-emerald-200 shadow-md'
                    : s < currentStep
                    ? 'bg-emerald-500 text-white'
                    : 'bg-slate-200 text-slate-500'
                }`}
              >
                {s < currentStep ? <CheckCircle2 className="w-4 h-4" /> : s}
              </div>
              {s < 4 && (
                <div
                  className={`w-12 sm:w-16 h-1 mx-2 rounded ${
                    s < currentStep ? 'bg-emerald-500' : 'bg-slate-200'
                  }`}
                ></div>
              )}
            </div>
          ))}
        </div>

        {/* Card */}
        <div className="bg-white rounded-4xl p-6 sm:p-10 shadow-eco-lg border border-sage/80 text-center">
          {/* SCREEN 1: WELCOME */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-forest to-emerald text-white flex items-center justify-center mx-auto shadow-eco-lg text-3xl">
                🌱
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-charcoal tracking-tight">
                Welcome to GreenPoints
              </h2>
              <p className="text-xs sm:text-sm text-muted font-medium leading-relaxed max-w-sm mx-auto">
                The smart city platform where every bottle, can, and carton you recycle rewards you with real value and measurable environmental impact.
              </p>
              <div className="bg-cream rounded-2xl p-4 border border-sage text-left space-y-2 text-xs">
                <div className="flex items-center gap-2 font-bold text-charcoal">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Discover 8,500+ solar-powered Smart Bins</span>
                </div>
                <div className="flex items-center gap-2 font-bold text-charcoal">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Sub-second AI vision computer verification</span>
                </div>
                <div className="flex items-center gap-2 font-bold text-charcoal">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Redeem premium eco-products & support charities</span>
                </div>
              </div>
            </div>
          )}

          {/* SCREEN 2: CHOOSE ENVIRONMENTAL INTERESTS */}
          {currentStep === 2 && (
            <div>
              <h2 className="text-2xl font-black text-charcoal tracking-tight mb-1">
                Choose Your Eco Interests
              </h2>
              <p className="text-xs text-muted mb-6">
                Personalize your dashboard challenges and recommended community missions.
              </p>
              <div className="grid grid-cols-2 gap-3 text-left">
                {interestOptions.map((opt) => {
                  const active = selectedInterests.includes(opt.id);
                  return (
                    <div
                      key={opt.id}
                      onClick={() => toggleInterest(opt.id)}
                      className={`p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
                        active
                          ? 'border-forest bg-emerald-50 text-forest shadow-sm scale-[1.02]'
                          : 'border-slate-200 bg-white hover:border-emerald-300 text-charcoal'
                      }`}
                    >
                      <div className="text-xl mb-1">{opt.icon}</div>
                      <div className="text-xs font-bold">{opt.label}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SCREEN 3: LOCATION ACCESS */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <div className="w-20 h-20 rounded-3xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto border border-blue-200 text-3xl">
                🗺️
              </div>
              <h2 className="text-2xl font-black text-charcoal tracking-tight">
                Locate Nearby Smart Bins
              </h2>
              <p className="text-xs sm:text-sm text-muted font-medium max-w-sm mx-auto">
                Allow location permissions so GreenPoints can highlight the nearest active Smart Bins, fill capacities, and fastest routes.
              </p>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs font-semibold text-charcoal flex items-center justify-center gap-2">
                <MapPin className="w-4 h-4 text-forest" />
                <span>Simulated Location: Cubbon Park & Indiranagar EcoHub, Bengaluru</span>
              </div>
            </div>
          )}

          {/* SCREEN 4: FIRST MISSION */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-amber-400 to-amber-500 text-white flex items-center justify-center mx-auto shadow-lg text-3xl animate-bounce">
                🎯
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-forest bg-emerald-100 px-3 py-1 rounded-full border border-emerald-200">
                Your First Mission
              </span>
              <h2 className="text-2xl font-black text-charcoal tracking-tight">
                "Recycle your first item & earn 50 GP"
              </h2>
              <p className="text-xs text-muted max-w-sm mx-auto">
                Scan any Smart Bin QR code, deposit a plastic bottle or aluminum can, and watch your Green Points balance grow!
              </p>
              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs font-bold text-forest flex items-center justify-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>+50 GP Signup Bonus credited to your wallet!</span>
              </div>
            </div>
          )}

          {/* Action Button */}
          <div className="mt-8 pt-4 border-t border-slate-100">
            <button
              onClick={handleNext}
              className="w-full py-4 bg-gradient-to-r from-forest to-emerald hover:from-forest-dark hover:to-emerald-dark text-white font-extrabold text-sm rounded-2xl shadow-eco-lg flex items-center justify-center gap-2 hover:scale-[1.01] transition-all"
            >
              <span>{currentStep === 4 ? 'Launch Dashboard' : 'Continue'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
