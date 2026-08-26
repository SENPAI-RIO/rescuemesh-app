import { useState, useEffect } from 'react';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { fetchIncidents, connectDashboardWS, type Incident } from '../api';
import BottomNav from '../components/BottomNav';

const PRIORITY_STYLES: Record<string, { bg: string; text: string; dot: string }> = {
  CRITICAL: { bg: 'bg-red-50 border-red-300', text: 'text-red-700', dot: 'bg-red-500' },
  HIGH: { bg: 'bg-orange-50 border-orange-300', text: 'text-orange-700', dot: 'bg-orange-500' },
  MODERATE: { bg: 'bg-yellow-50 border-yellow-300', text: 'text-yellow-700', dot: 'bg-yellow-500' },
  LOW: { bg: 'bg-green-50 border-green-300', text: 'text-green-700', dot: 'bg-green-500' },
};

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  SOS: { label: 'SOS Active', color: 'bg-red-500 text-white shadow-sm' },
  ASSIGNED: { label: 'Assigned', color: 'bg-orange-500 text-white shadow-sm' },
  EN_ROUTE: { label: 'En Route', color: 'bg-blue-500 text-white shadow-sm' },
  RESCUED: { label: 'Rescued', color: 'bg-green-500 text-white shadow-sm' },
};

const EMERGENCY_EMOJI: Record<string, string> = {
  medical: '🏥',
  flood: '🌊',
  fire: '🔥',
  trapped: '🏚️',
  landslide: '⛰️',
  other: '⚠️',
};

export default function IncidentsPage() {
  const navigate = useNavigate();
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);

  const loadIncidents = async () => {
    setLoading(true);
    try {
      const data = await fetchIncidents();
      setIncidents(data);
    } catch {
      /* offline — show empty */
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadIncidents();

    // Live updates via WebSocket
    let ws: WebSocket | null = null;
    try {
      ws = connectDashboardWS((updated) => {
        setIncidents((prev) => {
          const idx = prev.findIndex((i) => i.id === updated.id);
          if (idx >= 0) {
            const copy = [...prev];
            copy[idx] = updated;
            return copy.sort((a, b) => b.priority_score - a.priority_score);
          }
          return [updated, ...prev].sort((a, b) => b.priority_score - a.priority_score);
        });
      });
    } catch {
      /* ws unavailable — fallback to polling */
    }

    return () => ws?.close();
  }, []);

  const criticalCount = incidents.filter((i) => i.priority_label === 'CRITICAL').length;
  const highCount = incidents.filter((i) => i.priority_label === 'HIGH').length;
  const activeCount = incidents.filter((i) => i.status !== 'RESCUED').length;

  return (
    <div className="h-full flex flex-col bg-primary-light">
      {/* Header */}
      <div className="p-4 flex items-center gap-3 border-b border-primary-dark/10 animate-slide-up stagger-1">
        <button onClick={() => navigate('/home')} className="text-primary-dark p-1 rounded-full active:scale-90 active:bg-primary/20 transition-all duration-150">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-primary-dark flex-1">Incidents</h1>
        <button onClick={loadIncidents} className="text-primary-dark p-1 rounded-full active:scale-90 active:bg-primary/20 transition-all duration-150">
          <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Summary Bar */}
      <div className="px-4 py-3 flex gap-2 animate-slide-up stagger-2">
        <div className="flex-1 bg-red-100 rounded-xl p-2.5 text-center shadow-sm">
          <p className="text-xl font-extrabold text-red-700">{criticalCount}</p>
          <p className="text-[9px] font-bold text-red-600 uppercase">Critical</p>
        </div>
        <div className="flex-1 bg-orange-100 rounded-xl p-2.5 text-center shadow-sm">
          <p className="text-xl font-extrabold text-orange-700">{highCount}</p>
          <p className="text-[9px] font-bold text-orange-600 uppercase">High</p>
        </div>
        <div className="flex-1 bg-primary/20 rounded-xl p-2.5 text-center shadow-sm border border-primary/10">
          <p className="text-xl font-extrabold text-primary-dark">{activeCount}</p>
          <p className="text-[9px] font-bold text-primary-dark/60 uppercase">Active</p>
        </div>
      </div>

      {/* Incident List */}
      <div className="flex-1 overflow-y-auto px-4 pb-4 flex flex-col gap-3">
        {loading && incidents.length === 0 ? (
          <div className="flex-1 flex items-center justify-center animate-slide-up stagger-3">
            <RefreshCw className="w-8 h-8 animate-spin text-primary-dark/30" />
          </div>
        ) : incidents.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-primary-dark/40 text-sm animate-slide-up stagger-3">
            No incidents reported
          </div>
        ) : (
          incidents.map((inc, index) => {
            const ps = PRIORITY_STYLES[inc.priority_label] || PRIORITY_STYLES.LOW;
            const st = STATUS_LABELS[inc.status] || STATUS_LABELS.SOS;
            // Cap stagger class at stagger-5
            const staggerClass = `stagger-${Math.min(index + 3, 5)}`;
            return (
              <div
                key={inc.id}
                className={`rounded-2xl border p-4 shadow-sm animate-slide-up ${staggerClass} ${ps.bg} active:scale-[0.98] transition-transform duration-150 cursor-pointer`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-10 h-10 bg-white/50 rounded-full flex items-center justify-center text-xl shadow-inner border border-white/40">
                      {EMERGENCY_EMOJI[inc.emergency_type] || '⚠️'}
                    </div>
                    <div>
                      <p className="font-bold text-primary-dark text-sm capitalize">
                        {inc.emergency_type} Emergency
                      </p>
                      <p className="text-[10px] text-primary-dark/60 font-medium">
                        Incident #{inc.id} · {inc.report_count} report{inc.report_count > 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${st.color}`}>
                    {st.label}
                  </span>
                </div>

                <div className="flex items-center gap-4 text-xs font-semibold text-primary-dark/70 bg-white/30 rounded-lg p-2 mt-3">
                  <span>👥 {inc.people_count} People</span>
                  <div className="w-px h-3 bg-primary-dark/20" />
                  <span className="flex items-center gap-1.5">
                    <div className={`w-2 h-2 rounded-full shadow-sm ${ps.dot}`} />
                    <span className={ps.text}>
                      {inc.priority_score}/100 {inc.priority_label}
                    </span>
                  </span>
                </div>

                <div className="mt-2 text-[9px] font-medium text-primary-dark/40 flex justify-between px-1">
                  <span>📍 {inc.location_lat.toFixed(4)}, {inc.location_lng.toFixed(4)}</span>
                  <span>Active</span>
                </div>
              </div>
            );
          })
        )}
      </div>

      <BottomNav />
    </div>
  );
}
