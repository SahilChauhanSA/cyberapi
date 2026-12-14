from sqlalchemy import Column, Integer, String, Float, DateTime
from app.models_db import Base
from datetime import datetime

class Detection(Base):

    __tablename__ = "detections"

    id = Column(Integer, primary_key=True, index=True)
    source_ip = Column(String)
    destination_ip = Column(String)
    packet_size = Column(Integer)
    prediction = Column(String)
    confidence = Column(Float)
    country = Column(String)
    city = Column(String)
    isp = Column(String)
    latitude = Column(Float)
    longitude = Column(Float)
    created_at = Column(DateTime,default=datetime.utcnow)