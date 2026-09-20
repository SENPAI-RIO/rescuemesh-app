import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Droplets, Activity, Mountain, 
  Wind, Flame, Cross, Lock, HelpCircle, AlertTriangle, Check
} from 'lucide-react';
import { getCurrentLocation, getBatteryStatus, getDeviceId } from '../lib/sensors';
import type { LocationData, BatteryData } from '../lib/sensors';
import { saveActiveSOS } from '../lib/storage';
import type { EmergencyPacket } from '../lib/types';
import { initMeshNetwork } from '../lib/mesh';

export default function SOSPage() {
  const navigate = useNavigate();

  // Step 1: Type
  const [type, setType] = useState<string | null>(null);

  // Step 2: People
  const [people, setPeople] = useState(1);
  const [injured, setInjured] = useState(false);
  const [trapped, setTrapped] = useState(false);
  const [vulnerable, setVulnerable] = useState(false);

  // Step 3: Requirements
  const [reqMedical, setReqMedical] = useState(false);
  const [reqFood, setReqFood] = useState(false);
  const [reqWater, setReqWater] = useState(false);
  const [reqEvac, setReqEvac] = useState(false);
  const [reqShelter, setReqShelter] = useState(false);

  // Step 4: Info
  const [info, setInfo] = useState('');

  // Sensors Data
  const [location, setLocation] = useState<LocationData | null>(null);
  const [battery, setBattery] = useState<BatteryData | null>(null);
  const [deviceId, setDeviceId] = useState<string>('RM-XXXX');

  // Step 6: Hold to Send
  const [isHolding, setIsHolding] = useState(false);
  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const emergencyTypes = [
    { id: 'flood', label: 'Flood', icon: Droplets },
    { id: 'earthquake', label: 'Earthquake', icon: Activity },
    { id: 'landslide', label: 'Landslide', icon: Mountain },
    { id: 'cyclone', label: 'Cyclone', icon: Wind },
    { id: 'fire', label: 'Fire', icon: Flame },
    { id: 'medical', label: 'Medical', icon: Cross },
    { id: 'trapped', label: 'Trapped', icon: Lock },
    { id: 'other', label: 'Other', icon: HelpCircle },
  ];

  useEffect(() => {
    async function fetchSensors() {
      const loc = await getCurrentLocation();
      if (loc) setLocation(loc);
      
      const bat = await getBatteryStatus();
      if (bat) setBattery(bat);

      const dId = await getDeviceId();
      setDeviceId(dId);
      
      // Warm up mesh network
      await initMeshNetwork();
    }
    fetchSensors();
  }, []);

  const handlePressStart = () => {
    setIsHolding(true);
    pressTimer.current = setTimeout(async () => {
      // Create SOS Packet
      const packet: EmergencyPacket = {
        id: `SOS-${Math.floor(Math.random() * 100000)}`,
        sender_id: deviceId,
        emergency_type: type || 'unspecified',
        people_count: people,
        medical_req: reqMedical || injured,
        food_req: reqFood,
        water_req: reqWater,
        evac_req: reqEvac,
        shelter_req: reqShelter,
        injured: injured,
        trapped: trapped,
        vulnerable: vulnerable,
        info: info,
        lat: location?.lat || null,
        lng: location?.lng || null,
        accuracy: location?.accuracy || null,
        battery: battery?.level ? Math.round(battery.level * 100) : null,
        timestamp: Date.now(),
        ttl: 10,
        hop_count: 0,
        delivery_state: 'SOS_CREATED',
        state_version: 1
      };

      await saveActiveSOS(packet);
      
      // Blast it out to the Mesh Engine
      const meshEngine = await initMeshNetwork();
      await meshEngine.broadcast(packet);

      setIsHolding(false);
      navigate('/citizen/my-sos'); // Redirect to status page
    }, 2000);
  };

  const handlePressEnd = () => {
    if (pressTimer.current) {
      clearTimeout(pressTimer.current);
      pressTimer.current = null;
    }
    setIsHolding(false);
  };

  return (
    <div className="relative w-full h-full flex flex-col bg-primary-light text-primary-dark">
      {/* Header */}
      <div className="w-full flex items-center p-4 border-b-2 border-primary-dark sticky top-0 bg-primary-light z-20 shadow-sm">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full active:bg-primary-dark/10 transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-bold ml-2">Create Emergency</h1>
      </div>

      <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-8 pb-32">
        
        {/* Step 1: Type */}
        <section className="animate-slide-up stagger-1">
          <h2 className="text-sm font-bold uppercase mb-4 text-primary-dark/60 tracking-wider">Step 1: Emergency Type</h2>
          <div className="grid grid-cols-2 gap-3">
            {emergencyTypes.map((t) => {
              const isSelected = type === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setType(t.id)}
                  className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all active:scale-95 ${
                    isSelected 
                      ? 'bg-primary border-primary-dark shadow-md text-primary-dark' 
                      : 'bg-white/50 border-primary-dark/20 text-primary-dark/70'
                  }`}
                >
                  <t.icon className={`w-8 h-8 mb-2 ${isSelected ? 'text-primary-dark' : 'text-primary-dark/50'}`} strokeWidth={2} />
                  <span className="font-bold text-sm">{t.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Step 2: People */}
        <section className="animate-slide-up stagger-2">
          <h2 className="text-sm font-bold uppercase mb-4 text-primary-dark/60 tracking-wider">Step 2: People Affected</h2>
          <div className="bg-white/40 border-2 border-primary-dark/20 rounded-3xl p-5 mb-4 flex items-center justify-between shadow-sm">
            <span className="font-bold text-lg">Count</span>
            <div className="flex items-center gap-6">
              <button onClick={() => setPeople(Math.max(1, people - 1))} className="w-10 h-10 rounded-full bg-primary-dark/10 flex items-center justify-center font-bold text-xl active:bg-primary-dark/20">-</button>
              <span className="font-bold text-2xl w-6 text-center">{people}</span>
              <button onClick={() => setPeople(people + 1)} className="w-10 h-10 rounded-full bg-primary-dark/10 flex items-center justify-center font-bold text-xl active:bg-primary-dark/20">+</button>
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <Checkbox label="Someone is injured" checked={injured} onChange={setInjured} />
            <Checkbox label="Someone is trapped" checked={trapped} onChange={setTrapped} />
            <Checkbox label="Child / elderly / vulnerable person" checked={vulnerable} onChange={setVulnerable} />
          </div>
        </section>

        {/* Step 3: Requirements */}
        <section className="animate-slide-up stagger-3">
          <h2 className="text-sm font-bold uppercase mb-4 text-primary-dark/60 tracking-wider">Step 3: Requirements</h2>
          <div className="flex flex-col gap-3">
            <Checkbox label="Medical assistance" checked={reqMedical} onChange={setReqMedical} />
            <Checkbox label="Food" checked={reqFood} onChange={setReqFood} />
            <Checkbox label="Drinking water" checked={reqWater} onChange={setReqWater} />
            <Checkbox label="Evacuation" checked={reqEvac} onChange={setReqEvac} />
            <Checkbox label="Shelter" checked={reqShelter} onChange={setReqShelter} />
          </div>
        </section>

        {/* Step 4: Info */}
        <section className="animate-slide-up stagger-4">
          <h2 className="text-sm font-bold uppercase mb-4 text-primary-dark/60 tracking-wider">Step 4: Additional Info</h2>
          <textarea
            value={info}
            onChange={(e) => setInfo(e.target.value)}
            placeholder="Describe what is happening..."
            className="w-full h-32 bg-white/60 border-2 border-primary-dark/20 rounded-2xl p-4 font-medium text-primary-dark placeholder:text-primary-dark/40 focus:outline-none focus:border-primary-dark resize-none shadow-inner"
          />
        </section>

        {/* Step 5: Location */}
        <section className="animate-slide-up stagger-5">
          <h2 className="text-sm font-bold uppercase mb-4 text-primary-dark/60 tracking-wider">Step 5: Location</h2>
          <div className="bg-white/40 border-2 border-primary-dark/20 rounded-3xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <div className={`w-2.5 h-2.5 rounded-full border border-primary-dark ${location ? 'bg-primary animate-none' : 'bg-urgent animate-pulse'}`} />
              <span className="font-bold text-base">{location ? 'Location detected' : 'Searching for GPS...'}</span>
            </div>
            {location ? (
              <>
                <p className="font-mono text-sm font-semibold text-primary-dark/70 mb-1">Lat {location.lat.toFixed(4)}</p>
                <p className="font-mono text-sm font-semibold text-primary-dark/70 mb-3">Long {location.lng.toFixed(4)}</p>
                <p className="text-xs font-bold text-primary-dark/50">GPS accuracy: ±{Math.round(location.accuracy)} m</p>
              </>
            ) : (
              <p className="text-sm font-semibold text-primary-dark/50">Waiting for location access...</p>
            )}
          </div>
        </section>

        {/* Step 6: Preview */}
        <section className="animate-slide-up stagger-6">
          <h2 className="text-sm font-bold uppercase mb-4 text-primary-dark/60 tracking-wider">Step 6: Ready</h2>
          <div className="bg-primary/20 border-2 border-primary border-dashed rounded-3xl p-5 shadow-sm flex flex-col gap-2 font-mono text-xs font-semibold">
            <p className="text-sm font-bold uppercase mb-2">Emergency Packet Preview</p>
            <p>Sender ID: {deviceId}</p>
            <p>Type: {emergencyTypes.find(t => t.id === type)?.label || 'Unspecified'}</p>
            <p>People: {people}</p>
            {reqMedical && <p>Needs: Medical assistance</p>}
            {reqWater && <p>Needs: Water required</p>}
            <p>{location ? 'Location detected' : 'Location unavailable'}</p>
            <p>Battery {battery ? Math.round(battery.level * 100) + '%' : '??'}</p>
          </div>
        </section>
      </div>

      {/* Floating Action Area */}
      <div className="absolute bottom-0 w-full p-5 bg-gradient-to-t from-primary-light via-primary-light to-transparent z-30 pb-8 flex justify-center">
        <button
          onMouseDown={handlePressStart}
          onMouseUp={handlePressEnd}
          onMouseLeave={handlePressEnd}
          onTouchStart={handlePressStart}
          onTouchEnd={handlePressEnd}
          className="relative w-full max-w-[320px] h-20 rounded-full bg-critical text-white shadow-xl border-[4px] border-primary-dark flex items-center justify-center gap-3 active:scale-[0.98] transition-transform overflow-hidden group select-none"
        >
          {/* Fill Animation */}
          {isHolding && (
            <div className="absolute inset-0 bg-primary-dark/20 sos-hold-ring origin-center rounded-full pointer-events-none" />
          )}
          
          <AlertTriangle className="w-8 h-8 relative z-10" strokeWidth={2.5} />
          <span className="text-xl font-bold tracking-widest relative z-10">PRESS & HOLD</span>
        </button>
      </div>

    </div>
  );
}

function Checkbox({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label 
      className="flex items-center gap-4 bg-white/40 border-2 border-primary-dark/20 p-4 rounded-2xl cursor-pointer active:scale-95 transition-all"
      onClick={() => onChange(!checked)}
    >
      <div className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-colors ${checked ? 'bg-primary border-primary-dark' : 'bg-transparent border-primary-dark/40'}`}>
        {checked && <Check className="w-4 h-4 text-primary-dark scale-125" strokeWidth={3} />}
      </div>
      <span className="font-bold text-sm text-primary-dark">{label}</span>
    </label>
  );
}
