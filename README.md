# 🚀 10Xrender
### The Next-Generation Prerendering & AEO Platform

10Xrender is a high-performance, AI-driven alternative to Prerender.io, built to handle the complexities of modern JavaScript-heavy websites and the emerging world of Answer Engine Optimization (AEO).

---

## ✨ 10X Features

- **🤖 AI-Powered SEO Insights**: Automatic analysis of rendered pages for SEO and AEO score optimization.
- **🌍 Geo-Location Rendering**: Global rendering perspective to see how your site looks from any country.
- **📱 Mobile-First Emulation**: Precise mobile rendering to ensure perfect indexing by mobile-first crawlers.
- **📡 AEO Suite**: Specially tuned for AI Answer Engines (OpenAI, Perplexity, Claude, etc.).
- **⚡ Ultra-Fast Caching**: Multi-layer Redis 7 caching for <100ms response times on cached pages.
- **📊 Real-time Analytics**: Built-in dashboard to monitor rendering usage, keys, and performance.

---

## 🏗️ Architecture

```mermaid
graph TD
    User["Bot / Crawler"] --> Nginx["Nginx Reverse Proxy"]
    Nginx --> Frontend["Next.js Dashboard (:3000)"]
    Nginx --> API["FastAPI Server (:8000)"]
    API --> RedisCache["Redis Cache (db0)"]
    API --> RedisQueue["Redis Queue (db1)"]
    RedisQueue --> Worker["Celery Render Workers"]
    Worker --> Playwright["Playwright (Chromium)"]
    Worker --> API
    API --> Postgres["PostgreSQL (Logs/Stats)"]
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Next.js (App Router), TailwindCSS, Lucide Icons |
| **API** | FastAPI (Python 3.12), Pydantic v2, SQLAlchemy (Async) |
| **Rendering** | Playwright (Chromium), Stealth Plugin |
| **Cache/Queue** | Redis 7 |
| **Workers** | Celery |
| **Database** | PostgreSQL 16 |
| **Monitoring** | Prometheus, Grafana, Flower |

---

## 🚀 Getting Started

### Prerequisites
- [Docker](https://docs.docker.com/get-docker/) & [Docker Compose](https://docs.docker.com/compose/install/)
- [Node.js 20+](https://nodejs.org/) (Optional, for local frontend development)

### Quick Start (Docker)

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/10Xrender.git
   cd 10Xrender
   ```

2. **Configure Environment**
   ```bash
   cp .env.example .env
   # Open .env and set your SECRET_KEY and other preferences
   ```

3. **Launch the Stack**
   ```bash
   docker-compose up --build -d
   ```

4. **Verify Installation**
   - **Frontend**: [http://localhost](http://localhost) (via Nginx)
   - **API Docs**: [http://localhost/api/v1/docs](http://localhost/api/v1/docs)
   - **Health Check**: `curl http://localhost/api/v1/health`

---

## 📖 API Usage

All API requests require the `X-Prerender-Token` header.

### 1. Render a Page
```bash
curl -H "X-Prerender-Token: YOUR_TOKEN" "http://localhost/api/v1/render?url=https://example.com"
```

### 2. Get a Screenshot
```bash
curl -H "X-Prerender-Token: YOUR_TOKEN" "http://localhost/api/v1/screenshot?url=https://example.com"
```

### 3. Clear Cache
```bash
curl -X POST -H "X-Prerender-Token: YOUR_TOKEN" "http://localhost/api/v1/purge?url=https://example.com"
```

---

## 📊 Monitoring

- **Flower (Celery Monitor)**: [http://localhost:5555](http://localhost:5555)
- **Prometheus**: [http://localhost:9090](http://localhost:9090)
- **Grafana**: [http://localhost:3001](http://localhost:3001)

---

## ☁️ Deployment

10Xrender is ready for production deployment. We recommend using **Coolify** for easy management.

1. Create a "Docker Compose" application in Coolify.
2. Point to the `docker-compose.prod.yml` file.
3. Set your environment variables (refer to `.env.example`).
4. Scale your `worker` service as needed using `docker-compose up --scale worker=N`.

---

## 📁 Project Structure

```text
10Xrender/
├── frontend/           # Next.js Dashboard
├── backend/            # FastAPI API & Celery Workers
│   ├── app/
│   │   ├── api/v1/      # API Routes
│   │   ├── services/   # Business Logic (Renderer, Cache)
│   │   └── workers/    # Celery Tasks
├── nginx/              # Reverse Proxy Config
├── monitoring/         # Prometheus & Grafana Provisioning
├── docker-compose.yml  # Local Development
└── docker-compose.prod.yml # Production Environment
```

---

## 📄 License
This project is licensed under the MIT License - see the LICENSE file for details.
│       └── purge_task.py
│   ├── alembic/                 # DB migrations
│   ├── Dockerfile
│   └── Dockerfile.worker
├── nginx/
│   └── nginx.conf
├── monitoring/
│   ├── prometheus.yml
│   └── grafana/provisioning/
├── docker-compose.yml
└── .env.example
```
