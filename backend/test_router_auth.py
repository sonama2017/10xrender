from fastapi.testclient import TestClient
from app.main import app
from app.dependencies import get_db
import sys
from bs4 import BeautifulSoup
import uuid

client = TestClient(app)

# Register and login
em = f"t_{uuid.uuid4()}@a.com"
client.post("/api/v1/users/register", json={"email": em, "password": "abc"})
res_login = client.post("/api/v1/users/token", data={"username": em, "password": "abc"})
token = res_login.json()["access_token"]
headers = {"Authorization": f"Bearer {token}"}

res_site = client.post("/api/v1/sites", json={"domain": f"x{uuid.uuid4()}.com"}, headers=headers)
site_id = res_site.json()["id"]

print("Site ID:", site_id)

res = client.post("/api/v1/sitemaps", json={"site_id": site_id, "url": "abc"}, headers=headers)
print("Sitemap Post:", res.status_code, res.json())
