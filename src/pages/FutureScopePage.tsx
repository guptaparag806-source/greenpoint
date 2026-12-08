import React from 'react';
import { Header } from '../components/layout/Header';
import { CityARPreview3D } from '../components/3d/CityARPreview3D';
import {
  Sparkles,
  Bot,
  Glasses,
  Zap,
  TrendingUp,
  Cpu,
  ArrowRight,
  ShieldCheck,
  Compass
} from 'lucide-react';

export const FutureScopePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F7FAF4] pb-16 selection:bg-emerald-200">
      <Header
        title="Future Innovation & Green Rush"
        subtitle="Exploring 2030 autonomous waste robotics, AR city gamification, and predictive neural overflow algorithms"
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-8">
        {/* GREEN RUSH HERO CARD */}
        <div className="bg-gradient-to-r from-emerald-950 via-forest to-emerald-900 rounded-4xl p-8 sm:p-10 text-white shadow-2xl relative overflow-hidden">
          <div className="max-w-2xl space-y-3 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-amber-300 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Project Green Rush • 2030 Roadmap</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              THE METAVERSE FOR CLEAN CITIES
            </h2>
            <p className="text-xs sm:text-sm text-emerald-200/80 leading-relaxed font-medium">
              An immersive mixed-reality gamified world where everyday sustainable actions (Recycle • Clean • Plant • Report • Donate) earn instant tokenized rewards across physical & virtual spaces.
            </p>
          </div>
        </div>

        {/* 3D AR CITY PREVIEW SECTION */}
        <div className="grid lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="text-xs font-extrabold uppercase tracking-widest text-forest bg-emerald-100 px-3.5 py-1 rounded-full border border-emerald-200">
              Spatial Augmented Reality
            </span>
            <h3 className="text-2xl sm:text-3xl font-black text-charcoal">
              EXPLORE YOUR AR GREEN CITY
            </h3>
            <p className="text-xs sm:text-sm text-muted font-medium leading-relaxed">
              Wearing Apple Vision Pro or Meta Smart Glasses, citizens see real-time color-coded trash hotspots, pathfinding lasers to empty bins, and holographic floating trees that grow with community recycling milestones.
            </p>

            <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
              <div className="p-3.5 rounded-2xl bg-white border border-sage shadow-sm">
                <span className="font-bold text-charcoal block">AR Bin Pathfinding</span>
                <span className="text-muted text-[11px]">Real-time spatial waypoints to closest open bin</span>
              </div>
              <div className="p-3.5 rounded-2xl bg-white border border-sage shadow-sm">
                <span className="font-bold text-charcoal block">Holographic Tree Growth</span>
                <span className="text-muted text-[11px]">Virtual carbon offset visualizations in city parks</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <CityARPreview3D />
          </div>
        </div>

        {/* AI PREDICTIVE OVERFLOW NEURAL ENGINE */}
        <div className="bg-white rounded-4xl p-6 sm:p-8 border border-sage/80 shadow-eco space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full uppercase">
                Predictive Machine Learning
              </span>
              <h3 className="text-xl font-black text-charcoal mt-1">
                AI PREDICTIVE OVERFLOW FORECASTING
              </h3>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
              MODEL ACCURACY: 94.2%
            </span>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Prediction Card 1 */}
            <div className="p-5 rounded-3xl bg-slate-50 border border-slate-200/80 space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-mono text-xs font-black text-forest">NODE GP-205</span>
                <span className="text-[10px] font-black text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">
                  High Risk (87%)
                </span>
              </div>
              <h4 className="text-sm font-extrabold text-charcoal">Metropolis City Center Plaza</h4>
              <div className="p-3 rounded-2xl bg-white border border-slate-200 text-xs space-y-1">
                <div className="flex justify-between text-muted">
                  <span>Overflow Probability:</span>
                  <span className="font-bold text-rose-600">87%</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>Expected Full Time:</span>
                  <span className="font-bold text-charcoal">Today • 8:40 PM</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>Cause:</span>
                  <span className="font-bold text-charcoal">Friday Evening Event Footfall</span>
                </div>
              </div>
            </div>

            {/* Prediction Card 2 */}
            <div className="p-5 rounded-3xl bg-slate-50 border border-slate-200/80 space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-mono text-xs font-black text-forest">NODE GP-112</span>
                <span className="text-[10px] font-black text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">
                  High Risk (92%)
                </span>
              </div>
              <h4 className="text-sm font-extrabold text-charcoal">Grand Station North Concourse</h4>
              <div className="p-3 rounded-2xl bg-white border border-slate-200 text-xs space-y-1">
                <div className="flex justify-between text-muted">
                  <span>Overflow Probability:</span>
                  <span className="font-bold text-rose-600">92%</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>Expected Full Time:</span>
                  <span className="font-bold text-charcoal">Today • 6:15 PM</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>Cause:</span>
                  <span className="font-bold text-charcoal">Rush Hour Commuter Plastic Bottles</span>
                </div>
              </div>
            </div>

            {/* Prediction Card 3 */}
            <div className="p-5 rounded-3xl bg-slate-50 border border-slate-200/80 space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-mono text-xs font-black text-forest">NODE GP-104</span>
                <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                  Low Risk (12%)
                </span>
              </div>
              <h4 className="text-sm font-extrabold text-charcoal">Botanical Garden Greenway</h4>
              <div className="p-3 rounded-2xl bg-white border border-slate-200 text-xs space-y-1">
                <div className="flex justify-between text-muted">
                  <span>Overflow Probability:</span>
                  <span className="font-bold text-emerald-700">12%</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>Expected Full Time:</span>
                  <span className="font-bold text-charcoal">In 3 Days</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>Cause:</span>
                  <span className="font-bold text-charcoal">Steady Low Flow</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
