"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { imageVertex, imageFragment } from "../shaders/imagePlane";
import { projects } from "../lib/projects";
import { exhaustWebGLBudget } from "../hooks/useWebGLBudget";
function GalleryBudget() {
  const stats = useRef({ time: 0, frames: 0, warmup: 0 });
  useFrame((_, dt) => {
    const s = stats.current;
    s.warmup += dt;
    if (s.warmup < 2) return;
    s.time += dt;
    s.frames++;
    if (s.time > 2) {
      if (s.frames / s.time < 45) exhaustWebGLBudget();
      s.time = 0;
      s.frames = 0;
    }
  });
  return null;
}
function Plane({
  index,
  host,
}: {
  index: number;
  host: React.RefObject<HTMLElement | null>;
}) {
  const mesh = useRef<THREE.Mesh>(null);
  const { gl } = useThree();
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  const state = useRef({ hover: 0, velocity: 0, lastScroll: 0, lastTime: 0 });
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: imageVertex,
        fragmentShader: imageFragment,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        uniforms: {
          uImage: new THREE.Uniform(null),
          uImageAspect: new THREE.Uniform(1),
          uPlaneAspect: new THREE.Uniform(1),
          uTime: new THREE.Uniform(0),
          uHover: new THREE.Uniform(0),
          uVelocity: new THREE.Uniform(0),
        },
      }),
    [],
  );
  useEffect(() => {
    let alive = true;
    let loaded: THREE.Texture | undefined;
    new THREE.TextureLoader().load(
      "/media/" + projects[index].image,
      (t) => {
        if (!alive) {
          t.dispose();
          return;
        }
        loaded = t;
        t.colorSpace = THREE.SRGBColorSpace;
        t.minFilter = THREE.LinearFilter;
        setTexture(t);
      },
      undefined,
      () => {},
    );
    return () => {
      alive = false;
      loaded?.dispose();
    };
  }, [index]);
  useEffect(() => () => material.dispose(), [material]);
  useEffect(() => {
    const el = host.current?.querySelector<HTMLElement>(
      '[data-gallery-index="' + index + '"]',
    );
    const enter = () => {
        state.current.hover = 1;
      },
      leave = () => {
        state.current.hover = 0;
      };
    el?.addEventListener("pointerenter", enter);
    el?.addEventListener("pointerleave", leave);
    return () => {
      el?.removeEventListener("pointerenter", enter);
      el?.removeEventListener("pointerleave", leave);
    };
  }, [host, index]);
  useFrame(({ clock }, dt) => {
    const m = mesh.current,
      root = host.current;
    if (!m || !root || !texture) return;
    const el = root.querySelector<HTMLElement>(
      '[data-gallery-index="' + index + '"]',
    );
    if (!el) return;
    const r = el.getBoundingClientRect(),
      bounds = gl.domElement.getBoundingClientRect();
    const inView =
      r.right > bounds.left &&
      r.left < bounds.right &&
      r.bottom > bounds.top &&
      r.top < bounds.bottom;
    m.visible = inView;
    if (!inView || !r.width || !r.height) return;
    const s = state.current,
      now = performance.now(),
      step = Math.max(8, now - s.lastTime);
    const velocity = THREE.MathUtils.clamp(
      (r.left - s.lastScroll) / step,
      -2,
      2,
    );
    s.velocity = THREE.MathUtils.damp(s.velocity, velocity, 6, dt);
    s.lastScroll = r.left;
    s.lastTime = now;
    m.position.set(
      r.left + r.width / 2 - bounds.left - bounds.width / 2,
      bounds.height / 2 - (r.top + r.height / 2 - bounds.top),
      0,
    );
    m.scale.set(r.width, r.height, 1);
    const u = material.uniforms;
    u.uImage.value = texture;
    const image = texture.image as HTMLImageElement;
    u.uImageAspect.value = image.width / image.height;
    u.uPlaneAspect.value = r.width / r.height;
    u.uTime.value = clock.elapsedTime;
    u.uHover.value = THREE.MathUtils.damp(u.uHover.value, s.hover, 6, dt);
    u.uVelocity.value = s.velocity;
  });
  return (
    <mesh
      ref={mesh}
      material={material}
      visible={!!texture}
      frustumCulled={false}
    >
      <planeGeometry args={[1, 1, 24, 16]} />
    </mesh>
  );
}
export default function GalleryPlanes({
  host,
}: {
  host: React.RefObject<HTMLElement | null>;
}) {
  return (
    <div className="galleryCanvas" aria-hidden="true">
      <Canvas
        orthographic
        camera={{ position: [0, 0, 100], zoom: 1, near: 0.1, far: 1000 }}
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true }}
      >
        <GalleryBudget />
        {projects.map((p, i) => (
          <Plane key={p.slug} index={i} host={host} />
        ))}
      </Canvas>
    </div>
  );
}
