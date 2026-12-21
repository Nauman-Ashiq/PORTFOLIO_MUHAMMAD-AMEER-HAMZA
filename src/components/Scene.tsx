"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  EffectComposer,
  Bloom,
  Noise,
  Vignette,
  ChromaticAberration,
} from "@react-three/postprocessing";
import type { ChromaticAberrationEffect } from "postprocessing";
import {
  useMemo,
  useRef,
  useEffect,
  useLayoutEffect,
  useState,
  useCallback,
  Component,
} from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import {
  towerVertex,
  towerFragment,
  particleVertex,
  particleFragment,
} from "../shaders/tower";
import { useWebGLBudget, exhaustWebGLBudget } from "../hooks/useWebGLBudget";
import { markSceneReady } from "../lib/sceneReady";

type Instance = { matrix: THREE.Matrix4; color: THREE.Color };
type Uniforms = Record<string, THREE.Uniform>;
function Instances({
  items,
  material,
}: {
  items: Instance[];
  material: THREE.ShaderMaterial;
}) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = mesh.current;
    if (!m) return;
    items.forEach((v, i) => {
      m.setMatrixAt(i, v.matrix);
      m.setColorAt(i, v.color);
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
    m.computeBoundingSphere();
  }, [items]);
  return (
    <instancedMesh ref={mesh} args={[undefined, material, items.length]}>
      <boxGeometry args={[1, 1, 1]} />
    </instancedMesh>
  );
}
function Tower({
  turn,
  paused,
  exploded,
  onLowPower,
}: {
  turn: React.RefObject<number>;
  paused: boolean;
  exploded: boolean;
  onLowPower: () => void;
}) {
  const group = useRef<THREE.Group>(null);
  const { camera, gl, scene, setDpr } = useThree();
  const chroma = useRef<ChromaticAberrationEffect>(null);
  const scratch = useMemo(
    () => ({
      pointer: new THREE.Vector2(),
      velocity: new THREE.Vector2(),
      camera: new THREE.Vector3(),
    }),
    [],
  );
  const input = useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    scroll: 0,
    scrollV: 0,
    lastX: 0,
    lastY: 0,
    lastT: 0,
    lastScroll: 0,
    scrollT: 0,
    shock: false,
  });
  const perf = useRef({
    elapsed: 0,
    frames: 0,
    slow: 0,
    warmup: 0,
    scaled: false,
    ready: false,
  });
  const data = useMemo(() => {
    const plates: Instance[] = [],
      edges: Instance[] = [],
      posts: Instance[] = [];
    const dummy = new THREE.Object3D();
    const add = (
      list: Instance[],
      x: number,
      y: number,
      z: number,
      sx: number,
      sy: number,
      sz: number,
      angle: number,
      color: THREE.Color,
    ) => {
      dummy.position
        .set(x, y, z)
        .applyAxisAngle(new THREE.Vector3(0, 1, 0), angle);
      dummy.scale.set(sx, sy, sz);
      dummy.rotation.set(0, angle, 0);
      dummy.updateMatrix();
      list.push({ matrix: dummy.matrix.clone(), color });
    };
    for (let i = 0; i < 34; i++) {
      const y = i * 0.115 - 1.75,
        a = i * 0.115,
        s = 1.32 - Math.pow(i / 34, 1.5) * 0.52;
      add(
        plates,
        0,
        y,
        0,
        2 * s,
        0.038,
        1.56 * s,
        a,
        new THREE.Color(i % 3 === 0 ? "#bca4df" : "#6c568c"),
      );
      const glow = new THREE.Color(
        i % 4 === 0 ? "#d3acff" : "#955aff",
      ).multiplyScalar(2.1);
      for (const n of [-1, 1]) {
        add(edges, n * s, y, 0, 0.016, 0.022, 1.56 * s, a, glow);
        add(edges, 0, y, n * s * 0.78, 2 * s, 0.022, 0.016, a, glow);
      }
      for (const x of [-0.72, 0.72])
        for (const z of [-0.52, 0.52])
          add(
            posts,
            x * s,
            y + 0.055,
            z * s,
            0.035,
            0.12,
            0.035,
            a,
            new THREE.Color("#d3b6ff"),
          );
    }
    const particles = new Float32Array(1100 * 3);
    let seed = 24;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 1100; i++) {
      particles[i * 3] = (rand() - 0.5) * 13;
      particles[i * 3 + 1] = (rand() - 0.5) * 9;
      particles[i * 3 + 2] = (rand() - 0.5) * 9;
    }
    const uniforms: Uniforms = {
      uTime: new THREE.Uniform(0),
      uExplode: new THREE.Uniform(0),
      uScroll: new THREE.Uniform(0),
      uShockTime: new THREE.Uniform(-100),
      uPointer: new THREE.Uniform(new THREE.Vector2()),
      uVelocity: new THREE.Uniform(new THREE.Vector2()),
      uShock: new THREE.Uniform(new THREE.Vector3()),
      uDpr: new THREE.Uniform(1),
    };
    const metal = new THREE.ShaderMaterial({
      vertexShader: towerVertex,
      fragmentShader: towerFragment,
      uniforms: { ...uniforms, uMode: new THREE.Uniform(0) },
    });
    const glow = new THREE.ShaderMaterial({
      vertexShader: towerVertex,
      fragmentShader: towerFragment,
      uniforms: { ...uniforms, uMode: new THREE.Uniform(1) },
      toneMapped: false,
    });
    const particle = new THREE.ShaderMaterial({
      vertexShader: particleVertex,
      fragmentShader: particleFragment,
      uniforms,
      transparent: true,
      depthWrite: false,
    });
    const path = new THREE.CatmullRomCurve3([
      new THREE.Vector3(5, 3, 7),
      new THREE.Vector3(4, 2.8, 6.2),
      new THREE.Vector3(1.6, 2.2, 6.5),
      new THREE.Vector3(-2, 2.5, 6.4),
    ]);
    return {
      plates,
      edges,
      posts,
      particles,
      uniforms,
      metal,
      glow,
      particle,
      path,
    };
  }, []);
  useEffect(() => {
    const room = new RoomEnvironment(),
      generator = new THREE.PMREMGenerator(gl);
    const env = generator.fromScene(room, 0.04),
      previous = scene.environment,
      intensity = scene.environmentIntensity;
    scene.environment = env.texture;
    scene.environmentIntensity = 0.55;
    room.dispose();
    generator.dispose();
    return () => {
      scene.environment = previous;
      scene.environmentIntensity = intensity;
      env.dispose();
    };
  }, [gl, scene]);
  useEffect(
    () => () => {
      data.metal.dispose();
      data.glow.dispose();
      data.particle.dispose();
    },
    [data],
  );
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const v = input.current,
        t = performance.now(),
        x = (e.clientX / innerWidth - 0.5) * 2,
        y = (0.5 - e.clientY / innerHeight) * 2,
        dt = Math.max(8, t - v.lastT);
      v.vx = THREE.MathUtils.clamp(((x - v.lastX) * 100) / dt, -2, 2);
      v.vy = THREE.MathUtils.clamp(((y - v.lastY) * 100) / dt, -2, 2);
      v.x = x;
      v.y = y;
      v.lastX = x;
      v.lastY = y;
      v.lastT = t;
    };
    const update = () => {
      const v = input.current,
        t = performance.now(),
        s = window.scrollY,
        dt = Math.max(16, t - v.scrollT);
      v.scrollV = THREE.MathUtils.clamp((s - v.lastScroll) / dt, -3, 3);
      v.scroll = Math.min(1, Math.max(0, s / innerHeight));
      v.lastScroll = s;
      v.scrollT = t;
    };
    const shock = () => {
      input.current.shock = true;
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", update, { passive: true });
    gl.domElement.addEventListener("pointerdown", shock);
    update();
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", update);
      gl.domElement.removeEventListener("pointerdown", shock);
    };
  }, [gl]);
  useFrame(({ clock }, dt) => {
    const p = perf.current;
    if (!p.ready) {
      p.ready = true;
      markSceneReady();
    }

    p.warmup += dt;
    if (p.warmup > 2) {
      p.elapsed += dt;
      p.frames++;
      if (p.elapsed >= 1.5) {
        const fps = p.frames / p.elapsed;
        p.slow = fps < 50 ? p.slow + 1 : 0;
        p.elapsed = 0;
        p.frames = 0;
        if (p.slow >= 2) {
          if (!p.scaled) {
            setDpr(1);
            p.scaled = true;
            p.slow = 0;
          } else {
            onLowPower();
            return;
          }
        }
      }
    }
    if (dt > 0.25) return;
    const v = input.current,
      u = data.uniforms,
      t = clock.elapsedTime,
      damp = THREE.MathUtils.damp;
    u.uTime.value = t;
    u.uDpr.value = gl.getPixelRatio();
    const scroll = paused ? 0 : v.scroll;
    u.uScroll.value = damp(u.uScroll.value, scroll, 4, dt);
    u.uExplode.value = damp(
      u.uExplode.value,
      exploded ? 1 : scroll * 0.35,
      4,
      dt,
    );
    u.uPointer.value.lerp(
      scratch.pointer.set(paused ? 0 : v.x, paused ? 0 : v.y),
      1 - Math.exp(-5 * dt),
    );
    const recent = performance.now() - v.lastT < 100;
    u.uVelocity.value.lerp(
      scratch.velocity.set(recent ? v.vx : 0, recent ? v.vy : 0),
      1 - Math.exp(-5 * dt),
    );
    if (v.shock) {
      u.uShock.value.set(v.x * 4, v.y * 3, 0);
      u.uShockTime.value = t;
      v.shock = false;
    }
    const pos = data.path.getPointAt(u.uScroll.value, scratch.camera);
    pos.x += u.uPointer.value.x * 0.35;
    pos.y += u.uPointer.value.y * 0.25;
    camera.position.lerp(pos, 1 - Math.exp(-4 * dt));
    camera.lookAt(0, 0, 0);
    if (group.current) {
      group.current.rotation.y = damp(
        group.current.rotation.y,
        turn.current + u.uPointer.value.x * 0.2,
        4,
        dt,
      );
      group.current.rotation.x = damp(
        group.current.rotation.x,
        u.uPointer.value.y * 0.08,
        4,
        dt,
      );
    }
    if (chroma.current) {
      const velocity =
        performance.now() - v.scrollT < 120 ? Math.abs(v.scrollV) : 0;
      chroma.current.offset.set(
        0.00012 + velocity * 0.00055,
        0.00008 + velocity * 0.00035,
      );
    }
  });
  return (
    <>
      <ambientLight intensity={1.1} />
      <directionalLight position={[3, 5, 4]} intensity={3} color="#d6c5ff" />
      <group ref={group}>
        <Instances items={data.plates} material={data.metal} />
        <Instances items={data.edges} material={data.glow} />
        <Instances items={data.posts} material={data.metal} />
        <mesh position={[0, -1.93, 0]}>
          <cylinderGeometry args={[1.85, 2, 0.13, 64]} />
          <meshStandardMaterial
            color="#231a38"
            metalness={0.85}
            roughness={0.23}
          />
        </mesh>
        {[1.55, 1.9, 2.15].map((r) => (
          <mesh key={r} position={[0, -1.84, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[r, 0.008, 8, 96]} />
            <meshBasicMaterial color="#9d61ff" />
          </mesh>
        ))}
      </group>
      <points material={data.particle}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[data.particles, 3]}
          />
        </bufferGeometry>
      </points>
      <gridHelper
        args={[30, 40, "#483064", "#271c3c"]}
        position={[0, -2.05, 0]}
      />
      <EffectComposer multisampling={0}>
        <Bloom intensity={0.65} luminanceThreshold={1} mipmapBlur />
        <ChromaticAberration
          ref={chroma}
          offset={[0.00012, 0.00008]}
          radialModulation
        />
        <Noise opacity={0.025} />
        <Vignette darkness={0.35} offset={0.25} />
      </EffectComposer>
    </>
  );
}
class SceneBoundary extends Component<
  { children: React.ReactNode; onFailure: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
export default function Scene() {
  const enabled = useWebGLBudget(),
    turn = useRef(0.35),
    root = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false),
    [exploded, setExploded] = useState(false),
    [failed, setFailed] = useState(false),
    [visible, setVisible] = useState(true);
  const fail = useCallback(() => {
    setFailed(true);
    markSceneReady();
  }, []);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    if (root.current) observer.observe(root.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (enabled === false || failed) markSceneReady();
  }, [enabled, failed]);
  return (
    <div
      className="scene"
      ref={root}
      aria-label="Interactive architectural tower"
    >
      {!enabled || failed ? (
        <div className="sceneFallback" />
      ) : (
        <>
          <SceneBoundary onFailure={fail}>
            <Canvas
              camera={{ position: [5, 3, 7], fov: 38 }}
              dpr={[
                1,
                Math.min(
                  typeof window === "undefined" ? 1 : window.devicePixelRatio,
                  2,
                ),
              ]}
              frameloop={visible ? "always" : "never"}
              gl={{
                alpha: true,
                antialias: true,
                powerPreference: "high-performance",
              }}
            >
              <Tower
                turn={turn}
                paused={paused}
                exploded={exploded}
                onLowPower={() => {
                  exhaustWebGLBudget();
                  fail();
                }}
              />
            </Canvas>
          </SceneBoundary>
          <div className="sceneControls">
            <button
              onClick={() => {
                turn.current -= Math.PI / 4;
              }}
              aria-label="Rotate tower left"
            >
              ↶
            </button>
            <button
              onClick={() => {
                turn.current += Math.PI / 4;
              }}
              aria-label="Rotate tower right"
            >
              ↷
            </button>
            <button
              onClick={() => setExploded(!exploded)}
              aria-pressed={exploded}
              aria-label="Exploded view"
            >
              ◇
            </button>
            <button
              onClick={() => setPaused(!paused)}
              aria-label={
                paused ? "Enable camera motion" : "Pause camera motion"
              }
            >
              {paused ? "▶" : "Ⅱ"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
