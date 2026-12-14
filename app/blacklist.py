from app.database import SessionLocal
from app.models_db import BlacklistedIP


def blacklist_ip(
    ip,
    reason,
    confidence
):

    db = SessionLocal()

    try:

        existing = (
            db.query(
                BlacklistedIP
            )
            .filter(
                BlacklistedIP.ip_address == ip
            )
            .first()
        )

        if existing:
            return

        row = BlacklistedIP(
            ip_address=ip,
            reason=reason,
            confidence=confidence
        )

        db.add(row)

        db.commit()

    finally:

        db.close()