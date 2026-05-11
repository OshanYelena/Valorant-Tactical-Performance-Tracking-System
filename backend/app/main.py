from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.database import engine, Base, SessionLocal
from app.api import matches, analytics, export
from app.api.coaching import coaching_router, training_router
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

@app.on_event("startup")
def startup():
    Base.metadata.create_all(bind=engine)
    # Seed static data
    db = SessionLocal()
    try:
        from app.services.coaching_service import seed_coaching_phases, seed_tactical_concepts
        seed_coaching_phases(db)
        seed_tactical_concepts(db)
    finally:
        db.close()

app.include_router(matches.router, prefix="/api")
app.include_router(analytics.router, prefix="/api")
app.include_router(export.router, prefix="/api")
app.include_router(coaching_router, prefix="/api")
app.include_router(training_router, prefix="/api")


@app.get("/health")
def health():
    return {"status": "ok", "service": "vtpt-api"}
