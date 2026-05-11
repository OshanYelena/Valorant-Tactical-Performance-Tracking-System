from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.database import engine, Base
from app.api import matches, analytics, export
import app.models  # ensure all models are registered

app = FastAPI(
    title="Valorant Tactical Performance Tracker API",
    description="Track, analyze and improve your Valorant tactical gameplay",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create tables on startup (use Alembic for production migrations)
@app.on_event("startup")
def create_tables():
    Base.metadata.create_all(bind=engine)

app.include_router(matches.router, prefix="/api")
app.include_router(analytics.router, prefix="/api")
app.include_router(export.router, prefix="/api")


@app.get("/health")
def health():
    return {"status": "ok", "service": "vtpt-api"}
