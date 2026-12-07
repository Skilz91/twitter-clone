// components/TweetCard.tsx
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLikes } from "@/context/LikesContext";

interface CommentItem {
  id: string;
  author: string;
  authorId: string;
  text: string;
}

interface TweetProps {
  tweet: {
    id: string;
    title: string;
    body: string;
    imageUrl?: string;
    tags: string[];
    author?: string;
    authorId?: string;
    authorAvatar?: string;
    authorDisplayName?: string;
    comments?: CommentItem[];
    reactions: { likes: number; dislikes: number };
    views: number;
  };
  onDelete?: (id: string) => void;
}

export default function TweetCard({ tweet, onDelete }: TweetProps) {
  const { user } = useAuth();
  const { likedIds, toggleLike } = useLikes();
  const router = useRouter();

  const isLiked = likedIds.includes(tweet.id);
  const [likesCount, setLikesCount] = useState(tweet.reactions?.likes || 0);
  const [comments, setComments] = useState<CommentItem[]>(tweet.comments || []);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);

  const isOwner = Boolean(user && tweet.authorId && user.userId === tweet.authorId);
  const targetHandle = "@" + (tweet.author || "");

  useEffect(() => {
    if (!user || isOwner || !tweet.author) return;
    let ignore = false;
    fetch("/api/follow")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!ignore && data?.following) {
          setIsFollowing(data.following.includes(targetHandle));
        }
      });
    return () => {
      ignore = true;
    };
  }, [user, isOwner, tweet.author, targetHandle]);

  const handleFollow = async () => {
    if (!user) return router.push("/login");
    const next = !isFollowing;
    setIsFollowing(next);
    const res = await fetch("/api/follow", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetHandle }),
    });
    if (!res.ok) setIsFollowing(!next);
  };

  const handleLike = async () => {
    if (!user) return router.push("/login");
    setLikesCount((prev) => (isLiked ? prev - 1 : prev + 1));
    const ok = await toggleLike(tweet.id);
    if (!ok) setLikesCount((prev) => (isLiked ? prev + 1 : prev - 1));
  };

  const handleDelete = async () => {
    const res = await fetch("/api/tweets/" + tweet.id, { method: "DELETE" });
    if (res.ok && onDelete) onDelete(tweet.id);
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return router.push("/login");
    if (!commentText.trim()) return;
    setSubmitting(true);
    const res = await fetch("/api/tweets/" + tweet.id + "/comment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: commentText }),
    });
    if (res.ok) {
      const data = await res.json();
      setComments(data.comments || []);
      setCommentText("");
      setShowComments(true);
    }
    setSubmitting(false);
  };

  const mediaUrl = tweet.imageUrl || "";
  const isVideo = /\.(mp4|webm|ogg)(\?.*)?$/i.test(mediaUrl);

  return (
    <div style={{ border: "1px solid #ddd", padding: 15, margin: 15, borderRadius: 8, backgroundColor: "#fff" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 38, height: 38, borderRadius: "50%", backgroundColor: "#073763", overflow: "hidden", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: "bold", fontSize: 14 }}>
            {tweet.authorAvatar ? (
              <img src={tweet.authorAvatar} alt={tweet.author || "User"} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              (tweet.authorDisplayName || tweet.author || "A").charAt(0).toUpperCase()
            )}
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: "bold", color: "#0a2540" }}>{tweet.authorDisplayName || tweet.author || "Anonymous"}</div>
            <div style={{ fontSize: 12, color: "#64748b" }}>@{tweet.author || "Anonymous"}</div>
          </div>
        </div>

        {isOwner ? (
          <button onClick={handleDelete} style={{ backgroundColor: "#fee2e2", color: "#dc2626", border: "1px solid #fca5a5", borderRadius: 14, padding: "3px 10px", fontSize: 12, cursor: "pointer" }}>
            🗑️ Delete
          </button>
        ) : (
          tweet.author && (
            <button
              onClick={handleFollow}
              style={{
                backgroundColor: isFollowing ? "#e0f2fe" : "#0f172a",
                color: isFollowing ? "#0284c7" : "#fff",
                border: isFollowing ? "1px solid #38bdf8" : "none",
                borderRadius: 14,
                padding: "4px 12px",
                fontSize: 12,
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              {isFollowing ? "Following" : "+ Follow"}
            </button>
          )
        )}
      </div>

      <Link href={"/tweet/" + tweet.id} style={{ textDecoration: "none", color: "inherit", display: "block" }}>
        <h3 style={{ margin: "0 0 8px" }}>{tweet.title}</h3>
        <p style={{ margin: "0 0 10px", color: "#333" }}>{tweet.body}</p>
      </Link>

      {mediaUrl && (
        <div style={{ marginBottom: 10 }}>
          {isVideo ? (
            <video src={mediaUrl} controls style={{ width: "100%", maxHeight: 320, borderRadius: 8, backgroundColor: "#000" }} />
          ) : (
            <Link href={"/tweet/" + tweet.id}>
              <img src={mediaUrl} alt={tweet.title} style={{ width: "100%", maxHeight: 320, objectFit: "cover", borderRadius: 8 }} />
            </Link>
          )}
        </div>
      )}

      <div style={{ display: "flex", alignItems: "center", gap: 15, margin: "0 0 8px", fontSize: 14, color: "#666" }}>
        <button
          onClick={handleLike}
          style={{
            backgroundColor: isLiked ? "#e0f2fe" : "#f3f4f6",
            color: isLiked ? "#0284c7" : "#333",
            border: isLiked ? "1px solid #38bdf8" : "1px solid #ddd",
            borderRadius: 20,
            padding: "4px 12px",
            cursor: "pointer",
            fontWeight: isLiked ? "bold" : "normal",
          }}
        >
          👍 {likesCount}
        </button>

        <button onClick={() => setShowComments(!showComments)} style={{ backgroundColor: "#f3f4f6", color: "#333", border: "1px solid #ddd", borderRadius: 20, padding: "4px 12px", cursor: "pointer" }}>
          💬 {comments.length}
        </button>

        <span>👁️ {tweet.views || 1}</span>
      </div>

      <p style={{ margin: "0 0 8px", color: "#1DA1F2", fontSize: 14 }}>Tags: {tweet.tags?.join(", ")}</p>

      {(showComments || comments.length > 0) && (
        <div style={{ marginTop: 10, paddingTop: 10, borderTop: "1px solid #eee" }}>
          {comments.map((c) => (
            <div key={c.id} style={{ backgroundColor: "#f8fafc", padding: "8px 12px", borderRadius: 8, marginBottom: 6, fontSize: 13 }}>
              <strong style={{ color: "#0a2540" }}>@{c.author}: </strong>
              <span style={{ color: "#334155" }}>{c.text}</span>
            </div>
          ))}

          <form onSubmit={handleComment} style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <input
              type="text"
              placeholder={user ? "Write a comment..." : "Log in to comment..."}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              style={{ flex: 1, padding: "7px 12px", borderRadius: 18, border: "1px solid #cbd5e1", fontSize: 13 }}
            />
            <button type="submit" disabled={submitting} style={{ backgroundColor: "#1DA1F2", color: "#fff", border: "none", borderRadius: 18, padding: "6px 14px", fontSize: 13, fontWeight: "bold", cursor: "pointer" }}>
              Reply
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
