from datetime import datetime, timezone
from typing import Any, List, Literal, Optional

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import get_current_user
from app.models.business import Business
from app.models.college import College
from app.models.download import Download
from app.models.request import WebRequest
from app.models.user import User
from app.routers.businesses import apply_business_filters
from app.routers.colleges import apply_college_filters
from app.services.activity_service import log_activity
from app.services.duplicate_service import check_download_abuse
from app.services.export_service import generate_pdf, generate_xlsx

router = APIRouter(prefix="/exports", tags=["exports"])


class ExportRequest(BaseModel):
    entity_type: Literal["college", "business", "request"]
    format: Literal["xlsx", "pdf"] = "xlsx"
    scope: Literal["filtered", "selected", "all"] = "filtered"
    filters: Optional[dict[str, Any]] = None
    ids: Optional[List[int]] = None


@router.get("/mine")
def my_downloads(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return (
        db.query(Download)
        .filter(Download.user_id == current_user.id)
        .order_by(Download.created_at.desc())
        .all()
    )


@router.post("")
def export_data(
    payload: ExportRequest,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not current_user.permissions.get("can_download", True):
        raise HTTPException(status_code=403, detail="Download permission disabled")

    filters = payload.filters or {}
    rows: list[dict[str, Any]] = []
    headers: list[str] = []

    if payload.entity_type == "college":
        query = db.query(College)
        if payload.scope == "selected" and payload.ids:
            query = query.filter(College.id.in_(payload.ids))
        elif payload.scope == "filtered":
            query = apply_college_filters(
                query,
                district=filters.get("district"),
                college_type=filters.get("college_type"),
                category=filters.get("category"),
                has_email=filters.get("has_email"),
                has_phone=filters.get("has_phone"),
                only_new=filters.get("only_new"),
                q=filters.get("q"),
            )
        items = query.all()
        headers = ["name", "college_type", "category", "district", "phone", "email", "address", "website"]
        rows = [{h: getattr(i, h) or "" for h in headers} for i in items]

    elif payload.entity_type == "business":
        query = db.query(Business)
        if payload.scope == "selected" and payload.ids:
            query = query.filter(Business.id.in_(payload.ids))
        elif payload.scope == "filtered":
            query = apply_business_filters(
                query,
                district=filters.get("district"),
                q=filters.get("q"),
                has_phone=filters.get("has_phone"),
                has_email=filters.get("has_email"),
                size=filters.get("size"),
                category=filters.get("category"),
                has_website=filters.get("has_website"),
                min_rating=filters.get("min_rating"),
                only_new=filters.get("only_new"),
            )
        items = query.all()
        headers = ["name", "category", "size", "district", "phone", "address", "rating", "has_website"]
        rows = [{h: getattr(i, h) if getattr(i, h) is not None else "" for h in headers} for i in items]

    else:
        query = db.query(WebRequest)
        if payload.scope == "selected" and payload.ids:
            query = query.filter(WebRequest.id.in_(payload.ids))
        items = query.all()
        headers = ["source", "district", "budget", "text", "contact_link"]
        rows = [{h: getattr(i, h) or "" for h in headers} for i in items]

    ts = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
    file_name = f"craftleads_{payload.entity_type}_{payload.scope}_{ts}.{payload.format}"

    dl = Download(
        user_id=current_user.id,
        format=payload.format,
        scope=payload.scope,
        entity_type=payload.entity_type,
        filters=filters,
        row_count=len(rows),
        file_name=file_name,
        ip_address=request.client.host if request.client else None,
    )
    db.add(dl)
    db.commit()

    log_activity(
        db,
        current_user,
        "download",
        payload.entity_type,
        None,
        {"scope": payload.scope, "format": payload.format, "rows": len(rows), "filters": filters},
        request,
    )
    check_download_abuse(db, current_user.id, payload.scope)

    if payload.format == "xlsx":
        buf = generate_xlsx(rows, headers)
        media_type = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    else:
        buf = generate_pdf(rows, headers, title=f"CraftLeads {payload.entity_type.title()} Export")
        media_type = "application/pdf"

    return StreamingResponse(
        buf,
        media_type=media_type,
        headers={"Content-Disposition": f'attachment; filename="{file_name}"'},
    )
