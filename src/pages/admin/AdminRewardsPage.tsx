import React, { useState } from 'react';
import { Header } from '../../components/layout/Header';
import { useEcoStore } from '../../store/useEcoStore';
import { RewardItem } from '../../types';
import { Gift, Plus, ArrowLeft, Star, Edit, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';

export const AdminRewardsPage: React.FC = () => {
  const { rewards } = useEcoStore();
  const [localRewards, setLocalRewards] = useState<RewardItem[]>(rewards);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [gpPrice, setGpPrice] = useState(500);
  const [stock, setStock] = useState(50);
  const [category, setCategory] = useState<RewardItem['category']>('Eco Products');

  const handleAddReward = (e: React.FormEvent) => {
    e.preventDefault();
    const newRew: RewardItem = {
      id: `rew-${Date.now()}`,
      name,
      category,
      description: 'Handcrafted sustainable accessory with verified recycled materials.\n\n🔄 30-DAY ECO RETURN GUARANTEE: 100% GreenPoints refund if unused within 30 days. Shipped in biodegradable plastic-free packaging via electric courier.',
      gpPrice: Number(gpPrice),
      stock: Number(stock),
      rating: 5.0,
      reviewsCount: 1,
      image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=1200&q=85',
      sponsor: 'GreenMerchant',
      tag: 'New',
      returnPolicy: '30-Day Zero-Carbon Return: 100% GP refund within 24 hours of reverse pickup.',
      returnWindowDays: 30,
    };
    setLocalRewards([newRew, ...localRewards]);
    setIsAddModalOpen(false);
    setName('');
  };

  return (
    <div className="min-h-screen bg-[#F7FAF4] pb-16 selection:bg-emerald-200">
      <Header
        title="Admin • Rewards Catalog Manager"
        subtitle="Manage reward item stock levels, redemption point pricing, and partner sponsors"
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-muted hover:text-forest transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Admin Overview</span>
          </Link>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-4 py-2.5 bg-forest hover:bg-forest-light text-white rounded-2xl text-xs font-bold shadow-eco flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Reward Item</span>
          </button>
        </div>

        {/* Table */}
        <div className="bg-white rounded-4xl p-6 sm:p-8 border border-sage/80 shadow-eco">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 uppercase text-muted font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3">Reward Name</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">GP Price</th>
                  <th className="p-3">Stock Available</th>
                  <th className="p-3">Sponsor Partner</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {localRewards.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/80">
                    <td className="p-3 font-bold text-charcoal flex items-center gap-2">
                      <img src={r.image} alt={r.name} className="w-8 h-8 rounded-lg object-cover" />
                      <span>{r.name}</span>
                    </td>
                    <td className="p-3 text-muted">{r.category}</td>
                    <td className="p-3 font-mono font-black text-forest">{r.gpPrice} GP</td>
                    <td className="p-3 font-mono">{r.stock} Units</td>
                    <td className="p-3 text-charcoal">{r.sponsor}</td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() =>
                          setLocalRewards(localRewards.filter((item) => item.id !== r.id))
                        }
                        className="text-xs font-bold text-rose-600 hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Add Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none">
          <div
            onClick={() => setIsAddModalOpen(false)}
            className="absolute inset-0 bg-charcoal/70 backdrop-blur-sm"
          ></div>
          <div className="relative w-full max-w-md bg-white rounded-4xl p-6 sm:p-8 shadow-2xl border border-sage z-10">
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-xl font-black text-charcoal mb-4">Add Reward Item</h3>
            <form onSubmit={handleAddReward} className="space-y-3">
              <div>
                <label className="text-[10px] font-bold uppercase text-muted block mb-1">Item Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-charcoal"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold uppercase text-muted block mb-1">Price (GP)</label>
                  <input
                    type="number"
                    required
                    value={gpPrice}
                    onChange={(e) => setGpPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-charcoal"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-muted block mb-1">Stock</label>
                  <input
                    type="number"
                    required
                    value={stock}
                    onChange={(e) => setStock(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-charcoal"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3 bg-forest text-white font-bold text-xs rounded-xl shadow-eco mt-3"
              >
                Add to Reward Store
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
