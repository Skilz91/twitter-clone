// components/WeatherOverlay.tsx
"use client";

import { useEffect, useRef } from "react";

interface WeatherOverlayProps {
  mode: "none" | "rain" | "snow";
}

export default function WeatherOverlay({ mode }: WeatherOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (mode === "none") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    let frameId = 0;

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const count = mode === "rain" ? 150 : 110;
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      speedY: mode === "rain" ? 9 + Math.random() * 6 : 1.2 + Math.random() * 2,
      speedX: mode === "rain" ? -1.5 : -0.6 + Math.random() * 1.2,
      size: mode === "rain" ? 12 + Math.random() * 8 : 2.5 + Math.random() * 4,
    }));

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      if (mode === "rain") {
        ctx.strokeStyle = "rgba(125, 211, 252, 0.75)";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (const p of particles) {
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.speedX, p.y + p.size);
          p.x += p.speedX;
          p.y += p.speedY;
          if (p.y > height) {
            p.y = -20;
            p.x = Math.random() * width;
          }
        }
        ctx.stroke();
      } else {
        ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
        for (const p of particles) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          p.x += p.speedX;
          p.y += p.speedY;
          if (p.y > height) {
            p.y = -10;
            p.x = Math.random() * width;
          }
          if (p.x > width) p.x = 0;
          if (p.x < 0) p.x = width;
        }
      }

      frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(frameId);
    };
  }, [mode]);

  if (mode === "none") return null;

  const greeting = "Merry Christmas!";

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        pointerEvents: "none",
        zIndex: 9999,
      }}
    >
      <canvas ref={canvasRef} style={{ display: "block", width: "100%", height: "100%" }} />

      {/* Bold Borderless Red & White Merry Christmas with Santa Cap */}
      {mode === "snow" && (
        <div
          style={{
            position: "fixed",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            textAlign: "center",
            whiteSpace: "nowrap",
          }}
        >
          <div style={{ position: "relative", display: "inline-block" }}>
            {/* Santa Cap perched right on top of the "M" */}
            <svg
              width="78"
              height="78"
              viewBox="0 0 64 64"
              style={{
                position: "absolute",
                top: "-44px",
                left: "-26px",
                transform: "rotate(-20deg)",
                filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.4))",
              }}
            >
              <path d="M12 46 C16 18, 44 10, 54 26 L44 46 Z" fill="#dc2626" />
              <circle cx="55" cy="26" r="6" fill="#ffffff" />
              <rect x="8" y="42" width="40" height="10" rx="5" fill="#ffffff" />
            </svg>

            {/* Large Alternating Red & White Bold Text */}
            <div
              style={{
                fontSize: "64px",
                fontWeight: "900",
                letterSpacing: "2px",
                lineHeight: 1.1,
                textShadow: "0 4px 14px rgba(0, 0, 0, 0.55), 0 0 2px rgba(0, 0, 0, 0.8)",
              }}
            >
              {greeting.split("").map((char, idx) => (
  <span
    key={idx}
    className={idx % 2 === 0 ? "christmas-red" : ""}
    style={{
      color: idx % 2 === 0 ? "#ef4444" : "#ffffff",
    }}
  >
    {char}
  </span>
))}

            </div>
          </div>
        </div>
      )}
    </div>
  );
}
