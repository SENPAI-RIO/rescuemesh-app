import type { EmergencyPacket } from '../types';
import type { MeshTransport, MeshNode } from './types';
import { getDeviceId, getBatteryLevel } from '../sensors';
import { 
  updateActiveSOSState, 
  getActiveSOS, 
  addSeenPacket, 
  hasSeenPacket,
  addToOfflineQueue,
  removeFromOfflineQueue
} from '../storage';
import { NativeRescueMesh } from './native';

class MeshEngine {
  private transports: MeshTransport[] = [];
  private activeNodes = new Map<string, MeshNode>();
  
  // Listeners for UI
  private nodeListeners = new Set<(nodes: MeshNode[]) => void>();
  private logListeners = new Set<(msg: string) => void>();

  public isRunning = false;
  private deviceId = 'UNKNOWN';

  public registerTransport(transport: MeshTransport) {
    this.transports.push(transport);
  }

  public async start() {
    if (this.isRunning) return;
    this.deviceId = await getDeviceId();
    
    for (const t of this.transports) {
      if (await t.isAvailable()) {
        t.onPacketReceived(this.handleIncomingPacket.bind(this));
        t.onNodeDiscovered(this.handleNodeDiscovered.bind(this));
        await t.start();
        this.log(`Started transport: ${t.name}`);
      }
    }
    
    this.isRunning = true;
    this.log(`Mesh Engine started. Node ID: ${this.deviceId}`);

    // Start background queue retry loop
    this.processQueueLoop();
  }

  public async stop() {
    if (!this.isRunning) return;
    for (const t of this.transports) {
      await t.stop();
    }
    this.isRunning = false;
    this.log('Mesh Engine stopped.');
  }

  public async broadcast(packet: EmergencyPacket) {
    // If we are broadcasting our own new SOS, sign it.
    if (!packet.signature) {
      try {
        const toSign = JSON.stringify({
          id: packet.id,
          sender: packet.sender_id,
          timestamp: packet.timestamp
        });
        const sig = await NativeRescueMesh.signData({ data: toSign });
        packet.signature = sig.signature;
      } catch (e) {
        console.error('Failed to sign packet', e);
      }
    }

    await addSeenPacket(packet.id, packet.state_version);
    
    this.log(`Broadcasting packet [${packet.id}] (State: ${packet.delivery_state}, v${packet.state_version}, TTL: ${packet.ttl})`);
    
    let sent = false;
    for (const t of this.transports) {
      if (await t.broadcastPacket(packet)) {
        sent = true;
      }
    }

    if (!sent) {
      // Offline queue
      await addToOfflineQueue(packet);
    } else {
      await removeFromOfflineQueue(packet.id);
    }

    return sent;
  }

  private async handleIncomingPacket(packet: EmergencyPacket) {
    // Persistent deduplication & state version tracking
    if (await hasSeenPacket(packet.id, packet.state_version)) {
      this.log(`Discarding duplicate/stale packet: ${packet.id} (State: ${packet.delivery_state} v${packet.state_version})`);
      return;
    }

    await addSeenPacket(packet.id, packet.state_version);
    this.log(`Received NEW packet: ${packet.id} from ${packet.sender_id} (State: ${packet.delivery_state} v${packet.state_version})`);

    // Reverse path ACK / my own packet
    const myActiveSos = await getActiveSOS();
    if (myActiveSos && myActiveSos.id === packet.id) {
      if (packet.state_version > (myActiveSos.state_version || 0)) {
         this.log(`SOS Update! State -> ${packet.delivery_state}`);
         await updateActiveSOSState(packet.delivery_state, packet.state_version);
      }
      return; 
    }

    if (packet.ttl <= 1) {
      this.log(`Packet ${packet.id} died (TTL reached 0).`);
      return;
    }

    // Battery-aware routing: skip relay if battery is very low and this isn't my own emergency
    const myBattery = await getBatteryLevel();
    if (myBattery !== null && myBattery < 15) {
       this.log(`Skipping relay for ${packet.id} due to low battery (${myBattery}%)`);
       return;
    }

    const relayedPacket: EmergencyPacket = {
      ...packet,
      ttl: packet.ttl - 1,
      hop_count: packet.hop_count + 1,
    };

    this.log(`Relaying packet ${packet.id} (New TTL: ${relayedPacket.ttl})`);
    await this.broadcast(relayedPacket);
  }

  private handleNodeDiscovered(node: MeshNode) {
    this.activeNodes.set(node.id, { ...node, lastSeen: Date.now() });
    this.notifyNodeListeners();
  }

  private async processQueueLoop() {
    while (this.isRunning) {
      await new Promise(r => setTimeout(r, 10000)); // Every 10s retry offline queue if we have nodes
      if (!this.isRunning) break;
      
      const activeCount = this.getNodes().length;
      if (activeCount > 0) {
         // I am skipping actual import of getOfflineQueue in engine, wait, I need to add it to imports
         const { getOfflineQueue } = await import('../storage');
         const queue = await getOfflineQueue();
         for (const pkt of queue) {
            this.log(`Retrying offline packet ${pkt.id}`);
            await this.broadcast(pkt);
         }
      }
    }
  }

  // --- UI Helpers ---

  public getNodes(): MeshNode[] {
    const now = Date.now();
    for (const [id, node] of this.activeNodes.entries()) {
      if (now - node.lastSeen > 30000) {
        this.activeNodes.delete(id);
      }
    }
    return Array.from(this.activeNodes.values());
  }

  public subscribeNodes(callback: (nodes: MeshNode[]) => void) {
    this.nodeListeners.add(callback);
    callback(this.getNodes());
    return () => this.nodeListeners.delete(callback);
  }

  private notifyNodeListeners() {
    const nodes = this.getNodes();
    for (const cb of this.nodeListeners) cb(nodes);
  }

  public subscribeLogs(callback: (msg: string) => void) {
    this.logListeners.add(callback);
    return () => this.logListeners.delete(callback);
  }

  private log(msg: string) {
    const time = new Date().toISOString().substring(11, 19);
    const formatted = `[${time}] ${msg}`;
    console.log('[MeshEngine]', formatted);
    for (const cb of this.logListeners) cb(formatted);
  }
}

export const meshEngine = new MeshEngine();
