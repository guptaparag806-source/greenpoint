import { SmartBin } from '../types';

export interface DetailedIoTSensorPacket {
  binId: string;
  binCode: string;
  timestamp: string;
  // 1. Ultrasonic / LiDAR Depth
  ultrasonicDistanceCm: number;
  maxBinDepthCm: number;
  calculatedFillPercent: number;
  // 2. Gas & Environmental Spectrometry
  methanePpm: number; // MQ-4
  ammoniaPpm: number; // MQ-135
  vocPpm: number;
  gasStatus: 'Normal' | 'Moderate' | 'Warning' | 'Hazardous Fire Risk';
  // 3. Ambient & Internal Climate
  internalTempC: number; // DHT22
  humidityRh: number;
  fireHazardRisk: 'Low' | 'Medium' | 'Critical';
  // 4. Power & Solar MPPT Harvesting
  solarIrradianceWatts: number;
  batteryPercent: number;
  batteryVoltageVolts: number;
  chargingState: 'Solar MPPT Fast Charge' | 'Trickle Float' | 'Night Discharging';
  // 5. Load Cell Weight Strain Gauge
  currentLoadKg: number;
  maxCapacityKg: number;
  // 6. Wireless Connectivity (LoRaWAN & 5G)
  networkProtocol: 'LoRaWAN 868MHz' | '5G NB-IoT Cellular';
  signalRssiDbm: number; // -65 to -115 dBm
  packetSuccessRate: number; // 99.8%
  gatewayLatencyMs: number;
}

/**
 * Generate high-precision hardware sensor packet from a smart bin node
 */
export function generateIoTSensorPacket(bin: SmartBin): DetailedIoTSensorPacket {
  const maxDepth = 120; // 120cm tall container
  const fill = bin.fillLevel;
  const ultrasonicDistance = parseFloat(((1 - fill / 100) * maxDepth).toFixed(1));

  // Determine gas levels based on fill & status
  let methane = 8 + Math.floor(fill * 0.45);
  let gasStatus: 'Normal' | 'Moderate' | 'Warning' | 'Hazardous Fire Risk' = 'Normal';
  if (fill >= 90 || bin.status === 'Collection Required') {
    methane = 54 + Math.floor(Math.random() * 18);
    gasStatus = 'Warning';
  } else if (fill >= 80) {
    methane = 28 + Math.floor(Math.random() * 8);
    gasStatus = 'Moderate';
  }

  const temp = bin.temperature || 26;
  const fireRisk = temp > 48 ? 'Critical' : temp > 35 ? 'Medium' : 'Low';
  const battery = bin.battery || 85;
  const batteryVolts = parseFloat((11.8 + (battery / 100) * 1.6).toFixed(2)); // 11.8V to 13.4V

  return {
    binId: bin.id,
    binCode: bin.code,
    timestamp: new Date().toLocaleTimeString(),
    ultrasonicDistanceCm: ultrasonicDistance,
    maxBinDepthCm: maxDepth,
    calculatedFillPercent: fill,
    methanePpm: methane,
    ammoniaPpm: parseFloat((methane * 0.35).toFixed(1)),
    vocPpm: parseFloat((methane * 0.6).toFixed(1)),
    gasStatus,
    internalTempC: temp,
    humidityRh: bin.humidity || 58,
    fireHazardRisk: fireRisk,
    solarIrradianceWatts: bin.solarPowerWatts || 45,
    batteryPercent: battery,
    batteryVoltageVolts: batteryVolts,
    chargingState:
      battery > 90
        ? 'Trickle Float'
        : bin.solarPowerWatts > 10
        ? 'Solar MPPT Fast Charge'
        : 'Night Discharging',
    currentLoadKg: parseFloat(((fill / 100) * 65).toFixed(1)), // Up to 65kg payload
    maxCapacityKg: 65,
    networkProtocol: 'LoRaWAN 868MHz',
    signalRssiDbm: -72 - Math.floor(Math.random() * 12),
    packetSuccessRate: 99.85,
    gatewayLatencyMs: 14 + Math.floor(Math.random() * 6),
  };
}