"use client";

import { useState } from "react";

export default function Home() {
  const [image, setImage] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      setImage(e.target?.result as string);
      setResult(null);
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const analyzeImage = async () => {
    if (!image) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to analyze image");
      }

      setResult(data.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={styles.main}>
      <h1 style={styles.title}>BeFake</h1>
      <p style={styles.subtitle}>Upload an image to analyze</p>

      <div style={styles.uploadArea}>
        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          style={styles.fileInput}
          id="image-upload"
        />
        <label htmlFor="image-upload" style={styles.uploadLabel}>
          {image ? "Change Image" : "Select Image"}
        </label>
      </div>

      {image && (
        <div style={styles.previewContainer}>
          <img src={image} alt="Preview" style={styles.preview} />
        </div>
      )}

      {image && (
        <button
          onClick={analyzeImage}
          disabled={loading}
          style={{
            ...styles.button,
            opacity: loading ? 0.6 : 1,
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "Analyzing..." : "Analyze Image"}
        </button>
      )}

      {error && <p style={styles.error}>{error}</p>}

      {result && (
        <div style={styles.result}>
          <h2 style={styles.resultTitle}>Result</h2>
          <p style={styles.resultText}>{result}</p>
        </div>
      )}
    </main>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  main: {
    minHeight: "100vh",
    padding: "2rem",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    maxWidth: "600px",
    margin: "0 auto",
  },
  title: {
    fontSize: "2.5rem",
    marginBottom: "0.5rem",
  },
  subtitle: {
    color: "#888",
    marginBottom: "2rem",
  },
  uploadArea: {
    marginBottom: "1.5rem",
  },
  fileInput: {
    display: "none",
  },
  uploadLabel: {
    padding: "0.75rem 1.5rem",
    background: "#222",
    border: "1px solid #333",
    borderRadius: "8px",
    cursor: "pointer",
    transition: "background 0.2s",
  },
  previewContainer: {
    marginBottom: "1.5rem",
    borderRadius: "12px",
    overflow: "hidden",
    border: "1px solid #333",
  },
  preview: {
    maxWidth: "100%",
    maxHeight: "400px",
    display: "block",
  },
  button: {
    padding: "0.75rem 2rem",
    background: "#fff",
    color: "#000",
    border: "none",
    borderRadius: "8px",
    fontSize: "1rem",
    fontWeight: 500,
  },
  error: {
    color: "#ff4444",
    marginTop: "1rem",
  },
  result: {
    marginTop: "2rem",
    padding: "1.5rem",
    background: "#111",
    borderRadius: "12px",
    border: "1px solid #333",
    width: "100%",
  },
  resultTitle: {
    fontSize: "1.25rem",
    marginBottom: "0.75rem",
  },
  resultText: {
    lineHeight: 1.6,
    color: "#ccc",
  },
};
