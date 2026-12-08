export type WasteCategory = 'Plastic' | 'Paper' | 'Glass' | 'Metal' | 'Organic' | 'E-Waste' | 'Hazardous' | 'Textile' | 'Mixed';

export type BinStatus = 'Healthy' | 'Almost Full' | 'Collection Required' | 'Offline';

export interface SmartBin {
  id: string;
  code: string; // e.g. "GP-101"
  name: string;
  locationName: string;
  lat: number;
  lng: number;
  fillLevel: number; // 0 - 100%
  gasLevel: 'Normal' | 'Moderate' | 'Warning' | 'High';
  temperature: number; // in Celsius
  humidity: number; // %
  battery: number; // %
  status: BinStatus;
  lastUpdated: string;
  solarPowerWatts: number;
  totalCollectedKg: number;
  installedDate: string;
  compartments: {
    category: WasteCategory;
    currentFill: number;
  }[];
  history24h?: {
    time: string;
    fill: number;
    temp: number;
    gasPpm: number;
  }[];
}

export interface WasteRecord {
  id: string;
  userId: string;
  binCode: string;
  category: WasteCategory;
  itemName: string;
  weightKg: number;
  pointsEarned: number;
  co2SavedKg: number;
  timestamp: string;
  verificationConfidence: number;
  imageUrl?: string;
}

export type UserRole = 'User' | 'Collector' | 'Operator' | 'NGO' | 'Admin' | 'Super Admin';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  avatar: string;
  greenPoints: number;
  xp: number;
  level: number;
  rankTitle: string;
  streakDays: number;
  totalWasteRecycledKg: number;
  totalCo2SavedKg: number;
  itemsRecycledCount: number;
  totalDisposals?: number;
  lastRewardAt?: string | null;
  role: UserRole;
  joinedDate: string;
  interests: string[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'Recycling' | 'Streak' | 'Community' | 'Impact' | 'Level';
  requiredCount: number;
  currentCount: number;
  unlocked: boolean;
  unlockedAt?: string;
  gpReward: number;
  xpReward: number;
}

export interface ProductReview {
  id: string;
  userName: string;
  rating: number;
  date: string;
  comment: string;
  verifiedBuyer: boolean;
  avatar?: string;
}

export interface RewardItem {
  id: string;
  name: string;
  category: 'Eco Products' | 'Coupons' | 'Plant Kits' | 'Reusable Products' | 'Digital Rewards';
  description: string;
  gpPrice: number;
  stock: number;
  rating: number;
  reviewsCount: number;
  image: string;
  galleryImages?: string[];
  sponsor: string;
  tag?: string;
  featured?: boolean;
  materials?: string;
  dimensions?: string;
  packaging?: string;
  ecoCertifications?: string[];
  carbonOffsetKg?: number;
  returnPolicy?: string;
  warrantyPeriod?: string;
  returnWindowDays?: number;
  reviews?: ProductReview[];
}

export interface MarketplaceProduct {
  id: string;
  name: string;
  category: 'Home & Kitchen' | 'Personal Care' | 'Outdoor & Garden' | 'Stationery' | 'Tech & Solar';
  description: string;
  priceGP: number;
  priceUSD: number;
  originalPriceGP?: number;
  discountPercent?: number;
  assuredEco?: boolean;
  deliveryDays?: string;
  stock: number;
  rating: number;
  reviewsCount: number;
  image: string;
  galleryImages?: string[];
  ecoImpactNote: string;
  sustainableBadge: string;
  seller: string;
  materials?: string;
  dimensions?: string;
  packaging?: string;
  ecoCertifications?: string[];
  carbonOffsetKg?: number;
  returnPolicy?: string;
  warrantyPeriod?: string;
  returnWindowDays?: number;
  reviews?: ProductReview[];
}

export interface CartItem {
  product: MarketplaceProduct;
  quantity: number;
  savedForLater?: boolean;
}

export interface OrderContact {
  name: string;
  phone: string;
  address: string;
  pincode: string;
  addressType: 'HOME' | 'WORK' | 'ECO-HUB';
}

export interface Order {
  id: string;
  orderId?: string;
  userId: string;
  items: CartItem[];
  totalGP: number;
  originalTotalGP?: number;
  savedGP?: number;
  totalUSD: number;
  status: 'Processing' | 'Shipped' | 'Delivered' | 'Returned';
  trackingStage?: 1 | 2 | 3 | 4 | 5; // 1: Order Confirmed, 2: Packed in Kraft, 3: EV Dispatched, 4: Out for Delivery, 5: Delivered
  createdAt: string;
  estimatedDelivery?: string;
  shippingAddress: string;
  deliveryContact?: OrderContact;
  paymentMethod?: string;
  promoCodeApplied?: string;
  carbonOffsetKg?: number;
  returnEligibleUntil?: string;
  invoiceNumber?: string;
}

export interface CommunityComment {
  id: string;
  author: string;
  avatar: string;
  content: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  author: {
    id: string;
    name: string;
    avatar: string;
    level: number;
    rankTitle: string;
  };
  title: string;
  content: string;
  type: 'Waste Report' | 'Achievement' | 'Recycling Activity' | 'Challenge' | 'Environmental Tip';
  location?: string;
  image?: string;
  likes: number;
  isLiked: boolean;
  comments: CommunityComment[];
  createdAt: string;
  verifiedBadge?: boolean;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  bannerImage: string;
  rewardGP: number;
  rewardXP: number;
  participantsCount: number;
  totalTargetKg?: number;
  currentProgressKg?: number;
  deadline: string;
  isJoined: boolean;
  tags: string[];
}

export interface NGO {
  id: string;
  name: string;
  logo: string;
  verified: boolean;
  mission: string;
  goalGP: number;
  raisedGP: number;
  impactSummary: string;
  category: string;
  donorCount: number;
  recentDonations: {
    userName: string;
    amount: number;
    time: string;
  }[];
}

export interface WasteReport {
  id: string;
  userId: string;
  userName: string;
  issueType: 'Overflowing bin' | 'Illegal dumping' | 'Damaged bin' | 'Pollution' | 'Waste hotspot';
  locationName: string;
  lat: number;
  lng: number;
  description: string;
  photoUrl: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Pending' | 'Verified' | 'Resolved' | 'Rejected';
  createdAt: string;
  rewardAwarded?: boolean;
  adminResponse?: string;
  respondedBy?: string;
  respondedAt?: string;
  actionTaken?: string;
}

export interface NotificationItem {
  id: string;
  type: 'success' | 'warning' | 'community' | 'charity' | 'reward' | 'info';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  link?: string;
}

export interface CollectionTask {
  id: string;
  binCode: string;
  locationName: string;
  fillLevel: number;
  distanceKm: number;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  status: 'Pending' | 'Assigned' | 'In Transit' | 'Collected';
  assignedDriver?: string;
  etaMinutes?: number;
  lat: number;
  lng: number;
}

export interface SmartBinAlert {
  id: string;
  binId: string;
  binCode: string;
  locationName: string;
  severity: 'CRITICAL' | 'WARNING' | 'INSPECTION' | 'OFFLINE';
  title: string;
  message: string;
  timestamp: string;
  resolved: boolean;
  sensorAffected?: string;
}

export interface CollectionHistoryLog {
  id: string;
  binCode: string;
  locationName: string;
  collectorName: string;
  truckId: string;
  weightClearedKg: number;
  collectedAt: string;
  fillBefore: number;
  disposalFacility: string;
}
