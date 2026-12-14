import joblib
import os
import pandas as pd
import csv
import asyncio
import requests
import ipaddress
from collections import defaultdict

from app.crud import save_detection
from app.threat_intel import get_ip_info

from scapy.all import sniff
from scapy.layers.inet import IP, TCP, UDP



# Load Model

MODEL_PATH = os.path.join(
    os.getcwd(),
    "models",
    "models.pkl"
)

model = joblib.load(MODEL_PATH)

print("Features expected:", model.n_features_in_)


# Track network behaviour

ip_counter = defaultdict(int)

packet_sizes = defaultdict(list)

# ===========================
# Live Monitor Variables
# ===========================

capture_running = False

live_packets = []


# CSV Log Setup

LOG_FILE = "detections.csv"

if not os.path.exists(LOG_FILE):

    with open(
        LOG_FILE,
        "w",
        newline=""
    ) as f:

        writer = csv.writer(f)

        writer.writerow([
            "SourceIP",
            "DestinationIP",
            "Country",
            "City",
            "ISP",
            "PacketSize",
            "Connections",
            "Prediction",
            "Confidence"
        ])



# NSL-KDD Columns

columns = [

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

def is_public_ip(ip):

    try:

        return ipaddress.ip_address(
            ip
        ).is_global

    except:

        return False

# Packet Processing

def packet_callback(packet):

    if IP not in packet:
        return

    src_ip = packet[IP].src
    dst_ip = packet[IP].dst
    country = "Unknown"
    city = "Unknown"
    isp = "Unknown"

    if is_public_ip(src_ip):

        try:

            ip_info = get_ip_info(src_ip)

            country = ip_info.get(
                "country",
                "Unknown"
            )

            city = ip_info.get(
                "city",
                "Unknown"
            )

            isp = ip_info.get(
                "org",
                "Unknown"
            )

        except Exception as e:

            print(
                "GeoIP Error:",
                e
            )

    packet_size = len(packet)

    # Connection Counter

    ip_counter[src_ip] += 1

    connection_count = ip_counter[src_ip]

    # Average Packet Size

    packet_sizes[src_ip].append(
        packet_size
    )

    avg_packet_size = (

        sum(packet_sizes[src_ip])

        /

        len(packet_sizes[src_ip])

    )

    # Protocol Detection

    protocol_type = 0

    if TCP in packet:

        protocol_type = 1

        protocol_name = "TCP"

    elif UDP in packet:

        protocol_type = 2

        protocol_name = "UDP"

    else:

        protocol_name = "OTHER"

    # Build 41 Features

    features = [0] * 41

    features[0] = 1
    features[1] = protocol_type
    features[2] = 1
    features[3] = 1

    features[4] = packet_size
    features[5] = int(avg_packet_size)

    features[22] = connection_count
    features[23] = connection_count

    sample = pd.DataFrame(
        [features],
        columns=columns
    )

    # Prediction

    prediction = model.predict(
        sample
    )[0]

    confidence = max(

        model.predict_proba(
            sample
        )[0]

    ) * 100

    # Save packet for Live Monitor

    live_packets.append({

        "time": pd.Timestamp.now().strftime("%H:%M:%S"),

        "source": src_ip,

        "destination": dst_ip,

        "protocol": protocol_name,

        "prediction": prediction,

        "confidence": round(confidence, 2)

    })

    # Keep only latest 500 packets

    if len(live_packets) > 500:
        live_packets.pop(0)
    

    # Console Output

    print("\n" + "=" * 60)

    print("Source:", src_ip)

    print("Destination:", dst_ip)

    print("Country:", country)

    print("City:", city)

    print("ISP:", isp)

    print("Protocol:", protocol_name)

    print("Packet Size:", packet_size)

    print(
        "Connections:",
        connection_count
    )

    print(
        "Average Packet Size:",
        round(avg_packet_size, 2)
    )

    print(
        "Prediction:",
        prediction
    )

    print(
        f"Confidence: {confidence:.2f}%"
    )

    # Save To Database

    try:

        print("Saving to database...")

        save_detection(
            src_ip,
            dst_ip,
            country,
            city,
            isp,
            packet_size,
            prediction,
            float(confidence)
        )

        print("Saved successfully!")

    except Exception as e:

        print("Database Error:", e)

    # Alert

    if prediction == "Attack":

        print(
            "\n🚨 ALERT: Possible Attack Detected!"
        )

        try:

            requests.post(

                "http://127.0.0.1:8000/alert",

                json={

                    "source_ip": src_ip,

                    "destination_ip": dst_ip,

                    "country": country,

                    "city": city,

                    "isp": isp,

                    "confidence": float(confidence)

                },

                timeout=3

            )

        except Exception as e:

            print(
                "Alert API Error:",
                e
            )

    # Save To CSV

    with open(
        LOG_FILE,
        "a",
        newline=""
    ) as f:

        writer = csv.writer(f)

        writer.writerow([

            src_ip,

            dst_ip,

            country,

            city,

            isp,

            packet_size,

            connection_count,

            prediction,

            round(confidence, 2)

        ])


# ===========================
# Start Packet Capture
# ===========================

def start_capture():

    global capture_running

    capture_running = True

    print("Live Detector Started")

    sniff(

        prn=packet_callback,

        store=False,

        stop_filter=lambda x: not capture_running

    )


# ===========================
# Stop Packet Capture
# ===========================

def stop_capture():

    global capture_running

    capture_running = False

    print("Live Detector Stopped")