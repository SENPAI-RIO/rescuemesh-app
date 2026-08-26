import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Network, Activity, ArrowLeft, Radio } from 'lucide-react';
import BottomNav from '../components/BottomNav';
import { initMeshNetwork } from '../lib/mesh';
import type { MeshNode } from '../lib/mesh';

export default function NetworkPage() {
  const navigate = useNavigate();
  const [nodes, setNodes] = useState<MeshNode[]>([]);
  const [logs, setLogs] = useState<string[]>([]);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    let unsubs: (() => void)[] = [];
    
    async function setup() {
      const engine = await initMeshNetwork();
      
      const unsubNodes = engine.subscribeNodes((newNodes) => {
        setNodes(newNodes);
      });
      
      const unsubLogs = engine.subscribeLogs((msg) => {
        setLogs(prev => [msg, ...prev].slice(0, 50));
      });
      
      unsubs.push(unsubNodes, unsubLogs);
      setIsInitializing(false);
    }
    
    setup();
    return () => {
      unsubs.forEach(fn => fn());
    };
  }, []);

  return (
    <div className="h-full flex flex-col bg-primary-light">
      <div className="p-4 flex items-center gap-3 border-b-2 border-primary-dark sticky top-0 bg-primary-light z-20">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full active:bg-primary-dark/10 transition-colors text-primary-dark">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-bold text-primary-dark">Mesh Network</h1>
      </div>

      <div className="flex-1 overflow-y-auto p-5 pb-24 flex flex-col gap-6">
        
        {isInitializing ? (
          <div className="flex-1 flex flex-col items-center justify-center text-primary-dark/50">
            <Activity className="w-8 h-8 animate-spin mb-4" />
            <span className="font-bold">Initializing Mesh Engine...</span>
          </div>
        ) : (
          <>
            {/* Status Card */}
            <div className="bg-primary border-2 border-primary-dark rounded-3xl p-5 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-white animate-pulse" />
                  <span className="font-bold text-lg text-primary-dark uppercase">Engine Active</span>
                </div>
                <Network className="w-6 h-6 text-primary-dark opacity-50" />
              </div>
              <p className="font-semibold text-primary-dark">
                {nodes.length} Active Node{nodes.length === 1 ? '' : 's'}
              </p>
              <p className="text-sm font-medium text-primary-dark/80 mt-1">
                Your device is actively relaying emergency packets.
              </p>
            </div>

            {/* Nodes List */}
            <div>
              <h3 className="text-sm font-bold uppercase text-primary-dark/50 mb-3 tracking-wider">Nearby Devices</h3>
              {nodes.length === 0 ? (
                <div className="bg-white/40 border-2 border-primary-dark/20 border-dashed rounded-2xl p-6 text-center">
                  <Radio className="w-8 h-8 text-primary-dark/30 mx-auto mb-2" />
                  <span className="text-sm font-semibold text-primary-dark/50">Searching for peers...</span>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {nodes.map((node) => (
                    <div key={node.id} className="bg-white/60 border-2 border-primary-dark/20 rounded-2xl p-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary-dark/10 flex items-center justify-center">
                          <Radio className="w-5 h-5 text-primary-dark" />
                        </div>
                        <div>
                          <p className="font-bold text-primary-dark font-mono text-sm">{node.id}</p>
                          <p className="text-xs font-semibold text-primary-dark/60 mt-0.5">
                            {node.isGateway ? 'Gateway Node' : 'Citizen Node'}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-bold text-primary-dark/50 uppercase">Signal</p>
                        <p className="font-bold text-sm text-primary-dark">{node.rssi ? `${node.rssi} dBm` : 'N/A'}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Console Logs */}
            <div className="flex-1 mt-4">
              <h3 className="text-sm font-bold uppercase text-primary-dark/50 mb-3 tracking-wider">Engine Log</h3>
              <div className="bg-[#1e1e1e] rounded-xl p-4 h-64 overflow-y-auto border-2 border-primary-dark shadow-inner flex flex-col-reverse">
                {logs.length === 0 ? (
                  <span className="text-xs font-mono text-white/30">Waiting for activity...</span>
                ) : (
                  logs.map((log, i) => (
                    <div key={i} className="text-xs font-mono text-[#a5d6a7] mb-1 opacity-90 break-words">
                      {log}
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )}

      </div>
      <BottomNav />
    </div>
  );
}
