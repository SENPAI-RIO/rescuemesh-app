import type { EmergencyPacket, EmergencyPriority } from './types';

export interface TriageResult {
  score: number; // 0 to 100
  priority: EmergencyPriority;
  tags: string[];
}

export function calculateTriage(packet: EmergencyPacket): TriageResult {
  let score = 0;
  const tags: string[] = [];

  // Base score on people count (max 20 points)
  score += Math.min(packet.people_count * 5, 20);

  if (packet.medical_req) {
    score += 40;
    tags.push('Medical Emergency');
  }

  if (packet.evac_req) {
    score += 30;
    tags.push('Evacuation');
  }

  if (packet.emergency_type === 'flood' || packet.emergency_type === 'earthquake') {
    score += 20;
    tags.push('Severe Disaster');
  }

  if (packet.battery !== null && packet.battery < 0.15) {
    score += 15;
    tags.push('Low Battery');
  }

  // Cap at 100
  score = Math.min(score, 100);

  let priority: EmergencyPriority = 'NORMAL';
  if (score >= 70) priority = 'CRITICAL';
  else if (score >= 40) priority = 'URGENT';

  return { score, priority, tags };
}

export function getPriorityColor(priority: EmergencyPriority): string {
  switch (priority) {
    case 'CRITICAL': return 'bg-critical text-white';
    case 'URGENT': return 'bg-urgent text-primary-dark';
    case 'NORMAL': return 'bg-primary text-primary-dark';
  }
}
