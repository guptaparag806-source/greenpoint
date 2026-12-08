import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { useEcoStore } from '../store/useEcoStore';
import { CartItem, Order, OrderContact } from '../types';
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  Coins,
  ShieldCheck,
  ArrowRight,
  X,
  RotateCcw,
  Truck,
  Leaf,
  Eye,
  Check,
  Package,
  Clock,
  FileText,
  MapPin,
  Sparkles,
  AlertCircle,
  ChevronRight,
  Tag,
  Percent,
  BadgeCheck,
  Zap,
  Gift
} from 'lucide-react';
import { triggerEcoConfetti } from '../components/ui/RewardConfetti';

export const CartPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    cart,
    savedForLater,
    orders,
    user,
    addToCart,
    removeFromCart,
    updateCartQty,
    saveForLater,
    moveToCart,
    removeSavedForLater,
    clearCart,
    checkoutWithGreenPoints,
    advanceOrderTracking,
    initiateOrderReturn,
  } = useEcoStore();

  // URL query handling (e.g. /cart?tab=orders or /cart?checkout=true)
  const searchParams = new URLSearchParams(location.search);
  const initialTab = searchParams.get('tab') === 'orders' ? 'orders' : 'cart';
  const autoOpenCheckout = searchParams.get('checkout') === 'true';

  const [activeTab, setActiveTab] = useState<'cart' | 'orders'>(initialTab);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(autoOpenCheckout && cart.length > 0);

  // Address state
  const [savedAddresses, setSavedAddresses] = useState<OrderContact[]>([
    {
      name: user.name || 'Alex Green',
      phone: user.phone || '+91 98765 43210',
      address: '104, Indiranagar 100ft Road, Bengaluru, Karnataka',
      pincode: '560038',
      addressType: 'HOME',
    },
    {
      name: user.name || 'Alex Green',
      phone: user.phone || '+91 98765 43210',
      address: 'Prestige Tech Park Gate 2, Sarjapur-Marathahalli Ring Rd, Bengaluru',
      pincode: '560103',
      addressType: 'WORK',
    },
    {
      name: user.name || 'Alex Green (Eco Hub Self-Pickup)',
      phone: user.phone || '+91 98765 43210',
      address: 'Smart Bin Hub GP-103, Koramangala 5th Block Solar Kiosk',
      pincode: '560095',
      addressType: 'ECO-HUB',
    },
  ]);
  const [selectedAddressIndex, setSelectedAddressIndex] = useState(0);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [newAddressForm, setNewAddressForm] = useState<OrderContact>({
    name: user.name || '',
    phone: user.phone || '',
    address: '',
    pincode: '560038',
    addressType: 'HOME',
  });

  // Promo Code state
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [payOnCollectionRecycle, setPayOnCollectionRecycle] = useState(false);

  // Modals
  const [activeTrackingOrder, setActiveTrackingOrder] = useState<Order | null>(null);
  const [activeInvoiceOrder, setActiveInvoiceOrder] = useState<Order | null>(null);
  const [lastPlacedOrder, setLastPlacedOrder] = useState<Order | null>(null);

  // Update tab if location search changes
  useEffect(() => {
    if (searchParams.get('tab') === 'orders') {
      setActiveTab('orders');
    }
  }, [location.search]);

  // Pricing calculations
  const totalCartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const subtotalGP = cart.reduce((acc, item) => acc + item.product.priceGP * item.quantity, 0);
  const originalSubtotalGP = cart.reduce(
    (acc, item) => acc + (item.product.originalPriceGP || Math.round(item.product.priceGP * 1.35)) * item.quantity,
    0
  );

  // Promo discount calculation
  let promoDiscountGP = 0;
  if (appliedPromo === 'CLEANCITY50') promoDiscountGP = 50;
  else if (appliedPromo === 'EARTHDAY100') promoDiscountGP = 100;
  else if (appliedPromo === 'ECOFRESH') promoDiscountGP = Math.round(subtotalGP * 0.15);
  else if (appliedPromo === 'GREENPIONEER') promoDiscountGP = 80;

  const doorstepRebateGP = payOnCollectionRecycle ? 50 : 0;
  const finalTotalGP = Math.max(0, subtotalGP - promoDiscountGP - doorstepRebateGP);
  const totalSavingsGP = (originalSubtotalGP - subtotalGP) + promoDiscountGP + doorstepRebateGP;

  const handleApplyPromo = () => {
    setPromoError(null);
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (['CLEANCITY50', 'EARTHDAY100', 'ECOFRESH', 'GREENPIONEER'].includes(code)) {
      setAppliedPromo(code);
      setPromoInput('');
    } else {
      setPromoError('Invalid promo code. Try CLEANCITY50, EARTHDAY100, or ECOFRESH');
    }
  };

  const handleAddNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddressForm.address || !newAddressForm.pincode) return;
    const updated = [...savedAddresses, newAddressForm];
    setSavedAddresses(updated);
    setSelectedAddressIndex(updated.length - 1);
    setIsAddressModalOpen(false);
    setNewAddressForm({
      name: user.name || '',
      phone: user.phone || '',
      address: '',
      pincode: '560038',
      addressType: 'HOME',
    });
  };

  const handlePlaceOrder = () => {
    const selectedContact = savedAddresses[selectedAddressIndex];
    const res = checkoutWithGreenPoints({
      address: selectedContact.address + ' - ' + selectedContact.pincode,
      contact: selectedContact,
      promoCode: appliedPromo || undefined,
      payOnCollectionExchange: payOnCollectionRecycle,
    });

    if (res.success && res.order) {
      triggerEcoConfetti();
      setLastPlacedOrder(res.order);
      setIsCheckoutOpen(false);
    } else {
      alert(res.error || 'Checkout failed.');
    }
  };

  const activeAddress = savedAddresses[selectedAddressIndex] || savedAddresses[0];

  return (
    <div className="min-h-screen bg-canvas pb-24 selection:bg-emerald-100">
      <Header
        title="Flipkart Eco-Shopping"
        subtitle="Zero fiat currency • 100% GreenPoints Wallet Checkout • 30-Day Zero-Carbon Returns"
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* FLIPKART NAVIGATION TABS BAR */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b-2 border-slate-200 dark:border-zinc-800 pb-4">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setActiveTab('cart');
                setLastPlacedOrder(null);
              }}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-black transition-all border-2 cursor-pointer ${
                activeTab === 'cart'
                  ? 'bg-emerald-700 text-white border-emerald-800 shadow-md scale-102 dark:bg-emerald-600'
                  : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100 dark:bg-zinc-900 dark:text-slate-200 dark:border-zinc-700'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Flipkart Eco-Cart ({totalCartCount})</span>
            </button>

            <button
              onClick={() => {
                setActiveTab('orders');
                setLastPlacedOrder(null);
              }}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs sm:text-sm font-black transition-all border-2 cursor-pointer ${
                activeTab === 'orders'
                  ? 'bg-emerald-700 text-white border-emerald-800 shadow-md scale-102 dark:bg-emerald-600'
                  : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-100 dark:bg-zinc-900 dark:text-slate-200 dark:border-zinc-700'
              }`}
            >
              <Package className="w-4 h-4" />
              <span>My Orders & Tracking ({orders.length})</span>
            </button>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <div className="flex items-center gap-2 bg-emerald-50 dark:bg-zinc-900 border-2 border-emerald-300 dark:border-emerald-500/40 px-3.5 py-1.5 rounded-xl">
              <Coins className="w-4 h-4 text-amber-500" />
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Wallet Balance:</span>
              <span className="text-sm font-black font-mono text-emerald-800 dark:text-emerald-400">
                {user.greenPoints.toLocaleString()} GP
              </span>
            </div>

            <Link
              to="/marketplace"
              className="px-4 py-2 bg-white dark:bg-zinc-900 hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-900 dark:text-slate-200 text-xs font-black rounded-xl border-2 border-slate-300 dark:border-zinc-700 flex items-center gap-1.5 transition-colors"
            >
              <span>Explore Products</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* ORDER SUCCESS POPUP / BANNER */}
        {lastPlacedOrder && (
          <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 text-white rounded-3xl p-6 sm:p-8 shadow-2xl border-2 border-emerald-500 animate-in zoom-in-95 space-y-6">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center text-emerald-300 shrink-0">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div>
                  <div className="inline-flex items-center gap-1.5 bg-emerald-500/20 text-emerald-300 px-3 py-0.5 rounded-full text-xs font-black uppercase tracking-wider border border-emerald-400/30 mb-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Order Confirmed via 100% GreenPoints</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-white">
                    Congratulations! Your Eco-Order is Placed
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300 mt-1">
                    Order ID: <span className="font-mono font-black text-emerald-300">{lastPlacedOrder.orderId}</span> • Total Paid:{' '}
                    <span className="font-mono font-black text-amber-300">{lastPlacedOrder.totalGP} GP</span> • Saved:{' '}
                    <span className="font-mono font-bold text-emerald-400">{lastPlacedOrder.savedGP} GP</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveInvoiceOrder(lastPlacedOrder)}
                  className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-black rounded-xl border border-white/20 flex items-center gap-2 cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-emerald-400" />
                  <span>Download Invoice</span>
                </button>

                <button
                  onClick={() => {
                    setActiveTrackingOrder(lastPlacedOrder);
                    setActiveTab('orders');
                  }}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black rounded-xl shadow-md flex items-center gap-2 cursor-pointer"
                >
                  <Truck className="w-4 h-4" />
                  <span>Track Live Delivery</span>
                </button>
              </div>
            </div>

            {/* Visual Delivery Stepper Mini Preview */}
            <div className="bg-slate-900/80 rounded-2xl p-4 border border-emerald-500/30">
              <div className="text-xs font-black uppercase tracking-wider text-emerald-400 mb-3 flex items-center justify-between">
                <span>5-Stage Zero-Carbon EV Delivery Tracking</span>
                <span className="text-slate-300 font-mono">Estimated: {lastPlacedOrder.estimatedDelivery}</span>
              </div>
              <div className="grid grid-cols-5 gap-2 text-center text-[11px]">
                <div className="p-2 rounded-xl bg-emerald-500/20 border border-emerald-400 text-emerald-300 font-black">
                  1. Placed ✅
                </div>
                <div className="p-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-400 font-bold">
                  2. Kraft Packing
                </div>
                <div className="p-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-400 font-bold">
                  3. Dispatched EV
                </div>
                <div className="p-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-400 font-bold">
                  4. Out for Delivery
                </div>
                <div className="p-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-400 font-bold">
                  5. Doorstep Delivered
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 1: CART EXPERIENCE */}
        {activeTab === 'cart' && (
          <div className="space-y-8">
            {cart.length === 0 ? (
              <div className="bg-white dark:bg-zinc-900 rounded-3xl p-12 text-center border-2 border-slate-200 dark:border-zinc-800 shadow-sm space-y-4">
                <div className="w-20 h-20 rounded-full bg-emerald-50 dark:bg-zinc-800 border-2 border-emerald-300 dark:border-emerald-500/30 flex items-center justify-center mx-auto text-3xl">
                  🛒
                </div>
                <h3 className="text-xl font-black text-slate-950 dark:text-white">
                  Your Flipkart Eco-Cart is Empty!
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                  Explore verified circular economy items, zero plastic essentials, and plant kits. Earn GreenPoints by recycling and spend them with zero fiat currency!
                </p>
                <div className="pt-2">
                  <Link
                    to="/marketplace"
                    className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-700 hover:bg-emerald-600 text-white rounded-2xl text-xs sm:text-sm font-black shadow-md border-2 border-emerald-800 transition-all hover:scale-102"
                  >
                    <span>Shop Circular Products</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid lg:grid-cols-12 gap-8 items-start">
                {/* LEFT COLUMN: PINCODE + ITEMS + SAVED FOR LATER */}
                <div className="lg:col-span-8 space-y-6">
                  {/* FLIPKART PINCODE & DELIVERY ADDRESS STRIP */}
                  <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border-2 border-slate-200 dark:border-zinc-800 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-zinc-800 border border-emerald-300 dark:border-emerald-500/30 flex items-center justify-center text-emerald-700 dark:text-emerald-400 shrink-0">
                        <MapPin className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs text-slate-600 dark:text-slate-400 font-bold">
                          Deliver to: <strong className="text-slate-950 dark:text-white">{activeAddress.name}, {activeAddress.pincode}</strong>
                          <span className="ml-2 bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 text-[10px] font-black px-2 py-0.5 rounded uppercase">
                            {activeAddress.addressType}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-md mt-0.5">
                          {activeAddress.address}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => setIsAddressModalOpen(true)}
                      className="px-4 py-1.5 text-xs font-black text-emerald-800 dark:text-emerald-400 bg-emerald-50 dark:bg-zinc-800 hover:bg-emerald-100 dark:hover:bg-zinc-700 border border-emerald-300 dark:border-emerald-500/40 rounded-xl transition-colors shrink-0 cursor-pointer"
                    >
                      Change Address
                    </button>
                  </div>

                  {/* CART ITEMS CONTAINER */}
                  <div className="bg-white dark:bg-zinc-900 rounded-3xl border-2 border-slate-200 dark:border-zinc-800 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between bg-slate-50/70 dark:bg-zinc-900/90">
                      <div className="font-black text-sm text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                        <span>Items in Cart ({totalCartCount})</span>
                      </div>
                      <button
                        onClick={clearCart}
                        className="text-xs font-bold text-rose-600 hover:text-rose-700 dark:text-rose-400 flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Empty Cart</span>
                      </button>
                    </div>

                    <div className="divide-y divide-slate-200 dark:divide-zinc-800">
                      {cart.map((item) => {
                        const originalPrice = item.product.originalPriceGP || Math.round(item.product.priceGP * 1.35);
                        const discount = item.product.discountPercent || Math.round(((originalPrice - item.product.priceGP) / originalPrice) * 100);
                        const itemSavings = (originalPrice - item.product.priceGP) * item.quantity;

                        return (
                          <div key={item.product.id} className="p-5 sm:p-6 space-y-4 hover:bg-slate-50/50 dark:hover:bg-zinc-800/30 transition-colors">
                            <div className="flex flex-col sm:flex-row items-start gap-4">
                              {/* Product Image */}
                              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-2 border-slate-200 dark:border-zinc-700 bg-slate-100 dark:bg-zinc-800 shrink-0 relative">
                                <img
                                  src={item.product.image}
                                  alt={item.product.name}
                                  className="w-full h-full object-cover"
                                />
                                {item.product.assuredEco && (
                                  <span className="absolute bottom-1 left-1 bg-emerald-900/90 text-emerald-200 text-[9px] font-black px-1.5 py-0.5 rounded border border-emerald-400/50">
                                    Eco-Assured 🌿
                                  </span>
                                )}
                              </div>

                              {/* Details */}
                              <div className="flex-1 min-w-0 space-y-1">
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <div className="text-[10px] font-black uppercase text-emerald-800 dark:text-emerald-400">
                                      {item.product.category} • Seller: <strong>{item.product.seller}</strong>
                                    </div>
                                    <h4 className="text-sm sm:text-base font-black text-slate-950 dark:text-white leading-snug">
                                      {item.product.name}
                                    </h4>
                                  </div>
                                </div>

                                {/* Price Line */}
                                <div className="flex items-baseline gap-2 pt-1">
                                  <span className="text-base sm:text-lg font-black font-mono text-slate-950 dark:text-white flex items-center gap-1">
                                    <Coins className="w-4 h-4 text-amber-500 inline" />
                                    {item.product.priceGP * item.quantity} GP
                                  </span>
                                  <span className="text-xs line-through text-slate-400 dark:text-slate-500 font-mono">
                                    {originalPrice * item.quantity} GP
                                  </span>
                                  <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                                    {discount}% OFF
                                  </span>
                                  <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-black px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                                    Saved {itemSavings} GP
                                  </span>
                                </div>

                                {/* Delivery Estimate & Return Notice */}
                                <div className="text-xs text-slate-600 dark:text-slate-400 flex flex-wrap items-center gap-3 pt-1">
                                  <span className="font-bold text-slate-900 dark:text-slate-200 flex items-center gap-1">
                                    <Truck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                                    Delivery by {item.product.deliveryDays || 'Tomorrow, 5 PM'}
                                  </span>
                                  <span className="text-slate-400">•</span>
                                  <span className="text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-1">
                                    <RotateCcw className="w-3.5 h-3.5" />
                                    30-Day Zero Carbon Return Guarantee
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Stepper + Save for later + Remove buttons */}
                            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-zinc-800">
                              {/* Quantity Stepper */}
                              <div className="flex items-center gap-3">
                                <div className="flex items-center border-2 border-slate-300 dark:border-zinc-700 rounded-xl bg-white dark:bg-zinc-800 p-0.5">
                                  <button
                                    onClick={() => updateCartQty(item.product.id, item.quantity - 1)}
                                    className="w-7 h-7 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-700 flex items-center justify-center text-slate-700 dark:text-slate-300 font-black transition-colors cursor-pointer"
                                  >
                                    <Minus className="w-3.5 h-3.5" />
                                  </button>
                                  <span className="w-8 text-center font-mono font-black text-xs text-slate-900 dark:text-white">
                                    {item.quantity}
                                  </span>
                                  <button
                                    onClick={() => updateCartQty(item.product.id, item.quantity + 1)}
                                    className="w-7 h-7 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-700 flex items-center justify-center text-slate-700 dark:text-slate-300 font-black transition-colors cursor-pointer"
                                  >
                                    <Plus className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>

                              {/* Flipkart Actions */}
                              <div className="flex items-center gap-4">
                                <button
                                  onClick={() => saveForLater(item.product.id)}
                                  className="text-xs font-black text-slate-700 dark:text-slate-300 hover:text-emerald-700 dark:hover:text-emerald-400 uppercase tracking-wider transition-colors cursor-pointer"
                                >
                                  SAVE FOR LATER
                                </button>
                                <span className="text-slate-300 dark:text-zinc-700">|</span>
                                <button
                                  onClick={() => removeFromCart(item.product.id)}
                                  className="text-xs font-black text-rose-600 hover:text-rose-700 dark:text-rose-400 uppercase tracking-wider transition-colors cursor-pointer"
                                >
                                  REMOVE
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* SAVED FOR LATER SECTION */}
                  {savedForLater.length > 0 && (
                    <div className="bg-white dark:bg-zinc-900 rounded-3xl border-2 border-slate-200 dark:border-zinc-800 shadow-sm overflow-hidden space-y-0">
                      <div className="px-6 py-4 border-b border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/90 flex items-center justify-between">
                        <h4 className="font-black text-sm text-slate-900 dark:text-white uppercase tracking-wider">
                          Saved For Later ({savedForLater.length})
                        </h4>
                      </div>

                      <div className="divide-y divide-slate-200 dark:divide-zinc-800">
                        {savedForLater.map((item) => (
                          <div key={item.product.id} className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-4 min-w-0">
                              <img
                                src={item.product.image}
                                alt={item.product.name}
                                className="w-16 h-16 rounded-xl object-cover border border-slate-300 dark:border-zinc-700"
                              />
                              <div>
                                <h5 className="text-xs sm:text-sm font-black text-slate-950 dark:text-white truncate">
                                  {item.product.name}
                                </h5>
                                <div className="text-xs font-mono font-black text-emerald-700 dark:text-emerald-400 mt-0.5">
                                  {item.product.priceGP} GP
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-3">
                              <button
                                onClick={() => moveToCart(item.product.id)}
                                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-black rounded-xl shadow-xs border border-emerald-800 transition-all cursor-pointer"
                              >
                                MOVE TO CART
                              </button>
                              <button
                                onClick={() => removeSavedForLater(item.product.id)}
                                className="text-xs font-black text-rose-600 hover:text-rose-700 dark:text-rose-400 uppercase tracking-wider cursor-pointer"
                              >
                                REMOVE
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* RIGHT COLUMN: FLIPKART PRICE DETAILS CARD */}
                <div className="lg:col-span-4 sticky top-24 space-y-4">
                  <div className="bg-white dark:bg-zinc-900 rounded-3xl border-2 border-slate-200 dark:border-zinc-800 shadow-lg p-6 space-y-5">
                    {/* Header */}
                    <div className="border-b border-slate-200 dark:border-zinc-800 pb-3">
                      <h3 className="font-black text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        PRICE DETAILS
                      </h3>
                    </div>

                    {/* Breakdown Rows */}
                    <div className="space-y-3 text-xs sm:text-sm">
                      <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                        <span>Price ({totalCartCount} items)</span>
                        <span className="font-mono font-bold text-slate-900 dark:text-white">
                          {originalSubtotalGP.toLocaleString()} GP
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                        <span>Eco-Store Subsidy Discount</span>
                        <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          − {(originalSubtotalGP - subtotalGP).toLocaleString()} GP
                        </span>
                      </div>

                      {appliedPromo && (
                        <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                          <span className="flex items-center gap-1">
                            <span>Voucher ({appliedPromo})</span>
                            <button
                              onClick={() => setAppliedPromo(null)}
                              className="text-[10px] text-rose-500 hover:underline cursor-pointer"
                            >
                              (Remove)
                            </button>
                          </span>
                          <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                            − {promoDiscountGP} GP
                          </span>
                        </div>
                      )}

                      {payOnCollectionRecycle && (
                        <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                          <span>Recyclables Exchange Rebate</span>
                          <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                            − 50 GP
                          </span>
                        </div>
                      )}

                      <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                        <span>Zero-Emission EV Delivery</span>
                        <div className="flex items-center gap-1 font-mono">
                          <span className="line-through text-slate-400 text-xs">50 GP</span>
                          <span className="font-black text-emerald-600 dark:text-emerald-400 uppercase">FREE</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-slate-700 dark:text-slate-300">
                        <span>Compostable Kraft Packaging</span>
                        <span className="font-black text-emerald-600 dark:text-emerald-400 uppercase">FREE</span>
                      </div>
                    </div>

                    {/* Total Row */}
                    <div className="pt-4 border-t-2 border-dashed border-slate-200 dark:border-zinc-800 flex items-center justify-between">
                      <div className="space-y-0.5">
                        <span className="font-black text-sm sm:text-base text-slate-950 dark:text-white">
                          Total Amount (GP)
                        </span>
                        <div className="text-[10px] font-bold text-slate-500">
                          Zero Fiat Currency Required
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xl sm:text-2xl font-black font-mono text-emerald-700 dark:text-emerald-400 flex items-center justify-end gap-1">
                          <Coins className="w-5 h-5 text-amber-500" />
                          {finalTotalGP.toLocaleString()} GP
                        </span>
                      </div>
                    </div>

                    {/* Green Savings Callout */}
                    <div className="bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-500/40 rounded-2xl p-3 text-xs font-bold text-emerald-950 dark:text-emerald-300 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      <span>
                        🎉 You will save <strong>{totalSavingsGP.toLocaleString()} GP</strong> on this order with GreenPoints Eco Subsidy!
                      </span>
                    </div>

                    {/* Promo Code Input Box */}
                    <div className="space-y-1.5 pt-1">
                      <label className="text-[10px] font-black uppercase text-slate-600 dark:text-slate-400 block">
                        Apply Eco Promo Voucher
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="e.g. CLEANCITY50, EARTHDAY100"
                          value={promoInput}
                          onChange={(e) => setPromoInput(e.target.value)}
                          className="flex-1 px-3 py-2 text-xs font-mono font-black uppercase bg-slate-50 dark:bg-zinc-800 border-2 border-slate-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:border-emerald-600 dark:focus:border-emerald-400 text-slate-900 dark:text-white placeholder:normal-case placeholder:font-normal"
                        />
                        <button
                          type="button"
                          onClick={handleApplyPromo}
                          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-zinc-700 dark:hover:bg-zinc-600 text-white text-xs font-black rounded-xl transition-colors shrink-0 cursor-pointer"
                        >
                          Apply
                        </button>
                      </div>
                      {promoError && (
                        <p className="text-[10px] font-bold text-rose-600 dark:text-rose-400">
                          {promoError}
                        </p>
                      )}
                    </div>

                    {/* Doorstep Recyclable Exchange Toggle */}
                    <label className="flex items-start gap-2.5 p-3 rounded-2xl bg-amber-50/70 dark:bg-zinc-800/60 border border-amber-300/80 dark:border-amber-500/30 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={payOnCollectionRecycle}
                        onChange={(e) => setPayOnCollectionRecycle(e.target.checked)}
                        className="mt-0.5 rounded text-emerald-600 focus:ring-emerald-500"
                      />
                      <div className="text-xs leading-tight">
                        <span className="font-black text-amber-950 dark:text-amber-300 block">
                          ♻️ Doorstep Recyclables Deposit (+50 GP Rebate)
                        </span>
                        <span className="text-[11px] text-slate-600 dark:text-slate-400">
                          Pledge to hand over 1 kg clean recyclable packaging at delivery.
                        </span>
                      </div>
                    </label>

                    {/* Prominent Sticky Flipkart PLACE ORDER Button */}
                    <button
                      onClick={() => setIsCheckoutOpen(true)}
                      className="w-full py-4 bg-amber-500 hover:bg-amber-400 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-slate-950 dark:text-white font-black text-sm rounded-2xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 border-2 border-amber-600 dark:border-emerald-700 hover:scale-[1.01] cursor-pointer"
                    >
                      <span>PROCEED TO CHECKOUT</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    {/* Safe & Secure Trust Shield */}
                    <div className="flex items-center justify-center gap-2 text-[11px] font-bold text-slate-500 dark:text-slate-400 pt-1 text-center">
                      <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                      <span>100% GreenPoints Wallet Pay • 30-Day Eco Returns</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: MY ORDERS & TRACKING */}
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-slate-950 dark:text-white">
                  My Eco-Orders & Deliveries ({orders.length})
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Track live electric fleet deliveries, download eco invoices, and manage 30-day returns.
                </p>
              </div>
            </div>

            {orders.length === 0 ? (
              <div className="bg-white dark:bg-zinc-900 rounded-3xl p-12 text-center border-2 border-slate-200 dark:border-zinc-800 shadow-sm space-y-3">
                <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-zinc-800 flex items-center justify-center mx-auto text-2xl">
                  📦
                </div>
                <h4 className="text-base font-black text-slate-900 dark:text-white">
                  No Orders Placed Yet
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Complete your first purchase in our eco-marketplace using earned GreenPoints!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => {
                  const stage = order.trackingStage || (order.status === 'Delivered' ? 5 : order.status === 'Shipped' ? 3 : 1);
                  const isReturned = order.status === 'Returned';

                  return (
                    <div
                      key={order.id}
                      className="bg-white dark:bg-zinc-900 rounded-3xl border-2 border-slate-200 dark:border-zinc-800 shadow-xs hover:shadow-md transition-shadow p-5 sm:p-6 space-y-5"
                    >
                      {/* Order Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-zinc-800 pb-4">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-black text-sm sm:text-base text-slate-950 dark:text-white">
                              {order.orderId || order.id}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                                isReturned
                                  ? 'bg-purple-100 text-purple-900 dark:bg-purple-950 dark:text-purple-300'
                                  : order.status === 'Delivered'
                                  ? 'bg-emerald-100 text-emerald-950 dark:bg-emerald-950 dark:text-emerald-300'
                                  : 'bg-sky-100 text-sky-950 dark:bg-sky-950 dark:text-sky-300'
                              }`}
                            >
                              {order.status}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            Placed: {order.createdAt} • Payment: <strong>{order.paymentMethod || 'GreenPoints Wallet'}</strong>
                          </div>
                        </div>

                        {/* Top Action buttons */}
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setActiveInvoiceOrder(order)}
                            className="px-3 py-1.5 bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            <span>Invoice</span>
                          </button>

                          <button
                            onClick={() => setActiveTrackingOrder(order)}
                            className="px-4 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer"
                          >
                            <Truck className="w-3.5 h-3.5" />
                            <span>Track Package</span>
                          </button>
                        </div>
                      </div>

                      {/* Items Row */}
                      <div className="grid sm:grid-cols-12 gap-4 items-center">
                        <div className="sm:col-span-8 space-y-3">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="flex items-center gap-3">
                              <img
                                src={item.product.image}
                                alt={item.product.name}
                                className="w-14 h-14 object-cover rounded-xl border border-slate-200 dark:border-zinc-700"
                              />
                              <div className="min-w-0 flex-1">
                                <h5 className="text-xs font-black text-slate-950 dark:text-white truncate">
                                  {item.product.name}
                                </h5>
                                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                  Qty: <strong>{item.quantity}</strong> • Price: <strong className="font-mono text-emerald-700 dark:text-emerald-400">{item.product.priceGP} GP</strong>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="sm:col-span-4 bg-slate-50 dark:bg-zinc-800/60 p-4 rounded-2xl space-y-2 border border-slate-200 dark:border-zinc-700">
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-600 dark:text-slate-400 font-bold">Total GreenPoints:</span>
                            <span className="font-mono font-black text-emerald-700 dark:text-emerald-400 text-sm">
                              {order.totalGP} GP
                            </span>
                          </div>
                          {order.savedGP && (
                            <div className="flex justify-between items-center text-[11px] text-slate-500 dark:text-slate-400">
                              <span>Total Saved:</span>
                              <span className="font-mono font-bold text-emerald-600">{order.savedGP} GP</span>
                            </div>
                          )}
                          <div className="flex justify-between items-center text-[11px] text-slate-500 dark:text-slate-400">
                            <span>CO2 Avoided:</span>
                            <span className="font-bold text-slate-700 dark:text-slate-300">
                              {order.carbonOffsetKg || 2.4} kg CO2
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Visual 5-Stage Stepper Preview */}
                      <div className="pt-2">
                        <div className="flex items-center justify-between text-xs font-black mb-2">
                          <span className="text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                            <Truck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                            Live Delivery Progress
                          </span>
                          <span className="text-emerald-700 dark:text-emerald-400 font-mono text-[11px]">
                            {stage === 5 ? 'Delivered' : stage >= 3 ? 'Dispatched via EV Fleet' : 'Processing in Compostable Hub'}
                          </span>
                        </div>

                        {/* 5 Step Progress Bar */}
                        <div className="grid grid-cols-5 gap-1.5 text-center text-[10px]">
                          {[
                            { num: 1, label: 'Confirmed' },
                            { num: 2, label: 'Kraft Packed' },
                            { num: 3, label: 'EV Transit' },
                            { num: 4, label: 'Out for Delivery' },
                            { num: 5, label: 'Delivered' },
                          ].map((s) => {
                            const isPast = stage >= s.num;
                            const isCurrent = stage === s.num;
                            return (
                              <div
                                key={s.num}
                                className={`p-2 rounded-xl border transition-all ${
                                  isCurrent
                                    ? 'bg-emerald-600 text-white font-black border-emerald-700 shadow-xs'
                                    : isPast
                                    ? 'bg-emerald-100 text-emerald-950 dark:bg-emerald-950 dark:text-emerald-300 font-bold border-emerald-300 dark:border-emerald-800'
                                    : 'bg-slate-100 text-slate-400 dark:bg-zinc-800 dark:text-zinc-500 font-bold border-slate-200 dark:border-zinc-700'
                                }`}
                              >
                                {s.label} {isPast && '✓'}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Interactive Controls & 30-day return */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-zinc-800">
                        {/* Simulation trigger */}
                        <button
                          onClick={() => advanceOrderTracking(order.orderId || order.id)}
                          className="px-3.5 py-1.5 bg-sky-50 dark:bg-zinc-800 hover:bg-sky-100 text-sky-950 dark:text-sky-300 rounded-xl text-xs font-bold border border-sky-300 dark:border-sky-500/40 flex items-center gap-1.5 cursor-pointer"
                          title="Simulate courier moving to next delivery milestone"
                        >
                          <Zap className="w-3.5 h-3.5 text-sky-600" />
                          <span>Simulate Next Delivery Milestone ⏭️</span>
                        </button>

                        {/* 30-Day Return Action */}
                        {!isReturned ? (
                          <button
                            onClick={() => {
                              if (confirm(`Initiate 30-Day Zero-Carbon Return for ${order.orderId || order.id}? You will receive an immediate ${order.totalGP} GP refund into your wallet and free EV reverse courier.`)) {
                                initiateOrderReturn(order.orderId || order.id);
                              }
                            }}
                            className="px-4 py-1.5 bg-white dark:bg-zinc-900 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-300 dark:border-rose-800 rounded-xl text-xs font-black flex items-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5 text-rose-600" />
                            <span>Initiate 30-Day Return (+{order.totalGP} GP Refund)</span>
                          </button>
                        ) : (
                          <span className="text-xs font-black text-purple-700 dark:text-purple-400 bg-purple-50 dark:bg-purple-950/60 px-3 py-1.5 rounded-xl border border-purple-300 dark:border-purple-800 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Return Completed • {order.totalGP} GP Refunded</span>
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* FLIPKART MULTI-STEP CHECKOUT MODAL (STRICTLY GREENPOINTS POWERED!) */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none animate-in fade-in duration-150">
          <div
            onClick={() => setIsCheckoutOpen(false)}
            className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"
          />

          <div className="relative w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-8 shadow-2xl border-2 border-slate-300 dark:border-zinc-700 z-10 max-h-[92vh] overflow-y-auto space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-zinc-800 pb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-700 flex items-center justify-center text-white font-black">
                  🛍️
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-950 dark:text-white">
                    Flipkart-Style GreenPoints Checkout
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Zero Currency Needed • Direct GreenPoints Wallet Authorization
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsCheckoutOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 flex items-center justify-center text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* STEP 1: CITIZEN PROFILE */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-700 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-black uppercase text-emerald-800 dark:text-emerald-400">
                  <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">1</span>
                  <span>Verified Citizen Profile</span>
                </div>
                <span className="text-[10px] font-mono font-black bg-emerald-100 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-300 px-2 py-0.5 rounded">
                  AUTHENTICATED
                </span>
              </div>
              <div className="text-xs text-slate-800 dark:text-slate-200 font-bold">
                {user.name} ({user.phone}) • <span className="text-emerald-700 dark:text-emerald-400">{user.rankTitle || 'Level 4 Eco Guardian'}</span>
              </div>
            </div>

            {/* STEP 2: DELIVERY ADDRESS */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-700 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-black uppercase text-emerald-800 dark:text-emerald-400">
                  <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">2</span>
                  <span>Delivery Address</span>
                </div>
                <button
                  onClick={() => setIsAddressModalOpen(true)}
                  className="text-xs font-black text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  Change / Add
                </button>
              </div>

              <div className="text-xs space-y-1">
                <div className="font-black text-slate-900 dark:text-white">
                  {activeAddress.name} • {activeAddress.phone}
                </div>
                <div className="text-slate-600 dark:text-slate-300">
                  {activeAddress.address} - <strong className="text-slate-950 dark:text-white">{activeAddress.pincode}</strong>
                </div>
                <div className="text-[11px] text-emerald-700 dark:text-emerald-400 font-bold flex items-center gap-1 pt-1">
                  <Truck className="w-3.5 h-3.5" />
                  <span>Free Electric Fleet Zero-Emission Doorstep Courier</span>
                </div>
              </div>
            </div>

            {/* STEP 3: ORDER SUMMARY */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-zinc-800/60 border border-slate-200 dark:border-zinc-700 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-black uppercase text-emerald-800 dark:text-emerald-400">
                  <span className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px]">3</span>
                  <span>Order Summary ({totalCartCount} items)</span>
                </div>
                <span className="text-xs font-mono font-black text-emerald-700 dark:text-emerald-400">
                  {finalTotalGP.toLocaleString()} GP
                </span>
              </div>

              <div className="max-h-36 overflow-y-auto space-y-2 pr-1">
                {cart.map((item) => (
                  <div key={item.product.id} className="flex items-center justify-between text-xs py-1 border-b border-slate-100 dark:border-zinc-700/50">
                    <span className="truncate max-w-[320px] font-bold text-slate-800 dark:text-slate-200">
                      {item.product.name} × {item.quantity}
                    </span>
                    <span className="font-mono font-black text-slate-900 dark:text-white">
                      {item.product.priceGP * item.quantity} GP
                    </span>
                  </div>
                ))}
              </div>

              <div className="bg-emerald-50 dark:bg-zinc-900 p-2.5 rounded-xl text-[11px] font-bold text-emerald-950 dark:text-emerald-300 flex items-center gap-2 border border-emerald-200 dark:border-emerald-800">
                <RotateCcw className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Protected by 30-Day Zero Carbon Return & Refund Guarantee.</span>
              </div>
            </div>

            {/* STEP 4: EXCLUSIVE GREENPOINTS WALLET PAYMENT */}
            <div className="p-5 rounded-2xl bg-emerald-950 text-white border-2 border-emerald-500 shadow-md space-y-4">
              <div className="flex items-center justify-between border-b border-emerald-800/80 pb-3">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-emerald-300">
                  <span className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center text-[10px]">4</span>
                  <span>Payment Method: 100% GreenPoints Wallet</span>
                </div>
                <span className="text-[10px] font-black uppercase bg-emerald-500/30 text-emerald-200 px-2 py-0.5 rounded border border-emerald-400/40">
                  NO FIAT CURRENCY
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="bg-emerald-900/60 p-3 rounded-xl border border-emerald-700/50">
                  <span className="text-slate-300 block text-[11px]">Your Wallet Balance</span>
                  <span className="text-base sm:text-lg font-black font-mono text-amber-300 flex items-center gap-1 mt-0.5">
                    <Coins className="w-4 h-4 text-amber-400" />
                    {user.greenPoints.toLocaleString()} GP
                  </span>
                </div>

                <div className="bg-emerald-900/60 p-3 rounded-xl border border-emerald-700/50">
                  <span className="text-slate-300 block text-[11px]">Required for Order</span>
                  <span className="text-base sm:text-lg font-black font-mono text-white flex items-center gap-1 mt-0.5">
                    {finalTotalGP.toLocaleString()} GP
                  </span>
                </div>
              </div>

              {user.greenPoints >= finalTotalGP ? (
                <div className="bg-emerald-500/20 border border-emerald-400/40 p-2.5 rounded-xl text-xs text-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Sufficient balance! 1-Click instant wallet deduction ready.</span>
                </div>
              ) : (
                <div className="bg-rose-500/20 border border-rose-400/40 p-2.5 rounded-xl text-xs text-rose-200 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>
                    Insufficient GreenPoints! Need {(finalTotalGP - user.greenPoints).toLocaleString()} more GP. Apply an Eco Promo Voucher or recycle items to earn more.
                  </span>
                </div>
              )}

              <button
                disabled={user.greenPoints < finalTotalGP}
                onClick={handlePlaceOrder}
                className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-700 disabled:cursor-not-allowed text-slate-950 font-black text-sm rounded-2xl shadow-xl transition-all flex items-center justify-center gap-2 border-2 border-emerald-300 hover:scale-[1.01] cursor-pointer"
              >
                <Coins className="w-4 h-4 text-slate-950" />
                <span>PAY {finalTotalGP.toLocaleString()} GP & PLACE ORDER</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CHANGE / ADD ADDRESS MODAL */}
      {isAddressModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none animate-in fade-in duration-150">
          <div
            onClick={() => setIsAddressModalOpen(false)}
            className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"
          />

          <div className="relative w-full max-w-lg bg-white dark:bg-zinc-900 rounded-3xl p-6 shadow-2xl border-2 border-slate-300 dark:border-zinc-700 z-10 max-h-[90vh] overflow-y-auto space-y-5">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-zinc-800 pb-3">
              <h3 className="text-base font-black text-slate-950 dark:text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-600" />
                <span>Select Delivery Address</span>
              </h3>
              <button
                onClick={() => setIsAddressModalOpen(false)}
                className="p-1 rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Saved Addresses list */}
            <div className="space-y-3">
              {savedAddresses.map((addr, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    setSelectedAddressIndex(idx);
                    setIsAddressModalOpen(false);
                  }}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                    selectedAddressIndex === idx
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-600 dark:border-emerald-500 shadow-sm'
                      : 'bg-white dark:bg-zinc-800 border-slate-200 dark:border-zinc-700 hover:border-slate-400'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-black text-slate-900 dark:text-white">
                      {addr.name}
                    </span>
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-slate-200 dark:bg-zinc-700 text-slate-800 dark:text-slate-200">
                      {addr.addressType}
                    </span>
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {addr.address} - <strong>{addr.pincode}</strong>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                    Contact: {addr.phone}
                  </div>
                </div>
              ))}
            </div>

            {/* Add New Address Form */}
            <form onSubmit={handleAddNewAddress} className="pt-3 border-t border-slate-200 dark:border-zinc-800 space-y-3">
              <h4 className="text-xs font-black uppercase text-slate-600 dark:text-slate-400">
                + Add New Delivery Address
              </h4>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Full Name"
                  value={newAddressForm.name}
                  onChange={(e) => setNewAddressForm({ ...newAddressForm, name: e.target.value })}
                  className="px-3 py-2 text-xs bg-slate-50 dark:bg-zinc-800 border border-slate-300 dark:border-zinc-700 rounded-xl text-slate-900 dark:text-white"
                  required
                />
                <input
                  type="text"
                  placeholder="Phone (+91)"
                  value={newAddressForm.phone}
                  onChange={(e) => setNewAddressForm({ ...newAddressForm, phone: e.target.value })}
                  className="px-3 py-2 text-xs bg-slate-50 dark:bg-zinc-800 border border-slate-300 dark:border-zinc-700 rounded-xl text-slate-900 dark:text-white"
                  required
                />
              </div>

              <input
                type="text"
                placeholder="House / Flat / Street Name"
                value={newAddressForm.address}
                onChange={(e) => setNewAddressForm({ ...newAddressForm, address: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-slate-50 dark:bg-zinc-800 border border-slate-300 dark:border-zinc-700 rounded-xl text-slate-900 dark:text-white"
                required
              />

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="PIN Code (e.g. 560038)"
                  value={newAddressForm.pincode}
                  onChange={(e) => setNewAddressForm({ ...newAddressForm, pincode: e.target.value })}
                  className="px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-zinc-800 border border-slate-300 dark:border-zinc-700 rounded-xl text-slate-900 dark:text-white"
                  required
                />
                <select
                  value={newAddressForm.addressType}
                  onChange={(e) => setNewAddressForm({ ...newAddressForm, addressType: e.target.value as any })}
                  className="px-3 py-2 text-xs bg-slate-50 dark:bg-zinc-800 border border-slate-300 dark:border-zinc-700 rounded-xl text-slate-900 dark:text-white"
                >
                  <option value="HOME">HOME</option>
                  <option value="WORK">WORK</option>
                  <option value="ECO-HUB">ECO-HUB</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-black rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Save & Deliver Here
              </button>
            </form>
          </div>
        </div>
      )}

      {/* LIVE PACKAGE TRACKING MODAL */}
      {activeTrackingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none animate-in fade-in duration-150">
          <div
            onClick={() => setActiveTrackingOrder(null)}
            className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"
          />

          <div className="relative w-full max-w-xl bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-8 shadow-2xl border-2 border-slate-300 dark:border-zinc-700 z-10 max-h-[90vh] overflow-y-auto space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-zinc-800 pb-4">
              <div>
                <div className="text-[10px] font-black uppercase text-emerald-700 dark:text-emerald-400">
                  Live Dispatch Telemetry
                </div>
                <h3 className="text-base sm:text-lg font-black text-slate-950 dark:text-white">
                  Package Tracking: {activeTrackingOrder.orderId || activeTrackingOrder.id}
                </h3>
              </div>
              <button
                onClick={() => setActiveTrackingOrder(null)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 flex items-center justify-center text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Courier & Vehicle Badge */}
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-zinc-800/80 border border-emerald-300 dark:border-emerald-500/30 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center text-lg shrink-0">
                  🛵
                </div>
                <div>
                  <div className="text-xs font-black text-slate-950 dark:text-white">
                    Electric Courier Delivery Partner
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">
                    Ather 450X EV • Zero Tailpipe Emissions • Driver: Ramesh K.
                  </div>
                </div>
              </div>
              <span className="text-[10px] font-mono font-black bg-emerald-600 text-white px-2.5 py-1 rounded-full">
                100% EV
              </span>
            </div>

            {/* Stepper details */}
            <div className="space-y-4 pl-3 border-l-2 border-emerald-500 ml-2">
              <div className="space-y-1 relative">
                <div className="absolute -left-[19px] top-0 w-3 h-3 rounded-full bg-emerald-600 ring-4 ring-emerald-100 dark:ring-zinc-800" />
                <h5 className="text-xs font-black text-slate-900 dark:text-white">
                  1. Order Verified & Confirmed
                </h5>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Paid via 100% GreenPoints Wallet. Order ID assigned.
                </p>
              </div>

              <div className="space-y-1 relative">
                <div
                  className={`absolute -left-[19px] top-0 w-3 h-3 rounded-full ${
                    (activeTrackingOrder.trackingStage || 1) >= 2
                      ? 'bg-emerald-600 ring-4 ring-emerald-100 dark:ring-zinc-800'
                      : 'bg-slate-300 dark:bg-zinc-700'
                  }`}
                />
                <h5 className="text-xs font-black text-slate-900 dark:text-white">
                  2. Packed in 100% Unbleached Kraft Mailer
                </h5>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Compostable water-activated paper tape, zero bubble wrap, zero plastic seal.
                </p>
              </div>

              <div className="space-y-1 relative">
                <div
                  className={`absolute -left-[19px] top-0 w-3 h-3 rounded-full ${
                    (activeTrackingOrder.trackingStage || 1) >= 3
                      ? 'bg-emerald-600 ring-4 ring-emerald-100 dark:ring-zinc-800'
                      : 'bg-slate-300 dark:bg-zinc-700'
                  }`}
                />
                <h5 className="text-xs font-black text-slate-900 dark:text-white">
                  3. Dispatched via Electric Vehicle Fleet
                </h5>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Departed Bengaluru Regional Solar Fulfillment Station.
                </p>
              </div>

              <div className="space-y-1 relative">
                <div
                  className={`absolute -left-[19px] top-0 w-3 h-3 rounded-full ${
                    (activeTrackingOrder.trackingStage || 1) >= 4
                      ? 'bg-emerald-600 ring-4 ring-emerald-100 dark:ring-zinc-800'
                      : 'bg-slate-300 dark:bg-zinc-700'
                  }`}
                />
                <h5 className="text-xs font-black text-slate-900 dark:text-white">
                  4. Out for Doorstep Delivery
                </h5>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Estimated arrival: {activeTrackingOrder.estimatedDelivery || 'Tomorrow, 5 PM'}
                </p>
              </div>

              <div className="space-y-1 relative">
                <div
                  className={`absolute -left-[19px] top-0 w-3 h-3 rounded-full ${
                    (activeTrackingOrder.trackingStage || 1) >= 5
                      ? 'bg-emerald-600 ring-4 ring-emerald-100 dark:ring-zinc-800'
                      : 'bg-slate-300 dark:bg-zinc-700'
                  }`}
                />
                <h5 className="text-xs font-black text-slate-900 dark:text-white">
                  5. Delivered to Doorstep
                </h5>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {activeTrackingOrder.returnEligibleUntil || 'Eligible for 30-day zero-carbon returns.'}
                </p>
              </div>
            </div>

            {/* Advance stage button */}
            <div className="pt-3 border-t border-slate-200 dark:border-zinc-800 flex items-center justify-between">
              <button
                onClick={() => {
                  advanceOrderTracking(activeTrackingOrder.orderId || activeTrackingOrder.id);
                  const updated = orders.find(
                    (o) => o.id === activeTrackingOrder.id || o.orderId === activeTrackingOrder.orderId
                  );
                  if (updated) setActiveTrackingOrder(updated);
                }}
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-black rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" />
                <span>Simulate Next Stage ⏭️</span>
              </button>

              <button
                onClick={() => setActiveTrackingOrder(null)}
                className="px-4 py-2 bg-slate-100 dark:bg-zinc-800 text-slate-800 dark:text-slate-200 text-xs font-black rounded-xl hover:bg-slate-200 cursor-pointer"
              >
                Close Tracking
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PRINTABLE ECO INVOICE MODAL */}
      {activeInvoiceOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none animate-in fade-in duration-150">
          <div
            onClick={() => setActiveInvoiceOrder(null)}
            className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"
          />

          <div className="relative w-full max-w-lg bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-8 shadow-2xl border-2 border-slate-300 dark:border-zinc-700 z-10 max-h-[92vh] overflow-y-auto space-y-5 text-slate-900 dark:text-slate-100">
            {/* Invoice Top */}
            <div className="flex items-start justify-between border-b-2 border-slate-200 dark:border-zinc-800 pb-4">
              <div>
                <div className="text-[10px] font-black uppercase text-emerald-700 dark:text-emerald-400">
                  OFFICIAL TAX-EXEMPT ECO RECEIPT
                </div>
                <h3 className="text-lg font-black text-slate-950 dark:text-white">
                  GreenPoints Circular Invoice
                </h3>
                <div className="text-xs text-slate-500 font-mono">
                  {activeInvoiceOrder.invoiceNumber || 'INV-GP-2026-8491'}
                </div>
              </div>
              <button
                onClick={() => setActiveInvoiceOrder(null)}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 flex items-center justify-center text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Bill To & Details */}
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <div className="text-[10px] uppercase font-black text-slate-400">Billed To Citizen:</div>
                <div className="font-bold text-slate-900 dark:text-white">{user.name}</div>
                <div className="text-slate-600 dark:text-slate-300">{activeInvoiceOrder.shippingAddress}</div>
              </div>
              <div className="text-right">
                <div className="text-[10px] uppercase font-black text-slate-400">Order ID:</div>
                <div className="font-mono font-black text-emerald-700 dark:text-emerald-400">
                  {activeInvoiceOrder.orderId || activeInvoiceOrder.id}
                </div>
                <div className="text-slate-500">{activeInvoiceOrder.createdAt}</div>
              </div>
            </div>

            {/* Items Table */}
            <div className="border border-slate-200 dark:border-zinc-800 rounded-2xl overflow-hidden">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 dark:bg-zinc-800 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-zinc-800">
                  <tr>
                    <th className="p-3">Item</th>
                    <th className="p-3 text-center">Qty</th>
                    <th className="p-3 text-right">Total (GP)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-zinc-800 font-bold">
                  {activeInvoiceOrder.items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="p-3 text-slate-900 dark:text-white">{item.product.name}</td>
                      <td className="p-3 text-center font-mono">{item.quantity}</td>
                      <td className="p-3 text-right font-mono">{item.product.priceGP * item.quantity} GP</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals */}
            <div className="space-y-1.5 text-xs text-right">
              <div className="flex justify-between">
                <span className="text-slate-500">Subtotal:</span>
                <span className="font-mono font-bold">{activeInvoiceOrder.totalGP} GP</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Delivery Fee (EV Fleet):</span>
                <span className="font-mono font-bold text-emerald-600">FREE</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Compostable Packaging Fee:</span>
                <span className="font-mono font-bold text-emerald-600">FREE</span>
              </div>
              <div className="flex justify-between text-sm font-black pt-2 border-t border-slate-200 dark:border-zinc-800">
                <span>Total Paid (GreenPoints):</span>
                <span className="font-mono text-emerald-700 dark:text-emerald-400">
                  {activeInvoiceOrder.totalGP} GP
                </span>
              </div>
              <div className="text-[10px] text-slate-500">
                Payment Authorized: 100% GreenPoints Wallet (Zero Fiat Currency)
              </div>
            </div>

            {/* Footer */}
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-zinc-800/80 border border-emerald-300 dark:border-emerald-500/30 text-[11px] font-bold text-emerald-950 dark:text-emerald-300 flex items-center gap-2">
              <RotateCcw className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>30-Day Zero-Carbon Return Policy applies. Direct refund to GreenPoints wallet.</span>
            </div>

            <button
              onClick={() => window.print()}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-zinc-700 dark:hover:bg-zinc-600 text-white text-xs font-black rounded-xl transition-colors cursor-pointer"
            >
              Print / Save as PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
