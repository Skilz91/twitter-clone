// app/profile/page.tsx
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  // Client-side guard: redirect to /login if not logged in
  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return <main style={{ padding: "20px" }}>Loading profile...</main>;
  }

  return (
    <main style={{ padding: "20px" }}>
      <h1 style={{ borderBottom: "1px solid #ddd", paddingBottom: "15px", marginTop: 0 }}>
        👤 Profile
      </h1>
      <div style={{ border: "1px solid #ddd", padding: "20px", borderRadius: "8px", marginTop: "15px" }}>
        <p style={{ margin: "0 0 10px 0", fontSize: "18px" }}>
          <strong>Username:</strong> @{user.username}
        </p>
        <p style={{ margin: 0, color: "#666", fontSize: "14px" }}>
          <strong>User ID:</strong> {user.userId}
        </p>
      </div>
    </main>
  );
}
