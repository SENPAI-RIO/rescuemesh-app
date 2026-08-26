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

export async function updateActiveSOSState(newState: EmergencyPacket['delivery_state']): Promise<void> {
  const active = await getActiveSOS();
  if (active) {
    active.delivery_state = newState;
    await saveActiveSOS(active);
  }
}
