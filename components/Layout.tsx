// components/Layout.tsx
import Link from "next/link";
import React from "react";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: "100vh", background: "#0a1f3b", color: "#e9f1ff" }}>
      <header style={{ borderBottom: "1px solid #163b6a" }}>
        <div style={{ maxWidth: 1120, margin: "0 auto", padding: "10px 14px", display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ fontWeight: 700, letterSpacing: 0.2 }}>VIN Guard Logo</div>
          <nav style={{ display: "flex", gap: 14, marginLeft: 10 }}>
            <Link href="/"><a>VIN Guard</a></Link>
            <Link href="/about"><a>About</a></Link>
            <Link href="/contact"><a>Contact</a></Link>
            <Link href="/users"><a>Users</a></Link>
          </nav>
        </div>
      </header>
      <main style={{ maxWidth: 880, margin: "0 auto", padding: "18px 14px" }}>{children}</main>
    </div>
  );
}
