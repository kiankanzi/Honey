"use client";

/** The last resort, when even the layout failed. It can't rely on any other file. */
export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeContent: "center", gap: 16, padding: 24, background: "#f7f4ec", color: "#252820", fontFamily: "Georgia, serif" }}>
        <h1 style={{ margin: 0, fontWeight: 400, fontSize: 36 }}>The site didn&rsquo;t load</h1>
        <p style={{ margin: 0, maxWidth: 420, lineHeight: 1.6 }}>Something failed on our side. Your cart is saved in this browser.</p>
        <button onClick={reset} style={{ justifySelf: "start", padding: "12px 24px", border: 0, borderRadius: 4, background: "#263d30", color: "#f7f4ec", font: "inherit", cursor: "pointer" }}>
          Try again
        </button>
      </body>
    </html>
  );
}
