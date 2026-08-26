import type { EmergencyPacket } from '../types';

export interface MeshNode {
  id: string; // e.g., RM-ABCD
  lastSeen: number;
  rssi?: number;
  isGateway?: boolean;
}

export interface MeshTransport {
  name: string;
  isAvailable: () => Promise<boolean>;
  start: () => Promise<void>;
  stop: () => Promise<void>;
  broadcastPacket: (packet: EmergencyPacket) => Promise<boolean>;
  onPacketReceived: (callback: (packet: EmergencyPacket) => void) => void;
  onNodeDiscovered: (callback: (node: MeshNode) => void) => void;
}
