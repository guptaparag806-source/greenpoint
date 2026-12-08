import React, { useState, useMemo } from 'react';
import { Header } from '../components/layout/Header';
import { useEcoStore } from '../store/useEcoStore';
import { RewardItem } from '../types';
import { triggerEcoConfetti } from '../components/ui/RewardConfetti';
import {
  Gift,
  Coins,
  Star,
  CheckCircle2,
  X,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  RotateCcw,
  Truck,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Eye,
  Box,
  Leaf,
  Award,
  Check,
  Info
} from 'lucide-react';

export const RewardsStorePage: React.FC = () => {
  const { rewards, user, redeemReward } = useEcoStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc' | 'rating' | 'carbon'>('popular');

  // Modal states
  const [inspectingReward, setInspectingReward] = useState<RewardItem | null>(null);
  const [activeModalTab, setActiveModalTab] = useState<'specs' | 'returns' | 'reviews' | 'impact'>('specs');
  const [activeGalleryIndex, setActiveGalleryIndex] = useState<number>(0);

  // Redemption flow
  const [confirmingReward, setConfirmingReward] = useState<RewardItem | null>(null);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [redeemedVoucher, setRedeemedVoucher] = useState<{
    code: string;
    reward: RewardItem;
    date: string;
    returnEligibleUntil: string;
  } | null>(null);

  const categories = ['ALL', 'Eco Products', 'Plant Kits', 'Reusable Products', 'Coupons', 'Digital Rewards'];

  // Filter and sort logic
  const filteredAndSortedRewards = useMemo(() => {
    return rewards
      .filter((r) => {
        const matchesCategory = selectedCategory === 'ALL' || r.category === selectedCategory;
        const matchesSearch =
          !searchQuery.trim() ||
          r.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.sponsor.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (r.materials && r.materials.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (r.tag && r.tag.toLowerCase().includes(searchQuery.toLowerCase()));
        return matchesCategory && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.gpPrice - b.gpPrice;
        if (sortBy === 'price-desc') return b.gpPrice - a.gpPrice;
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'carbon') return (b.carbonOffsetKg || 0) - (a.carbonOffsetKg || 0);
        return b.reviewsCount - a.reviewsCount; // popular
      });
  }, [rewards, selectedCategory, searchQuery, sortBy]);

  const handleOpenDetailModal = (reward: RewardItem) => {
    setInspectingReward(reward);
    setActiveGalleryIndex(0);
    setActiveModalTab('specs');
  };

  const handleInitiateRedeem = (reward: RewardItem) => {
    setConfirmingReward(reward);
  };

  const handleConfirmRedemption = () => {
    if (!confirmingReward) return;
    const success = redeemReward(confirmingReward.id);
    if (success) {
      triggerEcoConfetti();
      const now = new Date();
      const returnDate = new Date();
      returnDate.setDate(returnDate.getDate() + (confirmingReward.returnWindowDays || 30));

      setRedeemedVoucher({
        code: `GP-REW-${Math.floor(100000 + Math.random() * 900000)}`,
        reward: confirmingReward,
        date: now.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
        returnEligibleUntil: returnDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      });
      setConfirmingReward(null);
      setInspectingReward(null);
      setIsSuccessModalOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-canvas pb-20 selection:bg-emerald-100">
      <Header
        title="Eco Rewards Store"
        subtitle="Redeem your Green Points for verified circular goods, backed by our 30-Day Zero-Carbon Return Guarantee"
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* STOREWIDE GUARANTEE & RETURN POLICY BANNER */}
        <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-950 text-white rounded-3xl p-5 sm:p-6 shadow-xl border-2 border-emerald-500/40 relative overflow-hidden">
          <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider border border-emerald-400/30">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verified Eco Guarantee & Return Standard</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                Authentic Sustainable Goods • 30-Day Hassle-Free Returns
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
                Every physical product is photographed in real-life conditions, constructed from certified circular materials, and delivered in zero-plastic packaging. If you are not 100% satisfied, return within 30 days for a <strong>full 100% GreenPoints refund</strong> via our zero-emission EV courier fleet.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0 bg-white/10 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/20">
              <RotateCcw className="w-8 h-8 text-emerald-400 shrink-0" />
              <div className="text-left">
                <div className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">Return Window</div>
                <div className="text-lg font-black text-white font-mono">30 Days 100% GP Refund</div>
              </div>
            </div>
          </div>
        </div>

        {/* CONTROLS: SEARCH, CATEGORIES & SORT */}
        <div className="glass-card rounded-2xl p-4 border-2 border-slate-300 space-y-4">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search real products by name, materials (e.g. copper, bamboo, solar)..."
                className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border-2 border-slate-300 rounded-xl text-xs font-bold text-slate-900 placeholder:text-slate-500 focus:outline-none focus:border-emerald-600 transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 text-xs"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2 shrink-0">
              <SlidersHorizontal className="w-4 h-4 text-slate-700" />
              <span className="text-xs font-black text-slate-900 uppercase">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-slate-50 border-2 border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:border-emerald-600"
              >
                <option value="popular">Most Popular</option>
                <option value="price-asc">GreenPoints: Low to High</option>
                <option value="price-desc">GreenPoints: High to Low</option>
                <option value="rating">Highest Rated (★)</option>
                <option value="carbon">Highest Carbon Offset (kg)</option>
              </select>
            </div>
          </div>

          {/* Category Filter Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none border-t border-slate-200 pt-3">
            {categories.map((cat) => {
              const count =
                cat === 'ALL'
                  ? rewards.length
                  : rewards.filter((r) => r.category === cat).length;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all border-2 flex items-center gap-1.5 ${
                    selectedCategory === cat
                      ? 'bg-emerald-600 text-white border-emerald-700 shadow-md scale-102'
                      : 'bg-white text-slate-800 border-slate-300 hover:border-slate-500 hover:bg-slate-100'
                  }`}
                >
                  <span>{cat === 'ALL' ? 'All Real Products' : cat}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                      selectedCategory === cat
                        ? 'bg-white/20 text-white'
                        : 'bg-slate-200 text-slate-800'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* REWARDS PRODUCT GRID */}
        {filteredAndSortedRewards.length === 0 ? (
          <div className="glass-card rounded-3xl p-12 text-center border-2 border-dashed border-slate-300 space-y-3">
            <Box className="w-12 h-12 text-slate-400 mx-auto" />
            <h3 className="text-lg font-black text-slate-900">No matching products found</h3>
            <p className="text-xs text-slate-600 max-w-md mx-auto">
              We couldn't find any products matching "{searchQuery}". Try searching for terms like "bottle", "bamboo", "seed", or reset the filter.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('ALL');
              }}
              className="px-5 py-2 bg-emerald-600 text-white text-xs font-black rounded-xl hover:bg-emerald-500"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAndSortedRewards.map((reward) => {
              const canAfford = user.greenPoints >= reward.gpPrice;
              const hasReturnPolicy = Boolean(reward.returnPolicy || reward.returnWindowDays);

              return (
                <div
                  key={reward.id}
                  className="glass-card rounded-3xl p-5 border-2 border-slate-300 shadow-sm hover:shadow-xl hover:border-emerald-600 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group"
                >
                  <div>
                    {/* Real Product Image Container */}
                    <div
                      onClick={() => handleOpenDetailModal(reward)}
                      className="relative rounded-2xl overflow-hidden mb-4 aspect-[4/3] bg-slate-100 border-2 border-slate-300 cursor-pointer group-hover:border-emerald-500 transition-colors"
                    >
                      <img
                        src={reward.image}
                        alt={reward.name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-700 ease-out"
                        onError={(e) => {
                          // Fallback to high-res generic clean nature photo if network drops
                          (e.target as HTMLElement).setAttribute(
                            'src',
                            'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=1200&q=85'
                          );
                        }}
                      />

                      {/* Tag Badge */}
                      {reward.tag && (
                        <span className="absolute top-3 left-3 bg-slate-950/90 backdrop-blur-md text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider border border-white/20 shadow-md">
                          {reward.tag}
                        </span>
                      )}

                      {/* Rating Badge */}
                      <span className="absolute top-3 right-3 bg-white/95 backdrop-blur-md text-slate-950 text-[11px] font-black px-2.5 py-1 rounded-full flex items-center gap-1 shadow-md border-2 border-slate-300">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                        <span>{reward.rating.toFixed(1)}</span>
                        <span className="text-slate-500 font-bold text-[10px]">({reward.reviewsCount})</span>
                      </span>

                      {/* Quick Inspect Hover Overlay */}
                      <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-4">
                        <span className="px-4 py-2 bg-white text-slate-950 font-black text-xs rounded-xl shadow-lg flex items-center gap-1.5 transform translate-y-2 group-hover:translate-y-0 transition-transform">
                          <Eye className="w-4 h-4 text-emerald-600" />
                          View Specs & Return Policy
                        </span>
                      </div>

                      {/* Return Policy Pill Overlaid on Photo */}
                      {hasReturnPolicy && (
                        <div className="absolute bottom-3 left-3 right-3 bg-emerald-950/90 backdrop-blur-md text-emerald-200 text-[10px] font-black px-2.5 py-1.5 rounded-xl flex items-center justify-between border border-emerald-400/40 shadow-sm">
                          <span className="flex items-center gap-1">
                            <RotateCcw className="w-3 h-3 text-emerald-400" />
                            30-Day Zero-Carbon Return
                          </span>
                          <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded uppercase font-mono">
                            100% GP Back
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Category & Stock */}
                    <div className="flex items-center justify-between text-xs font-black text-emerald-800 uppercase mb-1.5 tracking-wider">
                      <span>{reward.category}</span>
                      <span className="text-[11px] font-bold text-slate-600 normal-case bg-slate-100 px-2 py-0.5 rounded-lg border border-slate-300">
                        Stock: {reward.stock} left
                      </span>
                    </div>

                    {/* Product Title */}
                    <h3
                      onClick={() => handleOpenDetailModal(reward)}
                      className="text-base font-black text-slate-950 hover:text-emerald-700 cursor-pointer transition-colors leading-snug line-clamp-1"
                      title={reward.name}
                    >
                      {reward.name}
                    </h3>

                    {/* Materials preview pill */}
                    {reward.materials && (
                      <div className="mt-2 text-[11px] font-bold text-slate-700 bg-slate-50 border border-slate-300 p-1.5 rounded-xl line-clamp-1 flex items-center gap-1">
                        <Leaf className="w-3 h-3 text-emerald-600 shrink-0" />
                        <span className="truncate">{reward.materials}</span>
                      </div>
                    )}

                    {/* Description Excerpt */}
                    <p className="text-xs font-bold text-slate-700 mt-2 line-clamp-2 leading-relaxed">
                      {reward.description.split('\n')[0]}
                    </p>

                    {/* Explicit Return Policy Snippet in Card */}
                    <div className="mt-2 text-[11px] font-bold text-emerald-900 bg-emerald-50/80 border border-emerald-200 rounded-xl p-2 flex items-start gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                      <span className="line-clamp-1">
                        <strong>Return Policy:</strong> 30-Day 100% GP refund with zero-carbon reverse EV courier.
                      </span>
                    </div>
                  </div>

                  {/* Pricing & Actions */}
                  <div className="mt-5 pt-4 border-t-2 border-slate-200 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] text-slate-600 block uppercase font-black tracking-wider">
                        Redeem Cost
                      </span>
                      <div className="text-xl font-black text-slate-950 font-mono flex items-center gap-1">
                        <span>{reward.gpPrice.toLocaleString()}</span>
                        <span className="text-xs font-black text-emerald-700">GP</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOpenDetailModal(reward)}
                        className="p-2.5 rounded-xl border-2 border-slate-300 hover:border-slate-500 bg-white text-slate-800 hover:bg-slate-50 transition-colors"
                        title="View Full Specifications & Return Guarantee"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleInitiateRedeem(reward)}
                        disabled={!canAfford || reward.stock <= 0}
                        className={`px-4 py-2.5 rounded-xl text-xs font-black transition-all border-2 ${
                          canAfford && reward.stock > 0
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-700 shadow-md hover:scale-102'
                            : 'bg-slate-200 text-slate-500 border-slate-300 cursor-not-allowed'
                        }`}
                      >
                        {!canAfford ? 'Need GP' : reward.stock <= 0 ? 'Out of Stock' : 'Redeem'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* =========================================================================
          INTERACTIVE PRODUCT DETAIL & RETURN POLICY MODAL
      ========================================================================= */}
      {inspectingReward && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 select-none animate-in fade-in duration-200">
          <div
            onClick={() => setInspectingReward(null)}
            className="absolute inset-0 bg-slate-950/70 backdrop-blur-md"
          />

          <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl border-2 border-slate-300 z-10 max-h-[92vh] flex flex-col overflow-hidden animate-in zoom-in-95">
            {/* Modal Header Bar */}
            <div className="p-4 sm:p-5 border-b-2 border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 bg-emerald-100 text-emerald-950 border-2 border-emerald-500 font-black text-xs rounded-full uppercase">
                  {inspectingReward.category}
                </span>
                <span className="text-xs font-bold text-slate-600">
                  By <strong>{inspectingReward.sponsor}</strong>
                </span>
              </div>

              <button
                onClick={() => setInspectingReward(null)}
                className="w-9 h-9 rounded-full bg-slate-200 hover:bg-slate-300 flex items-center justify-center text-slate-800 transition-colors border border-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body: Two Column (Gallery on Left, Details & Tabs on Right) */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
              <div className="grid md:grid-cols-2 gap-6 items-start">
                {/* LEFT: PHOTO GALLERY WITH REAL PHOTOGRAPHY */}
                <div className="space-y-3">
                  {/* Hero Photo */}
                  <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-slate-100 border-2 border-slate-300 shadow-md">
                    <img
                      src={
                        (inspectingReward.galleryImages &&
                          inspectingReward.galleryImages[activeGalleryIndex]) ||
                        inspectingReward.image
                      }
                      alt={inspectingReward.name}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 bg-slate-950/90 text-white text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider border border-white/20">
                      Real Photograph #{activeGalleryIndex + 1}
                    </span>
                    <span className="absolute bottom-3 right-3 bg-white/95 text-slate-950 text-xs font-black px-3 py-1 rounded-xl shadow-md border-2 border-slate-300 flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                      {inspectingReward.rating} ({inspectingReward.reviewsCount} reviews)
                    </span>
                  </div>

                  {/* Thumbnail Selector */}
                  {inspectingReward.galleryImages && inspectingReward.galleryImages.length > 1 && (
                    <div className="flex items-center gap-3">
                      {inspectingReward.galleryImages.map((img, idx) => (
                        <button
                          key={idx}
                          onClick={() => setActiveGalleryIndex(idx)}
                          className={`relative rounded-xl overflow-hidden w-20 h-16 border-2 transition-all ${
                            activeGalleryIndex === idx
                              ? 'border-emerald-600 scale-105 shadow-md ring-2 ring-emerald-500'
                              : 'border-slate-300 opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img src={img} alt="" className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Return Guarantee Badge Box */}
                  <div className="bg-emerald-50 border-2 border-emerald-400 rounded-2xl p-3.5 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                      <RotateCcw className="w-5 h-5" />
                    </div>
                    <div className="text-xs">
                      <div className="font-black text-emerald-950 uppercase tracking-wide">
                        30-Day Zero-Carbon Return Guarantee
                      </div>
                      <div className="font-bold text-emerald-800">
                        100% GreenPoints wallet refund • Free doorstep electric reverse pickup.
                      </div>
                    </div>
                  </div>
                </div>

                {/* RIGHT: DETAILS & TABS */}
                <div className="space-y-4">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-950 leading-tight">
                      {inspectingReward.name}
                    </h2>
                    <div className="flex items-center gap-3 mt-2 text-xs font-bold text-slate-600">
                      <span className="font-mono text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-300">
                        Stock: {inspectingReward.stock} Units Available
                      </span>
                      {inspectingReward.carbonOffsetKg && (
                        <span className="font-mono text-teal-700 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-300 flex items-center gap-1">
                          <Leaf className="w-3 h-3" />
                          Offsets {inspectingReward.carbonOffsetKg} kg CO₂e
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Navigation Tabs */}
                  <div className="flex items-center gap-1 bg-slate-100 p-1.5 rounded-2xl border-2 border-slate-300">
                    <button
                      onClick={() => setActiveModalTab('specs')}
                      className={`flex-1 py-2 text-xs font-black rounded-xl transition-all ${
                        activeModalTab === 'specs'
                          ? 'bg-white text-slate-950 shadow-sm border border-slate-300'
                          : 'text-slate-700 hover:text-slate-950'
                      }`}
                    >
                      📦 Materials & Specs
                    </button>
                    <button
                      onClick={() => setActiveModalTab('returns')}
                      className={`flex-1 py-2 text-xs font-black rounded-xl transition-all ${
                        activeModalTab === 'returns'
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'text-slate-700 hover:text-slate-950'
                      }`}
                    >
                      🔄 30-Day Return Policy
                    </button>
                    <button
                      onClick={() => setActiveModalTab('reviews')}
                      className={`flex-1 py-2 text-xs font-black rounded-xl transition-all ${
                        activeModalTab === 'reviews'
                          ? 'bg-white text-slate-950 shadow-sm border border-slate-300'
                          : 'text-slate-700 hover:text-slate-950'
                      }`}
                    >
                      💬 Reviews ({inspectingReward.reviewsCount})
                    </button>
                  </div>

                  {/* TAB 1: SPECIFICATIONS & MATERIALS */}
                  {activeModalTab === 'specs' && (
                    <div className="space-y-3 text-xs font-bold animate-in fade-in duration-150">
                      <div className="bg-slate-50 p-3.5 rounded-2xl border-2 border-slate-200 space-y-2">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">
                          Product Overview
                        </span>
                        <p className="text-slate-800 leading-relaxed">
                          {inspectingReward.description.split('\n')[0]}
                        </p>
                      </div>

                      {inspectingReward.materials && (
                        <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                          <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider block mb-1">
                            Materials & Construction
                          </span>
                          <span className="text-slate-900">{inspectingReward.materials}</span>
                        </div>
                      )}

                      {inspectingReward.dimensions && (
                        <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                          <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider block mb-1">
                            Dimensions & Weight
                          </span>
                          <span className="text-slate-900 font-mono">{inspectingReward.dimensions}</span>
                        </div>
                      )}

                      {inspectingReward.packaging && (
                        <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200">
                          <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider block mb-1">
                            Zero-Plastic Packaging
                          </span>
                          <span className="text-slate-900">{inspectingReward.packaging}</span>
                        </div>
                      )}

                      {inspectingReward.ecoCertifications && (
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">
                            Verified Eco Certifications
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {inspectingReward.ecoCertifications.map((cert) => (
                              <span
                                key={cert}
                                className="bg-emerald-100 text-emerald-950 border border-emerald-500 px-2.5 py-1 rounded-lg text-[10px] font-black flex items-center gap-1"
                              >
                                <Check className="w-3 h-3 text-emerald-700" />
                                {cert}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* TAB 2: DETAILED 30-DAY RETURN & WARRANTY POLICY */}
                  {activeModalTab === 'returns' && (
                    <div className="space-y-3 text-xs font-bold animate-in fade-in duration-150">
                      <div className="bg-emerald-50/90 border-2 border-emerald-400 p-4 rounded-2xl space-y-2">
                        <div className="flex items-center gap-2 text-emerald-950 font-black text-sm">
                          <ShieldCheck className="w-5 h-5 text-emerald-600" />
                          <span>GreenPoints 30-Day Zero-Carbon Return Guarantee</span>
                        </div>
                        <p className="text-emerald-900 leading-relaxed">
                          {inspectingReward.returnPolicy ||
                            'We stand behind every sustainable product we ship. If you are not delighted, or if an item arrives damaged or defective, initiate a return within 30 days of receipt.'}
                        </p>
                      </div>

                      {/* 4 Return Step Pillars */}
                      <div className="grid grid-cols-2 gap-2.5">
                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                          <div className="flex items-center gap-1 text-slate-900 font-black">
                            <Coins className="w-4 h-4 text-emerald-600" />
                            <span>100% GP Refund</span>
                          </div>
                          <p className="text-[11px] text-slate-600 leading-normal">
                            All {inspectingReward.gpPrice} GP will be refunded to your balance within 2 hours of courier pickup.
                          </p>
                        </div>

                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                          <div className="flex items-center gap-1 text-slate-900 font-black">
                            <Truck className="w-4 h-4 text-sky-600" />
                            <span>Free EV Reverse Courier</span>
                          </div>
                          <p className="text-[11px] text-slate-600 leading-normal">
                            Complimentary doorstep reverse collection utilizing electric delivery vans with zero carbon emissions.
                          </p>
                        </div>

                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                          <div className="flex items-center gap-1 text-slate-900 font-black">
                            <Award className="w-4 h-4 text-amber-600" />
                            <span>Warranty Protection</span>
                          </div>
                          <p className="text-[11px] text-slate-600 leading-normal">
                            {inspectingReward.warrantyPeriod || '1-Year comprehensive structural warranty included.'}
                          </p>
                        </div>

                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
                          <div className="flex items-center gap-1 text-slate-900 font-black">
                            <RefreshCw className="w-4 h-4 text-emerald-700" />
                            <span>Circular Takeback (+150 GP)</span>
                          </div>
                          <p className="text-[11px] text-slate-600 leading-normal">
                            When product lifecycle ends years later, drop it at any GreenPoints Smart Bin for recycling credit.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 3: VERIFIED CUSTOMER REVIEWS */}
                  {activeModalTab === 'reviews' && (
                    <div className="space-y-3 text-xs font-bold animate-in fade-in duration-150">
                      {inspectingReward.reviews && inspectingReward.reviews.length > 0 ? (
                        inspectingReward.reviews.map((rev) => (
                          <div
                            key={rev.id}
                            className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-1.5"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className="font-black text-slate-900">{rev.userName}</span>
                                {rev.verifiedBuyer && (
                                  <span className="bg-emerald-100 text-emerald-900 text-[10px] font-black px-2 py-0.5 rounded-md border border-emerald-400">
                                    ✓ Verified Citizen Buyer
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] font-mono text-slate-500">{rev.date}</span>
                            </div>

                            <div className="flex items-center gap-1">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-3.5 h-3.5 ${
                                    i < rev.rating
                                      ? 'fill-amber-400 text-amber-500'
                                      : 'text-slate-300'
                                  }`}
                                />
                              ))}
                            </div>

                            <p className="text-slate-800 text-xs leading-relaxed">{rev.comment}</p>
                          </div>
                        ))
                      ) : (
                        <div className="p-6 text-center text-slate-500 bg-slate-50 rounded-2xl border border-slate-200">
                          <Star className="w-8 h-8 text-amber-400 mx-auto mb-1" />
                          <p>Rated {inspectingReward.rating} ★ by {inspectingReward.reviewsCount} verified community members.</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Footer: Balance & Redeem Bar */}
            <div className="p-4 sm:p-5 border-t-2 border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-start">
                <div>
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">
                    Your Wallet Balance
                  </span>
                  <div className="text-lg font-black text-slate-900 font-mono">
                    {user.greenPoints.toLocaleString()} GP
                  </div>
                </div>

                <ArrowRight className="w-4 h-4 text-slate-400 hidden sm:block" />

                <div>
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider block">
                    Reward Cost
                  </span>
                  <div className="text-lg font-black text-emerald-700 font-mono">
                    {inspectingReward.gpPrice.toLocaleString()} GP
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  onClick={() => setInspectingReward(null)}
                  className="flex-1 sm:flex-initial px-5 py-3 rounded-xl border-2 border-slate-300 text-slate-800 font-black text-xs hover:bg-slate-100"
                >
                  Close
                </button>

                <button
                  onClick={() => {
                    handleInitiateRedeem(inspectingReward);
                  }}
                  disabled={user.greenPoints < inspectingReward.gpPrice || inspectingReward.stock <= 0}
                  className={`flex-1 sm:flex-initial px-6 py-3 rounded-xl text-xs font-black transition-all border-2 flex items-center justify-center gap-1.5 ${
                    user.greenPoints >= inspectingReward.gpPrice && inspectingReward.stock > 0
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-700 shadow-md hover:scale-102'
                      : 'bg-slate-200 text-slate-500 border-slate-300 cursor-not-allowed'
                  }`}
                >
                  <Gift className="w-4 h-4" />
                  <span>
                    {user.greenPoints < inspectingReward.gpPrice
                      ? `Need ${(inspectingReward.gpPrice - user.greenPoints).toLocaleString()} More GP`
                      : inspectingReward.stock <= 0
                      ? 'Out of Stock'
                      : `Redeem Now (${inspectingReward.gpPrice} GP)`}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          STEP 1: REDEMPTION CONFIRMATION MODAL
      ========================================================================= */}
      {confirmingReward && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none animate-in fade-in duration-150">
          <div
            onClick={() => setConfirmingReward(null)}
            className="absolute inset-0 bg-slate-950/70 backdrop-blur-md"
          />

          <div className="relative w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border-2 border-slate-300 z-10 animate-in zoom-in-95">
            <button
              onClick={() => setConfirmingReward(null)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-800"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center mb-5">
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 border-2 border-emerald-400 flex items-center justify-center mx-auto mb-3 text-3xl shadow-md">
                🎁
              </div>
              <h3 className="text-xl font-black text-slate-950">Confirm Redemption</h3>
              <p className="text-xs font-bold text-slate-600 mt-1">
                You are redeeming <strong>{confirmingReward.name}</strong>.
              </p>
            </div>

            {/* Balance Calculation Breakdown */}
            <div className="bg-slate-50 rounded-2xl p-4 border-2 border-slate-200 space-y-2 text-xs font-bold mb-4">
              <div className="flex justify-between text-slate-600">
                <span>Current GP Balance:</span>
                <span className="font-mono font-black text-slate-900">{user.greenPoints.toLocaleString()} GP</span>
              </div>
              <div className="flex justify-between text-rose-600 font-black">
                <span>Reward Deduction:</span>
                <span className="font-mono">-{confirmingReward.gpPrice.toLocaleString()} GP</span>
              </div>
              <div className="pt-2 border-t-2 border-slate-200 flex justify-between font-black text-emerald-800 text-sm">
                <span>Balance After Redemption:</span>
                <span className="font-mono">
                  {(user.greenPoints - confirmingReward.gpPrice).toLocaleString()} GP
                </span>
              </div>
            </div>

            {/* Return Policy Reminder */}
            <div className="bg-emerald-50 border border-emerald-300 p-3 rounded-xl mb-6 flex items-center gap-2 text-xs font-bold text-emerald-900">
              <RotateCcw className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>
                Protected by our <strong>30-Day Zero-Carbon Return Policy</strong> with 100% GP refund guarantee.
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setConfirmingReward(null)}
                className="py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-xs rounded-xl transition-colors border border-slate-300"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmRedemption}
                className="py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl shadow-md hover:scale-102 transition-all border-2 border-emerald-700"
              >
                Confirm & Redeem
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          STEP 2: ANIMATED SUCCESS SCREEN & DIGITAL VOUCHER MODAL
      ========================================================================= */}
      {isSuccessModalOpen && redeemedVoucher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none animate-in fade-in duration-200">
          <div
            onClick={() => {
              setIsSuccessModalOpen(false);
              setRedeemedVoucher(null);
            }}
            className="absolute inset-0 bg-slate-950/75 backdrop-blur-md"
          />

          <div className="relative w-full max-w-lg bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border-2 border-slate-300 z-10 text-center animate-in zoom-in-95">
            <div className="w-20 h-20 rounded-full bg-emerald-100 border-2 border-emerald-500 text-emerald-700 flex items-center justify-center mx-auto mb-4 shadow-lg">
              <CheckCircle2 className="w-12 h-12" />
            </div>

            <h3 className="text-2xl font-black text-slate-950">REDEMPTION SUCCESSFUL!</h3>
            <p className="text-xs font-bold text-slate-600 mt-1 mb-6">
              You redeemed <strong>{redeemedVoucher.reward.name}</strong> on {redeemedVoucher.date}.
            </p>

            {/* Voucher Card Container */}
            <div className="bg-gradient-to-b from-emerald-50 to-white rounded-2xl p-5 border-2 border-dashed border-emerald-400 text-left space-y-3 mb-6 shadow-sm">
              <div className="flex items-center justify-between border-b border-emerald-200 pb-2">
                <span className="text-[10px] font-black text-emerald-900 uppercase tracking-wider">
                  Digital Claim Voucher
                </span>
                <span className="text-[10px] font-mono bg-emerald-200 text-emerald-950 px-2 py-0.5 rounded-full font-black">
                  STATUS: ISSUED
                </span>
              </div>

              <div className="text-center py-2">
                <div className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">
                  Claim Code
                </div>
                <div className="text-2xl font-black font-mono text-emerald-950 tracking-widest select-all bg-white py-2 px-4 rounded-xl border-2 border-emerald-300 shadow-inner">
                  {redeemedVoucher.code}
                </div>
              </div>

              {/* Barcode representation */}
              <div className="bg-white p-2.5 rounded-xl border border-slate-200 flex flex-col items-center justify-center">
                <div className="flex items-center gap-1 h-10 w-full max-w-xs justify-center overflow-hidden">
                  {Array.from({ length: 36 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="bg-slate-900 h-full"
                      style={{
                        width: idx % 3 === 0 ? '4px' : idx % 2 === 0 ? '2px' : '1px',
                        marginRight: idx % 4 === 0 ? '3px' : '1px',
                      }}
                    />
                  ))}
                </div>
                <span className="text-[9px] font-mono text-slate-600 mt-1">
                  Scan at partner counter or show to delivery executive
                </span>
              </div>

              {/* Return Policy Notice on Voucher */}
              <div className="bg-emerald-100/70 p-2.5 rounded-xl text-[11px] font-bold text-emerald-950 flex items-start gap-2 border border-emerald-300">
                <RotateCcw className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <strong>30-Day Eco Return Active:</strong> Return eligible until{' '}
                  <span className="font-mono underline">{redeemedVoucher.returnEligibleUntil}</span> for a 100% GreenPoints refund directly to your wallet.
                </div>
              </div>
            </div>

            <button
              onClick={() => {
                setIsSuccessModalOpen(false);
                setRedeemedVoucher(null);
              }}
              className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-xl shadow-md border-2 border-emerald-700 transition-all hover:scale-102"
            >
              Return to Rewards Store
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
