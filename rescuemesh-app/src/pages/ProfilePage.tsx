import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  HardDrive, Settings2, 
  Battery, ShieldCheck, CheckCircle2,
  Users, ChevronDown, ChevronUp, Copy
} from 'lucide-react';
import BottomNav from '../components/BottomNav';
import { getCurrentLocation, getBatteryStatus } from '../lib/sensors';
import type { LocationData, BatteryData } from '../lib/sensors';

export default function ProfilePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  
  const [location, setLocation] = useState<LocationData | null>(null);
  const [battery, setBattery] = useState<BatteryData | null>(null);

  useEffect(() => {
    async function loadSensors() {
      const loc = await getCurrentLocation();
      setLocation(loc);

      const bat = await getBatteryStatus();
      setBattery(bat);
    }
    loadSensors();
  }, []);

  // Mock ID
  const nodeId = "RM-7A3F-21C8";

  return (
    <div className="h-full w-full flex flex-col bg-primary-light text-primary-dark overflow-hidden font-sans">
      
      {/* Header */}
      <div className="bg-primary px-6 pt-12 pb-8 rounded-b-[40px] shadow-sm relative overflow-hidden flex-shrink-0">
        <div className="absolute top-0 right-0 w-48 h-48 bg-white/20 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
        
        <div className="flex items-center gap-4 relative z-10">
          <div className="w-16 h-16 bg-primary-light/40 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/40 shadow-inner p-1.5">
             <img src={`${import.meta.env.BASE_URL}custom-logo.jpg`} className="w-full h-full object-contain rounded-xl mix-blend-multiply" alt="Avatar" onError={(e) => e.currentTarget.style.display='none'} />
          </div>
          <div className="flex flex-col">
            <h1 className="font-heading font-extrabold text-2xl text-primary-dark leading-none">User</h1>
            <div className="flex items-center gap-1.5 mt-1.5">
              <div className="w-2 h-2 bg-[#5E9F58] rounded-full animate-pulse"></div>
              <span className="font-bold text-primary-dark text-xs">{t("mesh_node_active", "Mesh Node Active")}</span>
            </div>
            <button 
              onClick={() => { navigator.clipboard.writeText(nodeId); alert('Node ID copied to clipboard!'); }}
              className="flex items-center gap-1.5 mt-1 bg-primary-dark/5 w-fit px-2 py-0.5 rounded-md active:bg-primary-dark/10 transition-colors"
            >
              <span className="font-mono text-[10px] font-bold text-primary-dark/70 tracking-wider">ID: {nodeId}</span>
              <Copy className="w-3 h-3 text-primary-dark/40" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto px-5 py-6 pb-28 flex flex-col gap-6">

        {/* NODE HEALTH */}
        <SectionCard title={t("node_health", "Node Health")}>
          <div className="flex justify-between items-center mb-4">
            <h4 className="font-bold text-sm">Overall Status</h4>
            <span className="font-heading font-extrabold text-lg text-success">92%</span>
          </div>
          <div className="space-y-3">
            <HealthItem label="Mesh Connectivity" status="Good" />
            <HealthItem label="GPS" status="Good" />
            <HealthItem label="Battery" status={battery && battery.level > 0.2 ? "Good" : "Low"} />
            <HealthItem label="Background Service" status="Active" />
            <HealthItem label="Storage" status="Good" />
          </div>
        </SectionCard>

        {/* EMERGENCY READINESS */}
        <SectionCard title={t("emergency_readiness", "Emergency Readiness")}>
          <div className="flex items-center gap-2 mb-4 pb-4 border-b border-primary-dark/10">
            <CheckCircle2 className="w-6 h-6 text-success" />
            <div>
              <h4 className="font-extrabold text-success tracking-wide">READY</h4>
              <p className="text-[10px] font-bold text-primary-dark/60 mt-0.5">SOS can be sent securely.</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-y-3 gap-x-2">
            <ReadinessItem label="GPS" active={true} />
            <ReadinessItem label="Mesh" active={true} />
            <ReadinessItem label="Local storage" active={true} />
            <ReadinessItem label="Background relay" active={true} />
            <ReadinessItem label="Battery" active={battery ? battery.level > 0.1 : true} />
          </div>
        </SectionCard>

        {/* GATEWAY STATUS */}
        <SectionCard title={t("gateway_status", "Gateway Status")}>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-2.5 h-2.5 bg-success rounded-full animate-pulse"></div>
            <h4 className="font-bold text-sm text-primary-dark">Gateway reachable</h4>
          </div>
          <div className="bg-primary-dark/5 rounded-2xl p-4 flex flex-col gap-3">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-primary-dark/60">Nearest gateway</span>
              <span className="text-xs font-extrabold font-mono">RM-GW-04</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-primary-dark/60">Distance</span>
              <span className="text-xs font-extrabold">~420 m</span>
            </div>
            <div className="flex flex-col gap-1 mt-1">
              <span className="text-xs font-bold text-primary-dark/60">Route (3 hops)</span>
              <span className="text-[10px] font-bold font-mono text-primary-dark/80 bg-white/50 p-2 rounded-lg">
                You → Node 12 → Node 07 → Gateway
              </span>
            </div>
          </div>
        </SectionCard>

        {/* LOCAL NETWORK */}
        <SectionCard title={t("local_network", "Local Network")}>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <StatBlock label="Nearby nodes" value="24" />
            <StatBlock label="Strong connections" value="8" />
            <StatBlock label="Weak connections" value="4" />
            <StatBlock label="Avg hops to gateway" value="3" />
          </div>
          <div className="pt-4 border-t border-primary-dark/10">
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-xs font-bold text-primary-dark/60">Network density</span>
              <span className="text-xs font-extrabold">82%</span>
            </div>
            <div className="w-full h-2 bg-primary-dark/10 rounded-full overflow-hidden">
              <div className="h-full bg-primary w-[82%]"></div>
            </div>
            <p className="text-[10px] font-bold text-success mt-2">🟢 Stable</p>
          </div>
        </SectionCard>

        {/* YOUR CONTRIBUTION */}
        <SectionCard title={t("your_contribution", "Your Contribution")}>
          <div className="flex items-center gap-2 mb-4">
            <span className="text-lg">🌱</span>
            <h4 className="font-bold text-sm text-primary-dark">Helping the mesh</h4>
          </div>
          
          {/* Subtle Mesh Graphic */}
          <div className="w-full h-24 bg-primary-dark/5 rounded-2xl mb-4 flex items-center justify-center overflow-hidden relative">
            <svg viewBox="0 0 100 60" className="w-full h-full opacity-80" stroke="currentColor">
               <line x1="20" y1="30" x2="50" y2="15" strokeWidth="1" className="text-primary-dark/30" />
               <line x1="20" y1="30" x2="50" y2="45" strokeWidth="1" className="text-primary-dark/30" />
               <line x1="50" y1="15" x2="80" y2="30" strokeWidth="1.5" className="text-primary" />
               <line x1="50" y1="45" x2="80" y2="30" strokeWidth="1" className="text-primary-dark/30" />
               <line x1="80" y1="30" x2="95" y2="30" strokeWidth="1.5" strokeDasharray="2 2" className="text-primary" />
               
               <circle cx="20" cy="30" r="2.5" className="fill-primary-dark/30 text-transparent" />
               <circle cx="50" cy="45" r="2.5" className="fill-primary-dark/30 text-transparent" />
               <circle cx="80" cy="30" r="3" className="fill-primary text-transparent" />
               
               {/* User Node Highlight */}
               <circle cx="50" cy="15" r="3" className="fill-primary-dark text-transparent" />
               <circle cx="50" cy="15" r="7" fill="none" strokeWidth="1" className="stroke-primary animate-pulse" />
               
               {/* Gateway */}
               <rect x="92" y="27" width="6" height="6" rx="1" className="fill-primary-dark text-transparent" />
            </svg>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-3">
            <StatBlock label="Packets relayed" value="138" />
            <StatBlock label="Devices helped" value="17" />
            <StatBlock label="SOS forwarded" value="24" />
            <StatBlock label="Active since" value="3h 42m" />
          </div>
          <p className="text-[10px] font-bold text-primary-dark/50 italic text-center border-t border-primary-dark/5 pt-3">
            Every relay can help an SOS travel farther.
          </p>
        </SectionCard>

        {/* RELAY ACTIVITY */}
        <SectionCard title={t("relay_activity", "Relay Activity")}>
          <div className="flex flex-col gap-2">
            <ActivityRow label="Packets relayed (Total)" value="138" />
            <ActivityRow label="Today" value="27" />
            <ActivityRow label="Successfully delivered" value="124" />
            <ActivityRow label="Currently queued" value="3" />
            <ActivityRow label="Expired" value="11" />
            <ActivityRow label="Last relay" value="32 sec ago" />
          </div>
        </SectionCard>

        {/* DEVICE RESOURCES */}
        <SectionCard title={t("device_resources", "Device Resources")}>
          <div className="flex flex-col gap-4">
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <div className="flex items-center gap-1.5">
                  <Battery className="w-4 h-4 text-primary-dark/60" />
                  <span className="text-xs font-bold text-primary-dark">Battery</span>
                </div>
                <span className="text-xs font-extrabold">{battery ? `${Math.round(battery.level * 100)}%` : 'Reading...'} · {battery?.isCharging ? 'Charging' : 'Optimal'}</span>
              </div>
              <div className="w-full h-1.5 bg-primary-dark/10 rounded-full overflow-hidden">
                <div className="h-full bg-success" style={{ width: battery ? `${battery.level * 100}%` : '100%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <div className="flex items-center gap-1.5">
                  <HardDrive className="w-4 h-4 text-primary-dark/60" />
                  <span className="text-xs font-bold text-primary-dark">Relay storage</span>
                </div>
                <span className="text-xs font-extrabold">12.4 / 50 MB</span>
              </div>
              <div className="w-full h-1.5 bg-primary-dark/10 rounded-full overflow-hidden">
                <div className="h-full bg-primary w-[25%]"></div>
              </div>
            </div>

            <div className="flex justify-between items-center pt-2 border-t border-primary-dark/5">
              <span className="text-xs font-bold text-primary-dark/70">Packets stored</span>
              <span className="text-xs font-extrabold">3</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-primary-dark/70">Background service</span>
              <span className="text-xs font-extrabold text-success">Active</span>
            </div>
          </div>
        </SectionCard>

        {/* RELAY QUEUE */}
        <SectionCard title={t("relay_queue", "Relay Queue")}>
          <p className="text-xs font-bold text-primary-dark/60 mb-3">3 packets waiting</p>
          <div className="flex flex-col gap-2 mb-4">
            <QueueItem priority="Critical" id="RM-2041" color="bg-critical" />
            <QueueItem priority="Urgent" id="RM-2045" color="bg-urgent" />
            <QueueItem priority="Normal" id="RM-2048" color="bg-normal" />
          </div>
          <button 
            onClick={() => alert('Relay Queue Viewer is not implemented in this prototype.')}
            className="w-full py-2.5 bg-primary-dark/5 rounded-xl text-[10px] font-extrabold tracking-wider text-primary-dark active:bg-primary-dark/10 transition-colors uppercase"
          >
            View Queue
          </button>
        </SectionCard>

        {/* SECURITY */}
        <SectionCard title={t("security", "Security")}>
          <div className="flex items-center gap-2 mb-4">
            <ShieldCheck className="w-5 h-5 text-success" />
            <h4 className="font-bold text-sm text-primary-dark">Node authenticated</h4>
          </div>
          <div className="grid grid-cols-1 gap-2 mb-4">
            <ReadinessItem label="Packet encryption" active={true} />
            <ReadinessItem label="Message authentication" active={true} />
            <ReadinessItem label="Replay protection" active={true} />
            <ReadinessItem label="Packet expiry" active={true} />
          </div>
          <button 
            onClick={() => alert('Security Details module is not implemented in this prototype.')}
            className="text-[10px] font-bold text-primary-dark/60 flex items-center gap-1 active:text-primary-dark"
          >
            View security details <ChevronDown className="w-3 h-3 -rotate-90" />
          </button>
        </SectionCard>

        {/* LOCATION PRIVACY */}
        <SectionCard title={t("location_privacy", "Location Privacy")}>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-2.5 h-2.5 bg-success rounded-full"></div>
            <h4 className="font-bold text-sm text-primary-dark">GPS Available</h4>
          </div>
          <div className="flex flex-col gap-3 mb-4">
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-primary-dark/60 uppercase tracking-wider mb-0.5">Location shared with SOS</span>
              <span className="text-xs font-bold text-primary-dark">Only when emergency is sent</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-primary-dark/60 uppercase tracking-wider mb-0.5">Background location</span>
              <span className="text-xs font-bold text-primary-dark">Off</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-primary-dark/60 uppercase tracking-wider mb-0.5">Last location fix</span>
              <span className="text-xs font-bold text-primary-dark">
                {location?.lat ? `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)} (±${Math.round(location.accuracy)}m)` : 'Scanning...'}
              </span>
            </div>
          </div>
          <button 
            onClick={() => alert('Opening OS Location Settings is simulated in this prototype.')}
            className="text-[10px] font-bold text-primary-dark/60 flex items-center gap-1 active:text-primary-dark"
          >
            Manage location permissions <ChevronDown className="w-3 h-3 -rotate-90" />
          </button>
        </SectionCard>

        {/* CURRENT ROLE */}
        <SectionCard title={t("current_role", "Current Role")}>
          <div className="flex items-center gap-3 mb-4 bg-primary/20 p-3 rounded-2xl">
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
              <Users className="w-5 h-5 text-primary-dark" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-primary-dark">Citizen + Relay Node</h4>
            </div>
          </div>
          
          <div className="mb-5">
            <p className="text-[11px] font-bold text-primary-dark/60 uppercase tracking-wider mb-2">Your device can:</p>
            <div className="grid grid-cols-1 gap-2">
              <ReadinessItem label="Send SOS" active={true} />
              <ReadinessItem label="Receive SOS packets" active={true} />
              <ReadinessItem label="Relay packets" active={true} />
              <ReadinessItem label="Connect to gateways" active={true} />
            </div>
          </div>
          
          <button 
            onClick={() => navigate('/responder')}
            className="w-full bg-primary-dark text-white font-extrabold text-[11px] py-4 rounded-[20px] shadow-[0_4px_14px_rgba(25,58,51,0.2)] active:scale-95 transition-transform tracking-wider uppercase"
          >
            Switch to Responder
          </button>
        </SectionCard>

        {/* APP SETTINGS */}
        <SectionCard title={t("app_settings", "App Settings")}>
          <div className="flex flex-col gap-1 -mx-2">
            <ToggleItem icon={<Settings2 />} title="Background Mesh Routing" desc="Keep relaying when app is closed" defaultActive={true} />
            <ToggleItem icon={<HardDrive />} title="Relay Storage Allocated" desc="Using 50 MB for offline mesh" defaultActive={true} hideBorder />
          </div>
        </SectionCard>
        
        {/* ADVANCED DIAGNOSTICS & HISTORY */}
        <div className="flex flex-col gap-3 mt-2">
          <CollapsibleSection title={t("advanced_diagnostics", "ADVANCED DIAGNOSTICS")}>
            <div className="flex flex-col gap-2">
              <p><span className="opacity-60">BLE Advertising:</span> Active</p>
              <p><span className="opacity-60">BLE Scanning:</span> Active</p>
              <p className="mt-2"><span className="opacity-60">Mesh protocol:</span> v0.4</p>
              <p className="mt-2"><span className="opacity-60">Packets Received:</span> 182</p>
              <p><span className="opacity-60">Packets Forwarded:</span> 138</p>
              <p><span className="opacity-60">Packets Dropped:</span> 7</p>
              <p><span className="opacity-60">Packets Expired:</span> 11</p>
              <p className="mt-2"><span className="opacity-60">Avg relay latency:</span> 1.8 s</p>
              <p><span className="opacity-60">Last synchronization:</span> 12:42:08</p>
            </div>
          </CollapsibleSection>

          <CollapsibleSection title={t("network_history", "NETWORK HISTORY")}>
            <div className="flex flex-col gap-3">
              <div className="flex gap-4"><span className="opacity-60">09:42</span><span>Joined mesh</span></div>
              <div className="flex gap-4"><span className="opacity-60">10:17</span><span>Relay established</span></div>
              <div className="flex gap-4"><span className="opacity-60">10:31</span><span>4 packets forwarded</span></div>
              <div className="flex gap-4"><span className="opacity-60">11:04</span><span>Gateway detected</span></div>
              <div className="flex gap-4"><span className="opacity-60">11:37</span><span>7 packets forwarded</span></div>
            </div>
          </CollapsibleSection>
        </div>

      </div>
      
      <BottomNav />
    </div>
  );
}

// Subcomponents

function SectionCard({ title, children, className = "" }: { title: string, children: React.ReactNode, className?: string }) {
  return (
    <div className={className}>
      <h3 className="font-heading font-extrabold text-[11px] uppercase tracking-wider text-primary-dark/60 ml-2 mb-2">{title}</h3>
      <div className="bg-white/60 backdrop-blur-md rounded-[28px] p-5 border border-primary-dark/5 shadow-sm">
        {children}
      </div>
    </div>
  );
}

function HealthItem({ label, status }: { label: string, status: string }) {
  const isGood = status === "Good" || status === "Active" || status === "Excellent";
  return (
    <div className="flex justify-between items-center">
      <span className="text-xs font-bold text-primary-dark/70">{label}</span>
      <div className="flex items-center gap-1.5">
        <div className={`w-2 h-2 rounded-full ${isGood ? 'bg-success' : 'bg-urgent'}`}></div>
        <span className="text-xs font-bold text-primary-dark">{status}</span>
      </div>
    </div>
  );
}

function ReadinessItem({ label, active }: { label: string, active: boolean }) {
  return (
    <div className="flex items-center gap-2">
      {active ? <CheckCircle2 className="w-3.5 h-3.5 text-primary" /> : <div className="w-3.5 h-3.5 rounded-full border-2 border-primary-dark/20" />}
      <span className="text-[11px] font-bold text-primary-dark/80">{label}</span>
    </div>
  );
}

function StatBlock({ label, value }: { label: string, value: string }) {
  return (
    <div className="flex flex-col">
      <span className="text-[10px] font-bold text-primary-dark/50 uppercase tracking-wider mb-0.5 leading-tight">{label}</span>
      <span className="font-extrabold text-lg text-primary-dark">{value}</span>
    </div>
  );
}

function ActivityRow({ label, value }: { label: string, value: string }) {
  return (
    <div className="flex justify-between items-center py-1">
      <span className="text-xs font-bold text-primary-dark/70">{label}</span>
      <span className="text-xs font-extrabold text-primary-dark">{value}</span>
    </div>
  );
}

function QueueItem({ priority, id, color }: { priority: string, id: string, color: string }) {
  return (
    <div className="flex justify-between items-center bg-primary-dark/5 px-3 py-2 rounded-xl">
      <div className="flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${color}`}></div>
        <span className="text-xs font-bold text-primary-dark">{priority}</span>
      </div>
      <span className="text-xs font-mono font-bold text-primary-dark/60">{id}</span>
    </div>
  );
}

function CollapsibleSection({ title, children }: { title: string, children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div>
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="w-full flex justify-between items-center bg-primary-dark/5 p-4 rounded-2xl text-primary-dark font-extrabold text-[11px] tracking-wider uppercase active:bg-primary-dark/10 transition-colors"
      >
        {title}
        {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>
      {isOpen && (
        <div className="p-4 mt-2 bg-primary-dark/5 rounded-2xl text-[10px] font-mono font-medium text-primary-dark/70 overflow-x-auto">
          {children}
        </div>
      )}
    </div>
  );
}

function ToggleItem({ icon, title, desc, defaultActive, hideBorder }: { icon: React.ReactNode, title: string, desc: string, defaultActive: boolean, hideBorder?: boolean }) {
  const [active, setActive] = useState(defaultActive);
  return (
    <div 
      onClick={() => setActive(!active)}
      className={`flex items-center justify-between p-3 cursor-pointer active:bg-primary-dark/5 transition-colors rounded-xl ${!hideBorder ? 'border-b border-primary-dark/5' : ''}`}
    >
      <div className="flex items-center gap-3.5">
        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary-dark flex-shrink-0">
          {icon}
        </div>
        <div className="flex flex-col">
          <span className="font-bold text-primary-dark text-xs">{title}</span>
          <span className="text-[10px] font-bold text-primary-dark/50 leading-tight mt-0.5">{desc}</span>
        </div>
      </div>
      <div className={`w-10 h-5 rounded-full relative transition-colors shadow-inner flex-shrink-0 ${active ? 'bg-[#5E9F58]' : 'bg-primary-dark/20'}`}>
        <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all shadow-sm ${active ? 'right-0.5' : 'left-0.5'}`} />
      </div>
    </div>
  );
}
