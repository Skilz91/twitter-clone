// components/Header.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import RediBanner from "./RediBanner";

export default function Header() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [darkMode, setDarkMode] = useState(false);

  const toggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    if (next) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push("/login");
    router.refresh();
  };

  return (
    <header style={{ borderBottom: "3px solid #33691e", backgroundColor: "#fff" }}>
      {/* Top Navigation Bar */}
      <div style={{ padding: "12px 20px" }}>
        <div style={{ maxWidth: "900px", margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Link href="/" style={{ fontSize: "20px", fontWeight: "bold", color: "#1DA1F2", textDecoration: "none" }}>
            🐦 Twitter Clone
          </Link>

          <div style={{ display: "flex", alignItems: "center", gap: "12px", fontSize: "14px" }}>
            {/* Dark Mode Toggle Button */}
            <button
              onClick={toggleDarkMode}
              title="Toggle Dark Mode"
              style={{
                backgroundColor: darkMode ? "#334155" : "#f3f4f6",
                color: darkMode ? "#f8fafc" : "#1e293b",
                border: "1px solid #cbd5e1",
                borderRadius: "20px",
                padding: "6px 12px",
                cursor: "pointer",
                fontSize: "13px",
                fontWeight: "600",
              }}
            >
              {darkMode ? "☀️ Light" : "🌙 Dark"}
            </button>

            {loading ? (
              <span style={{ color: "#888" }}>Loading...</span>
            ) : user ? (
              <>
                <Link href="/profile" style={{ color: "#333", textDecoration: "none", fontWeight: "bold" }}>
                  @{user.username}
                </Link>
                <button
                  onClick={handleLogout}
                  style={{
                    backgroundColor: "#f3f4f6",
                    border: "1px solid #ddd",
                    borderRadius: "20px",
                    padding: "6px 14px",
                    cursor: "pointer",
                    fontSize: "13px",
                  }}
                >
                  Log out
                </button>
              </>
            ) : (
              <Link
                href="/login"
                style={{
                  backgroundColor: "#1DA1F2",
                  color: "#fff",
                  textDecoration: "none",
                  borderRadius: "20px",
                  padding: "6px 16px",
                  fontWeight: "bold",
                }}
              >
                Log in / Register
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Animated "Thank You Redi" Banner */}
      <RediBanner />
    </header>
  );
}
