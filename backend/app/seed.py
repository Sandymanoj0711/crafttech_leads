from app.config import settings
from app.database import Base, SessionLocal, engine
from app.models.scrape_run import SystemSetting
from app.models.user import User
from app.security import hash_password


def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        admin = db.query(User).filter(User.email == settings.ADMIN_EMAIL.lower()).first()
        if not admin:
            admin = User(
                name=settings.ADMIN_NAME,
                email=settings.ADMIN_EMAIL.lower(),
                phone=settings.ADMIN_PHONE,
                password_hash=hash_password(settings.ADMIN_PASSWORD),
                role="admin",
                is_active=True,
                must_change_password=False,
                permissions={"can_download": True, "can_share": True, "can_refresh": True},
            )
            db.add(admin)
            print(f"Created first admin: {settings.ADMIN_EMAIL}")

        if not db.query(SystemSetting).filter(SystemSetting.id == 1).first():
            db.add(SystemSetting(id=1))

        db.commit()
    finally:
        db.close()


if __name__ == "__main__":
    seed()
