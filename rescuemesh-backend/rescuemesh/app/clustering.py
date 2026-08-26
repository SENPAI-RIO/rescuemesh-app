"""
Duplicate / incident-merging logic.

Approach for the prototype: rather than re-running full DBSCAN clustering
on every request (overkill for a demo), we check the existing open incidents
of the same emergency_type and merge a new report in if it's within
MERGE_RADIUS_METERS and MERGE_TIME_WINDOW_MINUTES of one of them.

This directly implements: "Combine multiple reports from the same
location into one incident."

For a larger-scale version, replace this with sklearn.cluster.DBSCAN
using the haversine metric over all recent reports.
"""

from math import radians, sin, cos, sqrt, atan2
from datetime import timedelta

MERGE_RADIUS_METERS = 300
MERGE_TIME_WINDOW_MINUTES = 60


def haversine_distance_m(lat1, lng1, lat2, lng2) -> float:
    """Great-circle distance between two lat/lng points, in meters."""
    R = 6371000  # Earth radius in meters
    phi1, phi2 = radians(lat1), radians(lat2)
    d_phi = radians(lat2 - lat1)
    d_lambda = radians(lng2 - lng1)
    a = sin(d_phi / 2) ** 2 + cos(phi1) * cos(phi2) * sin(d_lambda / 2) ** 2
    return 2 * R * atan2(sqrt(a), sqrt(1 - a))


def find_matching_incident(session, report, Incident):
    """
    Look for an existing open incident that this new report should be
    merged into. Returns the Incident row, or None if this is a new event.
    """
    candidates = (
        session.query(Incident)
        .filter(Incident.emergency_type == report.emergency_type)
        .filter(Incident.status != "RESCUED")
        .all()
    )
    for incident in candidates:
        if incident.last_updated and report.timestamp - incident.last_updated > timedelta(
            minutes=MERGE_TIME_WINDOW_MINUTES
        ):
            continue
        dist = haversine_distance_m(
            report.location_lat, report.location_lng,
            incident.location_lat, incident.location_lng,
        )
        if dist <= MERGE_RADIUS_METERS:
            return incident
    return None
