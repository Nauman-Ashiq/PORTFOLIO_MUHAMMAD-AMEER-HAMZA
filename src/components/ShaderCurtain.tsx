"use client";
import { useEffect, useRef } from "react";
import { curtainVertex, curtainFragment } from "../shaders/curtain";
type Pipeline = {
  gl: WebGLRenderingContext;
  program: WebGLProgram;
  buffer: WebGLBuffer;
  vs: WebGLShader;
  fs: WebGLShader;
  progress: WebGLUniformLocation | null;
};
export default function ShaderCurtain({
  phase,
  onCovered,
  onDone,
}: {
  phase: "in" | "out";
  onCovered: () => void;
  onDone: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null),
    fallback = useRef<HTMLDivElement>(null);
  const pipeline = useRef<Pipeline | null>(null),
    progress = useRef(phase === "in" ? 0 : 1);
  const callbacks = useRef({ onCovered, onDone });
  useEffect(() => {
    callbacks.current = { onCovered, onDone };
  }, [onCovered, onDone]);
  useEffect(() => {
    const el = canvas.current;
    if (!el || matchMedia("(max-width: 800px), (pointer: coarse)").matches)
      return;
    let p: Pipeline | null = null;
    let context: WebGLRenderingContext | null = null;
    try {
      const gl = el.getContext("webgl", {
        alpha: true,
        premultipliedAlpha: false,
        antialias: false,
      });
      if (!gl) throw new Error("WebGL unavailable");
      context = gl;
      const info = gl.getExtension("WEBGL_debug_renderer_info");
      const renderer = info
        ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))
        : "";
      if (/swiftshader|llvmpipe|software|softpipe/i.test(renderer)) {
        throw new Error("Software renderer");
      }
      const compile = (type: number, source: string) => {
        const s = gl.createShader(type);
        if (!s) throw new Error("Shader unavailable");
        gl.shaderSource(s, source);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
          gl.deleteShader(s);
          throw new Error("Shader compile failed");
        }
        return s;
      };
      const vs = compile(gl.VERTEX_SHADER, curtainVertex),
        fs = compile(gl.FRAGMENT_SHADER, curtainFragment);
      const program = gl.createProgram(),
        buffer = gl.createBuffer();
      if (!program || !buffer) throw new Error("WebGL allocation failed");
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS))
        throw new Error("Program link failed");
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW,
      );
      const a = gl.getAttribLocation(program, "aPosition");
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      p = {
        gl,
        program,
        buffer,
        vs,
        fs,
        progress: gl.getUniformLocation(program, "uProgress"),
      };
      pipeline.current = p;
      el.style.display = "block";
    } catch {
      context?.getExtension("WEBGL_lose_context")?.loseContext();
      el.style.display = "none";
    }
    return () => {
      if (p) {
        const { gl, program, buffer, vs, fs } = p;
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      }
      pipeline.current = null;
    };
  }, []);
  useEffect(() => {
    let frame = 0,
      start = 0;
    const from = progress.current,
      to = phase === "in" ? 1 : 0;
    const draw = (time: number) => {
      if (!start) start = time;
      const t = Math.min(1, (time - start) / 480),
        e = t * t * (3 - 2 * t);
      progress.current = from + (to - from) * e;
      const p = pipeline.current,
        el = canvas.current;
      if (p && el) {
        const w = Math.round(innerWidth * Math.min(devicePixelRatio, 1.5)),
          h = Math.round(innerHeight * Math.min(devicePixelRatio, 1.5));
        if (el.width !== w || el.height !== h) {
          el.width = w;
          el.height = h;
        }
        p.gl.viewport(0, 0, w, h);
        p.gl.uniform1f(p.progress, progress.current);
        p.gl.drawArrays(p.gl.TRIANGLES, 0, 6);
      } else if (fallback.current)
        fallback.current.style.transform = "scaleY(" + progress.current + ")";
      if (t < 1) frame = requestAnimationFrame(draw);
      else if (phase === "in") callbacks.current.onCovered();
      else callbacks.current.onDone();
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [phase]);
  return (
    <div className="shaderCurtain" aria-hidden="true">
      <div className="shaderFallback" ref={fallback} />
      <canvas ref={canvas} style={{ display: "none" }} />
    </div>
  );
}
