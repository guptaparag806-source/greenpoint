import React, { useState } from 'react';
import { Header } from '../../components/layout/Header';
import { useEcoStore } from '../../store/useEcoStore';
import { UserRole } from '../../types';
import { Users, Search, Shield, ArrowLeft, CheckCircle2, UserCheck, Ban } from 'lucide-react';
import { Link } from 'react-router-dom';

export const AdminUsersPage: React.FC = () => {
  const { user } = useEcoStore();
  const [search, setSearch] = useState('');

  const [mockUsers, setMockUsers] = useState([
    { id: 'u-1', name: 'Aarav Sharma (You)', email: 'aarav.sharma@greenpoints.eco', role: 'User' as UserRole, points: user.greenPoints, recycledKg: user.totalWasteRecycledKg, status: 'Active' },
    { id: 'u-2', name: 'Pooja Hegde', email: 'pooja.hegde@swachhbharat.org', role: 'Super Admin' as UserRole, points: 24800, recycledKg: 124.5, status: 'Active' },
    { id: 'u-3', name: 'Ananya Iyer', email: 'ananya.iyer@cleanganga.ngo', role: 'NGO' as UserRole, points: 5900, recycledKg: 48.0, status: 'Active' },
    { id: 'u-4', name: 'Rajesh Kumar', email: 'rajesh.k@bbmp.gov.in', role: 'Collector' as UserRole, points: 4800, recycledKg: 890.0, status: 'Active' },
    { id: 'u-5', name: 'Vikramaditya Rao', email: 'vikram.rao@iisc.ac.in', role: 'User' as UserRole, points: 4200, recycledKg: 35.2, status: 'Active' },
    { id: 'u-6', name: 'Sneha Reddy', email: 'sneha.reddy@greenmail.in', role: 'User' as UserRole, points: 3100, recycledKg: 28.4, status: 'Active' },
  ]);

  const handleRoleChange = (userId: string, newRole: UserRole) => {
    setMockUsers(mockUsers.map((u) => (u.id === userId ? { ...u, role: newRole } : u)));
  };

  const handleToggleBlock = (userId: string) => {
    setMockUsers(
      mockUsers.map((u) =>
        u.id === userId ? { ...u, status: u.status === 'Active' ? 'Blocked' : 'Active' } : u
      )
    );
  };

  const filtered = mockUsers.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#F7FAF4] pb-16 selection:bg-emerald-200">
      <Header
        title="Admin • User & Role Management"
        subtitle="Manage access roles, inspect recycling ledgers, and assign municipal permissions"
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

          <div className="relative w-72">
            <Search className="w-4 h-4 text-muted absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search user by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-sage rounded-2xl text-xs font-semibold text-charcoal focus:outline-none focus:border-forest shadow-sm"
            />
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-4xl p-6 sm:p-8 border border-sage/80 shadow-eco">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 uppercase text-muted font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3">User</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Current Role</th>
                  <th className="p-3">Green Points</th>
                  <th className="p-3">Recycled Waste</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filtered.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/80">
                    <td className="p-3 font-bold text-charcoal">{u.name}</td>
                    <td className="p-3 text-muted">{u.email}</td>
                    <td className="p-3">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                        className="bg-slate-100 border border-slate-200 rounded-lg px-2 py-1 text-[11px] font-bold text-charcoal focus:outline-none"
                      >
                        <option value="User">User</option>
                        <option value="Collector">Collector</option>
                        <option value="NGO">NGO</option>
                        <option value="Admin">Admin</option>
                        <option value="Super Admin">Super Admin</option>
                      </select>
                    </td>
                    <td className="p-3 font-mono font-bold text-forest">{u.points.toLocaleString()} GP</td>
                    <td className="p-3 font-mono">{u.recycledKg} KG</td>
                    <td className="p-3">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          u.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button
                        onClick={() => handleToggleBlock(u.id)}
                        className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                          u.status === 'Active'
                            ? 'text-rose-600 hover:bg-rose-50'
                            : 'text-emerald-700 hover:bg-emerald-50'
                        }`}
                      >
                        {u.status === 'Active' ? 'Block User' : 'Unblock'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};
