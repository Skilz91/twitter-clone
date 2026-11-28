// context/LikesContext.tsx
"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useAuth } from "./AuthContext";

interface LikesContextType {
  likedIds: string[];
  toggleLike: (tweetId: string) => Promise<boolean>;
}

const LikesContext = createContext<LikesContextType | null>(null);

export function LikesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [likedIds, setLikedIds] = useState<string[]>([]);

  // Fetch liked tweet IDs from the server only when a user is logged in
  useEffect(() => {
    if (!user) return;

    let ignore = false;
    async function loadLikes() {
      const res = await fetch("/api/likes");
      if (res.ok && !ignore) {
        const data = await res.json();
        setLikedIds(data.likedIds || []);
      }
    }
    loadLikes();

    return () => {
      ignore = true;
    };
  }, [user]);

  // Derive active likes during render (no synchronous setState inside useEffect needed)
  const activeLikedIds = user ? likedIds : [];

  const toggleLike = async (tweetId: string): Promise<boolean> => {
    if (!user) return false;

    const alreadyLiked = activeLikedIds.includes(tweetId);

    // 1. Update UI immediately (optimistic update)
    setLikedIds((prev) =>
      alreadyLiked ? prev.filter((id) => id !== tweetId) : [...prev, tweetId]
    );

    // 2. Tell the server to update MongoDB
    const res = await fetch(`/api/tweets/${tweetId}/like`, { method: "POST" });

    // 3. Roll back UI if the server failed
    if (!res.ok) {
      setLikedIds((prev) =>
        alreadyLiked ? [...prev, tweetId] : prev.filter((id) => id !== tweetId)
      );
      return false;
    }

    return true;
  };

  return (
    <LikesContext.Provider value={{ likedIds: activeLikedIds, toggleLike }}>
      {children}
    </LikesContext.Provider>
  );
}

export function useLikes() {
  const ctx = useContext(LikesContext);
  if (!ctx) throw new Error("useLikes must be used inside LikesProvider");
  return ctx;
}
