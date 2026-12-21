"use client";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  motion,
  useMotionValue,
  useSpring,
  useReducedMotion,
  LayoutGroup,
  MotionConfig,
} from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import EntryChoreography from "./EntryChoreography";
import ShaderCurtain from "./ShaderCurtain";
import { useKineticWeight } from "./VelocityType";

const Navigation = createContext<(href: string) => void>(() => {});
export function useCurtainNavigation() {
  return useContext(Navigation);
}
function PhysicsCursor() {
  const reduced = useReducedMotion();
  const x = useMotionValue(-100),
    y = useMotionValue(-100),
    sx = useMotionValue(1),
    sy = useMotionValue(1),
    alpha = useMotionValue(0);
  const px = useSpring(x, { stiffness: 470, damping: 34, mass: 0.28 }),
    py = useSpring(y, { stiffness: 470, damping: 34, mass: 0.28 });
  const scaleX = useSpring(sx, { stiffness: 280, damping: 22 }),
    scaleY = useSpring(sy, { stiffness: 280, damping: 22 });
  useEffect(() => {
    if (reduced || !matchMedia("(pointer:fine)").matches) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const target = (e.target as Element)?.closest<HTMLElement>("a,button");
      if (target) {
        const r = target.getBoundingClientRect();
        x.set(r.left + r.width / 2);
        y.set(r.top + r.height / 2);
        sx.set(Math.min(4, Math.max(1.5, r.width / 24)));
        sy.set(Math.min(2, Math.max(1.4, r.height / 24)));
      } else {
        x.set(e.clientX);
        y.set(e.clientY);
        sx.set(1);
        sy.set(1);
      }
      alpha.set(1);
    };
    const leave = () => alpha.set(0);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      alpha.set(0);
    };
  }, [reduced, x, y, sx, sy, alpha]);
  return (
    <motion.div
      aria-hidden="true"
      className="physicsCursor"
      style={{ x: px, y: py, scaleX, scaleY, opacity: alpha }}
    />
  );
}
export default function MotionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const reduced = useReducedMotion(),
    router = useRouter(),
    pathname = usePathname();
  const [phase, setPhase] = useState<"in" | "out" | null>(null);
  const pending = useRef<string | null>(null),
    timeout = useRef<number | undefined>(undefined);
  useKineticWeight(pathname);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (reduced) return;
    const lenis = new Lenis({ autoRaf: false, anchors: true });
    const tick = (time: number) => lenis.raf(time * 1000);
    const update = () => ScrollTrigger.update();
    lenis.on("scroll", update);
    gsap.ticker.add(tick);
    ScrollTrigger.normalizeScroll({ allowNestedScroll: true });
    return () => {
      ScrollTrigger.normalizeScroll(false);
      gsap.ticker.remove(tick);
      lenis.off("scroll", update);
      lenis.destroy();
    };
  }, [reduced]);
  useEffect(() => {
    if (pending.current && phase === "in" && pathname === pending.current) {
      clearTimeout(timeout.current);
      pending.current = null;
      setPhase("out");
    }
  }, [pathname, phase]);
  useEffect(() => () => clearTimeout(timeout.current), []);
  const navigate = useCallback(
    (href: string) => {
      if (reduced || href === pathname) {
        router.push(href);
        return;
      }
      if (pending.current) return;
      pending.current = href;
      setPhase("in");
    },
    [reduced, pathname, router],
  );
  const covered = useCallback(() => {
    if (!pending.current) return;
    router.push(pending.current);
    timeout.current = window.setTimeout(() => {
      pending.current = null;
      setPhase("out");
    }, 8000);
  }, [router]);
  return (
    <Navigation.Provider value={navigate}>
      <MotionConfig reducedMotion="user">
        <LayoutGroup id="portfolio">
          {children}
          {pathname === "/" && <EntryChoreography />}
          <PhysicsCursor />
          {phase && (
            <ShaderCurtain
              phase={phase}
              onCovered={covered}
              onDone={() => setPhase(null)}
            />
          )}
        </LayoutGroup>
      </MotionConfig>
    </Navigation.Provider>
  );
}
export function MagneticLink({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  const x = useMotionValue(0),
    y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 280, damping: 18, mass: 0.5 }),
    sy = useSpring(y, { stiffness: 280, damping: 18, mass: 0.5 });
  const reduced = useReducedMotion();
  return (
    <motion.a
      href={href}
      className={className}
      style={{ x: sx, y: sy }}
      onPointerMove={(e) => {
        if (reduced || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * 0.17);
        y.set((e.clientY - r.top - r.height / 2) * 0.22);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.a>
  );
}
export function CurtainLink({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  const navigate = useCurtainNavigation();
  return (
    <a
      href={href}
      className={className}
      onClick={(e) => {
        if (
          e.button === 0 &&
          !e.metaKey &&
          !e.ctrlKey &&
          !e.shiftKey &&
          !e.altKey
        ) {
          e.preventDefault();
          navigate(href);
        }
      }}
    >
      {children}
    </a>
  );
}
