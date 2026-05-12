import Link from "next/link";

export default function RootNotFound() {
  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#0a0a0a", color: "#fff", fontFamily: "sans-serif", display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh" }}>
        <div style={{ textAlign: "center", padding: "2rem" }}>
          <p style={{ fontSize: "1rem", letterSpacing: "0.2em", color: "#FFCD00", textTransform: "uppercase", marginBottom: "1rem" }}>
            SPARC 5665
          </p>
          <h1 style={{ fontSize: "6rem", fontWeight: 700, margin: 0, lineHeight: 1 }}>404</h1>
          <p style={{ color: "#888", marginTop: "1rem", marginBottom: "2rem" }}>Page not found</p>
          <Link href="/" style={{ color: "#FFCD00", textDecoration: "none", fontSize: "0.875rem", border: "1px solid #FFCD00", padding: "0.5rem 1.5rem", borderRadius: "999px" }}>
            Go home
          </Link>
        </div>
      </body>
    </html>
  );
}
