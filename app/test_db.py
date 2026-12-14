from app.database import SessionLocal
from app.models_db import Detection
from app.threat_intel import get_ip_info

db = SessionLocal()

rows = db.query(Detection).all()

print("Total records:", len(rows))

for row in rows[:5]:
    print(
        row.source_ip,
        row.destination_ip,
        row.prediction
    )

db.close()

print(get_ip_info("8.8.8.8"))