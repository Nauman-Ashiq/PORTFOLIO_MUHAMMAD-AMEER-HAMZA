"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MagneticLink } from "./MotionProvider";
const links = ["Work", "Process", "About", "Experience", "Contact"];
export default function Header() {
  const [open, setOpen] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const resize = () => {
      if (window.innerWidth > 540) setOpen(false);
    };
    window.addEventListener("keydown", close);
    window.addEventListener("resize", resize);
    return () => {
      window.removeEventListener("keydown", close);
      window.removeEventListener("resize", resize);
    };
  }, []);
  return (
    <header className="header">
      <a className="brand" href="#home">
        <span className="mark">
          A<span>H</span>
        </span>
        <span>
          AMEER HAMZA<small>DESIGN PORTFOLIO</small>
        </span>
      </a>
      <button
        className="menuToggle"
        aria-expanded={open}
        aria-controls="mobile-navigation"
        onClick={() => setOpen(!open)}
      >
        {open ? "Close" : "Menu"}
      </button>
      <nav className="desktopNav" aria-label="Main navigation">
        {links.map((n) => (
          <a key={n} href={"#" + n.toLowerCase()}>
            {n}
          </a>
        ))}
      </nav>
      <MagneticLink
        className="headerContact"
        href="mailto:Hamzaashiq22@gmail.com"
      >
        Let’s talk <span>↗</span>
      </MagneticLink>
      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-navigation"
            className="mobileNav"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={
              reduced
                ? { duration: 0 }
                : { type: "spring", stiffness: 320, damping: 28 }
            }
          >
            {links.map((n) => (
              <a
                key={n}
                href={"#" + n.toLowerCase()}
                onClick={() => setOpen(false)}
              >
                {n}
              </a>
            ))}
            <a
              href="mailto:Hamzaashiq22@gmail.com"
              onClick={() => setOpen(false)}
            >
              Let’s talk ↗
            </a>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
