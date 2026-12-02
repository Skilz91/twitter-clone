// app/login/page.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const { login, register } = useAuth();
  const router = useRouter();

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const result = isRegisterMode
      ? await register(username, password)
      : await login(username, password);

    if (result.error) {
      setError(result.error);
    } else {
      router.push("/");
      router.refresh();
    }
  };

  return (
    <main style={{ maxWidth: "400px", margin: "40px auto", padding: "20px" }}>
      <h1 style={{ marginTop: 0 }}>
        {isRegisterMode ? "Create an Account" : "Log in to Twitter Clone"}
      </h1>

      {error && (
        <div style={{ backgroundColor: "#fee2e2", color: "#dc2626", padding: "10px", borderRadius: "6px", marginBottom: "15px", fontSize: "14px" }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          style={{ padding: "10px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "15px" }}
        />
        <input
          type="password"
          placeholder="Password (min 4 characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{ padding: "10px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "15px" }}
        />
        <button
          type="submit"
          style={{
            backgroundColor: "#1DA1F2",
            color: "#fff",
            border: "none",
            borderRadius: "20px",
            padding: "10px",
            fontWeight: "bold",
            cursor: "pointer",
            fontSize: "15px",
          }}
        >
          {isRegisterMode ? "Register" : "Log in"}
        </button>
      </form>

      <p style={{ marginTop: "20px", fontSize: "14px", color: "#555" }}>
        {isRegisterMode ? "Already have an account?" : "Don't have an account?"}{" "}
        <button
          type="button"
          onClick={() => {
            setIsRegisterMode(!isRegisterMode);
            setError("");
          }}
          style={{ background: "none", border: "none", color: "#1DA1F2", cursor: "pointer", fontWeight: "bold", padding: 0 }}
        >
          {isRegisterMode ? "Log in" : "Register"}
        </button>
      </p>
    </main>
  );
}
