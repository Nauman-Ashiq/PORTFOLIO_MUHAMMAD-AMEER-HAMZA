"use client";
import Image from "next/image";

import dynamic from "next/dynamic";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  useMotionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { projects } from "../lib/projects";
import { useWebGLBudget } from "../hooks/useWebGLBudget";
import { CurtainLink } from "./MotionProvider";
const GalleryPlanes = dynamic(() => import("./GalleryPlanes"), { ssr: false });
type Project = (typeof projects)[number];
function focusCard(index: number) {
  const st = ScrollTrigger.getById("project-gallery");
  if (st)
    st.scroll(st.start + ((st.end - st.start) * index) / (projects.length - 1));
}
function Card({
  project,
  index,
  onOpen,
}: {
  project: Project;
  index: number;
  onOpen: () => void;
}) {
  const x = useMotionValue(0),
    y = useMotionValue(0);
  const rx = useSpring(useTransform(y, [-1, 1], [5, -5]), {
    stiffness: 230,
    damping: 22,
  });
  const ry = useSpring(useTransform(x, [-1, 1], [-7, 7]), {
    stiffness: 230,
    damping: 22,
  });
  const gx = useTransform(x, [-1, 1], [-60, 60]),
    gy = useTransform(y, [-1, 1], [-40, 40]);
  const reduced = useReducedMotion();
  return (
    <motion.button
      type="button"
      className="galleryCard"
      onClick={onOpen}
      onFocus={(e) => {
        if (e.currentTarget.matches(":focus-visible")) focusCard(index);
      }}
      style={
        reduced
          ? undefined
          : { rotateX: rx, rotateY: ry, transformPerspective: 1000 }
      }
      onPointerMove={(e) => {
        if (reduced || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set(((e.clientX - r.left) / r.width) * 2 - 1);
        y.set(((e.clientY - r.top) / r.height) * 2 - 1);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      <motion.div
        className="galleryImage projectImage"
        data-gallery-index={index}
        layoutId={"image-" + project.slug}
      >
        <Image
          width={1500}
          height={1000}
          sizes="(max-width: 800px) 90vw, 48vw"
          className="galleryParallax"
          src={"/media/" + project.image}
          alt={project.title + " portfolio preview"}
          loading="lazy"
        />
        <motion.i
          className="cardGlare"
          aria-hidden="true"
          style={{ x: gx, y: gy }}
        />
      </motion.div>
      <div className="projectMeta">
        <div>
          <small>{project.type}</small>
          <h3>{project.title}</h3>
        </div>
        <b>0{index + 1} ↗</b>
      </div>
    </motion.button>
  );
}
export default function ProjectGallery() {
  const root = useRef<HTMLElement>(null),
    windowRef = useRef<HTMLDivElement>(null),
    track = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<number | null>(null),
    [near, setNear] = useState(false);
  const trigger = useRef<HTMLElement | null>(null),
    dialog = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion(),
    webgl = useWebGLBudget();
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([e]) => setNear(e.isIntersecting),
      { rootMargin: "250px" },
    );
    if (root.current) observer.observe(root.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (reduced || !root.current || !track.current || !windowRef.current)
      return;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(min-width: 801px)", () => {
      const el = root.current!,
        rail = track.current!,
        win = windowRef.current!;
      const distance = () => Math.max(0, rail.scrollWidth - win.clientWidth);
      const ctx = gsap.context(() => {
        const tl = gsap.timeline({
          scrollTrigger: {
            id: "project-gallery",
            trigger: el,
            start: "top top",
            end: () => "+=" + Math.max(1, distance() * 1.5),
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });
        tl.to(rail, { x: () => -distance(), ease: "none" }, 0);
        gsap.utils
          .toArray<HTMLElement>(".galleryParallax", el)
          .forEach((img) =>
            tl.fromTo(
              img,
              { scale: 1.07, xPercent: -1.5 },
              { scale: 1, xPercent: 0, ease: "none" },
              0,
            ),
          );
      }, el);
      return () => ctx.revert();
    });
    return () => mm.revert();
  }, [reduced]);
  useEffect(() => {
    if (selected === null) return;
    const previous = document.activeElement as HTMLElement | null;
    trigger.current = previous;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const el = dialog.current;
    el?.querySelector<HTMLElement>("button")?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelected(null);
        return;
      }
      if (e.key === "Tab" && el) {
        const list = Array.from(
          el.querySelectorAll<HTMLElement>("a[href],button:not([disabled])"),
        );
        if (!list.length) return;
        if (e.shiftKey && document.activeElement === list[0]) {
          e.preventDefault();
          list[list.length - 1].focus();
        } else if (
          !e.shiftKey &&
          document.activeElement === list[list.length - 1]
        ) {
          e.preventDefault();
          list[0].focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      document.body.style.overflow = oldOverflow;
      if (trigger.current?.isConnected) trigger.current.focus();
    };
  }, [selected]);
  const project = selected === null ? null : projects[selected];
  return (
    <section id="work" className="gallery section" ref={root}>
      <div className="sectionHead">
        <div>
          <div className="kicker">01 / SELECTED WORK</div>
          <h2>
            Project archive<span>.</span>
          </h2>
        </div>
        <a
          className="textLink"
          href="/media/portfolio.pdf"
          target="_blank"
          rel="noreferrer"
        >
          Full portfolio ↗
        </a>
      </div>
      <div className="galleryWindow" ref={windowRef}>
        <div className="galleryTrack" ref={track}>
          {projects.map((p, i) => (
            <Card
              key={p.slug}
              project={p}
              index={i}
              onOpen={() => setSelected(i)}
            />
          ))}
        </div>
        {webgl && near && !project && <GalleryPlanes host={windowRef} />}
      </div>
      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {project && (
              <motion.div
                className="previewBackdrop"
                data-lenis-prevent
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelected(null)}
              >
                <motion.div
                  className="previewDialog"
                  role="dialog"
                  aria-modal="true"
                  aria-label={project.title}
                  ref={dialog}
                  onClick={(e) => e.stopPropagation()}
                  initial={{ y: 20 }}
                  animate={{ y: 0 }}
                  exit={{ y: 20 }}
                  transition={{ type: "spring", stiffness: 240, damping: 26 }}
                >
                  <button
                    className="previewClose close"
                    onClick={() => setSelected(null)}
                    aria-label="Close project preview"
                  >
                    ×
                  </button>
                  <motion.div
                    className="previewImage"
                    layoutId={"image-" + project.slug}
                  >
                    <Image
                      width={1500}
                      height={1000}
                      sizes="(max-width: 800px) 90vw, 48vw"
                      className="galleryParallax"
                      src={"/media/" + project.image}
                      alt={project.title}
                    />
                  </motion.div>
                  <div className="previewCopy">
                    <div className="kicker">{project.type}</div>
                    <h3>{project.title}</h3>
                    <p>{project.detail}</p>
                    <CurtainLink
                      className="primary"
                      href={"/work/" + project.slug}
                    >
                      Open project file ↗
                    </CurtainLink>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </section>
  );
}
