import { meshEngine } from './engine';
import { BLETransport } from './ble';
import { SimulatorTransport } from './simulator';

let isInitialized = false;

export async function initMeshNetwork() {
  if (isInitialized) return meshEngine;

  // Register real BLE (will fail gracefully if not on device)
  meshEngine.registerTransport(new BLETransport());
  
  // Register Simulator for UI prototyping & testing logic
  meshEngine.registerTransport(new SimulatorTransport());

  await meshEngine.start();
  isInitialized = true;
  
  return meshEngine;
}

export { meshEngine };
export type { MeshNode, MeshTransport } from './types';
