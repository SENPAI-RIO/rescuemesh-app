export type EmergencyPriority = 'CRITICAL' | 'URGENT' | 'NORMAL';

export type SOSDeliveryState = 
  | 'SOS_CREATED'
  | 'SEARCHING_FOR_RELAY'
  | 'RELAY_FOUND'
  | 'FORWARDED'
  | 'GATEWAY_REACHED'
  | 'RESCUE_CENTRE_RECEIVED'
  | 'ACKNOWLEDGED'
  | 'TEAM_ASSIGNED'
  | 'TEAM_ON_THE_WAY'
  | 'RESCUED';

export interface EmergencyPacket {
  id: string; // Unique SOS ID (e.g., RM-10342)
  sender_id: string;
  emergency_type: string;
  people_count: number;
  medical_req: boolean;
  food_req: boolean;
  water_req: boolean;
  evac_req: boolean;
  shelter_req: boolean;
  injured: boolean;
  trapped: boolean;
  vulnerable: boolean;
  info: string; // User description
  
  // Sensor Data
  lat: number | null;
  lng: number | null;
  accuracy: number | null;
  battery: number | null;
  
  // Networking Data
  timestamp: number;
  ttl: number;
  hop_count: number;
  
  // Local state tracking
  delivery_state: SOSDeliveryState;
  state_version: number;
  
  // Cryptography
  signature?: string;
  
  // Optional fragmentation info
  fragment_index?: number;
  total_fragments?: number;
}
