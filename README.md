# Valorant Tactical Performance Tracker (VTPT)

A full-stack tactical self-improvement system for competitive Valorant players.

## Stack

- **Backend**: FastAPI + SQLAlchemy + PostgreSQL
- **Frontend**: React + TypeScript + Recharts
- **Infra**: Docker Compose

## Project Structure

```
vtpt/
├── backend/
│   ├── app/
│   │   ├── api/          # Route handlers
│   │   ├── models/       # SQLAlchemy ORM models
│   │   ├── schemas/      # Pydantic request/response schemas
│   │   ├── services/     # Business logic (insight engine, focus engine)
│   │   └── core/         # Config, database session, enums
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/   # Shared UI components
│   │   ├── pages/        # Dashboard, AddMatch, History, Analytics, Focus
│   │   ├── hooks/        # useMatches, useAnalytics, useFocus
│   │   ├── services/     # API client
│   │   └── types/        # TypeScript interfaces
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## Quick Start

```bash
# Clone and start everything
docker-compose up --build

# Backend API: http://localhost:8000
# API Docs:    http://localhost:8000/docs
# Frontend:   http://localhost:5173
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /matches | Create match review |
| GET | /matches | List matches (filterable) |
| GET | /matches/{id} | Get match detail |
| PATCH | /matches/{id} | Update match |
| DELETE | /matches/{id} | Delete match |
| POST | /matches/{id}/death-breakdown | Add death breakdown |
| PATCH | /matches/{id}/death-breakdown | Update death breakdown |
| POST | /matches/{id}/rounds | Add round review |
| GET | /matches/{id}/rounds | Get round reviews |
| GET | /analytics/summary | Dashboard summary |
| GET | /analytics/trends | Mistake trends |
| GET | /analytics/insights | Generated insights |
| GET | /analytics/weekly-focus | Weekly focus recommendation |
| GET | /export/csv | Export all data as CSV |
| GET | /export/json | Export all data as JSON |

## Development Milestones

- [x] M1: Data model & backend foundation
- [x] M2: Death breakdown tracking
- [x] M3: Round review tracking
- [x] M4: Analytics engine
- [x] M5: Weekly focus engine
- [x] M6: Frontend MVP
- [x] M7: Export & Docker
