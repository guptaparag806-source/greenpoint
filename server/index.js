import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4000;

// Ensure upload & data directories exist
const uploadDir = path.join(__dirname, 'uploads');
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

// Setup Multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || '.jpg';
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, 'upload-' + uniqueSuffix + ext);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use('/uploads', express.static(uploadDir));

// Initial In-Memory DB (Loaded from db.json if exists)
const dbFilePath = path.join(dataDir, 'db.json');

const defaultData = {
  user: {
    id: 'u-demo-1',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@greenpoints.eco',
    phone: '+91 98765 43210',
    city: 'Bengaluru (Silicon Green Valley)',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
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
  },
  bins: [
    {
      id: 'bin-101',
      code: 'GP-101',
      name: 'Cubbon Park Central Station',
      locationName: 'Cubbon Park Metro Promenade, Bengaluru',
      lat: 12.9763,
      lng: 77.5929,
      fillLevel: 76,
      gasLevel: 'Normal',
      temperature: 27,
      humidity: 61,
      battery: 84,
      status: 'Healthy',
      lastUpdated: 'Just now',
      solarPowerWatts: 45,
      totalCollectedKg: 1240,
      installedDate: '2025-01-15',
    },
    {
      id: 'bin-102',
      code: 'GP-102',
      name: 'Indiranagar 100ft EcoHub',
      locationName: '100ft Road & 12th Main, Indiranagar',
      lat: 12.9719,
      lng: 77.6412,
      fillLevel: 42,
      gasLevel: 'Normal',
      temperature: 25,
      humidity: 58,
      battery: 92,
      status: 'Healthy',
      lastUpdated: '4 mins ago',
      solarPowerWatts: 52,
      totalCollectedKg: 890,
      installedDate: '2025-02-10',
    },
    {
      id: 'bin-103',
      code: 'GP-103',
      name: 'Koramangala 5th Block Station',
      locationName: 'Sony World Junction, Koramangala',
      lat: 12.9352,
      lng: 77.6245,
      fillLevel: 94,
      gasLevel: 'Warning',
      temperature: 31,
      humidity: 78,
      battery: 68,
      status: 'Collection Required',
      lastUpdated: '1 min ago',
      solarPowerWatts: 38,
      totalCollectedKg: 2100,
      installedDate: '2024-11-20',
    },
    {
      id: 'bin-104',
      code: 'GP-104',
      name: 'MG Road Boulevard Pod',
      locationName: 'MG Road Metro Station Exit 2',
      lat: 12.9756,
      lng: 77.6066,
      fillLevel: 21,
      gasLevel: 'Normal',
      temperature: 24,
      humidity: 65,
      battery: 96,
      status: 'Healthy',
      lastUpdated: '8 mins ago',
      solarPowerWatts: 60,
      totalCollectedKg: 450,
      installedDate: '2025-03-01',
    },
    {
      id: 'bin-105',
      code: 'GP-105',
      name: 'Church Street Pedestrian Walk',
      locationName: 'Church Street Book District',
      lat: 12.9748,
      lng: 77.6033,
      fillLevel: 88,
      gasLevel: 'Moderate',
      temperature: 26,
      humidity: 50,
      battery: 15,
      status: 'Almost Full',
      lastUpdated: '12 mins ago',
      solarPowerWatts: 0,
      totalCollectedKg: 3400,
      installedDate: '2024-09-12',
    }
  ],
  wasteRecords: [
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
    }
  ],
  reports: [],
  orders: [],
  disposalSessions: [],
  sensorEvents: [
    {
      id: 'se-init-1',
      binId: 'bin-101',
      binCode: 'GP-101',
      eventType: 'WASTE_DETECTED',
      timestamp: Date.now() - 4 * 3600000,
      isoTime: new Date(Date.now() - 4 * 3600000).toISOString(),
      processed: true,
      category: 'Plastic',
      weightKg: 0.06,
    }
  ],
  rewardTransactions: [
    {
      id: 'GP-784521',
      userId: 'u-demo-1',
      userName: 'Aarav Sharma',
      binId: 'bin-101',
      binCode: 'GP-101',
      binName: 'Cubbon Park Central Station',
      sensorEventId: 'se-init-1',
      points: 25,
      category: 'Plastic',
      verificationMethod: 'QR + Sensor',
      status: 'VERIFIED',
      createdAt: new Date(Date.now() - 3 * 3600000).toISOString(), // 3 hrs ago: user is currently eligible!
      nextEligibleAt: new Date(Date.now() - 3600000).toISOString(),
    }
  ],
  rewardConfig: {
    defaultPoints: 25,
    cooldownMinutes: 120, // Strict 2-hour cooldown
    categories: {
      'General Waste': 10,
      'Plastic': 20,
      'Paper': 15,
      'E-Waste': 50,
      'Recyclable Material': 30,
    }
  },
  failedVerificationEvents: 0,
};

let db = { ...defaultData };
if (fs.existsSync(dbFilePath)) {
  try {
    const loaded = JSON.parse(fs.readFileSync(dbFilePath, 'utf8'));
    db = { ...defaultData, ...loaded };
  } catch (e) {
    console.error('Failed to load db.json, using defaults:', e);
  }
}

// Ensure nested collections exist
if (!db.disposalSessions) db.disposalSessions = [];
if (!db.sensorEvents) db.sensorEvents = [...defaultData.sensorEvents];
if (!db.rewardTransactions) db.rewardTransactions = [...defaultData.rewardTransactions];
if (!db.rewardConfig) db.rewardConfig = { ...defaultData.rewardConfig };
if (typeof db.failedVerificationEvents !== 'number') db.failedVerificationEvents = 0;
if (!db.user.lastRewardAt) db.user.lastRewardAt = new Date(Date.now() - 3 * 3600000).toISOString();
if (typeof db.user.totalDisposals !== 'number') db.user.totalDisposals = 12;

// Ensure smart bins have authorization and tracking metrics
db.bins = db.bins.map((bin) => ({
  ...bin,
  authorized: bin.authorized !== false,
  qrCode: bin.code || `GP-${bin.id}`,
  lastSensorEvent: bin.lastSensorEvent || '5 mins ago',
  disposalsToday: bin.disposalsToday || Math.floor(Math.random() * 8 + 4),
  pointsDistributedToday: bin.pointsDistributedToday || 175,
}));

function saveDB() {
  try {
    fs.writeFileSync(dbFilePath, JSON.stringify(db, null, 2), 'utf8');
  } catch (e) {
    console.error('Failed to write db.json:', e);
  }
}

// ----------------------------------------------------
// FIREBASE REALTIME DATABASE IOT HARDWARE SYNC
// ----------------------------------------------------
const FIREBASE_RTDB_URL = process.env.FIREBASE_RTDB_URL || 'https://campusride-5c828-default-rtdb.firebaseio.com';

let latestFirebaseTelemetry = null;
let lastFirebaseSyncTime = null;
let firebaseSyncStatus = 'connecting';

async function syncFirebaseTelemetry() {
  try {
    const url = `${FIREBASE_RTDB_URL.replace(/\/$/, '')}/dustbin.json`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Firebase RTDB HTTP ${response.status}`);
    }
    const data = await response.json();
    if (data && typeof data === 'object') {
      latestFirebaseTelemetry = data;
      lastFirebaseSyncTime = new Date().toISOString();
      firebaseSyncStatus = 'connected';

      // Update primary Smart Bin GP-101
      const targetBinIndex = db.bins.findIndex((b) => b.code === 'GP-101' || b.id === 'bin-101');
      if (targetBinIndex !== -1) {
        const bin = db.bins[targetBinIndex];

        // Temperature & Humidity
        if (typeof data.temperature === 'number') {
          bin.temperature = parseFloat(data.temperature.toFixed(1));
        }
        if (typeof data.humidity === 'number') {
          bin.humidity = Math.round(data.humidity);
        }

        // Gas / MQ Level mapping
        if (typeof data.mqValue === 'number') {
          if (data.mqValue > 400) bin.gasLevel = 'High';
          else if (data.mqValue > 250) bin.gasLevel = 'Warning';
          else if (data.mqValue > 100) bin.gasLevel = 'Moderate';
          else bin.gasLevel = 'Normal';
        }

        // Fill Level mapping
        if (data.full === true) {
          bin.fillLevel = Math.max(bin.fillLevel, 96);
          bin.status = 'Collection Required';
        } else if (typeof data.dustbinDistance === 'number' && data.dustbinDistance > 0 && data.dustbinDistance <= 100) {
          const computedFill = Math.min(100, Math.max(0, Math.round(100 - data.dustbinDistance)));
          bin.fillLevel = computedFill;
          if (computedFill >= 90) bin.status = 'Collection Required';
          else if (computedFill >= 80) bin.status = 'Almost Full';
          else bin.status = 'Healthy';
        }

        bin.lastUpdated = 'Live (Firebase RTDB)';
        bin.hardwareConnected = true;
      }
    }
  } catch (err) {
    firebaseSyncStatus = 'error';
  }
}

// Background sync interval (every 4 seconds)
setInterval(syncFirebaseTelemetry, 4000);
syncFirebaseTelemetry();

// ----------------------------------------------------
// API ROUTES
// ----------------------------------------------------

// Firebase RTDB Live Telemetry Endpoint
app.get('/api/iot/firebase/telemetry', (req, res) => {
  res.json({
    status: firebaseSyncStatus,
    databaseUrl: FIREBASE_RTDB_URL,
    lastSync: lastFirebaseSyncTime,
    telemetry: latestFirebaseTelemetry,
  });
});

app.post('/api/iot/firebase/sync', async (req, res) => {
  await syncFirebaseTelemetry();
  res.json({
    success: true,
    status: firebaseSyncStatus,
    telemetry: latestFirebaseTelemetry,
  });
});

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    service: 'GreenPoints IoT & Cloud Core',
    timestamp: new Date().toISOString(),
    uptimeSeconds: process.uptime(),
    activeBins: db.bins.length,
    usersCount: 50420,
  });
});

// User Profile
app.get('/api/user', (req, res) => {
  res.json(db.user);
});

app.put('/api/user', (req, res) => {
  db.user = { ...db.user, ...req.body };
  saveDB();
  res.json({ success: true, user: db.user });
});

// Upload User Avatar
app.post('/api/user/avatar', upload.single('avatar'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No image file uploaded' });
  }
  const publicUrl = `http://localhost:${PORT}/uploads/${req.file.filename}`;
  db.user.avatar = publicUrl;
  saveDB();
  res.json({ success: true, avatarUrl: publicUrl });
});

// Smart Bins
app.get('/api/bins', (req, res) => {
  res.json(db.bins);
});

app.get('/api/bins/:id', (req, res) => {
  const bin = db.bins.find((b) => b.id === req.params.id || b.code === req.params.id);
  if (!bin) return res.status(404).json({ error: 'Bin not found' });
  res.json(bin);
});

// IoT Telemetry Mutation
app.put('/api/bins/:id/telemetry', (req, res) => {
  const binIndex = db.bins.findIndex((b) => b.id === req.params.id || b.code === req.params.id);
  if (binIndex === -1) return res.status(404).json({ error: 'Bin not found' });

  const currentBin = db.bins[binIndex];
  const updates = req.body;
  const nextFill = updates.fillLevel !== undefined ? updates.fillLevel : currentBin.fillLevel;

  let computedStatus = updates.status || currentBin.status;
  if (nextFill >= 90) computedStatus = 'Collection Required';
  else if (nextFill >= 80) computedStatus = 'Almost Full';
  else if (computedStatus !== 'Offline') computedStatus = 'Healthy';

  db.bins[binIndex] = {
    ...currentBin,
    ...updates,
    status: computedStatus,
    lastUpdated: 'Just now',
  };
  saveDB();
  res.json({ success: true, bin: db.bins[binIndex] });
});

// Add Smart Bin
app.post('/api/bins', (req, res) => {
  const newBin = {
    id: `bin-${Date.now()}`,
    code: req.body.code || `GP-${db.bins.length + 101}`,
    name: req.body.name || 'New Smart Node',
    locationName: req.body.locationName || 'Bengaluru Metro Hub',
    lat: req.body.lat || 12.9716,
    lng: req.body.lng || 77.5946,
    fillLevel: 10,
    gasLevel: 'Normal',
    temperature: 25,
    humidity: 60,
    battery: 95,
    status: 'Healthy',
    lastUpdated: 'Just now',
    solarPowerWatts: 50,
    totalCollectedKg: 0,
    installedDate: new Date().toISOString().split('T')[0],
  };
  db.bins.unshift(newBin);
  saveDB();
  res.json({ success: true, bin: newBin });
});

// AI Waste Verification Endpoint
app.post('/api/scan/verify', upload.single('wasteImage'), (req, res) => {
  const itemName = req.body.itemName || 'Bisleri Mineral Water Bottle (500ml)';
  const category = req.body.category || 'Plastic';
  const weightKg = parseFloat(req.body.weightKg || '0.05');
  const co2Offset = parseFloat((weightKg * 4).toFixed(2));
  const points = Math.round(weightKg * 1000) || 50;

  const imageUrl = req.file
    ? `http://localhost:${PORT}/uploads/${req.file.filename}`
    : req.body.imageUrl || 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=600&q=80';

  const verificationResult = {
    verified: true,
    confidence: 96 + Math.floor(Math.random() * 4),
    itemName,
    category,
    material: category === 'Plastic' ? 'Polyethylene Terephthalate (PET #1)' : 'Recyclable Alloy',
    weightKg,
    pointsEarned: points,
    co2OffsetKg: co2Offset,
    imageUrl,
    recommendedBinSlot: `${category.toUpperCase()} COMPARTMENT`,
  };

  res.json(verificationResult);
});

// Earn Points & Record Waste Transaction
app.post('/api/wallet/earn', (req, res) => {
  const { points, xp, wasteKg, co2Kg, category, itemName, binCode } = req.body;

  db.user.greenPoints += points;
  db.user.xp += xp || points;
  db.user.totalWasteRecycledKg = parseFloat((db.user.totalWasteRecycledKg + (wasteKg || 0.05)).toFixed(2));
  db.user.totalCo2SavedKg = parseFloat((db.user.totalCo2SavedKg + (co2Kg || 0.2)).toFixed(2));
  db.user.itemsRecycledCount += 1;

  if (db.user.xp >= 1200 && db.user.level < 5) {
    db.user.level = 5;
    db.user.rankTitle = 'Planet Guardian';
  }

  const record = {
    id: `wr-${Date.now()}`,
    userId: db.user.id,
    binCode: binCode || 'GP-101',
    category: category || 'Plastic',
    itemName: itemName || 'Recycled Bottle',
    weightKg: wasteKg || 0.05,
    pointsEarned: points,
    co2SavedKg: co2Kg || 0.2,
    timestamp: 'Just now',
    verificationConfidence: 96,
  };

  db.wasteRecords.unshift(record);
  saveDB();

    res.json({
      success: true,
      user: db.user,
      record,
    });
  });

  // ----------------------------------------------------
  // SMART WASTE DISPOSAL & REWARD VERIFICATION ENGINE
  // ----------------------------------------------------

  // 1. Get User 2-Hour Cooldown Status
  app.get('/api/disposal/cooldown/:userId', (req, res) => {
    const cooldownMinutes = db.rewardConfig?.cooldownMinutes || 120;
    const cooldownMs = cooldownMinutes * 60 * 1000;
    const lastRewardTime = db.user.lastRewardAt ? new Date(db.user.lastRewardAt).getTime() : 0;
    const elapsed = Date.now() - lastRewardTime;

    if (lastRewardTime > 0 && elapsed < cooldownMs) {
      const remainingSeconds = Math.ceil((cooldownMs - elapsed) / 1000);
      const nextRewardAt = new Date(lastRewardTime + cooldownMs).toISOString();
      return res.json({
        isEligible: false,
        remainingSeconds,
        nextRewardAt,
        lastRewardAt: db.user.lastRewardAt,
        cooldownMinutes,
        message: `Reward cooldown active. You can earn your next Green Points reward in ${Math.ceil(remainingSeconds / 60)} minutes.`,
      });
    }

    res.json({
      isEligible: true,
      remainingSeconds: 0,
      nextRewardAt: null,
      lastRewardAt: db.user.lastRewardAt,
      cooldownMinutes,
      message: 'Eligible for reward disposal',
    });
  });

  // 2. Start a Disposal Session (Method A: QR Scan, Method B: Proximity)
  app.post('/api/disposal/session/start', (req, res) => {
    const { binCode, binId, method, userCoords } = req.body;

    // Validate Bin & Extract Code from QR token, deep link, or raw string
    let rawInput = (binCode || binId || 'GP-101').toString().trim();
    if (rawInput.includes('bin=')) {
      const match = rawInput.match(/bin=([a-zA-Z0-9-]+)/i);
      if (match) rawInput = match[1];
    } else if (rawInput.includes('/')) {
      const segments = rawInput.split('/').filter(Boolean);
      rawInput = segments[segments.length - 1];
    }
    const targetCode = rawInput.toUpperCase();

    const bin = db.bins.find(
      (b) =>
        b.code?.toUpperCase() === targetCode ||
        b.id?.toUpperCase() === targetCode ||
        b.id?.toLowerCase() === targetCode.toLowerCase()
    );

    if (!bin) {
      db.failedVerificationEvents = (db.failedVerificationEvents || 0) + 1;
      saveDB();
      return res.status(404).json({
        error: 'QR_INVALID',
        message: 'This QR code is not associated with an authorized GreenPoints bin.',
      });
    }

    if (bin.authorized === false || bin.status === 'Offline') {
      db.failedVerificationEvents = (db.failedVerificationEvents || 0) + 1;
      saveDB();
      return res.status(403).json({
        error: 'UNAUTHORIZED_BIN',
        message: 'This bin is not currently authorized for GreenPoints rewards.',
      });
    }

    // 2-Hour Cooldown Server Check
    const cooldownMinutes = db.rewardConfig?.cooldownMinutes || 120;
    const cooldownMs = cooldownMinutes * 60 * 1000;
    const lastRewardTime = db.user.lastRewardAt ? new Date(db.user.lastRewardAt).getTime() : 0;
    const elapsed = Date.now() - lastRewardTime;

    if (lastRewardTime > 0 && elapsed < cooldownMs) {
      const remainingSeconds = Math.ceil((cooldownMs - elapsed) / 1000);
      const nextRewardAt = new Date(lastRewardTime + cooldownMs).toISOString();
      return res.status(429).json({
        error: 'COOLDOWN_ACTIVE',
        message: `You already earned a reward recently. Try again after the cooldown period.`,
        remainingSeconds,
        nextRewardAt,
      });
    }

    // Clear expired sessions for this user
    const now = Date.now();
    db.disposalSessions = (db.disposalSessions || []).filter(
      (s) => !(s.userId === db.user.id && s.status === 'PENDING_DEPOSIT' && s.expiresAt < now)
    );

    // Create short-lived disposal session (120 seconds expiry)
    const session = {
      id: `ds-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      userId: db.user.id,
      userName: db.user.name,
      binId: bin.id,
      binCode: bin.code,
      binName: bin.name,
      qrToken: `qrt-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      verificationMethod: method === 'PROXIMITY' ? 'PROXIMITY' : 'QR_SCAN',
      userCoords: userCoords || null,
      createdAt: now,
      expiresAt: now + 120 * 1000, // 120 seconds to deposit waste
      status: 'PENDING_DEPOSIT',
      matchedEventId: null,
    };

    db.disposalSessions.unshift(session);
    saveDB();

    res.json({
      success: true,
      session,
      bin: {
        id: bin.id,
        code: bin.code,
        name: bin.name,
        locationName: bin.locationName,
        status: bin.status,
      },
    });
  });

  // 3. Smart Bin Sensor Event Ingest (IoT Hardware / Simulator / Firebase Hook)
  app.post('/api/disposal/sensor-event', (req, res) => {
    const { binId, binCode, eventType, eventId, weightKg, category, rawData } = req.body;

    const targetCode = (binCode || binId || 'GP-101').toUpperCase();
    const bin = db.bins.find(
      (b) => b.code?.toUpperCase() === targetCode || b.id === binId || b.id === targetCode.toLowerCase()
    );

    if (!bin) {
      return res.status(404).json({ error: 'Bin not found' });
    }

    bin.lastSensorEvent = 'Just now';

    const event = {
      id: eventId || `se-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      binId: bin.id,
      binCode: bin.code,
      eventType: eventType || 'WASTE_DETECTED',
      timestamp: Date.now(),
      isoTime: new Date().toISOString(),
      weightKg: typeof weightKg === 'number' ? weightKg : 0.08,
      category: category || 'Plastic',
      processed: false,
      rawData: rawData || null,
    };

    db.sensorEvents = db.sensorEvents || [];
    db.sensorEvents.unshift(event);
    if (db.sensorEvents.length > 100) db.sensorEvents = db.sensorEvents.slice(0, 100);

    saveDB();

    res.json({
      success: true,
      event,
    });
  });

  // 4. Verify Disposal & Issue Points (Anti-Fraud & Cooldown Lock)
  app.post('/api/disposal/verify', (req, res) => {
    const { sessionId, sensorEventId, category } = req.body;

    // 1. Session verification
    const session = (db.disposalSessions || []).find((s) => s.id === sessionId);
    if (!session) {
      db.failedVerificationEvents = (db.failedVerificationEvents || 0) + 1;
      saveDB();
      return res.status(404).json({
        error: 'SESSION_NOT_FOUND',
        message: 'Disposal session not found or has expired. Please rescan the bin QR code.',
      });
    }

    // 2. Check if session already used
    if (session.status === 'VERIFIED') {
      return res.status(400).json({
        error: 'DUPLICATE_EVENT',
        message: 'This disposal event has already been processed.',
      });
    }

    // 3. Check Session Timeout
    const now = Date.now();
    if (now > session.expiresAt) {
      session.status = 'EXPIRED';
      db.failedVerificationEvents = (db.failedVerificationEvents || 0) + 1;
      saveDB();
      return res.status(400).json({
        error: 'SENSOR_TIMEOUT',
        message: "We couldn't verify the disposal. Please try again.",
      });
    }

    // 4. Match Sensor Event
    // Look for sensorEventId, or find latest unprocessed sensor event for this bin in window [session.createdAt - 5000, session.expiresAt]
    let matchingEvent = null;
    if (sensorEventId) {
      matchingEvent = (db.sensorEvents || []).find((e) => e.id === sensorEventId);
    } else {
      matchingEvent = (db.sensorEvents || []).find(
        (e) =>
          (e.binId === session.binId || e.binCode === session.binCode) &&
          !e.processed &&
          e.timestamp >= session.createdAt - 5000 &&
          e.timestamp <= session.expiresAt
      );
    }

    if (!matchingEvent) {
      return res.status(400).json({
        error: 'SENSOR_NOT_DETECTED',
        message: 'Waiting for waste detection... Please place your waste inside the bin.',
      });
    }

    // 5. Anti-Fraud: Event Already Processed Check
    if (matchingEvent.processed) {
      db.failedVerificationEvents = (db.failedVerificationEvents || 0) + 1;
      saveDB();
      return res.status(400).json({
        error: 'DUPLICATE_EVENT',
        message: 'This disposal event has already been processed.',
      });
    }

    // 6. Anti-Fraud: 2-Hour Cooldown Server Lock
    const cooldownMinutes = db.rewardConfig?.cooldownMinutes || 120;
    const cooldownMs = cooldownMinutes * 60 * 1000;
    const lastRewardTime = db.user.lastRewardAt ? new Date(db.user.lastRewardAt).getTime() : 0;
    const elapsed = now - lastRewardTime;

    if (lastRewardTime > 0 && elapsed < cooldownMs) {
      session.status = 'COOLDOWN_BLOCKED';
      db.failedVerificationEvents = (db.failedVerificationEvents || 0) + 1;
      saveDB();
      const remainingSeconds = Math.ceil((cooldownMs - elapsed) / 1000);
      return res.status(429).json({
        error: 'COOLDOWN_ACTIVE',
        message: 'You already earned a reward recently. Try again after the cooldown period.',
        remainingSeconds,
        nextRewardAt: new Date(lastRewardTime + cooldownMs).toISOString(),
      });
    }

    // 7. Calculate Points from Config
    const selectedCategory = category || matchingEvent.category || 'Plastic';
    const pointsAwarded =
      db.rewardConfig?.categories?.[selectedCategory] ||
      db.rewardConfig?.defaultPoints ||
      25;

    // 8. Atomic Database Updates
    matchingEvent.processed = true;
    session.status = 'VERIFIED';
    session.matchedEventId = matchingEvent.id;
    session.verifiedAt = now;

    db.user.greenPoints += pointsAwarded;
    db.user.xp += pointsAwarded;
    db.user.totalDisposals = (db.user.totalDisposals || 0) + 1;
    db.user.totalWasteRecycledKg = parseFloat(
      ((db.user.totalWasteRecycledKg || 0) + (matchingEvent.weightKg || 0.08)).toFixed(2)
    );
    db.user.itemsRecycledCount = (db.user.itemsRecycledCount || 0) + 1;
    db.user.lastRewardAt = new Date().toISOString();

    // Update target bin metrics
    const targetBin = db.bins.find((b) => b.id === session.binId);
    if (targetBin) {
      targetBin.disposalsToday = (targetBin.disposalsToday || 0) + 1;
      targetBin.pointsDistributedToday = (targetBin.pointsDistributedToday || 0) + pointsAwarded;
      targetBin.lastSensorEvent = 'Just now';
    }

    const nextEligibleAt = new Date(now + cooldownMs).toISOString();

    const transaction = {
      id: `GP-${Math.floor(100000 + Math.random() * 900000)}`,
      userId: db.user.id,
      userName: db.user.name,
      binId: session.binId,
      binCode: session.binCode,
      binName: session.binName,
      sensorEventId: matchingEvent.id,
      points: pointsAwarded,
      category: selectedCategory,
      verificationMethod: session.verificationMethod === 'PROXIMITY' ? 'Proximity + Sensor' : 'QR + Sensor',
      status: 'VERIFIED',
      createdAt: new Date().toISOString(),
      nextEligibleAt,
    };

    db.rewardTransactions = db.rewardTransactions || [];
    db.rewardTransactions.unshift(transaction);
    if (db.rewardTransactions.length > 200) db.rewardTransactions = db.rewardTransactions.slice(0, 200);

    saveDB();

    res.json({
      success: true,
      pointsAwarded,
      transaction,
      user: db.user,
      nextEligibleAt,
      remainingCooldownSeconds: cooldownMinutes * 60,
    });
  });

  // 5. Get Reward Transactions History
  app.get('/api/disposal/transactions', (req, res) => {
    res.json({
      transactions: db.rewardTransactions || [],
      total: (db.rewardTransactions || []).length,
    });
  });

  // 6. Get Reward Configurations
  app.get('/api/disposal/config', (req, res) => {
    res.json(db.rewardConfig || defaultData.rewardConfig);
  });

  // 7. Update Reward Configurations (Admin)
  app.put('/api/admin/disposal/config', (req, res) => {
    db.rewardConfig = {
      ...db.rewardConfig,
      ...req.body,
    };
    saveDB();
    res.json({
      success: true,
      config: db.rewardConfig,
    });
  });

  // 8. Admin Smart Bin Operator Dashboard Metrics
  app.get('/api/admin/disposal/stats', (req, res) => {
    const totalBins = db.bins.length;
    const onlineBins = db.bins.filter((b) => b.status !== 'Offline').length;
    const offlineBins = db.bins.filter((b) => b.status === 'Offline').length;
    const wasteEvents = (db.sensorEvents || []).length;
    const verifiedDisposals = (db.rewardTransactions || []).length;
    const failedEvents = db.failedVerificationEvents || 0;
    const pointsDistributed = (db.rewardTransactions || []).reduce(
      (acc, t) => acc + (t.points || 0),
      0
    );

    res.json({
      totalBins,
      onlineBins,
      offlineBins,
      wasteEvents,
      verifiedDisposals,
      failedEvents,
      pointsDistributed,
      rewardConfig: db.rewardConfig,
      recentSensorEvents: (db.sensorEvents || []).slice(0, 15),
      recentTransactions: (db.rewardTransactions || []).slice(0, 15),
      bins: db.bins.map((b) => ({
        id: b.id,
        code: b.code,
        name: b.name,
        qrCode: b.qrCode || b.code,
        status: b.status,
        locationName: b.locationName,
        fillLevel: b.fillLevel,
        lastSensorEvent: b.lastSensorEvent,
        disposalsToday: b.disposalsToday || 0,
        pointsDistributedToday: b.pointsDistributedToday || 0,
        authorized: b.authorized !== false,
      })),
    });
  });

// Route Optimizer (Multi-Factor Urgency TSP Greedy Nearest Neighbor)
app.post('/api/route/optimize', (req, res) => {
  const startLat = typeof req.body.startLat === 'number' ? req.body.startLat : 12.9716;
  const startLng = typeof req.body.startLng === 'number' ? req.body.startLng : 77.5946;

  // By default collect RED bins (>=80% or collection required or toxic gas) and YELLOW bins (>=50%)
  const binsToCollect = req.body.bins || db.bins.filter(
    (b) => b.fillLevel >= 50 || b.status === 'Collection Required' || b.gasLevel === 'High' || b.gasLevel === 'Warning'
  );

  let currentLat = startLat;
  let currentLng = startLng;
  const unvisited = [...binsToCollect];
  const stops = [];
  const routeCoordinates = [[startLat, startLng]];
  let totalDistanceKm = 0;

  const toxicBins = binsToCollect.filter((b) => b.gasLevel === 'High' || b.gasLevel === 'Warning');

  while (unvisited.length > 0) {
    let nearestIdx = 0;
    let minCost = Infinity;

    for (let i = 0; i < unvisited.length; i++) {
      const b = unvisited[i];
      const dLat = (b.lat - currentLat) * (Math.PI / 180);
      const dLon = (b.lng - currentLng) * (Math.PI / 180);
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(currentLat * (Math.PI / 180)) * Math.cos(b.lat * (Math.PI / 180)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
      const dist = 6371 * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));

      // Urgency weighting: Toxic gas alerts get extreme urgency (0.25x cost), followed by >=90% fill
      let urgencyMultiplier = 1.0;
      if (b.gasLevel === 'High' || b.gasLevel === 'Warning') {
        urgencyMultiplier = 0.25;
      } else if (b.fillLevel >= 90) {
        urgencyMultiplier = 0.5;
      } else if (b.fillLevel >= 80) {
        urgencyMultiplier = 0.75;
      } else if (b.fillLevel >= 50) {
        urgencyMultiplier = 0.95;
      }

      const cost = dist * urgencyMultiplier;
      if (cost < minCost) {
        minCost = cost;
        nearestIdx = i;
      }
    }

    const nextBin = unvisited.splice(nearestIdx, 1)[0];
    const dLat = (nextBin.lat - currentLat) * (Math.PI / 180);
    const dLon = (nextBin.lng - currentLng) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(currentLat * (Math.PI / 180)) * Math.cos(nextBin.lat * (Math.PI / 180)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const stepDist = 6371 * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));

    totalDistanceKm += stepDist;
    currentLat = nextBin.lat;
    currentLng = nextBin.lng;
    routeCoordinates.push([nextBin.lat, nextBin.lng]);

    const isToxic = nextBin.gasLevel === 'High' || nextBin.gasLevel === 'Warning';
    const isCritical = nextBin.fillLevel >= 80 || nextBin.status === 'Collection Required';
    const category = isToxic || isCritical ? 'RED' : nextBin.fillLevel >= 50 ? 'YELLOW' : 'GREEN';

    stops.push({
      order: stops.length + 1,
      bin: nextBin,
      distanceFromPrevKm: parseFloat(stepDist.toFixed(2)),
      cumulativeDistanceKm: parseFloat(totalDistanceKm.toFixed(2)),
      category,
      isToxicGas: isToxic,
    });
  }

  const fuelSavedLiters = parseFloat((totalDistanceKm * 0.35).toFixed(1));
  const co2PreventedKg = parseFloat((fuelSavedLiters * 2.68).toFixed(1));

  res.json({
    stops,
    totalDistanceKm: parseFloat(totalDistanceKm.toFixed(2)),
    fuelSavedLiters,
    co2PreventedKg,
    estimatedMinutes: Math.round(totalDistanceKm * 3.5 + stops.length * 5),
    toxicGasAlertCount: toxicBins.length,
    toxicGasBins: toxicBins,
    routeCoordinates,
  });
});

// Citizen Shortest Path: Nearest Non-Full & Non-Toxic Safe Dustbin
app.post('/api/route/nearest-safe-bin', (req, res) => {
  const userLat = typeof req.body.userLat === 'number' ? req.body.userLat : 12.9716;
  const userLng = typeof req.body.userLng === 'number' ? req.body.userLng : 77.5946;

  // Filter strictly safe and non-full bins (<80% fill and gas normal/moderate)
  const safeBins = db.bins.filter(
    (b) => b.status !== 'Offline' && b.fillLevel < 80 && b.gasLevel !== 'High' && b.gasLevel !== 'Warning'
  );

  const candidatePool = safeBins.length > 0 ? safeBins : db.bins;

  let nearestBin = candidatePool[0];
  let minDistance = Infinity;

  for (const b of candidatePool) {
    const dLat = (b.lat - userLat) * (Math.PI / 180);
    const dLon = (b.lng - userLng) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(userLat * (Math.PI / 180)) * Math.cos(b.lat * (Math.PI / 180)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const dist = 6371 * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));

    if (dist < minDistance) {
      minDistance = dist;
      nearestBin = b;
    }
  }

  const distanceKm = parseFloat(minDistance.toFixed(2));
  const distanceMeters = Math.round(minDistance * 1000);
  const walkingMinutes = Math.max(1, Math.round((minDistance / 4.8) * 60));

  res.json({
    bin: nearestBin,
    distanceKm,
    distanceMeters,
    walkingMinutes,
    userLocation: [userLat, userLng],
    binLocation: [nearestBin.lat, nearestBin.lng],
    routeCoordinates: [[userLat, userLng], [nearestBin.lat, nearestBin.lng]],
    statusLabel: nearestBin.fillLevel < 50 ? '🟢 Empty & Ready' : '🟡 Accepting Waste',
  });
});

// Admin Stats
app.get('/api/admin/stats', (req, res) => {
  res.json({
    totalUsers: 50420,
    activeBins: db.bins.length,
    wasteRecycledKg: 320000 + db.user.totalWasteRecycledKg,
    gpDistributed: 2400000 + db.user.greenPoints,
    co2PreventedKg: 124000 + db.user.totalCo2SavedKg,
    criticalBinsCount: db.bins.filter((b) => b.status === 'Collection Required').length,
  });
});

// Production Static Serving & SPA Client Routing Fallback
const distDir = path.resolve(__dirname, '../dist');
const indexHtmlPath = path.resolve(distDir, 'index.html');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.use((req, res) => {
    res.sendFile('index.html', { root: distDir });
  });
}

app.listen(PORT, () => {
  console.log(`🌱 GreenPoints Production Host Server listening on http://localhost:${PORT}`);
});