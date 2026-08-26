import type { EmergencyPacket } from '../types';
import type { MeshTransport, MeshNode } from './types';
import { getDeviceId } from '../sensors';
import { updateActiveSOSState, getActiveSOS } from '../storage';

class MeshEngine {
  private transports: MeshTransport[] = [];
  private seenPackets = new Set<string>();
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
    // Prevent broadcasting our own packet forever (append state to allow state upgrades)
    const hash = `${packet.id}_${packet.delivery_state}`;
    this.seenPackets.add(hash);
    
    this.log(`Broadcasting packet [${packet.id}] (State: ${packet.delivery_state}, TTL: ${packet.ttl})`);
    
    let sent = false;
    for (const t of this.transports) {
      if (await t.broadcastPacket(packet)) {
        sent = true;
      }
    }
    return sent;
  }

  private async handleIncomingPacket(packet: EmergencyPacket) {
    // Duplicate Prevention allowing state upgrades (Phase 4/7)
    const hash = `${packet.id}_${packet.delivery_state}`;
    if (this.seenPackets.has(hash)) {
      this.log(`Discarding duplicate packet: ${packet.id} (State: ${packet.delivery_state})`);
      return;
    }

    this.seenPackets.add(hash);
    this.log(`Received NEW packet: ${packet.id} from ${packet.sender_id} (State: ${packet.delivery_state})`);

    // If I am the sender of this packet, update my active SOS state!
    const myActiveSos = await getActiveSOS();
    if (myActiveSos && myActiveSos.id === packet.id) {
      // Prioritize TEAM_ASSIGNED over everything else
      if (packet.delivery_state === 'TEAM_ASSIGNED' && myActiveSos.delivery_state !== 'TEAM_ASSIGNED') {
         this.log('RESCUE TEAM ASSIGNED! Updating local SOS.');
         await updateActiveSOSState('TEAM_ASSIGNED');
      } else if (myActiveSos.delivery_state === 'SOS_CREATED') {
         this.log('My SOS was relayed! State -> RELAY_FOUND');
         await updateActiveSOSState('RELAY_FOUND');
      }
      return; // Do not relay my own packet back again
    }

    // Phase 4: Automatic Relay & TTL Decrement
    if (packet.ttl <= 1) {
      this.log(`Packet ${packet.id} died (TTL reached 0).`);
      return;
    }

    const relayedPacket: EmergencyPacket = {
      ...packet,
      ttl: packet.ttl - 1,
      hop_count: packet.hop_count + 1,
      // If we are a gateway, we could change delivery state here, but for now we just relay
    };

    this.log(`Relaying packet ${packet.id} (New TTL: ${relayedPacket.ttl})`);
    await this.broadcast(relayedPacket);
  }

  private handleNodeDiscovered(node: MeshNode) {
    this.activeNodes.set(node.id, { ...node, lastSeen: Date.now() });
    this.notifyNodeListeners();
  }

  // --- UI Helpers ---

  public getNodes(): MeshNode[] {
    // Cleanup nodes older than 30 seconds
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
