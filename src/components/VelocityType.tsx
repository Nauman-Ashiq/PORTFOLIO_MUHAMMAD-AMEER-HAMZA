"use client";
import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import gsap from "gsap";
export function VelocityMarquee() {
  const root = useRef<HTMLDivElement>(null),
    line = useRef<HTMLDivElement>(null),
    reduced = useReducedMotion();
  useEffect(() => {
    if (reduced || !root.current || !line.current) return;
    const el = line.current,
      velocity = { value: 0 },
      wrap = gsap.utils.wrap(-50, 0);
    let lastY = scrollY,
      lastT = performance.now(),
      position = 0,
      visible = false;
    const observer = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    observer.observe(root.current);
    const scroll = () => {
      const now = performance.now();
      velocity.value = gsap.utils.clamp(
        -3,
        3,
        (scrollY - lastY) / Math.max(16, now - lastT),
      );
      lastY = scrollY;
      lastT = now;
    };
    const tick = (_: number, delta: number) => {
      if (!visible) return;
      velocity.value *= Math.exp(-delta / 180);
      position = wrap(
        position - delta * 0.0025 - velocity.value * delta * 0.008,
      );
      gsap.set(el, {
        xPercent: position,
        skewX: gsap.utils.clamp(-7, 7, -velocity.value * 3),
      });
    };
    window.addEventListener("scroll", scroll, { passive: true });
    gsap.ticker.add(tick);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", scroll);
      gsap.ticker.remove(tick);
      gsap.set(el, { clearProps: "transform" });
    };
  }, [reduced]);
  return (
    <div className="velocityMarquee" aria-hidden="true" ref={root}>
      <div ref={line}>
        {[0, 1, 2, 3].map((i) => (
          <span key={i}>
            DESIGN <b>✳</b> DOCUMENT <b>✳</b> FABRICATE <b>✳</b>{" "}
          </span>
        ))}
      </div>
    </div>
  );
}
export function useKineticWeight(pathname: string) {
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced || !matchMedia("(min-width:801px)").matches) return;
    const heading = document.querySelector<HTMLElement>(".hero h1");
    if (!heading) return;
    let proximity = 0,
      velocity = 0,
      current = 600,
      frame = 0,
      last = 0,
      lastY = scrollY,
      lastT = performance.now();
    const tick = (time: number) => {
      frame = 0;
      if (time - last < 65) {
        frame = requestAnimationFrame(tick);
        return;
      }
      last = time;
      velocity *= 0.72;
      const target =
        600 + proximity * 65 + Math.min(1, Math.abs(velocity)) * 35;
      current += (target - current) * 0.3;
      heading.style.setProperty("--hero-weight", String(Math.round(current)));
      if (Math.abs(target - current) > 1 || Math.abs(velocity) > 0.02)
        frame = requestAnimationFrame(tick);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const move = (e: PointerEvent) => {
      const r = heading.getBoundingClientRect();
      if (r.bottom < 0) return;
      const distance = Math.hypot(
        e.clientX - r.left - r.width / 2,
        e.clientY - r.top - r.height / 2,
      );
      proximity = Math.max(0, 1 - distance / 700);
      schedule();
    };
    const scroll = () => {
      const now = performance.now(),
        dt = Math.max(16, now - lastT);
      velocity = Math.max(-2, Math.min(2, (scrollY - lastY) / dt));
      lastY = scrollY;
      lastT = now;
      if (heading.getBoundingClientRect().bottom > 0) schedule();
    };
    const leave = () => {
      proximity = 0;
      schedule();
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", scroll, { passive: true });
    document.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", scroll);
      document.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(frame);
      heading.style.removeProperty("--hero-weight");
    };
  }, [reduced, pathname]);
}
