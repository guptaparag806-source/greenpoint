import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { useEcoStore } from '../store/useEcoStore';
import { MarketplaceProduct } from '../types';
import {
  ShoppingBag,
  Star,
  Plus,
  Coins,
  ShieldCheck,
  ArrowRight,
  X,
  RotateCcw,
  Truck,
  Eye,
  Check,
  Zap,
  Sparkles
} from 'lucide-react';
import { triggerEcoConfetti } from '../components/ui/RewardConfetti';

export const MarketplacePage: React.FC = () => {
  const navigate = useNavigate();
  const {
    products,
    cart,
    addToCart,
    user,
  } = useEcoStore();

  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [inspectingProduct, setInspectingProduct] = useState<MarketplaceProduct | null>(null);
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);

  const categories = ['ALL', 'Home & Kitchen', 'Personal Care', 'Tech & Solar', 'Stationery'];

  const filtered = products.filter((p) => {
    if (selectedCategory === 'ALL') return true;
    return p.category === selectedCategory;
  });

  const cartTotalGP = cart.reduce((acc, item) => acc + item.product.priceGP * item.quantity, 0);
  const totalCartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const handleAddToCart = (prod: MarketplaceProduct) => {
    addToCart(prod, 1);
    setRecentlyAddedId(prod.id);
    setTimeout(() => setRecentlyAddedId(null), 1800);
  };

  const handleBuyNow = (prod: MarketplaceProduct) => {
    addToCart(prod, 1);
    navigate('/cart?checkout=true');
  };

  return (
    <div className="min-h-screen bg-canvas pb-20 selection:bg-emerald-100">
      <Header
        title="Eco Marketplace"
        subtitle="Shop verified circular products with zero plastic footprint, 100% GreenPoints checkout & 30-day eco returns"
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* FLIPKART-STYLE PROMO / POLICY BANNER */}
        <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 text-white rounded-3xl p-5 sm:p-6 shadow-xl border-2 border-emerald-500/40 relative overflow-hidden">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 bg-emerald-500/20 text-emerald-300 px-3 py-0.5 rounded-full text-xs font-black uppercase tracking-wider border border-emerald-400/30">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Flipkart-Style GreenPoints Shopping</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                Circular Products • 100% GreenPoints Pay • 30-Day Zero-Carbon Return Guarantee
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                Zero fiat currency required! Pay directly from your verified GreenPoints wallet. Every order is packaged in unbleached compostable kraft and dispatched via electric vehicles (EV).
              </p>
            </div>

            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/20 shrink-0">
              <RotateCcw className="w-6 h-6 text-emerald-400 shrink-0" />
              <div className="text-left text-xs">
                <div className="font-bold text-slate-300 uppercase">Hassle-Free Returns</div>
                <div className="font-black text-white">30 Days • Free EV Pickup</div>
              </div>
            </div>
          </div>
        </div>

        {/* Categories Bar & Cart Trigger */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none w-full sm:w-auto">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-2xl text-xs font-black whitespace-nowrap transition-all border-2 cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-emerald-700 text-white border-emerald-800 shadow-md scale-102 dark:bg-emerald-600'
                    : 'bg-white text-slate-800 border-slate-300 hover:border-slate-500 hover:bg-slate-50 dark:bg-zinc-900 dark:text-slate-200 dark:border-zinc-700'
                }`}
              >
                {cat === 'ALL' ? 'All Products' : cat}
              </button>
            ))}
          </div>

          <Link
            to="/cart"
            className="w-full sm:w-auto px-5 py-2.5 bg-emerald-700 hover:bg-emerald-600 text-white rounded-2xl text-xs font-black shadow-md flex items-center justify-center gap-2 border-2 border-emerald-800 transition-all hover:scale-102 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Go to Cart ({totalCartCount} items)</span>
            <span className="font-mono bg-white/20 px-2 py-0.5 rounded-lg ml-1">
              {cartTotalGP} GP
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Product Grid - FLIPKART STYLE */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map((prod) => {
            const originalPrice = prod.originalPriceGP || Math.round(prod.priceGP * 1.35);
            const discount = prod.discountPercent || Math.round(((originalPrice - prod.priceGP) / originalPrice) * 100);
            const isAdded = recentlyAddedId === prod.id;

            return (
              <div
                key={prod.id}
                className="bg-white dark:bg-zinc-900 rounded-3xl p-4 sm:p-5 border-2 border-slate-300 dark:border-zinc-800 shadow-sm hover:shadow-xl hover:border-emerald-600 dark:hover:border-emerald-500 hover:-translate-y-1 transition-all group flex flex-col justify-between"
              >
                <div>
                  {/* Image Container with Badges */}
                  <div
                    onClick={() => setInspectingProduct(prod)}
                    className="relative rounded-2xl overflow-hidden mb-3 aspect-square bg-slate-100 dark:bg-zinc-800 border-2 border-slate-200 dark:border-zinc-700 cursor-pointer group-hover:border-emerald-500 transition-colors"
                  >
                    <img
                      src={prod.image}
                      alt={prod.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-700"
                    />

                    {/* Flipkart Eco-Assured Badge */}
                    <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 items-start">
                      <span className="bg-emerald-950/95 text-emerald-300 text-[10px] font-black px-2.5 py-0.5 rounded-full border border-emerald-400/40 shadow-sm">
                        Eco-Assured 🌿
                      </span>
                    </div>

                    {/* Rating Pill */}
                    <span className="absolute top-2.5 right-2.5 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-sm text-slate-950 dark:text-white text-[11px] font-black px-2.5 py-1 rounded-full flex items-center gap-1 shadow-md border border-slate-300 dark:border-zinc-700">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                      {prod.rating}
                    </span>

                    {/* 30-Day Return Callout Bottom */}
                    <div className="absolute bottom-2 left-2 right-2 bg-emerald-950/90 backdrop-blur-md text-emerald-200 text-[10px] font-black px-2 py-1 rounded-xl flex items-center justify-between border border-emerald-400/40 shadow-sm">
                      <span className="flex items-center gap-1">
                        <RotateCcw className="w-3 h-3 text-emerald-400" />
                        30-Day Return
                      </span>
                      <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-1 py-0.2 rounded uppercase font-mono">
                        100% Refund
                      </span>
                    </div>
                  </div>

                  {/* Category & Seller */}
                  <div className="text-[10px] font-black uppercase text-emerald-800 dark:text-emerald-400 mb-1">
                    {prod.category} • {prod.seller}
                  </div>

                  {/* Product Title */}
                  <h3
                    onClick={() => setInspectingProduct(prod)}
                    className="text-sm sm:text-base font-black text-slate-950 dark:text-white hover:text-emerald-700 dark:hover:text-emerald-400 cursor-pointer transition-colors line-clamp-1"
                    title={prod.name}
                  >
                    {prod.name}
                  </h3>

                  {/* Pricing Line (Flipkart Style) */}
                  <div className="mt-2 flex items-baseline gap-2 flex-wrap">
                    <span className="text-lg font-black text-slate-950 dark:text-white font-mono flex items-center gap-0.5">
                      <Coins className="w-4 h-4 text-amber-500" />
                      {prod.priceGP} GP
                    </span>
                    <span className="text-xs line-through text-slate-400 dark:text-slate-500 font-mono">
                      {originalPrice} GP
                    </span>
                    <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                      {discount}% off
                    </span>
                  </div>

                  {/* Delivery Promise */}
                  <div className="mt-1 text-[11px] font-bold text-slate-600 dark:text-slate-400 flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Free delivery by {prod.deliveryDays || 'Tomorrow, 5 PM'}</span>
                  </div>
                </div>

                {/* Bottom Flipkart Actions: Add to Cart + Buy Now */}
                <div className="mt-4 pt-3 border-t-2 border-slate-100 dark:border-zinc-800 space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    {/* Add to Cart */}
                    <button
                      onClick={() => handleAddToCart(prod)}
                      className={`py-2.5 px-2 rounded-xl text-xs font-black flex items-center justify-center gap-1 border-2 transition-all cursor-pointer ${
                        isAdded
                          ? 'bg-emerald-100 text-emerald-950 border-emerald-500'
                          : 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white border-slate-300 dark:border-zinc-700 hover:border-emerald-600 hover:bg-slate-50'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-700" />
                          <span>Added!</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add to Cart</span>
                        </>
                      )}
                    </button>

                    {/* Buy Now */}
                    <button
                      onClick={() => handleBuyNow(prod)}
                      className="py-2.5 px-2 bg-amber-500 hover:bg-amber-400 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-slate-950 dark:text-white text-xs font-black rounded-xl shadow-sm hover:shadow-md transition-all flex items-center justify-center gap-1 border-2 border-amber-600 dark:border-emerald-700 cursor-pointer"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>Buy Now</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* QUICK VIEW MODAL */}
      {inspectingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none animate-in fade-in duration-200">
          <div
            onClick={() => setInspectingProduct(null)}
            className="absolute inset-0 bg-slate-950/70 backdrop-blur-md"
          />

          <div className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-3xl p-6 shadow-2xl border-2 border-slate-300 dark:border-zinc-700 z-10 max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 bg-emerald-100 dark:bg-emerald-950 text-emerald-950 dark:text-emerald-300 border border-emerald-400 dark:border-emerald-700 font-black text-xs rounded-full uppercase">
                  {inspectingProduct.category}
                </span>
                <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
                  Seller: <strong>{inspectingProduct.seller}</strong>
                </span>
              </div>
              <button
                onClick={() => setInspectingProduct(null)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 flex items-center justify-center text-slate-800 dark:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 items-start">
              <div className="rounded-2xl overflow-hidden aspect-square border-2 border-slate-300 dark:border-zinc-700 bg-slate-100 dark:bg-zinc-800">
                <img
                  src={inspectingProduct.image}
                  alt={inspectingProduct.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-3">
                <div className="inline-flex items-center gap-1 bg-emerald-100 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-300 text-[10px] font-black px-2.5 py-0.5 rounded-full border border-emerald-300 dark:border-emerald-700">
                  Eco-Assured 🌿 • 100% GreenPoints Pay
                </div>

                <h3 className="text-base sm:text-lg font-black text-slate-950 dark:text-white leading-tight">
                  {inspectingProduct.name}
                </h3>

                <div className="text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-zinc-800 p-3 rounded-xl border border-slate-200 dark:border-zinc-700">
                  {inspectingProduct.description}
                </div>

                {inspectingProduct.materials && (
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    <span className="text-[10px] uppercase text-slate-500 font-black block">Materials:</span>
                    {inspectingProduct.materials}
                  </div>
                )}

                {/* 30-Day Return Callout */}
                <div className="bg-emerald-50 dark:bg-emerald-950/50 border-2 border-emerald-400 dark:border-emerald-700 p-3 rounded-xl text-xs font-bold text-emerald-950 dark:text-emerald-300 space-y-1">
                  <div className="flex items-center gap-1.5 font-black text-emerald-900 dark:text-emerald-200">
                    <RotateCcw className="w-4 h-4 text-emerald-600" />
                    <span>30-Day Eco Return & Replacement Guarantee</span>
                  </div>
                  <p className="text-[11px] text-emerald-800 dark:text-emerald-300 leading-normal">
                    {inspectingProduct.returnPolicy || 'Full refund within 30 days if unused or defective. Includes free reverse EV courier pickup.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Modal Actions */}
            <div className="pt-4 border-t-2 border-slate-200 dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div>
                <span className="text-[10px] text-slate-500 uppercase font-black block">GreenPoints Price</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-black text-slate-950 dark:text-white font-mono flex items-center gap-1">
                    <Coins className="w-4 h-4 text-amber-500" />
                    {inspectingProduct.priceGP} GP
                  </span>
                  <span className="text-xs line-through text-slate-400 font-mono">
                    {inspectingProduct.originalPriceGP || Math.round(inspectingProduct.priceGP * 1.35)} GP
                  </span>
                  <span className="text-xs font-black text-emerald-600">
                    {inspectingProduct.discountPercent || 30}% off
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  onClick={() => {
                    handleAddToCart(inspectingProduct);
                    setInspectingProduct(null);
                  }}
                  className="flex-1 sm:flex-none px-5 py-2.5 bg-white dark:bg-zinc-800 text-slate-900 dark:text-white text-xs font-black rounded-xl border-2 border-slate-300 dark:border-zinc-700 hover:border-emerald-600 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add to Cart</span>
                </button>

                <button
                  onClick={() => {
                    handleBuyNow(inspectingProduct);
                  }}
                  className="flex-1 sm:flex-none px-6 py-2.5 bg-amber-500 hover:bg-amber-400 dark:bg-emerald-600 text-slate-950 dark:text-white text-xs font-black rounded-xl shadow-md border-2 border-amber-600 dark:border-emerald-700 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Zap className="w-4 h-4" />
                  <span>Buy Now (GP)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
