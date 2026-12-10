import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { surface, seeded as r, leafTexture } from "./materials";
import { useGame } from "./store";
export function Model({ name, ...props }: any) {
  const { scene } = useGLTF("/assets/" + name + ".glb");
  const clone = useMemo(() => {
    const o = scene.clone(true);
    o.traverse((n: any) => {
      if (n.isMesh) {
        n.castShadow = true;
        n.receiveShadow = true;
        if (name === "vacuum") {
          n.material = n.material.clone();
          n.material.color.lerp(new THREE.Color("#3e4646"), 0.85);
          n.material.roughness = 0.38;
          n.material.metalness = 0.58;
        }
      }
    });
    return o;
  }, [scene, name]);
  return <primitive object={clone} {...props} />;
}
export function Block({
  p = [0, 0, 0],
  s = [1, 1, 1],
  kind = "stone",
  c,
  rotation = [0, 0, 0],
  ...props
}: any) {
  const mat = useMemo(
    () =>
      c
        ? new THREE.MeshStandardMaterial({
            color: c,
            roughness: 0.65,
            metalness: kind === "metal" ? 0.75 : 0.1,
          })
        : surface(kind, 2),
    [kind, c],
  );
  return (
    <mesh
      position={p}
      rotation={rotation}
      material={mat}
      castShadow
      receiveShadow
      {...props}
    >
      <boxGeometry args={s} />
    </mesh>
  );
}
export function Label({
  text,
  p = [0, 0, 0],
  w = 3,
  h = 0.4,
  color = "#e6e7df",
  background,
  rotation = [0, 0, 0],
}: any) {
  const map = useMemo(() => {
    const can = document.createElement("canvas");
    can.width = 1024;
    can.height = 256;
    const ctx = can.getContext("2d")!;
    if (background) {
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, 1024, 256);
    }
    ctx.font = "500 92px sans-serif";
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillStyle = color;
    ctx.fillText(text, 512, 128);
    const t = new THREE.CanvasTexture(can);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [text, color, background]);
  return (
    <mesh position={p} rotation={rotation}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial
        map={map}
        transparent
        toneMapped={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
const localTrees = [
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
function Forest() {
  const quality = useGame((s) => s.quality);
  const foliage = useRef<THREE.InstancedMesh>(null);
  const data = useMemo(() => {
    const branches: THREE.BufferGeometry[] = [],
      leaves: {
        p: THREE.Vector3;
        s: number;
        rot: THREE.Euler;
        c: THREE.Color;
      }[] = [];
    const trees = [
      ...localTrees.map(([x, z]) => [x, z, 1]),
      ...Array.from({ length: 45 }, (_, i) => {
        const a = (i / 45) * Math.PI * 2;
        return [
          Math.sin(a) * (23 + r(i) * 23),
          Math.cos(a) * (23 + r(i + 70) * 23),
          0.8 + r(i + 20) * 0.8,
        ];
      }),
    ];
    const up = new THREE.Vector3(0, 1, 0);
    const branch = (a: THREE.Vector3, b: THREE.Vector3, rad: number) => {
      const g = new THREE.CylinderGeometry(
        rad * 0.25,
        rad,
        a.distanceTo(b),
        7,
        3,
      );
      g.applyQuaternion(
        new THREE.Quaternion().setFromUnitVectors(
          up,
          b.clone().sub(a).normalize(),
        ),
      );
      g.translate(...a.clone().add(b).multiplyScalar(0.5).toArray());
      branches.push(g);
    };
    trees.forEach(([x, z, scale], i) => {
      const h = (7 + r(i + 33) * 3) * scale;
      const root = new THREE.Vector3(x, -0.12, z);
      const tip = new THREE.Vector3(
        x + 0.4 * Math.sin(i),
        h,
        z + 0.4 * Math.cos(i),
      );
      branch(root, tip, 0.23 * scale);
      for (let j = 0; j < 13; j++) {
        const a = j * 2.4 + i;
        const by = h * (0.37 + r(i * 33 + j) * 0.4);
        const dist = (1.6 + r(i * 45 + j) * 1.8) * scale;
        const base = new THREE.Vector3(x, by, z),
          end = new THREE.Vector3(
            x + Math.cos(a) * dist,
            by + (1 + r(j + i) * 1.4) * scale,
            z + Math.sin(a) * dist,
          );
        branch(base, end, (0.055 + r(j + i) * 0.04) * scale);
        const small = end
          .clone()
          .add(
            new THREE.Vector3(
              Math.sin(a + 1) * 0.6,
              0.8,
              Math.cos(a + 1) * 0.6,
            ),
          );
        branch(end, small, 0.025 * scale);
        for (
          let n = 0;
          n < (i < 16 ? (quality ? 42 : 10) : quality ? 12 : 3);
          n++
        ) {
          const id = i * 5000 + j * 100 + n;
          const theta = r(id) * Math.PI * 2,
            phi = Math.acos(2 * r(id + 1) - 1),
            rad = Math.cbrt(r(id + 2)) * 1.8 * scale;
          leaves.push({
            p: end
              .clone()
              .add(
                new THREE.Vector3(
                  Math.sin(phi) * Math.cos(theta) * rad,
                  Math.cos(phi) * rad * 0.65,
                  Math.sin(phi) * Math.sin(theta) * rad,
                ),
              ),
            s: (0.8 + r(id + 3) * 0.6) * scale,
            rot: new THREE.Euler(r(id + 4) * 6, r(id + 5) * 6, r(id + 6) * 6),
            c: new THREE.Color().setRGB(
              0.72 + r(id + 7) * 0.25,
              0.78 + r(id + 8) * 0.2,
              0.64 + r(id + 9) * 0.3,
            ),
          });
        }
      }
    });
    const geo = mergeGeometries(branches);
    branches.forEach((g) => g.dispose());
    return { geo, leaves };
  }, [quality]);
  useEffect(() => {
    if (!foliage.current) return;
    const dummy = new THREE.Object3D();
    data.leaves.forEach((l, i) => {
      dummy.position.copy(l.p);
      dummy.rotation.copy(l.rot);
      dummy.scale.set(l.s, l.s * 1.5, l.s);
      dummy.updateMatrix();
      foliage.current!.setMatrixAt(i, dummy.matrix);
      foliage.current!.setColorAt(i, l.c);
    });
    foliage.current.instanceMatrix.needsUpdate = true;
  }, [data]);
  const texture = useMemo(leafTexture, []);
  return (
    <group>
      <mesh
        geometry={data.geo}
        material={surface("bark", 8)}
        castShadow
        receiveShadow
      />
      <instancedMesh
        ref={foliage}
        args={[undefined, undefined, data.leaves.length]}
        castShadow
        receiveShadow
        frustumCulled={false}
      >
        <planeGeometry args={[1, 1]} />
        {quality ? (
          <meshLambertMaterial
            map={texture}
            alphaTest={0.45}
            side={THREE.DoubleSide}
          />
        ) : (
          <meshBasicMaterial
            map={texture}
            alphaTest={0.45}
            side={THREE.DoubleSide}
            color="#7b896d"
          />
        )}
      </instancedMesh>
    </group>
  );
}
function Understory() {
  const quality = useGame((s) => s.quality);
  const ref = useRef<THREE.InstancedMesh>(null),
    fallen = useRef<THREE.InstancedMesh>(null);
  const count = quality ? 11000 : 2200;
  useEffect(() => {
    const d = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      let x = (r(i * 5) - 0.5) * 92,
        z = (r(i * 5 + 1) - 0.5) * 92;
      const inPath =
        (Math.abs(z - 1) < 1.95 && Math.abs(x) < 16) ||
        (Math.abs(x - 6) < 1.9 && Math.abs(z) < 15) ||
        (Math.abs(x + 7) < 1.65 && Math.abs(z) < 15) ||
        (Math.abs(z + 10) < 1.3 && Math.abs(x) < 16) ||
        (Math.abs(z - 10.8) < 1.2 && Math.abs(x) < 16);
      const fountain = Math.hypot(x - 2.8, z + 5) < 2.6;
      d.position.set(x, -0.02, z);
      d.rotation.set(0, r(i + 3) * 6, (r(i + 4) - 0.5) * 0.25);
      const s = inPath || fountain ? 0 : 0.15 + r(i + 2) * 0.65;
      d.scale.set(s, s, s);
      d.updateMatrix();
      ref.current?.setMatrixAt(i, d.matrix);
      ref.current?.setColorAt(
        i,
        new THREE.Color().setHSL(
          0.18 + r(i + 22) * 0.08,
          0.14 + r(i + 5) * 0.13,
          0.12 + r(i + 44) * 0.12,
        ),
      );
    }
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 850; i++) {
      d.position.set((r(i + 723) - 0.5) * 31, 0.032, (r(i + 853) - 0.5) * 28);
      d.rotation.set(-Math.PI / 2, 0, r(i + 4) * 6);
      d.scale.setScalar(0.025 + r(i + 4) * 0.055);
      d.updateMatrix();
      fallen.current?.setMatrixAt(i, d.matrix);
      fallen.current?.setColorAt(
        i,
        new THREE.Color().setHSL(
          0.075 + r(i + 7) * 0.035,
          0.4,
          0.045 + r(i + 8) * 0.035,
        ),
      );
    }
    if (fallen.current) fallen.current.instanceMatrix.needsUpdate = true;
  }, [count]);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(
        [
          -0.07, 0, 0, 0.07, 0, 0, 0.03, 0.8, 0, 0, 0, -0.06, 0, 0, 0.06, 0.1,
          0.63, 0.01,
        ],
        3,
      ),
    );
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <>
      <instancedMesh
        ref={ref}
        args={[geo, undefined, count]}
        receiveShadow
        frustumCulled={false}
      >
        {quality ? (
          <meshLambertMaterial side={THREE.DoubleSide} />
        ) : (
          <meshBasicMaterial side={THREE.DoubleSide} color="#566248" />
        )}
      </instancedMesh>
      <instancedMesh
        ref={fallen}
        args={[undefined, undefined, 850]}
        frustumCulled={false}
      >
        <circleGeometry args={[1, 5]} />
        <meshStandardMaterial roughness={1} side={THREE.DoubleSide} />
      </instancedMesh>
    </>
  );
}
function Path({ p, s }: any) {
  const m = useMemo(() => {
    const m = surface("paving", 1).clone();
    m.map = m.map!.clone();
    m.normalMap = m.normalMap!.clone();
    m.map.repeat.set(s[0] / 3, s[1] / 3);
    m.map.needsUpdate = true;
    m.normalMap.repeat.copy(m.map.repeat);
    m.normalMap.needsUpdate = true;
    return m;
  }, [s[0], s[1]]);
  return (
    <group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[p[0], 0.017, p[1]]}
        receiveShadow
        material={m}
      >
        <planeGeometry args={s} />
      </mesh>
      {[-1, 1].map((side) => (
        <Block
          key={side}
          p={[p[0], 0.015, p[1] + side * (s[1] / 2 + 0.06)]}
          s={[s[0], 0.09, 0.12]}
          kind="stone"
        />
      ))}
    </group>
  );
}
function Luminaire({ x, z }: any) {
  return (
    <group position={[x, 0, z]}>
      <Block p={[0, 1.7, 0]} s={[0.065, 3.4, 0.065]} kind="metal" />
      <Block p={[0, 3.4, 0.2]} s={[0.6, 0.08, 0.7]} kind="metal" />
      <mesh position={[0, 3.35, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.42, 0.5]} />
        <meshStandardMaterial
          color="#ffe1a6"
          emissive="#ffbb6a"
          emissiveIntensity={4}
        />
      </mesh>
    </group>
  );
}
function Monument() {
  const water = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (water.current) {
      water.current.position.y =
        0.25 + Math.sin(clock.elapsedTime * 0.6) * 0.005;
      water.current.rotation.z = clock.elapsedTime * 0.004;
    }
  });
  return (
    <group position={[2.8, 0, -5]}>
      <mesh
        castShadow
        receiveShadow
        position={[0, 0.15, 0]}
        material={surface("stone", 4)}
      >
        <cylinderGeometry args={[2.05, 2.13, 0.3, 64]} />
      </mesh>
      <mesh
        position={[0, 0.33, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        material={surface("stone", 4)}
        castShadow
      >
        <torusGeometry args={[1.86, 0.15, 10, 64]} />
      </mesh>
      <mesh ref={water} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.25, 0]}>
        <circleGeometry args={[1.8, 64]} />
        <meshStandardMaterial
          color="#283c3a"
          roughness={0.13}
          metalness={0.65}
        />
      </mesh>
      <mesh
        position={[0, 1.4, 0]}
        rotation={[0.12, 0.3, 0.08]}
        material={surface("metal", 3)}
        castShadow
      >
        <torusKnotGeometry args={[0.6, 0.11, 120, 12, 2, 3]} />
      </mesh>
      <Block p={[0, 0.5, 0]} s={[0.65, 0.7, 0.65]} kind="stone" />
      <Label text="IN BALANCE" p={[0, 0.49, 0.335]} w={0.5} h={0.1} />
    </group>
  );
}
export function SellStation() {
  return (
    <group position={[-5.8, 0, 4.7]}>
      <Block p={[0, 0.08, 0]} s={[2.2, 0.16, 1.7]} />
      <Block p={[0, 0.85, 0]} s={[1.35, 1.55, 1]} kind="metal" />
      <Block p={[0, 1.63, 0]} s={[1.48, 0.1, 1.12]} kind="metal" />
      <Block p={[0, 1.15, 0.51]} s={[0.9, 0.5, 0.035]} c="#111c1b" />
      <Label
        text="SALVAGE // 01"
        p={[0, 1.29, 0.536]}
        w={0.77}
        h={0.12}
        color="#a6c4bd"
      />
      <Label
        text="DEPOSIT"
        p={[0, 1.06, 0.536]}
        w={0.63}
        h={0.16}
        color="#f4b458"
      />
      <Block p={[0, 0.54, 0.52]} s={[0.85, 0.3, 0.06]} c="#151c1b" />
      {[-0.53, 0.53].map((x) => (
        <mesh key={x} position={[x, 1.14, 0.53]}>
          <boxGeometry args={[0.025, 0.67, 0.02]} />
          <meshStandardMaterial
            color="#e1a14a"
            emissive="#e69b3f"
            emissiveIntensity={3}
          />
        </mesh>
      ))}
      <pointLight
        position={[0, 1.8, 1]}
        color="#ffb45e"
        intensity={7}
        distance={4}
      />
    </group>
  );
}
function Architecture() {
  return (
    <group>
      <group position={[0, 0, -15]}>
        <Block p={[0, 1.6, 0]} s={[14, 3.2, 0.5]} />
        <Block p={[-7, 1.6, 2.5]} s={[0.5, 3.2, 5]} />
        <Block p={[7, 1.6, 2.5]} s={[0.5, 3.2, 5]} />
        <Block p={[0, 3.3, 2]} s={[14.8, 0.3, 5.2]} />
        <Block p={[0, 1.6, 0.27]} s={[8, 1.8, 0.05]} c="#1c2524" />
        <Label
          text="W I L L O W   R E S E R V E"
          p={[0, 2, 0.31]}
          w={6.8}
          h={0.4}
        />
        <Label
          text="CONSERVATION AREA    /    EST. 1978"
          p={[0, 1.45, 0.31]}
          w={4.6}
          h={0.18}
          color="#959e91"
        />
        {[-5.3, 5.3].map((x) => (
          <group key={x}>
            <Block p={[x, 1.4, 0.3]} s={[0.08, 2.4, 0.09]} c="#333a37" />
            <mesh position={[x, 2.7, 1]} rotation={[Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.9, 0.3]} />
              <meshBasicMaterial color="#ffc27a" toneMapped={false} />
            </mesh>
          </group>
        ))}
      </group>
      <group position={[-14, 0, -15]}>
        <Block p={[0, 2.1, 0]} s={[5.5, 4.2, 6]} />
        <Block p={[0, 4.3, 0]} s={[5.8, 0.2, 6.3]} />
        {Array.from({ length: 8 }, (_, i) => (
          <Block
            key={i}
            p={[-2.3 + i * 0.65, 2.7, 3.03]}
            s={[0.3, 2.1, 0.08]}
            c="#1c2725"
          />
        ))}
        <Label text="RANGER STATION" p={[0, 0.95, 3.06]} w={3.5} h={0.24} />
      </group>
      {[-1, 1].map((side) => (
        <group key={side}>
          <Block p={[side * 16, 0.3, 0]} s={[0.25, 0.6, 29]} />
          {Array.from({ length: 14 }, (_, i) => (
            <group key={i}>
              <Block
                p={[side * 16, 1.05, -13 + i * 2]}
                s={[0.04, 1.2, 0.04]}
                kind="metal"
              />
              <Block
                p={[side * 16, 1.5, -13 + i * 2]}
                s={[0.05, 0.04, 2]}
                kind="metal"
              />
            </group>
          ))}
        </group>
      ))}
      <Block p={[0, 0.3, -16]} s={[32, 0.6, 0.2]} />
    </group>
  );
}
function Dust() {
  const g = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(
        Array.from({ length: 660 }, (_, i) =>
          i % 3 === 1 ? r(i) * 7 : (r(i) - 0.5) * 38,
        ),
        3,
      ),
    );
    return geo;
  }, []);
  useFrame((_, dt) => {
    if (g.current) g.current.rotation.y += dt * 0.006;
  });
  return (
    <points ref={g} geometry={geometry}>
      <pointsMaterial
        size={0.018}
        color="#f6d49a"
        transparent
        opacity={0.4}
        depthWrite={false}
      />
    </points>
  );
}
function ParkedVacuum() {
  const menu = useGame((s) => s.screen === "menu");
  return menu ? (
    <Model
      name="vacuum"
      position={[2.8, 0.02, 2.9]}
      rotation={[0, 0.65, 0]}
      scale={1.1}
    />
  ) : null;
}
export default function Park() {
  return (
    <group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.04, 0]}
        receiveShadow
        material={surface("soil", 60)}
      >
        <planeGeometry args={[240, 240]} />
      </mesh>
      <Path p={[0, 1]} s={[32, 3.3]} />
      <group rotation={[0, Math.PI / 2, 0]}>
        <Path p={[0, 6]} s={[29, 3.1]} />
        <Path p={[1, -7]} s={[27, 2.7]} />
      </group>
      <Path p={[0, -10]} s={[32, 2.2]} />
      <Path p={[0, 10.8]} s={[32, 2.2]} />
      <Understory />
      <Forest />
      <ParkedVacuum />
      <Monument />
      <Architecture />
      <SellStation />
      {[
        [-3, -1, 0],
        [1, -1, 0],
        [9, 5, Math.PI / 2],
        [-9, -6, Math.PI / 2],
        [-2, 9, Math.PI],
      ].map(([x, z, rot], i) => (
        <Model
          key={i}
          name="bench"
          position={[x, 0, z]}
          rotation={[0, rot, 0]}
        />
      ))}
      {[
        [-5, -1],
        [4, -1],
        [8, -8],
        [-9, 4],
        [8, 9],
        [-5, -9],
      ].map(([x, z], i) => (
        <Luminaire key={i} x={x} z={z} />
      ))}
      {[
        [-10, 7],
        [9, -3],
        [-1, -2.8],
      ].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <Block p={[0, 0.22, 0]} s={[2.2, 0.44, 0.9]} />
          <Block p={[0, 0.45, 0]} s={[1.96, 0.04, 0.66]} kind="soil" />
          {Array.from({ length: 18 }, (_, j) => (
            <mesh
              key={j}
              position={[
                (r(j + i * 11) - 0.5) * 1.8,
                0.5 + r(j + 5) * 0.2,
                (r(j + 70) - 0.5) * 0.5,
              ]}
              castShadow
            >
              <sphereGeometry args={[0.12, 6, 5]} />
              <meshStandardMaterial
                color={j % 3 ? "#45513b" : "#83775a"}
                roughness={0.9}
              />
            </mesh>
          ))}
        </group>
      ))}
      <Dust />
    </group>
  );
}
