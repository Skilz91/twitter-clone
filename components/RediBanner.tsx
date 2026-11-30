// components/RediBanner.tsx
"use client";

import { useEffect, useRef } from "react";

export default function RediBanner() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let frameId = 0;
    const dpr = window.devicePixelRatio || 1;
    const startTime = performance.now();

    const resize = () => {
      if (!canvas.parentElement) return;
      const rect = canvas.parentElement.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    window.addEventListener("resize", resize);
    resize();

    const drawCloud = (x: number, y: number, s: number) => {
      ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
      ctx.beginPath();
      ctx.arc(x, y, 8 * s, 0, Math.PI * 2);
      ctx.arc(x + 8 * s, y - 3 * s, 10 * s, 0, Math.PI * 2);
      ctx.arc(x + 17 * s, y, 7.5 * s, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawBillboard = (bx: number, groundY: number) => {
      const w = 128;
      const h = 44;
      const postH = 16;
      const x = bx - w / 2;
      const y = groundY - postH - h;

      // Posts
      ctx.fillStyle = "#5d4037";
      ctx.fillRect(bx - 34, groundY - postH - 2, 7, postH + 2);
      ctx.fillRect(bx + 27, groundY - postH - 2, 7, postH + 2);

      // Frame & Board
      ctx.fillStyle = "#37474f";
      ctx.beginPath();
      ctx.roundRect(x - 4, y - 4, w + 8, h + 8, 5);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, 3);
      ctx.fill();

      ctx.strokeStyle = "#cfd8dc";
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);

      // Text
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#1e293b";
      ctx.font = 'bold 13px "Segoe UI", Arial, sans-serif';
      ctx.fillText("Thank You", bx, y + 15);

      ctx.fillStyle = "#d32f2f";
      ctx.font = 'bold 16px "Segoe UI", Arial, sans-serif';
      ctx.fillText("Redi", bx, y + 32);
    };

    const drawLeg = (hipY: number, phase: number, walking: boolean, pants: string, shoe: string) => {
      const thighAngle = walking ? Math.sin(phase) * 0.5 : 0.03;
      const lift = walking ? Math.max(0, Math.cos(phase)) : 0;
      const kneeAngle = walking ? lift * 0.75 + 0.08 : 0.04;
      const ankleAngle = walking ? -thighAngle * 0.5 - lift * 0.25 : 0;

      ctx.save();
      ctx.translate(0, hipY);
      ctx.rotate(thighAngle);
      ctx.strokeStyle = pants;
      ctx.lineWidth = 5;
      ctx.lineCap = "round";

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 10);
      ctx.stroke();

      ctx.translate(0, 10);
      ctx.rotate(kneeAngle);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 9.5);
      ctx.stroke();

      ctx.translate(0, 9.5);
      ctx.rotate(ankleAngle);
      ctx.fillStyle = shoe;
      ctx.beginPath();
      ctx.roundRect(-2.5, -1.5, 8.5, 3.8, 2);
      ctx.fill();
      ctx.restore();
    };

    const drawWalkArm = (shoulderY: number, phase: number, skin: string, shirt: string) => {
      const shoulderAngle = Math.sin(phase) * 0.45;
      const elbowFlex = -0.35 - Math.max(0, -Math.sin(phase)) * 0.35;

      ctx.save();
      ctx.translate(0, shoulderY);
      ctx.rotate(shoulderAngle);
      ctx.strokeStyle = shirt;
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 8);
      ctx.stroke();

      ctx.translate(0, 8);
      ctx.rotate(elbowFlex);
      ctx.strokeStyle = skin;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 7.5);
      ctx.stroke();
      ctx.restore();
    };

    const drawClapArm = (sx: number, sy: number, hx: number, hy: number, dy: number, skin: string, shirt: string) => {
      const ex = sx + 4.5;
      const ey = sy + 5.5 + dy * 0.3;

      ctx.strokeStyle = shirt;
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      ctx.strokeStyle = skin;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(hx, hy + dy);
      ctx.stroke();

      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.arc(hx, hy + dy, 2.3, 0, Math.PI * 2);
      ctx.fill();
    };

    const drawBoy = (x: number, groundY: number, walking: boolean, t: number) => {
      const skin = "#9c6343";
      const skinDark = "#824f33";
      const shirt = "#1976d2";
      const phase = t * 8.5;
      const bob = walking ? Math.abs(Math.sin(phase)) * 1.8 : Math.abs(Math.sin(t * 7)) * 1.3;
      const hipY = groundY - 19 - bob;
      const shoulderY = hipY - 17;
      const headY = shoulderY - 9.5;

      ctx.save();
      ctx.translate(x, 0);

      // Back leg & arm
      drawLeg(hipY, phase + Math.PI, walking, "#1c2529", "#cfd8dc");
      if (walking) drawWalkArm(shoulderY + 2.5, phase, skinDark, "#1565c0");

      // Torso
      ctx.save();
      ctx.translate(0, hipY);
      ctx.rotate(walking ? 0.06 : 0);
      ctx.fillStyle = shirt;
      ctx.beginPath();
      ctx.roundRect(-5.5, -17, 11, 18.5, 3.5);
      ctx.fill();
      ctx.restore();

      // Front leg
      drawLeg(hipY, phase, walking, "#263238", "#eceff1");

      // Neck & Head
      ctx.fillStyle = skinDark;
      ctx.fillRect(-2, shoulderY - 3, 4, 4);
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.arc(0.5, headY, 7.5, 0, Math.PI * 2);
      ctx.fill();

      // Hair
      ctx.fillStyle = "#1f1613";
      ctx.beginPath();
      ctx.arc(0, headY - 2, 7.8, Math.PI * 0.92, Math.PI * 2.08);
      ctx.fill();
      for (let a = Math.PI * 0.95; a <= Math.PI * 2.05; a += 0.32) {
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 7.2, headY - 2 + Math.sin(a) * 7.2, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Eye & Smile
      ctx.fillStyle = "#111";
      ctx.beginPath();
      ctx.arc(4, headY - 0.5, 1.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#3e2723";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(3.5, headY + 2, 2.6, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();

      // Front arm or Clapping hands
      if (walking) {
        drawWalkArm(shoulderY + 2.5, phase + Math.PI, skin, shirt);
      } else {
        const gap = Math.max(0, Math.sin(t * 11)) * 6;
        drawClapArm(-1.2, shoulderY + 3, 9.5 + gap * 0.35, headY + 1.5, -gap * 0.3, skinDark, shirt);
        drawClapArm(1.2, shoulderY + 3, 9.5 + gap * 0.35, headY + 1.5, gap * 0.3, skin, shirt);

        if (gap < 1.0) {
          ctx.strokeStyle = "rgba(255, 255, 255, 0.95)";
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(8, headY - 5.5);
          ctx.lineTo(5.5, headY - 8.5);
          ctx.moveTo(12, headY - 6);
          ctx.lineTo(13.5, headY - 9.5);
          ctx.moveTo(15, headY - 3.5);
          ctx.lineTo(18.5, headY - 5.5);
          ctx.stroke();
        }
      }

      ctx.restore();
    };

    const animate = (now: number) => {
      const elapsed = (now - startTime) % 10000;
      const progress = elapsed / 10000;
      const t = elapsed / 1000;

      ctx.clearRect(0, 0, width, height);
      const groundY = height * 0.8;

      drawCloud(((width * 0.15 + t * 12) % (width + 80)) - 40, 15, 0.85);
      drawCloud(((width * 0.55 + t * 8) % (width + 80)) - 40, 12, 1.0);
      drawCloud(((width * 0.85 + t * 10) % (width + 80)) - 40, 18, 0.75);

      const billboardX = width * 0.66;
      drawBillboard(billboardX, groundY);

      const startX = -15;
      const stopX = billboardX - 88;
      const walking = progress < 0.42;
      const boyX = walking
        ? startX + (stopX - startX) * (1 - Math.pow(1 - progress / 0.42, 1.6))
        : stopX;

      drawBoy(boyX, groundY, walking, t);
      frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <div
      style={{
        maxWidth: "900px",
        width: "100%",
        margin: "0 auto",
        height: "85px",
        position: "relative",
        overflow: "hidden",
        borderRadius: "8px 8px 0 0",
        background: "linear-gradient(180deg, #6ec6ff 0%, #b3e5fc 80%, #558b2f 80%, #7cb342 100%)",
        borderTop: "1px solid #e5e7eb",
      }}
    >
      <canvas ref={canvasRef} style={{ display: "block", width: "100%", height: "100%" }} />
    </div>
  );
}
