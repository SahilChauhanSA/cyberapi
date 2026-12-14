from app.database import SessionLocal
from app.models_db import Detection


def save_detection(
    source_ip,
    destination_ip,
    country,
    city,
    isp,
    packet_size,
    prediction,
    confidence
):

    db = SessionLocal()

    detection = Detection(
        source_ip=source_ip,
        destination_ip=destination_ip,
        country=country,
        city = city,
        isp=isp,
        packet_size=packet_size,
        prediction=prediction,
        confidence=confidence
    )

    db.add(detection)

    db.commit()

    db.close()