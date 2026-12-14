import React, { useEffect, useState } from "react";
import axios from "axios";

import AttackPieChart from "./components/AttackPieChart";
import TopIpChart from "./components/TopIpChart";
import UserManagement from "./components/UserManagement";
import DetectionHistory from "./components/DetectionHistory";
import AlertSocket from "./components/AlertSocket";
import CountryChart from "./components/CountryChart";
import ThreatIntelModel from "./components/ThreatIntelModel";
import HighRiskIPs from "./components/HighRiskIPs";
import SearchDetections from "./components/SearchDetections";
import AlertHistory from "./components/AlertHistory";
import WorldAttackMap from "./components/WorldAttackMap";
import AttackTimeline from "./components/AttackTimeline";
import CyberGPT from "./components/CyberGPT";
import LiveMonitor from "./components/LiveMonitor";
import "./styles/dashboard.css";
import MainLayout from "./layouts/MainLayout";
import CountUp from "react-countup";

function Dashboard({ openHeatmap }) {

  const [stats, setStats] = useState({
    total_packets: 0,
    attack_count: 0,
    normal_count: 0
  });

  const [systemHealth, setSystemHealth] = useState({

    backend: "Offline",

    ai: 0,

    cpu: 0,

    ram: 0,

    latency: 0,

    database: "Unknown"

});


  const [currentTime, setCurrentTime] = useState(new Date());

  const [searchIp, setSearchIp] = useState("");

  const [recent, setRecent] = useState([]);

  const [topIps, setTopIps] = useState({});

  const [alerts, setAlerts] = useState([]);

  const [countries, setCountries] = useState({});

  const [selectedIp, setSelectedIp] = useState(null);

  const [threatData, setThreatData] = useState(null);

  const [page, setPage] = useState("dashboard");

  const token = localStorage.getItem("token");

  const role = localStorage.getItem("role");

  const [showNotifications, setShowNotifications] = useState(false);

  const [unreadAlerts, setUnreadAlerts] = useState(0);

  const api = axios.create({
    baseURL: "http://127.0.0.1:8000",
    headers: {
      Authorization: `Bearer ${token}`
    }
  });

  const exportCSV = async () => {

  try {

    const token = localStorage.getItem(
      "token"
    );

    const response = await axios.get(
      "http://127.0.0.1:8000/export-csv",
      {
        headers: {
          Authorization: `Bearer ${token}`
        },
        responseType: "blob"
      }
    );

    const url = window.URL.createObjectURL(
      new Blob([response.data])
    );

    const link =
      document.createElement("a");

    link.href = url;

    link.setAttribute(
      "download",
      "detections.csv"
    );

    document.body.appendChild(link);

    link.click();

    link.remove();

  } catch (error) {

    console.error(
      "Export failed:",
      error
    );

  }

};

const downloadReport = async () => {

  try {

    const token =
      localStorage.getItem("token");

    const response =
      await axios.get(
        "http://127.0.0.1:8000/generate-report",
        {
          headers: {
            Authorization:
              `Bearer ${token}`
          },
          responseType: "blob"
        }
      );

    const url =
      window.URL.createObjectURL(
        new Blob([response.data])
      );

    const link =
      document.createElement("a");

    link.href = url;

    link.download =
      "CyberSecurityReport.pdf";

    document.body.appendChild(link);

    link.click();

    link.remove();

  } catch (error) {

    console.error(
      "Report download failed:",
      error
    );

  }

};


{/*
  useEffect(() => {

    loadDashboard();

    const interval = setInterval(() => {
      loadDashboard();
    }, 2000);

    return () => clearInterval(interval);

  }, []);*/}

  useEffect(() => {

    const ws = new WebSocket(
        "ws://127.0.0.1:8000/ws/dashboard"
    );

    ws.onmessage = (event) => {

        const data = JSON.parse(event.data);

        setStats(data.stats);

        setRecent(data.recent);

        setTopIps(data.top_ips);

        setCountries(data.countries);

        if (data.system_health) {

            setSystemHealth(data.system_health);

        }

    };

    ws.onerror = (err)=>{

        console.log(err);

    };

    return ()=>{

        ws.close();

    };

},[]);

  useEffect(() => {

    const timer = setInterval(() => {

        setCurrentTime(new Date());

    },1000);

    return () => clearInterval(timer);

},[]);

const loadDashboard = async () => {

  try {

    const token = localStorage.getItem("token");

    const config = {
      headers: {
        Authorization: `Bearer ${token}`
      }
    };

    const statsRes = await axios.get(
      "http://127.0.0.1:8000/stats",
      config
    );

    setStats(statsRes.data);

    const healthRes = await axios.get(
    "http://127.0.0.1:8000/system-health",
    config
);

  setSystemHealth(healthRes.data);

    const recentRes = await axios.get(
      "http://127.0.0.1:8000/recent",
      config
    );

    setRecent(recentRes.data);

    const ipsRes = await axios.get(
      "http://127.0.0.1:8000/top-ips",
      config
    );

    setTopIps(ipsRes.data);

    const countriesRes = await axios.get(
        "http://127.0.0.1:8000/countries",
        config
    );

    setCountries(
        countriesRes.data
    );

    console.log("Countries:", countries)

  } catch (error) {

    console.error("Dashboard Error:", error);

    if (error.response?.status === 401) {

    localStorage.clear();

    alert(
      "Session expired"
    );

    window.location.reload();

}

  }
};

  const lookupIp = async (ip) => {

      try {

          const token = localStorage.getItem(
              "token"
          );

          const response = await axios.get(

              `http://127.0.0.1:8000/ip-info/${ip}`,

              {

                  headers: {

                      Authorization:
                      `Bearer ${token}`

                  }

              }

          );

          setThreatData(
              response.data
          );

          setSelectedIp(ip);

      } catch (error) {

          console.error(error);

      }

  };

  const handleAlert = (alert) => {

    setAlerts(prev =>
        [alert,...prev].slice(0,20)
    );

    setUnreadAlerts(prev => prev + 1);

};

  const clearAlerts = async () => {

  try {

    const token = localStorage.getItem("token");

    await axios.delete(
      "http://127.0.0.1:8000/alerts",
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    );

    setAlerts([]);

  } catch (error) {

    console.error(error);

  }

};

  const logout = () => {

  localStorage.removeItem("token");
  localStorage.removeItem("role");

  window.location.reload();

};

const filteredIps = Object.entries(topIps).filter(([ip]) =>
    ip.toLowerCase().includes(searchIp.toLowerCase())
);

  return (

<MainLayout

page={page}

setPage={setPage}

>


{/*<div
style={{
width: sidebarOpen ? "240px" : "70px",
transition:"0.3s",
background:"#111827",
padding:"20px",
borderRight:"1px solid #374151"
}}
>

  <button
    onClick={() => setSidebarOpen(!sidebarOpen)}
    style={{
        background:"transparent",
        border:"none",
        color:"#00E5FF",
        fontSize:"26px",
        cursor:"pointer",
        marginBottom:"25px"
    }}
>
☰
</button>

{sidebarOpen && (

<h2
style={{
    color:"#00E5FF",
    textAlign:"center",
    marginBottom:"30px"
}}
>
🛡 Cyber Sentinel
</h2>

)}
{sidebarOpen && (

<p
style={{
    color:"#94A3B8",
    fontSize:"13px",
    textAlign:"center",
    marginBottom:"30px"
}}
>
Version 2.0
</p>

)}

<MenuButton
icon="📊"
title="Dashboard"
sidebarOpen={sidebarOpen}
active={page==="dashboard"}
onClick={()=>setPage("dashboard")}
/>

<MenuButton
icon="📡"
title="Live Monitor"
sidebarOpen={sidebarOpen}
active={page==="live"}
onClick={()=>setPage("live")}
/>

<MenuButton
icon="🤖"
title="CyberGPT"
sidebarOpen={sidebarOpen}
active={page==="cybergpt"}
onClick={()=>setPage("cybergpt")}
/>

</div>*/}

<div
style={{
flex:1,
overflowY:"auto"
}}
>
  {
page==="live"

?

<LiveMonitor/>

:

page==="cybergpt"

?

<CyberGPT/>

:

<>
    {threatData && (
      <ThreatIntelModel
        data={threatData}
        onClose={() => {
          setThreatData(null);
          setSelectedIp(null);
        }}
      />
    )}

    <div
      className="dashboard"
    >

      <div className="dashboard-header">

    <div>

        <h1 className="dashboard-title">

            🛡 Cyber Sentinel AI

        </h1>

        <p className="dashboard-subtitle">

            Real-Time Threat Monitoring Center

        </p>

    </div>

    <div className="dashboard-status">

        <div className="status-card">

            <div className="live-dot"></div>

            LIVE

        </div>

        <div className="status-card">

            🕒

            {currentTime.toLocaleTimeString()}

        </div>

        <div className="status-card">

            📅

            {currentTime.toLocaleDateString()}

        </div>

        <div
    className="notification-wrapper"
>

          <button

          className="notification-button"

          onClick={()=>
          setShowNotifications(
          !showNotifications
          )
          }

          >

          🔔

          {unreadAlerts>0 && (

          <span
          className="notification-count"
          >

          {unreadAlerts}

          </span>

          )}

          </button>

        </div>

        <button

            className="cyber-button danger-button"

            onClick={logout}

        >

            Logout

        </button>

        <button
    onClick={openHeatmap}
    className="heatmap-btn"
>
    <span className="btn-icon">🌍</span>

    <div className="btn-text">
        <span className="btn-title">
            Attack Heatmap
        </span>

        <span className="btn-subtitle">
            View Global Threats
        </span>
    </div>
</button>

    </div>

</div>

{showNotifications && (

<div className="notification-panel">

<div className="notification-header">

<h3>

Recent Alerts

</h3>

<button

className="cyber-button"

onClick={()=>{

setUnreadAlerts(0);

setShowNotifications(false);

}}

>

Mark Read

</button>

</div>

{alerts.length===0 ? (

<p>

No Alerts

</p>

)

:

alerts.slice(0,10).map((a,index)=>(

<div

key={index}

className="notification-item"

>

<div>

🚨

{a.source_ip}

</div>

<div>

{a.confidence}%

</div>

</div>

))

}

</div>

)}

      <h3>
        Logged in as: {role}
      </h3>

      {
        role === "admin" &&
        <UserManagement />
      }
<h2
style={{
    color:"#00E5FF",
    marginBottom:"15px"
}}
>
🚨 Live Alerts ({alerts.length})
</h2>

<div className="alert-feed">

{alerts.map((a,i)=>{
  return (

<div
key={i}
className="alert-card"
>

<div
style={{
display:"flex",
alignItems:"center"
}}
>

<div className="alert-icon">
🛑
</div>

<div>

<h4>
Attack Detected
</h4>

<p
style={{
marginTop:"4px",
color:"#CBD5E1"
}}
>

<strong>Source:</strong> {a.source_ip}

<br/>

<strong>Target:</strong> {a.destination_ip}

</p>

</div>

</div>

<div
style={{
display:"flex",
flexDirection:"column",
alignItems:"flex-end",
gap:"8px"
}}
>

<span
className={`severity ${
a.confidence>90
?"critical"
:a.confidence>70
?"high"
:"medium"
}`}
>

{a.confidence>90
?"Critical"
:a.confidence>70
?"High"
:"Medium"}

</span>

<b
style={{
color:"#ffffff"
}}
>
{a.confidence}%
</b>

<small
style={{
color:"#94A3B8"
}}
>
{a.timestamp
? new Date(a.timestamp).toLocaleTimeString()
: "Just now"}
</small>

</div>

</div>

  );

})}

</div>
      <AlertSocket onAlert={handleAlert} />

      <div className="glass-card">

<h2>⚡ Threat Feed</h2>

<div className="threat-feed">

{alerts.slice(0,5).map((alert,index)=>(

<div
key={index}
className="feed-item"
>

<div>

🚨 {alert.source_ip}

</div>

<div>

{alert.confidence}%

</div>

</div>

))}

</div>

</div>

      {/* Stats Cards */}

      <div
        style={{
          display: "flex",
          gap: "20px",
          marginBottom: "30px",
          flexWrap: "wrap"
        }}
      >

        <div className="stats-grid">

<div className="glass-card stat-card">

<div className="stat-icon packet">
📦
</div>

<div>

<div className="stat-number">
{stats.total_packets}
</div>

<div className="stat-label">
Total Packets
</div>

</div>

</div>

<div className="glass-card stat-card">

<div className="stat-icon attack">
🛑
</div>

<div>
<div className="stat-number">

<CountUp

end={stats.attack_count}

duration={1}

/>

</div>

<div className="stat-label">
Attacks Detected
</div>

</div>

</div>

<div className="glass-card stat-card">

<div className="stat-trend safe">

● Active

</div>

<div>

<div className="stat-number">
{stats.normal_count}
</div>

<div className="stat-label">
Safe Traffic
</div>

</div>

</div>

</div>

<div className="system-health-grid">

<div className="glass-card health-card">

<h3>🖥 Backend</h3>

<p className="online">
{systemHealth.backend}
</p>

</div>

<div className="glass-card health-card">

<h3>🧠 AI Engine</h3>

<h2>
{systemHealth.ai}%
</h2>

<div className="progress">

<div
className={`progress-fill ${
systemHealth.cpu>80
? "danger"
: systemHealth.cpu>60
? "warning"
: "success"
}`}
style={{
width:`${systemHealth.cpu}%`
}}
/>

</div>

</div>

<div className="glass-card health-card">

<h3>⚡ CPU Usage</h3>

<h2>
{systemHealth.cpu}%
</h2>

<div className="progress">

<div
className="progress-fill warning"
style={{
width:`${systemHealth.cpu}%`
}}
/>

</div>

</div>

<div className="glass-card health-card">

<h3>💾 RAM Usage</h3>

<h2>
{systemHealth.ram}%
</h2>

<div className="progress">

<div
className="progress-fill success"
style={{
width:`${systemHealth.ram}%`
}}
/>

</div>

</div>

<div className="glass-card health-card">

<h3>🌐 API</h3>

<h2>
{systemHealth.latency} ms
</h2>

</div>

<div className="glass-card health-card">

<h3>🗄 Database</h3>

<p className="online">
{systemHealth.database}
</p>

</div>

</div>

      </div>

      {/* Charts */}

      <div className="dashboard-grid">

    <div className="glass-card">

    <h2
        style={{
            marginBottom:"20px"
        }}
    >
        Attack Distribution
    </h2>

    <AttackPieChart
        attackCount={stats.attack_count}
        normalCount={stats.normal_count}
    />

</div>

    <div className="glass-card">

        <h2>Top Source IPs</h2>

        <TopIpChart data={topIps}/>

    </div>

</div>
      
      {/* Country Analytics */}

<div
  style={{
    marginTop: "30px",
    width: "100%"
  }}
>

  <div className="country-grid">

    <div className="glass-card">
      <h2
        style={{
          color: "#00E5FF",
          marginBottom: "20px"
        }}
      >
        🌎 Attack Sources by Country
      </h2>

      <CountryChart
        data={countries}
      />
    </div>

    <div className="glass-card">
      <HighRiskIPs />
    </div>

  </div>

</div>

{/* FULL WIDTH WORLD MAP */}

<div
  style={{
    width: "100%",
    marginTop: "20px",
    marginBottom: "40px"
  }}
>
  <WorldAttackMap
    data={countries}
  />
</div>

      {/* Recent Detections Table */}

      <div className="glass-card">

  <h2
    style={{
      color: "#00E5FF",
      marginBottom: "20px"
    }}
  >
    📋 Recent Detections
  </h2>

  <div className="table-container">

    <table className="cyber-table">

        <thead>

          <tr>

            <th>Source IP</th>

            <th>Destination IP</th>

            <th>Country</th>
            
            <th>Packet Size</th>

            <th>Prediction</th>

            <th>Confidence</th>

            <th>Threat Level</th>

          </tr>

        </thead>

        <tbody>

          {recent.map((row, index) => {

  const threatLevel =
    row.Confidence > 90
      ? "CRITICAL"
      : row.Confidence > 75
      ? "HIGH"
      : row.Confidence > 50
      ? "MEDIUM"
      : "LOW";

  return (

    <tr
    key={index}
    className={
        row.Prediction === "Attack"
            ? "attack-row"
            : "normal-row"
    }
>

      <td>{row.SourceIP}</td>

      <td>{row.DestinationIP}</td>

      <td>{row.Country}</td>

      <td>{row.PacketSize}</td>

      <td>
      <span
      className={
      row.Prediction==="Attack"
      ? "prediction attack"
      : "prediction normal"
      }
      >
      {row.Prediction}
      </span>
      </td>

      <td>
      <span
      style={{
      color:
      row.Confidence>90
      ?"#ef4444"
      :row.Confidence>70
      ?"#f59e0b"
      :"#22c55e",
      fontWeight:"bold"
      }}
      >
      {row.Confidence}%
      </span>
      </td>

      <td>
        <span className={`threat-badge ${threatLevel.toLowerCase()}`}>
          {threatLevel === "CRITICAL" && "🔴"}
          {threatLevel === "HIGH" && "🟠"}
          {threatLevel === "MEDIUM" && "🟡"}
          {threatLevel === "LOW" && "🟢"}

          {" "}

          {threatLevel}
        </span>
      </td>
    </tr>


  );

})}

        </tbody>

      </table>
      </div>
      </div>

      <DetectionHistory />
      <div className="button-group">

  <button
    className="cyber-button"
    onClick={exportCSV}
  >
    📊 Export CSV
  </button>

  <button
    className="cyber-button"
    onClick={downloadReport}
  >
    📄 Download Report
  </button>

</div>
      <SearchDetections />
      <AlertHistory />
      <ThreatIntelModel />
      <div className="glass-card">
  <AttackTimeline />
</div>


      {/* Top Source IP Table */}

      

<div className="glass-card">
  <h2>🌐 Top Source IP Addresses</h2>
  <input
        className="search-box"
        placeholder="Search IP..."
        value={searchIp}
        onChange={(e)=>setSearchIp(e.target.value)}
    />
    <br />
    <br />

    <div className="ip-summary">

<div>

<h2>{Object.keys(topIps).length}</h2>

<p>Unique IPs</p>

</div>

<div>

<h2>
{Math.max(...Object.values(topIps),0)}
</h2>

<p>Highest Connections</p>

</div>

</div>

<br />
    <br />

  <table className="cyber-table">
    <thead>
      <tr>
        <th>IP Address</th>
        <th>Connections</th>
        <th>Threat Level</th>
      </tr>
    </thead>

    <tbody>
      {filteredIps.map(([ip, count]) => {
        const level =
          count > 100
            ? "CRITICAL"
            : count > 50
            ? "HIGH"
            : "MEDIUM";

        return (
          <tr key={ip}>
            <td>
              <button
                className="ip-button"
                onClick={() => lookupIp(ip)}
              >
                {ip}
              </button>
            </td>

            <td>

            <div className="connection-bar">

            <div
            className="connection-fill"
            style={{
            width:`${Math.min(count,100)}%`
            }}
            />

            <span>{count}</span>

            </div>

            </td>

            <td>
              <span
                className={`threat-badge ${level.toLowerCase()}`}
              >
                {level==="CRITICAL" && "🔴"}
                {level==="HIGH" && "🟠"}
                {level==="MEDIUM" && "🟡"}
                {level==="LOW" && "🟢"} {level}
              </span>
            </td>
          </tr>
        );
      })}
    </tbody>
  </table>
</div>

      {role === "admin" && (
  <div
    style={{
      display: "flex",
      justifyContent: "flex-end",
      marginTop: "25px"
    }}
  >
    <button
      className="cyber-button danger-button"
      onClick={clearAlerts}
    >
      🗑 Clear All Alerts
    </button>
  </div>
)}


      {
      selectedIp && threatData && (
        <div
          style={{
            marginTop: "30px",
            padding: "15px",
            border: "1px solid #ccc",
            borderRadius: "10px"
          }}
        >
          <h2>
            Threat Intelligence
          </h2>

          <p>
            <b>IP:</b> {selectedIp}
          </p>

          <p>
            <b>Country:</b> {threatData.country}
          </p>

          <p>
            <b>City:</b> {threatData.city}
          </p>

          <p>
            <b>ISP:</b> {threatData.org}
          </p>
        </div>
      )
    }

        </div>

</>

}

</div>

</MainLayout>

);

}

export default Dashboard;