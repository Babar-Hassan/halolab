import { useEffect, useRef } from "react";

export default function Starfield() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let width = (canvas.width = canvas.offsetWidth);
    let height = (canvas.height = canvas.offsetHeight);
    const stars = Array.from({ length: 115 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.4 + 0.3,
      alpha: Math.random() * 0.7 + 0.15,
      speed: (Math.random() * 0.012 + 0.004) * (Math.random() > 0.5 ? 1 : -1),
      drift: (Math.random() - 0.5) * 0.06,
    }));
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const star of stars) {
        star.alpha += star.speed;
        if (star.alpha >= 0.85 || star.alpha <= 0.1) star.speed *= -1;
        star.x += star.drift;
        if (star.x < 0) star.x = width;
        if (star.x > width) star.x = 0;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha})`;
        ctx.fill();
      }
      if (!motion.matches) frame = requestAnimationFrame(draw);
    };
    const resize = () => {
      cancelAnimationFrame(frame);
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
      draw();
    };
    draw();
    window.addEventListener("resize", resize);
    motion.addEventListener("change", resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      motion.removeEventListener("change", resize);
    };
  }, []);

  return <canvas ref={ref} className="stars-canvas" aria-hidden="true" />;
}
