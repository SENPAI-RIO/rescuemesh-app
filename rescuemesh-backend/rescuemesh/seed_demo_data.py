"""
Sends a few sample SOS reports to a running server, for demo purposes.
Run this AFTER starting the server with: uvicorn app.main:app --reload

Usage:
    python seed_demo_data.py
"""

import requests
from datetime import datetime, timedelta

BASE_URL = "http://127.0.0.1:8000"
HEADERS = {"X-API-Key": "rescuemesh-demo-key-change-me", "Content-Type": "application/json"}

now = datetime.utcnow()

sample_reports = [
    {
        "message_id": "msg-001",
        "location_lat": 19.0760, "location_lng": 72.8777,
        "emergency_type": "medical", "people_count": 5,
        "medical_required": True, "battery_level": 12,
        "timestamp": now.isoformat(),
    },
    {
        "message_id": "msg-002",  # near msg-001 -> should merge into same incident
        "location_lat": 19.0762, "location_lng": 72.8779,
        "emergency_type": "medical", "people_count": 3,
        "medical_required": True, "battery_level": 40,
        "timestamp": (now + timedelta(minutes=5)).isoformat(),
    },
    {
        "message_id": "msg-003",  # far away -> separate incident
        "location_lat": 19.2183, "location_lng": 72.9781,
        "emergency_type": "flood", "people_count": 12,
        "medical_required": False, "battery_level": 60,
        "timestamp": now.isoformat(),
    },
    {
        "message_id": "msg-004",
        "location_lat": 18.5204, "location_lng": 73.8567,
        "emergency_type": "trapped", "people_count": 2,
        "medical_required": False, "battery_level": 8,
        "timestamp": now.isoformat(),
    },
]

for report in sample_reports:
    resp = requests.post(f"{BASE_URL}/sos", json=report, headers=HEADERS)
    print(report["message_id"], "->", resp.status_code, resp.json())
