import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-p", "3130"],
  { stdio: "ignore" },
);
let browser;
try {
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch("http://localhost:3130")).ok) break;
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
    sessionStorage.setItem("portfolio-entry", "seen");
    for (const proto of [
      WebGLRenderingContext.prototype,
      WebGL2RenderingContext.prototype,
    ]) {
      const original = proto.getParameter;
      proto.getParameter = function (p) {
        return p === 37446 ? "QA hardware" : original.call(this, p);
      };
    }
  });
  await page.goto("http://localhost:3130", { waitUntil: "domcontentloaded" });
  await page
    .locator("#work")
    .evaluate((el) =>
      window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY + 5),
    );
  await page.locator(".galleryCanvas canvas").waitFor({ timeout: 20000 });
  await sleep(800);
  await page.screenshot({
    path: join(tmpdir(), "portfolio-webgl-gallery.png"),
  });
  console.log(
    JSON.stringify(
      {
        webglGallery: true,
        errors,
        screenshot: join(tmpdir(), "portfolio-webgl-gallery.png"),
      },
      null,
      2,
    ),
  );
  if (errors.length) process.exitCode = 1;
} finally {
  await browser?.close();
  server.kill();
}
