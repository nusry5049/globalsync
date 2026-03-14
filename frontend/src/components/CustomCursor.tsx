"use client";

import { useEffect, useState } from "react";

export default function CustomCursor() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [delayedPos, setDelayedPos] = useState({ x: 0, y: 0 });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener("mousemove", handleMouseMove);

    let animationFrameId: number;
    const updateDelayedPos = () => {
      setDelayedPos((prev) => ({
        x: prev.x + (mousePos.x - prev.x) * 0.15,
        y: prev.y + (mousePos.y - prev.y) * 0.15,
      }));
      animationFrameId = requestAnimationFrame(updateDelayedPos);
    };
    animationFrameId = requestAnimationFrame(updateDelayedPos);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, [mousePos]);

  if (!mounted) return null;

  return (
    <>
      <div 
        className="custom-cursor-dot" 
        style={{ left: `${mousePos.x}px`, top: `${mousePos.y}px` }}
      />
      <div 
        className="custom-cursor-ring" 
        style={{ left: `${delayedPos.x}px`, top: `${delayedPos.y}px` }}
      />
    </>
  );
}
