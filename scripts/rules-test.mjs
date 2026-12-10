import assert from "node:assert/strict";
import fs from "node:fs/promises";
import ts from "typescript";
const memory = new Map();
globalThis.localStorage = {
  getItem: (k) => memory.get(k) || null,
  setItem: (k, v) => memory.set(k, String(v)),
  removeItem: (k) => memory.delete(k),
};
async function load(path, nonce = "") {
  let source = ts.transpileModule(await fs.readFile(path, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2020,
    },
  }).outputText;
  source = source.replace(
    'from "zustand"',
    `from "${import.meta.resolve("zustand")}"`,
  );
  return import(
    "data:text/javascript;base64," +
      Buffer.from(source + "\n//" + nonce).toString("base64")
  );
}
const { useGame, upgrades } = await load("src/store.ts");
let g = useGame.getState();
assert.equal(g.screen, "menu");
assert.equal(g.coins, 120);
g.set({ coins: 100000 });
for (let i = 0; i < 4; i++)
  for (let lvl = 0; lvl < 5; lvl++) {
    g = useGame.getState();
    const before = g.coins;
    g.buy(i);
    assert.equal(useGame.getState().levels[i], lvl + 1);
    assert.equal(
      before - useGame.getState().coins,
      Math.floor(upgrades[i].base * 1.7 ** lvl),
    );
  }
g = useGame.getState();
const capped = g.coins;
g.buy(0);
assert.equal(useGame.getState().coins, capped);
assert.equal(useGame.getState().levels[0], 5);
console.log("PASS all 20 upgrade purchases, exact pricing and level caps");
g.set({ coins: 0, levels: [0, 0, 0, 0] });
g.buy(0);
assert.equal(useGame.getState().levels[0], 0);
assert.equal(useGame.getState().coins, 0);
console.log("PASS insufficient-credit guard");
g.set({
  storage: 0,
  cargo: 0,
  total: 0,
  combo: 0,
  lastCollect: 0,
  inventory: {},
});
for (let i = 0; i < 20; i++)
  assert(useGame.getState().collect(3, false, "Paper"));
assert.equal(useGame.getState().storage, 20);
assert.equal(useGame.getState().collect(99, true, "Golden acorn"), false);
assert.equal(useGame.getState().storage, 20);
const value = useGame.getState().cargo;
assert(value > 60);
useGame.getState().sell();
assert.equal(useGame.getState().coins, value);
assert.equal(useGame.getState().storage, 0);
assert.equal(useGame.getState().cargo, 0);
console.log("PASS capacity guard, combo bonus and exact deposit payout");
useGame.getState().collect(35, true, "Golden acorn");
assert.equal(useGame.getState().rares, 1);
useGame.getState().save();
const reloaded = await load("src/store.ts", "reload");
assert.equal(reloaded.useGame.getState().inventory["Golden acorn"], 1);
assert.equal(reloaded.useGame.getState().storage, 1);
console.log("PASS rare discovery and saved cargo / archive");
memory.set("vacuum-king-v1", "{broken");
const recovered = await load("src/store.ts", "broken");
assert.equal(recovered.useGame.getState().coins, 120);
memory.set(
  "vacuum-king-v1",
  JSON.stringify({
    version: 1,
    coins: -100,
    levels: [999],
    world: 999,
    unlocked: 999,
    inventory: null,
    storage: 9999,
  }),
);
const validated = await load("src/store.ts", "invalid");
assert.equal(validated.useGame.getState().coins, 120);
assert.deepEqual(validated.useGame.getState().levels, [0, 0, 0, 0]);
assert.equal(validated.useGame.getState().world, 4);
assert.equal(validated.useGame.getState().storage, 20);
console.log("PASS corrupted and malformed save validation");
const physics = await load("src/physics.ts");
const p = { x: 0.2, z: 0 };
physics.resolveObstacles(p, 0.3, [{ x: 0, z: 0, r: 1 }]);
assert(Math.abs(p.x - 1.3) < 1e-8);
assert(physics.blocked(-2, 0, 2, 0, [{ x: 0, z: 0, r: 1 }]));
assert(!physics.blocked(-2, 2, 2, 2, [{ x: 0, z: 0, r: 1 }]));
console.log("PASS player collision and suction line-of-sight rules");
for (const f of await fs.readdir("public/assets")) {
  if (!f.endsWith(".glb")) continue;
  const b = await fs.readFile("public/assets/" + f);
  assert.equal(b.toString("ascii", 0, 4), "glTF");
  assert.equal(b.readUInt32LE(4), 2);
  assert.equal(b.readUInt32LE(8), b.length);
}
console.log("PASS all local GLB headers and byte lengths");
