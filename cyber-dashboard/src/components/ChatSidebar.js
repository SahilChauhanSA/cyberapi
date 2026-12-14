import React, { useEffect, useState } from "react";
import axios from "axios";

function ChatSidebar() {

  const [history, setHistory] = useState("");

  useEffect(() => {

  loadHistory();

  const interval = setInterval(
    loadHistory,
    3000
  );

  return () =>
    clearInterval(interval);

}, []);

  const loadHistory = async () => {

    try {

      const token = localStorage.getItem("token");

const response = await axios.get(
  "http://127.0.0.1:8000/chat-history",
  {
    headers: {
      Authorization: `Bearer ${token}`
    }
  }
);

setHistory(response.data.history || "");

    } catch (error) {

      console.error(
        "History Error",
        error
      );

    }

  };

  const clearHistory = async () => {

    try {

      const token =
        localStorage.getItem("token");

      await axios.post(
        "http://127.0.0.1:8000/clear-chat",
        {},
        {
          headers: {
            Authorization:
              `Bearer ${token}`
          }
        }
      );

      await loadHistory();

    } catch (error) {

      console.error(error);

    }

  };

  return (

    <div
      style={{
        width: "280px",
        minWidth: "280px",
        background: "#111827",
        color: "white",
        padding: "15px",
        borderRight:
          "1px solid #374151",
        overflowY: "auto"
      }}
    >

      <h2>
        💬 Chat History
      </h2>

      <button
        onClick={clearHistory}
        style={{
          width: "100%",
          padding: "10px",
          marginBottom: "15px",
          background: "#dc2626",
          color: "white",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer"
        }}
      >
        Clear History
      </button>

      <pre
        style={{
          whiteSpace: "pre-wrap",
          fontSize: "14px",
          lineHeight: "1.5"
        }}
      >
        {history || "No chat history"}
      </pre>

    </div>

  );

}

export default ChatSidebar;