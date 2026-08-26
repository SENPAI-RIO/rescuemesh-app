// Backend API configuration
// Change this to your actual backend URL when deploying
const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000';
const API_KEY = import.meta.env.VITE_API_KEY || 'rescuemesh-demo-key-change-me';

export interface SOSPayload {
  message_id: string;
  location_lat: number;
  location_lng: number;
  emergency_type: string;
  people_count: number;
  medical_required: boolean;
  battery_level: number;
  timestamp: string;
}

export interface Incident {
  id: number;
  location_lat: number;
  location_lng: number;
  emergency_type: string;
  people_count: number;
  priority_score: number;
  priority_label: string;
  status: string;
  report_count: number;
}

/** Send an SOS report to the backend via POST /sos */
export async function sendSOS(payload: SOSPayload): Promise<Incident> {
  const res = await fetch(`${API_BASE}/sos`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': API_KEY,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }
  return res.json();
}

/** Fetch all incidents from GET /incidents */
export async function fetchIncidents(): Promise<Incident[]> {
  const res = await fetch(`${API_BASE}/incidents`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/** Update incident status via PATCH /incidents/{id}/status */
export async function updateIncidentStatus(id: number, status: string): Promise<Incident> {
  const res = await fetch(`${API_BASE}/incidents/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/** Create a WebSocket connection to /ws/dashboard for live updates */
export function connectDashboardWS(
  onMessage: (incident: Incident) => void,
  onError?: (ev: Event) => void,
): WebSocket {
  const wsBase = API_BASE.replace(/^http/, 'ws');
  const ws = new WebSocket(`${wsBase}/ws/dashboard`);
  ws.onmessage = (ev) => {
    try {
      const incident = JSON.parse(ev.data) as Incident;
      onMessage(incident);
    } catch { /* ignore malformed */ }
  };
  ws.onerror = (ev) => onError?.(ev);
  return ws;
}

/** Generate a UUID v4 for message IDs */
export function generateMessageId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
