import { ArrowLeft, Check, Clock, Radio, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function StatusPage() {
  const navigate = useNavigate();

  return (
    <div className="h-full flex flex-col bg-primary-light">
      <div className="p-4 flex items-center gap-3 border-b border-primary-dark/10">
        <button onClick={() => navigate(-1)} className="text-primary-dark p-1">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-bold text-primary-dark">My Status</h1>
      </div>

      <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-5">
        {/* Current Status */}
        <div className="bg-primary/20 rounded-2xl p-5 text-center border-2 border-primary/40">
          <div className="bg-primary/30 w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3">
            <Check className="w-8 h-8 text-primary-dark" strokeWidth={3} />
          </div>
          <h2 className="text-lg font-bold text-primary-dark">You are Safe</h2>
          <p className="text-xs text-primary-dark/60 mt-1">
            No active SOS from this device
          </p>
        </div>

        {/* Mesh Contribution */}
        <div className="border-2 border-primary-dark/15 rounded-2xl p-4 bg-white/40">
          <h3 className="font-bold text-sm text-primary-dark mb-3">Mesh Contribution</h3>
          <div className="flex flex-col gap-3">
            <ContribRow
              icon={<Radio className="w-4 h-4" />}
              label="Messages Relayed"
              value="12"
            />
            <ContribRow
              icon={<Shield className="w-4 h-4" />}
              label="Active Since"
              value="2h 14m"
            />
            <ContribRow
              icon={<Clock className="w-4 h-4" />}
              label="Last Relay"
              value="4 min ago"
            />
          </div>
        </div>

        {/* Your SOS History */}
        <div className="border-2 border-primary-dark/15 rounded-2xl p-4 bg-white/40">
          <h3 className="font-bold text-sm text-primary-dark mb-3">SOS History</h3>
          <p className="text-xs text-primary-dark/40 text-center py-4">
            No SOS messages sent from this device
          </p>
        </div>
      </div>
    </div>
  );
}

function ContribRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-primary-dark/60">
        {icon}
        <span className="text-xs font-medium">{label}</span>
      </div>
      <span className="text-sm font-bold text-primary-dark">{value}</span>
    </div>
  );
}
