import React, { useState, useRef, useEffect } from "react";

function App() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  // Scroll to the bottom when messages update
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const askQuestion = async () => {
    if (!input.trim()) return;

    const userMessage = { sender: "user", text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");

    const typingMessage = { sender: "ai", text: "Typing..." };
    setMessages((prev) => [...prev, typingMessage]);
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: input })
      });

      const data = await res.json();
      const aiResponse = res.ok
        ? data.answer
        : typeof data.error === "string"
          ? data.error
          : "Error occurred";

      // Replace the "Typing..." message with AI response
      setMessages((prev) => [
        ...prev.slice(0, -1),
        { sender: "ai", text: aiResponse }
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev.slice(0, -1),
        { sender: "ai", text: "Failed to connect to server" }
      ]);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        height: "100vh",
        width: "100vw",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "#f5f5f5",
        fontFamily: "Arial, sans-serif"
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: "20px",
          backgroundColor: "#4caf50",
          color: "white",
          fontSize: "24px",
          fontWeight: "bold",
          textAlign: "center",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
        }}
      >
        AI Chat
      </div>

      {/* Chat messages */}
      <div
        style={{
          flex: 1,
          padding: "20px",
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: "10px"
        }}
      >
        {messages.map((msg, idx) => (
          <div
            key={idx}
            style={{
              alignSelf: msg.sender === "user" ? "flex-end" : "flex-start",
              backgroundColor: msg.sender === "user" ? "#4caf50" : "#e0e0e0",
              color: msg.sender === "user" ? "white" : "black",
              padding: "10px 15px",
              borderRadius: "20px",
              maxWidth: "60%",
              wordBreak: "break-word",
              position: "relative"
            }}
          >
            {msg.text === "Typing..." && msg.sender === "ai" ? (
              <span className="typing">• • •</span>
            ) : (
              msg.text
            )}
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      {/* Input area */}
      <div
        style={{
          display: "flex",
          padding: "15px 20px",
          borderTop: "1px solid #ccc",
          gap: "10px"
        }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          onKeyDown={(e) => e.key === "Enter" && askQuestion()}
          disabled={loading}
          style={{
            flex: 1,
            padding: "12px 15px",
            borderRadius: "25px",
            border: "1px solid #ccc",
            fontSize: "16px"
          }}
        />
        <button
          onClick={askQuestion}
          disabled={loading || !input.trim()}
          style={{
            padding: "12px 25px",
            borderRadius: "25px",
            border: "none",
            backgroundColor: "#4caf50",
            color: "white",
            fontWeight: "bold",
            cursor: "pointer",
            fontSize: "16px"
          }}
        >
          Send
        </button>
      </div>

      {/* Typing animation */}
      <style>
        {`
          .typing {
            display: inline-block;
            width: 24px;
            animation: blink 1s infinite;
          }
          @keyframes blink {
            0%, 20%, 50%, 80%, 100% { opacity: 1; }
            10%, 30%, 60%, 90% { opacity: 0; }
          }
        `}
      </style>
    </div>
  );
}

export default App;
