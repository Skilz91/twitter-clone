// components/TweetCard.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLikes } from "@/context/LikesContext";

interface TweetProps {
  tweet: {
    id: string;
    title: string;
    body: string;
    imageUrl?: string;
    tags: string[];
    author?: string;
    authorId?: string;
    reactions: {
      likes: number;
      dislikes: number;
    };
    views: number;
  };
  onDelete?: (id: string) => void;
}

// Helper to convert YouTube links (://youtube.com... or youtu.be/...) into embeddable URLs
function getYouTubeEmbedUrl(url: string): string | null {
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? `https://youtube.com{match[1]}` : null;
}

export default function TweetCard({ tweet, onDelete }: TweetProps) {
  const { user } = useAuth();
  const { likedIds, toggleLike } = useLikes();
  const router = useRouter();

  const isLiked = likedIds.includes(tweet.id);
  const [likesCount, setLikesCount] = useState(tweet.reactions?.likes || 0);
  const isOwner = Boolean(user && tweet.authorId && user.userId === tweet.authorId);

  const handleLikeClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!user) {
      router.push("/login");
      return;
    }

    setLikesCount((prev) => (isLiked ? prev - 1 : prev + 1));
    const success = await toggleLike(tweet.id);
    if (!success) {
      setLikesCount((prev) => (isLiked ? prev + 1 : prev - 1));
    }
  };

  const handleDeleteClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    const res = await fetch(`/api/tweets/${tweet.id}`, { method: "DELETE" });
    if (res.ok && onDelete) {
      onDelete(tweet.id);
    }
  };

  // Detect what kind of media URL was pasted
  const mediaUrl = tweet.imageUrl || "";
  const youtubeEmbedUrl = mediaUrl ? getYouTubeEmbedUrl(mediaUrl) : null;
  const isDirectVideo = /\.(mp4|webm|ogg)(\?.*)?$/i.test(mediaUrl);

  return (
    <Link href={`/tweet/${tweet.id}`} style={{ textDecoration: "none", color: "inherit" }}>
      <div style={{ border: "1px solid #ddd", padding: "15px", margin: "15px", borderRadius: "8px", cursor: "pointer" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
          <span style={{ fontSize: "13px", fontWeight: "bold", color: "#555" }}>
            @{tweet.author || "Anonymous"}
          </span>

          {isOwner && (
            <button
              onClick={handleDeleteClick}
              style={{
                backgroundColor: "#fee2e2",
                color: "#dc2626",
                border: "1px solid #fca5a5",
                borderRadius: "14px",
                padding: "3px 10px",
                fontSize: "12px",
                cursor: "pointer",
              }}
            >
              🗑️ Delete
            </button>
          )}
        </div>

        <h3 style={{ margin: "0 0 8px 0" }}>{tweet.title}</h3>
        <p style={{ margin: "0 0 10px 0", color: "#333" }}>{tweet.body}</p>

        {/* Render YouTube Video, Direct MP4 Video, or Image */}
        {mediaUrl && (
          <div onClick={(e) => e.preventDefault()} style={{ marginBottom: "10px" }}>
            {youtubeEmbedUrl ? (
              <iframe
                src={youtubeEmbedUrl}
                title={tweet.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{
                  width: "100%",
                  height: "315px",
                  borderRadius: "8px",
                  border: "1px solid #eee",
                }}
              />
            ) : isDirectVideo ? (
              <video
                src={mediaUrl}
                controls
                style={{
                  width: "100%",
                  maxHeight: "320px",
                  borderRadius: "8px",
                  border: "1px solid #eee",
                  backgroundColor: "#000",
                }}
              />
            ) : (
              <img
                src={mediaUrl}
                alt={tweet.title}
                style={{
                  width: "100%",
                  maxHeight: "320px",
                  objectFit: "cover",
                  borderRadius: "8px",
                  border: "1px solid #eee",
                }}
              />
            )}
          </div>
        )}

        <div style={{ display: "flex", alignItems: "center", gap: "15px", margin: "0 0 8px 0", fontSize: "14px", color: "#666" }}>
          <button
            onClick={handleLikeClick}
            style={{
              backgroundColor: isLiked ? "#e0f2fe" : "#f3f4f6",
              color: isLiked ? "#0284c7" : "#333",
              border: isLiked ? "1px solid #38bdf8" : "1px solid #ddd",
              borderRadius: "20px",
              padding: "4px 12px",
              cursor: "pointer",
              fontWeight: isLiked ? "bold" : "normal",
            }}
          >
            👍 {likesCount}
          </button>

          <span>👁️ {tweet.views || 1}</span>
        </div>

        <p style={{ margin: 0, color: "#1DA1F2", fontSize: "14px" }}>
          Tags: {tweet.tags?.join(", ")}
        </p>
      </div>
    </Link>
  );
}
