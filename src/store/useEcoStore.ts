import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  UserProfile,
  SmartBin,
  RewardItem,
  MarketplaceProduct,
  CartItem,
  Order,
  CommunityPost,
  Challenge,
  NGO,
  WasteReport,
  NotificationItem,
  WasteRecord,
  Achievement,
  WasteCategory,
  UserRole,
  SmartBinAlert,
  CollectionHistoryLog,
  OrderContact,
} from '../types';
import { initialSmartBins } from '../data/mockBins';
import { initialRewards } from '../data/mockRewards';
import { initialProducts } from '../data/mockMarketplace';
import { initialNGOs } from '../data/mockNGOs';
import { initialAchievements } from '../data/mockAchievements';
import { initialPosts, initialChallenges } from '../data/mockCommunity';
import { soundEffects } from '../utils/audio';
import { firebaseRtdbService, FirebaseDustbinTelemetry } from '../services/firebaseRtdb';

interface EcoStoreState {
  user: UserProfile;
  isAuthenticated: boolean;
  smartBins: SmartBin[];
  rewards: RewardItem[];
  products: MarketplaceProduct[];
  cart: CartItem[];
  savedForLater: CartItem[];
  orders: Order[];
  posts: CommunityPost[];
  challenges: Challenge[];
  ngos: NGO[];
  achievements: Achievement[];
  reports: WasteReport[];
  notifications: NotificationItem[];
  wasteRecords: WasteRecord[];
  isIoTSimulatorOpen: boolean;
  isHardwareBridgeOpen: boolean;
  esp32CamPhoto: string | null;
  isSoundEnabled: boolean;
  isHighContrast: boolean;
  theme: 'light' | 'dark';
  alerts: SmartBinAlert[];
  collectionLogs: CollectionHistoryLog[];
  activeDemoBinId: string;

  // Firebase Realtime DB IoT Telemetry
  firebaseTelemetry: FirebaseDustbinTelemetry;
  isFirebaseConnected: boolean;
  firebaseLastUpdated: string;
  updateFromFirebase: (telemetry: FirebaseDustbinTelemetry) => void;

  // Actions
  login: (email?: string, name?: string, role?: UserRole, phone?: string, city?: string, avatar?: string) => void;
  registerUser: (userData: { email: string; name: string; phone?: string; city?: string; avatar?: string; role?: UserRole }) => void;
  logout: () => void;
  updateUserProfile: (data: Partial<UserProfile>) => void;
  toggleSound: () => void;
  toggleHighContrast: () => void;
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  setIoTSimulatorOpen: (open: boolean) => void;
  setHardwareBridgeOpen: (open: boolean) => void;
  setEsp32CamPhoto: (photo: string | null) => void;
  setActiveDemoBin: (binId: string) => void;
  setUserRole: (role: UserRole) => void;
  markBinCollected: (binIdOrCode: string, collectorName?: string, truckId?: string) => void;
  resolveAlert: (alertId: string) => void;
  dismissAlert: (alertId: string) => void;

  // Recycling & Gamification
  earnPoints: (
    points: number,
    xp: number,
    wasteKg: number,
    co2Kg: number,
    category: WasteCategory,
    itemName: string,
    binCode: string
  ) => void;

  // Rewards & Shop
  redeemReward: (rewardId: string) => boolean;
  addToCart: (product: MarketplaceProduct, qty?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQty: (productId: string, qty: number) => void;
  clearCart: () => void;
  checkoutCart: (address: string, payWithGP: boolean) => boolean;
  saveForLater: (productId: string) => void;
  moveToCart: (productId: string) => void;
  removeSavedForLater: (productId: string) => void;
  checkoutWithGreenPoints: (options: {
    address: string;
    contact?: OrderContact;
    promoCode?: string;
    payOnCollectionExchange?: boolean;
  }) => { success: boolean; order?: Order; error?: string };
  advanceOrderTracking: (orderId: string) => void;
  initiateOrderReturn: (orderId: string) => { success: boolean; refundedGP: number };

  // Charity
  donateToNGO: (ngoId: string, amountGP: number) => boolean;

  // Community
  likePost: (postId: string) => void;
  addComment: (postId: string, content: string) => void;
  createPost: (post: Omit<CommunityPost, 'id' | 'likes' | 'isLiked' | 'comments' | 'createdAt' | 'author'>) => void;
  joinChallenge: (challengeId: string) => void;

  // Waste Reporting
  submitWasteReport: (report: Omit<WasteReport, 'id' | 'userId' | 'userName' | 'status' | 'createdAt'>) => void;
  verifyWasteReport: (reportId: string, approve: boolean, adminResponse?: string, actionTaken?: string) => void;
  respondToWasteReport: (reportId: string, approve: boolean, adminResponse: string, actionTaken?: string) => void;

  // IoT Simulation & Admin
  updateBinTelemetry: (binId: string, updates: Partial<SmartBin>) => void;
  addSmartBin: (bin: SmartBin) => void;
  deleteSmartBin: (binId: string) => void;
  anchorSmartBinsAroundLocation: (lat: number, lng: number, cityName?: string, neighborhood?: string) => void;

  // Notifications
  addNotification: (notif: Omit<NotificationItem, 'id' | 'timestamp' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Reset
  resetDemoData: () => void;
}

export const DEFAULT_AVATAR = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120' fill='%23126B3A'%3E%3Ccircle cx='60' cy='60' r='60' fill='%23E8F5E9'/%3E%3Ccircle cx='60' cy='45' r='24' fill='%23126B3A'/%3E%3Cpath d='M20 105c0-22.09 17.91-40 40-40s40 17.91 40 40z' fill='%23126B3A'/%3E%3C/svg%3E";

const initialUser: UserProfile = {
  id: 'u-demo-1',
  name: 'Aarav Sharma',
  email: 'aarav.sharma@greenpoints.eco',
  phone: '+91 98765 43210',
  city: 'Indiranagar Ward 112, Bengaluru',
  avatar: DEFAULT_AVATAR,
  greenPoints: 2450,
  xp: 700,
  level: 4,
  rankTitle: 'Eco Warrior',
  streakDays: 5,
  totalWasteRecycledKg: 48.6,
  totalCo2SavedKg: 21.4,
  itemsRecycledCount: 120,
  role: 'User',
  joinedDate: 'January 2025',
  interests: ['Recycling', 'Clean Cities', 'Climate Action', 'Sustainable Shopping'],
};

const initialWasteRecords: WasteRecord[] = [
  {
    id: 'wr-1',
    userId: 'u-demo-1',
    binCode: 'GP-101',
    category: 'Plastic',
    itemName: 'Bisleri Mineral Water Bottle (500ml)',
    weightKg: 0.05,
    pointsEarned: 50,
    co2SavedKg: 0.2,
    timestamp: 'Today, 10:15 AM',
    verificationConfidence: 96,
  },
  {
    id: 'wr-2',
    userId: 'u-demo-1',
    binCode: 'GP-101',
    category: 'Metal',
    itemName: 'Thums Up Beverage Can',
    weightKg: 0.03,
    pointsEarned: 40,
    co2SavedKg: 0.18,
    timestamp: 'Yesterday, 4:30 PM',
    verificationConfidence: 98,
  },
  {
    id: 'wr-3',
    userId: 'u-demo-1',
    binCode: 'GP-104',
    category: 'Paper',
    itemName: 'Flipkart Delivery Box Packaging',
    weightKg: 0.25,
    pointsEarned: 60,
    co2SavedKg: 0.45,
    timestamp: '2 days ago',
    verificationConfidence: 94,
  }
];

const initialNotifications: NotificationItem[] = [
  {
    id: 'notif-1',
    type: 'success',
    title: 'Daily Streak Maintained! 🔥',
    message: 'You have recycled 5 days in a row. 2 days left to earn the Green Streak badge!',
    timestamp: '10 mins ago',
    read: false,
  },
  {
    id: 'notif-2',
    type: 'warning',
    title: 'High Fill Alert: Bin GP-103 (Koramangala)',
    message: 'Koramangala 5th Block Station is at 94% capacity. Priority collection dispatched.',
    timestamp: '25 mins ago',
    read: false,
    link: '/smart-bins/bin-103',
  },
  {
    id: 'notif-3',
    type: 'charity',
    title: 'Donation Impact Verified 💚',
    message: 'Your 250 GP donation helped Clean Ganga Trust clear 18 KG of river plastics.',
    timestamp: '2 hours ago',
    read: true,
  }
];

const initialAlerts: SmartBinAlert[] = [
  {
    id: 'alt-1',
    binId: 'bin-103',
    binCode: 'GP-103',
    locationName: 'Koramangala 5th Block Station',
    severity: 'CRITICAL',
    title: '🔴 Bin Full – Immediate Collection Required',
    message: 'Ultrasonic depth sensor reported 94% volumetric fill. Overflow risk imminent.',
    timestamp: '12 mins ago',
    resolved: false,
    sensorAffected: 'Ultrasonic Depth Matrix',
  },
  {
    id: 'alt-2',
    binId: 'bin-108',
    binCode: 'GP-108',
    locationName: 'Indiranagar 100ft Road Station',
    severity: 'WARNING',
    title: '🟠 Bin Nearly Full – Collection Recommended',
    message: 'Fill level reached 86%. Recommended routing into current shift dispatch plan.',
    timestamp: '28 mins ago',
    resolved: false,
    sensorAffected: 'Ultrasonic Depth Matrix',
  },
  {
    id: 'alt-3',
    binId: 'bin-106',
    binCode: 'GP-106',
    locationName: 'Whitefield Tech Park Gate 2',
    severity: 'INSPECTION',
    title: '⚠️ Unsafe Condition Detected – Inspection Required',
    message: 'Internal temperature reached 46.2°C. Elevated VOC/Gas accumulation flagged.',
    timestamp: '45 mins ago',
    resolved: false,
    sensorAffected: 'MQ-4 / DHT22 Thermal Probe',
  },
  {
    id: 'alt-4',
    binId: 'bin-115',
    binCode: 'GP-115',
    locationName: 'Hebbal Flyover Transit Hub',
    severity: 'OFFLINE',
    title: '🔧 Sensor / Device Offline',
    message: 'Telemetry heartbeat lost (>25 mins without LoRaWAN/Cellular packet).',
    timestamp: '1 hour ago',
    resolved: false,
    sensorAffected: 'Cellular NB-IoT Gateway',
  },
];

const initialCollectionLogs: CollectionHistoryLog[] = [
  {
    id: 'log-1',
    binCode: 'GP-101',
    locationName: 'MG Road Metro Station EcoHub',
    collectorName: 'Ramesh Kumar (BBMP Fleet 14)',
    truckId: 'KA-01-EV-4412',
    weightClearedKg: 48.5,
    collectedAt: 'Today, 08:30 AM',
    fillBefore: 92,
    disposalFacility: 'Indore/Bengaluru Clean Energy Recovery Plant',
  },
  {
    id: 'log-2',
    binCode: 'GP-104',
    locationName: 'HSR Layout Sector 2 Civic Center',
    collectorName: 'Suresh Patil (EV Heavy Duty)',
    truckId: 'KA-05-EV-8820',
    weightClearedKg: 52.0,
    collectedAt: 'Today, 09:15 AM',
    fillBefore: 96,
    disposalFacility: 'Indore/Bengaluru Clean Energy Recovery Plant',
  },
  {
    id: 'log-3',
    binCode: 'GP-102',
    locationName: 'Brigade Road Pedestrian Hub',
    collectorName: 'Ramesh Kumar (BBMP Fleet 14)',
    truckId: 'KA-01-EV-4412',
    weightClearedKg: 44.2,
    collectedAt: 'Yesterday, 05:45 PM',
    fillBefore: 88,
    disposalFacility: 'Central Recycling Sorting Station A',
  },
];



const initialReports: WasteReport[] = [
  {
    id: 'rep-1',
    userId: 'u-demo-1',
    userName: 'Aarav Sharma',
    issueType: 'Overflowing bin',
    locationName: 'Cubbon Park Promenade, Bengaluru',
    lat: 12.9763,
    lng: 77.5929,
    description: 'Litter piling around Smart Bin GP-101 base after Sunday flower show.',
    photoUrl: 'https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?auto=format&fit=crop&w=800&q=80',
    severity: 'High',
    status: 'Resolved',
    createdAt: 'Yesterday, 10:30 AM',
    rewardAwarded: true,
    adminResponse: 'Sanitation Dispatch EV #4 deployed to Cubbon Park Promenade. 48 KG overflow cleared, area sanitized, and ultrasonic sensor recalibrated. +20 GP bounty awarded.',
    respondedBy: 'Dr. Radhakrishnan (BBMP City Environmental Control)',
    respondedAt: 'Yesterday, 11:15 AM',
    actionTaken: 'Emergency Sanitation Sweep & Bin Recalibration',
  },
  {
    id: 'rep-2',
    userId: 'u-demo-1',
    userName: 'Aarav Sharma',
    issueType: 'Illegal dumping',
    locationName: 'Indiranagar 100ft Road Walkway',
    lat: 12.9352,
    lng: 77.6245,
    description: 'Discarded styrofoam cartons and commercial plastic film on pedestrian walkway.',
    photoUrl: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=800&q=80',
    severity: 'Medium',
    status: 'Pending',
    createdAt: '2 hours ago',
    rewardAwarded: false,
  },
];

const initialOrders: Order[] = [
  {
    id: 'ord-101',
    orderId: 'OD492019482910',
    userId: 'usr-1',
    items: [
      {
        product: initialProducts[0],
        quantity: 1,
      },
    ],
    totalGP: 160,
    originalTotalGP: 250,
    savedGP: 90,
    totalUSD: 199,
    status: 'Shipped',
    trackingStage: 3, // EV Dispatched
    createdAt: 'Yesterday, 02:40 PM',
    estimatedDelivery: 'Today by 5:00 PM',
    shippingAddress: '104, Indiranagar 100ft Road, Bengaluru, Karnataka - 560038',
    deliveryContact: {
      name: 'Alex Green',
      phone: '+91 98765 43210',
      address: '104, Indiranagar 100ft Road, Bengaluru, Karnataka - 560038',
      pincode: '560038',
      addressType: 'HOME',
    },
    paymentMethod: 'GreenPoints Instant Wallet Pay',
    carbonOffsetKg: 2.4,
    returnEligibleUntil: 'Valid for 30 Days after doorstep delivery',
    invoiceNumber: 'INV-GP-2026-8491',
  },
  {
    id: 'ord-102',
    orderId: 'OD884920184712',
    userId: 'usr-1',
    items: [
      {
        product: initialProducts[5],
        quantity: 1,
      },
    ],
    totalGP: 480,
    originalTotalGP: 650,
    savedGP: 170,
    totalUSD: 599,
    status: 'Delivered',
    trackingStage: 5, // Delivered
    createdAt: '4 days ago',
    estimatedDelivery: 'Delivered 2 days ago',
    shippingAddress: '104, Indiranagar 100ft Road, Bengaluru, Karnataka - 560038',
    deliveryContact: {
      name: 'Alex Green',
      phone: '+91 98765 43210',
      address: '104, Indiranagar 100ft Road, Bengaluru, Karnataka - 560038',
      pincode: '560038',
      addressType: 'HOME',
    },
    paymentMethod: 'GreenPoints Instant Wallet Pay',
    carbonOffsetKg: 12.0,
    returnEligibleUntil: '26 Days Remaining (Free EV reverse pickup)',
    invoiceNumber: 'INV-GP-2026-7201',
  },
];

export const useEcoStore = create<EcoStoreState>()(
  persist(
    (set, get) => ({
      user: initialUser,
      isAuthenticated: true,
      smartBins: initialSmartBins,
      rewards: initialRewards,
      products: initialProducts,
      cart: [],
      savedForLater: [],
      orders: initialOrders,
      posts: initialPosts,
      challenges: initialChallenges,
      ngos: initialNGOs,
      achievements: initialAchievements,
      reports: initialReports,
      notifications: initialNotifications,
      wasteRecords: initialWasteRecords,
      isIoTSimulatorOpen: false,
      isHardwareBridgeOpen: false,
      setHardwareBridgeOpen: (open) => set({ isHardwareBridgeOpen: open }),
      esp32CamPhoto: null,
      setEsp32CamPhoto: (photo) => set({ esp32CamPhoto: photo }),

      // Firebase Realtime Database Telemetry
      firebaseTelemetry: {
        dustbinDistance: -1.0,
        full: false,
        handDistance: -1.0,
        humidity: 91.7,
        moisture: 0,
        mqValue: 0,
        temperature: 30.1,
      },
      isFirebaseConnected: false,
      firebaseLastUpdated: 'Connecting to Cloud RTDB...',
      updateFromFirebase: (telemetry) => {
        set((state) => {
          const nextBins = state.smartBins.map((bin) => {
            if (bin.code === 'GP-101' || bin.id === 'bin-101') {
              const temp = typeof telemetry.temperature === 'number' ? parseFloat(telemetry.temperature.toFixed(1)) : bin.temperature;
              const hum = typeof telemetry.humidity === 'number' ? Math.round(telemetry.humidity) : bin.humidity;

              let gas: 'Normal' | 'Moderate' | 'Warning' | 'High' = bin.gasLevel;
              if (typeof telemetry.mqValue === 'number') {
                if (telemetry.mqValue > 400) gas = 'High';
                else if (telemetry.mqValue > 250) gas = 'Warning';
                else if (telemetry.mqValue > 100) gas = 'Moderate';
                else gas = 'Normal';
              }

              let fill = bin.fillLevel;
              let status = bin.status;
              if (telemetry.full === true) {
                fill = Math.max(fill, 96);
                status = 'Collection Required';
              } else if (typeof telemetry.dustbinDistance === 'number' && telemetry.dustbinDistance > 0 && telemetry.dustbinDistance <= 100) {
                fill = Math.min(100, Math.max(0, Math.round(100 - telemetry.dustbinDistance)));
                if (fill >= 90) status = 'Collection Required';
                else if (fill >= 80) status = 'Almost Full';
                else status = 'Healthy';
              }

              return {
                ...bin,
                temperature: temp,
                humidity: hum,
                gasLevel: gas,
                fillLevel: fill,
                status,
                lastUpdated: 'Live (Firebase RTDB)',
              };
            }
            return bin;
          });

          return {
            firebaseTelemetry: telemetry,
            isFirebaseConnected: true,
            firebaseLastUpdated: new Date().toLocaleTimeString(),
            smartBins: nextBins,
          };
        });
      },
      isSoundEnabled: true,
      isHighContrast: false,
      theme: 'light',
      toggleTheme: () => {
        set((state) => {
          const next = state.theme === 'light' ? 'dark' : 'light';
          if (typeof document !== 'undefined') {
            if (next === 'dark') {
              document.documentElement.classList.add('dark');
            } else {
              document.documentElement.classList.remove('dark');
            }
          }
          soundEffects.playCoin();
          return { theme: next };
        });
      },
      setTheme: (theme) => {
        if (typeof document !== 'undefined') {
          if (theme === 'dark') {
            document.documentElement.classList.add('dark');
          } else {
            document.documentElement.classList.remove('dark');
          }
        }
        set({ theme });
      },
      toggleHighContrast: () => {
        set((state) => {
          const next = !state.isHighContrast;
          if (typeof document !== 'undefined') {
            if (next) {
              document.documentElement.classList.add('high-contrast');
            } else {
              document.documentElement.classList.remove('high-contrast');
            }
          }
          soundEffects.playCoin();
          return { isHighContrast: next };
        });
      },
      activeDemoBinId: 'bin-101',
      alerts: initialAlerts,
      collectionLogs: initialCollectionLogs,

      setUserRole: (role) => {
        set((state) => ({ user: { ...state.user, role } }));
        soundEffects.playCoin();
      },

      markBinCollected: (binIdOrCode, collectorName = 'Ramesh Kumar (BBMP Fleet)', truckId = 'KA-01-EV-4412') => {
        const bins = get().smartBins;
        const target = bins.find((b) => b.id === binIdOrCode || b.code === binIdOrCode);
        if (!target) return;
        const weightCleared = parseFloat(((target.fillLevel / 100) * 58).toFixed(1));
        const newLog: CollectionHistoryLog = {
          id: 'log-' + Date.now(),
          binCode: target.code,
          locationName: target.locationName,
          collectorName,
          truckId,
          weightClearedKg: Math.max(12, weightCleared),
          collectedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          fillBefore: target.fillLevel,
          disposalFacility: 'Indore/Bengaluru Clean Energy Recovery Plant',
        };
        set((state) => ({
          smartBins: state.smartBins.map((b) =>
            b.id === target.id
              ? {
                  ...b,
                  fillLevel: 5,
                  status: 'Healthy',
                  gasLevel: 'Normal',
                  lastUpdated: 'Just now (Cleaned)',
                  totalCollectedKg: b.totalCollectedKg + weightCleared,
                }
              : b
          ),
          collectionLogs: [newLog, ...state.collectionLogs],
          alerts: state.alerts.map((a) => (a.binCode === target.code ? { ...a, resolved: true } : a)),
          notifications: [
            {
              id: 'notif-' + Date.now(),
              type: 'success',
              title: 'Bin ' + target.code + ' Emptied! 🚛',
              message: target.locationName + ' was successfully cleared by ' + collectorName + '. Capacity restored to 100%.',
              timestamp: 'Just now',
              read: false,
            },
            ...state.notifications,
          ],
        }));
        soundEffects.playSuccess();
      },

      resolveAlert: (alertId) => {
        set((state) => ({
          alerts: state.alerts.map((a) => (a.id === alertId ? { ...a, resolved: true } : a)),
        }));
        soundEffects.playCoin();
      },

      dismissAlert: (alertId) => {
        set((state) => ({
          alerts: state.alerts.filter((a) => a.id !== alertId),
        }));
      },

      login: (email, name, role, phone, city, avatar) => {
        const current = get().user;
        const derivedName =
          name ||
          (email && email.includes('@')
            ? email
                .split('@')[0]
                .replace(/[._-]/g, ' ')
                .replace(/\b\w/g, (l) => l.toUpperCase())
            : current.name);

        // Check if user previously registered real profile in localStorage
        const storedUsersRaw = localStorage.getItem('greenpoints_registered_users');
        let registeredProfile: Partial<UserProfile> | null = null;
        if (storedUsersRaw && email) {
          try {
            const usersMap = JSON.parse(storedUsersRaw);
            if (usersMap[email.toLowerCase()]) {
              registeredProfile = usersMap[email.toLowerCase()];
            }
          } catch (e) {
            console.error('Failed to parse registered users', e);
          }
        }

        const updatedUser: UserProfile = {
          ...current,
          ...(registeredProfile || {}),
          id: registeredProfile?.id || current.id,
          email: email || registeredProfile?.email || current.email,
          name: name || registeredProfile?.name || derivedName,
          role: role || registeredProfile?.role || current.role || 'User',
          phone: phone || registeredProfile?.phone || current.phone,
          city: city || registeredProfile?.city || current.city,
          avatar: avatar || registeredProfile?.avatar || current.avatar || DEFAULT_AVATAR,
        };

        // Cache user info in registry
        if (email) {
          try {
            const usersMap = storedUsersRaw ? JSON.parse(storedUsersRaw) : {};
            usersMap[email.toLowerCase()] = updatedUser;
            localStorage.setItem('greenpoints_registered_users', JSON.stringify(usersMap));
          } catch (e) {
            console.error('Failed to save registered user', e);
          }
        }

        set({
          isAuthenticated: true,
          user: updatedUser,
        });
      },

      registerUser: ({ email, name, phone, city, avatar, role }) => {
        const current = get().user;
        const newUser: UserProfile = {
          ...current,
          id: `u-${Date.now()}`,
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: phone?.trim() || '+91 98765 43210',
          city: city?.trim() || 'Indiranagar Ward 112, Bengaluru',
          avatar: avatar || DEFAULT_AVATAR,
          role: role || 'User',
          greenPoints: current.greenPoints || 2450,
          xp: current.xp || 700,
          level: current.level || 4,
          rankTitle: 'Eco Champion',
          streakDays: 1,
          joinedDate: 'September 2026',
        };

        try {
          const storedUsersRaw = localStorage.getItem('greenpoints_registered_users');
          const usersMap = storedUsersRaw ? JSON.parse(storedUsersRaw) : {};
          usersMap[newUser.email] = newUser;
          localStorage.setItem('greenpoints_registered_users', JSON.stringify(usersMap));
        } catch (e) {
          console.error('Failed to store registered user', e);
        }

        set({
          isAuthenticated: true,
          user: newUser,
        });
      },

      logout: () => {
        set({ isAuthenticated: false });
      },

      updateUserProfile: (data) => {
        set({ user: { ...get().user, ...data } });
      },

      toggleSound: () => {
        const next = !get().isSoundEnabled;
        soundEffects.setSoundEnabled(next);
        set({ isSoundEnabled: next });
      },

      setIoTSimulatorOpen: (open) => set({ isIoTSimulatorOpen: open }),
      setActiveDemoBin: (binId) => set({ activeDemoBinId: binId }),

      earnPoints: (points, xp, wasteKg, co2Kg, category, itemName, binCode) => {
        soundEffects.playCoin();
        const currentUser = get().user;
        const newGP = currentUser.greenPoints + points;
        const newXP = currentUser.xp + xp;
        const newWasteKg = parseFloat((currentUser.totalWasteRecycledKg + wasteKg).toFixed(2));
        const newCo2Kg = parseFloat((currentUser.totalCo2SavedKg + co2Kg).toFixed(2));
        const newItemsCount = currentUser.itemsRecycledCount + 1;

        // Level threshold calculation (e.g., Level 4 is 700-1200 XP, Level 5 is 1200+ XP)
        let newLevel = currentUser.level;
        let rankTitle = currentUser.rankTitle;
        if (newXP >= 1200 && newLevel < 5) {
          newLevel = 5;
          rankTitle = 'Planet Guardian';
          soundEffects.playSuccess();
        } else if (newXP >= 700 && newLevel < 4) {
          newLevel = 4;
          rankTitle = 'Eco Warrior';
        }

        const newRecord: WasteRecord = {
          id: `wr-${Date.now()}`,
          userId: currentUser.id,
          binCode,
          category,
          itemName,
          weightKg: wasteKg,
          pointsEarned: points,
          co2SavedKg: co2Kg,
          timestamp: 'Just now',
          verificationConfidence: 96,
        };

        const newNotif: NotificationItem = {
          id: `notif-${Date.now()}`,
          type: 'success',
          title: `+${points} Green Points Earned! 🌱`,
          message: `Successfully verified and recycled ${itemName}. Saved ${co2Kg} KG CO₂!`,
          timestamp: 'Just now',
          read: false,
        };

        set({
          user: {
            ...currentUser,
            greenPoints: newGP,
            xp: newXP,
            level: newLevel,
            rankTitle,
            totalWasteRecycledKg: newWasteKg,
            totalCo2SavedKg: newCo2Kg,
            itemsRecycledCount: newItemsCount,
          },
          wasteRecords: [newRecord, ...get().wasteRecords],
          notifications: [newNotif, ...get().notifications],
        });
      },

      redeemReward: (rewardId) => {
        const state = get();
        const reward = state.rewards.find((r) => r.id === rewardId);
        if (!reward) return false;
        if (state.user.greenPoints < reward.gpPrice) return false;
        if (reward.stock <= 0) return false;

        soundEffects.playSuccess();
        const updatedUser = {
          ...state.user,
          greenPoints: state.user.greenPoints - reward.gpPrice,
        };

        const updatedRewards = state.rewards.map((r) =>
          r.id === rewardId ? { ...r, stock: r.stock - 1 } : r
        );

        const newNotif: NotificationItem = {
          id: `notif-${Date.now()}`,
          type: 'reward',
          title: 'Reward Redeemed! 🎁',
          message: `You successfully redeemed ${reward.name} for ${reward.gpPrice} GP. Voucher code: GP-${Math.floor(100000 + Math.random() * 900000)}`,
          timestamp: 'Just now',
          read: false,
        };

        set({
          user: updatedUser,
          rewards: updatedRewards,
          notifications: [newNotif, ...state.notifications],
        });
        return true;
      },

      addToCart: (product, qty = 1) => {
        soundEffects.playCoin();
        const cart = get().cart;
        const existing = cart.find((item) => item.product.id === product.id);
        if (existing) {
          set({
            cart: cart.map((item) =>
              item.product.id === product.id
                ? { ...item, quantity: item.quantity + qty }
                : item
            ),
          });
        } else {
          set({ cart: [...cart, { product, quantity: qty }] });
        }
      },

      removeFromCart: (productId) => {
        set({ cart: get().cart.filter((item) => item.product.id !== productId) });
      },

      updateCartQty: (productId, qty) => {
        if (qty <= 0) {
          get().removeFromCart(productId);
        } else {
          set({
            cart: get().cart.map((item) =>
              item.product.id === productId ? { ...item, quantity: qty } : item
            ),
          });
        }
      },

      clearCart: () => set({ cart: [] }),

      checkoutCart: (address, payWithGP) => {
        const state = get();
        if (state.cart.length === 0) return false;

        const totalGP = state.cart.reduce((acc, item) => acc + item.product.priceGP * item.quantity, 0);
        const totalUSD = state.cart.reduce((acc, item) => acc + item.product.priceUSD * item.quantity, 0);

        if (payWithGP && state.user.greenPoints < totalGP) {
          return false;
        }

        soundEffects.playSuccess();
        const updatedUser = payWithGP
          ? { ...state.user, greenPoints: state.user.greenPoints - totalGP }
          : state.user;

        const newOrder: Order = {
          id: `ORD-${Date.now().toString().slice(-6)}`,
          userId: state.user.id,
          items: [...state.cart],
          totalGP: payWithGP ? totalGP : 0,
          totalUSD: payWithGP ? 0 : totalUSD,
          status: 'Processing',
          createdAt: 'Just now',
          shippingAddress: address,
        };

        const newNotif: NotificationItem = {
          id: `notif-${Date.now()}`,
          type: 'reward',
          title: `Eco-Store Order Confirmed (${newOrder.id}) 🛍️`,
          message: `Your package with ${state.cart.length} sustainable items is being prepped in carbon-neutral packaging!`,
          timestamp: 'Just now',
          read: false,
        };

        set({
          user: updatedUser,
          orders: [newOrder, ...state.orders],
          cart: [],
          notifications: [newNotif, ...state.notifications],
        });
        return true;
      },


      saveForLater: (productId) => {
        const state = get();
        const itemToSave = state.cart.find((item) => item.product.id === productId);
        if (!itemToSave) return;
        soundEffects.playCoin();
        set({
          cart: state.cart.filter((item) => item.product.id !== productId),
          savedForLater: [...state.savedForLater.filter((i) => i.product.id !== productId), itemToSave],
        });
      },

      moveToCart: (productId) => {
        const state = get();
        const itemToMove = state.savedForLater.find((item) => item.product.id === productId);
        if (!itemToMove) return;
        soundEffects.playCoin();
        const existingInCart = state.cart.find((item) => item.product.id === productId);
        set({
          savedForLater: state.savedForLater.filter((item) => item.product.id !== productId),
          cart: existingInCart
            ? state.cart.map((item) =>
                item.product.id === productId ? { ...item, quantity: item.quantity + itemToMove.quantity } : item
              )
            : [...state.cart, itemToMove],
        });
      },

      removeSavedForLater: (productId) => {
        set({
          savedForLater: get().savedForLater.filter((item) => item.product.id !== productId),
        });
      },

      checkoutWithGreenPoints: (options) => {
        const state = get();
        if (state.cart.length === 0) {
          return { success: false, error: 'Your cart is empty.' };
        }

        const baseTotalGP = state.cart.reduce((acc, item) => acc + item.product.priceGP * item.quantity, 0);
        const originalTotalGP = state.cart.reduce(
          (acc, item) => acc + (item.product.originalPriceGP || Math.round(item.product.priceGP * 1.35)) * item.quantity,
          0
        );
        const totalOffsetKg = state.cart.reduce((acc, item) => acc + (item.product.carbonOffsetKg || 2) * item.quantity, 0);

        let promoDiscountGP = 0;
        if (options.promoCode) {
          const code = options.promoCode.trim().toUpperCase();
          if (code === 'CLEANCITY50') promoDiscountGP = 50;
          else if (code === 'EARTHDAY100') promoDiscountGP = 100;
          else if (code === 'ECOFRESH') promoDiscountGP = Math.round(baseTotalGP * 0.15);
          else if (code === 'GREENPIONEER') promoDiscountGP = 80;
        }

        const doorstepRebateGP = options.payOnCollectionExchange ? 50 : 0;
        const finalTotalGP = Math.max(0, baseTotalGP - promoDiscountGP - doorstepRebateGP);
        const totalSavedGP = (originalTotalGP - baseTotalGP) + promoDiscountGP + doorstepRebateGP;

        if (state.user.greenPoints < finalTotalGP) {
          return {
            success: false,
            error: `Insufficient GreenPoints! You have ${state.user.greenPoints.toLocaleString()} GP but need ${finalTotalGP.toLocaleString()} GP.`
          };
        }

        soundEffects.playSuccess();
        const orderNum = Math.floor(100000000000 + Math.random() * 900000000000);
        const orderId = `OD${orderNum}`;
        const invNum = `INV-GP-2026-${Math.floor(1000 + Math.random() * 9000)}`;

        const newOrder: Order = {
          id: `ord-${Date.now()}`,
          orderId,
          userId: state.user.id,
          items: [...state.cart],
          totalGP: finalTotalGP,
          originalTotalGP: Math.round(originalTotalGP),
          savedGP: Math.round(totalSavedGP),
          totalUSD: state.cart.reduce((acc, item) => acc + item.product.priceUSD * item.quantity, 0),
          status: 'Processing',
          trackingStage: 1, // Order Confirmed
          createdAt: 'Just now',
          estimatedDelivery: 'Tomorrow by 5:00 PM',
          shippingAddress: options.address,
          deliveryContact: options.contact || {
            name: state.user.name,
            phone: state.user.phone || '+91 98765 43210',
            address: options.address,
            pincode: '560038',
            addressType: 'HOME',
          },
          paymentMethod: options.payOnCollectionExchange
            ? 'GreenPoints Instant Wallet Pay + Doorstep Recyclables (+50 GP Rebate)'
            : options.promoCode
            ? `GreenPoints Instant Wallet Pay (Voucher ${options.promoCode.toUpperCase()})`
            : 'GreenPoints Instant Wallet Pay',
          promoCodeApplied: options.promoCode ? options.promoCode.toUpperCase() : undefined,
          carbonOffsetKg: Number(totalOffsetKg.toFixed(1)),
          returnEligibleUntil: 'Valid for 30 Days after doorstep delivery',
          invoiceNumber: invNum,
        };

        const newNotif: NotificationItem = {
          id: `notif-${Date.now()}`,
          type: 'reward',
          title: `Flipkart-Style Eco Order Confirmed (${orderId}) 🛍️`,
          message: `Paid ${finalTotalGP} GP via 1-Click GreenPoints Wallet. ${state.cart.length} items prepped in 100% compostable packaging with EV delivery!`,
          timestamp: 'Just now',
          read: false,
          link: '/cart',
        };

        set({
          user: {
            ...state.user,
            greenPoints: state.user.greenPoints - finalTotalGP,
            xp: state.user.xp + Math.round(finalTotalGP / 2),
          },
          orders: [newOrder, ...state.orders],
          cart: [],
          notifications: [newNotif, ...state.notifications],
        });

        return { success: true, order: newOrder };
      },

      advanceOrderTracking: (orderId) => {
        const state = get();
        const order = state.orders.find((o) => o.orderId === orderId || o.id === orderId);
        if (!order) return;

        const currentStage = order.trackingStage || 1;
        const nextStage = (currentStage < 5 ? (currentStage + 1) : 5) as 1 | 2 | 3 | 4 | 5;
        const nextStatus: Order['status'] = nextStage >= 5 ? 'Delivered' : nextStage >= 3 ? 'Shipped' : 'Processing';

        soundEffects.playCoin();
        set({
          orders: state.orders.map((o) =>
            o.id === order.id || o.orderId === order.orderId
              ? { ...o, trackingStage: nextStage, status: nextStatus }
              : o
          ),
        });
      },

      initiateOrderReturn: (orderId) => {
        const state = get();
        const order = state.orders.find((o) => o.orderId === orderId || o.id === orderId);
        if (!order || order.status === 'Returned') return { success: false, refundedGP: 0 };

        soundEffects.playSuccess();
        const refundAmount = order.totalGP;

        const returnNotif: NotificationItem = {
          id: `notif-${Date.now()}`,
          type: 'success',
          title: `30-Day Eco Return Approved: +${refundAmount} GP Refunded 🔄`,
          message: `Zero-carbon EV courier pickup scheduled for ${order.orderId}. ${refundAmount} GP has been refunded back to your GreenPoints wallet!`,
          timestamp: 'Just now',
          read: false,
          link: '/cart',
        };

        set({
          user: {
            ...state.user,
            greenPoints: state.user.greenPoints + refundAmount,
          },
          orders: state.orders.map((o) =>
            o.id === order.id || o.orderId === order.orderId
              ? { ...o, status: 'Returned', trackingStage: 5 }
              : o
          ),
          notifications: [returnNotif, ...state.notifications],
        });

        return { success: true, refundedGP: refundAmount };
      },

      donateToNGO: (ngoId, amountGP) => {
        const state = get();
        if (state.user.greenPoints < amountGP) return false;

        const targetNGO = state.ngos.find((n) => n.id === ngoId);
        if (!targetNGO) return false;

        soundEffects.playSuccess();
        const updatedUser = {
          ...state.user,
          greenPoints: state.user.greenPoints - amountGP,
          xp: state.user.xp + Math.floor(amountGP / 5),
        };

        const updatedNGOs = state.ngos.map((ngo) =>
          ngo.id === ngoId
            ? {
                ...ngo,
                raisedGP: ngo.raisedGP + amountGP,
                donorCount: ngo.donorCount + 1,
                recentDonations: [
                  { userName: `${state.user.name} (You)`, amount: amountGP, time: 'Just now' },
                  ...ngo.recentDonations,
                ],
              }
            : ngo
        );

        const newNotif: NotificationItem = {
          id: `notif-${Date.now()}`,
          type: 'charity',
          title: `Donation Sent: ${amountGP} GP to ${targetNGO.name} 💚`,
          message: `Thank you for creating direct environmental impact! 90% goes directly to field operations.`,
          timestamp: 'Just now',
          read: false,
        };

        set({
          user: updatedUser,
          ngos: updatedNGOs,
          notifications: [newNotif, ...state.notifications],
        });
        return true;
      },

      likePost: (postId) => {
        const state = get();
        const post = state.posts.find((p) => p.id === postId);
        if (!post) return;
        
        if (!post.isLiked) soundEffects.playCoin();

        set({
          posts: state.posts.map((p) =>
            p.id === postId
              ? {
                  ...p,
                  isLiked: !p.isLiked,
                  likes: p.isLiked ? p.likes - 1 : p.likes + 1,
                }
              : p
          ),
        });
      },

      addComment: (postId, content) => {
        const state = get();
        soundEffects.playCoin();
        const newComment = {
          id: `comm-${Date.now()}`,
          author: `${state.user.name} (You)`,
          avatar: state.user.avatar,
          content,
          createdAt: 'Just now',
        };

        set({
          posts: state.posts.map((p) =>
            p.id === postId
              ? { ...p, comments: [...p.comments, newComment] }
              : p
          ),
        });
      },

      createPost: (postData) => {
        const state = get();
        soundEffects.playSuccess();
        const newPost: CommunityPost = {
          ...postData,
          id: `post-${Date.now()}`,
          author: {
            id: state.user.id,
            name: state.user.name,
            avatar: state.user.avatar,
            level: state.user.level,
            rankTitle: state.user.rankTitle,
          },
          likes: 1,
          isLiked: true,
          comments: [],
          createdAt: 'Just now',
          verifiedBadge: true,
        };

        // Award bonus XP for community sharing
        set({
          posts: [newPost, ...state.posts],
          user: {
            ...state.user,
            xp: state.user.xp + 30,
          },
        });
      },

      joinChallenge: (challengeId) => {
        soundEffects.playSuccess();
        set({
          challenges: get().challenges.map((c) =>
            c.id === challengeId
              ? { ...c, isJoined: !c.isJoined, participantsCount: c.isJoined ? c.participantsCount - 1 : c.participantsCount + 1 }
              : c
          ),
        });
      },

      submitWasteReport: (reportData) => {
        const state = get();
        soundEffects.playSuccess();
        const newReport: WasteReport = {
          ...reportData,
          id: `rep-${Date.now()}`,
          userId: state.user.id,
          userName: state.user.name,
          status: 'Pending',
          createdAt: 'Just now',
        };

        const newNotif: NotificationItem = {
          id: `notif-${Date.now()}`,
          type: 'info',
          title: 'Waste Report Submitted 📋',
          message: 'Our city environmental team is inspecting the location. You will receive +20 GP upon verification.',
          timestamp: 'Just now',
          read: false,
        };

        set({
          reports: [newReport, ...state.reports],
          notifications: [newNotif, ...state.notifications],
        });
      },

      respondToWasteReport: (reportId, approve, adminResponse, actionTaken) => {
        const state = get();
        const report = state.reports.find((r) => r.id === reportId);
        if (!report) return;

        const officerName = state.user.name || 'Municipal Officer';
        const nowStr = 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        soundEffects.playSuccess();
        const newNotif: NotificationItem = {
          id: `notif-${Date.now()}`,
          type: approve ? 'success' : 'warning',
          title: approve ? 'Municipal Action: Report Resolved (+20 GP) 🏛️' : 'Municipal Notice: Report Reviewed 📋',
          message: `Official Response for "${report.issueType}" at ${report.locationName}: ${adminResponse}`,
          timestamp: 'Just now',
          read: false,
          link: '/report',
        };

        set({
          reports: state.reports.map((r) =>
            r.id === reportId
              ? {
                  ...r,
                  status: approve ? 'Resolved' : 'Rejected',
                  rewardAwarded: approve,
                  adminResponse,
                  respondedBy: `${officerName} (Municipal Administration)`,
                  respondedAt: nowStr,
                  actionTaken: actionTaken || (approve ? 'Sanitation Team Dispatched' : 'Flagged as Duplicate'),
                }
              : r
          ),
          user: approve
            ? {
                ...state.user,
                greenPoints: state.user.greenPoints + 20,
                xp: state.user.xp + 50,
              }
            : state.user,
          notifications: [newNotif, ...state.notifications],
        });
      },

      verifyWasteReport: (reportId, approve, adminResponse, actionTaken) => {
        const defaultResponse = approve
          ? 'Field inspection verified. Sanitation dispatch unit deployed and issue resolved.'
          : 'Report inspected. Issue could not be corroborated or already cleared.';
        get().respondToWasteReport(reportId, approve, adminResponse || defaultResponse, actionTaken);
      },

      updateBinTelemetry: (binId, updates) => {
        const state = get();
        const bin = state.smartBins.find((b) => b.id === binId);
        if (!bin) return;

        const nextFill = updates.fillLevel !== undefined ? updates.fillLevel : bin.fillLevel;
        let computedStatus = updates.status || bin.status;

        // Threshold logic: >= 90% triggers Collection Required and Alert
        if (nextFill >= 90) {
          computedStatus = 'Collection Required';
          if (bin.status !== 'Collection Required' && bin.fillLevel < 90) {
            soundEffects.playWarning();
            const alertNotif: NotificationItem = {
              id: `notif-${Date.now()}`,
              type: 'warning',
              title: `Critical Alert: Bin ${bin.code} Full (${nextFill}%) 🚨`,
              message: `${bin.name} at ${bin.locationName} has crossed the 90% threshold. Automated truck route updated.`,
              timestamp: 'Just now',
              read: false,
              link: `/smart-bins/${bin.id}`,
            };
            set({ notifications: [alertNotif, ...state.notifications] });
          }
        } else if (nextFill >= 80) {
          computedStatus = 'Almost Full';
        } else if (computedStatus !== 'Offline') {
          computedStatus = 'Healthy';
        }

        const updatedBins = state.smartBins.map((b) =>
          b.id === binId
            ? {
                ...b,
                ...updates,
                status: computedStatus,
                lastUpdated: 'Just now',
              }
            : b
        );

        set({ smartBins: updatedBins });
      },

      addSmartBin: (newBin) => {
        set({ smartBins: [newBin, ...get().smartBins] });
      },

      deleteSmartBin: (binId) => {
        set({ smartBins: get().smartBins.filter((b) => b.id !== binId) });
      },

      addNotification: (notifData) => {
        const newNotif: NotificationItem = {
          ...notifData,
          id: `notif-${Date.now()}`,
          timestamp: 'Just now',
          read: false,
        };
        set({ notifications: [newNotif, ...get().notifications] });
      },

      markNotificationRead: (id) => {
        set({
          notifications: get().notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        });
      },

      markAllNotificationsRead: () => {
        set({
          notifications: get().notifications.map((n) => ({ ...n, read: true })),
        });
      },

      anchorSmartBinsAroundLocation: (lat: number, lng: number, cityName = 'Local Area', neighborhood = 'District Center') => {
        const currentBins = get().smartBins;
        const hasLocalBins = currentBins.some((b) => {
          const dLat = (b.lat - lat) * (Math.PI / 180);
          const dLon = (b.lng - lng) * (Math.PI / 180);
          const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat * (Math.PI / 180)) * Math.cos(b.lat * (Math.PI / 180)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
          const distKm = 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
          return distKm < 15;
        });

        if (hasLocalBins) return;

        const newLocalBins: SmartBin[] = [
          {
            id: 'bin-local-1',
            code: 'GP-L1',
            name: `${neighborhood} Promenade EcoPod`,
            locationName: `Main Avenue & Cross Street, ${neighborhood}, ${cityName}`,
            lat: parseFloat((lat + 0.0014).toFixed(5)),
            lng: parseFloat((lng + 0.0012).toFixed(5)),
            fillLevel: 28,
            gasLevel: 'Normal',
            temperature: 25,
            humidity: 58,
            battery: 94,
            status: 'Healthy',
            lastUpdated: 'Just now (Live Node)',
            solarPowerWatts: 48,
            totalCollectedKg: 420,
            installedDate: '2025-01-10',
            compartments: [
              { category: 'Plastic', currentFill: 30 },
              { category: 'Paper', currentFill: 25 },
              { category: 'Organic', currentFill: 28 },
            ],
          },
          {
            id: 'bin-local-2',
            code: 'GP-L2',
            name: `${cityName} Transit Hub EcoStation`,
            locationName: `Central Transit Station Gate 2, ${cityName}`,
            lat: parseFloat((lat - 0.0022).toFixed(5)),
            lng: parseFloat((lng + 0.0020).toFixed(5)),
            fillLevel: 45,
            gasLevel: 'Normal',
            temperature: 26,
            humidity: 62,
            battery: 88,
            status: 'Healthy',
            lastUpdated: '2 mins ago (Live Node)',
            solarPowerWatts: 54,
            totalCollectedKg: 890,
            installedDate: '2025-02-01',
            compartments: [
              { category: 'Plastic', currentFill: 52 },
              { category: 'Glass', currentFill: 38 },
              { category: 'Metal', currentFill: 40 },
            ],
          },
          {
            id: 'bin-local-3',
            code: 'GP-L3',
            name: `${neighborhood} Market Hub`,
            locationName: `Commercial Plaza, ${neighborhood}`,
            lat: parseFloat((lat + 0.0035).toFixed(5)),
            lng: parseFloat((lng - 0.0028).toFixed(5)),
            fillLevel: 72,
            gasLevel: 'Normal',
            temperature: 28,
            humidity: 65,
            battery: 79,
            status: 'Healthy',
            lastUpdated: '5 mins ago',
            solarPowerWatts: 42,
            totalCollectedKg: 1350,
            installedDate: '2024-12-15',
            compartments: [
              { category: 'Plastic', currentFill: 78 },
              { category: 'Organic', currentFill: 70 },
              { category: 'Paper', currentFill: 68 },
            ],
          },
          {
            id: 'bin-local-4',
            code: 'GP-L4',
            name: `${neighborhood} Community Park Station`,
            locationName: `Public Garden West Gate, ${neighborhood}`,
            lat: parseFloat((lat - 0.0048).toFixed(5)),
            lng: parseFloat((lng - 0.0039).toFixed(5)),
            fillLevel: 91,
            gasLevel: 'Normal',
            temperature: 30,
            humidity: 71,
            battery: 70,
            status: 'Collection Required',
            lastUpdated: 'Just now',
            solarPowerWatts: 38,
            totalCollectedKg: 2100,
            installedDate: '2024-11-20',
            compartments: [
              { category: 'Plastic', currentFill: 95 },
              { category: 'Organic', currentFill: 90 },
              { category: 'Mixed', currentFill: 88 },
            ],
          },
          {
            id: 'bin-local-5',
            code: 'GP-L5',
            name: `${cityName} Industrial Sector Node`,
            locationName: `Logistics Ring Road, ${cityName}`,
            lat: parseFloat((lat + 0.0072).toFixed(5)),
            lng: parseFloat((lng + 0.0055).toFixed(5)),
            fillLevel: 86,
            gasLevel: 'Warning',
            temperature: 33,
            humidity: 79,
            battery: 62,
            status: 'Collection Required',
            lastUpdated: '1 min ago',
            solarPowerWatts: 30,
            totalCollectedKg: 3100,
            installedDate: '2024-10-05',
            compartments: [
              { category: 'Hazardous', currentFill: 90 },
              { category: 'Metal', currentFill: 84 },
            ],
          },
          {
            id: 'bin-local-6',
            code: 'GP-L6',
            name: `${neighborhood} Pedestrian Walkway Pod`,
            locationName: `Civic Walkway, ${neighborhood}`,
            lat: parseFloat((lat + 0.0018).toFixed(5)),
            lng: parseFloat((lng - 0.0015).toFixed(5)),
            fillLevel: 15,
            gasLevel: 'Normal',
            temperature: 24,
            humidity: 55,
            battery: 98,
            status: 'Healthy',
            lastUpdated: 'Just now',
            solarPowerWatts: 62,
            totalCollectedKg: 190,
            installedDate: '2025-03-01',
            compartments: [
              { category: 'Plastic', currentFill: 18 },
              { category: 'Paper', currentFill: 12 },
            ],
          },
        ];

        set((state) => ({
          smartBins: [...newLocalBins, ...state.smartBins],
        }));
      },

      resetDemoData: () => {
        set({
          user: initialUser,
          smartBins: initialSmartBins,
          rewards: initialRewards,
          products: initialProducts,
          cart: [],
          savedForLater: [],
          orders: initialOrders,
          posts: initialPosts,
          challenges: initialChallenges,
          ngos: initialNGOs,
          achievements: initialAchievements,
          reports: initialReports,
          notifications: initialNotifications,
          wasteRecords: initialWasteRecords,
          activeDemoBinId: 'bin-101',
        });
      },
    }),
    {
      name: 'greenpoints-ecosystem-storage',
      version: 4,
      migrate: (persistedState: any, version: number) => {
        return {
          ...persistedState,
          theme: persistedState?.theme || 'light',
          rewards: initialRewards,
          products: initialProducts,
          savedForLater: persistedState?.savedForLater || [],
          orders: (persistedState?.orders && persistedState.orders.length > 0) ? persistedState.orders : initialOrders,
          reports: (persistedState?.reports && persistedState.reports.length > 0) ? persistedState.reports : initialReports,
        };
      },
    }
  )
);

// Auto-subscribe to live Firebase Realtime Database IoT Telemetry
if (typeof window !== 'undefined') {
  firebaseRtdbService.subscribe((streamState) => {
    if (streamState.connected && streamState.telemetry) {
      useEcoStore.getState().updateFromFirebase(streamState.telemetry);
    }
  });
}

