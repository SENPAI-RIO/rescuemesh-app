"""
Pydantic models define exactly what shape of JSON the API accepts/returns,
and validate incoming data automatically (wrong types get rejected with a 422).
"""

from pydantic import BaseModel, Field
from datetime import datetime


class SOSCreate(BaseModel):
    message_id: str          # unique ID generated on the victim's phone (dedup)
    sender_id: str
    location_lat: float = Field(ge=-90, le=90)
    location_lng: float = Field(ge=-180, le=180)
    emergency_type: str      # "flood" | "trapped" | "medical" | "fire" | "landslide" | "other"
    people_count: int = Field(ge=1, le=1000)
    medical_required: bool
    food_req: bool
    water_req: bool
    evac_req: bool
    shelter_req: bool
    injured: bool
    trapped: bool
    vulnerable: bool
    info: str = Field(max_length=1000)
    battery_level: int = Field(ge=0, le=100)
    timestamp: datetime
    signature: str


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
