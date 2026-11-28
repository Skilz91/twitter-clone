// app/page.tsx
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import TweetCard from "@/components/TweetCard";
import { useAuth } from "@/context/AuthContext";

interface Tweet {
  id: string;
  title: string;
  body: string;
  imageUrl?: string;
  tags: string[];
  author?: string;
  authorId?: string;
  reactions: { likes: number; dislikes: number };
  views: number;
}

const EMOJIS = ["😀", "😂", "🔥", "🚀", "❤️", "👍", "🎉", "💡", "👀", "🙌"];

export default function HomePage() {
  const { user, loading } = useAuth();
  const [tweets, setTweets] = useState<Tweet[]>([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [tagsInput, setTagsInput] = useState("");

  useEffect(() => {
    async function loadTweets() {
      const res = await fetch("/api/tweets");
      if (res.ok) {
        const data = await res.json();
        setTweets(data);
      }
    }
    loadTweets();
  }, []);

  // Append clicked emoji to the tweet message
  const handleAddEmoji = (emoji: string) => {
    setBody((prev) => prev + emoji);
  };

  const handleAddTweet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;

    const parsedTags = tagsInput
      .split(",")
      .map((tag) => tag.trim())
      .filter((tag) => tag !== "");

    const res = await fetch("/api/tweets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, body, imageUrl, tags: parsedTags }),
    });

    if (res.ok) {
      const savedTweet = await res.json();
      setTweets([savedTweet, ...tweets]);
      setTitle("");
      setBody("");
      setImageUrl("");
      setTagsInput("");
    }
  };

  const handleDeleteTweet = (deletedId: string) => {
    setTweets((prev) => prev.filter((t) => t.id !== deletedId));
  };

  return (
    <main style={{ padding: "20px" }}>
      <h1 style={{ paddingBottom: "15px", borderBottom: "1px solid #ddd", marginTop: 0 }}>
        📝 Latest Tweets
      </h1>

      {!loading && (
        user ? (
          <form
            onSubmit={handleAddTweet}
            style={{
              border: "1px solid #ddd",
              padding: "15px",
              margin: "15px",
              borderRadius: "8px",
              backgroundColor: "#f8fafc",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
            }}
          >
            <div style={{ fontSize: "13px", color: "#555" }}>
              Posting as <strong>@{user.username}</strong>
            </div>
            <input
              type="text"
              placeholder="Tweet title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              style={{ padding: "10px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "15px" }}
            />
            <textarea
              placeholder="What's happening?"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
              rows={3}
              style={{ padding: "10px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "15px", fontFamily: "inherit" }}
            />

            {/* Quick Emoji Picker Bar */}
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
              <span style={{ fontSize: "12px", color: "#666" }}>Add emoji:</span>
              {EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => handleAddEmoji(emoji)}
                  style={{
                    backgroundColor: "#fff",
                    border: "1px solid #ddd",
                    borderRadius: "6px",
                    padding: "4px 8px",
                    cursor: "pointer",
                    fontSize: "16px",
                  }}
                >
                  {emoji}
                </button>
              ))}
            </div>

            {/* Optional Image URL Input */}
            <input
              type="url"
              placeholder="Optional Image or Video URL (Image, YouTube, or .mp4)"

              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              style={{ padding: "10px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "14px" }}
            />

            <input
              type="text"
              placeholder="Tags separated by commas (e.g. nextjs, coding)"
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              style={{ padding: "10px", borderRadius: "6px", border: "1px solid #ccc", fontSize: "14px" }}
            />
            <button
              type="submit"
              style={{
                alignSelf: "flex-end",
                backgroundColor: "#1DA1F2",
                color: "#fff",
                border: "none",
                borderRadius: "20px",
                padding: "10px 20px",
                fontWeight: "bold",
                cursor: "pointer",
                fontSize: "15px",
              }}
            >
              Post Tweet
            </button>
          </form>
        ) : (
          <div style={{ margin: "15px", padding: "15px", border: "1px solid #ddd", borderRadius: "8px", backgroundColor: "#f8fafc", textAlign: "center" }}>
            <Link href="/login" style={{ color: "#1DA1F2", fontWeight: "bold", textDecoration: "none" }}>
              Log in or Register
            </Link>{" "}
            to post a new tweet!
          </div>
        )
      )}

      <div>
        {tweets.map((tweet) => (
          <TweetCard key={tweet.id} tweet={tweet} onDelete={handleDeleteTweet} />
        ))}
      </div>
    </main>
  );
}
