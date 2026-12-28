"use client";

export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", background: "#f6f8f2", color: "#10231b" }}>
        <div style={{ maxWidth: 420, margin: "20vh auto", textAlign: "center", padding: 24 }}>
          <h1 style={{ fontSize: 24, fontWeight: 800 }}>Something went wrong</h1>
          <p style={{ fontSize: 14, opacity: 0.75 }}>The application hit an unexpected error. Please try again.</p>
          <button onClick={() => reset()} style={{ marginTop: 16, padding: "10px 22px", borderRadius: 12, border: 0, background: "#0b3d2e", color: "#fff", fontWeight: 700, cursor: "pointer" }}>
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
