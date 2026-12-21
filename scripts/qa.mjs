import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import process from "node:process";
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-p", "3127"],
  { stdio: "ignore" },
);
let browser;
try {
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch("http://localhost:3127")).ok) break;
    } catch {}
    await sleep(500);
  }
  browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: ["--enable-webgl", "--use-angle=swiftshader"],
  });
  const errors = [];
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.status() + " " + r.url());
  });
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("http://localhost:3127", { waitUntil: "networkidle" });
  await page
    .locator(".entryCurtain")
    .waitFor({ state: "hidden", timeout: 30000 });
  await page
    .locator(".scene canvas, .scene .sceneFallback")
    .first()
    .waitFor({ timeout: 15000 });
  await sleep(1500);
  const fps = await page.evaluate(
    () =>
      new Promise((resolve) => {
        let n = 0;
        const start = performance.now();
        function frame(t) {
          n++;
          if (t - start > 1000) resolve(Math.round((n * 1000) / (t - start)));
          else requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      }),
  );
  await page.getByRole("button", { name: /Ministry of Interior/ }).click();
  await page.getByRole("link", { name: /Open project file/ }).click();
  await page.waitForURL("**/work/ministry-of-interior");
  await page.getByRole("link", { name: /Next project/ }).click();
  await page.waitForURL("**/work/wathbah-pavilion");
  await page.getByRole("link", { name: /Portfolio/ }).click();
  await page.waitForURL("http://localhost:3127/");
  await page.getByRole("link", { name: "Process", exact: true }).click();
  await sleep(1500);
  const pinned = await page.locator(".pin-spacer").count();
  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  mobile.on("pageerror", (e) => errors.push(e.message));
  await mobile.goto("http://localhost:3127", { waitUntil: "networkidle" });
  await mobile.getByRole("button", { name: "Menu" }).click();
  await mobile
    .getByRole("navigation", { name: "Mobile navigation" })
    .getByRole("link", { name: "Work" })
    .click();
  const mobileResult = await mobile.evaluate(() => ({
    width: innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    canvas: document.querySelectorAll("canvas").length,
  }));
  console.log(
    JSON.stringify(
      {
        desktopRoutes: "passed",
        pinnedSpacers: pinned,
        headlessSoftwareRAF: fps,
        mobile: mobileResult,
        errors,
      },
      null,
      2,
    ),
  );
  if (
    errors.length ||
    mobileResult.scrollWidth > mobileResult.width ||
    pinned < 1
  )
    process.exitCode = 1;
} finally {
  await browser?.close();
  server.kill();
}
