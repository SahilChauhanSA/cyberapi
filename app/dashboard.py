from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import os

from app.auth_dependency import get_current_user

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

LOG_FILE = "detections.csv"

@app.get("/")
def home():

    return {"message": "Cyber Security Dashboard API"}

@app.get("/stats")
def stats( user=Depends(get_current_user) ):

    if not os.path.exists(LOG_FILE):

        return {
            "total_packets": 0,
            "attack_count": 0,
            "normal_count": 0
        }

    df = pd.read_csv(LOG_FILE)

    if "Prediction" not in df.columns:

        return {
            "total_packets": len(df),
            "attack_count": 0,
            "normal_count": 0
        }

    predictions = (
        df["Prediction"]
        .astype(str)
        .str.strip()
    )

    attack_count = predictions.str.contains(
        "Attack",
        case=False,
        na=False
    ).sum()

    normal_count = predictions.str.contains(
        "Normal",
        case=False,
        na=False
    ).sum()

    return {
        "total_packets": len(df),
        "attack_count": int(attack_count),
        "normal_count": int(normal_count)
    }

@app.get("/recent")
def recent( user=Depends(get_current_user) ):

    if not os.path.exists(LOG_FILE):

        return []
    
    df = pd.read_csv(LOG_FILE)

    return df.tail(10).to_dict(orient="records")

@app.get("/top-ips")
def top_ips( user=Depends(get_current_user) ):

    if not os.path.exists(LOG_FILE):
        return []

    df = pd.read_csv(LOG_FILE)

    if "SourceIP" not in df.columns:
        return ["error: 'SourceIP' column not found in log file"]

    return (

        df["SourceIP"]

        .value_counts()

        .head(10)

        .to_dict()

    )

@app.get("/attacks")
def attacks():

    if not os.path.exists(LOG_FILE):

        return []

    df = pd.read_csv(LOG_FILE)

    if "Prediction" not in df.columns:

        return []

    attacks_df = df[
        df["Prediction"] == "Attack"
    ]

    return attacks_df.tail(20).to_dict(
        orient="records"
    )