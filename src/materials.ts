import * as THREE from "three";
// Authored procedural PBR surfaces. Seeded noise keeps the scene reproducible.
export function seeded(n: number) {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}
const cache = new Map<string, THREE.MeshStandardMaterial>();
export function surface(
  kind: "stone" | "paving" | "soil" | "bark" | "metal" | "wood",
  repeat = 4,
) {
  const key = kind + repeat;
  if (cache.has(key)) return cache.get(key)!;
  const size = 512,
    c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  const palette = {
    stone: [103, 108, 104],
    paving: [121, 119, 111],
    soil: [49, 59, 39],
    bark: [71, 61, 46],
    metal: [55, 61, 61],
    wood: [81, 61, 42],
  }[kind];
  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      let noise =
        (seeded(x * 7 + y * 131) - 0.5) * 24 +
        Math.sin(x * 0.07 + y * 0.017) * 3;
      if (kind === "bark" || kind === "wood")
        noise +=
          Math.sin(x * 0.22 + Math.sin(y * 0.018) * 2) * 11 +
          Math.sin(x * 0.76 + y * 0.006) * 6;
      if (kind === "paving") {
        const row = Math.floor(y / 128),
          xx = (x + (row % 2) * 128) % 256;
        if (xx < 3 || y % 128 < 3) noise -= 36;
        if (xx < 6 || y % 128 < 6) noise += 8;
      }
      for (let k = 0; k < 3; k++) img.data[i + k] = palette[k] + noise;
      img.data[i + 3] = 255;
    }
  ctx.putImageData(img, 0, 0);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeat, repeat);
  map.anisotropy = 2;
  const nc = document.createElement("canvas");
  nc.width = nc.height = size;
  const nctx = nc.getContext("2d")!;
  const ni = nctx.createImageData(size, size);
  const h = (x: number, y: number) =>
    img.data[(((y + size) % size) * size + ((x + size) % size)) * 4] / 255;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const n = new THREE.Vector3(
        (h(x - 1, y) - h(x + 1, y)) * 2,
        (h(x, y - 1) - h(x, y + 1)) * 2,
        1,
      ).normalize();
      const i = (y * size + x) * 4;
      ni.data[i] = (n.x * 0.5 + 0.5) * 255;
      ni.data[i + 1] = (n.y * 0.5 + 0.5) * 255;
      ni.data[i + 2] = (n.z * 0.5 + 0.5) * 255;
      ni.data[i + 3] = 255;
    }
  nctx.putImageData(ni, 0, 0);
  const normal = new THREE.CanvasTexture(nc);
  normal.wrapS = normal.wrapT = THREE.RepeatWrapping;
  normal.repeat.set(repeat, repeat);
  normal.anisotropy = 2;
  const m = new THREE.MeshStandardMaterial({
    map,
    normalMap: normal,
    normalScale: new THREE.Vector2(
      kind === "bark" ? 0.85 : 0.35,
      kind === "bark" ? 0.85 : 0.35,
    ),
    roughness: kind === "metal" ? 0.5 : 0.92,
    metalness: kind === "metal" ? 0.65 : 0,
  });
  cache.set(key, m);
  return m;
}
export function leafTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  const leaf = (x: number, y: number, a: number, size: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    const g = ctx.createLinearGradient(0, -size, 0, size);
    g.addColorStop(0, "#9aa677");
    g.addColorStop(0.5, "#71835a");
    g.addColorStop(1, "#4e6248");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, size);
    ctx.bezierCurveTo(
      -size * 0.75,
      size * 0.2,
      -size * 0.6,
      -size * 0.7,
      0,
      -size,
    );
    ctx.bezierCurveTo(
      size * 0.6,
      -size * 0.7,
      size * 0.75,
      size * 0.2,
      0,
      size,
    );
    ctx.fill();
    ctx.strokeStyle = "#b5bc9366";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, size);
    ctx.lineTo(0, -size * 0.8);
    ctx.stroke();
    ctx.restore();
  };
  ctx.strokeStyle = "#675f45";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(128, 248);
  ctx.bezierCurveTo(134, 160, 110, 90, 130, 14);
  ctx.stroke();
  for (let i = 0; i < 13; i++) {
    const y = 24 + i * 15;
    const side = i % 2 ? 1 : -1;
    const x = 126 + side * (30 + seeded(i) * 35);
    ctx.strokeStyle = "#6b7252";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(128, y + 20);
    ctx.lineTo(x, y);
    ctx.stroke();
    leaf(x, y, side * (0.6 + seeded(i + 5) * 0.4), 17 + seeded(i + 7) * 9);
    leaf(126 - side * 20, y + 11, -side * 0.6, 17);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 2;
  return t;
}
