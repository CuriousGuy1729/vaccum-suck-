import { Canvas, useThree } from "@react-three/fiber";
import { useFrame } from "@react-three/fiber";
import { Sky, Environment, Lightformer } from "@react-three/drei";
import {
  EffectComposer,
  Bloom,
  Vignette,
  Noise,
} from "@react-three/postprocessing";
import { useMemo, useRef, memo } from "react";
import * as THREE from "three";
import { controls, useGame, tone } from "./store";
import { obstaclesFor, resolveObstacles, blocked } from "./physics";
import Park, { Model as Asset, Block as Box } from "./Park";
import EnvironmentWorld from "./Environments";
import FirstPerson from "./FirstPerson";
import Atmosphere from "./Sky";
export { ToolPreview as Vacuum } from "./FirstPerson";
const kinds = [
  { name: "Paper", c: "#c6c4b6", value: 3, mass: 0, s: [0.27, 0.04, 0.32] },
  { name: "Soda can", c: "#855348", value: 5, mass: 0, s: [0.12, 0.26, 0.12] },
  { name: "Bottle", c: "#648979", value: 6, mass: 0, s: [0.1, 0.35, 0.1] },
  { name: "Cardboard", c: "#887357", value: 9, mass: 1, s: [0.4, 0.3, 0.35] },
  { name: "Tire", c: "#34483e", value: 16, mass: 2, s: [0.4, 0.3, 0.4] },
  {
    name: "Golden acorn",
    c: "#f5c747",
    value: 35,
    mass: 0,
    s: [0.2, 0.25, 0.2],
  },
  { name: "Crate", c: "#ab7950", value: 20, mass: 2, s: [0.65, 0.6, 0.6] },
  { name: "Leaf", c: "#b9a25a", value: 2, mass: 0, s: [0.22, 0.035, 0.3] },
  { name: "Toy block", c: "#7e8584", value: 8, mass: 0, s: [0.22, 0.22, 0.22] },
  {
    name: "Recycling bin",
    c: "#3f544b",
    value: 24,
    mass: 2,
    s: [0.5, 0.7, 0.5],
  },
  { name: "Chair", c: "#ba8b5b", value: 30, mass: 2, s: [0.6, 0.8, 0.6] },
  {
    name: "Traffic cone",
    c: "#af5c28",
    value: 15,
    mass: 1,
    s: [0.35, 0.5, 0.35],
  },
  { name: "Shopping cart", c: "#aabbb2", value: 65, mass: 3, s: [0.7, 1.2, 1] },
  {
    name: "Compact car",
    c: "#7db2a7",
    value: 180,
    mass: 4,
    s: [1.6, 1.5, 3.3],
  },
  { name: "Generator", c: "#d7b974", value: 260, mass: 5, s: [1.8, 1.6, 1.4] },
];
function rand(i: number) {
  const x = Math.sin(i * 127.1 + 13.4) * 43758.5453;
  return x - Math.floor(x);
}
function Collectibles() {
  const world = useGame((s) => s.world);
  const obstacles = useMemo(() => obstaclesFor(world), [world]);
  const group = useRef<THREE.Group>(null);
  const objects = useMemo(
    () =>
      Array.from({ length: 115 }, (_, i) => {
        let x = i < 15 ? (rand(i * 3) - 0.5) * 2.8 : (rand(i * 3) - 0.5) * 27,
          z =
            i < 15 ? 4.1 + rand(i * 3 + 1) * 1.4 : (rand(i * 3 + 1) - 0.5) * 24;
        const ecosystem = [
          [0, 1, 2, 3, 4, 6, 7, 8, 9, 10],
          [0, 1, 2, 3, 8, 9, 10, 12],
          [0, 1, 2, 4, 9, 11, 12, 13],
          [3, 4, 6, 9, 12, 14],
          [2, 3, 5, 12, 13, 14],
        ][world];
        const light = [
          [0, 1, 2, 3, 4, 6, 7, 8, 9, 10],
          [0, 1, 2, 3, 8, 9, 10],
          [0, 1, 2, 4, 9, 11],
          [3, 4, 6, 9],
          [2, 3, 5, 8],
        ][world];
        const heavy = [6, 12, 13, 14, 14][world];
        const k =
          i < 15
            ? i % 3
            : i % 23 === 0
              ? 5
              : i % 19 === 0
                ? heavy
                : light[i % light.length];
        if (i >= 15 && Math.abs(x) < 2.5 && z > 2.5) x += (x < 0 ? -1 : 1) * 3;
        return {
          x,
          z,
          vx: 0,
          vz: 0,
          vy: 0,
          y: kinds[k].s[1] / 2 + 0.035,
          k,
          active: true,
          scale: 1,
          respawn: 0,
          rot: rand(i + 5) * 6,
        };
      }),
    [world],
  );
  const burst = useRef<any>(null);
  const pops = useRef<THREE.Group>(null);
  const particles = useMemo(
    () =>
      Array.from({ length: 48 }, () => ({
        p: new THREE.Vector3(),
        v: new THREE.Vector3(),
        life: 0,
        color: "#e6bf63",
      })),
    [],
  );
  const particleCursor = useRef(0);
  const targetClock = useRef(0);
  useFrame(({ clock }, dt) => {
    dt = Math.min(dt, 0.1);
    const st = useGame.getState();
    if (st.screen !== "play") return;
    const px = controls.player.x,
      pz = controls.player.z;
    const dx = -Math.sin(controls.angle),
      dz = -Math.cos(controls.angle);
    const nx = controls.nozzle.x,
      ny = controls.nozzle.y,
      nz = controls.nozzle.z;
    let nearest: any = null;
    let near = Infinity;
    objects.forEach((o, i) => {
      const mesh = group.current?.children[i] as THREE.Mesh;
      if (!mesh) return;
      if (!o.active) {
        mesh.visible = false;
        if (clock.elapsedTime > o.respawn) {
          o.active = true;
          o.x = (rand(i + clock.elapsedTime) - 0.5) * 26;
          o.z = (rand(i * 3 + clock.elapsedTime) - 0.5) * 22;
          o.scale = 1;
          o.y = kinds[o.k].s[1] / 2 + 0.035;
          o.vx = o.vy = o.vz = 0;
        }
        return;
      }
      mesh.visible = true;
      const vx = nx - o.x,
        vz = nz - o.z,
        vy = ny - o.y,
        d = Math.hypot(vx, vy, vz);
      const cx = o.x - px,
        cy = o.y - 1.72,
        cz = o.z - pz;
      const forward =
        (cx * controls.look.x + cy * controls.look.y + cz * controls.look.z) /
        Math.max(0.1, Math.hypot(cx, cy, cz));
      if (forward > 0.9 && d < 7 && d < near) {
        near = d;
        nearest = {
          name: kinds[o.k].name,
          value: kinds[o.k].value,
          mass: kinds[o.k].mass,
        };
      }
      const enough = st.levels[0] >= kinds[o.k].mass;
      const sucking = controls.suck || controls.keys.has(" ") || st.sucking;
      if (
        sucking &&
        enough &&
        st.storage < 20 + st.levels[2] * 10 &&
        d < 4 + st.levels[1] * 1.1 &&
        forward > 0.62 &&
        !blocked(nx, nz, o.x, o.z, obstacles)
      ) {
        const force =
          (9 + st.levels[0] * 3) /
          (Math.max(0.5, d) * (1 + kinds[o.k].mass * 0.4));
        o.vx += (vx / Math.max(0.1, d)) * force * dt;
        o.vz += (vz / Math.max(0.1, d)) * force * dt;
        o.vy += (vy / Math.max(0.1, d)) * force * dt;
        o.rot += dt * (6 - d);
        o.scale = THREE.MathUtils.lerp(o.scale, Math.min(1, d / 0.7), dt * 10);
        if (d < 0.3) {
          if (st.collect(kinds[o.k].value, o.k === 5, kinds[o.k].name)) {
            for (let j = 0; j < 8; j++) {
              const p = particles[particleCursor.current++ % 48];
              p.p.set(nx, ny, nz);
              p.v.set(
                (rand(i + j * 7) - 0.5) * 3,
                1 + rand(i + j) * 2,
                (rand(i + j * 3) - 0.5) * 3,
              );
              p.life = 0.7;
              p.color = o.k === 5 ? "#ffd65f" : kinds[o.k].c;
            }
            o.active = false;
            o.respawn = clock.elapsedTime + 32;
            tone(o.k === 5 ? 950 : 380 + (i % 5) * 65);
          }
        }
      }
      o.vy -=
        dt *
        (sucking && enough && d < 4 + st.levels[1] * 1.1 && forward > 0.62
          ? 1.2
          : 6);
      o.y = Math.max(kinds[o.k].s[1] / 2 + 0.035, o.y + o.vy * dt);
      if (o.y <= kinds[o.k].s[1] / 2 + 0.036) o.vy = Math.max(0, o.vy);
      o.vy *= Math.pow(0.4, dt);
      o.x += o.vx * dt;
      o.z += o.vz * dt;
      resolveObstacles(o, 0.08, obstacles);
      if ((o.k === 3 || o.k === 6) && Math.hypot(o.vx, o.vz) > 1.6) {
        for (const other of objects) {
          if (other === o || !other.active) continue;
          const a = other.x - o.x,
            b = other.z - o.z,
            dist = Math.hypot(a, b);
          if (dist < 0.6 && dist > 0.01) {
            other.vx += (a / dist) * dt * 9;
            other.vz += (b / dist) * dt * 9;
          }
        }
      }
      o.vx *= Math.pow(0.24, dt);
      o.vz *= Math.pow(0.24, dt);
      mesh.position.set(o.x, o.y, o.z);
      mesh.rotation.set(0, o.rot, 0);
      mesh.scale.setScalar(o.scale);
    });
    targetClock.current += dt;
    if (targetClock.current > 0.15) {
      targetClock.current = 0;
      const old = useGame.getState().target;
      if (old?.name !== nearest?.name || old?.mass !== nearest?.mass)
        st.set({ target: nearest });
    }
    if (pops.current) {
      particles.forEach((p, i) => {
        const mesh = pops.current!.children[i] as THREE.Mesh;
        mesh.visible = p.life > 0;
        if (p.life > 0) {
          p.life -= dt;
          p.v.y -= dt * 4;
          p.p.addScaledVector(p.v, dt);
          mesh.position.copy(p.p);
          mesh.scale.setScalar(Math.max(0, p.life));
          (mesh.material as THREE.MeshBasicMaterial).color.set(p.color);
        }
      });
    }
    if (burst.current) {
      burst.current.visible =
        (controls.suck || st.sucking || controls.keys.has(" ")) &&
        st.storage < 20 + st.levels[2] * 10;
      burst.current.position.set(nx, ny, nz);
      burst.current.rotation.set(controls.pitch, controls.angle, 0, "YXZ");
      burst.current.children.forEach((m: any, i: number) => {
        let t = 1 - ((clock.elapsedTime * 1.4 + i / 22) % 1);
        m.position.set(
          Math.sin(i * 12) * t * 1.7,
          0.1 + Math.sin(i) * t * 0.35,
          -t * (3.3 + st.levels[1] * 0.6),
        );
        m.scale.setScalar(0.2 + t * 0.8);
      });
    }
  });
  return (
    <>
      <group ref={group}>
        {objects.map((o, i) => (
          <group key={world + "-" + i}>
            {[0, 1, 2, 3, 9].includes(o.k) ? (
              <Asset
                name={
                  {
                    0: "paper",
                    1: "can",
                    2: "bottle",
                    3: "cardboard",
                    9: "bin",
                  }[o.k]
                }
              />
            ) : o.k >= 12 ? (
              <group position={[0, -kinds[o.k].s[1] / 2, 0]}>
                <Asset
                  name={o.k === 12 ? "cart" : o.k === 13 ? "car" : "generator"}
                />
              </group>
            ) : o.k === 10 ? (
              <group>
                <Box p={[0, 0, 0]} s={[0.6, 0.08, 0.6]} kind="wood" />
                <Box p={[0, 0.28, 0.26]} s={[0.6, 0.5, 0.07]} kind="wood" />
                {[-0.22, 0.22].flatMap((x) =>
                  [-0.22, 0.22].map((z) => (
                    <Box
                      key={x + "," + z}
                      p={[x, -0.22, z]}
                      s={[0.055, 0.45, 0.055]}
                      c="#4d6554"
                    />
                  )),
                )}
              </group>
            ) : (
              <mesh castShadow>
                {o.k === 1 || o.k === 2 ? (
                  <cylinderGeometry
                    args={[
                      kinds[o.k].s[0] / 2,
                      kinds[o.k].s[0] / 2,
                      kinds[o.k].s[1],
                      12,
                    ]}
                  />
                ) : o.k === 4 ? (
                  <torusGeometry args={[0.23, 0.09, 8, 16]} />
                ) : o.k === 5 ? (
                  <icosahedronGeometry args={[0.19, 1]} />
                ) : o.k === 11 ? (
                  <coneGeometry args={[0.22, 0.5, 16]} />
                ) : (
                  <boxGeometry
                    args={kinds[o.k].s as [number, number, number]}
                  />
                )}
                <meshStandardMaterial
                  color={kinds[o.k].c}
                  metalness={o.k === 5 ? 0.65 : 0.05}
                  roughness={0.5}
                />
              </mesh>
            )}
          </group>
        ))}
      </group>
      <group ref={burst}>
        {Array.from({ length: 28 }, (_, i) => (
          <mesh key={i}>
            <sphereGeometry args={[0.025, 5, 4]} />
            <meshBasicMaterial color="#fdf5c5" transparent opacity={0.65} />
          </mesh>
        ))}
      </group>
      <group ref={pops}>
        {particles.map((_, i) => (
          <mesh key={i}>
            <icosahedronGeometry args={[0.08, 0]} />
            <meshBasicMaterial color="#e6bf63" />
          </mesh>
        ))}
      </group>
    </>
  );
}

function FrameBudget() {
  const setDpr = useThree((s) => s.setDpr);
  const dpr = useThree((s) => s.viewport.dpr);
  const quality = useGame((s) => s.quality);
  const slow = useRef(0);
  const fast = useRef(0);
  useFrame((_, dt) => {
    if (dt > 0.075) {
      fast.current = 0;
      slow.current++;
    } else {
      slow.current = 0;
      fast.current++;
    }
    if (slow.current > 3 && dpr > (quality ? 0.7 : 0.5)) {
      setDpr(Math.max(quality ? 0.7 : 0.5, dpr - 0.1));
      slow.current = 0;
    }
    if (fast.current > 240 && dt < 0.022 && dpr < (quality ? 1.25 : 0.75)) {
      setDpr(Math.min(quality ? 1.25 : 0.75, dpr + 0.05));
      fast.current = 0;
    }
  });
  return null;
}
function World() {
  const quality = useGame((s) => s.quality);
  const screen = useGame((s) => s.screen);
  const world = useGame((s) => s.world);
  return (
    <Canvas
      frameloop={screen === "play" || screen === "menu" ? "always" : "demand"}
      shadows={!!quality}
      dpr={quality ? [0.8, 1.25] : [0.5, 0.75]}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
      }}
      camera={{ fov: 74, near: 0.045, far: 260, position: [0, 1.72, 7.6] }}
    >
      <color attach="background" args={["#6f7f7d"]} />
      <fogExp2 attach="fog" args={["#8b9991", 0.012]} />
      <FrameBudget />
      <Atmosphere />
      <hemisphereLight args={["#9eb6c9", "#303527", 1.6]} />
      <ambientLight intensity={0.16} />
      <Environment resolution={64}>
        <Lightformer
          position={[0, 8, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[30, 30, 1]}
          color="#9bb0bc"
          intensity={0.7}
        />
        <Lightformer
          position={[15, 5, -30]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[12, 18, 1]}
          color="#ffd5a0"
          intensity={1.5}
        />
      </Environment>
      <directionalLight
        position={[22, 12, -36]}
        color="#ffd6a1"
        intensity={2.6}
        castShadow={!!quality}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
        shadow-camera-near={1}
        shadow-camera-far={90}
        shadow-normalBias={0.035}
        shadow-bias={-0.0001}
        shadow-radius={3}
      />
      {world === 0 ? <Park /> : <EnvironmentWorld world={world} />}
      <Collectibles />
      <FirstPerson />
      {quality > 0 && (
        <EffectComposer multisampling={0}>
          <Bloom luminanceThreshold={1.5} mipmapBlur intensity={0.25} />
          <Vignette eskil={false} offset={0.15} darkness={0.38} />
          <Noise opacity={0.018} />
        </EffectComposer>
      )}
    </Canvas>
  );
}

export default memo(World);
