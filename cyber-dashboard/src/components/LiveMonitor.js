import React, { useEffect, useState } from "react";
import axios from "axios";

function LiveMonitor() {

    const [packets, setPackets] = useState([]);

    const [stats, setStats] = useState({
        packets: 0,
        threats: 0,
        status: "Stopped",
        captureTime: "00:00:00"
    });

    const [search, setSearch] = useState("");

    const [loading, setLoading] = useState(false);

    const token = localStorage.getItem("token");

    /* ===========================
    LOAD LIVE DATA
    =========================== */

useEffect(() => {

    loadLiveData();

    const interval = setInterval(() => {
        loadLiveData();
    }, 2000);

    return () => clearInterval(interval);

}, []);

    /* ===========================
    FETCH LIVE NETWORK DATA
    =========================== */

const loadLiveData = async () => {

    setLoading(true);

    try {

        const response = await axios.get(
            "http://127.0.0.1:8000/live-monitor",
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        // Packet list
        setPackets(response.data.packets || []);

        // Dashboard statistics
        setStats(
            response.data.stats || {
                packets: 0,
                threats: 0,
                status: "Stopped",
                captureTime: "00:00:00"
            }
        );

    }

    catch (error) {

        console.log("Live Monitor Error:", error);

        // Demo data if backend isn't running

        const demo = [

            {
                time: "14:22:05",
                source: "192.168.1.10",
                destination: "8.8.8.8",
                protocol: "TCP",
                prediction: "Attack",
                confidence: 97
            },

            {
                time: "14:22:08",
                source: "192.168.1.21",
                destination: "1.1.1.1",
                protocol: "UDP",
                prediction: "Normal",
                confidence: 99
            }

        ];

        setPackets(demo);

        setStats({

            packets: demo.length,

            threats: 1,

            status: "Running",

            captureTime: "00:12:18"

        });

    } finally {

        setLoading(false);

    }

};

    

    const filteredPackets = packets.filter((packet) => {

    const source = packet.source || "";
    const destination = packet.destination || "";

    return (
        source.toLowerCase().includes(search.toLowerCase()) ||
        destination.toLowerCase().includes(search.toLowerCase())
    );

});

/* ===========================
START PACKET CAPTURE
=========================== */

const startCapture = async () => {

    try {

        await axios.post(
            "http://127.0.0.1:8000/start-capture",
            {},
            {
                headers:{
                    Authorization:`Bearer ${token}`
                }
            }
        );

        loadLiveData();

    }

    catch(error){

        alert("Unable to connect to backend.");
        console.error(error);

    }

};


/* ===========================
STOP PACKET CAPTURE
=========================== */

const stopCapture = async () => {

    try{

        await axios.post(
            "http://127.0.0.1:8000/stop-capture",
            {},
            {
                headers:{
                    Authorization:`Bearer ${token}`
                }
            }
        );

        loadLiveData();

    }

    catch(error){

        alert("Unable to connect to backend.");
        console.error(error);

    }

};

const exportPackets = async () => {

    try{

        const response = await axios.get(

            "http://127.0.0.1:8000/export-live",

            {
                headers:{
                    Authorization:`Bearer ${token}`
                },
                responseType:"blob"
            }

        );

        const url = window.URL.createObjectURL(
            new Blob([response.data])
        );

        const link=document.createElement("a");

        link.href=url;

        link.download="live_packets.csv";

        link.click();

        window.URL.revokeObjectURL(url);

    }

    catch(error){

        alert("Unable to connect to backend.");
        console.error(error);

    }

};

if (loading && packets.length === 0) {

    return (

        <div
            className="dashboard"
            style={{
                display:"flex",
                justifyContent:"center",
                alignItems:"center",
                height:"100vh"
            }}
        >

            <h2 style={{color:"#00E5FF"}}>
                Loading Live Monitor...
            </h2>

        </div>

    );

}

    return (

<div className="dashboard">

<div className="dashboard-header">

<div>

<h1 className="dashboard-title">
🛰 Live Network Monitor
</h1>

<p>
Real-time packet capture and threat detection
</p>

</div>

<div
style={{
display:"flex",
alignItems:"center",
gap:"10px"
}}
>

<div className="live-dot"></div>

<b>{stats.status}</b>

</div>

</div>

{/* Stats */}

<div className="stats-grid">

<div className="glass-card">
<div className="stat-number">{stats.packets}</div>
<div className="stat-label">Packets</div>
</div>

<div className="glass-card">
<div className="stat-number threat-counter">🚨 {stats.threats}</div>
<div className="stat-label">Threats</div>
</div>

<div className="glass-card">
<div className="stat-number">{stats.status}</div>
<div className="stat-label">Capture</div>
</div>

<div className="glass-card">
<div className="stat-number">
{stats.captureTime}
</div>
<div className="stat-label">Running Time</div>
</div>

</div>

<br/>

<div className="button-group">

<button
className="cyber-button"
onClick={startCapture}
disabled={loading}
>
▶ Start Capture
</button>

<button className="cyber-button danger-button"
onClick={stopCapture}
>
■ Stop Capture
</button>

<button
className="cyber-button"
onClick={loadLiveData}
>
⟳ Refresh
</button>

<button
className="cyber-button"
onClick={exportPackets}
>
⬇ Export CSV
</button>

</div>

<br/>

<input

className="search-box"

placeholder="Search Source/Destination IP..."

value={search}

onChange={(e)=>setSearch(e.target.value)}

style={{
width:"100%",
padding:"14px",
borderRadius:"12px",
marginBottom:"20px",
background:"#111827",
border:"1px solid #334155",
color:"white"
}}

/>

<div className="glass-card">

<h2
style={{
marginBottom:"20px"
}}
>
Live Packet Stream
</h2>

<div className="table-container live-table">

    <div className="live-stream">

<div className="live-dot"></div>

<span>

Streaming Live Packets...

</span>

</div>

<table className="cyber-table">

<thead>

<tr>

<th>Time</th>
<th>Source</th>
<th>Destination</th>
<th>Protocol</th>
<th>Prediction</th>
<th>Confidence</th>

</tr>

</thead>

<tbody>

{

filteredPackets.map((packet,index)=>(

<tr

key={`${packet.time}-${packet.source}-${packet.destination}`}

className={
(packet.prediction || "") === "Attack"
?
"attack-row"
:
"normal-row"
}

>

<td>{packet.time}</td>

<td>{packet.source}</td>

<td>{packet.destination}</td>

<td>

<span
className={`protocol-badge ${(packet.protocol || "unknown").toLowerCase()}`}
>

{packet.protocol || "Unknown"}

</span>

</td>

<td>

<span
className={
packet.prediction==="Attack"
?
"threat-badge critical"
:
"threat-badge"
}
>

{packet.prediction}

</span>

</td>

<td>

<div className="confidence-bar">

<div
className="confidence-fill"
style={{
width:`${Math.min(packet.confidence || 0,100)}%`,
background:
packet.confidence>90
?
"#ef4444"
:
"#22c55e"
}}
/>

<span>

{packet.confidence ?? 0}%

</span>

</div>

</td>

</tr>

))

}

</tbody>

</table>

</div>

</div>

</div>

    );

}

export default LiveMonitor;