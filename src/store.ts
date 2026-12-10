import { create } from "zustand";
export const upgrades = [
  {
    name: "Suction power",
    desc: "Pull heavier finds with a stronger motor.",
    icon: "power",
    base: 60,
  },
  {
    name: "Suction range",
    desc: "Reach a little further. Collect a lot more.",
    icon: "range",
    base: 45,
  },
  {
    name: "Storage capacity",
    desc: "More room for your next big cleanup.",
    icon: "storage",
    base: 50,
  },
  {
    name: "Movement speed",
    desc: "Less traveling. More treasure hunting.",
    icon: "speed",
    base: 40,
  },
];
const initial = {
  coins: 120,
  levels: [0, 0, 0, 0],
  total: 0,
  sold: 0,
  rares: 0,
  world: 0,
  unlocked: 0,
  music: 0.2,
  sound: 0.5,
  sensitivity: 1,
  quality:
    typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches
      ? 0
      : 1,
  best: 0,
  challengeDone: false,
  storage: 0,
  cargo: 0,
  inventory: {},
};
let saved: any = {};
try {
  const data = JSON.parse(localStorage.getItem("vacuum-king-v1") || "null");
  if (data?.version === 1) {
    for (const [key, def] of Object.entries(initial)) {
      const v = data[key];
      if (typeof def === "number" && Number.isFinite(v) && v >= 0)
        saved[key] = v;
      else if (typeof def === "boolean" && typeof v === "boolean")
        saved[key] = v;
    }
    if (
      Array.isArray(data.levels) &&
      data.levels.length === 4 &&
      data.levels.every((n: any) => Number.isInteger(n) && n >= 0 && n <= 5)
    )
      saved.levels = data.levels;
    if (data.inventory && typeof data.inventory === "object")
      saved.inventory = Object.fromEntries(
        Object.entries(data.inventory).filter(
          ([k, v]) => k.length < 30 && Number.isFinite(v) && Number(v) >= 0,
        ),
      );
    for (const k of ["world", "unlocked"])
      saved[k] = Math.min(4, Math.floor(saved[k] || 0));
    saved.world = Math.min(saved.world, saved.unlocked);
    for (const k of ["music", "sound", "sensitivity"])
      if (saved[k] !== undefined) saved[k] = Math.min(1, saved[k]);
    saved.storage = Math.min(
      saved.storage || 0,
      20 + (saved.levels || initial.levels)[2] * 10,
    );
  }
} catch {}
export const useGame = create<any>((set, get) => ({
  ...initial,
  ...saved,
  screen: "menu",
  target: null,
  lastValue: 0,
  sucking: false,
  combo: 0,
  lastCollect: 0,
  notice: "",
  challenge: false,
  remaining: 60,
  challengeCount: 0,
  notify: (notice: string) => {
    set({ notice });
    setTimeout(() => {
      if (get().notice === notice) set({ notice: "" });
    }, 3300);
  },
  collect: (value: number, rare: boolean, kind: string) => {
    const s = get();
    if (s.storage >= 20 + s.levels[2] * 10) return false;
    const combo =
      Date.now() - s.lastCollect < 2400 ? Math.min(10, s.combo + 1) : 1;
    set({
      lastValue: Math.round(value * (1 + Math.floor(combo / 3) * 0.25)),
      storage: s.storage + 1,
      cargo: s.cargo + Math.round(value * (1 + Math.floor(combo / 3) * 0.25)),
      combo,
      best: Math.max(s.best, combo),
      lastCollect: Date.now(),
      total: s.total + 1,
      rares: s.rares + (rare ? 1 : 0),
      challengeCount: s.challengeCount + (s.challenge ? 1 : 0),
      inventory: { ...s.inventory, [kind]: (s.inventory[kind] || 0) + 1 },
    });
    if (s.total + 1 === 25) {
      set({ coins: get().coins + 50 });
      s.notify("FIELD ASSIGNMENT COMPLETE · +50 CREDITS");
    }
    if (rare) s.notify("RARE SALVAGE RECOVERED · GOLDEN ACORN");
    get().save();
    return true;
  },
  sell: () => {
    const s = get();
    if (!s.storage) {
      s.notify("RECOVERY TANK EMPTY · Find salvage to extract.");
      return;
    }
    set({
      coins: s.coins + s.cargo,
      sold: s.sold + s.cargo,
      storage: 0,
      cargo: 0,
    });
    s.notify(`DEPOSIT COMPLETE · +${s.cargo} CREDITS`);
    get().save();
  },
  buy: (i: number) => {
    const s = get(),
      cost = Math.floor(upgrades[i].base * Math.pow(1.7, s.levels[i]));
    if (s.levels[i] >= 5 || s.coins < cost) return;
    const levels = [...s.levels];
    levels[i]++;
    set({ levels, coins: s.coins - cost });
    s.notify(`${upgrades[i].name} upgraded to level ${levels[i] + 1}!`);
    get().save();
  },
  save: () => {
    const s = get();
    let out: any = { version: 1 };
    Object.keys(initial).forEach((k) => (out[k] = s[k]));
    out.inventory = s.inventory;
    try {
      localStorage.setItem("vacuum-king-v1", JSON.stringify(out));
    } catch {
      s.notify("Device storage is unavailable. Progress cannot be saved.");
    }
  },
  set: (p: any) => set(p),
}));
export function tone(freq = 500, duration = 0.09) {
  const s = useGame.getState();
  if (!s.sound) return;
  try {
    const A =
      (window as any).AudioContext || (window as any).webkitAudioContext;
    const ctx = (window as any).__audio || ((window as any).__audio = new A());
    const o = ctx.createOscillator(),
      g = ctx.createGain();
    o.connect(g);
    g.connect(ctx.destination);
    o.frequency.setValueAtTime(freq, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(
      freq * 1.7,
      ctx.currentTime + duration,
    );
    g.gain.setValueAtTime(s.sound * 0.09, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    o.start();
    o.stop(ctx.currentTime + duration);
  } catch {}
}
export const controls = {
  keys: new Set<string>(),
  suck: false,
  mobileX: 0,
  mobileZ: 0,
  boost: false,
  player: { x: 0, z: 3 },
  angle: 0,
  cam: 0,
  pitch: -0.22,
  locked: false,
  dragLook: false,
  lookX: 0,
  lookY: 0,
  frames: 0,
  lastDelta: 0,
  nozzle: { x: 0, y: 1, z: 6 },
  look: { x: 0, y: 0, z: -1 },
};
