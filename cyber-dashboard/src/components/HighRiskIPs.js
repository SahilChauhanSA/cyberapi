import React, {
  useEffect,
  useState
} from "react";

import axios from "axios";

function HighRiskIPs() {

  const [ips, setIps] = useState({});
  const [loading, setLoading] =
    useState(true);

  useEffect(() => {

    loadIps();

  }, []);

  const loadIps = async () => {

    try {

      const token =
        localStorage.getItem(
          "token"
        );

      const response =
        await axios.get(
          "http://127.0.0.1:8000/high-risk-ips",
          {
            headers: {
              Authorization:
                `Bearer ${token}`
            }
          }
        );

      setIps(
        response.data || {}
      );

    } catch (error) {

      console.error(
        "High Risk IP Error:",
        error
      );

    } finally {

      setLoading(false);

    }

  };

  const getRiskLevel = (
    count
  ) => {

    if (count > 100)
      return {
        text: "CRITICAL",
        color: "#ef4444"
      };

    if (count > 50)
      return {
        text: "HIGH",
        color: "#f97316"
      };

    return {
      text: "MEDIUM",
      color: "#eab308"
    };

  };

  return (

    <div
      style={{
        marginTop: "30px",
        background:
          "rgba(15,23,42,0.95)",
        border:
          "1px solid rgba(239,68,68,0.2)",
        borderRadius: "20px",
        overflow: "hidden",
        boxShadow:
          "0 0 30px rgba(239,68,68,0.12)"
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
              color: "#ef4444"
            }}
          >
            🚨 High Risk IPs
          </h2>

          <small
            style={{
              color: "#94a3b8"
            }}
          >
            Most suspicious attack sources
          </small>

        </div>

        <div
          style={{
            background:
              "rgba(239,68,68,0.15)",
            color: "#ef4444",
            padding:
              "8px 14px",
            borderRadius:
              "12px",
            fontWeight:
              "bold"
          }}
        >
          🌐 {Object.keys(ips).length}
        </div>

      </div>

      {/* CONTENT */}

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
                "#94a3b8"
            }}
          >
            🔄 Loading High Risk IPs...
          </div>

        ) : Object.keys(ips).length === 0 ? (

          <div
            style={{
              textAlign:
                "center",
              padding:
                "40px",
              color:
                "#22c55e"
            }}
          >
            ✅ No High Risk IPs Found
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
                  <th
                    style={{
                      padding:
                        "14px",
                      textAlign:
                        "left"
                    }}
                  >
                    IP Address
                  </th>

                  <th
                    style={{
                      padding:
                        "14px"
                    }}
                  >
                    Attack Count
                  </th>

                  <th
                    style={{
                      padding:
                        "14px"
                    }}
                  >
                    Threat Level
                  </th>
                </tr>

              </thead>

              <tbody>

                {Object.entries(
                  ips
                ).map(
                  ([ip, count]) => {

                    const risk =
                      getRiskLevel(
                        count
                      );

                    return (

                      <tr
                        key={ip}
                        style={{
                          borderBottom:
                            "1px solid rgba(255,255,255,0.05)"
                        }}
                      >

                        <td
                          style={{
                            padding:
                              "14px",
                            fontFamily:
                              "monospace"
                          }}
                        >
                          🌐 {ip}
                        </td>

                        <td
                          style={{
                            textAlign:
                              "center",
                            fontWeight:
                              "bold"
                          }}
                        >
                          {count}
                        </td>

                        <td
                          style={{
                            textAlign:
                              "center"
                          }}
                        >
                          <span
                            style={{
                              background:
                                risk.color,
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
                            {risk.text}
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

export default HighRiskIPs;