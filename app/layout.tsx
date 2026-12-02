// app/layout.tsx
import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import RightSidebar from "@/components/RightSidebar";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "Twitter Clone",
  description: "Next.js Twitter Clone",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body style={{ fontFamily: "system-ui, sans-serif", margin: 0, padding: 0, backgroundColor: "#f1f5f9" }}>
        <Providers>
          <Header />
          <div
            style={{
              maxWidth: "1180px",
              margin: "0 auto",
              display: "flex",
              backgroundColor: "#fff",
              minHeight: "100vh",
              boxShadow: "0 0 20px rgba(0,0,0,0.03)",
            }}
          >
            <Sidebar />
            <div style={{ flex: 1, minWidth: 0 }}>{children}</div>
            <RightSidebar />
          </div>
        </Providers>
      </body>
    </html>
  );
}
