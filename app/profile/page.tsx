// app/profile/page.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useLikes } from "@/context/LikesContext";

interface UserTweet {
  id: string;
  title: string;
  body: string;
  imageUrl?: string;
  authorId?: string;
  createdAt?: string;
  reactions: { likes: number; dislikes: number };
}

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const { likedIds, toggleLike } = useLikes();
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("");
  const [editing, setEditing] = useState(false);
  const [tweets, setTweets] = useState<UserTweet[]>([]);

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (!user) return;
    fetch("/api/profile")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        setName(d?.displayName || user.username);
        setAvatar(d?.avatarUrl || "");
      });

    fetch("/api/tweets")
      .then((r) => (r.ok ? r.json() : []))
      .then((all: UserTweet[]) =>
        setTweets(all.filter((t) => t.authorId === user.userId))
      );
  }, [user]);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = 200;
        c.height = 200;
        c.getContext("2d")?.drawImage(img, 0, 0, 200, 200);
        setAvatar(c.toDataURL("image/jpeg", 0.85));
      };
      img.src = String(ev.target?.result || "");
    };
    reader.readAsDataURL(file);
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ displayName: name, avatarUrl: avatar }),
    });
    if (res.ok) setEditing(false);
  };

  const handleLike = async (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    const liked = likedIds.includes(id);
    setTweets((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, reactions: { ...t.reactions, likes: (t.reactions?.likes || 0) + (liked ? -1 : 1) } }
          : t
      )
    );
    await toggleLike(id);
  };

  if (loading || !user) return <main style={{ padding: 30 }}>Loading...</main>;

  return (
    <main style={{ backgroundColor: "#eef6fd", minHeight: "100vh", padding: "20px 24px 40px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 48 }}>
        <span style={{ fontSize: 22, fontWeight: 800, color: "#0a2540" }}>Let&apos;s Tweet</span>
        <div style={{ display: "flex", gap: 18, fontSize: 14, fontWeight: 600 }}>
          <Link href="/" style={{ color: "#0a2540", textDecoration: "none" }}>Home</Link>
          <Link href="/" style={{ color: "#0a2540", textDecoration: "none" }}>Explore</Link>
          <Link href="/" style={{ color: "#0a2540", textDecoration: "none" }}>Post a Tweet</Link>
        </div>
      </div>

      <div style={{ position: "relative", backgroundColor: "#fff", borderRadius: 16, padding: "64px 24px 28px", textAlign: "center", boxShadow: "0 4px 16px rgba(10,37,64,0.06)" }}>
        <div
          onClick={() => setEditing(true)}
          title="Click to add or change photo"
          style={{
            width: 104,
            height: 104,
            borderRadius: "50%",
            backgroundColor: "#073763",
            position: "absolute",
            top: -52,
            left: "50%",
            transform: "translateX(-50%)",
            cursor: "pointer",
            overflow: "hidden",
            border: "4px solid #eef6fd",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#fff",
            fontSize: 12,
            fontWeight: 600,
          }}
        >
          {avatar ? (
            <img src={avatar} alt={name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <span>+ Add Photo</span>
          )}
        </div>

        <h1 style={{ margin: "0 0 8px", fontSize: 24, fontWeight: 800, color: "#0a2540" }}>My Profile</h1>
        <div style={{ fontSize: 20, fontWeight: 700, color: "#0a2540", marginBottom: 4 }}>{name || user.username}</div>
        <div style={{ fontSize: 15, color: "#425466", marginBottom: 20 }}>@{user.username}</div>

        {!editing ? (
          <button
            onClick={() => setEditing(true)}
            style={{ backgroundColor: "#0b7dda", color: "#fff", border: "none", borderRadius: 8, padding: "10px 28px", fontSize: 15, fontWeight: 600, cursor: "pointer" }}
          >
            Edit Profile
          </button>
        ) : (
          <form onSubmit={saveProfile} style={{ maxWidth: 340, margin: "0 auto", display: "flex", flexDirection: "column", gap: 10, textAlign: "left" }}>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Display Name"
              style={{ padding: "8px 10px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: 14 }}
            />
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                style={{ backgroundColor: "#e2e8f0", border: "none", borderRadius: 6, padding: "8px 12px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}
              >
                📷 Upload
              </button>
              <input
                type="text"
                value={avatar}
                onChange={(e) => setAvatar(e.target.value)}
                placeholder="or paste image URL..."
                style={{ flex: 1, padding: "8px 10px", borderRadius: 6, border: "1px solid #cbd5e1", fontSize: 13 }}
              />
              <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} style={{ display: "none" }} />
            </div>
            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button type="button" onClick={() => setEditing(false)} style={{ padding: "7px 14px", borderRadius: 6, border: "1px solid #cbd5e1", background: "#fff", cursor: "pointer" }}>
                Cancel
              </button>
              <button type="submit" style={{ padding: "7px 16px", borderRadius: 6, border: "none", background: "#0b7dda", color: "#fff", fontWeight: 600, cursor: "pointer" }}>
                Save
              </button>
            </div>
          </form>
        )}
      </div>

      <h2 style={{ margin: "28px 0 14px", fontSize: 20, fontWeight: 800, color: "#0a2540" }}>Tweets</h2>

      {tweets.length === 0 ? (
        <div style={{ backgroundColor: "#fff", borderRadius: 12, padding: 20, color: "#64748b", textAlign: "center" }}>
          No tweets posted yet. Go to Home to post your first tweet!
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {tweets.map((tweet) => {
            const liked = likedIds.includes(tweet.id);
            const dateStr = tweet.createdAt
              ? new Date(tweet.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })
              : "Today";
            return (
              <Link key={tweet.id} href={`/tweet/${tweet.id}`} style={{ textDecoration: "none", color: "inherit" }}>
                <div style={{ backgroundColor: "#fff", borderRadius: 14, padding: 16, display: "flex", gap: 14, boxShadow: "0 2px 10px rgba(10,37,64,0.04)" }}>
                  <div style={{ width: 46, height: 46, borderRadius: "50%", backgroundColor: "#073763", flexShrink: 0, overflow: "hidden" }}>
                    {avatar && <img src={avatar} alt={name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ marginBottom: 4, fontSize: 15 }}>
                      <strong style={{ color: "#0a2540" }}>{name || user.username}</strong>{" "}
                      <span style={{ color: "#64748b", fontSize: 14 }}>{dateStr}</span>
                    </div>
                    <p style={{ margin: "0 0 12px", color: "#1e293b", fontSize: 15 }}>{tweet.body}</p>
                    {tweet.imageUrl && (
                      <img src={tweet.imageUrl} alt={tweet.title} style={{ width: "100%", maxHeight: 220, objectFit: "cover", borderRadius: 10, marginBottom: 12 }} />
                    )}
                    <div style={{ display: "flex", justifyContent: "space-between", maxWidth: 260, color: "#475569", fontSize: 15 }}>
                      <span>💬</span>
                      <span>🔁</span>
                      <button
                        onClick={(e) => handleLike(e, tweet.id)}
                        style={{ background: "none", border: "none", cursor: "pointer", padding: 0, color: liked ? "#e11d48" : "#475569", fontWeight: liked ? "bold" : "normal", fontSize: 15 }}
                      >
                        {liked ? "❤️" : "🤍"} {tweet.reactions?.likes || 0}
                      </button>
                      <span>📤</span>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
}
