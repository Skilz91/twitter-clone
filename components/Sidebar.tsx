// components/Sidebar.tsx
import Link from "next/link";

export default function Sidebar() {
  return (
    <aside
      style={{
        width: "220px",
        borderRight: "1px solid #e5e7eb",
        padding: "20px 16px",
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        flexShrink: 0,
      }}
    >
      <Link href="/" style={{ textDecoration: "none", color: "inherit", fontSize: "17px", fontWeight: "700", padding: "10px 14px", borderRadius: "24px" }}>
        🏠 Home
      </Link>
      <Link href="/profile" style={{ textDecoration: "none", color: "inherit", fontSize: "17px", fontWeight: "700", padding: "10px 14px", borderRadius: "24px" }}>
        👤 Profile
      </Link>
      <Link href="/login" style={{ textDecoration: "none", color: "inherit", fontSize: "17px", fontWeight: "700", padding: "10px 14px", borderRadius: "24px" }}>
        🔐 Account
      </Link>

      <Link
        href="/"
        style={{
          marginTop: "12px",
          backgroundColor: "#1DA1F2",
          color: "#fff",
          textDecoration: "none",
          textAlign: "center",
          padding: "12px",
          borderRadius: "24px",
          fontWeight: "bold",
          fontSize: "16px",
        }}
      >
        Post
      </Link>
    </aside>
  );
}
