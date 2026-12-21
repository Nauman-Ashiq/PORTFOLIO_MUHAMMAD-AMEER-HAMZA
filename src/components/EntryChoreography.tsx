"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { waitForScene } from "../lib/sceneReady";
export default function EntryChoreography() {
  const root = useRef<HTMLDivElement>(null),
    counter = useRef<HTMLSpanElement>(null);
  const logo = useRef<SVGPathElement>(null),
    mask = useRef<SVGRectElement>(null),
    meter = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true),
    reduced = useReducedMotion();
  const finish = () => {
    try {
      sessionStorage.setItem("portfolio-entry", "seen");
    } catch {}
    setVisible(false);
  };
  useLayoutEffect(() => {
    if (!visible || !root.current) return;
    let seen = false;
    try {
      seen = sessionStorage.getItem("portfolio-entry") === "seen";
    } catch {}
    if (
      reduced ||
      matchMedia("(prefers-reduced-motion: reduce)").matches ||
      seen
    ) {
      setVisible(false);
      return;
    }
    gsap.registerPlugin(SplitText);
    const ctx = gsap.context(() => {});
    let alive = true,
      split: SplitText | undefined;
    let completed = 0;
    const progress = { value: 0 };
    const paint = () => {
      const value = Math.round(progress.value * 100);
      if (counter.current)
        counter.current.textContent = String(value).padStart(2, "0");
      if (meter.current)
        meter.current.setAttribute("aria-valuenow", String(value));
      if (mask.current)
        mask.current.setAttribute("width", String(progress.value * 120));
      if (logo.current)
        gsap.set(logo.current, { strokeDashoffset: 1 - progress.value });
    };
    const update = () => {
      if (!alive) return;
      completed++;
      gsap.to(progress, {
        value: completed / 3,
        duration: 0.28,
        ease: "power2.out",
        overwrite: true,
        onUpdate: paint,
      });
    };
    const image = new Image();
    image.src = "/media/tower.svg";
    const tasks = [
      document.fonts.ready,
      image.decode().catch(() => {}),
      waitForScene(),
    ];
    tasks.forEach((t) => t.then(update, update));
    Promise.allSettled(tasks).then(() => {
      if (!alive) return;
      gsap.to(progress, {
        value: 1,
        duration: 0.22,
        onUpdate: paint,
        onComplete: () => {
          if (!alive) return;
          const heading = document.querySelector(".hero h1");
          if (heading)
            split = SplitText.create(heading, {
              type: "lines,words,chars",
              mask: "lines",
              aria: "auto",
            });
          ctx.add(() => {
            const tl = gsap.timeline({
              onComplete: () => {
                split?.revert();
                split = undefined;
                finish();
              },
            });
            tl.to(
              root.current,
              { yPercent: -100, duration: 0.7, ease: "power3.inOut" },
              0,
            );
            tl.from(
              ".header",
              { y: -14, opacity: 0, duration: 0.55, ease: "power3.out" },
              0.12,
            );
            tl.from(
              ".heroVisual",
              { scale: 0.94, opacity: 0, duration: 0.8, ease: "power3.out" },
              0.12,
            );
            if (split)
              tl.from(
                split.chars,
                {
                  yPercent: 110,
                  rotationX: 60,
                  transformOrigin: "50% 100%",
                  opacity: 0,
                  duration: 0.7,
                  stagger: 0.012,
                  ease: "power3.out",
                },
                0.22,
              );
            tl.from(
              ".heroContent .eyebrow, .heroContent p, .heroContent .actions, .heroBottom",
              {
                y: 12,
                opacity: 0,
                duration: 0.5,
                stagger: 0.055,
                ease: "power3.out",
              },
              0.36,
            );
          });
        },
      });
    });
    return () => {
      alive = false;
      gsap.killTweensOf(progress);
      ctx.revert();
      split?.revert();
    };
  }, [reduced, visible]);
  if (!visible) return null;
  return (
    <div className="entryCurtain" ref={root}>
      <div className="entryMark">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <defs>
            <clipPath id="entry-logo-clip">
              <rect ref={mask} width="0" height="120" />
            </clipPath>
          </defs>
          <path
            ref={logo}
            clipPath="url(#entry-logo-clip)"
            pathLength="1"
            d="M60 5 115 60 60 115 5 60 60 5 M38 80 56 39 63 39 82 80 M46 66 74 66"
          />
        </svg>
        <div
          className="entryCaption"
          role="progressbar"
          aria-label="Loading portfolio"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
          ref={meter}
        >
          <span>AMEER HAMZA</span>
          <span ref={counter} aria-hidden="true">
            00
          </span>
        </div>
      </div>
      <button className="entrySkip" onClick={finish}>
        Skip intro ↗
      </button>
      <noscript>
        <style>{".entryCurtain{display:none!important}"}</style>
      </noscript>
    </div>
  );
}
