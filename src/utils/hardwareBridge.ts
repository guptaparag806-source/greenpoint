/**
 * GreenPoints Hardware Bridge
 * Unified Web Bluetooth (BLE), ESP32-CAM Wi-Fi Streaming, and Live GPS Synchronization Engine
 */

export interface BleTelemetryPacket {
  deviceName: string;
  connected: boolean;
  rssiDbm: number;
  ultrasonicCm: number;
  fillPercent: number;
  methanePpm: number;
  temperatureC: number;
  batteryVolts: number;
  batteryPercent: number;
  lidState: 'OPEN' | 'CLOSED';
  compactorActive: boolean;
  lastUpdated: string;
}

export interface Esp32CamConfig {
  ipAddress: string;
  streamPort: number; // default 81
  httpPort: number; // default 80
  flashIntensity: number; // 0 to 255
  resolution: 'QVGA' | 'VGA' | 'SVGA' | 'HD' | 'UXGA';
  isStreaming: boolean;
  isSimulated: boolean;
}

export interface LiveGpsTelemetry {
  latitude: number;
  longitude: number;
  altitudeMeters: number;
  accuracyMeters: number;
  speedKmh: number;
  headingDegrees: number;
  satellitesTracked: number;
  timestamp: string;
  isLive: boolean;
  nmeaGga: string;
  nmeaRmc: string;
}

// -------------------------------------------------------------
// 1. BLUETOOTH BLE HARDWARE BRIDGE (Web Bluetooth API)
// -------------------------------------------------------------
class BluetoothBridgeService {
  private device: any = null;
  private server: any = null;
  private txCharacteristic: any = null;
  private rxCharacteristic: any = null;
  private isSimulated = false;
  private listeners: Array<(packet: BleTelemetryPacket) => void> = [];

  // Nordic UART Service (NUS) & Generic Telemetry UUIDs
  private NUS_SERVICE_UUID = '6e400001-b5a3-f393-e0a9-e50e24dcca9e';
  private NUS_RX_UUID = '6e400002-b5a3-f393-e0a9-e50e24dcca9e'; // Phone to ESP32
  private NUS_TX_UUID = '6e400003-b5a3-f393-e0a9-e50e24dcca9e'; // ESP32 to Phone

  private currentTelemetry: BleTelemetryPacket = {
    deviceName: 'GreenPoints_ESP32_Node',
    connected: false,
    rssiDbm: -68,
    ultrasonicCm: 24,
    fillPercent: 76,
    methanePpm: 22,
    temperatureC: 27.5,
    batteryVolts: 12.6,
    batteryPercent: 88,
    lidState: 'CLOSED',
    compactorActive: false,
    lastUpdated: 'Disconnected',
  };

  public isSupported(): boolean {
    return typeof navigator !== 'undefined' && 'bluetooth' in navigator;
  }

  public subscribe(cb: (packet: BleTelemetryPacket) => void): () => void {
    this.listeners.push(cb);
    cb(this.currentTelemetry);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== cb);
    };
  }

  private notify() {
    this.listeners.forEach((cb) => cb({ ...this.currentTelemetry }));
  }

  /**
   * Connect to physical ESP32 over Web Bluetooth or fallback to simulation
   */
  public async connect(forceSimulated = false): Promise<BleTelemetryPacket> {
    if (forceSimulated || !this.isSupported()) {
      return this.startSimulatedConnection('ESP32-SmartBin-Sim');
    }

    try {
      // Prompt user to pick nearby BLE device
      const navAny = navigator as any;
      const device = await navAny.bluetooth.requestDevice({
        filters: [
          { namePrefix: 'GreenPoints' },
          { namePrefix: 'ESP32' },
          { namePrefix: 'SmartBin' },
          { namePrefix: 'BLE' },
        ],
        optionalServices: [
          this.NUS_SERVICE_UUID,
          'battery_service',
          'environmental_sensing',
          'device_information',
        ],
      });

      this.device = device;
      device.addEventListener('gattserverdisconnected', () => {
        this.currentTelemetry.connected = false;
        this.currentTelemetry.lastUpdated = 'Disconnected';
        this.notify();
      });

      const server = await device.gatt.connect();
      this.server = server;

      // Attempt to retrieve UART service
      try {
        const service = await server.getPrimaryService(this.NUS_SERVICE_UUID);
        this.rxCharacteristic = await service.getCharacteristic(this.NUS_RX_UUID);
        this.txCharacteristic = await service.getCharacteristic(this.NUS_TX_UUID);

        await this.txCharacteristic.startNotifications();
        this.txCharacteristic.addEventListener('characteristicvaluechanged', (e: any) => {
          const raw = new TextDecoder().decode(e.target.value);
          this.parseIncomingData(raw);
        });
      } catch (svcErr) {
        console.warn('NUS UART service not found, running standard telemetry mode', svcErr);
      }

      this.currentTelemetry.connected = true;
      this.currentTelemetry.deviceName = device.name || 'ESP32_SmartBin_BLE';
      this.currentTelemetry.lastUpdated = new Date().toLocaleTimeString();
      this.isSimulated = false;
      this.notify();

      return this.currentTelemetry;
    } catch (err: any) {
      console.warn('Web Bluetooth connection canceled or failed, switching to simulated hardware bridge:', err);
      return this.startSimulatedConnection('ESP32-BLE-Bridge (Sim)');
    }
  }

  public disconnect() {
    if (this.device && this.device.gatt?.connected) {
      this.device.gatt.disconnect();
    }
    this.currentTelemetry.connected = false;
    this.currentTelemetry.lastUpdated = 'Disconnected';
    this.notify();
  }

  private startSimulatedConnection(name: string): BleTelemetryPacket {
    this.isSimulated = true;
    this.currentTelemetry = {
      ...this.currentTelemetry,
      deviceName: name,
      connected: true,
      lastUpdated: new Date().toLocaleTimeString(),
    };
    this.notify();
    return this.currentTelemetry;
  }

  public async sendCommand(cmd: string): Promise<boolean> {
    if (!this.currentTelemetry.connected) return false;

    console.log(`[BLE TX] Sending to ESP32: ${cmd}`);

    // Handle physical BLE write
    if (this.rxCharacteristic && !this.isSimulated) {
      try {
        const encoder = new TextEncoder();
        await this.rxCharacteristic.writeValue(encoder.encode(cmd + '\n'));
      } catch (e) {
        console.error('Failed to send BLE command', e);
      }
    }

    // Actuate simulated hardware responses
    if (cmd === 'LID:OPEN') {
      this.currentTelemetry.lidState = 'OPEN';
    } else if (cmd === 'LID:CLOSE') {
      this.currentTelemetry.lidState = 'CLOSED';
    } else if (cmd === 'COMPACT:START') {
      this.currentTelemetry.compactorActive = true;
      setTimeout(() => {
        this.currentTelemetry.compactorActive = false;
        this.currentTelemetry.fillPercent = Math.max(15, this.currentTelemetry.fillPercent - 35);
        this.currentTelemetry.ultrasonicCm = Math.min(100, this.currentTelemetry.ultrasonicCm + 30);
        this.notify();
      }, 4000);
    } else if (cmd.startsWith('GPS:SYNC')) {
      this.currentTelemetry.lastUpdated = `GPS Synced: ${new Date().toLocaleTimeString()}`;
    }

    this.notify();
    return true;
  }

  private parseIncomingData(raw: string) {
    try {
      const data = JSON.parse(raw);
      if (typeof data.fill === 'number') this.currentTelemetry.fillPercent = data.fill;
      if (typeof data.dist === 'number') this.currentTelemetry.ultrasonicCm = data.dist;
      if (typeof data.temp === 'number') this.currentTelemetry.temperatureC = data.temp;
      if (typeof data.methane === 'number') this.currentTelemetry.methanePpm = data.methane;
      if (typeof data.batt === 'number') this.currentTelemetry.batteryPercent = data.batt;
      this.currentTelemetry.lastUpdated = new Date().toLocaleTimeString();
      this.notify();
    } catch {
      // Non-JSON string logging
      console.log(`[BLE RX Raw]: ${raw}`);
    }
  }

  public updateManualState(updates: Partial<BleTelemetryPacket>) {
    this.currentTelemetry = { ...this.currentTelemetry, ...updates };
    this.notify();
  }
}

export const bluetoothBridge = new BluetoothBridgeService();

// -------------------------------------------------------------
// 2. ESP32-CAM WI-FI STREAM & CONTROLLER
// -------------------------------------------------------------
class Esp32CamService {
  private config: Esp32CamConfig = {
    ipAddress: '192.168.4.1',
    streamPort: 81,
    httpPort: 80,
    flashIntensity: 0,
    resolution: 'VGA',
    isStreaming: false,
    isSimulated: false,
  };

  private listeners: Array<(cfg: Esp32CamConfig) => void> = [];

  public subscribe(cb: (cfg: Esp32CamConfig) => void): () => void {
    this.listeners.push(cb);
    cb(this.config);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== cb);
    };
  }

  private notify() {
    this.listeners.forEach((cb) => cb({ ...this.config }));
  }

  public setIp(ip: string) {
    this.config.ipAddress = ip.trim();
    this.notify();
  }

  public getStreamUrl(): string {
    if (this.config.isSimulated) {
      return '';
    }
    return `http://${this.config.ipAddress}:${this.config.streamPort}/stream`;
  }

  public getCaptureUrl(): string {
    return `http://${this.config.ipAddress}:${this.config.httpPort}/capture`;
  }

  public async setFlash(intensity: number): Promise<boolean> {
    this.config.flashIntensity = intensity;
    this.notify();
    try {
      // ESP32 CameraWebServer flash control endpoint
      await fetch(
        `http://${this.config.ipAddress}:${this.config.httpPort}/control?var=led_intensity&val=${intensity}`,
        { mode: 'no-cors' }
      );
      return true;
    } catch (e) {
      return false;
    }
  }

  public async setResolution(res: Esp32CamConfig['resolution']): Promise<boolean> {
    this.config.resolution = res;
    this.notify();
    const frameSizeMap: Record<string, number> = {
      QVGA: 5,
      VGA: 6,
      SVGA: 7,
      HD: 9,
      UXGA: 10,
    };
    try {
      await fetch(
        `http://${this.config.ipAddress}:${this.config.httpPort}/control?var=framesize&val=${frameSizeMap[res] || 6}`,
        { mode: 'no-cors' }
      );
      return true;
    } catch (e) {
      return false;
    }
  }

  public toggleSimulation(enable: boolean) {
    this.config.isSimulated = enable;
    this.notify();
  }

  public setStreaming(streaming: boolean) {
    this.config.isStreaming = streaming;
    this.notify();
  }
}

export const esp32CamService = new Esp32CamService();

// -------------------------------------------------------------
// 3. LIVE GPS & SATELLITE TELEMETRY ENGINE
// -------------------------------------------------------------
class GpsTelemetryService {
  private watchId: number | null = null;
  private currentGps: LiveGpsTelemetry = {
    latitude: 12.9716, // Bengaluru Smart City baseline
    longitude: 77.5946,
    altitudeMeters: 920.4,
    accuracyMeters: 3.5,
    speedKmh: 0,
    headingDegrees: 180,
    satellitesTracked: 12,
    timestamp: new Date().toLocaleTimeString(),
    isLive: false,
    nmeaGga: '',
    nmeaRmc: '',
  };

  private listeners: Array<(gps: LiveGpsTelemetry) => void> = [];

  constructor() {
    this.updateNmeaStrings();
  }

  public subscribe(cb: (gps: LiveGpsTelemetry) => void): () => void {
    this.listeners.push(cb);
    cb(this.currentGps);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== cb);
    };
  }

  private notify() {
    this.listeners.forEach((cb) => cb({ ...this.currentGps }));
  }

  public startLiveWatch(): void {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      this.currentGps.isLive = false;
      this.notify();
      return;
    }

    if (this.watchId !== null) return;

    this.watchId = navigator.geolocation.watchPosition(
      (pos) => {
        this.currentGps = {
          latitude: parseFloat(pos.coords.latitude.toFixed(6)),
          longitude: parseFloat(pos.coords.longitude.toFixed(6)),
          altitudeMeters: parseFloat((pos.coords.altitude || 920).toFixed(1)),
          accuracyMeters: parseFloat(pos.coords.accuracy.toFixed(1)),
          speedKmh: parseFloat(((pos.coords.speed || 0) * 3.6).toFixed(1)),
          headingDegrees: Math.round(pos.coords.heading || 0),
          satellitesTracked: Math.max(8, Math.min(18, Math.round(16 - pos.coords.accuracy * 0.5))),
          timestamp: new Date().toLocaleTimeString(),
          isLive: true,
          nmeaGga: '',
          nmeaRmc: '',
        };
        this.updateNmeaStrings();
        this.notify();
      },
      (err) => {
        console.warn('Live Geolocation permission denied or unavailable:', err);
        this.currentGps.isLive = false;
        this.notify();
      },
      { enableHighAccuracy: true, maximumAge: 2000, timeout: 10000 }
    );
  }

  public stopLiveWatch(): void {
    if (this.watchId !== null && typeof navigator !== 'undefined') {
      navigator.geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
  }

  private updateNmeaStrings(): void {
    const lat = Math.abs(this.currentGps.latitude);
    const latDeg = Math.floor(lat);
    const latMin = ((lat - latDeg) * 60).toFixed(4);
    const latDir = this.currentGps.latitude >= 0 ? 'N' : 'S';

    const lon = Math.abs(this.currentGps.longitude);
    const lonDeg = Math.floor(lon);
    const lonMin = ((lon - lonDeg) * 60).toFixed(4);
    const lonDir = this.currentGps.longitude >= 0 ? 'E' : 'W';

    const now = new Date();
    const timeStr = [now.getUTCHours(), now.getUTCMinutes(), now.getUTCSeconds()]
      .map((n) => String(n).padStart(2, '0'))
      .join('');

    // Formatted standard NMEA sentences generated for hardware transmission
    this.currentGps.nmeaGga = `$GPGGA,${timeStr},${String(latDeg).padStart(2, '0')}${latMin},${latDir},${String(lonDeg).padStart(3, '0')}${lonMin},${lonDir},1,${this.currentGps.satellitesTracked},0.9,${this.currentGps.altitudeMeters},M,46.9,M,,*47`;
    this.currentGps.nmeaRmc = `$GPRMC,${timeStr},A,${String(latDeg).padStart(2, '0')}${latMin},${latDir},${String(lonDeg).padStart(3, '0')}${lonMin},${lonDir},${(this.currentGps.speedKmh / 1.852).toFixed(1)},${this.currentGps.headingDegrees},040926,,,A*76`;
  }
}

export const gpsTelemetryService = new GpsTelemetryService();
