import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Radio } from 'lucide-react';

export default function MapPage() {
  const navigate = useNavigate();

  return (
    <div className="h-full flex flex-col bg-primary-light">
      {/* Header */}
      <div className="p-4 flex items-center gap-3 border-b border-primary-dark/10 animate-slide-up stagger-1">
        <button onClick={() => navigate(-1)} className="text-primary-dark p-1 rounded-full active:scale-90 active:bg-primary/20 transition-all duration-150">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-primary-dark flex-1">Mesh Network</h1>
        <div className="w-3 h-3 rounded-full bg-primary animate-pulse" />
      </div>

      <div className="p-4 flex flex-col gap-4 flex-1 overflow-y-auto">
        <p className="text-sm font-medium text-primary-dark/70 animate-slide-up stagger-2">Live Network Map</p>

        {/* ── Network Visualization ──────────────────── */}
        <div className="bg-[#e9f0e2]/80 backdrop-blur-md rounded-2xl p-3 flex-1 relative min-h-[320px] border border-primary-dark/10 shadow-inner animate-slide-up stagger-3 overflow-hidden">
          <div className="relative w-full h-full min-h-[300px]">
            {/* Connection Lines */}
            <svg className="absolute inset-0 w-full h-full" style={{ zIndex: 0 }}>
              {/* You → Relay 1 */}
              <line x1="15%" y1="50%" x2="35%" y2="25%" stroke="#8ab04d" strokeWidth="1.5" opacity="0.6" />
              {/* You → Relay 2 */}
              <line x1="15%" y1="50%" x2="35%" y2="70%" stroke="#8ab04d" strokeWidth="1.5" opacity="0.6" />
              {/* Relay 1 → Relay 3 */}
              <line x1="35%" y1="25%" x2="60%" y2="20%" stroke="#8ab04d" strokeWidth="1.5" opacity="0.6" />
              {/* Relay 1 → Relay 4 */}
              <line x1="35%" y1="25%" x2="55%" y2="50%" stroke="#8ab04d" strokeWidth="1.5" opacity="0.6" />
              {/* Relay 2 → Relay 4 */}
              <line x1="35%" y1="70%" x2="55%" y2="50%" stroke="#8ab04d" strokeWidth="1.5" opacity="0.6" />
              {/* Relay 3 → Relay 5 */}
              <line x1="60%" y1="20%" x2="80%" y2="35%" stroke="#8ab04d" strokeWidth="1.5" opacity="0.6" />
              {/* Relay 4 → Relay 5 */}
              <line x1="55%" y1="50%" x2="80%" y2="35%" stroke="#8ab04d" strokeWidth="1.5" opacity="0.6" />
              {/* Relay 5 → Relay 6 */}
              <line x1="80%" y1="35%" x2="85%" y2="60%" stroke="#8ab04d" strokeWidth="1.5" opacity="0.6" />
              {/* Relay 4 → Gateway */}
              <line x1="55%" y1="50%" x2="50%" y2="85%" stroke="#8ab04d" strokeWidth="2" strokeDasharray="5" opacity="0.8" />
              {/* Relay 2 → Gateway */}
              <line x1="35%" y1="70%" x2="50%" y2="85%" stroke="#8ab04d" strokeWidth="2" strokeDasharray="5" opacity="0.8" />
            </svg>

            {/* YOU (this device) — red */}
            <MeshNode x="15%" y="50%" type="you" />

            {/* Relay nodes — green */}
            <MeshNode x="35%" y="25%" type="relay" />
            <MeshNode x="35%" y="70%" type="relay" />
            <MeshNode x="60%" y="20%" type="relay" />
            <MeshNode x="55%" y="50%" type="relay" />
            <MeshNode x="80%" y="35%" type="relay" />
            <MeshNode x="85%" y="60%" type="relay" />

            {/* Gateway — dark */}
            <div
              className="absolute z-10 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
              style={{ left: '50%', top: '85%' }}
            >
              <div className="w-10 h-10 bg-primary-dark rounded-full flex items-center justify-center shadow-lg border-2 border-primary/50 relative">
                <div className="absolute inset-0 rounded-full bg-primary-dark animate-ping opacity-20"></div>
                <Radio className="w-5 h-5 text-primary-light relative z-10" />
              </div>
              <span className="text-[9px] font-semibold text-primary-dark mt-1 bg-white/50 px-2 py-0.5 rounded-full backdrop-blur-sm">Gateway in range</span>
            </div>
          </div>
        </div>

        {/* ── Stats Row ─────────────────────────────── */}
        <div className="flex gap-3 animate-slide-up stagger-4">
          {/* Legend */}
          <div className="border border-primary-dark/15 rounded-xl p-3 flex-1 bg-white/40 shadow-sm backdrop-blur-sm">
            <LegendItem color="bg-[#BA1A1A]" label="You (This Device)" />
            <LegendItem color="bg-primary" label="Relay Node" />
            <LegendItem color="bg-primary-dark" label="Gateway Node" />
          </div>
          {/* Numeric stats */}
          <div className="flex flex-col gap-3 flex-1">
            <div className="border border-primary-dark/15 rounded-xl p-3 bg-white/40 shadow-sm text-center backdrop-blur-sm flex-1 flex flex-col justify-center">
              <p className="text-[10px] font-semibold text-primary-dark/60 mb-0.5">Hops to Gateway</p>
              <p className="text-2xl font-extrabold text-primary-dark">3</p>
            </div>
            <div className="border border-primary-dark/15 rounded-xl p-3 bg-white/40 shadow-sm text-center backdrop-blur-sm flex-1 flex flex-col justify-center">
              <p className="text-[10px] font-semibold text-primary-dark/60 mb-0.5">Nodes in Network</p>
              <p className="text-2xl font-extrabold text-primary-dark">12</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Helpers ───────────────────────────────────────── */

function MeshNode({
  x,
  y,
  type,
}: {
  x: string;
  y: string;
  type: 'you' | 'relay';
}) {
  const isYou = type === 'you';
  return (
    <div
      className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
      style={{ left: x, top: y }}
    >
      <div
        className={`w-6 h-8 rounded-[4px] flex items-center justify-center shadow-md border relative ${
          isYou
            ? 'bg-[#BA1A1A] border-[#901414]'
            : 'bg-primary border-primary-dark/20'
        }`}
      >
        {isYou && (
           <div className="absolute inset-0 -m-1 rounded-[6px] border border-[#BA1A1A]/40 animate-ping"></div>
        )}
        <div className={`w-3 h-0.5 rounded-full ${isYou ? 'bg-white/60' : 'bg-primary-dark/30'}`} />
      </div>
    </div>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2 mb-1.5 last:mb-0">
      <div className={`w-2.5 h-2.5 rounded-full shadow-sm ${color}`} />
      <span className="text-[11px] font-semibold text-primary-dark">{label}</span>
    </div>
  );
}
