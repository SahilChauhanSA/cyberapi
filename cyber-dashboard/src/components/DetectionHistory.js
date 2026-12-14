import { useEffect, useState } from "react";
import axios from "axios";

function DetectionHistory() {

  const [detections, setDetections] =
    useState([]);

  const [filteredData, setFilteredData] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [search, setSearch] =
    useState("");

  useEffect(() => {

    loadDetections();

  }, []);

  useEffect(() => {

    const filtered =
      detections.filter((d) =>
        d.source_ip
          ?.toLowerCase()
          .includes(search.toLowerCase()) ||
        d.destination_ip
          ?.toLowerCase()
          .includes(search.toLowerCase()) ||
        d.prediction
          ?.toLowerCase()
          .includes(search.toLowerCase())
      );

    setFilteredData(filtered);

  }, [search, detections]);

  const loadDetections = async () => {

    try {

      const token =
        localStorage.getItem("token");

      const response =
        await axios.get(
          "http://localhost:8000/detections",
          {
            headers: {
              Authorization:
                `Bearer ${token}`
            }
          }
        );

      setDetections(response.data);
      setFilteredData(response.data);

    } catch (err) {

      console.error(err);

    }

    setLoading(false);

  };

  const getThreatLevel = (confidence) => {

    if (confidence >= 90)
      return {
        text: "CRITICAL",
        color: "#ef4444"
      };

    if (confidence >= 75)
      return {
        text: "HIGH",
        color: "#f97316"
      };

    if (confidence >= 50)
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
      className="glass-card"
      style={{
        marginTop: "40px",
        padding: "25px"
      }}
    >

      <div
        style={{
          display: "flex",
          justifyContent:
            "space-between",
          alignItems: "center",
          marginBottom: "20px",
          flexWrap: "wrap",
          gap: "15px"
        }}
      >

        <h2
          style={{
            margin: 0,
            color: "#00E5FF"
          }}
        >
          📜 Detection History
        </h2>

        <div
          style={{
            background:
              "rgba(0,229,255,0.1)",
            color: "#00E5FF",
            padding: "8px 15px",
            borderRadius: "10px"
          }}
        >
          Total Records:
          {" "}
          {filteredData.length}
        </div>

      </div>

      <input
        type="text"
        placeholder="🔍 Search by IP or Prediction..."
        value={search}
        onChange={(e) =>
          setSearch(e.target.value)
        }
        style={{
          width: "100%",
          padding: "12px",
          marginBottom: "20px",
          borderRadius: "10px",
          border:
            "1px solid rgba(255,255,255,0.1)",
          background: "#111827",
          color: "white"
        }}
      />

      {loading ? (

        <div
          style={{
            textAlign: "center",
            padding: "30px",
            color: "#94a3b8"
          }}
        >
          Loading detections...
        </div>

      ) : (

        <div
          style={{
            overflowX: "auto"
          }}
        >

          <table
            className="cyber-table"
            style={{
              width: "100%"
            }}
          >

            <thead>

              <tr>

                <th>ID</th>

                <th>Source IP</th>

                <th>Destination IP</th>

                <th>Packet Size</th>

                <th>Prediction</th>

                <th>Confidence</th>

                <th>Threat Level</th>

              </tr>

            </thead>

            <tbody>

              {filteredData.length === 0 ? (

                <tr>

                  <td
                    colSpan="7"
                    style={{
                      textAlign:
                        "center",
                      padding: "20px"
                    }}
                  >
                    No detections found
                  </td>

                </tr>

              ) : (

                filteredData.map((d) => {

                  const threat =
                    getThreatLevel(
                      d.confidence
                    );

                  return (

                    <tr
                      key={d.id}
                    >

                      <td>{d.id}</td>

                      <td>
                        {d.source_ip}
                      </td>

                      <td>
                        {
                          d.destination_ip
                        }
                      </td>

                      <td>
                        {
                          d.packet_size
                        }
                      </td>

                      <td
                        style={{
                          color:
                            d.prediction ===
                            "Attack"
                              ? "#ef4444"
                              : "#22c55e",
                          fontWeight:
                            "bold"
                        }}
                      >
                        {
                          d.prediction
                        }
                      </td>

                      <td>
                        {
                          d.confidence
                        }
                        %
                      </td>

                      <td>

                        <span
                          style={{
                            background:
                              threat.color,
                            color:
                              "white",
                            padding:
                              "5px 10px",
                            borderRadius:
                              "20px",
                            fontSize:
                              "12px",
                            fontWeight:
                              "bold"
                          }}
                        >
                          {
                            threat.text
                          }
                        </span>

                      </td>

                    </tr>

                  );

                })

              )}

            </tbody>

          </table>

        </div>

      )}

    </div>

  );

}

export default DetectionHistory;