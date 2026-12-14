from app.database import SessionLocal
from app.models_db import Detection


def get_context():

    db = SessionLocal()

    try:

        total_packets = db.query(
            Detection
        ).count()

        total_attacks = db.query(
            Detection
        ).filter(
            Detection.prediction == "Attack"
        ).count()

        recent = (
            db.query(Detection)
            .order_by(
                Detection.id.desc()
            )
            .limit(10)
            .all()
        )

        context = f"""
Cyber Security Dashboard Data

Total Packets: {total_packets}

Total Attacks: {total_attacks}

Recent Detections:
"""

        for row in recent:

            context += f"""
Source IP: {row.source_ip}
Destination IP: {row.destination_ip}
Country: {getattr(row, 'country', 'Unknown')}
Prediction: {row.prediction}
Confidence: {row.confidence}
"""

        return context

    finally:

        db.close()