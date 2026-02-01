import React, { useState, useRef } from "react";

const styles = {
  container: {
    background: "#1e293b",
    borderRadius: 12,
    padding: "2rem",
    border: "2px dashed #334155",
    textAlign: "center",
    cursor: "pointer",
    transition: "border-color 0.2s",
  },
  containerDrag: {
    borderColor: "#3b82f6",
  },
  containerDone: {
    borderColor: "#22c55e",
    borderStyle: "solid",
  },
  icon: {
    fontSize: "2.5rem",
    marginBottom: "0.5rem",
  },
  label: {
    color: "#94a3b8",
    fontSize: "0.95rem",
  },
  fileName: {
    color: "#e2e8f0",
    fontWeight: 600,
    marginTop: "0.5rem",
  },
  status: {
    marginTop: "0.75rem",
    fontSize: "0.85rem",
  },
  error: {
    color: "#ef4444",
  },
  success: {
    color: "#22c55e",
  },
  loading: {
    color: "#3b82f6",
  },
};

export default function FileUpload({ onUploaded }) {
  const [status, setStatus] = useState("idle"); // idle | uploading | done | error
  const [fileName, setFileName] = useState("");
  const [message, setMessage] = useState("");
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const uploadFile = async (file) => {
    if (!file || !file.name.endsWith(".pdf")) {
      setStatus("error");
      setMessage("Please upload a PDF file.");
      return;
    }

    setFileName(file.name);
    setStatus("uploading");
    setMessage("Processing document...");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Upload failed");
      }

      setStatus("done");
      setMessage(`Ready! ${data.chunks} chunks indexed.`);
      onUploaded();
    } catch (err) {
      setStatus("error");
      setMessage(err.message);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    uploadFile(file);
  };

  const containerStyle = {
    ...styles.container,
    ...(dragging ? styles.containerDrag : {}),
    ...(status === "done" ? styles.containerDone : {}),
  };

  return (
    <div
      style={containerStyle}
      onClick={() => status !== "uploading" && inputRef.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf"
        hidden
        onChange={(e) => uploadFile(e.target.files[0])}
      />
      <div style={styles.icon}>
        {status === "done" ? "\u2705" : "\uD83D\uDCC4"}
      </div>
      <p style={styles.label}>
        {status === "idle"
          ? "Drop a PDF here or click to upload"
          : status === "uploading"
          ? "Processing..."
          : "Document loaded"}
      </p>
      {fileName && <p style={styles.fileName}>{fileName}</p>}
      {message && (
        <p
          style={{
            ...styles.status,
            ...(status === "error" ? styles.error : {}),
            ...(status === "done" ? styles.success : {}),
            ...(status === "uploading" ? styles.loading : {}),
          }}
        >
          {message}
        </p>
      )}
    </div>
  );
}
