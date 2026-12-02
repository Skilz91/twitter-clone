// components/RightSidebar.tsx
"use client";

export default function RightSidebar() {
  const suggestions = [
    { name: "Elon Musk", handle: "@elonmusk", badge: "✓" },
    { name: "ReDI School", handle: "@redischool", badge: "✓" },
    { name: "Next.js", handle: "@nextjs", badge: "✓" },
  ];

  const trends = [
    { category: "Technology · Trending", topic: "#NextJS16", posts: "14.2K posts" },
    { category: "Education · Hamburg", topic: "ReDI Demo Day", posts: "8,940 posts" },
    { category: "Space · Trending", topic: "SpaceX Starship", posts: "52.1K posts" },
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
      {/* You Might Like Card */}
      <div
        style={{
          backgroundColor: "#f8fafc",
          border: "1px solid #e2e8f0",
          borderRadius: "16px",
          padding: "16px",
        }}
      >
        <h3 style={{ margin: "0 0 14px 0", fontSize: "17px", fontWeight: "800" }}>
          You might like
        </h3>
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          {suggestions.map((person) => (
            <div
              key={person.handle}
              style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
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
                  }}
                >
                  {person.name[0]}
                </div>
                <div>
                  <div style={{ fontSize: "14px", fontWeight: "700" }}>
                    {person.name}{" "}
                    <span style={{ color: "#1DA1F2", fontSize: "12px" }}>{person.badge}</span>
                  </div>
                  <div style={{ fontSize: "12px", color: "#64748b" }}>{person.handle}</div>
                </div>
              </div>
              <button
                type="button"
                style={{
                  backgroundColor: "#0f172a",
                  color: "#fff",
                  border: "none",
                  borderRadius: "20px",
                  padding: "6px 14px",
                  fontSize: "12px",
                  fontWeight: "700",
                  cursor: "pointer",
                }}
              >
                Follow
              </button>
            </div>
          ))}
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
