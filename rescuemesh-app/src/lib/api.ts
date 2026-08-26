import type { EmergencyPacket } from './types';

// Mock API service to simulate WebSocket connection to Rescue Command Center
class CloudSyncService {
  private isConnected = false;
  private syncQueue: EmergencyPacket[] = [];
  
  public connect() {
    this.isConnected = true;
    console.log('[CloudSync] Connected to Rescue Command WebSocket');
    this.processQueue();
  }
  
  public disconnect() {
    this.isConnected = false;
    console.log('[CloudSync] Disconnected from Rescue Command');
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
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Once synced, the packet state upgrades
    console.log(`[CloudSync] Successfully synced packet ${packet.id} to Command Center`);
    return true;
  }

  private async processQueue() {
    if (!this.isConnected || this.syncQueue.length === 0) return;
    
    console.log(`[CloudSync] Processing queue of ${this.syncQueue.length} packets...`);
    const queue = [...this.syncQueue];
    this.syncQueue = [];
    
    for (const p of queue) {
      await this.syncPacket(p);
    }
  }
}

export const cloudSync = new CloudSyncService();
