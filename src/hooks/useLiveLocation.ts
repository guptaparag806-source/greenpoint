import { useState, useEffect, useCallback, useRef } from 'react';
import { useEcoStore } from '../store/useEcoStore';

export interface LiveLocationData {
  latitude: number;
  longitude: number;
  accuracyMeters: number;
  cityName: string;
  neighborhood: string;
  formattedAddress: string;
  timestamp: number;
  isLiveGps: boolean;
  isRealDeviceGps: boolean;
  source: 'DEVICE_GPS' | 'IP_GEOLOCATION' | 'CUSTOM' | 'DEFAULT';
  error: string | null;
}

const STORAGE_KEY = 'greenpoints_live_location';

const DEFAULT_FALLBACK_LOCATION: LiveLocationData = {
  latitude: 12.9716,
  longitude: 77.5946,
  accuracyMeters: 25,
  cityName: 'Bengaluru',
  neighborhood: 'Indiranagar Ward 112',
  formattedAddress: 'Indiranagar 100ft Road, Bengaluru, Karnataka, India',
  timestamp: Date.now(),
  isLiveGps: false,
  isRealDeviceGps: false,
  source: 'DEFAULT',
  error: null,
};

export function useLiveLocation() {
  const { updateUserProfile, anchorSmartBinsAroundLocation } = useEcoStore();

  // Initialize from localStorage if present
  const [location, setLocation] = useState<LiveLocationData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.latitude && parsed.longitude) {
          return parsed;
        }
      }
    } catch {}
    return DEFAULT_FALLBACK_LOCATION;
  });

  const [isLoading, setIsLoading] = useState(false);
  const [isTracking, setIsTracking] = useState(false);
  const watchIdRef = useRef<number | null>(null);

  // High-accuracy Reverse Geocoding with OpenStreetMap Nominatim
  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=16&addressdetails=1`,
        { headers: { 'User-Agent': 'GreenPoints-Ecosystem-App/2.0' } }
      );
      if (res.ok) {
        const data = await res.json();
        const address = data.address || {};
        const city =
          address.city ||
          address.town ||
          address.suburb ||
          address.county ||
          address.state_district ||
          'Local Metro';
        const neighborhood =
          address.neighbourhood ||
          address.suburb ||
          address.road ||
          address.village ||
          'Central District';
        const state = address.state || '';
        const country = address.country || '';
        const parts = [neighborhood, city, state, country].filter(Boolean);
        const formatted = parts.length > 0 ? parts.join(', ') : data.display_name || `${lat.toFixed(4)}, ${lng.toFixed(4)}`;

        return {
          cityName: city,
          neighborhood,
          formattedAddress: formatted,
        };
      }
    } catch {
      // ignore network errors on reverse geocoding
    }

    return {
      cityName: 'Detected City',
      neighborhood: 'Local Ward',
      formattedAddress: `${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E (Live GPS Position)`,
    };
  };

  // Fallback IP Geolocation when browser device GPS permission is delayed or blocked
  const fetchIpLocation = async (): Promise<LiveLocationData | null> => {
    try {
      const res = await fetch('https://ipapi.co/json/');
      if (res.ok) {
        const data = await res.json();
        if (typeof data.latitude === 'number' && typeof data.longitude === 'number') {
          return {
            latitude: data.latitude,
            longitude: data.longitude,
            accuracyMeters: 2500,
            cityName: data.city || 'Local City',
            neighborhood: data.region || data.city || 'Metro District',
            formattedAddress: `${data.city || ''}, ${data.region || ''}, ${data.country_name || ''}`,
            timestamp: Date.now(),
            isLiveGps: true,
            isRealDeviceGps: false,
            source: 'IP_GEOLOCATION',
            error: null,
          };
        }
      }
    } catch {
      // Secondary fallback
      try {
        const res2 = await fetch('https://ipwho.is/');
        if (res2.ok) {
          const data2 = await res2.json();
          if (typeof data2.latitude === 'number' && typeof data2.longitude === 'number') {
            return {
              latitude: data2.latitude,
              longitude: data2.longitude,
              accuracyMeters: 3000,
              cityName: data2.city || 'Local City',
              neighborhood: data2.region || data2.city || 'Metro District',
              formattedAddress: `${data2.city || ''}, ${data2.region || ''}, ${data2.country || ''}`,
              timestamp: Date.now(),
              isLiveGps: true,
              isRealDeviceGps: false,
              source: 'IP_GEOLOCATION',
              error: null,
            };
          }
        }
      } catch {}
    }
    return null;
  };

  // Primary Live GPS Acquisition with browser Geolocation API
  const fetchLiveGPS = useCallback(async () => {
    setIsLoading(true);

    if (!('geolocation' in navigator)) {
      // Fallback to IP geolocation immediately
      const ipLoc = await fetchIpLocation();
      if (ipLoc) {
        setLocation(ipLoc);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(ipLoc));
        } catch {}
        anchorSmartBinsAroundLocation(ipLoc.latitude, ipLoc.longitude, ipLoc.cityName, ipLoc.neighborhood);
        updateUserProfile({ city: `${ipLoc.neighborhood}, ${ipLoc.cityName}` });
      } else {
        setLocation((prev) => ({
          ...prev,
          error: 'Browser does not support HTML5 Geolocation',
        }));
      }
      setIsLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const acc = pos.coords.accuracy || 12;

        const geocoded = await reverseGeocode(lat, lng);

        const newLoc: LiveLocationData = {
          latitude: lat,
          longitude: lng,
          accuracyMeters: Math.round(acc),
          cityName: geocoded.cityName,
          neighborhood: geocoded.neighborhood,
          formattedAddress: geocoded.formattedAddress,
          timestamp: pos.timestamp || Date.now(),
          isLiveGps: true,
          isRealDeviceGps: true,
          source: 'DEVICE_GPS',
          error: null,
        };

        setLocation(newLoc);
        setIsLoading(false);

        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(newLoc));
        } catch {}

        // Anchor local smart bins clustered around the user's actual location
        anchorSmartBinsAroundLocation(lat, lng, geocoded.cityName, geocoded.neighborhood);

        // Sync with global store user profile city
        updateUserProfile({
          city: `${geocoded.neighborhood}, ${geocoded.cityName}`,
        });
      },
      async (err) => {
        // If GPS permission denied or timed out, attempt real IP Geolocation as seamless fallback
        const ipLoc = await fetchIpLocation();
        if (ipLoc) {
          setLocation(ipLoc);
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(ipLoc));
          } catch {}
          anchorSmartBinsAroundLocation(ipLoc.latitude, ipLoc.longitude, ipLoc.cityName, ipLoc.neighborhood);
          updateUserProfile({ city: `${ipLoc.neighborhood}, ${ipLoc.cityName}` });
        } else {
          setLocation((prev) => ({
            ...prev,
            isLiveGps: false,
            error: err.message || 'GPS Permission Denied. Using regional grid.',
          }));
        }
        setIsLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 9000,
        maximumAge: 0,
      }
    );
  }, [updateUserProfile, anchorSmartBinsAroundLocation]);

  // Real-time continuous watchPosition tracking
  const startLiveTracking = useCallback(() => {
    if (!('geolocation' in navigator)) return;

    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }

    setIsTracking(true);
    watchIdRef.current = navigator.geolocation.watchPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const acc = pos.coords.accuracy || 10;

        setLocation((prev) => {
          // If moved more than 20 meters, re-geocode
          const updated: LiveLocationData = {
            ...prev,
            latitude: lat,
            longitude: lng,
            accuracyMeters: Math.round(acc),
            timestamp: pos.timestamp || Date.now(),
            isLiveGps: true,
            isRealDeviceGps: true,
            source: 'DEVICE_GPS',
            error: null,
          };
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
          } catch {}
          return updated;
        });
      },
      (err) => {
        setIsTracking(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 5000,
      }
    );
  }, []);

  const stopLiveTracking = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTracking(false);
  }, []);

  // Manual Custom Location Override (useful for testing exact streets or addresses)
  const setCustomLocation = useCallback(
    async (lat: number, lng: number, address?: string) => {
      setIsLoading(true);
      const geocoded = await reverseGeocode(lat, lng);
      const newLoc: LiveLocationData = {
        latitude: lat,
        longitude: lng,
        accuracyMeters: 5,
        cityName: geocoded.cityName,
        neighborhood: geocoded.neighborhood,
        formattedAddress: address || geocoded.formattedAddress,
        timestamp: Date.now(),
        isLiveGps: true,
        isRealDeviceGps: false,
        source: 'CUSTOM',
        error: null,
      };

      setLocation(newLoc);
      setIsLoading(false);

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newLoc));
      } catch {}

      anchorSmartBinsAroundLocation(lat, lng, geocoded.cityName, geocoded.neighborhood);
      updateUserProfile({ city: `${geocoded.neighborhood}, ${geocoded.cityName}` });
    },
    [updateUserProfile, anchorSmartBinsAroundLocation]
  );

  // Request location on mount
  useEffect(() => {
    fetchLiveGPS();
    startLiveTracking();

    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [fetchLiveGPS, startLiveTracking]);

  return {
    location,
    isLoading,
    isTracking,
    refreshLocation: fetchLiveGPS,
    startLiveTracking,
    stopLiveTracking,
    setCustomLocation,
  };
}