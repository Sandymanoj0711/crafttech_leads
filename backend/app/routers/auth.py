from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.deps import get_current_user, limiter
from app.models.user import User
from app.schemas.auth import ChangePasswordRequest, LoginRequest, TokenResponse
from app.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    verify_password,
)
from app.services.activity_service import log_activity
from app.services.duplicate_service import create_alert

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=TokenResponse)
@limiter.limit("20/minute")
def login(
    payload: LoginRequest,
    request: Request,
    response: Response,
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(User.email == payload.email.lower()).first()
    now = datetime.now(timezone.utc)

    if not user:
        log_activity(db, None, "failed_login", "user", payload.email, {"reason": "not_found"}, request)
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Wrong email or password")

    if not user.is_active:
        log_activity(db, user, "failed_login", "user", user.id, {"reason": "disabled"}, request)
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Contact your admin")

    if user.locked_until and user.locked_until > now:
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many attempts. Try again in 15 minutes.",
        )

    if not verify_password(payload.password, user.password_hash):
        user.failed_attempts += 1
        if user.failed_attempts >= 5:
            user.locked_until = now + timedelta(minutes=15)
            create_alert(db, "failed_login_burst", user.id, {"attempts": user.failed_attempts})
        db.commit()
        log_activity(db, user, "failed_login", "user", user.id, {"attempts": user.failed_attempts}, request)
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Wrong email or password")

    if payload.login_type == "admin" and user.role != "admin":
        log_activity(db, user, "failed_login", "user", user.id, {"reason": "not_admin"}, request)
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin Login only accepts admin accounts",
        )

    user.failed_attempts = 0
    user.locked_until = None
    user.last_login_at = now
    db.commit()

    access_token = create_access_token(str(user.id), user.role)
    refresh_token = create_refresh_token(str(user.id), user.role)

    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,
        secure=settings.COOKIE_SECURE,
        samesite="lax",
        max_age=settings.REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60,
    )

    log_activity(db, user, "login", "user", user.id, {"login_type": payload.login_type}, request)

    return TokenResponse(
        access_token=access_token,
        role=user.role,
        name=user.name,
        email=user.email,
        must_change_password=user.must_change_password,
    )


@router.post("/refresh", response_model=TokenResponse)
def refresh_token(request: Request, db: Session = Depends(get_db)):
    token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing refresh token")
    payload = decode_token(token)
    if not payload or payload.get("type") != "refresh":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")

    user = db.query(User).filter(User.id == int(payload["sub"])).first()
    if not user or not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account disabled")

    access_token = create_access_token(str(user.id), user.role)
    return TokenResponse(
        access_token=access_token,
        role=user.role,
        name=user.name,
        email=user.email,
        must_change_password=user.must_change_password,
    )


@router.post("/logout")
def logout(
    request: Request,
    response: Response,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    response.delete_cookie("refresh_token")
    log_activity(db, current_user, "logout", "user", current_user.id, {}, request)
    return {"message": "Logged out"}


@router.post("/change-password")
def change_password(
    payload: ChangePasswordRequest,
    request: Request,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not verify_password(payload.current_password, current_user.password_hash):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Current password is incorrect")
    current_user.password_hash = hash_password(payload.new_password)
    current_user.must_change_password = False
    db.commit()
    log_activity(db, current_user, "change_password", "user", current_user.id, {}, request)
    return {"message": "Password updated"}
