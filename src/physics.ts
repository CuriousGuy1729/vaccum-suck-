export type Obstacle = { x: number; z: number; r: number };
const trees = [
  [-13, -11],
  [-10, -6],
  [-13, -2],
  [-11, 5],
  [-13, 10],
  [-6, 12],
  [-3, -12],
  [2, -12],
  [10, -11],
  [13, -6],
  [12, 0],
  [13, 6],
  [10, 12],
  [-2, 8],
  [1, 11],
  [-3, -5],
];
export const parkObstacles: Obstacle[] = [
  { x: 2.8, z: -5, r: 2.05 },
  ...trees.map(([x, z]) => ({ x, z, r: 0.23 })),
  ...[
    [-3, -1],
    [1, -1],
    [9, 5],
    [-9, -6],
    [-2, 9],
  ].map(([x, z]) => ({ x, z, r: 0.7 })),
];
export function obstaclesFor(world: number): Obstacle[] {
  return world === 0
    ? parkObstacles
    : world === 1 || world === 2 || world === 3
      ? [-1, 1].flatMap((side) =>
          [0, 1, 2].map((i) => ({
            x: side * (world === 1 ? 10 : 11),
            z: -9 + i * (world === 1 ? 8 : 9),
            r: world === 1 ? 2.7 : 2.9,
          })),
        )
      : [-1, 1].flatMap((side) =>
          [0, 1, 2].map((i) => ({ x: side * 11, z: -9 + i * 9, r: 2.2 })),
        );
}
export function resolveObstacles(
  p: { x: number; z: number },
  radius: number,
  obstacles: Obstacle[],
) {
  for (const o of obstacles) {
    const x = p.x - o.x,
      z = p.z - o.z,
      d = Math.hypot(x, z);
    if (d < o.r + radius) {
      const a = d > 0.001 ? x / d : 1,
        b = d > 0.001 ? z / d : 0;
      p.x = o.x + a * (o.r + radius);
      p.z = o.z + b * (o.r + radius);
    }
  }
}
export function blocked(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  obstacles: Obstacle[],
) {
  const vx = bx - ax,
    vz = bz - az,
    len = vx * vx + vz * vz;
  return obstacles.some((o) => {
    const t = Math.max(
      0,
      Math.min(1, ((o.x - ax) * vx + (o.z - az) * vz) / (len || 1)),
    );
    return Math.hypot(o.x - (ax + vx * t), o.z - (az + vz * t)) < o.r * 0.93;
  });
}
