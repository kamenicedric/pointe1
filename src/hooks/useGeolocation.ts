import { useState, useEffect, useCallback } from 'react';
import type { GeoPosition } from '@/types/attendance';

interface GeolocationState {
  position: GeoPosition | null;
  error: string | null;
  isLoading: boolean;
  isSupported: boolean;
  permissionStatus: 'granted' | 'denied' | 'prompt' | 'unknown';
}

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    position: null,
    error: null,
    isLoading: false,
    isSupported: 'geolocation' in navigator,
    permissionStatus: 'unknown',
  });

  const checkPermission = useCallback(async () => {
    if (!navigator.permissions) return;
    
    try {
      const result = await navigator.permissions.query({ name: 'geolocation' });
      setState(prev => ({ ...prev, permissionStatus: result.state as GeolocationState['permissionStatus'] }));
      
      result.addEventListener('change', () => {
        setState(prev => ({ ...prev, permissionStatus: result.state as GeolocationState['permissionStatus'] }));
      });
    } catch {
      // Permission API not supported
    }
  }, []);

  const requestPosition = useCallback((): Promise<GeoPosition> => {
    return new Promise((resolve, reject) => {
      if (!state.isSupported) {
        reject(new Error('Géolocalisation non supportée'));
        return;
      }

      setState(prev => ({ ...prev, isLoading: true, error: null }));

      const options: PositionOptions = {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0,
      };

      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const position: GeoPosition = {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
            timestamp: pos.timestamp,
          };
          
          setState(prev => ({
            ...prev,
            position,
            isLoading: false,
            error: null,
            permissionStatus: 'granted',
          }));
          
          resolve(position);
        },
        (err) => {
          let errorMessage = 'Erreur de géolocalisation';
          
          switch (err.code) {
            case err.PERMISSION_DENIED:
              errorMessage = 'Accès à la position refusé';
              setState(prev => ({ ...prev, permissionStatus: 'denied' }));
              break;
            case err.POSITION_UNAVAILABLE:
              errorMessage = 'Position indisponible';
              break;
            case err.TIMEOUT:
              errorMessage = 'Délai d\'attente dépassé';
              break;
          }
          
          setState(prev => ({
            ...prev,
            error: errorMessage,
            isLoading: false,
          }));
          
          reject(new Error(errorMessage));
        },
        options
      );
    });
  }, [state.isSupported]);

  const calculateDistance = useCallback((
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number => {
    const R = 6371e3; // Earth radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
  }, []);

  const isWithinRadius = useCallback((
    siteLat: number,
    siteLon: number,
    radius: number
  ): { isWithin: boolean; distance: number } | null => {
    if (!state.position) return null;
    
    const distance = calculateDistance(
      state.position.latitude,
      state.position.longitude,
      siteLat,
      siteLon
    );
    
    return {
      isWithin: distance <= radius,
      distance: Math.round(distance),
    };
  }, [state.position, calculateDistance]);

  useEffect(() => {
    checkPermission();
  }, [checkPermission]);

  return {
    ...state,
    requestPosition,
    calculateDistance,
    isWithinRadius,
  };
}
