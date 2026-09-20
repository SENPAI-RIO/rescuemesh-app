import { Geolocation } from '@capacitor/geolocation';
import { Device } from '@capacitor/device';

export interface LocationData {
  lat: number;
  lng: number;
  accuracy: number;
}

export interface BatteryData {
  level: number; // 0.0 to 1.0
  isCharging: boolean;
}

export async function getCurrentLocation(): Promise<LocationData | null> {
  try {
    const hasPermission = await Geolocation.checkPermissions();
    if (hasPermission.location !== 'granted') {
      const request = await Geolocation.requestPermissions();
      if (request.location !== 'granted') {
        return null; // Permission denied
      }
    }
    
    const position = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 10000
    });
    
    return {
      lat: position.coords.latitude,
      lng: position.coords.longitude,
      accuracy: position.coords.accuracy,
    };
  } catch (error) {
    console.warn('Geolocation failed, trying fallback...', error);
    return null;
  }
}

export async function getBatteryStatus(): Promise<BatteryData | null> {
  try {
    const info = await Device.getBatteryInfo();
    return {
      level: info.batteryLevel ?? 1.0, // fallback to 100% if unknown
      isCharging: info.isCharging ?? false
    };
  } catch (error) {
    console.warn('Battery API failed', error);
    return null;
  }
}

export async function getBatteryLevel(): Promise<number | null> {
  const status = await getBatteryStatus();
  return status ? Math.round(status.level * 100) : null;
}

export async function getDeviceId(): Promise<string> {
  try {
    const info = await Device.getId();
    // Return a short 6-character uppercase ID based on the UUID
    return 'RM-' + (info.identifier || 'UNKNOWN').substring(0, 4).toUpperCase();
  } catch (e) {
    return 'RM-DEMO';
  }
}
