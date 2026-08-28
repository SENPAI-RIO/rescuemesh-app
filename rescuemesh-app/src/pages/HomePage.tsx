import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Menu, Bell, Network, WifiOff, MapPin, Battery, AlertTriangle } from 'lucide-react';
import BottomNav from '../components/BottomNav';
import { getCurrentLocation, getBatteryStatus } from '../lib/sensors';
import type { LocationData, BatteryData } from '../lib/sensors';
import { getActiveSOS } from '../lib/storage';
import type { EmergencyPacket } from '../lib/types';
import { initMeshNetwork } from '../lib/mesh';

export default function HomePage() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [location, setLocation] = useState<LocationData | null>(null);
  const [battery, setBattery] = useState<BatteryData | null>(null);
  const [activeSOS, setActiveSOS] = useState<EmergencyPacket | null>(null);
  const [nodeCount, setNodeCount] = useState(0);

  useEffect(() => {
    async function loadData() {
      const sos = await getActiveSOS();
      setActiveSOS(sos);

      const loc = await getCurrentLocation();
      setLocation(loc);

      const bat = await getBatteryStatus();
      setBattery(bat);
      
      const engine = await initMeshNetwork();
      const unsubscribe = engine.subscribeNodes((nodes) => {
        setNodeCount(nodes.length);
      });
      
      return () => unsubscribe();
    }
    const cleanupPromise = loadData();
    return () => {
      cleanupPromise.then(cleanup => cleanup && cleanup());
    };
  }, []);

  const formatState = (state: string) => {
    return state.replace(/_/g, ' ');
  };

  return (
    <div className="relative w-full h-full flex flex-col bg-primary-light text-primary-dark">
      {/* Header */}
      <div
        className="w-full flex flex-row justify-between items-center z-10 px-5"
        style={{
          minHeight: '72px',
          borderBottom: '3px solid var(--color-primary-dark)',
        }}
      >
        <button 
          aria-label="Open Navigation Menu" 
          onClick={() => navigate('/')}
          className="w-10 h-10 flex justify-center items-center rounded-full active:scale-95 transition-all bg-primary-dark/5 hover:bg-primary-dark/10"
        >
          <Menu className="w-6 h-6 text-primary-dark" />
        </button>
        <div className="flex items-center gap-2">
          <img src={`${import.meta.env.BASE_URL}custom-logo.jpg`} alt="Logo" className="w-8 h-8 rounded-lg object-contain bg-white p-0.5 shadow-sm" />
          <div className="font-heading font-extrabold text-2xl text-primary-dark tracking-tight">
            {t('app_name', 'RescueMesh')}
          </div>
        </div>
        <button 
          aria-label="View Notifications" 
          onClick={() => navigate('/messages')}
          className="w-10 h-10 flex justify-center items-center rounded-full relative active:scale-95 transition-all bg-primary-dark/5 hover:bg-primary-dark/10"
        >
          <Bell className="w-5 h-5 text-primary-dark" />
          <div className="absolute w-3 h-3 bg-critical border-2 border-primary-light rounded-full top-1.5 right-1.5" />
        </button>
      </div>

      {/* Main Scrollable Content */}
      <div className="flex-1 overflow-y-auto w-full flex flex-col px-5 pt-6 pb-32 gap-6">
        
        {/* Disaster Mode Header */}
        <div className="flex flex-col gap-1 mb-2 animate-slide-up stagger-1">
          <div className="flex items-center gap-2">
            <WifiOff className="w-5 h-5 text-primary-dark/50" />
            <span className="font-semibold text-sm text-primary-dark/60">Internet unavailable</span>
          </div>
          <span className="font-bold text-lg text-primary-dark">That's okay.</span>
        </div>

        {/* Mesh Status */}
        <div className="w-full bg-white/40 border-2 border-primary-dark rounded-3xl p-5 shadow-sm animate-slide-up stagger-2">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-3 h-3 bg-primary rounded-full animate-pulse border border-primary-dark" />
            <h2 className="font-bold text-lg uppercase tracking-wide">{t("mesh_active", "Mesh Active")}</h2>
          </div>
          <div className="text-sm font-medium text-primary-dark/80 flex flex-col gap-1">
            <span>{nodeCount} nearby device{nodeCount === 1 ? '' : 's'}</span>
            <span>{t('gateway', 'Gateway')}: {nodeCount > 0 ? t('searching', 'Searching...') : t('offline', 'Offline')}</span>
          </div>
        </div>

        {/* SOS Action Button */}
        <div className="w-full flex justify-center animate-slide-up stagger-3">
          <button
            onClick={() => navigate('/citizen/sos')}
            className="w-full max-w-[280px] h-[280px] rounded-full bg-critical text-white shadow-lg border-[6px] border-primary-dark flex flex-col items-center justify-center gap-2 active:scale-95 active:brightness-90 transition-all relative overflow-hidden"
          >
            <div className="absolute inset-0 border-[10px] border-white/10 rounded-full" />
            <AlertTriangle className="w-20 h-20 mb-2" strokeWidth={2} />
            <span className="text-6xl font-bold tracking-tight">SOS</span>
            <span className="text-sm font-bold tracking-widest uppercase mt-2 opacity-90">{t("press_and_hold", "Press & Hold")}</span>
          </button>
        </div>

        {/* Connection Diagnostics */}
        <div className="w-full animate-slide-up stagger-4 mt-2">
          <h3 className="text-sm font-bold uppercase text-primary-dark/50 mb-3">{t("your_connection", "Your Connection")}</h3>
          <div className="grid grid-cols-1 gap-2">
            <DiagnosticRow icon={<Network className="w-5 h-5" />} label={t('mesh', 'Mesh')} value={t('connected', 'Connected')} color="text-primary-dark" />
            <DiagnosticRow icon={<WifiOff className="w-5 h-5" />} label={t('internet', 'Internet')} value={t('unavailable', 'Unavailable')} color="text-primary-dark/50" />
            <DiagnosticRow icon={<MapPin className="w-5 h-5" />} label={t('gps', 'GPS')} value={location ? t('strong', 'Strong') : t('searching', 'Searching...')} color={location ? 'text-primary-dark' : 'text-urgent'} />
            <DiagnosticRow icon={<Battery className="w-5 h-5" />} label={t('battery', 'Battery')} value={battery ? `${Math.round(battery.level * 100)}%` : t('reading', 'Reading...')} color="text-primary-dark" />
          </div>
        </div>

        {/* Recent SOS Summary */}
        <div className="w-full animate-slide-up stagger-5 mb-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-primary-dark/50">{t("recent_sos", "Recent SOS")}</h3>
          </div>
          
          {activeSOS ? (
            <div 
              className="bg-white/60 backdrop-blur-md border border-critical/30 shadow-[0_4px_15px_rgba(217,74,58,0.15)] rounded-[24px] p-5 flex flex-col gap-3 cursor-pointer active:scale-95 transition-all"
              onClick={() => navigate('/citizen/my-sos')}
            >
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-critical/10 flex items-center justify-center">
                    <AlertTriangle className="w-4 h-4 text-critical" />
                  </div>
                  <span className="text-sm font-heading font-extrabold text-critical uppercase tracking-wide">
                    {activeSOS.emergency_type}
                  </span>
                </div>
                <span className="text-[10px] font-bold text-primary-dark/50 mt-1 uppercase tracking-widest bg-primary-dark/5 px-2 py-1 rounded-md">
                  {new Date(activeSOS.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </span>
              </div>
              
              <div className="mt-1 pt-3 border-t border-critical/10 flex items-center justify-between">
                <span className="text-[10px] font-bold text-primary-dark/60 uppercase tracking-widest">Status</span>
                <div className="text-xs font-bold text-primary-dark flex items-center gap-2 bg-white/50 px-3 py-1.5 rounded-xl shadow-sm">
                  <div className="w-2 h-2 bg-urgent rounded-full animate-pulse shadow-[0_0_8px_rgba(232,138,36,0.6)]" />
                  {formatState(activeSOS.delivery_state)}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white/40 backdrop-blur-md border border-primary-dark/5 shadow-sm rounded-[24px] p-5 flex items-center justify-center gap-3">
              <div className="w-8 h-8 rounded-full bg-success/20 flex items-center justify-center">
                <div className="w-3 h-3 bg-success rounded-full" />
              </div>
              <span className="text-xs font-bold text-primary-dark/70 tracking-wide uppercase">{t("no_active_emergency", "No active emergency")}</span>
            </div>
          )}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}

function DiagnosticRow({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string; color: string }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-primary-dark/10 last:border-0">
      <div className={`flex items-center gap-3 ${color}`}>
        {icon}
        <span className="font-semibold text-sm">{label}</span>
      </div>
      <span className={`font-bold text-sm ${color}`}>{value}</span>
    </div>
  );
}
