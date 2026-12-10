import { chromium } from "@playwright/test";
import c from "@sparticuz/chromium";
const browser = await chromium.launch({
  executablePath: await c.executablePath(),
  args: [
    ...c.args,
    "--enable-webgl",
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
  ],
  headless: true,
});
const page = await browser.newPage({ viewport: { width: 1100, height: 760 } });
page.on("pageerror", (e) => console.log("ERROR", e.message));
page.on("console", (m) => {
  if (m.type() === "error") console.log("CONSOLE", m.text());
});
await page.addInitScript(
  (quality) =>
    localStorage.setItem(
      "vacuum-king-v1",
      JSON.stringify({ version: 1, quality }),
    ),
  Number(process.env.QUALITY || 0),
);
await page.goto("http://localhost:5173");
await page.waitForFunction(
  () => window.__vacuumTest?.controls.frames > 12,
  null,
  { timeout: 120000 },
);
if (process.env.ONLY !== "play")
  await page.screenshot({ path: "/tmp/rework-menu.png", timeout: 90000 });
console.log("menu captured");
await page.evaluate(() =>
  window.__vacuumTest.useGame.getState().set({ screen: "play" }),
);
await page.waitForTimeout(2500);
await page.screenshot({ path: "/tmp/rework-play.png", timeout: 90000 });
console.log("play captured");
if (process.env.ONLY === "play") {
  await browser.close();
  process.exit(0);
}
await page.keyboard.down(" ");
await page.waitForTimeout(10000);
await page.keyboard.up(" ");
console.log(
  "COLLECTED",
  await page.evaluate(() => window.__vacuumTest.useGame.getState().total),
);
await page.keyboard.press("g");
await page.waitForTimeout(1500);
await page.screenshot({ path: "/tmp/rework-workshop.png", timeout: 40000 });
console.log("workshop captured");
await page.setViewportSize({ width: 390, height: 844 });
await page.evaluate(() =>
  window.__vacuumTest.useGame.getState().set({ screen: "menu" }),
);
await page.waitForTimeout(1500);
await page.screenshot({ path: "/tmp/rework-mobile.png", timeout: 40000 });
console.log("mobile captured");
await browser.close();
