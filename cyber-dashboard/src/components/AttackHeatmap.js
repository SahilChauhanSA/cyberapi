import React, { useEffect, useState } from "react";
import axios from "axios";

import {
    MapContainer,
    TileLayer,
    CircleMarker,
    Popup
} from "react-leaflet";

import "leaflet/dist/leaflet.css";

function AttackHeatmap({ goBack }) {

    const [locations, setLocations] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {

        loadData();

    }, []);

    const loadData = async () => {

        try {

            const token = localStorage.getItem("token");

            const res = await axios.get(
                "http://127.0.0.1:8000/attack-map",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setLocations(res.data);
            console.log(res.data);

        }

        catch (err) {

            console.log(err);

        }

        finally {

            setLoading(false);

        }

    };

    const totalAttacks = locations.length;

    return (

        <div
            style={{
                background: "#020617",
                minHeight: "100vh",
                color: "white",
                padding: "20px"
            }}
        >

            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "20px"
                }}
            >

                <div>

                    <h1
                        style={{
                            color: "#00E5FF"
                        }}
                    >
                        🌍 Global Attack Heatmap
                    </h1>

                    <p>
                        Live visualization of detected cyber attacks
                    </p>

                </div>

                <button
                    onClick={goBack}
                    style={{
                        background: "#00E5FF",
                        color: "#000",
                        border: "none",
                        padding: "12px 20px",
                        borderRadius: "10px",
                        cursor: "pointer",
                        fontWeight: "bold"
                    }}
                >
                    ← Back to Dashboard
                </button>

            </div>

            <div
                style={{
                    display: "flex",
                    gap: "20px",
                    marginBottom: "20px"
                }}
            >

                <div
                    style={{
                        background: "#0f172a",
                        padding: "20px",
                        borderRadius: "12px",
                        flex: 1
                    }}
                >

                    <h3>Total Locations</h3>

                    <h2>{locations.length}</h2>

                </div>

                <div
                    style={{
                        background: "#0f172a",
                        padding: "20px",
                        borderRadius: "12px",
                        flex: 1
                    }}
                >

                    <h3>Total Attacks</h3>

                    <h2>{totalAttacks}</h2>

                </div>

            </div>

            {
                loading ?

                <div
                    style={{
                        textAlign: "center",
                        padding: "100px"
                    }}
                >

                    Loading Attack Map...

                </div>

                :

                <MapContainer

                    center={[20.5937, 78.9629]}

                    zoom={3}

                    style={{

                        height: "650px",

                        width: "100%",

                        borderRadius: "15px"

                    }}

                >

                    <TileLayer

                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"

                    />

                    {

                        locations.map((item, index) => (

                            <CircleMarker

                                key={index}

                                center={[
                                    Number(item.lat),
                                    Number(item.lon)
                                ]}

                                radius={10}

                                pathOptions={{

                                    color: "#ff0000",

                                    fillColor: "#ff3300",

                                    fillOpacity: 0.8

                                }}

                            >

                                <Popup>

                                    <h3>

                                        🌍 {item.country}

                                    </h3>

                                    <hr />

                                    <b>City :</b>

                                    {" "}

                                    {item.city}

                                    <br />

                                    <br />

                                    <b>Attack Detected</b>

                                </Popup>

                            </CircleMarker>

                        ))

                    }

                </MapContainer>

            }

        </div>

    );

}

export default AttackHeatmap;