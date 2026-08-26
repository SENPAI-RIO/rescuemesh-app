import type { EmergencyPacket } from './types';
import { calculateTriage } from './triage';
import type { TriageResult } from './triage';

export interface FusedIncident {
  id: string; // Group ID
  packets: EmergencyPacket[];
  center_lat: number;
  center_lng: number;
  total_people: number;
  triage: TriageResult;
  timestamp: number; // Most recent update
}

// Haversine formula for distance in meters
function getDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371e3; // metres
  const φ1 = lat1 * Math.PI/180;
  const φ2 = lat2 * Math.PI/180;
  const Δφ = (lat2-lat1) * Math.PI/180;
  const Δλ = (lon2-lon1) * Math.PI/180;

  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ/2) * Math.sin(Δλ/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

export function fuseIncidents(packets: EmergencyPacket[]): FusedIncident[] {
  const fused: FusedIncident[] = [];
  
  // Very naive clustering for prototype: O(n^2) 
  // If a packet is within 100 meters of an existing cluster center, add to cluster.
  for (const p of packets) {
    if (p.lat === null || p.lng === null) continue; // Skip packets without location
    
    let added = false;
    for (const f of fused) {
      const dist = getDistanceMeters(p.lat, p.lng, f.center_lat, f.center_lng);
      
      // If within 100 meters and same general emergency type (or just close enough)
      if (dist < 100) {
        f.packets.push(p);
        f.total_people += p.people_count;
        
        // Recalculate center
        f.center_lat = f.packets.reduce((sum, pkt) => sum + (pkt.lat || 0), 0) / f.packets.length;
        f.center_lng = f.packets.reduce((sum, pkt) => sum + (pkt.lng || 0), 0) / f.packets.length;
        
        // Keep most recent timestamp
        f.timestamp = Math.max(f.timestamp, p.timestamp);
        
        // Recalculate triage based on most severe packet in cluster
        const triage = calculateTriage(p);
        if (triage.score > f.triage.score) {
          f.triage = triage;
        }
        
        added = true;
        break;
      }
    }
    
    if (!added) {
      fused.push({
        id: `INCIDENT-${p.id}`,
        packets: [p],
        center_lat: p.lat,
        center_lng: p.lng,
        total_people: p.people_count,
        triage: calculateTriage(p),
        timestamp: p.timestamp
      });
    }
  }
  
  // Sort by highest triage score first
  return fused.sort((a, b) => b.triage.score - a.triage.score);
}
