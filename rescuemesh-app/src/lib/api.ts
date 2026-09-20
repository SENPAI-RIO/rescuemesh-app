import type { EmergencyPacket } from './types';

// Fetch API Key from Env variables instead of hardcoding
const GATEWAY_API_KEY = import.meta.env.VITE_GATEWAY_API_KEY || '';
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://10.0.2.2:8000'; // 10.0.2.2 for Android Emulator

class CloudSyncService {
  private isConnected = false;
  private syncQueue: EmergencyPacket[] = [];
  
  public connect() {
    this.isConnected = true;
    console.log('[CloudSync] Connected to Internet');
    this.processQueue();
  }
  
  public disconnect() {
    this.isConnected = false;
    console.log('[CloudSync] Disconnected from Internet');
  }

  public getStatus() {
    return this.isConnected;
  }

  public async syncPacket(packet: EmergencyPacket): Promise<boolean> {
    if (!this.isConnected) {
      this.syncQueue.push(packet);
      console.log(`[CloudSync] Offline. Packet ${packet.id} queued for sync.`);
      return false;
    }
    
    try {
      // Map frontend fields to backend schema
      const payload = {
        message_id: packet.id,
        sender_id: packet.sender_id,
        location_lat: packet.lat || 0,
        location_lng: packet.lng || 0,
        emergency_type: packet.emergency_type,
        people_count: packet.people_count,
        medical_required: packet.medical_req,
        food_req: packet.food_req || false,
        water_req: packet.water_req || false,
        evac_req: packet.evac_req || false,
        shelter_req: packet.shelter_req || false,
        injured: packet.injured || false,
        trapped: packet.trapped || false,
        vulnerable: packet.vulnerable || false,
        info: packet.info || '',
        battery_level: packet.battery || 0,
        timestamp: packet.timestamp,
        signature: packet.signature || ''
      };

      const response = await fetch(`${BACKEND_URL}/sos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': GATEWAY_API_KEY
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        if (response.status === 409) {
          console.log(`[CloudSync] Packet ${packet.id} already received by backend.`);
          return true; // Consider it synced
        }
        console.error(`[CloudSync] Failed to sync: HTTP ${response.status}`);
        return false;
      }
      
      console.log(`[CloudSync] Successfully synced packet ${packet.id} to Command Center`);
      return true;
    } catch (e) {
      console.error(`[CloudSync] Error syncing packet ${packet.id}`, e);
      return false;
    }
  }

  private async processQueue() {
    if (!this.isConnected || this.syncQueue.length === 0) return;
    
    console.log(`[CloudSync] Processing queue of ${this.syncQueue.length} packets...`);
    const queue = [...this.syncQueue];
    this.syncQueue = [];
    
    for (const p of queue) {
      const success = await this.syncPacket(p);
      if (!success && p.ttl > 0) {
        this.syncQueue.push(p); // requeue if it failed (e.g. transient network error)
      }
    }
  }
}

export const cloudSync = new CloudSyncService();
