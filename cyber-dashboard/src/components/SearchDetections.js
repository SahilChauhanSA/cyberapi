import React, {
  useState
} from "react";

import axios from "axios";

function SearchDetections() {

  const [ip, setIp] =
    useState("");

  const [country, setCountry] =
    useState("");

  const [prediction, setPrediction] =
    useState("");

  const [results, setResults] =
    useState([]);

  const [loading, setLoading] =
    useState(false);

  const search = async () => {

    try {

      setLoading(true);

      const token =
        localStorage.getItem(
          "token"
        );

      const response =
        await axios.get(
          "http://127.0.0.1:8000/search-detections",
          {
            headers: {
              Authorization:
                `Bearer ${token}`
            },
            params: {
              ip,
              country,
              prediction
            }
          }
        );

      setResults(
        response.data || []
      );

    } catch (error) {

      console.error(error);

    } finally {

      setLoading(false);

    }

  };

  const getThreatLevel = (
    confidence
  ) => {

    if (confidence > 90)
      return {
        text: "CRITICAL",
        color: "#ef4444"
      };

    if (confidence > 75)
      return {
        text: "HIGH",
        color: "#f97316"
      };

    if (confidence > 50)
      return {
        text: "MEDIUM",
        color: "#eab308"
      };

    return {
      text: "LOW",
      color: "#22c55e"
    };

  };

  return (

    <div
      style={{
        marginTop: "40px",
        background:
          "rgba(15,23,42,0.95)",
        border:
          "1px solid rgba(0,229,255,0.15)",
        borderRadius: "20px",
        overflow: "hidden",
        boxShadow:
          "0 0 30px rgba(0,229,255,0.12)"
      }}
    >

      {/* HEADER */}

      <div
        style={{
          padding: "18px 24px",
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
            🔍 Search Detections
          </h2>

          <small
            style={{
              color: "#94A3B8"
            }}
          >
            Search historical attack records
          </small>

        </div>

        <div
          style={{
            background:
              "rgba(0,229,255,0.1)",
            color: "#00E5FF",
            padding:
              "8px 14px",
            borderRadius:
              "10px",
            fontWeight:
              "bold"
          }}
        >
          📊 {results.length}
        </div>

      </div>

      {/* SEARCH FILTERS */}

      <div
        style={{
          padding: "20px",
          display: "flex",
          gap: "12px",
          flexWrap: "wrap",
          background:
            "#111827"
        }}
      >

        <input
          placeholder="Source IP"
          value={ip}
          onChange={(e) =>
            setIp(
              e.target.value
            )
          }
          style={inputStyle}
        />

        <input
          placeholder="Country"
          value={country}
          onChange={(e) =>
            setCountry(
              e.target.value
            )
          }
          style={inputStyle}
        />

        <select
          value={prediction}
          onChange={(e) =>
            setPrediction(
              e.target.value
            )
          }
          style={inputStyle}
        >
          <option value="">
            All Traffic
          </option>

          <option value="Attack">
            Attack
          </option>

          <option value="Normal">
            Normal
          </option>
        </select>

        <button
          onClick={search}
          disabled={loading}
          style={{
            background:
              "linear-gradient(135deg,#00E5FF,#2563EB)",
            color: "#fff",
            border: "none",
            padding:
              "12px 22px",
            borderRadius:
              "10px",
            cursor: "pointer",
            fontWeight:
              "bold"
          }}
        >
          {loading
            ? "Searching..."
            : "Search"}
        </button>

      </div>

      {/* RESULTS */}

      <div
        style={{
          padding: "20px"
        }}
      >

        {loading ? (

          <div
            style={{
              textAlign:
                "center",
              padding:
                "40px",
              color:
                "#94A3B8"
            }}
          >
            🔄 Searching detections...
          </div>

        ) : results.length === 0 ? (

          <div
            style={{
              textAlign:
                "center",
              padding:
                "40px",
              color:
                "#94A3B8"
            }}
          >
            No detections found.
          </div>

        ) : (

          <div
            style={{
              overflowX:
                "auto"
            }}
          >

            <table
              style={{
                width: "100%",
                borderCollapse:
                  "collapse",
                color: "#fff"
              }}
            >

              <thead>

                <tr
                  style={{
                    background:
                      "rgba(255,255,255,0.05)"
                  }}
                >
                  <th style={thStyle}>
                    ID
                  </th>

                  <th style={thStyle}>
                    Source IP
                  </th>

                  <th style={thStyle}>
                    Destination IP
                  </th>

                  <th style={thStyle}>
                    Country
                  </th>

                  <th style={thStyle}>
                    City
                  </th>

                  <th style={thStyle}>
                    ISP
                  </th>

                  <th style={thStyle}>
                    Prediction
                  </th>

                  <th style={thStyle}>
                    Confidence
                  </th>

                  <th style={thStyle}>
                    Threat
                  </th>

                </tr>

              </thead>

              <tbody>

                {results.map(
                  (row) => {

                    const threat =
                      getThreatLevel(
                        row.confidence
                      );

                    return (

                      <tr
                        key={
                          row.id
                        }
                        style={{
                          borderBottom:
                            "1px solid rgba(255,255,255,0.05)"
                        }}
                      >

                        <td style={tdStyle}>
                          {row.id}
                        </td>

                        <td style={tdStyle}>
                          {row.source_ip}
                        </td>

                        <td style={tdStyle}>
                          {row.destination_ip}
                        </td>

                        <td style={tdStyle}>
                          {row.country}
                        </td>

                        <td style={tdStyle}>
                          {row.city}
                        </td>

                        <td style={tdStyle}>
                          {row.isp}
                        </td>

                        <td style={tdStyle}>
                          {row.prediction}
                        </td>

                        <td style={tdStyle}>
                          {row.confidence}%
                        </td>

                        <td style={tdStyle}>

                          <span
                            style={{
                              background:
                                threat.color,
                              color:
                                "#fff",
                              padding:
                                "6px 12px",
                              borderRadius:
                                "20px",
                              fontSize:
                                "12px",
                              fontWeight:
                                "bold"
                            }}
                          >
                            {threat.text}
                          </span>

                        </td>

                      </tr>

                    );

                  }
                )}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>

  );

}

const inputStyle = {
  background: "#1F2937",
  color: "#fff",
  border:
    "1px solid #374151",
  padding: "12px",
  borderRadius: "10px",
  minWidth: "180px"
};

const thStyle = {
  padding: "14px",
  textAlign: "left"
};

const tdStyle = {
  padding: "14px"
};

export default SearchDetections;