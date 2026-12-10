import { NodeIO } from "@gltf-transform/core";
import { dedup, flatten, join, weld, prune } from "@gltf-transform/functions";
import fs from "node:fs/promises";
const io = new NodeIO();
for (const f of await fs.readdir("public/assets")) {
  if (!f.endsWith(".glb")) continue;
  const p = "public/assets/" + f;
  const doc = await io.read(p);
  await doc.transform(dedup(), flatten(), join(), weld(), prune());
  await io.write(p, doc);
  console.log(f, (await fs.stat(p)).size);
}
