/**
 * GreenPoints Smart Waste Disposal & Reward Verification API Client
 * Connects frontend to the authoritative server-enforced verification engine
 */

export interface CooldownStatus {
  isEligible: boolean;
  remainingSeconds: number;
  nextRewardAt: string | null;
  lastRewardAt: string | null;
  cooldownMinutes: number;
  message: string;
}

export interface DisposalSession {
  id: string;
  userId: string;
  userName: string;
  binId: string;
  binCode: string;
  binName: string;
  qrToken: string;
  verificationMethod: 'QR_SCAN' | 'PROXIMITY';
  userCoords?: [number, number] | null;
  createdAt: number;
  expiresAt: number;
  status: 'PENDING_DEPOSIT' | 'VERIFIED' | 'EXPIRED' | 'COOLDOWN_BLOCKED';
  matchedEventId?: string | null;
}

export interface SensorEvent {
  id: string;
  binId: string;
  binCode: string;
  eventType: 'WASTE_DETECTED';
  timestamp: number;
  isoTime: string;
  weightKg: number;
  category: string;
  processed: boolean;
  rawData?: any;
}

export interface RewardTransaction {
  id: string;
  userId: string;
  userName: string;
  binId: string;
  binCode: string;
  binName: string;
  sensorEventId: string;
  points: number;
  category: string;
  verificationMethod: string;
  status: 'VERIFIED' | 'FAILED';
  createdAt: string;
  nextEligibleAt: string;
}

export interface RewardConfig {
  defaultPoints: number;
  cooldownMinutes: number;
  categories: Record<string, number>;
}

export interface AdminDisposalStats {
  totalBins: number;
  onlineBins: number;
  offlineBins: number;
  wasteEvents: number;
  verifiedDisposals: number;
  failedEvents: number;
  pointsDistributed: number;
  rewardConfig: RewardConfig;
  recentSensorEvents: SensorEvent[];
  recentTransactions: RewardTransaction[];
  bins: Array<{
    id: string;
    code: string;
    name: string;
    qrCode: string;
    status: string;
    locationName: string;
    fillLevel: number;
    lastSensorEvent: string;
    disposalsToday: number;
    pointsDistributedToday: number;
    authorized: boolean;
  }>;
}

const API_BASE = '/api';

export const disposalApi = {
  /**
   * Check 2-hour cooldown status on backend
   */
  async getCooldown(userId = 'u-demo-1'): Promise<CooldownStatus> {
    try {
      const res = await fetch(`${API_BASE}/disposal/cooldown/${userId}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch {
      return {
        isEligible: true,
        remainingSeconds: 0,
        nextRewardAt: null,
        lastRewardAt: null,
        cooldownMinutes: 120,
        message: 'Eligible for reward disposal',
      };
    }
  },

  /**
   * Method A or Method B: Start a short-lived 120s disposal session
   */
  async startSession(
    binCode: string,
    method: 'QR_SCAN' | 'PROXIMITY' = 'QR_SCAN',
    userCoords?: [number, number]
  ): Promise<{ success: boolean; session?: DisposalSession; bin?: any; error?: string; message?: string; remainingSeconds?: number; nextRewardAt?: string }> {
    const res = await fetch(`${API_BASE}/disposal/session/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ binCode, method, userCoords }),
    });
    const data = await res.json();
    if (!res.ok) {
      return {
        success: false,
        error: data.error || 'SESSION_START_FAILED',
        message: data.message || 'Failed to start disposal session',
        remainingSeconds: data.remainingSeconds,
        nextRewardAt: data.nextRewardAt,
      };
    }
    return data;
  },

  /**
   * IoT Smart Bin: Emit a physical or simulated waste detection sensor event
   */
  async emitSensorEvent(
    binCode: string,
    category = 'Plastic',
    weightKg = 0.08,
    eventId?: string
  ): Promise<{ success: boolean; event?: SensorEvent; error?: string }> {
    const res = await fetch(`${API_BASE}/disposal/sensor-event`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        binCode,
        eventType: 'WASTE_DETECTED',
        category,
        weightKg,
        eventId,
      }),
    });
    return await res.json();
  },

  /**
   * Final verification & point credit
   */
  async verifyDisposal(
    sessionId: string,
    sensorEventId?: string,
    category?: string
  ): Promise<{
    success: boolean;
    transaction?: RewardTransaction;
    pointsAwarded?: number;
    user?: any;
    nextEligibleAt?: string;
    remainingCooldownSeconds?: number;
    error?: string;
    message?: string;
  }> {
    const res = await fetch(`${API_BASE}/disposal/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, sensorEventId, category }),
    });
    const data = await res.json();
    if (!res.ok) {
      return {
        success: false,
        error: data.error || 'VERIFICATION_FAILED',
        message: data.message || 'Disposal verification failed',
      };
    }
    return data;
  },

  /**
   * Fetch user reward transactions
   */
  async getTransactions(): Promise<RewardTransaction[]> {
    try {
      const res = await fetch(`${API_BASE}/disposal/transactions`, { cache: 'no-store' });
      if (!res.ok) return [];
      const data = await res.json();
      return data.transactions || [];
    } catch {
      return [];
    }
  },

  /**
   * Fetch reward configuration
   */
  async getConfig(): Promise<RewardConfig> {
    try {
      const res = await fetch(`${API_BASE}/disposal/config`, { cache: 'no-store' });
      if (!res.ok) throw new Error();
      return await res.json();
    } catch {
      return {
        defaultPoints: 25,
        cooldownMinutes: 120,
        categories: {
          'General Waste': 10,
          'Plastic': 20,
          'Paper': 15,
          'E-Waste': 50,
          'Recyclable Material': 30,
        },
      };
    }
  },

  /**
   * Admin: Update reward configuration
   */
  async updateConfig(config: Partial<RewardConfig>): Promise<RewardConfig> {
    const res = await fetch(`${API_BASE}/admin/disposal/config`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    });
    const data = await res.json();
    return data.config;
  },

  /**
   * Admin: Fetch smart bin operator stats
   */
  async getAdminStats(): Promise<AdminDisposalStats | null> {
    try {
      const res = await fetch(`${API_BASE}/admin/disposal/stats`, { cache: 'no-store' });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  },
};
