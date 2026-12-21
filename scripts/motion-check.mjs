import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-p", "3129"],
  { stdio: "ignore" },
);
let browser;
try {
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch("http://localhost:3129")).ok) break;
    } catch {}
    await sleep(500);
  }
  browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--enable-webgl", "--use-angle=swiftshader"],
  });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("http://localhost:3129", { waitUntil: "networkidle" });
  await page
    .locator(".entryCurtain")
    .waitFor({ state: "hidden", timeout: 30000 });
  const info = await page.evaluate(() => {
    const gl = document.createElement("canvas").getContext("webgl2");
    const ext = gl?.getExtension("WEBGL_debug_renderer_info");
    const renderer =
      gl && ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "unknown";
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return {
      renderer,
      heroCanvas: !!document.querySelector(".scene canvas"),
      fallback: !!document.querySelector(".scene .sceneFallback"),
    };
  });
  await page.screenshot({ path: join(tmpdir(), "portfolio-entry-qa.png") });
  await page.mouse.move(700, 450);
  await page.mouse.wheel(0, 1500);
  await sleep(1500);
  const scroll1 = await page.evaluate(() => scrollY);
  await page.mouse.wheel(0, 700);
  await sleep(1500);
  const scroll2 = await page.evaluate(() => scrollY);
  await page.screenshot({ path: join(tmpdir(), "portfolio-gallery-qa.png") });
  console.log(
    JSON.stringify(
      {
        info,
        scroll1,
        scroll2,
        errors,
        screenshots: [
          join(tmpdir(), "portfolio-entry-qa.png"),
          join(tmpdir(), "portfolio-gallery-qa.png"),
        ],
      },
      null,
      2,
    ),
  );
} finally {
  await browser?.close();
  server.kill();
}
