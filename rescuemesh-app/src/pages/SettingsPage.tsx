import { ArrowLeft, Shield, Wifi, Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

export default function SettingsPage() {
  const navigate = useNavigate();
  const [meshEnabled, setMeshEnabled] = useState(true);
  const [autoRelay, setAutoRelay] = useState(true);
  const [notifications, setNotifications] = useState(true);

  return (
    <div className="h-full flex flex-col bg-primary-light">
      <div className="p-4 flex items-center gap-3 border-b border-primary-dark/10 animate-slide-up stagger-1">
        <button onClick={() => navigate(-1)} className="text-primary-dark p-1 rounded-full active:scale-90 active:bg-primary/20 transition-all duration-150">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-primary-dark">Settings</h1>
      </div>

      <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
        {/* Mesh Settings */}
        <div className="border border-primary-dark/15 rounded-2xl p-4 bg-white/40 backdrop-blur-md shadow-sm animate-slide-up stagger-2">
          <h3 className="font-bold text-sm text-primary-dark mb-3">Network</h3>
          <ToggleRow
            icon={<Wifi className="w-4 h-4" />}
            label="Mesh Networking"
            desc="Enable Bluetooth/Wi-Fi Direct mesh"
            value={meshEnabled}
            onChange={setMeshEnabled}
          />
          <ToggleRow
            icon={<Shield className="w-4 h-4" />}
            label="Auto Relay"
            desc="Automatically relay SOS from others"
            value={autoRelay}
            onChange={setAutoRelay}
          />
          <ToggleRow
            icon={<Bell className="w-4 h-4" />}
            label="Notifications"
            desc="Alert when SOS is received nearby"
            value={notifications}
            onChange={setNotifications}
          />
        </div>

        {/* Backend Config */}
        <div className="border border-primary-dark/15 rounded-2xl p-4 bg-white/40 backdrop-blur-md shadow-sm animate-slide-up stagger-3">
          <h3 className="font-bold text-sm text-primary-dark mb-3">Gateway</h3>
          <div className="flex items-center justify-between py-2">
            <span className="text-xs font-medium text-primary-dark/70">Backend URL</span>
            <span className="text-xs font-mono font-medium text-primary-dark/50">127.0.0.1:8000</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-xs font-medium text-primary-dark/70">API Key</span>
            <span className="text-xs font-mono font-medium text-primary-dark/50">••••••••••</span>
          </div>
        </div>

        {/* About */}
        <div className="border border-primary-dark/15 rounded-2xl p-4 bg-white/40 backdrop-blur-md shadow-sm animate-slide-up stagger-4 text-center">
          <h3 className="font-bold text-sm text-primary-dark mb-2">RescueMesh</h3>
          <p className="text-xs font-medium text-primary-dark/60">
            v1.0 Prototype<br />
            Offline Disaster Communication
          </p>
        </div>
      </div>
    </div>
  );
}

function ToggleRow({
  icon,
  label,
  desc,
  value,
  onChange,
}: {
  icon: React.ReactNode;
  label: string;
  desc: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between py-3.5 border-b border-primary-dark/10 last:border-0 hover:bg-white/30 transition-colors rounded-lg px-2 -mx-2 cursor-pointer active:scale-[0.98]" onClick={() => onChange(!value)}>
      <div className="flex items-center gap-3 pointer-events-none">
        <div className="text-primary-dark/60 bg-white/50 p-2 rounded-full shadow-inner">{icon}</div>
        <div>
          <p className="text-sm font-semibold text-primary-dark">{label}</p>
          <p className="text-[10px] font-medium text-primary-dark/50 mt-0.5">{desc}</p>
        </div>
      </div>
      <button
        className={`w-11 h-6 rounded-full transition-all duration-300 relative pointer-events-none ${
          value ? 'bg-primary shadow-inner' : 'bg-primary-dark/20 shadow-inner'
        }`}
      >
        <div
          className={`bg-white rounded-full absolute top-[3px] transition-all duration-300 shadow-sm ${
            value ? 'left-[22px]' : 'left-[3px]'
          }`}
          style={{ width: 18, height: 18 }}
        />
      </button>
    </div>
  );
}
