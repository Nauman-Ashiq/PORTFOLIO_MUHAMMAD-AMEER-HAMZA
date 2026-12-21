let ready = false;
export function markSceneReady() {
  if (ready || typeof window === "undefined") return;
  ready = true;
  window.dispatchEvent(new Event("portfolio-scene-ready"));
}
export function waitForScene() {
  if (ready) return Promise.resolve();
  return new Promise<void>((resolve) => {
    const done = () => {
      clearTimeout(timer);
      window.removeEventListener("portfolio-scene-ready", done);
      resolve();
    };
    const timer = window.setTimeout(done, 3500);
    window.addEventListener("portfolio-scene-ready", done, { once: true });
  });
}
