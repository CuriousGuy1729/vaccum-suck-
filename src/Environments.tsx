import { surface } from "./materials";
import { Float, useGLTF } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
function B({ p = [0, 0, 0], s = [1, 1, 1], c = "#fff", r = [0, 0, 0] }: any) {
  const material = useMemo(() => {
    const m = surface("stone", 3).clone();
    m.color.set(c);
    m.roughness = 0.8;
    return m;
  }, [c]);
  return (
    <mesh
      position={p}
      rotation={r}
      castShadow
      receiveShadow
      material={material}
    >
      <boxGeometry args={s} />
    </mesh>
  );
}
function C({
  p = [0, 0, 0],
  r = 0.5,
  h = 1,
  c = "#fff",
  rotation = [0, 0, 0],
}: any) {
  return (
    <mesh position={p} rotation={rotation} castShadow receiveShadow>
      <cylinderGeometry args={[r, r, h, 24]} />
      <meshStandardMaterial color={c} metalness={0.2} roughness={0.5} />
    </mesh>
  );
}
function Label({ text, p, size = 0.4, c = "#e9e7ce" }: any) {
  const t = useMemo(() => {
    const can = document.createElement("canvas");
    can.width = 1024;
    can.height = 128;
    const ctx = can.getContext("2d")!;
    ctx.font = "bold 70px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = c;
    ctx.fillText(text, 512, 64);
    return new THREE.CanvasTexture(can);
  }, [text, c]);
  return (
    <mesh position={p}>
      <planeGeometry args={[size * 8, size]} />
      <meshBasicMaterial map={t} transparent side={THREE.DoubleSide} />
    </mesh>
  );
}
function EnergyAsset() {
  const { scene } = useGLTF("/assets/crystal.glb");
  const model = useMemo(() => scene.clone(true), [scene]);
  return <primitive object={model} scale={1.4} />;
}
export default function EnvironmentWorld({ world }: any) {
  return (
    <group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.07, 0]}
        receiveShadow
        material={surface("stone", 40)}
      >
        <planeGeometry args={[200, 200]} />
      </mesh>
      {world === 1 && (
        <group>
          <B p={[0, 5.5, 0]} s={[32, 0.3, 29]} c="#5c645f" />
          {Array.from({ length: 8 }, (_, i) => (
            <group key={i}>
              <B p={[-14 + i * 4, 5.2, 0]} s={[0.12, 0.45, 28]} c="#323e39" />
              <mesh
                position={[-14 + i * 4, 4.96, 0]}
                rotation={[Math.PI / 2, 0, 0]}
              >
                <planeGeometry args={[0.09, 22]} />
                <meshStandardMaterial
                  color="#d8dfd4"
                  emissive="#b5c8c1"
                  emissiveIntensity={3}
                />
              </mesh>
            </group>
          ))}
          <pointLight
            position={[0, 4.5, 0]}
            color="#e2e5d9"
            intensity={20}
            distance={28}
            decay={1.5}
          />
        </group>
      )}
      {world === 2 &&
        [-1, 1].flatMap((side) =>
          Array.from({ length: 5 }, (_, i) => (
            <B
              key={side + "," + i}
              p={[side * (24 + (i % 2) * 7), 7 + (i % 3) * 3, -25 + i * 13]}
              s={[10, 14 + (i % 3) * 6, 9]}
              c={i % 2 ? "#686f68" : "#84877a"}
            />
          )),
        )}
      {world === 3 &&
        [-1, 1].map((side) => (
          <group key={side}>
            <C p={[side * 22, 6, -17]} r={2.8} h={12} c="#6c786e" />
            <C p={[side * 20, 8, 12]} r={1} h={16} c="#747c6d" />
          </group>
        ))}
      <B
        p={[0, -0.5, 0]}
        s={[32, 1, 29]}
        c={["", "#b5ad9b", "#7c8980", "#737f70", "#6c9c91"][world]}
      />
      <B
        p={[0, 0.015, 0]}
        s={[31.7, 0.04, 28.7]}
        c={["", "#dcd2bb", "#9ca18d", "#a5aa96", "#acc7ae"][world]}
      />
      {world === 1 && (
        <>
          <B p={[0, 0.04, 0]} s={[10, 0.04, 28.5]} c="#c6bda3" />
          {Array.from({ length: 14 }, (_, i) => (
            <B
              key={i}
              p={[0, 0.065, -13 + i * 2]}
              s={[10, 0.02, 0.028]}
              c="#a8a793"
            />
          ))}
          {[-1, 1].map((side) => (
            <group key={side}>
              {[0, 1, 2].map((i) => (
                <group key={i} position={[side * 10, 0, -9 + i * 8]}>
                  <B p={[0, 1.8, -2]} s={[7, 3.6, 0.4]} c="#d4bea0" />
                  <B
                    p={[0, 3.4, -1.65]}
                    s={[7, 0.8, 0.35]}
                    c={["#557c69", "#ba885a", "#9b9570"][i]}
                  />
                  <Label
                    text={["BOTANICA", "THE GOOD STUFF", "DAILY GOODS"][i]}
                    p={[0, 3.42, -1.44]}
                    size={0.33}
                  />
                  {[-2.7, 2.7].map((x) => (
                    <B key={x} p={[x, 1.6, 0]} s={[0.35, 3.2, 4]} c="#d4c4a5" />
                  ))}
                  <B p={[0, 3.6, 0]} s={[7, 0.2, 4.5]} c="#efe0bd" />
                  <B p={[0, 0.1, 0]} s={[6.5, 0.2, 4]} c="#c2bd9e" />
                  {[-1.8, 1.8].map((x) => (
                    <group key={x}>
                      <B p={[x, 0.85, -0.5]} s={[1.1, 1.5, 1]} c="#b1b8a2" />
                      <B
                        p={[x, 1.65, -0.5]}
                        s={[1.25, 0.12, 1.12]}
                        c="#eee3c7"
                      />
                    </group>
                  ))}
                </group>
              ))}
            </group>
          ))}
          <group position={[1, 0, -7]}>
            {Array.from({ length: 9 }, (_, i) => (
              <B
                key={i}
                p={[0, 0.1 + i * 0.15, i * 0.28]}
                s={[1.6, 0.2, i * 0.01 + 0.35]}
                c="#9eaa99"
              />
            ))}
            {[-0.9, 0.9].map((x) => (
              <B
                key={x}
                p={[x, 1.1, 1]}
                s={[0.08, 0.1, 3.2]}
                r={[-0.45, 0, 0]}
                c="#6d8576"
              />
            ))}
          </group>
          {[-4, 4].map((x) => (
            <group key={x} position={[x, 0, 5]}>
              <C p={[0, 0.65, 0]} r={0.6} h={0.1} c="#e1ba79" />
              <C p={[0, 0.3, 0]} r={0.08} h={0.6} c="#657b67" />
              {[-1, 1].map((z) => (
                <B key={z} p={[0, 0.3, z]} s={[0.6, 0.6, 0.6]} c="#87977b" />
              ))}
            </group>
          ))}
          <Label text="THE GALLERIA" p={[0, 3, -13]} size={0.7} c="#526f5c" />
        </>
      )}
      {world === 2 && (
        <>
          <B p={[0, 0.045, 0]} s={[9, 0.05, 28.5]} c="#64756e" />
          <B p={[0, 0.05, 1]} s={[31, 0.05, 6]} c="#64756e" />
          {Array.from({ length: 10 }, (_, i) => (
            <B
              key={i}
              p={[0, 0.09, -12 + i * 2.8]}
              s={[0.12, 0.025, 1.3]}
              c="#e8d69c"
            />
          ))}
          {[-1, 1].map((side) => (
            <group key={side}>
              {[0, 1, 2].map((i) => (
                <group key={i} position={[side * 11, 0, -9 + i * 9]}>
                  <B
                    p={[0, 2.5, 0]}
                    s={[5, 5, 5]}
                    c={["#b7ba9e", "#ccb391", "#a7b5a5"][i]}
                  />
                  <B p={[0, 5.15, 0]} s={[5.3, 0.3, 5.3]} c="#637f70" />
                  {Array.from({ length: 6 }, (_, n) => (
                    <B
                      key={n}
                      p={[
                        -1.3 + (n % 3) * 1.3,
                        1.7 + Math.floor(n / 3) * 2,
                        2.52,
                      ]}
                      s={[0.75, 1, 0.05]}
                      c="#d6dec0"
                    />
                  ))}
                  <B p={[0, 0.65, 2.6]} s={[1, 1.3, 0.2]} c="#557c6c" />
                  <B p={[0, 1.45, 2.9]} s={[2.5, 0.12, 0.8]} c="#cf9b65" />
                </group>
              ))}
            </group>
          ))}
          {Array.from({ length: 6 }, (_, i) => (
            <B
              key={i}
              p={[-4 + i * 1.5, 0.1, -2.8]}
              s={[0.65, 0.03, 2.5]}
              c="#e3ddbf"
            />
          ))}
          {[-5.5, 5.5].map((x) => (
            <group key={x} position={[x, 0, -4]}>
              <C p={[0, 1.6, 0]} r={0.06} h={3.2} c="#486358" />
              <B p={[0, 3.25, 0.4]} s={[0.5, 0.15, 1.1]} c="#f6d795" />
            </group>
          ))}
          <Label
            text="SUNSET DISTRICT"
            p={[0, 2.4, -13]}
            size={0.6}
            c="#f6edcc"
          />
        </>
      )}
      {world === 3 && (
        <>
          <B p={[0, 0.04, 0]} s={[4, 0.05, 28]} c="#7c8d7e" />
          {[-1, 1].map((side) => (
            <group key={side}>
              {[0, 1, 2].map((i) => (
                <group key={i} position={[side * 11, 0, -9 + i * 9]}>
                  <B
                    p={[0, 1.2, 0]}
                    s={[5.5, 2.4, 3.3]}
                    c={i % 2 ? "#a7986e" : "#bdbb9f"}
                  />
                  {Array.from({ length: 12 }, (_, n) => (
                    <B
                      key={n}
                      p={[-2.5 + n * 0.45, 1.2, 1.68]}
                      s={[0.07, 2.2, 0.05]}
                      c="#778f7a"
                    />
                  ))}
                  <B p={[0, 2.45, 0]} s={[5.7, 0.1, 3.5]} c="#d4bd7b" />
                  <C p={[1, 3.5, 0]} r={0.23} h={2} c="#869d8b" />
                </group>
              ))}
            </group>
          ))}
          <group position={[-4, 0, -4]}>
            {Array.from({ length: 9 }, (_, i) => (
              <C
                key={i}
                p={[0, 0.75, -4 + i]}
                r={0.14}
                h={2.2}
                c="#7e9689"
                rotation={[0, 0, Math.PI / 2]}
              />
            ))}
            {[-1.2, 1.2].map((x) => (
              <B key={x} p={[x, 0.6, 0]} s={[0.1, 1.2, 9]} c="#5a7767" />
            ))}
          </group>
          <C
            p={[0, 4, -11]}
            r={0.28}
            h={29}
            c="#9cae98"
            rotation={[0, 0, Math.PI / 2]}
          />
          {[-13, 13].map((x) => (
            <C key={x} p={[x, 2, -11]} r={0.28} h={4} c="#9cae98" />
          ))}
          <Label
            text="IRONWORKS / SECTOR 04"
            p={[0, 3, -13]}
            size={0.58}
            c="#f5e5b5"
          />
        </>
      )}
      {world === 4 && (
        <>
          <C p={[0, 0.04, 0]} r={8} h={0.08} c="#bad6bd" />
          <C p={[0, 0.1, 0]} r={6.8} h={0.07} c="#8db7a5" />
          <B p={[0, 0.16, 0]} s={[2.5, 0.09, 28]} c="#d9e8c8" />
          <B p={[0, 0.17, 0]} s={[30, 0.1, 2.5]} c="#d9e8c8" />
          {[-1, 1].map((side) => (
            <group key={side}>
              {[0, 1, 2].map((i) => (
                <group key={i} position={[side * 11, 0, -9 + i * 9]}>
                  <C p={[0, 0.5, 0]} r={2.2} h={1} c="#739f91" />
                  <C p={[0, 1.1, 0]} r={2.1} h={0.2} c="#c3e7c5" />
                  <group position={[0, 1.2, 0]}>
                    <EnergyAsset />
                  </group>
                  <C p={[0, 3.65, 0]} r={1.4} h={0.13} c="#d7efc1" />
                  <Float speed={1.2} floatIntensity={0.8}>
                    <mesh position={[0, 4.8, 0]} castShadow>
                      <octahedronGeometry args={[0.7, 0]} />
                      <meshStandardMaterial
                        color="#dcf3af"
                        metalness={0.35}
                        roughness={0.25}
                        emissive="#91b591"
                        emissiveIntensity={0.2}
                      />
                    </mesh>
                  </Float>
                </group>
              ))}
            </group>
          ))}
          <Label text="NOVA ISLE" p={[0, 3, -13]} size={0.8} c="#eafad8" />
        </>
      )}
      <group position={[-5.8, 0, 4.7]}>
        <C p={[0, 0.05, 0]} r={1.5} h={0.1} c="#c5d99d" />
        <B p={[0, 0.6, 0]} s={[1.2, 1.2, 1]} c="#466e56" />
        <B p={[0, 1.25, 0]} s={[1.3, 0.15, 1.1]} c="#e1bd71" />
        <Label text="SELL HERE" p={[0, 0.7, 0.52]} size={0.16} />
        <Float floatIntensity={0.25}>
          <Label text="↓ SELL STATION" p={[0, 2, 0]} size={0.27} c="#4b7359" />
        </Float>
      </group>
    </group>
  );
}
