import { useState } from "react";
import axios from "axios";
import Register from "./Register";

function Login({ onLogin, onRegister }) {

  const [username, setUsername] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const handleSubmit = async (e) => {

    e.preventDefault();

    setLoading(true);

    const formData =
      new URLSearchParams();

    formData.append(
      "username",
      username
    );

    formData.append(
      "password",
      password
    );

    try {

      const response =
        await axios.post(
          "http://localhost:8000/login",
          formData,
          {
            headers: {
              "Content-Type":
                "application/x-www-form-urlencoded"
            }
          }
        );

      const token =
        response.data.access_token;

      localStorage.setItem(
        "token",
        token
      );

      const meResponse =
        await axios.get(
          "http://localhost:8000/me",
          {
            headers: {
              Authorization:
                `Bearer ${token}`
            }
          }
        );

      const role =
        meResponse.data.role ||
        "viewer";

      localStorage.setItem(
        "role",
        role
      );

      onLogin();

    } catch (error) {

      console.error(error);

      alert(
        error?.response?.data?.error ||
        "Login Failed"
      );

    }

    setLoading(false);

  };

  return (

    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        padding: "20px"
      }}
    >

      <div
        className="glass-card"
        style={{
          width: "100%",
          maxWidth: "500px",
          padding: "40px",
          textAlign: "center"
        }}
      >

        <div
          style={{
            fontSize: "60px",
            marginBottom: "10px"
          }}
        >
          🛡
        </div>

        <h1
          style={{
            color: "#00E5FF",
            marginBottom: "10px"
          }}
        >
          Cyber Sentinel AI
        </h1>

        <p
          style={{
            color: "#94a3b8",
            marginBottom: "35px"
          }}
        >
          Secure Threat Detection Platform
        </p>

        <form
          onSubmit={handleSubmit}
        >

          <div
            style={{
              marginBottom: "20px"
            }}
          >

            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) =>
                setUsername(
                  e.target.value
                )
              }
              required
              style={{
                width: "100%",
                padding: "15px",
                borderRadius: "12px",
                border:
                  "1px solid #334155",
                background:
                  "#0f172a",
                color: "#fff",
                fontSize: "16px",
                boxSizing:
                  "border-box"
              }}
            />

          </div>

          <div
            style={{
              marginBottom: "25px"
            }}
          >

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) =>
                setPassword(
                  e.target.value
                )
              }
              required
              style={{
                width: "100%",
                padding: "15px",
                borderRadius: "12px",
                border:
                  "1px solid #334155",
                background:
                  "#0f172a",
                color: "#fff",
                fontSize: "16px",
                boxSizing:
                  "border-box"
              }}
            />

          </div>

          <button
            type="submit"
            disabled={loading}
            className="cyber-button"
            style={{
              width: "100%",
              padding: "15px",
              fontSize: "16px"
            }}
          >

            {loading
              ? "Authenticating..."
              : "🚀 Login"}

          </button>

          <div
    style={{
        marginTop: "20px",
        textAlign: "center"
    }}
>

    <span>
        Don't have an account?
    </span>

    <button
        onClick={onRegister}
        style={{
            marginLeft: "10px",
            background: "transparent",
            border: "none",
            color: "#00E5FF",
            cursor: "pointer",
            fontWeight: "bold"
        }}
    >
        Register
    </button>

</div>

        </form>

        <div
          style={{
            marginTop: "30px",
            display: "flex",
            justifyContent:
              "space-between",
            color: "#94a3b8",
            fontSize: "14px"
          }}
        >

          <span>
            🔒 JWT Protected
          </span>

          <span>
            🌐 Real-Time SOC
          </span>

        </div>

      </div>

    </div>

  );

}

export default Login;