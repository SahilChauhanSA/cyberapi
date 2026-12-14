import asyncio

from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from fastapi import WebSocket
from fastapi import BackgroundTasks
from fastapi import HTTPException
from fastapi import Query
from fastapi.responses import FileResponse
from fastapi import WebSocket

from fastapi import APIRouter
import psutil
import time
import threading
import csv


from fastapi.responses import FileResponse
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer
)
from reportlab.lib.styles import getSampleStyleSheet

from app.auth_dependency import get_current_user
from app.database import SessionLocal, engine
from app.auth_models import User
from app.blacklist import blacklist_ip
from app.models_db import Detection, Base, ChatMemory, BlacklistedIP
from app.threat_intel import get_ip_info
from app.cybergpt import ask_cybergpt, clear_memory
from app.chat_memory import get_recent_chats,save_chat
from app.live_detector import (
    start_capture,
    stop_capture,
    live_packets
)


from pydantic import BaseModel, Field
import joblib
import os
from sqlalchemy import func
import pandas as pd
from typing import List
from datetime import datetime, timedelta
from openai import OpenAI

from app.auth import hash_password
from app.auth_crud import (
    create_user,
    get_user
)
from app.roles import admin_required
from app.auth import verify_password
from app.jwt_handler import create_access_token

app = FastAPI()

capture_thread = None
capture_start_time = None

from fastapi.middleware.cors import CORSMiddleware

# ==========================
# FastAPI Application
# ==========================

app = FastAPI()

capture_thread = None
capture_start_time = None

origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(
    bind=engine
)

LOG_FILE = "detections.csv"

alerts = []

active_connections: List[WebSocket] = []

async def send_alert(message: dict):

    for connection in active_connections:

        await connection.send_json(message)

# User Registration Schema

class UserCreate(BaseModel):

    username: str = Field(
        ...,
        min_length=3,
        max_length=50
    )

    password: str = Field(
        ...,
        min_length=6,
        max_length=128
    )

    role: str = Field(
        "viewer",
        description="User role (viewer, analyst, admin)"
    )

class AlertData(BaseModel):
    source_ip: str
    destination_ip: str
    confidence: float

# Load ML Model

MODEL_PATH = os.path.join(
    os.getcwd(),
    "models",
    "models.pkl"
)

model = joblib.load(MODEL_PATH)


# Network Data Schema

class NetworkData(BaseModel):

    duration: int = Field(
        gt=0,
        description="Duration of the connection"
    )

    protocol_type: int

    service: int

    flag: int

    src_bytes: int = Field(
        ge=0,
        description="Bytes sent from source"
    )

    dst_bytes: int = Field(
        ge=0,
        description="Bytes sent from destination"
    )

    count: int = Field(
        ge=0,
        description="Connection count"
    )

    srv_count: int = Field(
        ge=0,
        description="Same service count"
    )


# Home Route

@app.get("/")
def home():

    return {
        "message":
        "Welcome to the Cyber Attack Detection API"
    }

# websocket endpoint for real-time updates
@app.websocket("/ws/alerts")
async def websocket_endpoint(websocket: WebSocket):

    await websocket.accept()

    active_connections.append(websocket)

    try:

        while True:

            await asyncio.sleep(30)

            await websocket.send_json({
                "type": "heartbeat"
            })

    except Exception as e:

        print("Alert socket closed:", e)

    finally:

        if websocket in active_connections:

            active_connections.remove(websocket)

# alert
@app.post("/alerts")
async def send_attack_alert(data: dict):

    message = {
        "type": "ATTACK",
        "source_ip": data["source_ip"],
        "destination_ip": data["destination_ip"],
        "confidence": data["confidence"]
    }

    await send_alert(message)

    return {
        "message": "Alert sent"
    }


@app.get("/alerts")
def get_alerts(
    user=Depends(get_current_user)
):

    return alerts[-50:]

@app.post("/alert")
def create_alert(alert: AlertData):

    alerts.append({
        "source_ip": alert.source_ip,
        "destination_ip": alert.destination_ip,
        "confidence": alert.confidence,
        "time": datetime.now().strftime(
            "%Y-%m-%d %H:%M:%S"
        )
    })

    return {
        "message": "Alert received"
    }

@app.get("/export-csv")
def export_csv(
    user=Depends(get_current_user)
):

    return FileResponse(
        "detections.csv",
        media_type="text/csv",
        filename="detections.csv"
    )

@app.get("/system-health")
def system_health():

    return {

        "backend": "Online",

        "ai": 98,

        "cpu": psutil.cpu_percent(interval=0.2),

        "ram": psutil.virtual_memory().percent,

        "latency": round(time.perf_counter()*1000) % 100,

        "database": "Healthy"

    }

@app.get("/attack-map")
def attack_map():

    db = SessionLocal()

    rows = db.query(Detection).filter(
        Detection.prediction=="Attack"
    ).all()

    db.close()

    return [

        {
            "lat":r.latitude,
            "lon":r.longitude,
            "country":r.country,
            "city":r.city
        }

        for r in rows

    ]


@app.post("/create-test-attack")
def create_test_attack():

    db = SessionLocal()

    attack = Detection(
        source_ip="8.8.8.8",
        destination_ip="192.168.1.5",
        packet_size=1400,
        prediction="Attack",
        confidence=99.2,
        country="India",
        city="New Delhi",
        isp="Google",
        latitude=20.5937,
        longitude=-78.9629,
        created_at=datetime.utcnow()
    )

    db.add(attack)
    db.commit()
    db.close()

    return {
        "message": "Test attack inserted."
    }


@app.get("/generate-report")
def generate_report(
    user=Depends(get_current_user)
):

    db = SessionLocal()

    detections = (

        db.query(Detection)

        .order_by(
            Detection.id.desc()
        )

        .limit(50)

        .all()

    )

    db.close()

    pdf_file = "incident_report.pdf"

    doc = SimpleDocTemplate(
        pdf_file
    )

    styles = getSampleStyleSheet()

    content = []

    content.append(
        Paragraph(
            "Cyber Security Incident Report",
            styles["Title"]
        )
    )

    content.append(
        Spacer(1, 20)
    )

    for d in detections:

        content.append(

            Paragraph(

                f"""
                Source IP: {d.source_ip}<br/>
                Destination IP: {d.destination_ip}<br/>
                Prediction: {d.prediction}<br/>
                Confidence: {d.confidence}<br/>
                """,

                styles["Normal"]

            )

        )

        content.append(
            Spacer(1, 10)
        )

    doc.build(content)

    return FileResponse(
        pdf_file,
        filename="incident_report.pdf"
    )

# websocket endpoint
import traceback

@app.websocket("/ws/dashboard")
async def dashboard_socket(websocket: WebSocket):

    await websocket.accept()

    print("Dashboard websocket connected")

    try:

        while True:

            db = SessionLocal()

            try:

                total_packets = db.query(Detection).count()

                attack_count = (
                    db.query(Detection)
                    .filter(Detection.prediction == "Attack")
                    .count()
                )

                normal_count = (
                    db.query(Detection)
                    .filter(Detection.prediction == "Normal")
                    .count()
                )

                recent = (
                    db.query(Detection)
                    .order_by(Detection.id.desc())
                    .limit(10)
                    .all()
                )

                recent_data = [
                    {
                        "SourceIP": d.source_ip,
                        "DestinationIP": d.destination_ip,
                        "Country": d.country,
                        "PacketSize": d.packet_size,
                        "Prediction": d.prediction,
                        "Confidence": d.confidence
                    }
                    for d in recent
                ]

                top_ips = (
                    db.query(
                        Detection.source_ip,
                        func.count()
                    )
                    .group_by(Detection.source_ip)
                    .all()
                )

                top_ip_data = {
                    ip: count
                    for ip, count in top_ips
                }

                countries = (
                    db.query(
                        Detection.country,
                        func.count()
                    )
                    .group_by(Detection.country)
                    .all()
                )

                country_data = {
                    country: count
                    for country, count in countries
                }

            finally:
                db.close()

            await websocket.send_json({
                "stats": {
                    "total_packets": total_packets,
                    "attack_count": attack_count,
                    "normal_count": normal_count
                },
                "recent": recent_data,
                "top_ips": top_ip_data,
                "countries": country_data,
                "system_health": {
                    "backend": "Online",
                    "ai": 98,
                    "cpu": psutil.cpu_percent(interval=0),
                    "ram": psutil.virtual_memory().percent,
                    "latency": round(time.perf_counter() * 1000) % 100,
                    "database": "Healthy"
                }
            })

            await asyncio.sleep(1)

    except Exception:
        traceback.print_exc()

    finally:
        print("Dashboard websocket disconnected")


@app.post("/start-capture")
def start_live_capture(user=Depends(get_current_user)):

    global capture_thread
    global capture_start_time

    if capture_thread and capture_thread.is_alive():

        return {
            "message": "Capture already running"
        }

    capture_thread = threading.Thread(
        target=start_capture,
        daemon=True
    )

    capture_thread.start()

    capture_start_time = datetime.now()

    return {
        "message": "Capture Started"
    }

@app.post("/stop-capture")
def stop_live_capture(user=Depends(get_current_user)):

    stop_capture()

    return {
        "message": "Capture Stopped"
    }

@app.get("/live-monitor")
def live_monitor(user=Depends(get_current_user)):

    running = (
        capture_thread is not None
        and capture_thread.is_alive()
    )

    elapsed = "00:00:00"

    if running and capture_start_time:

        seconds = int(
            (datetime.now() - capture_start_time)
            .total_seconds()
        )

        elapsed = str(
            timedelta(seconds=seconds)
        )

    threats = len([
        p
        for p in live_packets
        if p["prediction"] == "Attack"
    ])

    return {

        "packets": live_packets[-100:],

        "stats": {

            "packets": len(live_packets),

            "threats": threats,

            "status":
                "Running"
                if running
                else "Stopped",

            "captureTime": elapsed

        }

    }

@app.get("/export-live")
def export_live(user=Depends(get_current_user)):

    filename = "live_packets.csv"

    with open(
        filename,
        "w",
        newline=""
    ) as file:

        writer = csv.DictWriter(

            file,

            fieldnames=[

                "time",

                "source",

                "destination",

                "protocol",

                "prediction",

                "confidence"

            ]

        )

        writer.writeheader()

        writer.writerows(live_packets)

    return FileResponse(

        filename,

        media_type="text/csv",

        filename="live_packets.csv"

    )

'''client = OpenAI(
    api_key=os.getenv(
        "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"
    )
)

@app.post("/ai-chat")
def ai_chat(data: dict):

    response = client.chat.completions.create(
        model="gpt-5",
        messages=[
            {
                "role": "system",
                "content":
                """
                You are a Cyber Security Analyst.
                Explain attacks,
                vulnerabilities,
                malware,
                network threats,
                prevention,
                SOC workflows,
                MITRE ATT&CK,
                incident response.
                """
            },
            {
                "role": "user",
                "content": data["message"]
            }
        ]
    )

    return {
        "answer":
        response.choices[0]
        .message.content
    }'''

class CyberGPTRequest(BaseModel):

    message: str


@app.post("/cybergpt")
def cybergpt(
    data: CyberGPTRequest,
    user=Depends(get_current_user)
):

    answer = ask_cybergpt(
        data.message,
        user["sub"]
    )

    return {
        "answer": answer
    }

@app.get("/chat-history")
def chat_history(
    user=Depends(get_current_user)
):

    history = get_recent_chats(
        user["sub"],
        50
    )

    return {
        "history": history
    }

@app.post("/clear-chat")
def clear_chat(
    user=Depends(get_current_user)
):

    if user["role"] != "admin":

        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )

    clear_memory()

    return {
        "message": "Chat memory cleared"
    }

# Register Route

@app.post("/register")
def register(user: UserCreate):

    existing_user = get_user(
        user.username
    )

    if existing_user:

        return {
            "error":
            "Username already exists"
        }

    hashed_password = hash_password(
        user.password
    )

    create_user(
        user.username,
        hashed_password,
        user.role
    )

    # Later we will save user to database

    return {
        "message": "User registered successfully",
        "username": user.username
    }

# Login Route
@app.post("/login")
def login(form_data: OAuth2PasswordRequestForm = Depends()):

    db_user = get_user(form_data.username)

    if not db_user:

        return {
            "error": "Invalid username or password"
        }
    
    if not verify_password(form_data.password, db_user.password):

        return {
            "error": "Invalid username or password"
        }
    token = create_access_token({"sub": db_user.username,
                                "role": db_user.role})

    return { "access_token": token ,
            "token_type": "bearer",
            "role": db_user.role
            }

@app.get("/attack-timeline")
def attack_timeline(user=Depends(get_current_user)):

    db = SessionLocal()

    try:

        detections = (
            db.query(Detection)
            .filter(Detection.prediction == "Attack")
            .all()
        )

        timeline = {}

        for detection in detections:

            if detection.created_at is None:
                continue

            hour = detection.created_at.strftime("%H:00")

            timeline[hour] = timeline.get(hour, 0) + 1

        return timeline

    finally:

        db.close()

@app.get("/ip-info/{ip}")
def ip_info(
    ip: str,
    user=Depends(get_current_user)
):

    return get_ip_info(ip)

@app.get("/countries")
def countries(
    user=Depends(get_current_user)
):

    db = SessionLocal()

    result = (

        db.query(
            Detection.country,
            func.count()
        )

        .group_by(
            Detection.country
        )

        .all()

    )

    db.close()

    return {

        country: count

        for country, count in result

    }

@app.get("/attack-countries")
def attack_countries(
    user=Depends(get_current_user)
):

    db = SessionLocal()

    result = (
        db.query(
            Detection.country,
            func.count()
        )
        .filter(
            Detection.prediction == "Attack"
        )
        .group_by(
            Detection.country
        )
        .all()
    )

    db.close()

    return {
        country: count
        for country, count in result
    }

@app.get("/search-detections")
def search_detections(
    ip: str = "",
    country: str = "",
    prediction: str = "",
    user=Depends(get_current_user)
):

    db = SessionLocal()

    query = db.query(Detection)

    if ip:
        query = query.filter(
            Detection.source_ip.contains(ip)
        )

    if country:
        query = query.filter(
            Detection.country.contains(country)
        )

    if prediction:
        query = query.filter(
            Detection.prediction == prediction
        )
    '''
    detections = query.order_by(
        Detection.id.desc()
    ).limit(100).all()'''

    results = (

        query.order_by(
            Detection.id.desc()
        )

        .limit(100)

        .all()

    )

    db.close()

    return [
        {
            "id": d.id,
            "source_ip": d.source_ip,
            "destination_ip": d.destination_ip,
            "country": d.country,
            "city": d.city,
            "isp": d.isp,
            "prediction": d.prediction,
            "confidence": d.confidence
        }
        for d in results
    ]

@app.get("/blacklisted-ips")
def get_blacklisted_ips():

    db = SessionLocal()

    try:

        ips = (
            db.query(
                BlacklistedIP
            )
            .order_by(
                BlacklistedIP.id.desc()
            )
            .all()
        )

        return ips

    finally:

        db.close()

@app.get("/analytics")
def analytics(
    user=Depends(get_current_user)
):

    db = SessionLocal()

    total = db.query(
        Detection
    ).count()

    attacks = db.query(
        Detection
    ).filter(
        Detection.prediction == "Attack"
    ).count()

    normal = db.query(
        Detection
    ).filter(
        Detection.prediction == "Normal"
    ).count()

    attack_rate = 0

    if total > 0:

        attack_rate = round(
            (attacks / total) * 100,
            2
        )

    db.close()

    return {

        "total": total,

        "attacks": attacks,

        "normal": normal,

        "attack_rate": attack_rate

    }

@app.get("/high-risk-ips")
def high_risk_ips(
    user=Depends(get_current_user)
):

    db = SessionLocal()

    result = (

        db.query(
            Detection.source_ip,
            func.count()
        )

        .filter(
            Detection.prediction == "Attack"
        )

        .group_by(
            Detection.source_ip
        )

        .order_by(
            func.count().desc()
        )

        .limit(20)

        .all()

    )

    db.close()

    return {

        ip: count

        for ip, count in result

    }

# Predict Route

@app.post("/predict")
def predict(data: NetworkData):

    training_columns = [

        "duration",
        "protocol_type",
        "service",
        "flag",
        "src_bytes",
        "dst_bytes",
        "land",
        "wrong_fragment",
        "urgent",
        "hot",
        "num_failed_logins",
        "logged_in",
        "num_compromised",
        "root_shell",
        "su_attempted",
        "num_root",
        "num_file_creations",
        "num_shells",
        "num_access_files",
        "num_outbound_cmds",
        "is_host_login",
        "is_guest_login",
        "count",
        "srv_count",
        "serror_rate",
        "srv_serror_rate",
        "rerror_rate",
        "srv_rerror_rate",
        "same_srv_rate",
        "diff_srv_rate",
        "srv_diff_host_rate",
        "dst_host_count",
        "dst_host_srv_count",
        "dst_host_same_srv_rate",
        "dst_host_diff_srv_rate",
        "dst_host_same_src_port_rate",
        "dst_host_srv_diff_host_rate",
        "dst_host_serror_rate",
        "dst_host_srv_serror_rate",
        "dst_host_rerror_rate",
        "dst_host_srv_rerror_rate"

    ]

    # Create dataframe with correct column names

    input_data = pd.DataFrame([{

        "duration": data.duration,
        "protocol_type": data.protocol_type,
        "service": data.service,
        "flag": data.flag,
        "src_bytes": data.src_bytes,
        "dst_bytes": data.dst_bytes,
        "count": data.count,
        "srv_count": data.srv_count

    }])

    # Fill missing columns

    for column in training_columns:

        if column not in input_data.columns:

            input_data[column] = 0

    input_data = input_data[
        training_columns
    ]

    print("\nReceived Data:")
    print(data)

    prediction = model.predict(
        input_data
    )[0]

    probability = model.predict_proba(
        input_data
    )[0]

    confidence = max(
        probability
    ) * 100

    return {

        "prediction": prediction,

        "confidence":
        f"{confidence:.2f}%"

    }

@app.get("/stats")
def stats(
    user=Depends(get_current_user)
):

    db = SessionLocal()

    total_packets = db.query(
        Detection
    ).count()

    attack_count = db.query(
        Detection
    ).filter(
        Detection.prediction == "Attack"
    ).count()

    normal_count = db.query(
        Detection
    ).filter(
        Detection.prediction == "Normal"
    ).count()

    db.close()

    return {

        "total_packets": total_packets,

        "attack_count": attack_count,

        "normal_count": normal_count

    }

@app.get("/recent")
def recent(
    user=Depends(get_current_user)
):

    db = SessionLocal()

    detections = (

        db.query(Detection)

        .order_by(
            Detection.id.desc()
        )

        .limit(10)

        .all()

    )

    db.close()

    return [

        {

            
            "SourceIP": d.source_ip,
            "DestinationIP": d.destination_ip,
            "Country": d.country,
            "City": d.city,
            "ISP": d.isp,
            "PacketSize": d.packet_size,
            "Prediction": d.prediction,
            "Confidence": d.confidence
        }

        for d in detections

    ]

@app.get("/top-ips")
def top_ips(
    user=Depends(get_current_user)
):

    db = SessionLocal()

    result = (

        db.query(
            Detection.source_ip,
            func.count()
        )

        .group_by(
            Detection.source_ip
        )

        .all()

    )

    db.close()

    return {

        ip: count

        for ip, count in result

    }

@app.get("/attacks")
def attacks(
    user=Depends(get_current_user)
):

    if not os.path.exists(LOG_FILE):

        return []

    df = pd.read_csv(LOG_FILE)

    if "Prediction" not in df.columns:

        return []

    attacks_df = df[
        df["Prediction"] == "Attack"
    ]

    return attacks_df.tail(
        20
    ).to_dict(
        orient="records"
    )

@app.get("/me")
def me(
    user=Depends(get_current_user)
):
    return {
        "username": user["sub"],
        "role": user["role"]
    }

# Admin Only - List Users

@app.get("/users")
def list_users(
    user=Depends(admin_required)
):

    db = SessionLocal()

    users = db.query(User).all()

    result = [
        {
            "id": u.id,
            "username": u.username,
            "role": u.role
        }
        for u in users
    ]

    db.close()

    return result

@app.delete("/users/{user_id}")
def delete_user(
    user_id: int,
    admin=Depends(admin_required)
):

    db = SessionLocal()

    target = db.query(User).filter(
        User.id == user_id
    ).first()

    if not target:

        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    db.delete(target)

    db.commit()

    return {
        "message":
        "User deleted successfully"
    }

import traceback

@app.websocket("/ws/alerts")
async def websocket_endpoint(websocket: WebSocket):

    await websocket.accept()

    active_connections.append(websocket)

    print("Alert websocket connected")

    try:

        while True:

            await asyncio.sleep(30)

            await websocket.send_json({
                "type": "heartbeat"
            })

    except Exception:

        traceback.print_exc()

    finally:

        if websocket in active_connections:
            active_connections.remove(websocket)

        print("Alert websocket disconnected")

@app.get("/detections")
def get_detections(
    user=Depends(get_current_user)
):

    db = SessionLocal()

    detections = (

        db.query(Detection)

        .order_by(
            Detection.id.desc()
        )

        .limit(100)

        .all()

    )

    db.close()

    return [

        {
            "id": d.id,
            "source_ip": d.source_ip,
            "destination_ip": d.destination_ip,
            "packet_size": d.packet_size,
            "prediction": d.prediction,
            "confidence": d.confidence
        }

        for d in detections

    ]