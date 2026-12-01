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
    authorAvatar?: string;
    authorDisplayName?: string;
    reactions: {
      likes: number;
      dislikes: number;
    };
    views: number;
  };
  onDelete?: (id: string) => void;
}

// Convert YouTube links into embed URLs cleanly without regex
function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    let videoId = "";
    if (parsed.hostname.includes("youtu.be")) {
      videoId = parsed.pathname.slice(1);
    } else if (parsed.hostname.includes("youtube.com")) {
      videoId = parsed.searchParams.get("v") || parsed.pathname.split("/").pop() || "";
    }
    return videoId ? "https://youtube-nocookie.com" + videoId : null;
  } catch {
    return null;
  }
}

export default function TweetCard({ tweet, onDelete }: TweetProps) {
  const { user } = useAuth();
  const { likedIds, toggleLike } = useLikes();
  const router = useRouter();

  const isLiked = likedIds.includes(tweet.id);
  const [likesCount, setLikesCount] = useState(tweet.reactions?.likes || 0);
  const isOwner = Boolean(user && tweet.authorId && user.userId === tweet.authorId);

  const handleLikeClick = async () => {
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

  const handleDeleteClick = async () => {
    const res = await fetch("/api/tweets/" + tweet.id, { method: "DELETE" });
    if (res.ok && onDelete) {
      onDelete(tweet.id);
    }
  };

  const mediaUrl = tweet.imageUrl || "";
  const youtubeEmbedUrl = mediaUrl ? getYouTubeEmbedUrl(mediaUrl) : null;
  const isDirectVideo = /\.(mp4|webm|ogg)(\?.*)?$/i.test(mediaUrl);

  return (
    <div style={{ border: "1px solid #ddd", padding: "15px", margin: "15px", borderRadius: "8px", backgroundColor: "#fff" }}>
      {/* Author Header Row */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div
            style={{
              width: "38px",
              height: "38px",
              borderRadius: "50%",
              backgroundColor: "#073763",
              overflow: "hidden",
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontWeight: "bold",
              fontSize: "14px",
            }}
          >
            {tweet.authorAvatar ? (
              <img
                src={tweet.authorAvatar}
                alt={tweet.authorDisplayName || tweet.author || "User"}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            ) : (
              (tweet.authorDisplayName || tweet.author || "A").toUpperCase()
            )}
          </div>

          <div>
            <div style={{ fontSize: "14px", fontWeight: "bold", color: "#0a2540" }}>
              {tweet.authorDisplayName || tweet.author || "Anonymous"}
            </div>
            <div style={{ fontSize: "12px", color: "#64748b" }}>
              @{tweet.author || "Anonymous"}
            </div>
          </div>
        </div>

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

      {/* Clickable Title & Body linking to /tweet/[id] */}
      <Link href={"/tweet/" + tweet.id} style={{ textDecoration: "none", color: "inherit", display: "block" }}>
        <h3 style={{ margin: "0 0 8px 0" }}>{tweet.title}</h3>
        <p style={{ margin: "0 0 10px 0", color: "#333" }}>{tweet.body}</p>
      </Link>

      {/* Media Player / Image */}
      {mediaUrl && (
        <div style={{ marginBottom: "10px" }}>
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
            <Link href={"/tweet/" + tweet.id}>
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
            </Link>
          )}
        </div>
      )}

      {/* Action Buttons Row */}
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
  );
}
