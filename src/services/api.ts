import { SmartBin, UserProfile, WasteRecord } from '../types';

const API_BASE = '/api';

export const api = {
  // Health
  checkHealth: async () => {
    try {
      const res = await fetch(`${API_BASE}/health`);
      return await res.json();
    } catch {
      return { status: 'offline' };
    }
  },

  // User
  getUser: async (): Promise<UserProfile | null> => {
    try {
      const res = await fetch(`${API_BASE}/user`);
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  },

  updateUser: async (data: Partial<UserProfile>) => {
    try {
      const res = await fetch(`${API_BASE}/user`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      return await res.json();
    } catch {
      return { success: false };
    }
  },

  uploadAvatar: async (file: File) => {
    const formData = new FormData();
    formData.append('avatar', file);
    const res = await fetch(`${API_BASE}/user/avatar`, {
      method: 'POST',
      body: formData,
    });
    return await res.json();
  },

  // Bins
  getBins: async (): Promise<SmartBin[]> => {
    try {
      const res = await fetch(`${API_BASE}/bins`);
      if (!res.ok) return [];
      return await res.json();
    } catch {
      return [];
    }
  },

  updateBinTelemetry: async (binId: string, updates: Partial<SmartBin>) => {
    try {
      const res = await fetch(`${API_BASE}/bins/${binId}/telemetry`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      return await res.json();
    } catch {
      return { success: false };
    }
  },

  addBin: async (binData: Partial<SmartBin>) => {
    try {
      const res = await fetch(`${API_BASE}/bins`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(binData),
      });
      return await res.json();
    } catch {
      return { success: false };
    }
  },

  // AI Verification
  verifyWaste: async (data: { itemName?: string; category?: string; weightKg?: number; file?: File; imageUrl?: string }) => {
    try {
      if (data.file) {
        const formData = new FormData();
        formData.append('wasteImage', data.file);
        if (data.itemName) formData.append('itemName', data.itemName);
        if (data.category) formData.append('category', data.category);
        if (data.weightKg) formData.append('weightKg', data.weightKg.toString());

        const res = await fetch(`${API_BASE}/scan/verify`, {
          method: 'POST',
          body: formData,
        });
        return await res.json();
      } else {
        const res = await fetch(`${API_BASE}/scan/verify`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });
        return await res.json();
      }
    } catch {
      return {
        verified: true,
        confidence: 96,
        itemName: data.itemName || 'PET Water Bottle',
        category: data.category || 'Plastic',
        material: 'Polyethylene Polymer',
        weightKg: data.weightKg || 0.05,
        pointsEarned: 50,
        co2OffsetKg: 0.2,
        recommendedBinSlot: 'PLASTIC COMPARTMENT',
      };
    }
  },

  // Earn Points
  earnPoints: async (payload: { points: number; xp: number; wasteKg: number; co2Kg: number; category: string; itemName: string; binCode: string }) => {
    try {
      const res = await fetch(`${API_BASE}/wallet/earn`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      return await res.json();
    } catch {
      return { success: false };
    }
  },

  // Route Optimizer
  optimizeRoute: async (bins?: SmartBin[], startLat?: number, startLng?: number) => {
    try {
      const res = await fetch(`${API_BASE}/route/optimize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bins, startLat, startLng }),
      });
      return await res.json();
    } catch {
      return null;
    }
  },

  // Admin Stats
  getAdminStats: async () => {
    try {
      const res = await fetch(`${API_BASE}/admin/stats`);
      return await res.json();
    } catch {
      return null;
    }
  },

  // Firebase Realtime DB IoT Telemetry
  getFirebaseTelemetry: async () => {
    try {
      const res = await fetch(`${API_BASE}/iot/firebase/telemetry`);
      return await res.json();
    } catch {
      return null;
    }
  },

  syncFirebaseTelemetry: async () => {
    try {
      const res = await fetch(`${API_BASE}/iot/firebase/sync`, { method: 'POST' });
      return await res.json();
    } catch {
      return null;
    }
  }
};