from fastapi.testclient import TestClient
from app.main import app
import sys

client = TestClient(app)
response = client.post('/api/v1/sitemaps', json={'site_id': '00000000-0000-0000-0000-000000000000', 'url': 'abc'})
print(response.status_code, response.json())
