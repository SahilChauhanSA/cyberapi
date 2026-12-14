import React, {
  useEffect,
  useState
} from "react";

import axios from "axios";

function AlertHistory() {

  const [alerts, setAlerts] =
    useState([]);

  useEffect(() => {
    loadAlerts();
  }, []);

  const loadAlerts = async () => {

    try {

      const token =
        localStorage.getItem(
          "token"
        );

      const response =
        await axios.get(
          "http://127.0.0.1:8000/alerts",
          {
            headers: {
              Authorization:
                `Bearer ${token}`
            }
          }
        );

      setAlerts(
        response.data || []
      );

    } catch (error) {

      console.error(error);

    }

  };

  const clearAlerts = async () => {

    try {

      const token =
        localStorage.getItem(
          "token"
        );

      await axios.delete(
        "http://127.0.0.1:8000/alerts",
        {
          headers: {
            Authorization:
              `Bearer ${token}`
          }
        }
      );

      setAlerts([]);

    } catch (error) {

      console.error(error);

    }

  };

  const getThreatLevel = (
    confidence
  ) => {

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

      {/* Header */}

      <div
        style={{
          display: "flex",
          justifyContent:
            "space-between",
          alignItems: "center",
          marginBottom: "20px"
        }}
      >

        <div>

          <h2
            style={{
              margin: 0
            }}
          >
            🚨 Alert History
          </h2>

          <p
            style={{
              color: "#94a3b8",
              marginTop: "5px"
            }}
          >
            Total Alerts:
            {" "}
            {alerts.length}
          </p>

        </div>

        <button
          onClick={clearAlerts}
          style={{
            background:
              "#dc2626",
            color: "#fff",
            border: "none",
            padding:
              "10px 18px",
            borderRadius:
              "8px",
            cursor: "pointer",
            fontWeight:
              "bold"
          }}
        >
          Clear Alerts
        </button>

      </div>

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

              <th>Time</th>

              <th>Source IP</th>

              <th>Destination IP</th>

              <th>Confidence</th>

              <th>Threat Level</th>

            </tr>

          </thead>

          <tbody>

            {alerts.length === 0 ? (

              <tr>

                <td
                  colSpan="5"
                  style={{
                    textAlign:
                      "center",
                    padding:
                      "20px"
                  }}
                >
                  No alerts found
                </td>

              </tr>

            ) : (

              alerts.map(
                (
                  alert,
                  index
                ) => {

                  const threat =
                    getThreatLevel(
                      alert.confidence
                    );

                  return (

                    <tr
                      key={index}
                    >

                      <td>
                        {
                          alert.time
                        }
                      </td>

                      <td>
                        {
                          alert.source_ip
                        }
                      </td>

                      <td>
                        {
                          alert.destination_ip
                        }
                      </td>

                      <td>
                        {
                          alert.confidence
                        }%
                      </td>

                      <td>

                        <span
                          style={{
                            background:
                              threat.color,
                            color:
                              "#fff",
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

                }
              )

            )}

          </tbody>

        </table>

      </div>

    </div>

  );

}

export default AlertHistory;