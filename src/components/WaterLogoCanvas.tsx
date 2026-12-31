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

      octx.fillStyle = "#040405";
      octx.fillRect(0, 0, width, height);

      // Fit logo generously so words have maximum dot resolution
      const pad = Math.min(width, height) * 0.04;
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

      octx.imageSmoothingEnabled = true;
      octx.imageSmoothingQuality = "high";
      octx.drawImage(img, dx, dy, drawW, drawH);
      const data = octx.getImageData(0, 0, width, height).data;

      // Fine 3px halftone grid makes lettering crisp and readable while keeping pure dot aesthetic
      const step = 3;
      const nextDots: DotCell[] = [];

      for (let y = step / 2; y < height; y += step) {
        for (let x = step / 2; x < width; x += step) {
          const px = Math.floor(x);
          const py = Math.floor(y);
          const i = (py * width + px) * 4;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];

          const rawLum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

          // S-curve contrast boost: sharp bright letters, calm dark background
          if (rawLum < 0.07) continue;
          const lum = Math.min(1, Math.pow((rawLum - 0.06) / 0.88, 0.88));

          // Refined monochrome silver-pearl matching the reference artwork
          // with a very delicate hint of original violet hue where strongly colored
          const gray = Math.round(lum * 255);
          const maxCh = Math.max(r, g, b);
          const minCh = Math.min(r, g, b);
          const sat = maxCh > 0 ? (maxCh - minCh) / maxCh : 0;
          const colorHint = sat > 0.25 ? 0.24 : 0.06;

          const mr = Math.min(255, Math.round(gray * (1 - colorHint) + r * colorHint));
          const mg = Math.min(255, Math.round(gray * (1 - colorHint) + g * colorHint));
          const mb = Math.min(255, Math.round(gray * (1 - colorHint) + b * colorHint));

          // Crisp dot sizing: bright text forms clean dense dot strokes
          const baseRadius = Math.max(0.45, lum * (step * 0.45));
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

    let t = 0;

    const render = () => {
      t += 0.016;
      ctx.fillStyle = "#060607";
      ctx.fillRect(0, 0, width, height);

      // Update active water ripples
      const active: Ripple[] = [];
      for (const rip of ripplesRef.current) {
        rip.age += 0.016;
        if (rip.age * rip.speed < rip.maxRadius) {
          active.push(rip);
        }
      }
      ripplesRef.current = active;

      const rCount = active.length;
      const radii = new Float32Array(rCount);
      const fades = new Float32Array(rCount);
      for (let k = 0; k < rCount; k++) {
        const rad = active[k].age * active[k].speed;
        radii[k] = rad;
        fades[k] = (1 - rad / active[k].maxRadius) * active[k].strength;
      }

      // Gentle ambient shimmer center
      const ambX = width * 0.5 + Math.sin(t * 0.45) * width * 0.1;
      const ambY = height * 0.46 + Math.cos(t * 0.35) * height * 0.08;

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        let dispX = 0;
        let dispY = 0;
        let crest = 0;

        // Very faint breathing ripple when idle (never blurs the words)
        const adx = d.x - ambX;
        const ady = d.y - ambY;
        const adist = Math.sqrt(adx * adx + ady * ady) || 1;
        const ambWave = Math.sin(adist * 0.04 - t * 2.0) * Math.exp(-adist / 260) * 0.35;
        dispX += (adx / adist) * ambWave;
        dispY += (ady / adist) * ambWave;

        // Interactive cursor / click water ripples
        for (let k = 0; k < rCount; k++) {
          const rip = active[k];
          const rx = d.x - rip.x;
          const ry = d.y - rip.y;
          const distSq = rx * rx + ry * ry;
          const ringR = radii[k];
          const minR = ringR - 52;
          const maxR = ringR + 52;

          if (distSq > minR * minR && distSq < maxR * maxR) {
            const dist = Math.sqrt(distSq) || 1;
            const delta = dist - ringR;
            const env = Math.exp(-(delta * delta) / 520);
            const wave = Math.sin(delta * rip.freq) * env * fades[k];
            const inv = 1 / dist;
            dispX += rx * inv * wave;
            dispY += ry * inv * wave;
            crest += Math.abs(wave);
          }
        }

        const radius = d.baseRadius + (crest > 0 ? Math.min(0.95, crest * 0.075) : 0);
        const alpha = Math.min(1, d.lum * 0.96 + crest * 0.05);

        if (crest > 0.9) {
          const glow = Math.min(1, (crest - 0.9) * 0.14);
          const cr = Math.min(255, Math.round(d.r + (255 - d.r) * glow));
          const cg = Math.min(255, Math.round(d.g + (255 - d.g) * glow));
          const cb = Math.min(255, Math.round(d.b + (255 - d.b) * glow));
          ctx.fillStyle = `rgba(${cr},${cg},${cb},${alpha.toFixed(2)})`;
        } else {
          ctx.fillStyle = `rgba(${d.r},${d.g},${d.b},${alpha.toFixed(2)})`;
        }

        ctx.beginPath();
        ctx.arc(d.x + dispX, d.y + dispY, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Left edge smooth blend into frosted glass card
      const leftFade = ctx.createLinearGradient(0, 0, width * 0.14, 0);
      leftFade.addColorStop(0, "rgba(18, 18, 20, 0.85)");
      leftFade.addColorStop(1, "rgba(6, 6, 7, 0)");
      ctx.fillStyle = leftFade;
      ctx.fillRect(0, 0, width * 0.14, height);

      // Soft specular water ring highlights
      for (let j = 0; j < rCount; j++) {
        const rip = active[j];
        const ringRadius = radii[j];
        const fade = Math.max(0, 1 - ringRadius / rip.maxRadius);
        ctx.strokeStyle = `rgba(235, 238, 248, ${(fade * 0.14).toFixed(3)})`;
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
      freq: 0.17,
    });
    if (ripplesRef.current.length > 9) {
      ripplesRef.current.shift();
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const now = performance.now();
    const dx = e.clientX - lastMoveRef.current.x;
    const dy = e.clientY - lastMoveRef.current.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (now - lastMoveRef.current.t > 40 && dist > 10) {
      spawnRipple(e.clientX, e.clientY, 8, 185);
      lastMoveRef.current = { x: e.clientX, y: e.clientY, t: now };
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    spawnRipple(e.clientX, e.clientY, 14, 270);
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerDown}
      className={`block h-full w-full cursor-pointer select-none touch-none ${className}`}
      aria-label="Interactive dotted NANDVORA logo with water ripple effect"
    />
  );
}
