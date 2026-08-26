import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, MapPin, Battery, Activity } from 'lucide-react';
import BottomNav from '../components/BottomNav';
import { getActiveSOS, clearActiveSOS } from '../lib/storage';
import { initMeshNetwork } from '../lib/mesh';
import { announce } from '../lib/accessibility';
import type { EmergencyPacket, SOSDeliveryState } from '../lib/types';

export default function MySOSPage() {
  const navigate = useNavigate();
  const [sos, setSos] = useState<EmergencyPacket | null>(null);
  const [loading, setLoading] = useState(true);
  const prevStateRef = useRef<string | null>(null);

  useEffect(() => {
    async function loadSOS() {
      const active = await getActiveSOS();
      setSos(active);
      
      if (active && active.delivery_state !== prevStateRef.current) {
        if (active.delivery_state === 'TEAM_ASSIGNED') {
          announce('Rescue team assigned. Help is on the way. Please stay calm.');
        } else if (active.delivery_state === 'RELAY_FOUND') {
          announce('SOS picked up by nearby device.');
        }
        prevStateRef.current = active.delivery_state;
      }
      
      setLoading(false);
    }

    loadSOS();
    
    async function setupListeners() {
      const engine = await initMeshNetwork();
      return engine.subscribeLogs(async (msg) => {
        if (msg.includes('Updating local SOS') || msg.includes('My SOS was relayed')) {
          const updatedSos = await getActiveSOS();
          if (updatedSos) {
            setSos(updatedSos);
            if (updatedSos.delivery_state !== prevStateRef.current) {
              if (updatedSos.delivery_state === 'TEAM_ASSIGNED') {
                announce('Rescue team assigned. Help is on the way. Please stay calm.');
              }
              prevStateRef.current = updatedSos.delivery_state;
            }
          }
        }
      });
    }

    const unsubPromise = setupListeners();
    const interval = setInterval(loadSOS, 3000);

    return () => {
      clearInterval(interval);
      unsubPromise.then(unsub => unsub());
    };
  }, []);

  const clearSOS = async () => {
    await clearActiveSOS();
    setSos(null);
  };

  const STAGES: { state: SOSDeliveryState, label: string }[] = [
    { state: 'SOS_CREATED', label: 'SOS CREATED' },
    { state: 'RELAY_FOUND', label: 'RELAY FOUND' },
    { state: 'GATEWAY_REACHED', label: 'GATEWAY REACHED' },
    { state: 'RESCUE_CENTRE_RECEIVED', label: 'RESCUE CENTRE RECEIVED' },
    { state: 'TEAM_ASSIGNED', label: 'TEAM ASSIGNED' },
    { state: 'TEAM_ON_THE_WAY', label: 'TEAM ON THE WAY' },
    { state: 'RESCUED', label: 'RESCUED' }
  ];

  const STATE_WEIGHTS: Record<SOSDeliveryState, number> = {
    'SOS_CREATED': 0,
    'SEARCHING_FOR_RELAY': 0, // same visual step as created (working on relay)
    'RELAY_FOUND': 1,
    'FORWARDED': 1, // working on gateway
    'GATEWAY_REACHED': 2,
    'RESCUE_CENTRE_RECEIVED': 3,
    'ACKNOWLEDGED': 3,
    'TEAM_ASSIGNED': 4,
    'TEAM_ON_THE_WAY': 5,
    'RESCUED': 6
  };

  if (loading) {
    return (
      <div className="h-full flex flex-col bg-primary-light">
        <div className="flex-1 flex items-center justify-center">
          <Activity className="w-8 h-8 text-primary animate-spin" />
        </div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-primary-light">
      <div className="p-4 flex items-center gap-3 border-b-2 border-primary-dark sticky top-0 bg-primary-light z-20">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full active:bg-primary-dark/10 transition-colors text-primary-dark">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-bold text-primary-dark">My SOS</h1>
      </div>

      <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-6 pb-24">
        {!sos ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center opacity-60">
            <CheckCircle2 className="w-16 h-16 text-primary-dark mb-4 opacity-50" strokeWidth={1} />
            <p className="font-bold text-primary-dark text-lg">No active emergency</p>
            <p className="text-sm font-medium text-primary-dark/70 max-w-[200px] mt-2">
              If you are in danger, please navigate to Home and press SOS.
            </p>
          </div>
        ) : (
          <>
            {/* Active SOS Header Card */}
            <div className="bg-critical/10 border-2 border-critical shadow-sm rounded-3xl p-5 relative overflow-hidden animate-slide-up stagger-1">
              <div className="absolute top-0 right-0 p-3 flex items-center gap-1">
                <div className="w-2.5 h-2.5 rounded-full bg-critical animate-pulse" />
                <span className="text-xs font-bold text-critical tracking-widest">ACTIVE</span>
              </div>
              
              <h2 className="text-2xl font-black text-primary-dark uppercase tracking-tight mb-1">
                {sos.emergency_type}
              </h2>
              <div className="flex flex-wrap gap-2 mb-4">
                <span className="bg-white/50 px-2 py-1 rounded font-bold text-xs text-primary-dark">
                  {sos.people_count} People
                </span>
                {sos.medical_req && (
                  <span className="bg-white/50 px-2 py-1 rounded font-bold text-xs text-primary-dark">
                    Medical Info
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs font-semibold text-primary-dark/70 mb-4">
                <div className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4" />
                  {sos.lat ? `${sos.lat.toFixed(3)}, ${sos.lng?.toFixed(3)}` : 'No GPS'}
                </div>
                <div className="flex items-center gap-1.5">
                  <Battery className="w-4 h-4" />
                  {sos.battery ? `${Math.round(sos.battery * 100)}%` : '??'}
                </div>
              </div>

              {sos.info && (
                <div className="bg-white/40 p-3 rounded-xl text-sm font-medium text-primary-dark border border-primary-dark/10">
                  "{sos.info}"
                </div>
              )}
            </div>

            {/* Timeline */}
            <div className="px-2 animate-slide-up stagger-2">
              <h3 className="text-sm font-bold uppercase text-primary-dark/50 mb-4 tracking-wider">Rescue Status</h3>
              
              <div className="relative border-l-2 border-primary-dark/20 ml-3 flex flex-col gap-6 py-2">
                {STAGES.map((stage, idx) => {
                  const currentWeight = STATE_WEIGHTS[sos.delivery_state];
                  const isCompleted = idx < currentWeight;
                  const isCurrent = idx === currentWeight;

                  return (
                    <div key={stage.state} className="relative pl-6 flex items-center min-h-[24px]">
                      {/* Node Icon */}
                      <div className="absolute -left-[13px] bg-primary-light">
                        {isCompleted ? (
                          <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center border-2 border-primary-dark">
                            <CheckCircle2 className="w-4 h-4 text-primary-dark" />
                          </div>
                        ) : isCurrent ? (
                          <div className="w-6 h-6 rounded-full bg-urgent flex items-center justify-center border-2 border-primary-dark shadow-[0_0_0_4px_rgba(232,138,36,0.2)]">
                            <Clock className="w-3.5 h-3.5 text-primary-dark" />
                          </div>
                        ) : (
                          <div className="w-6 h-6 rounded-full bg-primary-light border-2 border-primary-dark/20" />
                        )}
                      </div>

                      {/* Label */}
                      <span className={`text-xs font-bold tracking-widest uppercase ${
                        isCompleted ? 'text-primary-dark' :
                        isCurrent ? 'text-urgent' :
                        'text-primary-dark/30'
                      }`}>
                        {stage.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <button 
              onClick={clearSOS}
              className="mt-6 text-xs font-bold text-primary-dark/40 underline text-center w-full py-4 active:text-primary-dark/70 transition-colors animate-slide-up stagger-3"
            >
              (Debug: Clear Active SOS)
            </button>
          </>
        )}
      </div>

      <BottomNav />
    </div>
  );
}
