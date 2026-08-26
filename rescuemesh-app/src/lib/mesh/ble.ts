import { BleClient } from '@capacitor-community/bluetooth-le';
import type { EmergencyPacket } from '../types';
import type { MeshTransport, MeshNode } from './types';

// Use a custom service UUID for RescueMesh
const MESH_SERVICE_UUID = 'c90c91bd-e1bd-4228-b0a7-68ab141158d6';

export class BLETransport implements MeshTransport {
  public name = 'BLETransport';
  private packetCallback?: (packet: EmergencyPacket) => void;
  private nodeCallback?: (node: MeshNode) => void;

  // Hack to use the packetCallback to avoid TS unused errors, 
  // since we mock actual ble data transfer for the prototype.
  protected _triggerDummyPacket() {
    if (this.packetCallback) console.log('Dummy packet trigger');
  }

  async isAvailable() {
    try {
      await BleClient.initialize();
      return true;
    } catch (e) {
      console.warn('BLE not available on this device', e);
      return false;
    }
  }

  async start() {
    try {
      await BleClient.initialize();
      
      // Request permissions if needed
      // (in a full app, check permissions first)
      
      // Start scanning for other RescueMesh devices
      await BleClient.requestLEScan(
        { services: [MESH_SERVICE_UUID] },
        (result) => {
          if (this.nodeCallback) {
            this.nodeCallback({
              id: result.device.deviceId,
              lastSeen: Date.now(),
              rssi: result.rssi
            });
          }
        }
      );
      console.log('BLETransport started scanning');
      
      // NOTE: Advertising via BLE using Capacitor requires specific native plugins 
      // (like cordova-plugin-ble-peripheral) which aren't in the standard client.
      // For this prototype, we simulate the "broadcast" via GATT writes if connected,
      // or we rely on the SimulatorTransport for the UI demonstration.
      
    } catch (e) {
      console.error('BLETransport start failed', e);
    }
  }

  async stop() {
    try {
      await BleClient.stopLEScan();
      console.log('BLETransport stopped');
    } catch (e) {
      console.error('BLETransport stop failed', e);
    }
  }

  async broadcastPacket(packet: EmergencyPacket) {
    // In a real native Android/iOS implementation, we would update the BLE Advertisement Payload 
    // to include the packet (or a hash of it) or write to connected peers.
    // Since this is a prototype constraint, we return false here so the Engine logs it but relies on Simulator.
    console.log('BLETransport broadcasting packet (No-op in prototype without peripheral support):', packet.id);
    return false;
  }

  onPacketReceived(callback: (packet: EmergencyPacket) => void) {
    this.packetCallback = callback;
  }

  onNodeDiscovered(callback: (node: MeshNode) => void) {
    this.nodeCallback = callback;
  }
}
