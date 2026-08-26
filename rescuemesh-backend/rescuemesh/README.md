# RescueMesh Backend

FastAPI backend for the RescueMesh project: receives SOS reports from gateway
devices, scores/prioritizes them, merges duplicates into incidents, and
serves a live command dashboard.

## Setup

```bash
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

## Run

```bash
uvicorn app.main:app --reload
```

- API docs: http://127.0.0.1:8000/docs
- Live dashboard: http://127.0.0.1:8000/dashboard/

## Try it (2 options)

**Option A — run the seed script** (sends 4 sample SOS reports, two of which
merge into one incident to demonstrate duplicate detection):

```bash
pip install requests --break-system-packages   # if not already installed
python seed_demo_data.py
```

Then open http://127.0.0.1:8000/dashboard/ and watch incidents appear live.

**Option B — curl manually:**

```bash
curl -X POST http://127.0.0.1:8000/sos \
  -H "Content-Type: application/json" \
  -H "X-API-Key: rescuemesh-demo-key-change-me" \
  -d '{
    "message_id": "abc123",
    "location_lat": 19.076,
    "location_lng": 72.877,
    "emergency_type": "medical",
    "people_count": 5,
    "medical_required": true,
    "battery_level": 12,
    "timestamp": "2026-08-22T10:00:00"
  }'
```

## What's implemented

| Feature | File |
|---|---|
| SOS ingestion + validation | `app/main.py`, `app/schemas.py` |
| Database (SQLite) | `app/database.py`, `app/models.py` |
| Priority scoring (rule-based AI) | `app/priority.py` |
| Duplicate detection / incident merging | `app/clustering.py` |
| Gateway authentication (API key) | `app/auth.py` |
| Live dashboard + WebSocket push | `app/main.py`, `app/static/index.html` |
| Status workflow: SOS → ASSIGNED → EN_ROUTE → RESCUED | `PATCH /incidents/{id}/status` |

## Key design notes

- **Duplicate detection**: reports of the same emergency type within 300m and
  60 minutes of an existing open incident get merged, incrementing
  `report_count` instead of creating a new incident. See `app/clustering.py`.
- **Message dedup**: each SOS packet carries a `message_id` generated on the
  victim's phone. The server rejects a duplicate `message_id` outright
  (this is separate from incident merging — it stops the *same* message
  being processed twice if multiple relay paths deliver it).
- **Auth**: gateway devices must send `X-API-Key` header. This is a shared
  demo key (`app/auth.py`) — swap for per-device JWTs before real deployment.
  This is separate from any message-signing you do phone-to-phone in the mesh.

## Next steps to extend this

1. Replace the shared API key with per-gateway JWTs
2. Add message signature verification matching your mobile app's signing scheme
3. Swap SQLite for PostgreSQL + PostGIS if you need real geospatial queries at scale
4. Replace rule-based `priority.py` with a trained classifier if you want a
   more sophisticated "AI" story for judges — current version is transparent
   and easy to explain, which is often better for a demo
5. Add resource/rescue-team assignment (currently status changes are manual)
