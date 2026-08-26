"""
Pydantic models define exactly what shape of JSON the API accepts/returns,
and validate incoming data automatically (wrong types get rejected with a 422).
"""

from pydantic import BaseModel
from datetime import datetime


class SOSCreate(BaseModel):
    message_id: str          # unique ID generated on the victim's phone (dedup)
    location_lat: float
    location_lng: float
    emergency_type: str      # "flood" | "trapped" | "medical" | "fire" | "landslide" | "other"
    people_count: int
    medical_required: bool
    battery_level: int
    timestamp: datetime


class IncidentOut(BaseModel):
    id: int
    location_lat: float
    location_lng: float
    emergency_type: str
    people_count: int
    priority_score: int
    priority_label: str
    status: str
    report_count: int

    class Config:
        from_attributes = True


class StatusUpdate(BaseModel):
    status: str  # SOS | ASSIGNED | EN_ROUTE | RESCUED
