import React, {
useState,
useRef,
useEffect
} from "react";

import axios from "axios";
import ReactMarkdown from "react-markdown";
import ChatSidebar from "./ChatSidebar";

function CyberGPT() {

const [message, setMessage] = useState("");

const [copied, setCopied] =
  useState(false);

const [chatStats, setChatStats] =
  useState({
    messages: 0
  });

const [loading, setLoading] =
useState(false);

const chatEndRef = useRef(null);

const exportChat = () => {

  const text = chat
    .map(
      msg =>
        `[${msg.time}] ${msg.sender}: ${msg.text}`
    )
    .join("\n\n");

  const blob =
    new Blob(
      [text],
      {
        type: "text/plain"
      }
    );

  const url =
    URL.createObjectURL(blob);

  const a =
    document.createElement("a");

  a.href = url;

  a.download =
    "CyberGPT_Chat.txt";

  a.click();

};

const [chat, setChat] = useState([
{
sender: "ai",
text:
"🛡 Welcome to CyberGPT Security Assistant.\n\nI can help with:\n\n• Threat Intelligence\n• Malware Analysis\n• DDoS Investigation\n• CVE Research\n• Incident Response\n• SOC Operations\n• Network Security\n• Dashboard Analytics",
time:
new Date().toLocaleTimeString()
}
]);

useEffect(() => {


chatEndRef.current?.scrollIntoView({
  behavior: "smooth"
});


}, [chat, loading]);

useEffect(() => {

  setChatStats({
    messages: chat.length
  });

}, [chat]);

const sendMessage = async () => {


if (!message.trim()) return;

const question = message;

setChat(prev => [
  ...prev,
  {
    sender: "user",
    text: question,
    time:
      new Date().toLocaleTimeString()
  }
]);

setMessage("");

setLoading(true);

try {

  const token =
    localStorage.getItem("token");

  const response =
    await axios.post(
      "http://127.0.0.1:8000/cybergpt",
      {
        message: question
      },
      {
        headers: {
          Authorization:
            `Bearer ${token}`
        }
      }
    );

  setChat(prev => [
    ...prev,
    {
      sender: "ai",
      text:
        response.data.answer,
      time:
        new Date().toLocaleTimeString()
    }
  ]);

} catch {

  setChat(prev => [
    ...prev,
    {
      sender: "ai",
      text:
        "❌ Unable to reach CyberGPT service.",
      time:
        new Date().toLocaleTimeString()
    }
  ]);

}

setLoading(false);


};

const handleKeyPress = (e) => {


if (
  e.key === "Enter" &&
  !e.shiftKey
) {

  e.preventDefault();

  sendMessage();

}


};

const clearChat = async () => {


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

} catch {}

setChat([
  {
    sender: "ai",
    text:
      "👋 Chat cleared. How can I assist you?",
    time:
      new Date().toLocaleTimeString()
  }
]);


};

const copyMessage = async (text) => {

  try {

    await navigator.clipboard.writeText(
      text
    );

    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 2000);

  } catch (error) {

    console.error(error);

  }

};

const suggestions = [
"Analyze DDoS attack",
"Explain SQL Injection",
"Latest ransomware trends",
"SOC investigation workflow",
"What is CVE?",
"Analyze malware indicators"
];


return (

<div
  style={{
    display: "flex",
    height: "calc(100vh - 120px)",
    marginTop: "30px",
    borderRadius: "24px",
    overflow: "hidden",
    boxShadow:
      "0 0 40px rgba(0,229,255,0.12)"
  }}
>

  <ChatSidebar />

  <div
    style={{
      flex: 1,
      display: "flex",
      flexDirection: "column",
      background:
        "rgba(15,23,42,0.95)"
    }}
  >

  {/* HEADER */}

  <div
    style={{
      padding: "18px 25px",
      background:
        "linear-gradient(90deg,#111827,#1e293b)",
      display: "flex",
      justifyContent:
        "space-between",
      alignItems: "center"
    }}
  >

    <div>

      <h2
        style={{
          margin: 0,
          color: "#00E5FF"
        }}
      >
        🤖 CyberGPT
      </h2>

      <small
        style={{
          color: "#94A3B8"
        }}
      >
        AI Security Operations Assistant
      </small>

    </div>

    <div
      style={{
        display: "flex",
        gap: "15px",
        alignItems:"center"
      }}
    >

       <div
    style={{
      background:
        "rgba(0,229,255,0.1)",
      padding: "8px 14px",
      borderRadius: "10px",
      color: "#00E5FF"
    }}
  >
    💬 {chatStats.messages}
  </div>

  <span
    style={{
      color: "#00C853",
      fontWeight: "bold"
    }}
  >
    🟢 ONLINE
  </span>

  <button
  onClick={exportChat}
  style={{
    background: "#2563eb",
    color: "#fff",
    border: "none",
    padding: "8px 12px",
    borderRadius: "8px",
    cursor: "pointer"
  }}
>
  Export
</button>

      <button
        onClick={clearChat}
        style={{
          background:
            "#dc2626",
          color: "#fff",
          border: "none",
          padding:
            "8px 14px",
          borderRadius: "8px",
          cursor: "pointer"
        }}
      >
        Clear
      </button>

    </div>

  </div>

  {/* QUICK PROMPTS */}

  <div
    style={{
      padding: "12px",
      background: "#111827",
      display: "flex",
      gap: "10px",
      flexWrap: "wrap"
    }}
  >

    {suggestions.map(prompt => (

      <button
        key={prompt}
        onClick={() =>
          setMessage(prompt)
        }
        style={{
          background:
            "#1E293B",
          border:
            "1px solid rgba(255,255,255,0.1)",
          color: "#fff",
          borderRadius:
            "25px",
          padding:
            "8px 14px",
          cursor: "pointer"
        }}
      >
        {prompt}
      </button>

    ))}

  </div>

  {/* CHAT AREA */}

  <div
    style={{
      height: "600px",
      overflowY: "auto",
      padding: "20px",
      background:
      "linear-gradient(180deg,#020617,#0f172a)"
    }}
  >

    {chat.map(
      (
        msg,
        index
      ) => (

        <div
          key={index}
          style={{
            display: "flex",
            justifyContent:
              msg.sender === "user"
                ? "flex-end"
                : "flex-start",
            marginBottom: "18px"
          }}
        >

          <div
  style={{
    maxWidth: "75%",
    padding: "16px",
    borderRadius: "18px",
    background:
      msg.sender === "user"
        ? "linear-gradient(135deg,#2563eb,#1d4ed8)"
        : "linear-gradient(135deg,#111827,#1e293b)",
    border:
      msg.sender === "ai"
        ? "1px solid rgba(0,229,255,0.12)"
        : "none",

    overflow: "hidden",
    wordBreak: "break-word",
    overflowWrap: "break-word",
    whiteSpace: "pre-wrap"
  }}
>

            <div
              style={{
                fontWeight: "bold",
                marginBottom:
                  "8px",
                color:
                  msg.sender === "user"
                    ? "#fff"
                    : "#00E5FF"
              }}
            >
              {msg.sender === "user"
                ? "👤 You"
                : "🤖 CyberGPT"}
            </div>

            <div
  style={{
    overflowX: "auto",
    maxWidth: "100%",
    wordBreak: "break-word",
    overflowWrap: "break-word",
    marginTop:"6px",
    whiteSpace: "pre-wrap"
  }}
>
  <ReactMarkdown>
    {msg.text}
  </ReactMarkdown>
</div>

            <div
              style={{
                marginTop:
                  "10px",
                display: "flex",
                justifyContent:
                  "space-between",
                alignItems:
                  "center",
                fontSize: "12px",
                opacity: 0.7
              }}
            >

              <span>
                {msg.time}
              </span>

              {msg.sender ===
                "ai" && (

                <button
                  onClick={() =>
                    copyMessage(
                      msg.text
                    )
                  }
                  style={{
                    background:
                      "#00E5FF",
                    color:
                      "#000",
                    border:
                      "none",
                    borderRadius:
                      "6px",
                    padding:
                      "4px 8px",
                    cursor:
                      "pointer"
                  }}
                >
                  Copy
                </button>

              )}

            </div>

          </div>

        </div>

      )
    )}

    {loading && (

  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: "10px",
      background: "#111827",
      padding: "15px",
      borderRadius: "15px",
      width: "fit-content"
    }}
  >

    <span>
      🧠
    </span>

    <span>
      CyberGPT is analyzing...
    </span>

  </div>

)}

    <div ref={chatEndRef} />

  </div>

  {
  copied && (
    <div
      style={{
        position: "fixed",
        top: "20px",
        right: "20px",
        background: "#00C853",
        color: "#fff",
        padding: "12px 20px",
        borderRadius: "10px",
        zIndex: 9999
      }}
    >
      ✓ Copied to Clipboard
    </div>
  )
}

  {/* INPUT AREA */}

  <div
    style={{
      background: "#111827",
      padding: "15px",
      display: "flex",
      gap: "10px"
    }}
  >

    <textarea
      value={message}
      rows="2"
      placeholder="Ask CyberGPT about threats, malware, CVEs, SOC investigations..."
      onChange={(e) =>
        setMessage(
          e.target.value
        )
      }
      onKeyDown={
        handleKeyPress
      }
      style={{
        flex: 1,
        resize: "none",
        padding: "14px",
        borderRadius:
          "12px",
        border:
          "1px solid #374151",
        background:
          "#1F2937",
        color: "#fff"
      }}
    />

    <button
      onClick={sendMessage}
      disabled={loading}
      style={{
        width: "130px",
        border: "none",
        borderRadius: "12px",
        background:
          "linear-gradient(135deg,#00E5FF,#2563EB)",
        color: "#fff",
        fontWeight: "bold",
        cursor: "pointer"
      }}
    >
      Send 🚀
    </button>

  </div>
  
</div>
</div>


);

}

export default CyberGPT;
