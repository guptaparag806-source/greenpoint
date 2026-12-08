import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Leaf, ArrowRight, User, Mail, Phone, Lock, MapPin, CheckCircle2 } from 'lucide-react';
import { useEcoStore } from '../store/useEcoStore';
import { soundEffects } from '../utils/audio';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { updateUserProfile, login } = useEcoStore();

  const [formData, setFormData] = useState({
    name: 'Alex Rivera',
    email: 'alex.rivera@greenpoints.eco',
    phone: '+1 (555) 234-5678',
    password: 'password123',
    confirmPassword: 'password123',
    city: 'Metropolis Eco-District',
    agreed: true,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    soundEffects.playSuccess();
    updateUserProfile({
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      city: formData.city,
    });
    login(formData.email);
    navigate('/onboarding');
  };

  return (
    <div className="min-h-screen bg-[#F7FAF4] flex flex-col justify-center py-12 sm:px-6 lg:px-8 selection:bg-emerald-200">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="inline-flex items-center gap-2.5 mb-3 group">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-forest to-emerald flex items-center justify-center text-white shadow-md shadow-emerald/30 group-hover:scale-105 transition-transform">
            <Leaf className="w-5 h-5" />
          </div>
          <span className="text-xl font-black text-charcoal">GREENPOINTS</span>
        </Link>
        <h2 className="text-2xl font-black text-charcoal tracking-tight">
          Create your Eco Warrior Account 🌱
        </h2>
        <p className="mt-1 text-xs text-muted">
          Join 150,000+ citizens turning everyday waste into rewards.
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-lg px-4">
        <div className="bg-white py-8 px-6 sm:px-10 shadow-eco-lg rounded-4xl border border-sage/80">
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-bold text-charcoal uppercase tracking-wider mb-1">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-muted absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-charcoal focus:outline-none focus:border-forest"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-charcoal uppercase tracking-wider mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-muted absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-charcoal focus:outline-none focus:border-forest"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-charcoal uppercase tracking-wider mb-1">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-muted absolute left-3.5 top-3" />
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-charcoal focus:outline-none focus:border-forest"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-charcoal uppercase tracking-wider mb-1">
                City / Eco-District
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-muted absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-charcoal focus:outline-none focus:border-forest"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-charcoal uppercase tracking-wider mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-muted absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-charcoal focus:outline-none focus:border-forest"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-charcoal uppercase tracking-wider mb-1">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-muted absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-charcoal focus:outline-none focus:border-forest"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="checkbox"
                id="terms"
                checked={formData.agreed}
                onChange={(e) => setFormData({ ...formData, agreed: e.target.checked })}
                required
                className="w-4 h-4 text-forest rounded border-slate-300 focus:ring-forest"
              />
              <label htmlFor="terms" className="text-xs text-muted">
                I agree to the GreenPoints Terms of Service and Privacy Policy.
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-gradient-to-r from-forest to-emerald hover:from-forest-dark hover:to-emerald-dark text-white font-extrabold text-sm rounded-xl shadow-eco transition-all flex items-center justify-center gap-2 mt-4"
            >
              <span>Complete Registration & Setup Goals</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="text-center text-xs text-muted pt-4">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-forest hover:underline">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
