"use client";

/** The last resort, when even the layout failed. It can't rely on any other file, or know the language. */
export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html lang="fa" dir="rtl">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeContent: "center", justifyItems: "center", textAlign: "center", gap: 16, padding: 24, background: "#f9f0df", color: "#33200f", fontFamily: "Vazirmatn, system-ui, sans-serif", lineHeight: 1.8 }}>
        <span aria-hidden="true" style={{ width: 56, height: 56, marginBottom: 16, background: "#e8a838", borderRadius: "14% 50% 50% 50%", transform: "rotate(45deg)" }} />
        <h1 style={{ margin: 0, fontSize: 34, lineHeight: 1.4 }}>سایت باز نشد</h1>
        <p style={{ margin: 0, maxWidth: 440 }}>مشکل از سمت ماست. سبدتان در همین مرورگر ذخیره شده.</p>
        <p lang="en" dir="ltr" style={{ margin: 0, maxWidth: 440 }}>
          The site didn&rsquo;t load. Something failed on our side, and your cart is saved in this browser.
        </p>
        <button onClick={reset} style={{ marginTop: 8, padding: "12px 32px", border: 0, borderRadius: 999, background: "#1b5f5d", color: "#fdf8ee", font: "inherit", cursor: "pointer" }}>
          دوباره امتحان کنید
        </button>
      </body>
    </html>
  );
}
