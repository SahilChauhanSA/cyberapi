import React from "react";

function ThreatIntelModel({

  data,
  onClose

}) {

  if (!data) return null;

  const riskLevel = data.risk_score > 90
    ? {
        text: "CRITICAL",
        color: "#ef4444"
      }
    : data.risk_score > 70
    ? {
        text: "HIGH",
        color: "#f97316"
      }
    : {
        text: "MEDIUM",
        color: "#eab308"
      };

  return (

    <div
      style={{
        position: "fixed",
        inset: 0,
        background:
          "rgba(0,0,0,0.75)",
        backdropFilter:
          "blur(8px)",
        display: "flex",
        justifyContent:
          "center",
        alignItems:
          "center",
        zIndex: 9999
      }}
    >

      <div
        style={{
          width: "700px",
          maxWidth: "95%",
          background:
            "rgba(15,23,42,0.98)",
          border:
            "1px solid rgba(0,229,255,0.2)",
          borderRadius: "24px",
          overflow: "hidden",
          boxShadow:
            "0 0 40px rgba(0,229,255,0.15)"
        }}
      >

        {/* HEADER */}

        <div
          style={{
            padding: "20px 25px",
            background:
              "linear-gradient(90deg,#111827,#1e293b)",
            display: "flex",
            justifyContent:
              "space-between",
            alignItems:
              "center"
          }}
        >

          <div>

            <h2
              style={{
                margin: 0,
                color: "#00E5FF"
              }}
            >
              🛡 Threat Intelligence
            </h2>

            <small
              style={{
                color: "#94A3B8"
              }}
            >
              IP Reputation Analysis
            </small>

          </div>

          <button
            onClick={onClose}
            style={{
              background:
                "#ef4444",
              color: "#fff",
              border: "none",
              borderRadius:
                "10px",
              padding:
                "10px 16px",
              cursor: "pointer",
              fontWeight:
                "bold"
            }}
          >
            ✕ Close
          </button>

        </div>

        {/* BODY */}

        <div
          style={{
            padding: "25px",
            color: "#fff"
          }}
        >

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "1fr 1fr",
              gap: "20px"
            }}
          >

            <InfoCard
              title="🌐 IP Address"
              value={data.ip}
            />

            <InfoCard
              title="🌍 Country"
              value={
                data.country ||
                "Unknown"
              }
            />

            <InfoCard
              title="🏙 City"
              value={
                data.city ||
                "Unknown"
              }
            />

            <InfoCard
              title="🏢 ISP"
              value={
                data.org ||
                "Unknown"
              }
            />

            <InfoCard
              title="📡 ASN"
              value={
                data.asn ||
                "N/A"
              }
            />

            <InfoCard
              title="🕒 Timezone"
              value={
                data.timezone ||
                "N/A"
              }
            />

          </div>

          {/* RISK SECTION */}

          <div
            style={{
              marginTop: "25px",
              padding: "20px",
              background:
                "rgba(255,255,255,0.03)",
              borderRadius: "16px",
              border:
                "1px solid rgba(255,255,255,0.05)"
            }}
          >

            <h3
              style={{
                marginTop: 0,
                color: "#00E5FF"
              }}
            >
              ⚠ Threat Assessment
            </h3>

            <div
              style={{
                display: "flex",
                alignItems:
                  "center",
                gap: "15px"
              }}
            >

              <span
                style={{
                  background:
                    riskLevel.color,
                  color: "#fff",
                  padding:
                    "8px 16px",
                  borderRadius:
                    "20px",
                  fontWeight:
                    "bold"
                }}
              >
                {riskLevel.text}
              </span>

              <span
                style={{
                  color:
                    "#94A3B8"
                }}
              >
                Risk Score:
                {" "}
                {data.risk_score ||
                  0}
              </span>

            </div>

          </div>

        </div>

      </div>

    </div>

  );

}

function InfoCard({
  title,
  value
}) {

  return (

    <div
      style={{
        background:
          "rgba(255,255,255,0.04)",
        padding: "18px",
        borderRadius: "16px",
        border:
          "1px solid rgba(255,255,255,0.05)"
      }}
    >

      <div
        style={{
          color: "#94A3B8",
          fontSize: "14px",
          marginBottom: "8px"
        }}
      >
        {title}
      </div>

      <div
        style={{
          color: "#fff",
          fontWeight:
            "bold",
          wordBreak:
            "break-word"
        }}
      >
        {value}
      </div>

    </div>

  );

}

export default ThreatIntelModel;