"""
Minimal API-key auth so random people can't POST fake SOS messages
to your server directly. This is NOT the same as the mesh-network
message signing between phones — that's a separate, device-level
concern in the mobile app. This just protects the gateway->server hop.

For the prototype: one shared key for all gateway devices.
Swap for per-device JWTs before any real deployment.
"""

from fastapi import Header, HTTPException

GATEWAY_API_KEY = "rescuemesh-demo-key-change-me"


def verify_gateway_key(x_api_key: str = Header(...)):
    if x_api_key != GATEWAY_API_KEY:
        raise HTTPException(status_code=401, detail="Invalid or missing API key")
    return True
