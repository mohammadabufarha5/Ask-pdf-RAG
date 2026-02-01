import React from "react";

const styles = {
  container: {
    background: "#1e293b",
    borderRadius: 12,
    padding: "1.5rem",
    position: "sticky",
    top: "2rem",
  },
  title: {
    fontSize: "1.1rem",
    fontWeight: 600,
    color: "#f1f5f9",
    marginBottom: "1rem",
  },
  sources: {
    display: "flex",
    flexDirection: "column",
    gap: "0.75rem",
    maxHeight: 500,
    overflowY: "auto",
  },
  card: {
    background: "#0f172a",
    borderRadius: 8,
    padding: "1rem",
    borderLeft: "3px solid #3b82f6",
  },
  meta: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "0.5rem",
    fontSize: "0.8rem",
  },
  page: {
    color: "#3b82f6",
    fontWeight: 600,
  },
  relevance: {
    color: "#22c55e",
  },
  text: {
    color: "#cbd5e1",
    fontSize: "0.85rem",
    lineHeight: 1.5,
    maxHeight: 120,
    overflow: "hidden",
  },
};

export default function EvidencePanel({ sources }) {
  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Evidence Sources</h2>
      <div style={styles.sources}>
        {sources.map((source, i) => (
          <div key={i} style={styles.card}>
            <div style={styles.meta}>
              <span style={styles.page}>Page {source.page}</span>
              <span style={styles.relevance}>
                {Math.round(source.relevance * 100)}% match
              </span>
            </div>
            <p style={styles.text}>{source.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
