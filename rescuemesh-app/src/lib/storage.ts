import { Preferences } from '@capacitor/preferences';
import type { EmergencyPacket } from './types';

const ACTIVE_SOS_KEY = 'rm_active_sos';

export async function saveActiveSOS(packet: EmergencyPacket): Promise<void> {
  await Preferences.set({
    key: ACTIVE_SOS_KEY,
    value: JSON.stringify(packet)
  });
}

export async function getActiveSOS(): Promise<EmergencyPacket | null> {
  const { value } = await Preferences.get({ key: ACTIVE_SOS_KEY });
  if (!value) return null;
  try {
    return JSON.parse(value) as EmergencyPacket;
  } catch (e) {
    console.error('Failed to parse SOS from storage', e);
    return null;
  }
}

export async function clearActiveSOS(): Promise<void> {
  await Preferences.remove({ key: ACTIVE_SOS_KEY });
}

export async function updateActiveSOSState(newState: EmergencyPacket['delivery_state'], stateVersion: number = 0): Promise<void> {
  const active = await getActiveSOS();
  if (active) {
    if (active.state_version === undefined || stateVersion >= active.state_version) {
      active.delivery_state = newState;
      active.state_version = stateVersion;
      await saveActiveSOS(active);
    }
  }
}

// --- Persistent Deduplication ---
const DEDUP_KEY = 'rm_seen_packets';

export async function getSeenPackets(): Promise<Record<string, number>> {
  const { value } = await Preferences.get({ key: DEDUP_KEY });
  if (!value) return {};
  try {
    return JSON.parse(value);
  } catch {
    return {};
  }
}

export async function addSeenPacket(packetId: string, stateVersion: number): Promise<void> {
  const seen = await getSeenPackets();
  seen[packetId] = Math.max(seen[packetId] || -1, stateVersion);
  
  // Cleanup old entries if map gets too large (e.g. > 1000)
  const keys = Object.keys(seen);
  if (keys.length > 1000) {
    // just delete 200 random/oldest entries
    const toDelete = keys.slice(0, 200);
    toDelete.forEach(k => delete seen[k]);
  }

  await Preferences.set({ key: DEDUP_KEY, value: JSON.stringify(seen) });
}

// Returns true if this packet with this or higher state version has been seen
export async function hasSeenPacket(packetId: string, stateVersion: number): Promise<boolean> {
  const seen = await getSeenPackets();
  return (seen[packetId] !== undefined && seen[packetId] >= stateVersion);
}

// --- Offline Queue ---
const QUEUE_KEY = 'rm_offline_queue';

export async function getOfflineQueue(): Promise<EmergencyPacket[]> {
  const { value } = await Preferences.get({ key: QUEUE_KEY });
  if (!value) return [];
  try {
    return JSON.parse(value);
  } catch {
    return [];
  }
}

export async function addToOfflineQueue(packet: EmergencyPacket): Promise<void> {
  const queue = await getOfflineQueue();
  // replace if exists
  const idx = queue.findIndex(p => p.id === packet.id);
  if (idx >= 0) queue[idx] = packet;
  else queue.push(packet);
  await Preferences.set({ key: QUEUE_KEY, value: JSON.stringify(queue) });
}

export async function removeFromOfflineQueue(packetId: string): Promise<void> {
  let queue = await getOfflineQueue();
  queue = queue.filter(p => p.id !== packetId);
  await Preferences.set({ key: QUEUE_KEY, value: JSON.stringify(queue) });
}
