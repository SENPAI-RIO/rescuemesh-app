import type { EmergencyPacket } from '../types';
import type { MeshTransport, MeshNode } from './types';

export class SimulatorTransport implements MeshTransport {
  public name = 'SimulatorTransport';
  private packetCallback?: (packet: EmergencyPacket) => void;
  private nodeCallback?: (node: MeshNode) => void;
  private timer?: ReturnType<typeof setInterval>;
  
  // We simulate 3 other nodes in the mesh
  private mockNodes: MeshNode[] = [
    { id: 'RM-A1B2', lastSeen: Date.now(), rssi: -45 },
    { id: 'RM-C3D4', lastSeen: Date.now(), rssi: -62 },
    { id: 'RM-E5F6', lastSeen: Date.now(), rssi: -80, isGateway: true }
  ];

  async isAvailable() {
    return true; // Simulator always available
  }

  async start() {
    // Randomly discover nodes over time
    this.timer = setInterval(() => {
      if (!this.nodeCallback) return;
      // Pick a random mock node and "discover" it
      const node = this.mockNodes[Math.floor(Math.random() * this.mockNodes.length)];
      node.lastSeen = Date.now();
      // Jitter RSSI
      node.rssi = (node.rssi || -50) + (Math.random() * 10 - 5);
      this.nodeCallback({ ...node });
      
      // Occasionally simulate receiving a packet from someone else
      if (Math.random() > 0.9 && this.packetCallback) {
        const dummyPacket: EmergencyPacket = {
          id: `SOS-SIM-${Math.floor(Math.random() * 1000)}`,
          sender_id: node.id,
          emergency_type: 'medical',
          people_count: 1,
          medical_req: true,
          food_req: false,
          water_req: false,
          evac_req: false,
          shelter_req: false,
          injured: false,
          trapped: false,
          vulnerable: false,
          info: 'Simulated packet from neighbor',
          lat: 20.29 + (Math.random() * 0.01 - 0.005),
          lng: 85.82 + (Math.random() * 0.01 - 0.005),
          accuracy: 10,
          battery: 0.5,
          timestamp: Date.now(),
          ttl: 8, // been hopped twice
          hop_count: 2,
          delivery_state: 'RELAY_FOUND',
          state_version: 1
        };
        this.packetCallback(dummyPacket);
      }
    }, 3000);
  }

  async stop() {
    if (this.timer) clearInterval(this.timer);
  }

  async broadcastPacket(packet: EmergencyPacket) {
    // In a real transport, this would emit BLE Advertising packets
    // In simulator, we just pretend we sent it, and maybe simulate a bounce back later
    
    // Simulate someone echoing it back after 5 seconds to test duplicate detection and state transition
    setTimeout(() => {
      if (this.packetCallback) {
        this.packetCallback({ ...packet }); 
      }
    }, 5000);
    
    return true;
  }

  onPacketReceived(callback: (packet: EmergencyPacket) => void) {
    this.packetCallback = callback;
  }

  onNodeDiscovered(callback: (node: MeshNode) => void) {
    this.nodeCallback = callback;
  }
}
