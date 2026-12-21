"use client";
import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
let exhausted = false;
export function exhaustWebGLBudget() {
  exhausted = true;
  window.dispatchEvent(new Event("portfolio-webgl-exhausted"));
}
export function useWebGLBudget() {
  const reduced = useReducedMotion();
  const [enabled, setEnabled] = useState<boolean | null>(null);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 800px), (pointer: coarse)");
    const check = () => {
      if (exhausted || reduced || mq.matches) {
        setEnabled(false);
        return;
      }
      try {
        const gl = document.createElement("canvas").getContext("webgl2");
        if (!gl) {
          setEnabled(false);
          return;
        }
        const ext = gl.getExtension("WEBGL_debug_renderer_info");
        const renderer = ext
          ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
          : "";
        setEnabled(!/swiftshader|llvmpipe|software|softpipe/i.test(renderer));
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      } catch {
        setEnabled(false);
      }
    };
    check();
    mq.addEventListener("change", check);
    window.addEventListener("portfolio-webgl-exhausted", check);
    return () => {
      mq.removeEventListener("change", check);
      window.removeEventListener("portfolio-webgl-exhausted", check);
    };
  }, [reduced]);
  return reduced ? false : enabled;
}
