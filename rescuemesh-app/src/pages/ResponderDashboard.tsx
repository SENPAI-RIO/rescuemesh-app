import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { 
  Menu, Bell, ShieldAlert, AlertCircle, AlertTriangle, 
  Radio, Users, Activity, Brain, MapPin, Send
} from 'lucide-react';
import { initMeshNetwork, meshEngine } from '../lib/mesh';
import type { EmergencyPacket } from '../lib/types';
import { cloudSync } from '../lib/api';
import { fuseIncidents } from '../lib/fusion';
import type { FusedIncident } from '../lib/fusion';
import { getPriorityColor } from '../lib/triage';

// Fix leaflet default icon issue
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const criticalIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

export default function ResponderDashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [fusedIncidents, setFusedIncidents] = useState<FusedIncident[]>([]);
  const [isSyncing, setIsSyncing] = useState(true);
  const [selectedIncident, setSelectedIncident] = useState<string | null>(null);
  const mapCenter: [number, number] = [20.2961, 85.8245];

  useEffect(() => {
    async function setupGateway() {
      await initMeshNetwork();
      cloudSync.connect();
      setIsSyncing(cloudSync.getStatus());
      
      const mockPackets: EmergencyPacket[] = [
        {
          id: 'SOS-84192',
          sender_id: 'RM-B4X1',
          emergency_type: 'flood',
          people_count: 5,
          medical_req: true,
          food_req: false,
          water_req: false,
          evac_req: true,
          shelter_req: false,
          injured: false,
          trapped: true,
          vulnerable: false,
          info: 'Trapped on roof, water rising fast.',
          lat: 20.2975,
          lng: 85.8250,
          accuracy: 10,
          battery: 0.82,
          timestamp: Date.now() - 300000,
          ttl: 4,
          hop_count: 6,
          delivery_state: 'GATEWAY_REACHED',
          state_version: 1
        },
        {
          id: 'SOS-84199',
          sender_id: 'RM-A3C4',
          emergency_type: 'earthquake',
          people_count: 7,
          medical_req: false,
          food_req: true,
          water_req: true,
          evac_req: true,
          shelter_req: false,
          injured: true,
          trapped: false,
          vulnerable: false,
          info: 'Building collapsed, need supplies',
          lat: 20.2882,
          lng: 85.8111,
          accuracy: 8,
          battery: 0.40,
          timestamp: Date.now() - 600000,
          ttl: 9,
          hop_count: 1,
          delivery_state: 'GATEWAY_REACHED',
          state_version: 1
        }
      ];
      
      const fused = fuseIncidents(mockPackets);
      setFusedIncidents(fused);
    }
    
    setupGateway();
    return () => cloudSync.disconnect();
  }, []);

  const handleDispatch = async (fused: FusedIncident) => {
    for (const packet of fused.packets) {
      const ackPacket: EmergencyPacket = {
        ...packet,
        delivery_state: 'TEAM_ASSIGNED',
        ttl: 15,
        hop_count: 0
      };
      await meshEngine.broadcast(ackPacket);
    }
    alert(`Dispatched Rescue Team to ${fused.id}!\nReverse ACK packets sent into the mesh.`);
  };

  return (
    <div className="h-full w-full flex flex-col bg-primary-light text-primary-dark overflow-hidden font-sans">
      
      {/* Top Header - Matches Citizen Homepage */}
      <div
        className="w-full flex flex-row justify-between items-center z-50 px-5 flex-shrink-0 bg-primary-light"
        style={{
          minHeight: '72px',
          borderBottom: '3px solid var(--color-primary-dark)',
        }}
      >
        <button 
          aria-label="Back" 
          onClick={() => navigate('/')}
          className="w-10 h-10 flex justify-center items-center rounded-full active:scale-95 transition-all bg-primary-dark/5 hover:bg-primary-dark/10"
        >
          <Menu className="w-6 h-6 text-primary-dark" />
        </button>
        
        <div className="flex flex-col items-center justify-center -mt-0.5">
          <div className="flex items-center gap-2">
            <img src={`${import.meta.env.BASE_URL}custom-logo.jpg`} alt="Logo" className="w-7 h-7 rounded-lg object-contain bg-white p-0.5 shadow-sm" />
            <div className="font-heading font-extrabold text-2xl text-primary-dark tracking-tight leading-none mt-1">
              RescueMesh
            </div>
          </div>
          <div className="flex items-center gap-1.5 mt-1">
            <div className={`w-1.5 h-1.5 rounded-full ${isSyncing ? 'bg-success animate-pulse' : 'bg-critical'}`}></div>
            <span className="text-[9px] font-bold tracking-[0.2em] text-primary-dark/60 uppercase leading-none">
              {isSyncing ? t('command_live', 'COMMAND LIVE') : t('command_offline', 'COMMAND OFFLINE')}
            </span>
          </div>
        </div>

        <button 
          aria-label="View Notifications"
          onClick={() => navigate('/responder/messages')}
          className="w-10 h-10 flex justify-center items-center rounded-full relative active:scale-95 transition-all bg-primary-dark/5 hover:bg-primary-dark/10"
        >
          <Bell className="w-6 h-6 text-primary-dark" />
        </button>
      </div>

      {/* Scrollable Dashboard Content */}
      <div className="flex-1 overflow-y-auto pb-10">
        
        {/* Metric Cards - Horizontal Scroll */}
        <div className="flex overflow-x-auto gap-3 px-4 py-5 hide-scrollbar snap-x">
          <MetricCard title={t('critical', 'CRITICAL')} value="12" icon={<AlertCircle className="w-3.5 h-3.5 text-critical" />} />
          <MetricCard title={t('urgent', 'URGENT')} value="27" icon={<AlertTriangle className="w-3.5 h-3.5 text-urgent" />} />
          <MetricCard title={t('normal', 'NORMAL')} value="43" icon={<ShieldAlert className="w-3.5 h-3.5 text-normal" />} />
          <MetricCard title={t('gateways', 'GATEWAYS')} value="6" icon={<Radio className="w-3.5 h-3.5 text-primary-dark/60" />} />
          <MetricCard title={t('teams', 'TEAMS')} value="8" icon={<Users className="w-3.5 h-3.5 text-primary-dark/60" />} />
          <MetricCard title={t('active_sos', 'ACTIVE SOS')} value="82" icon={<Activity className="w-3.5 h-3.5 text-primary-dark/60" />} />
        </div>

        {/* {t('live_incident_map', 'Live Incident Map')} Card */}
        <div className="px-4 mb-6">
          <div className="bg-white rounded-3xl p-4 shadow-sm border border-primary-dark/5">
            <h2 className="font-heading font-extrabold text-[11px] text-primary-dark/60 tracking-wider mb-3 uppercase">{t('live_incident_map', 'Live Incident Map')}</h2>
            <div className="h-[280px] w-full rounded-2xl overflow-hidden relative z-0 bg-primary-light">
              <MapContainer center={mapCenter} zoom={13} style={{ height: '100%', width: '100%' }} zoomControl={false}>
                <TileLayer url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" />
                <Circle center={mapCenter} radius={2500} pathOptions={{ color: 'var(--color-primary)', fillColor: 'var(--color-primary)', fillOpacity: 0.1, weight: 1 }} />
                
                {fusedIncidents.map(inc => (
                  <Marker 
                    key={inc.id}
                    position={[inc.center_lat, inc.center_lng]}
                    icon={criticalIcon}
                  >
                    <Popup className="custom-popup">
                      <div className="font-heading font-extrabold text-primary-dark">Score: {inc.triage.score}</div>
                      <div className="text-xs">{inc.total_people} Affected</div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </div>
            
            {/* Map Legend */}
            <div className="flex flex-wrap items-center justify-center gap-3 mt-4 pt-3 border-t border-primary-dark/5">
              <LegendItem color="bg-critical" label={t('critical_label', 'Critical')} />
              <LegendItem color="bg-urgent" label={t('urgent_label', 'Urgent')} />
              <LegendItem color="bg-normal" label={t('normal_label', 'Normal')} />
              <LegendItem color="bg-primary-dark" label={t('gateway_label', 'Gateway')} />
              <LegendItem color="bg-blue-500" label={t('team_label', 'Team')} />
            </div>
          </div>
        </div>

        {/* {t('recent_incidents', 'Recent Incidents')} List */}
        <div className="px-4 mb-6">
          <h2 className="font-heading font-extrabold text-[11px] text-primary-dark/60 tracking-wider mb-3 uppercase px-1">{t('recent_incidents', 'Recent Incidents')}</h2>
          <div className="flex flex-col gap-3">
            {fusedIncidents.map((inc) => {
              const pColor = getPriorityColor(inc.triage.priority);
              const isSelected = selectedIncident === inc.id;
              
              return (
                <div 
                  key={inc.id} 
                  onClick={() => setSelectedIncident(inc.id)}
                  className={`bg-white rounded-3xl p-4 shadow-sm border transition-all ${isSelected ? 'border-primary shadow-md scale-[1.02]' : 'border-primary-dark/5'}`}
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-1 flex-shrink-0">
                      <MapPin className={`w-5 h-5 ${inc.triage.priority === 'CRITICAL' ? 'text-critical' : 'text-urgent'}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start mb-1">
                        <h3 className="font-bold text-primary-dark text-sm truncate">Incident #{inc.id.split('-')[1]}</h3>
                        <div className="flex flex-col items-end">
                          <span className="font-extrabold text-[11px] text-critical">{inc.triage.score}/100</span>
                          <span className="text-[9px] font-bold text-primary-dark/50 uppercase tracking-wide">{Math.round((Date.now() - inc.timestamp) / 60000)} min ago</span>
                        </div>
                      </div>
                      <p className="text-xs font-medium text-primary-dark/70 mb-2 truncate">
                        {inc.triage.tags.length > 0 ? inc.triage.tags.join(' / ') : 'General Emergency'} - {inc.total_people} people affected
                      </p>
                      
                      <div className="flex items-center gap-2">
                         <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${pColor}`}>
                           {inc.triage.priority}
                         </span>
                         <span className="text-[10px] font-semibold text-primary-dark/60 truncate">
                           {inc.packets[0].info}
                         </span>
                      </div>

                      {isSelected && (
                        <div className="mt-4 pt-3 border-t border-primary-dark/5">
                          <button 
                            onClick={(e) => { e.stopPropagation(); handleDispatch(inc); }}
                            className="w-full py-2.5 bg-primary-dark text-white font-extrabold text-xs rounded-xl active:scale-95 transition-transform flex items-center justify-center gap-2"
                          >
                            <Send className="w-3.5 h-3.5" />
                            {t('dispatch_team', 'Dispatch Rescue Team')}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            <button className="w-full py-3 bg-white border border-primary-dark/10 rounded-2xl text-xs font-bold text-primary-dark/70 mt-1 active:bg-primary-dark/5">
              {t('view_all_incidents', 'View All Incidents')}
            </button>
          </div>
        </div>

        {/* System Status Cards Grid */}
        <div className="px-4 grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          
          {/* {t('ai_insights', 'AI Insights')} */}
          <div className="bg-white p-4 rounded-3xl shadow-sm border border-primary-dark/5">
            <h2 className="font-heading font-extrabold text-[10px] text-primary-dark/60 tracking-wider mb-3 uppercase">{t('ai_insights', 'AI Insights')}</h2>
            <div className="flex items-start gap-3 mb-4">
              <Brain className="w-8 h-8 text-primary flex-shrink-0" />
              <p className="text-xs font-medium text-primary-dark/80 leading-relaxed">
                High risk area detected near XYZ Village. Multiple flood incidents reported with correlating timelines.
              </p>
            </div>
            <button className="w-full py-2 bg-primary-light text-primary-dark font-bold text-xs rounded-xl active:bg-primary-light/70 border border-primary-dark/5">
              {t('view_analysis', 'View Analysis')}
            </button>
          </div>

          {/* {t('system_health', 'System Health')} */}
          <div className="bg-white p-4 rounded-3xl shadow-sm border border-primary-dark/5">
            <h2 className="font-heading font-extrabold text-[10px] text-primary-dark/60 tracking-wider mb-3 uppercase">{t('system_health', 'System Health')}</h2>
            
            <div className="flex flex-col gap-3">
              <div>
                <div className="flex justify-between items-center text-xs font-bold text-primary-dark mb-1.5">
                  <span>{t('network_health', 'Network Health')}</span>
                  <span className="text-primary-dark/60">82%</span>
                </div>
                <div className="w-full h-1.5 bg-primary-light rounded-full overflow-hidden">
                  <div className="w-[82%] h-full bg-primary"></div>
                </div>
              </div>
              
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-primary-dark">{t('message_queue', 'Message Queue')}</span>
                <span className="font-medium text-primary-dark/70">23 pending</span>
              </div>
              
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-primary-dark">{t('uptime', 'Uptime')}</span>
                <span className="font-medium text-primary-dark/70">2d 14h</span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}

function MetricCard({ title, value, icon }: { title: string, value: string, icon: React.ReactNode }) {
  return (
    <div className="bg-white min-w-[110px] snap-center rounded-2xl p-3 shadow-sm border border-primary-dark/5 flex flex-col items-center justify-center flex-shrink-0">
      <div className="flex items-center gap-1.5 mb-1">
        {icon}
        <span className="font-extrabold text-[10px] text-primary-dark/70 tracking-wider">{title}</span>
      </div>
      <span className="font-heading font-extrabold text-2xl text-primary-dark">{value}</span>
    </div>
  );
}

function LegendItem({ color, label }: { color: string, label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className={`w-2 h-2 rounded-full ${color}`}></div>
      <span className="text-[10px] font-bold text-primary-dark/70">{label}</span>
    </div>
  );
}
