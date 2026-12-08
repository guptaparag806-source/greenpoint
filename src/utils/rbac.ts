import { UserRole, SmartBin } from '../types';

/**
 * Role-Based Access Control (RBAC) Specification
 * 
 * Public User / Registered Citizen ('User'):
 *  - High-level friendly status (Available, Almost Full, Full)
 *  - Location & directions
 *  - GreenPoints earned
 *  - Simple safety messages only
 *  - NO raw sensor values, NO gas PPM, NO battery voltage, NO technical curves.
 * 
 * Waste Collector ('Collector'):
 *  - Bins requiring collection
 *  - 1-click Mark as Collected
 *  - Collection routes & history
 * 
 * Municipal Operator ('Operator'):
 *  - Full real-time condition monitoring
 *  - Gas spectrometry & thermal fire safety
 *  - Sensor health & abnormal condition alerts
 *  - Collection dispatching & overflow frequency analysis
 * 
 * Administrator ('Admin' | 'Super Admin'):
 *  - Full system access, hardware provisioning, user management, and audit logs.
 */

export function canViewRawTelemetry(role?: UserRole): boolean {
  if (!role) return false;
  return role === 'Operator' || role === 'Admin' || role === 'Super Admin';
}

export function canManageCollection(role?: UserRole): boolean {
  if (!role) return false;
  return role === 'Collector' || role === 'Operator' || role === 'Admin' || role === 'Super Admin';
}

export function canManageHardware(role?: UserRole): boolean {
  if (!role) return false;
  return role === 'Operator' || role === 'Admin' || role === 'Super Admin';
}

export function isAuthorizedStaff(role?: UserRole): boolean {
  if (!role) return false;
  return role === 'Collector' || role === 'Operator' || role === 'Admin' || role === 'Super Admin';
}

export interface PublicBinInfo {
  binStatus: 'Available' | 'Almost Full' | 'Full' | 'Under Maintenance';
  statusColor: string; // Tailwind color class
  statusBg: string;
  collectionStatus: 'Completed (Clean)' | 'Scheduled Today' | 'Collection Required';
  safetyMessage: string;
  isAvailableForDeposit: boolean;
  greenPointsAward: number;
}

/**
 * Maps raw sensor state into simplified, distraction-free, actionable information for public citizens.
 * UX Principle: "Keep users informed, not overwhelmed."
 */
export function getPublicBinInfo(bin: SmartBin, nearestAltBinCode?: string): PublicBinInfo {
  if (bin.status === 'Offline') {
    return {
      binStatus: 'Under Maintenance',
      statusColor: 'text-slate-900',
      statusBg: 'bg-slate-200 text-slate-950 border-2 border-slate-400 font-black',
      collectionStatus: 'Collection Required',
      safetyMessage: `🔧 This EcoStation is currently undergoing routine maintenance. Please use nearby ${nearestAltBinCode || 'EcoStation'} for disposal.`,
      isAvailableForDeposit: false,
      greenPointsAward: 0,
    };
  }

  if (bin.fillLevel >= 90 || bin.status === 'Collection Required') {
    return {
      binStatus: 'Full',
      statusColor: 'text-red-950',
      statusBg: 'bg-red-100 text-red-950 border-2 border-red-500 font-black',
      collectionStatus: 'Collection Required',
      safetyMessage: `🔴 Bin Full – Please use another nearby bin at ${nearestAltBinCode || 'Metro Station Plaza'} to claim your GreenPoints.`,
      isAvailableForDeposit: false,
      greenPointsAward: 50,
    };
  }

  if (bin.fillLevel >= 80 || bin.status === 'Almost Full') {
    return {
      binStatus: 'Almost Full',
      statusColor: 'text-amber-950',
      statusBg: 'bg-amber-100 text-amber-950 border-2 border-amber-500 font-black',
      collectionStatus: 'Scheduled Today',
      safetyMessage: '🟠 Bin filling up quickly. Municipal collection is scheduled for this afternoon.',
      isAvailableForDeposit: true,
      greenPointsAward: 50,
    };
  }

  return {
    binStatus: 'Available',
    statusColor: 'text-emerald-950',
    statusBg: 'bg-emerald-100 text-emerald-950 border-2 border-emerald-500 font-black',
    collectionStatus: 'Completed (Clean)',
    safetyMessage: '🟢 All clear – clean and ready for your dry recyclable plastics, paper & metals.',
    isAvailableForDeposit: true,
    greenPointsAward: 50,
  };
}

export interface AuthorizedBinCondition {
  fillBand: 'Empty' | 'Low' | 'Medium' | 'High' | 'Full';
  fillBandColor: string;
  gasCondition: 'Safe / Normal' | 'Elevated' | 'Hazardous Risk';
  gasRiskLevel: 'LOW' | 'MEDIUM' | 'CRITICAL';
  thermalCondition: 'Optimal' | 'Elevated' | 'Fire Hazard';
  abnormalConditionAlert: string | null;
  sensorHealth: {
    ultrasonic: 'Healthy' | 'Degraded' | 'Offline';
    gasMq: 'Healthy' | 'Degraded' | 'Offline';
    temperature: 'Healthy' | 'Degraded' | 'Offline';
    solarMppt: 'Healthy' | 'Degraded' | 'Offline';
    telemetryRadio: 'Healthy' | 'Degraded' | 'Offline';
  };
  collectionRecommended: boolean;
  collectionUrgent: boolean;
}

/**
 * Deep diagnostic assessment for Authorized Municipal Staff, Operators & Admins.
 */
export function getAuthorizedBinCondition(bin: SmartBin): AuthorizedBinCondition {
  const fill = bin.fillLevel;
  let fillBand: 'Empty' | 'Low' | 'Medium' | 'High' | 'Full' = 'Medium';
  let fillBandColor = 'text-emerald-950 bg-emerald-100 border-2 border-emerald-500 font-black';

  if (fill >= 90) {
    fillBand = 'Full';
    fillBandColor = 'text-red-950 bg-red-100 border-2 border-red-500 font-black';
  } else if (fill >= 80) {
    fillBand = 'High';
    fillBandColor = 'text-amber-950 bg-amber-100 border-2 border-amber-500 font-black';
  } else if (fill >= 50) {
    fillBand = 'Medium';
    fillBandColor = 'text-emerald-950 bg-emerald-100 border-2 border-emerald-500 font-black';
  } else if (fill >= 20) {
    fillBand = 'Low';
    fillBandColor = 'text-teal-950 bg-teal-100 border-2 border-teal-500 font-black';
  } else {
    fillBand = 'Empty';
    fillBandColor = 'text-blue-950 bg-blue-100 border-2 border-blue-500 font-black';
  }

  // Gas status
  let gasCondition: 'Safe / Normal' | 'Elevated' | 'Hazardous Risk' = 'Safe / Normal';
  let gasRiskLevel: 'LOW' | 'MEDIUM' | 'CRITICAL' = 'LOW';
  if (bin.gasLevel === 'Warning' || bin.gasLevel === 'High') {
    gasCondition = 'Hazardous Risk';
    gasRiskLevel = 'CRITICAL';
  } else if (bin.gasLevel === 'Moderate') {
    gasCondition = 'Elevated';
    gasRiskLevel = 'MEDIUM';
  }

  // Thermal & fire hazard
  const temp = bin.temperature || 26;
  let thermalCondition: 'Optimal' | 'Elevated' | 'Fire Hazard' = 'Optimal';
  if (temp > 45) {
    thermalCondition = 'Fire Hazard';
  } else if (temp > 35) {
    thermalCondition = 'Elevated';
  }

  // Abnormal conditions
  let abnormalConditionAlert: string | null = null;
  if (bin.status === 'Offline') {
    abnormalConditionAlert = 'Node heartbeat lost (>15 mins without telemetry ping)';
  } else if (thermalCondition === 'Fire Hazard') {
    abnormalConditionAlert = 'CRITICAL: Thermal runaway detected in chamber (>45°C)';
  } else if (gasRiskLevel === 'CRITICAL') {
    abnormalConditionAlert = 'ALERT: Elevated methane/VOC accumulation detected';
  } else if (bin.battery < 20) {
    abnormalConditionAlert = 'WARNING: Low solar MPPT battery reserve (<20%)';
  }

  const isOffline = bin.status === 'Offline';

  return {
    fillBand,
    fillBandColor,
    gasCondition,
    gasRiskLevel,
    thermalCondition,
    abnormalConditionAlert,
    sensorHealth: {
      ultrasonic: isOffline ? 'Offline' : 'Healthy',
      gasMq: isOffline ? 'Offline' : gasRiskLevel === 'CRITICAL' ? 'Degraded' : 'Healthy',
      temperature: isOffline ? 'Offline' : 'Healthy',
      solarMppt: isOffline ? 'Offline' : bin.battery < 15 ? 'Degraded' : 'Healthy',
      telemetryRadio: isOffline ? 'Offline' : 'Healthy',
    },
    collectionRecommended: fill >= 80,
    collectionUrgent: fill >= 90 || bin.status === 'Collection Required',
  };
}

export function getRoleBadge(role?: UserRole): {
  label: string;
  badgeBg: string;
  textColor: string;
  description: string;
} {
  switch (role) {
    case 'Super Admin':
    case 'Admin':
      return {
        label: 'System Administrator',
        badgeBg: 'bg-purple-100 border-2 border-purple-500',
        textColor: 'text-purple-950 font-black',
        description: 'Full Root Privileges • Municipal Infra Control',
      };
    case 'Operator':
      return {
        label: 'Municipal Operator',
        badgeBg: 'bg-blue-100 border-2 border-blue-500',
        textColor: 'text-blue-950 font-black',
        description: 'Authorized Monitoring • Telemetry & Safety Command',
      };
    case 'Collector':
      return {
        label: 'Waste Collector',
        badgeBg: 'bg-amber-100 border-2 border-amber-500',
        textColor: 'text-amber-950 font-black',
        description: 'Fleet Dispatch • Route Execution & Bin Clearing',
      };
    case 'NGO':
      return {
        label: 'Verified NGO Partner',
        badgeBg: 'bg-teal-100 border-2 border-teal-500',
        textColor: 'text-teal-950 font-black',
        description: 'Community Impact & Grants Auditor',
      };
    case 'User':
    default:
      return {
        label: 'Citizen Recycler',
        badgeBg: 'bg-emerald-100 border-2 border-emerald-500',
        textColor: 'text-emerald-950 font-black',
        description: 'Public User • Clean Distraction-Free Experience',
      };
  }
}
