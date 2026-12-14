from sqlalchemy import Column, Integer, String, Float, Text, DateTime
from sqlalchemy.orm import declarative_base

from datetime import datetime

Base = declarative_base()

class Detection(Base):
    __tablename__ = "detections"

    id = Column(Integer, primary_key=True, index=True)

    source_ip = Column(String, nullable=False)

    destination_ip = Column(String, nullable=False)

    packet_size = Column(Integer, default=0)

    prediction = Column(String, nullable=False)

    confidence = Column(Float, default=0)

    country = Column(String)

    city = Column(String)

    isp = Column(String)

    

    latitude = Column(Float)
    longitude = Column(Float)
    
    created_at = Column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )

class ChatMemory(Base):

    __tablename__ = "chat_memory"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    username = Column(
        String,
        index=True
    )

    question = Column(
        Text
    )

    answer = Column(
        Text
    )

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )

class BlacklistedIP(Base):

    __tablename__ = "blacklisted_ips"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    ip_address = Column(String)

    reason = Column(String)

    confidence = Column(Float)

    created_at = Column(
        DateTime,
        default=datetime.utcnow
    )