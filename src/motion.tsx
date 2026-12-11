import { useEffect, useRef } from "react";

/**
 * Renders text whose letters ripple upward in a smooth sine wave when hovered or focused,
 * while keeping an accessible screen-reader label so assistive tech reads whole words normally.
 */
export function WaveText({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`wave-text ${className}`}>
      <span className="sr-only">{text}</span>
      <span className="wave-chars" aria-hidden="true">
        {Array.from(text).map((char, i) => (
          <span
            key={i}
            className="wave-char"
            style={{ "--i": i } as React.CSSProperties}
          >
            {char === " " ? "\u00A0" : char}
          </span>
        ))}
      </span>
    </span>
  );
}

type Ripple = {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  lineWidth: number;
  speed: number;
  color: string;
  delay: number;
};

/**
 * Lightweight pointer-reactive water-wave canvas.
 * - Emits delicate trailing ripples when gliding the pointer.
 * - Emits crisp concentric wave bursts when hovering interactive text/headings or clicking.
 * - Runs requestAnimationFrame only while ripples are active (0% CPU when idle).
 * - Automatically disabled on touch-only devices and when prefers-reduced-motion is enabled.
 */
export function WaveCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(pointer: fine)");
    if (reducedMotion.matches || !finePointer.matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const ripples: Ripple[] = [];
    let rafId = 0;
    let lastX = -999;
    let lastY = -999;
    let lastHoveredEl: Element | null = null;
    let lastBurstAt = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const isOverDarkSurface = (el: Element | null): boolean => {
      if (!el) return false;
      return Boolean(
        el.closest(
          ".announcement, .courses-section, .innovation-hub, .action-gallery, .closing-cta, .page-hero, .course-detail, .digital-choice, .footer, .intake-toast, .lightbox",
        ),
      );
    };

    const startLoop = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(tick);
    };

    const spawnRipple = (
      x: number,
      y: number,
      opts: { maxRadius: number; alpha: number; lineWidth: number; speed: number; color: string; delay?: number },
    ) => {
      if (ripples.length > 48) ripples.shift();
      ripples.push({
        x,
        y,
        radius: 6,
        maxRadius: opts.maxRadius,
        alpha: opts.alpha,
        lineWidth: opts.lineWidth,
        speed: opts.speed,
        color: opts.color,
        delay: opts.delay ?? 0,
      });
      startLoop();
    };

    const spawnTextWaveBurst = (x: number, y: number, dark: boolean) => {
      const primary = dark ? "255, 209, 102" : "10, 59, 122";
      const accent = dark ? "200, 255, 98" : "227, 141, 4";
      spawnRipple(x, y, { maxRadius: 72, alpha: 0.42, lineWidth: 1.5, speed: 2.1, color: primary, delay: 0 });
      spawnRipple(x, y, { maxRadius: 108, alpha: 0.28, lineWidth: 1.15, speed: 1.85, color: accent, delay: 6 });
      spawnRipple(x, y, { maxRadius: 142, alpha: 0.16, lineWidth: 0.9, speed: 1.65, color: primary, delay: 13 });
    };

    const onPointerMove = (e: PointerEvent) => {
      const x = e.clientX;
      const y = e.clientY;
      const target = document.elementFromPoint(x, y);
      const waveTarget = target?.closest("a, button, h1, h2, .wave-trigger") ?? null;
      const dark = isOverDarkSurface(target);

      const now = performance.now();
      if (waveTarget && waveTarget !== lastHoveredEl && now - lastBurstAt > 120) {
        lastHoveredEl = waveTarget;
        lastBurstAt = now;
        spawnTextWaveBurst(x, y, dark);
        lastX = x;
        lastY = y;
        return;
      }
      if (!waveTarget) {
        lastHoveredEl = null;
      }

      const dist = Math.hypot(x - lastX, y - lastY);
      const threshold = waveTarget ? 34 : 58;
      if (dist >= threshold) {
        lastX = x;
        lastY = y;
        const color = dark ? "255, 209, 102" : "10, 59, 122";
        spawnRipple(x, y, {
          maxRadius: waveTarget ? 64 : 48,
          alpha: waveTarget ? 0.28 : 0.14,
          lineWidth: waveTarget ? 1.25 : 1,
          speed: waveTarget ? 1.85 : 1.5,
          color,
        });
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = document.elementFromPoint(e.clientX, e.clientY);
      spawnTextWaveBurst(e.clientX, e.clientY, isOverDarkSurface(target));
    };

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        if (r.delay > 0) {
          r.delay -= 1;
          continue;
        }
        const progress = r.radius / r.maxRadius;
        // Exponential ease-out expansion matching cubic-bezier(0.19, 1, 0.22, 1)
        const easeStep = Math.max(0.45, (1 - progress) * r.speed * 1.45);
        r.radius += easeStep;
        const fade = Math.max(0, 1 - progress);
        const currentAlpha = r.alpha * fade * fade;

        if (r.radius >= r.maxRadius || currentAlpha < 0.004) {
          ripples.splice(i, 1);
          continue;
        }

        ctx.beginPath();
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${r.color}, ${currentAlpha.toFixed(3)})`;
        ctx.lineWidth = Math.max(0.5, r.lineWidth * fade);
        ctx.stroke();
      }

      if (ripples.length > 0) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  return <canvas ref={canvasRef} className="wave-canvas" aria-hidden="true" />;
}

/**
 * Observes [data-reveal] and [data-reveal-lines] elements and adds .is-visible
 * as they enter the viewport for smooth staggered wave entrances.
 */
export function useScrollReveal(key: string) {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal], [data-reveal-lines]"));
    if (!els.length) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion || typeof IntersectionObserver === "undefined") {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" },
    );

    els.forEach((el) => {
      el.classList.remove("is-visible");
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, [key]);
}
