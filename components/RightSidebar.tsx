// components/RightSidebar.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

interface SuggestedUser {
  id: string;
  name: string;
  handle: string;
  avatarUrl?: string;
}

const DEFAULT_SUGGESTIONS: SuggestedUser[] = [
  { id: "featured-1", name: "Elon Musk", handle: "@elonmusk" },
  { id: "featured-2", name: "ReDI School", handle: "@redischool" },
  { id: "featured-3", name: "SpaceX", handle: "@spacex" },
];

export default function RightSidebar() {
  const { user } = useAuth();
  const router = useRouter();
  const [following, setFollowing] = useState<string[]>([]);
  const [suggestedUsers, setSuggestedUsers] = useState<SuggestedUser[]>(DEFAULT_SUGGESTIONS);

  useEffect(() => {
    fetch("/api/follow")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return;
        setFollowing(data.following || []);
        if (data.users && data.users.length > 0) {
          // Combine real registered users with featured accounts
          const combined = [...data.users, ...DEFAULT_SUGGESTIONS].slice(0, 4);
          setSuggestedUsers(combined);
        }
      });
  }, [user]);

  const handleToggleFollow = async (handle: string) => {
    if (!user) {
      router.push("/login");
      return;
    }

    const isFollowing = following.includes(handle);
    // Optimistic UI update
    setFollowing((prev) =>
      isFollowing ? prev.filter((h) => h !== handle) : [...prev, handle]
    );

    const res = await fetch("/api/follow", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetHandle: handle }),
    });

    if (res.ok) {
      const data = await res.json();
      setFollowing(data.following || []);
    }
  };

  const trends = [
    { category: "Education · Hamburg", topic: "ReDI Demo Day", posts: "8,940 posts" },
    { category: "Space · Trending", topic: "SpaceX Starship", posts: "52.1K posts" },
    { category: "Web Dev · Community", topic: "#FullStackCapstone", posts: "12.4K posts" },
  ];

  return (
    <aside
      style={{
        width: "280px",
        padding: "16px",
        borderLeft: "1px solid #e5e7eb",
        display: "flex",
        flexDirection: "column",
        gap: "16px",
        flexShrink: 0,
      }}
    >
      {/* Who to Follow Card */}
      <div
        style={{
          backgroundColor: "#f8fafc",
          border: "1px solid #e2e8f0",
          borderRadius: "16px",
          padding: "16px",
        }}
      >
        <h3 style={{ margin: "0 0 14px 0", fontSize: "17px", fontWeight: "800" }}>
          Who to follow
        </h3>
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          {suggestedUsers.map((person) => {
            const isFollowing = following.includes(person.handle);
            return (
              <div
                key={person.handle}
                style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
                  <div
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "50%",
                      backgroundColor: "#0f172a",
                      color: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: "bold",
                      fontSize: "14px",
                      overflow: "hidden",
                      flexShrink: 0,
                    }}
                  >
                    {person.avatarUrl ? (
                      <img src={person.avatarUrl} alt={person.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    ) : (
                      person.name[0].toUpperCase()
                    )}
                  </div>
                  <div style={{ overflow: "hidden" }}>
                    <div style={{ fontSize: "14px", fontWeight: "700", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {person.name} <span style={{ color: "#1DA1F2", fontSize: "12px" }}>✓</span>
                    </div>
                    <div style={{ fontSize: "12px", color: "#64748b", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {person.handle}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleFollow(person.handle)}
                  style={{
                    backgroundColor: isFollowing ? "#e0f2fe" : "#0f172a",
                    color: isFollowing ? "#0284c7" : "#fff",
                    border: isFollowing ? "1px solid #38bdf8" : "none",
                    borderRadius: "20px",
                    padding: "6px 12px",
                    fontSize: "12px",
                    fontWeight: "700",
                    cursor: "pointer",
                    flexShrink: 0,
                  }}
                >
                  {isFollowing ? "Following" : "Follow"}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* What's Happening Card */}
      <div
        style={{
          backgroundColor: "#f8fafc",
          border: "1px solid #e2e8f0",
          borderRadius: "16px",
          padding: "16px",
        }}
      >
        <h3 style={{ margin: "0 0 14px 0", fontSize: "17px", fontWeight: "800" }}>
          What&apos;s happening
        </h3>
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          {trends.map((item) => (
            <div key={item.topic}>
              <div style={{ fontSize: "12px", color: "#64748b" }}>{item.category}</div>
              <div style={{ fontSize: "14px", fontWeight: "700", margin: "2px 0" }}>{item.topic}</div>
              <div style={{ fontSize: "12px", color: "#64748b" }}>{item.posts}</div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
