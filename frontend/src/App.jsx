import React, { useState } from "react";
import FileUpload from "./components/FileUpload.jsx";
import ChatInterface from "./components/ChatInterface.jsx";
import EvidencePanel from "./components/EvidencePanel.jsx";

const styles = {
  container: {
    maxWidth: 1200,
    margin: "0 auto",
    padding: "2rem",
    minHeight: "100vh",
  },
  header: {
    textAlign: "center",
    marginBottom: "2rem",
  },
  title: {
    fontSize: "2rem",
    fontWeight: 700,
    color: "#f1f5f9",
  },
  subtitle: {
    color: "#94a3b8",
    marginTop: "0.5rem",
  },
  main: {
    display: "flex",
    gap: "1.5rem",
    alignItems: "flex-start",
  },
  left: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: "1.5rem",
  },
  right: {
    flex: 1,
  },
};

export default function App() {
  const [documentReady, setDocumentReady] = useState(false);
  const [sources, setSources] = useState([]);

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={styles.title}>Document Q&A</h1>
        <p style={styles.subtitle}>
          Upload a PDF and ask questions about it
        </p>
      </header>

      <div style={styles.main}>
        <div style={styles.left}>
          <FileUpload onUploaded={() => setDocumentReady(true)} />
          {documentReady && (
            <ChatInterface onAnswer={(s) => setSources(s)} />
          )}
        </div>
        <div style={styles.right}>
          {sources.length > 0 && <EvidencePanel sources={sources} />}
        </div>
      </div>
    </div>
  );
}
