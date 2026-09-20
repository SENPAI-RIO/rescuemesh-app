import { registerPlugin } from '@capacitor/core';
export interface RescueMeshPlugin {
  getPublicKey(): Promise<{ publicKey: string }>;
  signData(options: { data: string }): Promise<{ signature: string }>;
  startBle(): Promise<void>;
  stopBle(): Promise<void>;
  broadcastPacket(options: { packet: string }): Promise<void>;
  addListener(
    eventName: 'onPacketReceived',
    listenerFunc: (event: { packet: string }) => void
  ): Promise<any>;
  addListener(
    eventName: 'onNodeDiscovered',
    listenerFunc: (event: { id: string; rssi?: number }) => void
  ): Promise<any>;
}

export const NativeRescueMesh = registerPlugin<RescueMeshPlugin>('RescueMesh');
