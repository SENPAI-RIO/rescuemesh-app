"""
Database table definitions.

SOSReport = one raw message as it arrives from a gateway phone.
Incident  = one or more SOSReports clustered together (same location/time)
            representing a single real-world emergency, shown on the dashboard.
"""

from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey
from app.database import Base


class Incident(Base):
    __tablename__ = "incidents"

    id = Column(Integer, primary_key=True, index=True)
    location_lat = Column(Float)
    location_lng = Column(Float)
    emergency_type = Column(String)
    people_count = Column(Integer)
    medical_required = Column(Boolean, default=False)
    priority_score = Column(Integer, default=0)
    priority_label = Column(String, default="LOW")
    status = Column(String, default="SOS")  # SOS, ASSIGNED, EN_ROUTE, RESCUED
    report_count = Column(Integer, default=1)
    last_updated = Column(DateTime)


class SOSReport(Base):
    __tablename__ = "sos_reports"

    id = Column(Integer, primary_key=True, index=True)
    message_id = Column(String, unique=True, index=True)  # dedup key from the phone
    incident_id = Column(Integer, ForeignKey("incidents.id"), nullable=True)
    location_lat = Column(Float)
    location_lng = Column(Float)
    emergency_type = Column(String)
    people_count = Column(Integer)
    medical_required = Column(Boolean)
    battery_level = Column(Integer)
    timestamp = Column(DateTime)
