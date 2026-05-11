from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse, JSONResponse
from sqlalchemy.orm import Session
import io

from app.core.database import get_db
from app.services.export_service import export_csv, export_json

router = APIRouter(prefix="/export", tags=["export"])


@router.get("/csv")
def download_csv(db: Session = Depends(get_db)):
    content = export_csv(db)
    return StreamingResponse(
        io.StringIO(content),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=vtpt_matches.csv"},
    )


@router.get("/json")
def download_json(db: Session = Depends(get_db)):
    data = export_json(db)
    return JSONResponse(
        content=data,
        headers={"Content-Disposition": "attachment; filename=vtpt_matches.json"},
    )
