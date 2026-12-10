import secrets
from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.deps import require_admin
from app.models.activity_log import ActivityLog
from app.models.user import User
from app.schemas.auth import UserCreate, UserUpdate
from app.security import hash_password
from app.services.activity_service import log_activity

router = APIRouter(prefix="/admin/users", tags=["admin-users"])


@router.get("")
def list_users(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    users = db.query(User).order_by(User.created_at.desc()).all()
    return [
        {
            "id": u.id,
            "name": u.name,
            "email": u.email,
            "phone": u.phone,
            "role": u.role,
            "is_active": u.is_active,
            "permissions": u.permissions,
            "last_login_at": u.last_login_at,
            "created_at": u.created_at,
        }
        for u in users
    ]


@router.post("", status_code=status.HTTP_201_CREATED)
def create_user(
    payload: UserCreate,
    request: Request,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    existing = db.query(User).filter(User.email == payload.email.lower()).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already exists")

    user = User(
        name=payload.name,
        email=payload.email.lower(),
        phone=payload.phone,
        password_hash=hash_password(payload.temporary_password),
        role=payload.role,
        is_active=True,
        must_change_password=True,
        permissions=payload.permissions,
        created_by=admin.id,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    log_activity(db, admin, "create_user", "user", user.id, {"email": user.email, "role": user.role}, request)
    return {"id": user.id, "email": user.email, "temporary_password": payload.temporary_password}


@router.patch("/{user_id}")
def update_user(
    user_id: int,
    payload: UserUpdate,
    request: Request,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    for field, val in payload.model_dump(exclude_unset=True).items():
        setattr(user, field, val)
    db.commit()
    action = "disable_user" if payload.is_active is False else "update_user"
    log_activity(db, admin, action, "user", user.id, payload.model_dump(exclude_unset=True), request)
    return {"message": "Updated"}


@router.delete("/{user_id}")
def delete_user(
    user_id: int,
    request: Request,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    db.delete(user)
    db.commit()
    log_activity(db, admin, "delete_user", "user", user_id, {}, request)
    return {"message": "Deleted"}


@router.post("/{user_id}/reset-password")
def reset_password(
    user_id: int,
    request: Request,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    temp_pw = secrets.token_urlsafe(8)
    user.password_hash = hash_password(temp_pw)
    user.must_change_password = True
    db.commit()
    log_activity(db, admin, "reset_password", "user", user.id, {}, request)
    return {"temporary_password": temp_pw}


@router.get("/{user_id}/activity")
def get_user_activity(
    user_id: int,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    logs = (
        db.query(ActivityLog)
        .filter(ActivityLog.user_id == user_id)
        .order_by(ActivityLog.created_at.desc())
        .limit(100)
        .all()
    )
    return logs
