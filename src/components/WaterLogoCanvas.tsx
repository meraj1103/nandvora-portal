"use client";

import React, { useEffect, useRef } from "react";

interface Ripple {
  x: number;
  y: number;
  age: number;
  strength: number;
  maxRadius: number;
  speed: number;
  freq: number;
}

interface DotCell {
  x: number;
  y: number;
  baseRadius: number;
  lum: number;
  r: number;
  g: number;
  b: number;
}

export function WaterLogoCanvas({
  src = "/img/logo.jpg",
  className = "",
}: {
  src?: string;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ripplesRef = useRef<Ripple[]>([]);
  const lastMoveRef = useRef<{ x: number; y: number; t: number }>({
    x: -100,
    y: -100,
    t: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let dots: DotCell[] = [];
    let imageLoaded = false;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = src;

    const buildDots = () => {
      if (!imageLoaded || width <= 0 || height <= 0) return;

      const off = document.createElement("canvas");
      off.width = width;
      off.height = height;
      const octx = off.getContext("2d");
      if (!octx) return;

      octx.fillStyle = "#050505";
      octx.fillRect(0, 0, width, height);

      // Fit logo nicely inside the panel with balanced padding
      const pad = Math.min(width, height) * 0.08;
      const availW = width - pad * 2;
      const availH = height - pad * 2;
      const imgRatio = img.width / (img.height || 1);
      const boxRatio = availW / (availH || 1);

      let drawW = availW;
      let drawH = availH;
      if (imgRatio > boxRatio) {
        drawH = availW / imgRatio;
      } else {
        drawW = availH * imgRatio;
      }
      const dx = (width - drawW) / 2;
      const dy = (height - drawH) / 2;

      octx.drawImage(img, dx, dy, drawW, drawH);
      const data = octx.getImageData(0, 0, width, height).data;

      // Grid spacing tuned to look crisp & halftone like the reference artwork
      const step = Math.max(5, Math.min(7, Math.round(Math.min(width, height) / 76)));
      const nextDots: DotCell[] = [];

      for (let y = step / 2; y < height; y += step) {
        for (let x = step / 2; x < width; x += step) {
          const px = Math.floor(x);
          const py = Math.floor(y);
          const i = (py * width + px) * 4;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          // Perceived luminance
          const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

          // Keep a very faint texture everywhere, strong dots on the logo mark
          if (lum < 0.045) continue;

          // Blend monochrome silver with a subtle hint of the original logo color
          const gray = Math.round(lum * 255);
          const blend = 0.28;
          const mr = Math.min(255, Math.round(gray * (1 - blend) + r * blend));
          const mg = Math.min(255, Math.round(gray * (1 - blend) + g * blend));
          const mb = Math.min(255, Math.round(gray * (1 - blend) + b * blend));

          const baseRadius = Math.max(0.55, Math.pow(lum, 0.82) * (step * 0.44));
          nextDots.push({ x, y, baseRadius, lum, r: mr, g: mg, b: mb });
        }
      }

      dots = nextDots;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      width = Math.floor(rect.width);
      height = Math.floor(rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildDots();
    };

    img.onload = () => {
      imageLoaded = true;
      resize();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    // Subtle ambient ripple timer so the water feels calm & alive
    let t = 0;

    const render = () => {
      t += 0.016;
      ctx.fillStyle = "#060607";
      ctx.fillRect(0, 0, width, height);

      // Update active water ripples
      const active: Ripple[] = [];
      for (const rip of ripplesRef.current) {
        rip.age += 0.016;
        const radius = rip.age * rip.speed;
        if (radius < rip.maxRadius) {
          active.push(rip);
        }
      }
      ripplesRef.current = active;

      // Ambient gentle water swell when cursor isn't moving
      const ambientX = width * 0.5 + Math.sin(t * 0.5) * width * 0.14;
      const ambientY = height * 0.46 + Math.cos(t * 0.4) * height * 0.1;

      // Draw halftone logo dots displaced by water ripples
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        let dispX = 0;
        let dispY = 0;
        let crest = 0;

        // Soft ambient micro-ripple
        const adx = d.x - ambientX;
        const ady = d.y - ambientY;
        const adist = Math.sqrt(adx * adx + ady * ady) || 1;
        const ambWave = Math.sin(adist * 0.045 - t * 2.2) * Math.exp(-adist / 260) * 1.1;
        dispX += (adx / adist) * ambWave * 0.45;
        dispY += (ady / adist) * ambWave * 0.45;

        // Interactive cursor water ripples
        for (let j = 0; j < active.length; j++) {
          const rip = active[j];
          const rx = d.x - rip.x;
          const ry = d.y - rip.y;
          const dist = Math.sqrt(rx * rx + ry * ry) || 1;
          const ringRadius = rip.age * rip.speed;
          const delta = dist - ringRadius;

          if (Math.abs(delta) < 62) {
            const lifeFade = Math.max(0, 1 - ringRadius / rip.maxRadius);
            const envelope = Math.exp(-(delta * delta) / (2 * 26 * 26));
            const wave = Math.sin(delta * rip.freq) * envelope * lifeFade * rip.strength;
            dispX += (rx / dist) * wave;
            dispY += (ry / dist) * wave;
            crest += Math.abs(wave);
          }
        }

        const drawX = d.x + dispX;
        const drawY = d.y + dispY;
        const rBoost = Math.min(1.8, crest * 0.11);
        const radius = d.baseRadius + rBoost;
        const alpha = Math.min(1, 0.22 + d.lum * 0.78 + crest * 0.045);

        // Specular water highlight on ripple crests
        if (crest > 1.2) {
          const glow = Math.min(1, (crest - 1.2) * 0.12);
          const cr = Math.min(255, Math.round(d.r + (255 - d.r) * glow));
          const cg = Math.min(255, Math.round(d.g + (255 - d.g) * glow));
          const cb = Math.min(255, Math.round(d.b + (255 - d.b) * glow));
          ctx.fillStyle = `rgba(${cr},${cg},${cb},${alpha.toFixed(3)})`;
        } else {
          ctx.fillStyle = `rgba(${d.r},${d.g},${d.b},${alpha.toFixed(3)})`;
        }

        ctx.beginPath();
        ctx.arc(drawX, drawY, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Soft left-edge vignette fade to blend smoothly into the frosted glass card
      const leftFade = ctx.createLinearGradient(0, 0, width * 0.18, 0);
      leftFade.addColorStop(0, "rgba(18, 18, 20, 0.85)");
      leftFade.addColorStop(1, "rgba(6, 6, 7, 0)");
      ctx.fillStyle = leftFade;
      ctx.fillRect(0, 0, width * 0.18, height);

      // Draw subtle translucent caustic ripple rings on top
      for (let j = 0; j < active.length; j++) {
        const rip = active[j];
        const ringRadius = rip.age * rip.speed;
        const fade = Math.max(0, 1 - ringRadius / rip.maxRadius);
        ctx.strokeStyle = `rgba(235, 238, 245, ${(fade * 0.14).toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, ringRadius, 0, Math.PI * 2);
        ctx.stroke();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [src]);

  const spawnRipple = (clientX: number, clientY: number, strength: number, maxRadius: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    ripplesRef.current.push({
      x,
      y,
      age: 0,
      strength,
      maxRadius,
      speed: 145,
      freq: 0.14,
    });
    if (ripplesRef.current.length > 14) {
      ripplesRef.current.shift();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const now = performance.now();
    const dx = e.clientX - lastMoveRef.current.x;
    const dy = e.clientY - lastMoveRef.current.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (now - lastMoveRef.current.t > 38 && dist > 10) {
      spawnRipple(e.clientX, e.clientY, 8.5, 190);
      lastMoveRef.current = { x: e.clientX, y: e.clientY, t: now };
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    spawnRipple(e.clientX, e.clientY, 15, 290);
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      className={`block h-full w-full cursor-pointer select-none touch-none ${className}`}
      aria-label="Interactive NANDVORA logo with water ripple effect"
    />
  );
}
