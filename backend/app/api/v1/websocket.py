"""Real-time WebSocket service for 10x dashboard updates.

Allows the frontend dashboard to subscribe to live render events,
sitemap monitoring updates, and audit logs immediately as they happen.
"""

from typing import Dict
from fastapi import APIRouter, WebSocket, WebSocketDisconnect

router = APIRouter(prefix="/ws", tags=["WebSocket"])

class ConnectionManager:
    def __init__(self):
        # Map of site_id -> list of active WebSocket connections
        self.active_connections: Dict[str, list[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, site_id: str):
        await websocket.accept()
        if site_id not in self.active_connections:
            self.active_connections[site_id] = []
        self.active_connections[site_id].append(websocket)

    def disconnect(self, websocket: WebSocket, site_id: str):
        if site_id in self.active_connections:
            self.active_connections[site_id].remove(websocket)
            if not self.active_connections[site_id]:
                del self.active_connections[site_id]

    async def broadcast_to_site(self, site_id: str, message: dict):
        if site_id in self.active_connections:
            for connection in self.active_connections[site_id]:
                try:
                    await connection.send_json(message)
                except Exception:
                    # Connection closed abruptly
                    pass

manager = ConnectionManager()

@router.websocket("/dashboard/{site_id}")
async def websocket_dashboard(websocket: WebSocket, site_id: str):
    """
    WebSocket endpoint for real-time dashboard events.
    Frontend connects here to get live render statuses.
    """
    await manager.connect(websocket, site_id)
    try:
        # Welcome message
        await websocket.send_json({
            "type": "connection_established",
            "message": "Connected to real-time events queue for 10x Dashboard"
        })
        while True:
            # We just keep connection open, waiting for PING or sending broadcasts
            data = await websocket.receive_text()
            if data == "ping":
                await websocket.send_text("pong")
    except WebSocketDisconnect:
        manager.disconnect(websocket, site_id)
