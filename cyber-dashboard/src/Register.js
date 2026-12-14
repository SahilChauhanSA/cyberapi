import React, { useState } from "react";
import axios from "axios";

function Register({ onBack }) {

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("viewer");

    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const register = async (e) => {

        e.preventDefault();

        setLoading(true);

        setMessage("");

        try {

            const response = await axios.post(
                "http://127.0.0.1:8000/register",
                {
                    username,
                    password,
                    role
                }
            );

            if (response.data.error) {

                setMessage(response.data.error);

            } else {

                setMessage("✅ Registration Successful");

                setTimeout(() => {

                    onBack();

                }, 1500);

            }

        } catch {

            setMessage("❌ Registration Failed");

        }

        setLoading(false);

    };

    return (

        <div
            style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: "100vh",
                background: "#0f172a"
            }}
        >

            <form
                onSubmit={register}
                style={{
                    width: "420px",
                    background: "#111827",
                    padding: "35px",
                    borderRadius: "18px",
                    color: "white",
                    boxShadow: "0 0 25px rgba(0,229,255,.15)"
                }}
            >

                <h1
                    style={{
                        textAlign: "center",
                        color: "#00E5FF",
                        marginBottom: "30px"
                    }}
                >
                    Create Account
                </h1>

                <input
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    style={inputStyle}
                />

                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    style={inputStyle}
                />

                <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    style={inputStyle}
                >
                    <option value="viewer">Viewer</option>
                    <option value="analyst">Analyst</option>
                    <option value="admin">Admin</option>
                </select>

                <button
                    type="submit"
                    disabled={loading}
                    style={{
                        width: "100%",
                        padding: "14px",
                        marginTop: "20px",
                        background: "#00E5FF",
                        border: "none",
                        color: "#000",
                        borderRadius: "10px",
                        fontWeight: "bold",
                        cursor: "pointer",
                        fontSize: "16px"
                    }}
                >
                    {loading ? "Creating..." : "Register"}
                </button>

                <div
                    style={{
                        marginTop: "20px",
                        textAlign: "center"
                    }}
                >

                    Already have an account?

                    <button
                        type="button"
                        onClick={onBack}
                        style={{
                            marginLeft: "10px",
                            background: "transparent",
                            border: "none",
                            color: "#00E5FF",
                            cursor: "pointer",
                            fontWeight: "bold",
                            fontSize: "15px"
                        }}
                    >
                        Login
                    </button>

                </div>

                <p
                    style={{
                        color: "#00ff99",
                        textAlign: "center",
                        marginTop: "20px"
                    }}
                >
                    {message}
                </p>

            </form>

        </div>

    );

}

const inputStyle = {

    width: "100%",
    padding: "14px",
    marginTop: "15px",
    borderRadius: "10px",
    border: "1px solid #374151",
    background: "#1F2937",
    color: "white",
    fontSize: "15px",
    boxSizing: "border-box"

};

export default Register;