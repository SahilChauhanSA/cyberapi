import React, {
  useEffect,
  useState,
  useRef
} from "react";

function AlertSocket({ onAlert }) {

  const [connected, setConnected] =
    useState(false);

  const [alertCount, setAlertCount] =
    useState(0);

  const socketRef = useRef(null);

  useEffect(() => {

    let reconnectTimer;

    const connect = () => {

      socketRef.current =
        new WebSocket(
          "ws://localhost:8000/ws/alerts"
        );

      socketRef.current.onopen =
        () => {

          console.log(
            "WebSocket Connected"
          );

          setConnected(true);

        };

      socketRef.current.onmessage = (event) => {

        const data = JSON.parse(event.data);

        if(data.type === "heartbeat"){
            return;
        }

        setAlertCount((prev)=>prev+1);

        if(onAlert){
            onAlert(data);
        }

        };

      socketRef.current.onclose =
        () => {

          console.log(
            "WebSocket Disconnected"
          );

          setConnected(false);

            reconnectTimer = setTimeout(() => {

                console.log("Reconnecting...");

                connect();

            },3000);

        };

      socketRef.current.onerror = (error) => {

          console.error(error);

      };

    };

    connect();

    return () => {

      clearTimeout(
        reconnectTimer
      );

      if (
        socketRef.current
      ) {
        socketRef.current.close();
      }

    };

  }, [onAlert]);

  return (

    <div
      className="glass-card"
      style={{
        marginBottom: "20px",
        padding: "15px",
        border:
          "1px solid #1e293b",
        borderRadius: "12px"
      }}
    >

      <div
        style={{
          display: "flex",
          justifyContent:
            "space-between",
          alignItems:
            "center"
        }}
      >

        <div>

          <h3
            style={{
              margin: 0,
              color:
                "#38bdf8"
            }}
          >
            📡 Live Threat Feed
          </h3>

          <small
            style={{
              color:
                "#94a3b8"
            }}
          >
            Real-Time Attack Monitoring
          </small>

        </div>

        <div
          style={{
            display: "flex",
            gap: "15px",
            alignItems:
              "center"
          }}
        >

          <span
            style={{
              color:
                connected
                  ? "#22c55e"
                  : "#ef4444",
              fontWeight:
                "bold"
            }}
          >
            ●{" "}
            {connected
              ? "CONNECTED"
              : "OFFLINE"}
          </span>

          <span
            style={{
              background:
                "#dc2626",
              color:
                "#fff",
              padding:
                "6px 12px",
              borderRadius:
                "20px",
              fontWeight:
                "bold"
            }}
          >
            🚨 {alertCount}
          </span>

        </div>

      </div>

    </div>

  );

}

export default AlertSocket;