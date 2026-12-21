"use client";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
const stages = [
  {
    name: "Concept",
    text: "Spatial ideas take shape through 3D models, material studies and visualizations.",
    path: "M45 255 L250 309 L455 255 L250 201 L45 255",
  },
  {
    name: "Documentation",
    text: "Technical drawings translate the design into dimensions, elevations and production plans.",
    path: "M45 100 L250 154 L455 100 L250 46 L45 100",
  },
  {
    name: "Fabrication",
    text: "CNC files, material schedules and assembly guidance support the workshop and installation teams.",
    path: "M90 244 L250 290 L410 244 L250 198 L90 244",
  },
];
export default function ProjectStory() {
  const root = useRef<HTMLElement>(null),
    reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  useEffect(() => {
    if (reduced || !root.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(min-width: 801px)", () => {
      const el = root.current!;
      const ctx = gsap.context(() => {
        const panels = gsap.utils.toArray<HTMLElement>(".storyPanel", el);
        const path = el.querySelector<SVGPathElement>(".storyPath")!,
          morph = el.querySelector<SVGPathElement>(".storyMorph")!;
        const length = path.getTotalLength();
        gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
        gsap.set(panels.slice(1), { opacity: 0, y: 30 });
        const tl = gsap.timeline({
          scrollTrigger: {
            id: "production-story",
            trigger: el,
            start: "top top",
            end: "+=180%",
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) =>
              setActive(Math.min(2, Math.floor(self.progress * 3))),
          },
        });
        tl.to(path, { strokeDashoffset: 0, ease: "none", duration: 3 }, 0);
        panels.slice(1).forEach((panel, i) => {
          tl.to(
            panels[i],
            { opacity: 0, y: -28, duration: 0.3, ease: "power2.inOut" },
            i + 1,
          );
          tl.to(
            panel,
            { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" },
            i + 1,
          );
          tl.to(
            morph,
            {
              attr: { d: stages[i + 1].path },
              duration: 0.6,
              ease: "power2.inOut",
            },
            i + 1,
          );
        });
        tl.to(
          ".storyDepth",
          { yPercent: -12, rotation: -3, duration: 3, ease: "none" },
          0,
        );
      }, el);
      return () => {
        ctx.revert();
        setActive(0);
      };
    });
    return () => media.revert();
  }, [reduced]);
  const select = (i: number) => {
    const st = ScrollTrigger.getById("production-story");
    if (st) st.scroll(st.start + (st.end - st.start) * (i / 3) + 1);
  };
  return (
    <section
      className="story"
      ref={root}
      aria-label="Exhibition production workflow"
    >
      <div className="storyInner">
        <div className="storyIntro">
          <div className="kicker">02 / DESIGN PROCESS</div>
          <h2>
            From idea
            <br />
            to installation<span>.</span>
          </h2>
          <div className="storyIndex" aria-label="Select a process stage">
            {stages.map((s, i) => (
              <button
                key={s.name}
                className={active === i ? "current" : ""}
                aria-label={s.name}
                aria-pressed={active === i}
                onClick={() => select(i)}
              >
                0{i + 1}
              </button>
            ))}
          </div>
        </div>
        <div className="storyStage">
          <div className="storyDepth" aria-hidden="true" />
          <svg
            className="storyDrawing"
            viewBox="0 0 500 340"
            aria-hidden="true"
          >
            <path
              className="storyPath"
              d="M45 255 L250 309 L455 255 L250 201 Z M45 255 V100 L250 46 L455 100 V255 M250 201 V46 M45 100 L250 154 L455 100 M90 112 V244 M410 112 V244 M135 124 V233 M365 124 V233"
            />
            <path className="storyMorph" d={stages[0].path} />
          </svg>
          <div className="storyPanels">
            {stages.map((s, i) => (
              <article className="storyPanel" key={s.name}>
                <div className="kicker">0{i + 1} / 03</div>
                <h3>{s.name}</h3>
                <p>{s.text}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
