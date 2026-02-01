import React, { useState } from "react";

const styles = {
  container: {
    background: "#1e293b",
    borderRadius: 12,
    padding: "1.5rem",
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
  },
  messages: {
    display: "flex",
    flexDirection: "column",
    gap: "0.75rem",
    maxHeight: 400,
    overflowY: "auto",
  },
  userMsg: {
    alignSelf: "flex-end",
    background: "#3b82f6",
    color: "#fff",
    padding: "0.6rem 1rem",
    borderRadius: "12px 12px 0 12px",
    maxWidth: "80%",
  },
  botMsg: {
    alignSelf: "flex-start",
    background: "#334155",
    color: "#e2e8f0",
    padding: "0.6rem 1rem",
    borderRadius: "12px 12px 12px 0",
    maxWidth: "80%",
    whiteSpace: "pre-wrap",
    lineHeight: 1.5,
  },
  inputRow: {
    display: "flex",
    gap: "0.5rem",
  },
  input: {
    flex: 1,
    padding: "0.75rem 1rem",
    borderRadius: 8,
    border: "1px solid #334155",
    background: "#0f172a",
    color: "#e2e8f0",
    fontSize: "0.95rem",
    outline: "none",
  },
  button: {
    padding: "0.75rem 1.5rem",
    borderRadius: 8,
    border: "none",
    background: "#3b82f6",
    color: "#fff",
    fontWeight: 600,
    cursor: "pointer",
    fontSize: "0.95rem",
  },
  buttonDisabled: {
    opacity: 0.5,
    cursor: "not-allowed",
  },
};

export default function ChatInterface({ onAnswer }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const ask = async () => {
    const question = input.trim();
    if (!question || loading) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: question }]);
    setLoading(true);

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Failed to get answer");
      }

      setMessages((prev) => [...prev, { role: "bot", text: data.answer }]);
      onAnswer(data.sources || []);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "bot", text: `Error: ${err.message}` },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      ask();
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.messages}>
        {messages.length === 0 && (
          <p style={{ color: "#64748b", textAlign: "center" }}>
            Ask a question about your document
          </p>
        )}
        {messages.map((msg, i) => (
          <div
            key={i}
            style={msg.role === "user" ? styles.userMsg : styles.botMsg}
          >
            {msg.text}
          </div>
        ))}
        {loading && (
          <div style={styles.botMsg}>Thinking...</div>
        )}
      </div>
      <div style={styles.inputRow}>
        <input
          style={styles.input}
          placeholder="Ask a question..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading}
        />
        <button
          style={{
            ...styles.button,
            ...(loading ? styles.buttonDisabled : {}),
          }}
          onClick={ask}
          disabled={loading}
        >
          Ask
        </button>
      </div>
    </div>
  );
}
