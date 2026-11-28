// app/providers.tsx
"use client";

import { ReactNode } from "react";
import { AuthProvider } from "@/context/AuthContext";
import { LikesProvider } from "@/context/LikesContext";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <LikesProvider>{children}</LikesProvider>
    </AuthProvider>
  );
}
