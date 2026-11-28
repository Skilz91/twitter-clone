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

  // Load the logged-in user's liked tweet IDs whenever they log in or out
  useEffect(() => {
    if (!user) {
      setLikedIds([]);
      return;
    }

    async function loadLikes() {
      const res = await fetch("/api/likes");
      if (res.ok) {
        const data = await res.json();
        setLikedIds(data.likedIds || []);
      }
    }
    loadLikes();
  }, [user]);

  const toggleLike = async (tweetId: string): Promise<boolean> => {
    if (!user) return false;

    const alreadyLiked = likedIds.includes(tweetId);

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
    <LikesContext.Provider value={{ likedIds, toggleLike }}>
      {children}
    </LikesContext.Provider>
  );
}

export function useLikes() {
  const ctx = useContext(LikesContext);
  if (!ctx) throw new Error("useLikes must be used inside LikesProvider");
  return ctx;
}
