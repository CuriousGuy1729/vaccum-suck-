import { chromium } from "@playwright/test";
import serverChromium from "@sparticuz/chromium";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath:
    process.env.CHROMIUM_PATH || (await serverChromium.executablePath()),
  args: [
    ...serverChromium.args,
    "--enable-webgl",
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
  ],
  headless: true,
});
const page = await browser.newPage({
  viewport: { width: 720, height: 560 },
  storageState: {
    cookies: [],
    origins: [
      {
        origin: "http://localhost:5173",
        localStorage: [
          {
            name: "vacuum-king-v1",
            value: JSON.stringify({ version: 1, quality: 0 }),
          },
        ],
      },
    ],
  },
});
page.setDefaultTimeout(90000);
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const state = () =>
  page.evaluate(() => {
    const s = window.__vacuumTest.useGame.getState();
    return {
      screen: s.screen,
      total: s.total,
      coins: s.coins,
      cargo: s.cargo,
      storage: s.storage,
      levels: s.levels,
      world: s.world,
      challengeDone: s.challengeDone,
    };
  });
const fixture = async (data) =>
  page.evaluate((data) => {
    window.__vacuumTest.useGame.getState().set(data);
    if (data.screen && data.screen !== "play") {
      window.__vacuumTest.controls.suck = false;
      if (document.pointerLockElement) document.exitPointerLock();
    }
  }, data);
await page.goto("http://localhost:5173");
await page.waitForSelector(".start-button");
assert.equal((await state()).screen, "menu");
console.log("PASS new title screen");
await page.getByRole("button", { name: "BEGIN EXPEDITION" }).click();
assert.equal((await state()).screen, "play");
await page.waitForFunction(
  () => window.__vacuumTest.controls.frames > 12,
  null,
  { timeout: 90000 },
);
await page.keyboard.down(" ");
await page.waitForFunction(
  () => window.__vacuumTest.useGame.getState().total > 0,
  null,
  { timeout: 90000 },
);
await page.waitForTimeout(1000);
await page.keyboard.up(" ");
let s = await state();
assert(s.total > 0, "Real first-person suction must collect objects");
assert(s.cargo > 0);
console.log("PASS actual 3D suction:", s.total, "recovered");
// Verify the fallback with actual pointer drags as pointer lock may be declined in CI.
await page.evaluate(() => {
  if (document.pointerLockElement) document.exitPointerLock();
});
await page.waitForTimeout(200);
await fixture({ screen: "play" });
await page.mouse.move(350, 280);
const look = await page.evaluate(() => window.__vacuumTest.controls.angle);
await page.mouse.down({ button: "right" });
await page.mouse.move(460, 310, { steps: 5 });
await page.mouse.up({ button: "right" });
assert.notEqual(
  await page.evaluate(() => window.__vacuumTest.controls.angle),
  look,
);
console.log("PASS first-person right-drag camera fallback");
const beforeMove = await page.evaluate(() => ({
  ...window.__vacuumTest.controls.player,
}));
await page.keyboard.down("w");
await page.waitForTimeout(1800);
await page.keyboard.up("w");
const afterMove = await page.evaluate(() => ({
  ...window.__vacuumTest.controls.player,
}));
assert(
  Math.hypot(afterMove.x - beforeMove.x, afterMove.z - beforeMove.z) > 0.01,
);
console.log("PASS camera-relative movement");
// Open workshop with the real shortcut, which must also release pointer lock.
await page.keyboard.press("g");
await page.locator(".purchase-button").waitFor();
assert.equal((await state()).screen, "garage");
const balance = (await state()).coins;
await page.locator(".purchase-button").click();
s = await state();
assert.equal(s.levels[0], 1);
assert.equal(s.coins, balance - 60);
console.log("PASS workshop purchase");
await page.reload();
await page.waitForSelector(".start-button");
s = await state();
assert.equal(s.levels[0], 1);
assert(s.storage > 0);
console.log("PASS cargo, upgrades and currency save/reload");
await page.getByTitle("Settings", { exact: true }).click();
await page.getByRole("slider", { name: "Sound effects" }).fill("0.3");
assert.equal(
  await page.evaluate(() => window.__vacuumTest.useGame.getState().sound),
  0.3,
);
console.log("PASS redesigned settings");
await fixture({ screen: "menu" });
await page
  .getByRole("button", { name: "FIELD ASSIGNMENTS", exact: true })
  .click();
await page.getByRole("button", { name: "ACCEPT CONTRACT" }).click();
assert.equal((await state()).screen, "play");
await page.evaluate(() => {
  const s = window.__vacuumTest.useGame.getState();
  s.sell();
  for (let i = 0; i < 20; i++) s.collect(3, false, "Paper");
});
await page.waitForTimeout(1500);
assert((await state()).challengeDone);
console.log("PASS deposit and timed-contract rewards");
await fixture({ screen: "worlds", coins: 10000 });
for (let i = 1; i < 5; i++) {
  await page.locator(".destination-row").nth(i).click();
  assert.equal((await state()).world, i);
  await page.waitForTimeout(600);
  if (i < 4) await fixture({ screen: "worlds" });
}
console.log("PASS all destination unlocks and deployments");
await fixture({ screen: "pause" });
await page
  .getByRole("button", { name: "COLLECTION ARCHIVE", exact: true })
  .click();
assert.equal(await page.locator(".inventory-grid>div").count(), 15);
console.log("PASS collection archive");
await fixture({ screen: "play", world: 0 });
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(600);
assert(await page.locator(".touch-controls").isVisible());
assert(await page.locator(".touch-extract").isVisible());
const overflow = await page.evaluate(
  () => document.documentElement.scrollWidth > innerWidth,
);
assert(!overflow);
console.log("PASS touch controls and mobile layout");
await page.evaluate(() => localStorage.setItem("vacuum-king-v1", "{broken"));
await page.reload();
await page.waitForSelector(".start-button");
assert.equal((await state()).coins, 120);
console.log("PASS corrupted save recovery");
assert.deepEqual(errors, []);
console.log("PASS zero browser runtime errors");
await browser.close();
