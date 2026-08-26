"""
RescueMesh Backend - FastAPI entrypoint
Run with: uvicorn app.main:app --reload
"""

from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from typing import List
from datetime import datetime

from app.database import init_db, get_session
from app.models import SOSReport, Incident
from app.schemas import SOSCreate, IncidentOut, StatusUpdate
from app.priority import calculate_priority
from app.clustering import find_matching_incident
from app.auth import verify_gateway_key

app = FastAPI(title="RescueMesh Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten before real deployment
    allow_methods=["*"],
    allow_headers=["*"],
)

VALID_STATUSES = {"SOS", "ASSIGNED", "EN_ROUTE", "RESCUED"}
connected_dashboards: List[WebSocket] = []


@app.on_event("startup")
def on_startup():
    init_db()


@app.post("/sos", response_model=IncidentOut)
async def receive_sos(report: SOSCreate, authorized: bool = Depends(verify_gateway_key)):
    """
    Called by a gateway phone when it regains internet access and
    forwards a queued SOS packet that traveled through the mesh network.
    Requires header:  X-API-Key: <gateway key>
    """
    session = get_session()

    # Reject exact duplicate message (same phone's packet forwarded by multiple relays)
    existing = session.query(SOSReport).filter_by(message_id=report.message_id).first()
    if existing:
        raise HTTPException(409, "This SOS message was already received")

    score, label = calculate_priority(
        report.emergency_type, report.people_count,
        report.medical_required, report.battery_level,
    )

    # Try to merge into an existing nearby/recent incident, else create a new one
    incident = find_matching_incident(session, report, Incident)
    if incident:
        incident.report_count += 1
        incident.people_count = max(incident.people_count, report.people_count)
        incident.medical_required = incident.medical_required or report.medical_required
        old_score = incident.priority_score
        incident.priority_score = max(old_score, score)
        incident.priority_label = label if score > old_score else incident.priority_label
        incident.last_updated = report.timestamp
    else:
        incident = Incident(
            location_lat=report.location_lat,
            location_lng=report.location_lng,
            emergency_type=report.emergency_type,
            people_count=report.people_count,
            medical_required=report.medical_required,
            priority_score=score,
            priority_label=label,
            status="SOS",
            report_count=1,
            last_updated=report.timestamp,
        )
        session.add(incident)

    session.commit()
    session.refresh(incident)

    db_report = SOSReport(
        message_id=report.message_id,
        incident_id=incident.id,
        location_lat=report.location_lat,
        location_lng=report.location_lng,
        emergency_type=report.emergency_type,
        people_count=report.people_count,
        medical_required=report.medical_required,
        battery_level=report.battery_level,
        timestamp=report.timestamp,
    )
    session.add(db_report)
    session.commit()

    result = IncidentOut.model_validate(incident)
    await broadcast_incident(result)
    return result


@app.get("/incidents", response_model=List[IncidentOut])
def list_incidents():
    session = get_session()
    incidents = session.query(Incident).order_by(Incident.priority_score.desc()).all()
    return [IncidentOut.model_validate(i) for i in incidents]


@app.patch("/incidents/{incident_id}/status", response_model=IncidentOut)
async def update_status(incident_id: int, update: StatusUpdate):
    if update.status not in VALID_STATUSES:
        raise HTTPException(400, f"status must be one of {VALID_STATUSES}")

    session = get_session()
    incident = session.query(Incident).filter_by(id=incident_id).first()
    if not incident:
        raise HTTPException(404, "Incident not found")

    incident.status = update.status
    incident.last_updated = datetime.utcnow()
    session.commit()
    session.refresh(incident)

    result = IncidentOut.model_validate(incident)
    await broadcast_incident(result)
    return result


@app.websocket("/ws/dashboard")
async def dashboard_socket(websocket: WebSocket):
    await websocket.accept()
    connected_dashboards.append(websocket)
    try:
        while True:
            await websocket.receive_text()  # keep the connection alive
    except WebSocketDisconnect:
        connected_dashboards.remove(websocket)


async def broadcast_incident(incident: IncidentOut):
    payload = incident.model_dump_json()
    for ws in list(connected_dashboards):
        try:
            await ws.send_text(payload)
        except Exception:
            connected_dashboards.remove(ws)


# Serves the dashboard at http://127.0.0.1:8000/dashboard/
app.mount("/dashboard", StaticFiles(directory="app/static", html=True), name="dashboard")
