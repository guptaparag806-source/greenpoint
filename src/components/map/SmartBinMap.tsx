import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { SmartBin, BinStatus } from '../../types';
import { useEcoStore } from '../../store/useEcoStore';
import { useLiveLocation } from '../../hooks/useLiveLocation';
import { Link } from 'react-router-dom';
import {
  Activity,
  BatteryCharging,
  Thermometer,
  Droplets,
  Zap,
  Navigation,
  AlertTriangle,
  Radio,
  ExternalLink,
  Locate,
  CheckCircle2,
  RefreshCw,
  MapPin,
  Key,
  Layers,
  Settings,
  X,
  Sparkles,
  ShieldCheck,
  Globe,
  Truck,
  Flame,
  Footprints,
  Fuel,
  Clock,
  ShieldAlert
} from 'lucide-react';
import { soundEffects } from '../../utils/audio';
import {
  classifyBinUrgency,
  optimizeCollectionRoute,
  findNearestUsableBin,
  calculateDistanceKm,
  getBinsSortedByDistance,
  formatDistance,
  BinUrgencyReport,
  NearestSafeBinResult,
  OptimizedRoutePlan,
  BinWithDistance
} from '../../utils/routeOptimizer';

interface SmartBinMapProps {
  bins?: SmartBin[];
  selectedBinId?: string;
  onSelectBin?: (bin: SmartBin) => void;
  height?: string;
}

// Map Auto-Recenter Controller
function MapRecenter({ center, target }: { center: [number, number]; target?: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    if (target) {
      map.flyTo(target, 16, { duration: 1.2 });
    } else {
      map.flyTo(center, 14, { duration: 1.5 });
    }
  }, [center, target, map]);
  return null;
}

// Custom Bin Marker Icon with dynamic Red / Yellow / Green, Toxic Gas Alert, and Highlight badges
const createCustomIcon = (bin: SmartBin, stopOrder?: number, isHighlighted?: boolean) => {
  if (bin.status === 'Offline') {
    return L.divIcon({
      html: `
        <div style="position: relative; width: 38px; height: 38px; display: flex; align-items: center; justify-content: center;">
          <div style="width: 32px; height: 32px; border-radius: 9999px; background: #64748B; border: 2px solid white; display: flex; align-items: center; justify-content: center; color: white; font-size: 11px;">
            ⚪
          </div>
        </div>
      `,
      className: 'custom-bin-marker-offline',
      iconSize: [38, 38],
      iconAnchor: [19, 19],
      popupAnchor: [0, -20],
    });
  }

  const urgency = classifyBinUrgency(bin);
  let bgColor = '#10B981'; // Green (Clean & Available)
  let ringColor = 'rgba(16, 185, 129, 0.4)';
  let icon = '🌱';

  if (urgency.category === 'RED') {
    bgColor = '#EF4444'; // Red (Critical / Full / Toxic Gas)
    ringColor = 'rgba(239, 68, 68, 0.45)';
    icon = urgency.isToxicGas ? '⚠️' : '🗑️';
  } else if (urgency.category === 'YELLOW') {
    bgColor = '#F59E0B'; // Yellow (Filling Up)
    ringColor = 'rgba(245, 158, 11, 0.35)';
    icon = '🗑️';
  }

  const html = `
    <div style="position: relative; width: 46px; height: 46px; display: flex; align-items: center; justify-content: center;">
      ${
        isHighlighted
          ? `<div style="position: absolute; width: 48px; height: 48px; border-radius: 9999px; border: 3px solid #06B6D4; box-shadow: 0 0 16px #06B6D4; animation: ping 1.2s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>`
          : urgency.category === 'RED'
          ? `<div style="position: absolute; width: 44px; height: 44px; border-radius: 9999px; background-color: ${ringColor}; animation: ping 1.2s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>`
          : ''
      }
      <div style="width: 34px; height: 34px; border-radius: 9999px; background: ${bgColor}; border: ${isHighlighted ? '3px solid #06B6D4' : '2.5px solid white'}; box-shadow: 0 4px 14px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: white; font-size: 12px; font-weight: 900;">
        ${icon}
      </div>
      <div style="position: absolute; bottom: -3px; right: -3px; background: #0f172a; color: #fff; font-size: 8px; font-weight: 900; padding: 1px 3.5px; border-radius: 6px; border: 1px solid rgba(255,255,255,0.4); font-family: monospace;">
        ${bin.fillLevel}%
      </div>
      ${
        urgency.isToxicGas
          ? `<div style="position: absolute; top: -6px; right: -6px; background: #dc2626; color: #fff; font-size: 9px; font-weight: 900; width: 18px; height: 18px; border-radius: 9999px; display: flex; align-items: center; justify-content: center; border: 1.5px solid #fff; box-shadow: 0 0 8px rgba(220,38,38,0.8);">☣️</div>`
          : ''
      }
      ${
        stopOrder !== undefined
          ? `<div style="position: absolute; top: -7px; left: -7px; background: #2563EB; color: #fff; font-size: 8px; font-weight: 900; padding: 1px 4px; border-radius: 9999px; border: 1.5px solid #fff;">#${stopOrder}</div>`
          : ''
      }
    </div>
  `;

  return L.divIcon({
    html,
    className: `custom-bin-marker-${urgency.category.toLowerCase()}`,
    iconSize: [46, 46],
    iconAnchor: [23, 23],
    popupAnchor: [0, -23],
  });
};

// Pulsing User GPS Marker Icon
const userGpsIcon = L.divIcon({
  html: `
    <div style="position: relative; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center;">
      <div style="position: absolute; width: 44px; height: 44px; border-radius: 9999px; background-color: #3B82F6; opacity: 0.35; animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
      <div style="width: 24px; height: 24px; border-radius: 9999px; background: #2563EB; border: 3px solid white; box-shadow: 0 0 15px rgba(37,99,235,0.6); display: flex; align-items: center; justify-content: center; color: white; font-weight: 900; font-size: 10px;">
        📍
      </div>
    </div>
  `,
  className: 'user-gps-marker',
  iconSize: [44, 44],
  iconAnchor: [22, 22],
  popupAnchor: [0, -22],
});

// MAP TILE PROVIDER PRESETS
export interface MapProviderOption {
  id: string;
  name: string;
  provider: 'carto' | 'mapbox' | 'maptiler' | 'geoapify' | 'esri' | 'osm';
  requiresKey: boolean;
  keyPlaceholder: string;
  envKeyName: string;
  urlTemplate: string;
  attribution: string;
  previewColor: string;
  icon: string;
}

export const MAP_PROVIDERS: MapProviderOption[] = [
  {
    id: 'carto-voyager',
    name: 'CartoDB Voyager (Eco Default)',
    provider: 'carto',
    requiresKey: false,
    keyPlaceholder: 'No API key needed (Free Eco Tier)',
    envKeyName: '',
    urlTemplate: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    attribution: '&copy; <a href="https://carto.com/">CARTO</a> &copy; OpenStreetMap',
    previewColor: 'bg-emerald-500',
    icon: '🌿'
  },
  {
    id: 'esri-satellite',
    name: 'Esri World Imagery (HD Satellite)',
    provider: 'esri',
    requiresKey: false,
    keyPlaceholder: 'No API key needed (Free Satellite Tier)',
    envKeyName: '',
    urlTemplate: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri &mdash; Earthstar Geographics',
    previewColor: 'bg-blue-600',
    icon: '🛰️'
  },
  {
    id: 'carto-dark',
    name: 'CartoDB Dark Matter (Cyberpunk Night)',
    provider: 'carto',
    requiresKey: false,
    keyPlaceholder: 'No API key needed (Free Night Grid)',
    envKeyName: '',
    urlTemplate: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; <a href="https://carto.com/">CARTO</a> &copy; OpenStreetMap',
    previewColor: 'bg-slate-900',
    icon: '🌃'
  },
  {
    id: 'mapbox-streets',
    name: 'Mapbox Streets HD',
    provider: 'mapbox',
    requiresKey: true,
    keyPlaceholder: 'pk.eyJ1IjoieW91ci11c2VybmFtZSIsImEiOiJ... (pk.xxx)',
    envKeyName: 'VITE_MAPBOX_API_KEY',
    urlTemplate: 'https://api.mapbox.com/styles/v1/mapbox/streets-v12/tiles/{z}/{x}/{y}?access_token={key}',
    attribution: '&copy; <a href="https://www.mapbox.com/">Mapbox</a>',
    previewColor: 'bg-cyan-500',
    icon: '🗺️'
  },
  {
    id: 'mapbox-satellite',
    name: 'Mapbox Satellite Hybrid',
    provider: 'mapbox',
    requiresKey: true,
    keyPlaceholder: 'pk.eyJ1IjoieW91ci11c2VybmFtZSIsImEiOiJ... (pk.xxx)',
    envKeyName: 'VITE_MAPBOX_API_KEY',
    urlTemplate: 'https://api.mapbox.com/styles/v1/mapbox/satellite-streets-v12/tiles/{z}/{x}/{y}?access_token={key}',
    attribution: '&copy; <a href="https://www.mapbox.com/">Mapbox</a>',
    previewColor: 'bg-indigo-600',
    icon: '🛰️'
  },
  {
    id: 'maptiler-hybrid',
    name: 'MapTiler Satellite 4K',
    provider: 'maptiler',
    requiresKey: true,
    keyPlaceholder: 'MapTiler Key (e.g. your_maptiler_token)',
    envKeyName: 'VITE_MAPTILER_API_KEY',
    urlTemplate: 'https://api.maptiler.com/maps/hybrid/{z}/{x}/{y}.jpg?key={key}',
    attribution: '&copy; <a href="https://www.maptiler.com/">MapTiler</a>',
    previewColor: 'bg-purple-600',
    icon: '🪐'
  },
  {
    id: 'geoapify-streets',
    name: 'Geoapify OSM Bright',
    provider: 'geoapify',
    requiresKey: true,
    keyPlaceholder: 'Geoapify API Key',
    envKeyName: 'VITE_GEOAPIFY_API_KEY',
    urlTemplate: 'https://maps.geoapify.com/v1/tile/osm-bright/{z}/{x}/{y}.png?apiKey={key}',
    attribution: '&copy; <a href="https://www.geoapify.com/">Geoapify</a>',
    previewColor: 'bg-amber-500',
    icon: '🌐'
  },
  {
    id: 'osm-standard',
    name: 'OpenStreetMap Standard',
    provider: 'osm',
    requiresKey: false,
    keyPlaceholder: 'No API key needed (Public OSM)',
    envKeyName: '',
    urlTemplate: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    previewColor: 'bg-emerald-600',
    icon: '🧭'
  },
];

export const SmartBinMap: React.FC<SmartBinMapProps> = ({
  bins,
  selectedBinId,
  onSelectBin,
  height = '560px',
}) => {
  const storeBins = useEcoStore((state) => state.smartBins);
  const activeBins = bins || storeBins;
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const { location: userLoc, isLoading: isLocating, refreshLocation } = useLiveLocation();

  // API Key & Map Provider State
  const [selectedProviderId, setSelectedProviderId] = useState<string>(() => {
    return localStorage.getItem('greenpoints_map_provider_id') || 'carto-voyager';
  });
  const [customApiKey, setCustomApiKey] = useState<string>(() => {
    const metaEnv = (import.meta as any).env || {};
    return (
      localStorage.getItem('greenpoints_map_api_key') ||
      metaEnv.VITE_MAPBOX_API_KEY ||
      metaEnv.VITE_MAPTILER_API_KEY ||
      metaEnv.VITE_GEOAPIFY_API_KEY ||
      ''
    );
  });
  const [isApiKeyModalOpen, setIsApiKeyModalOpen] = useState<boolean>(false);
  const [apiKeySuccessToast, setApiKeySuccessToast] = useState<string | null>(null);

  const activeProvider = MAP_PROVIDERS.find((p) => p.id === selectedProviderId) || MAP_PROVIDERS[0];

  // Resolve Tile URL based on active provider and API Key
  const getTileUrl = () => {
    if (activeProvider.requiresKey) {
      if (customApiKey && customApiKey.trim().length > 0) {
        return activeProvider.urlTemplate.replace('{key}', customApiKey.trim());
      } else {
        // Fallback gracefully to high-res free CartoDB Voyager tiles if key is empty
        return 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
      }
    }
    return activeProvider.urlTemplate;
  };

  const handleSaveApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('greenpoints_map_api_key', customApiKey);
    localStorage.setItem('greenpoints_map_provider_id', selectedProviderId);
    soundEffects.playSuccess();
    setApiKeySuccessToast('Map API Key & Provider updated successfully!');
    setTimeout(() => setApiKeySuccessToast(null), 3500);
    setIsApiKeyModalOpen(false);
  };

  const handleProviderSelect = (providerId: string) => {
    setSelectedProviderId(providerId);
    localStorage.setItem('greenpoints_map_provider_id', providerId);
    soundEffects.playCoin();
  };

  const userRole = useEcoStore((state) => state.user.role);
  const isCollectorOrAdmin = userRole === 'Collector' || userRole === 'Admin' || userRole === 'Operator';

  // Routing Mode: CITIZEN (Shortest path to nearest safe non-full bin) vs COLLECTOR (Multi-stop TSP dispatch for red/yellow bins)
  const [routingMode, setRoutingMode] = useState<'CITIZEN' | 'COLLECTOR'>(
    isCollectorOrAdmin ? 'COLLECTOR' : 'CITIZEN'
  );

  // Filter bins
  const filteredBins = activeBins.filter((b) => {
    if (filterStatus === 'ALL') return true;
    const urgency = classifyBinUrgency(b);
    if (filterStatus === 'RED') return urgency.category === 'RED';
    if (filterStatus === 'YELLOW') return urgency.category === 'YELLOW';
    if (filterStatus === 'GREEN') return urgency.category === 'GREEN';
    if (filterStatus === 'TOXIC_ALERT') return urgency.isToxicGas;
    return b.status === filterStatus;
  });

  const mapCenter: [number, number] = [userLoc.latitude, userLoc.longitude];

  // Toxic Gas Alerts detection
  const toxicAlertBins = activeBins.filter((b) => {
    const urg = classifyBinUrgency(b);
    return urg.isToxicGas;
  });

  // Citizen Shortest Safe Path (strictly non-full and non-toxic)
  const nearestSafeBin = findNearestUsableBin(activeBins, userLoc.latitude, userLoc.longitude);

  // Collector Fleet Route (TSP starting from collector's live GPS)
  const collectorBins = activeBins.filter((b) => {
    const urg = classifyBinUrgency(b);
    return urg.category === 'RED' || urg.category === 'YELLOW';
  });
  const collectorRoutePlan = optimizeCollectionRoute(collectorBins, userLoc.latitude, userLoc.longitude);

  // Nearby dustbins panel state & distance filtering
  const [isNearbyPanelOpen, setIsNearbyPanelOpen] = useState<boolean>(false);
  const [nearbyDistanceFilter, setNearbyDistanceFilter] = useState<'ALL' | 'SAFE_ONLY' | 'UNDER_1KM'>('ALL');
  const [flyTarget, setFlyTarget] = useState<[number, number] | null>(null);
  const [highlightedBinId, setHighlightedBinId] = useState<string | null>(null);

  // Sorted nearby dustbins with actual real-time distance from user's live coordinates
  const sortedNearbyBins = getBinsSortedByDistance(
    activeBins,
    userLoc.latitude,
    userLoc.longitude,
    {
      onlySafe: nearbyDistanceFilter === 'SAFE_ONLY',
      maxDistanceKm: nearbyDistanceFilter === 'UNDER_1KM' ? 1.0 : undefined,
    }
  );

  const handleFocusBinOnMap = (bin: SmartBin) => {
    setFlyTarget([bin.lat, bin.lng]);
    setHighlightedBinId(bin.id);
    if (onSelectBin) onSelectBin(bin);
    soundEffects.playCoin();
  };

  return (
    <div className="relative rounded-3xl sm:rounded-4xl overflow-hidden border border-emerald-900/10 shadow-eco bg-white">
      {/* Top Map Control Bar */}
      <div className="p-3 sm:p-4 bg-white/95 backdrop-blur-md border-b border-sage/60 flex flex-wrap items-center justify-between gap-2.5 z-20 relative">
        {/* Role Routing Mode Switcher */}
        <div className="flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200">
          <button
            type="button"
            onClick={() => {
              setRoutingMode('CITIZEN');
              soundEffects.playCoin();
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
              routingMode === 'CITIZEN'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Footprints className="w-3.5 h-3.5" />
            <span>Citizen Safe Path</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setRoutingMode('COLLECTOR');
              soundEffects.playCoin();
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
              routingMode === 'COLLECTOR'
                ? 'bg-red-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Collector Dispatch (TSP)</span>
          </button>
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto pb-1 sm:pb-0 whitespace-nowrap">
          {[
            { id: 'ALL', label: '🌐 All Bins' },
            { id: 'RED', label: '🔴 Red (Full/Gas)' },
            { id: 'YELLOW', label: '🟡 Yellow (Filled)' },
            { id: 'GREEN', label: '🟢 Green (Clean)' },
            { id: 'TOXIC_ALERT', label: '☣️ Toxic Gas' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setFilterStatus(item.id);
                soundEffects.playCoin();
              }}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                filterStatus === item.id
                  ? 'bg-forest text-white shadow-sm font-black'
                  : 'bg-slate-100 text-charcoal-light hover:bg-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Live GPS & Map Controls Toolbar */}
        <div className="flex items-center gap-2">
          {/* Nearby Dustbins by Distance Toggle */}
          <button
            type="button"
            onClick={() => {
              setIsNearbyPanelOpen(!isNearbyPanelOpen);
              soundEffects.playCoin();
            }}
            title="View all nearby dustbins with actual distance from your live location"
            className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer shadow-sm ${
              isNearbyPanelOpen
                ? 'bg-emerald-700 text-white shadow-md'
                : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300'
            }`}
          >
            <MapPin className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden sm:inline">Near Dustbins</span>
            <span className="font-mono text-[11px] bg-emerald-800/10 text-emerald-900 px-1.5 py-0.2 rounded-md font-extrabold">
              {sortedNearbyBins.length}
            </span>
          </button>

          {/* Active Provider & Key Config Pill */}
          <button
            onClick={() => setIsApiKeyModalOpen(true)}
            title="Configure Mapbox / MapTiler / Google Maps API Key & Tile Styles"
            className="px-3 py-1.5 bg-slate-100 hover:bg-emerald-50 hover:border-emerald-300 text-charcoal text-xs font-bold rounded-xl border border-slate-200 shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Key className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden sm:inline font-mono text-[11px] text-muted">
              {activeProvider.requiresKey && customApiKey ? 'Key: Active' : activeProvider.icon}
            </span>
            <span>Map Styles</span>
          </button>

          {/* GPS Geolocation Button */}
          <button
            onClick={() => {
              soundEffects.playCoin();
              refreshLocation();
            }}
            title="Refresh Live GPS Geolocation"
            className="px-3.5 py-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs font-black rounded-xl shadow-md flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
          >
            <Locate className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{isLocating ? 'Acquiring GPS...' : 'My Live Location'}</span>
            <span className="sm:hidden">{isLocating ? 'GPS...' : 'GPS'}</span>
          </button>
        </div>
      </div>

      {/* LIVE USER GPS STATUS BAR */}
      <div className="bg-slate-900 text-white px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs border-b border-slate-800 relative z-20">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${userLoc.isLiveGps ? 'bg-emerald-400 animate-ping' : 'bg-amber-400'}`}></span>
          <span className="font-bold text-slate-200 truncate">
            <strong className="text-white">Your Live Location:</strong>{' '}
            {userLoc.formattedAddress || `${userLoc.latitude.toFixed(4)}° N, ${userLoc.longitude.toFixed(4)}° E`}
          </span>
          <span className="hidden md:inline-flex items-center gap-1 font-mono text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
            {userLoc.source === 'DEVICE_GPS' ? '📡 High-Accuracy Device GPS' : userLoc.source === 'IP_GEOLOCATION' ? '🌐 Real-time IP Geo' : '📍 Calibrated'} (±{userLoc.accuracyMeters}m)
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundEffects.playCoin();
              refreshLocation();
            }}
            disabled={isLocating}
            className="px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg text-[11px] flex items-center gap-1 shadow-xs transition-colors cursor-pointer"
          >
            <Locate className={`w-3 h-3 ${isLocating ? 'animate-spin' : ''}`} />
            <span>{isLocating ? 'Acquiring...' : 'Re-Detect My Live Location'}</span>
          </button>
        </div>
      </div>

      {/* Emergency Hazard Banner for Toxic Gas */}
      {toxicAlertBins.length > 0 && (
        <div className="bg-gradient-to-r from-red-700 via-red-600 to-amber-700 text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-bold shadow-md">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-amber-300 animate-pulse shrink-0" />
            <span>
              <strong>HAZARDOUS TOXIC GAS ALERT:</strong> Threshold exceeded at{' '}
              {toxicAlertBins.map((b) => `${b.code} (${b.name})`).join(', ')}. Priority pickup assigned to municipal collectors; citizens safely rerouted!
            </span>
          </div>
          <button
            type="button"
            onClick={() => setFilterStatus('TOXIC_ALERT')}
            className="px-2.5 py-1 bg-white/20 hover:bg-white/30 rounded-lg text-[11px] font-mono shrink-0 cursor-pointer"
          >
            View Hazardous Stations
          </button>
        </div>
      )}

      {/* Success Alert Toast */}
      {apiKeySuccessToast && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-30 px-4 py-2 bg-emerald-900 text-white rounded-2xl shadow-xl text-xs font-bold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{apiKeySuccessToast}</span>
        </div>
      )}

      {/* CITIZEN MODE FLOATING HUD DRAWER */}
      {routingMode === 'CITIZEN' && nearestSafeBin && (
        <div className="absolute bottom-4 left-4 right-4 sm:right-auto z-20 glass-card bg-slate-950/95 backdrop-blur-xl text-white p-3.5 sm:p-4 rounded-3xl shadow-2xl border border-blue-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 max-w-xl animate-in slide-in-from-bottom-3">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping"></span>
              <span className="text-[10px] uppercase font-black tracking-wider text-blue-400 flex items-center gap-1">
                <Footprints className="w-3 h-3" />
                <span>Shortest Path to Nearest Usable Safe Dustbin</span>
              </span>
            </div>
            <div className="text-xs sm:text-sm font-black text-white truncate flex items-center gap-2">
              <span>{nearestSafeBin.bin.name} ({nearestSafeBin.bin.code})</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                {nearestSafeBin.statusLabel}
              </span>
            </div>
            <div className="text-[11px] text-slate-300 font-medium flex items-center gap-2">
              <span className="font-mono font-bold text-amber-300 shrink-0">
                {nearestSafeBin.distanceMeters < 1000
                  ? `${nearestSafeBin.distanceMeters}m away`
                  : `${nearestSafeBin.distanceKm} KM`}
              </span>
              <span>•</span>
              <span className="text-cyan-300 font-bold flex items-center gap-1 shrink-0">
                <Clock className="w-3 h-3" />
                <span>~{nearestSafeBin.walkingMinutes} min walk</span>
              </span>
              <span>•</span>
              <span className="text-emerald-300 shrink-0">{nearestSafeBin.bin.fillLevel}% Fill</span>
            </div>
            <div className="text-[10px] text-slate-400 truncate">
              {nearestSafeBin.bin.locationName}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={`https://www.google.com/maps/dir/?api=1&origin=${userLoc.latitude},${userLoc.longitude}&destination=${nearestSafeBin.bin.lat},${nearestSafeBin.bin.lng}`}
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-black rounded-xl shadow-md flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Start Walk</span>
            </a>
            <Link
              to={`/smart-bins/${nearestSafeBin.bin.id}`}
              className="px-3 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl transition-all"
            >
              Details
            </Link>
          </div>
        </div>
      )}

      {/* COLLECTOR MODE FLOATING HUD DRAWER */}
      {routingMode === 'COLLECTOR' && collectorRoutePlan.stops.length > 0 && (
        <div className="absolute bottom-4 left-4 right-4 sm:right-auto z-20 glass-card bg-slate-950/95 backdrop-blur-xl text-white p-3.5 sm:p-4 rounded-3xl shadow-2xl border border-red-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 max-w-xl animate-in slide-in-from-bottom-3">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-400 animate-ping"></span>
              <span className="text-[10px] uppercase font-black tracking-wider text-red-400 flex items-center gap-1">
                <Truck className="w-3 h-3" />
                <span>Optimal Fleet TSP Collection Route</span>
              </span>
            </div>
            <div className="text-xs sm:text-sm font-black text-white truncate flex items-center gap-2">
              <span>{collectorRoutePlan.stops.length} Bins Scheduled for Pickup</span>
              {collectorRoutePlan.toxicGasAlertCount > 0 && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-600 text-white animate-pulse flex items-center gap-1">
                  <span>☣️</span>
                  <span>{collectorRoutePlan.toxicGasAlertCount} Toxic Gas Alert</span>
                </span>
              )}
            </div>
            <div className="text-[11px] text-slate-300 font-medium flex flex-wrap items-center gap-2">
              <span className="font-mono font-bold text-amber-300">
                {collectorRoutePlan.totalDistanceKm} KM Total
              </span>
              <span>•</span>
              <span className="text-emerald-300 font-bold flex items-center gap-1">
                <Fuel className="w-3 h-3" />
                <span>{collectorRoutePlan.fuelSavedLiters} L Fuel Saved</span>
              </span>
              <span>•</span>
              <span className="text-blue-300 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>~{collectorRoutePlan.estimatedMinutes} Mins</span>
              </span>
            </div>
            <div className="text-[10px] text-slate-400 truncate">
              Priority Stop 1: <strong>{collectorRoutePlan.stops[0]?.bin.code}</strong> — {collectorRoutePlan.stops[0]?.bin.name} ({collectorRoutePlan.stops[0]?.urgency.reason})
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/collection"
              className="px-3.5 py-2 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white text-xs font-black rounded-xl shadow-md flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Truck className="w-3.5 h-3.5" />
              <span>Full Manifest</span>
            </Link>
          </div>
        </div>
      )}

      {/* Map Viewport Container */}
      <div style={{ height }}>
        <MapContainer
          center={mapCenter}
          zoom={14}
          scrollWheelZoom={true}
          className="w-full h-full z-10"
        >
          {/* Recenter controller */}
          <MapRecenter center={mapCenter} target={flyTarget} />

          {/* Configurable Tile Layer with API Key Support */}
          <TileLayer
            key={selectedProviderId + (customApiKey || '')}
            attribution={activeProvider.attribution}
            url={getTileUrl()}
          />

          {/* USER LIVE GPS POSITION MARKER */}
          <Marker position={mapCenter} icon={userGpsIcon}>
            <Popup>
              <div className="p-1 min-w-[200px] text-xs">
                <div className="flex items-center gap-1.5 font-black text-blue-700 mb-1">
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Your Live GPS Position</span>
                </div>
                <p className="text-charcoal font-semibold">{userLoc.formattedAddress}</p>
                <div className="text-[10px] text-muted mt-1 font-mono">
                  Coordinates: {userLoc.latitude.toFixed(5)}° N, {userLoc.longitude.toFixed(5)}° E
                </div>
                <div className="text-[10px] text-emerald-700 font-bold mt-0.5">
                  Accuracy: ±{userLoc.accuracyMeters} meters
                </div>
              </div>
            </Popup>
          </Marker>

          {/* Accuracy Circle */}
          <Circle
            center={mapCenter}
            radius={Math.max(50, userLoc.accuracyMeters)}
            pathOptions={{
              color: '#3B82F6',
              fillColor: '#60A5FA',
              fillOpacity: 0.15,
              weight: 1.5,
              dashArray: '4, 4',
            }}
          />

          {/* Walking route polyline for Citizen mode */}
          {routingMode === 'CITIZEN' && nearestSafeBin && (
            <Polyline
              positions={nearestSafeBin.routeCoordinates}
              pathOptions={{
                color: '#2563EB',
                weight: 4.5,
                dashArray: '6, 8',
                opacity: 0.9,
              }}
            />
          )}

          {/* Collection TSP route polyline for Collector/Admin mode */}
          {routingMode === 'COLLECTOR' && collectorRoutePlan.routeCoordinates.length > 1 && (
            <Polyline
              positions={collectorRoutePlan.routeCoordinates}
              pathOptions={{
                color: '#EF4444',
                weight: 4,
                opacity: 0.85,
              }}
            />
          )}

          {/* SMART BIN MARKERS */}
          {filteredBins.map((bin) => {
            const isSelected = selectedBinId === bin.id;
            const stopInfo = routingMode === 'COLLECTOR'
              ? collectorRoutePlan.stops.find((s) => s.bin.id === bin.id)
              : undefined;
            const urgency = classifyBinUrgency(bin);
            const distKm = calculateDistanceKm(userLoc.latitude, userLoc.longitude, bin.lat, bin.lng);
            const distMeters = Math.round(distKm * 1000);
            const walkingMinutes = Math.max(1, Math.round((distKm / 4.8) * 60));

            return (
              <Marker
                key={bin.id}
                position={[bin.lat, bin.lng]}
                icon={createCustomIcon(bin, stopInfo?.order, highlightedBinId === bin.id)}
                eventHandlers={{
                  click: () => {
                    setHighlightedBinId(bin.id);
                    if (onSelectBin) onSelectBin(bin);
                  },
                }}
              >
                <Popup>
                  <div className="p-1 min-w-[230px]">
                    <div className="flex items-center justify-between mb-1 pb-1 border-b border-slate-100">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs font-black text-forest">{bin.code}</span>
                        {stopInfo && (
                          <span className="text-[9px] font-black bg-blue-600 text-white px-1.5 py-0.2 rounded font-mono">
                            Stop #{stopInfo.order}
                          </span>
                        )}
                      </div>
                      <span
                        className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                          urgency.category === 'RED'
                            ? 'bg-red-100 text-red-800 font-black'
                            : urgency.category === 'YELLOW'
                            ? 'bg-amber-100 text-amber-800 font-black'
                            : 'bg-emerald-100 text-forest font-black'
                        }`}
                      >
                        {urgency.isToxicGas ? '☣️ Toxic Gas' : urgency.category === 'RED' ? '🔴 Full' : urgency.category === 'YELLOW' ? '🟡 Filled' : '🟢 Safe'}
                      </span>
                    </div>

                    <h4 className="font-black text-charcoal text-sm">{bin.name}</h4>
                    <p className="text-[11px] text-muted mb-1.5 font-medium">{bin.locationName}</p>

                    {/* ACTUAL DISTANCE FROM USER GPS */}
                    <div className="flex items-center justify-between bg-blue-50/90 border border-blue-200/80 rounded-xl px-2.5 py-1.5 mb-2 text-xs">
                      <span className="text-blue-900 font-bold flex items-center gap-1 text-[10px]">
                        <Navigation className="w-3 h-3 text-blue-600 shrink-0" />
                        <span>Actual Distance:</span>
                      </span>
                      <span className="font-mono font-black text-blue-700 text-[11px]">
                        {distMeters < 1000 ? `${distMeters} m` : `${distKm} km`} (~{walkingMinutes} min walk)
                      </span>
                    </div>

                    {/* Sensor Micro-grid */}
                    <div className="grid grid-cols-2 gap-1.5 p-2 bg-slate-50 rounded-xl mb-2 text-xs">
                      <div>
                        <div className="text-[9px] text-muted uppercase font-bold">Fill Level</div>
                        <div className="font-black text-charcoal font-mono">{bin.fillLevel}%</div>
                      </div>
                      <div>
                        <div className="text-[9px] text-muted uppercase font-bold">Temperature</div>
                        <div className="font-black text-charcoal font-mono">{bin.temperature}°C</div>
                      </div>
                      <div>
                        <div className="text-[9px] text-muted uppercase font-bold">Battery</div>
                        <div className="font-black text-emerald-600 font-mono">{bin.battery}% Solar</div>
                      </div>
                      <div>
                        <div className="text-[9px] text-muted uppercase font-bold">Gas (NH₃/CH₄)</div>
                        <div className="font-black text-blue-600 font-mono">{bin.gasLevel}</div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-1.5 pt-1 border-t border-slate-100">
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&origin=${userLoc.latitude},${userLoc.longitude}&destination=${bin.lat},${bin.lng}`}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold rounded-lg flex items-center justify-center gap-1 shadow-sm transition-all"
                      >
                        <Navigation className="w-3 h-3" />
                        <span>Walk Route</span>
                      </a>
                      <Link
                        to={`/smart-bins/${bin.id}`}
                        className="flex-1 py-1.5 bg-forest hover:bg-forest-light text-white text-[11px] font-bold rounded-lg flex items-center justify-center gap-1 shadow-sm transition-all text-center"
                      >
                        <span>Telemetry</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>

      {/* NEARBY DUSTBINS BY ACTUAL DISTANCE RADAR PANEL */}
      {isNearbyPanelOpen && (
        <div className="absolute top-16 right-3 bottom-3 z-30 w-full max-w-sm sm:max-w-md bg-white/95 backdrop-blur-xl rounded-3xl border border-emerald-900/20 shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right-4">
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-emerald-900 to-forest text-white flex items-center justify-between shrink-0">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                <h3 className="font-black text-sm flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-emerald-300" />
                  <span>Nearby Dustbins by Distance</span>
                </h3>
              </div>
              <p className="text-[10px] text-emerald-200 mt-0.5 flex items-center gap-1">
                <Navigation className="w-2.5 h-2.5" />
                <span className="truncate max-w-[240px]">From: {userLoc.neighborhood || 'Your Live GPS'}</span>
              </p>
            </div>

            <button
              onClick={() => setIsNearbyPanelOpen(false)}
              className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Filter Chips inside drawer */}
          <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center gap-1.5 text-xs overflow-x-auto shrink-0">
            {[
              { id: 'ALL', label: `All (${activeBins.length})` },
              { id: 'SAFE_ONLY', label: '🟢 Safe Only (<80%)' },
              { id: 'UNDER_1KM', label: '⚡ Within 1 KM' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setNearbyDistanceFilter(tab.id as any)}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition-all shrink-0 cursor-pointer ${
                  nearbyDistanceFilter === tab.id
                    ? 'bg-forest text-white shadow-xs font-black'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Scrollable Bin Cards List */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2.5 divide-y divide-slate-100">
            {sortedNearbyBins.length === 0 ? (
              <div className="text-center py-10 text-muted text-xs">
                No stations found matching this distance filter.
              </div>
            ) : (
              sortedNearbyBins.map((item, idx) => {
                const isSelected = selectedBinId === item.bin.id || highlightedBinId === item.bin.id;
                return (
                  <div
                    key={item.bin.id}
                    className={`p-3 rounded-2xl border transition-all pt-3 ${
                      isSelected
                        ? 'bg-emerald-50/90 border-emerald-500 shadow-sm'
                        : 'bg-white hover:bg-slate-50/80 border-slate-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <span className="font-mono text-[10px] font-black text-forest bg-emerald-100 px-1.5 py-0.2 rounded">
                            #{idx + 1} {item.bin.code}
                          </span>
                          <span
                            className={`text-[9px] font-black px-1.5 py-0.2 rounded-full ${
                              item.urgency.isToxicGas
                                ? 'bg-red-600 text-white animate-pulse'
                                : item.urgency.category === 'RED'
                                ? 'bg-red-100 text-red-700'
                                : item.urgency.category === 'YELLOW'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {item.urgency.isToxicGas
                              ? '☣️ Hazard'
                              : item.urgency.category === 'RED'
                              ? '🔴 Full'
                              : item.urgency.category === 'YELLOW'
                              ? '🟡 Filled'
                              : '🟢 Ready'}
                          </span>
                        </div>
                        <h4 className="text-xs font-black text-charcoal truncate">{item.bin.name}</h4>
                        <p className="text-[10px] text-muted truncate">{item.bin.locationName}</p>
                      </div>

                      {/* Actual Distance & ETA Pill */}
                      <div className="text-right shrink-0">
                        <div className="px-2.5 py-1 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 font-mono font-black text-xs flex items-center gap-1 justify-end">
                          <Navigation className="w-3 h-3 text-blue-600" />
                          <span>{item.formattedDistance}</span>
                        </div>
                        <span className="text-[10px] text-slate-500 font-bold block mt-0.5">
                          ~{item.walkingMinutes} min walk
                        </span>
                      </div>
                    </div>

                    {/* Mini Fill Bar */}
                    <div className="mt-2 space-y-1">
                      <div className="flex justify-between text-[10px] text-muted font-bold">
                        <span>Fill Capacity</span>
                        <span className="font-mono font-black text-charcoal">{item.bin.fillLevel}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            item.urgency.category === 'RED'
                              ? 'bg-red-500'
                              : item.urgency.category === 'YELLOW'
                              ? 'bg-amber-400'
                              : 'bg-emerald-500'
                          }`}
                          style={{ width: `${item.bin.fillLevel}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="mt-2.5 flex items-center gap-1.5 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => handleFocusBinOnMap(item.bin)}
                        className="flex-1 py-1.5 bg-forest hover:bg-forest-light text-white text-[10px] font-bold rounded-xl flex items-center justify-center gap-1 shadow-xs transition-colors cursor-pointer"
                      >
                        <MapPin className="w-3 h-3" />
                        <span>Focus Map</span>
                      </button>
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&origin=${userLoc.latitude},${userLoc.longitude}&destination=${item.bin.lat},${item.bin.lng}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold rounded-xl flex items-center justify-center gap-1 shadow-xs transition-colors cursor-pointer"
                      >
                        <Navigation className="w-3 h-3" />
                        <span>Walk</span>
                      </a>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* MAP API KEY & STYLES CONFIGURATION MODAL */}
      {isApiKeyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/70 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-xl bg-white rounded-4xl p-6 sm:p-8 shadow-2xl border border-sage max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsApiKeyModalOpen(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-charcoal flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-forest flex items-center justify-center">
                <Key className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-charcoal">Map Provider & API Key Settings</h3>
                <p className="text-xs text-muted">Customize high-resolution vector tiles or enter your custom API key</p>
              </div>
            </div>

            <form onSubmit={handleSaveApiKey} className="space-y-5 mt-4">
              {/* Provider Selection Cards */}
              <div>
                <label className="block text-xs font-black text-charcoal uppercase tracking-wider mb-2">
                  Select Map Tile Style / Provider
                </label>
                <div className="grid sm:grid-cols-2 gap-2">
                  {MAP_PROVIDERS.map((provider) => (
                    <div
                      key={provider.id}
                      onClick={() => handleProviderSelect(provider.id)}
                      className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-center gap-3 ${
                        selectedProviderId === provider.id
                          ? 'border-forest bg-emerald-50/70 shadow-sm ring-2 ring-emerald-500/20'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-xl ${provider.previewColor} text-white flex items-center justify-center text-sm shadow-sm shrink-0`}>
                        {provider.icon}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-black text-charcoal truncate">{provider.name}</div>
                        <div className="text-[10px] text-muted truncate">
                          {provider.requiresKey ? '🔑 Requires API Key' : '🌿 Free / No Key Required'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* API Key Input Field */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-black text-charcoal">
                    Custom API Key / Access Token
                  </label>
                  {customApiKey ? (
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                      ✓ Key Configured
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-slate-500 bg-slate-200 px-2 py-0.5 rounded-full">
                      Optional
                    </span>
                  )}
                </div>

                <input
                  type="text"
                  value={customApiKey}
                  onChange={(e) => setCustomApiKey(e.target.value)}
                  placeholder={activeProvider.keyPlaceholder}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-mono text-charcoal focus:outline-none focus:border-forest"
                />

                <div className="text-[11px] text-muted leading-relaxed">
                  Enter your <strong>Mapbox Access Token</strong> (<code>pk.xxx</code>), <strong>MapTiler Key</strong>, or <strong>Geoapify Key</strong>. If left blank, GreenPoints automatically utilizes high-performance keyless Eco CartoDB / OSM tiles.
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setCustomApiKey('');
                    setSelectedProviderId('carto-voyager');
                    localStorage.removeItem('greenpoints_map_api_key');
                    localStorage.setItem('greenpoints_map_provider_id', 'carto-voyager');
                    soundEffects.playCoin();
                  }}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-charcoal text-xs font-bold rounded-xl"
                >
                  Reset to Free Default
                </button>

                <button
                  type="submit"
                  className="px-5 py-2 bg-forest hover:bg-forest-light text-white text-xs font-black rounded-xl shadow-eco flex items-center gap-1.5 cursor-pointer glow-emerald"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Save & Apply Style</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};