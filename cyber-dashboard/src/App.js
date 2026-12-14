import React, {
  useState,
  useEffect
} from "react";

import Login from "./Login";
import Dashboard from "./Dashboard";
import Register from "./Register";
import "./styles/dashboard.css";
import AttackHeatmap from "./components/AttackHeatmap";

function App() {

  const [loggedIn, setLoggedIn] =
    useState(
      !!localStorage.getItem(
        "token"
      )
    );

  const [currentPage, setCurrentPage] =
  useState("dashboard");

    const [showRegister, setShowRegister] =
  useState(false);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {

    const timer =
      setTimeout(() => {

        setLoading(false);

      }, 1500);

    return () =>
      clearTimeout(timer);

  }, []);

  if (loading) {

    return (

      <div
        style={{
          height: "100vh",
          background:
            "#020617",
          display: "flex",
          flexDirection:
            "column",
          justifyContent:
            "center",
          alignItems:
            "center",
          color: "#00E5FF"
        }}
      >

        <div
          style={{
            fontSize: "70px",
            marginBottom: "20px"
          }}
        >
          🛡
        </div>

        <h1>
          Cyber Sentinel AI
        </h1>

        <div
          style={{
            marginTop: "20px"
          }}
        >
          Initializing Security Center...
        </div>

      </div>

    );

  }

  return (

    <div className="app-container">

      {/* Animated Background */}

      <div className="particles" />

      <div className="cyber-glow cyber-glow-1" />
      <div className="cyber-glow cyber-glow-2" />
      <div className="cyber-glow cyber-glow-3" />

      {/* Main Content */}

      <div
        style={{
          position: "relative",
          zIndex: 1
        }}
      >

        {loggedIn ? (

    currentPage === "dashboard" ? (

        <Dashboard
            openHeatmap={() =>
                setCurrentPage("heatmap")
            }
        />

    ) : (

        <AttackHeatmap
    goBack={() =>
        setCurrentPage("dashboard")
    }
/>
    )

) : showRegister ? (

    <Register
        onBack={() =>
            setShowRegister(false)
        }
    />

) : (

    <Login
        onLogin={() =>
            setLoggedIn(true)
        }
        onRegister={() =>
            setShowRegister(true)
        }
    />

)}

      </div>

    </div>

  );

}

export default App;