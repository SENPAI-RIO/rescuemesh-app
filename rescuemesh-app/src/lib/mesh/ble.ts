import { NativeRescueMesh } from './native';
import type { EmergencyPacket } from '../types';
import type { MeshTransport, MeshNode } from './types';

export class BLETransport implements MeshTransport {
  public name = 'BLETransport';
  private packetCallback?: (packet: EmergencyPacket) => void;
  private nodeCallback?: (node: MeshNode) => void;

  private packetBuffer = new Map<string, { fragments: string[], received: number, total: number }>();

  async isAvailable() {
    return true; // We assume the native plugin handles its own availability/permissions
  }

  async start() {
    try {
      await NativeRescueMesh.startBle();
      console.log('BLETransport started Native BLE server & scanner');

      await NativeRescueMesh.addListener('onNodeDiscovered', (event) => {
        if (this.nodeCallback) {
          this.nodeCallback({
            id: event.id,
            lastSeen: Date.now(),
            rssi: event.rssi
          });
        }
      });

      await NativeRescueMesh.addListener('onPacketReceived', (event) => {
        if (this.packetCallback) {
          try {
            const partial = JSON.parse(event.packet);
            this.handleIncomingFragment(partial);
          } catch (e) {
            console.error('Failed to parse incoming BLE packet', e);
          }
        }
      });

    } catch (e) {
      console.error('BLETransport start failed', e);
    }
  }

  async stop() {
    try {
      await NativeRescueMesh.stopBle();
      console.log('BLETransport stopped');
    } catch (e) {
      console.error('BLETransport stop failed', e);
    }
  }

  async broadcastPacket(packet: EmergencyPacket) {
    try {
      const packetStr = JSON.stringify(packet);
      // Fragment packet if larger than a safe MTU (e.g. 500 bytes payload max)
      const MAX_PAYLOAD = 450; 
      if (packetStr.length <= MAX_PAYLOAD) {
        await NativeRescueMesh.broadcastPacket({ packet: packetStr });
      } else {
        const total = Math.ceil(packetStr.length / MAX_PAYLOAD);
        for (let i = 0; i < total; i++) {
          const fragment = packetStr.slice(i * MAX_PAYLOAD, (i + 1) * MAX_PAYLOAD);
          const fragPacket = {
            id: packet.id,
            fragment_index: i,
            total_fragments: total,
            data: fragment
          };
          await NativeRescueMesh.broadcastPacket({ packet: JSON.stringify(fragPacket) });
          // small delay between fragments
          await new Promise(r => setTimeout(r, 100));
        }
      }
      return true;
    } catch (e) {
      console.error('BLETransport broadcast failed', e);
      return false;
    }
  }

  private handleIncomingFragment(frag: any) {
    // If it's a full packet (no fragment_index), just send it up
    if (frag.fragment_index === undefined) {
      if (this.packetCallback) this.packetCallback(frag as EmergencyPacket);
      return;
    }

    // Handle reassembly
    const msgId = frag.id;
    if (!this.packetBuffer.has(msgId)) {
      this.packetBuffer.set(msgId, {
        fragments: new Array(frag.total_fragments).fill(''),
        received: 0,
        total: frag.total_fragments
      });
    }

    const state = this.packetBuffer.get(msgId)!;
    if (!state.fragments[frag.fragment_index]) {
      state.fragments[frag.fragment_index] = frag.data;
      state.received++;
      if (state.received === state.total) {
        const fullStr = state.fragments.join('');
        this.packetBuffer.delete(msgId);
        try {
          const fullPacket = JSON.parse(fullStr) as EmergencyPacket;
          if (this.packetCallback) this.packetCallback(fullPacket);
        } catch (e) {
          console.error('Failed to parse reassembled packet', e);
        }
      }
    }
  }

  onPacketReceived(callback: (packet: EmergencyPacket) => void) {
    this.packetCallback = callback;
  }

  onNodeDiscovered(callback: (node: MeshNode) => void) {
    this.nodeCallback = callback;
  }
}
