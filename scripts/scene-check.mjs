import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-p", "3128"],
  { stdio: "ignore" },
);
let browser;
try {
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch("http://localhost:3128")).ok) break;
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
  await page.addInitScript(() => {
    const original = WebGLRenderingContext.prototype.getParameter;
    const original2 = WebGL2RenderingContext.prototype.getParameter;
    WebGLRenderingContext.prototype.getParameter = function (p) {
      return p === 37446 ? "GPU test" : original.call(this, p);
    };
    WebGL2RenderingContext.prototype.getParameter = function (p) {
      return p === 37446 ? "GPU test" : original2.call(this, p);
    };
  });
  await page.goto("http://localhost:3128", { waitUntil: "networkidle" });
  await page.locator(".scene canvas").waitFor({ timeout: 20000 });
  await page
    .locator(".entryCurtain")
    .waitFor({ state: "hidden", timeout: 30000 });
  await sleep(150);
  const file = join(tmpdir(), "ameer-hero-qa.png");
  await page.screenshot({ path: file });
  console.log(JSON.stringify({ canvas: true, screenshot: file, errors }));
  if (errors.length) process.exitCode = 1;
} finally {
  await browser?.close();
  server.kill();
}
