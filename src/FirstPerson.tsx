import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { controls, useGame } from "./store";
import { obstaclesFor, resolveObstacles } from "./physics";
import { Model, Label } from "./Park";
export function lockView() {
  const canvas = document.querySelector("canvas");
  if (!canvas || matchMedia("(pointer: coarse)").matches) return;
  try {
    const p = canvas.requestPointerLock();
    p?.catch(() => {});
  } catch {}
}
export function leaveView() {
  controls.suck = false;
  controls.keys.clear();
  if (document.pointerLockElement) document.exitPointerLock();
}
export function ToolPreview() {
  const levels = useGame((s) => s.levels);
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.17;
  });
  return (
    <group ref={ref} position={[0, 0.1, 0.5]} rotation={[0, -0.8, 0]}>
      <Model name="extractor" />
      {levels[0] > 0 && (
        <mesh position={[0, 0.065, -1.35]}>
          <boxGeometry args={[0.45, 0.015, 0.11]} />
          <meshStandardMaterial
            color="#e4ae60"
            metalness={0.7}
            roughness={0.25}
          />
        </mesh>
      )}
    </group>
  );
}
export default function FirstPerson() {
  const { camera, gl } = useThree();
  const world = useGame((s) => s.world);
  const position = useRef(new THREE.Vector3(0, 1.72, 7.6));
  const velocity = useRef(new THREE.Vector2());
  const body = useRef<THREE.Group>(null);
  const tool = useRef<THREE.Group>(null);
  const spot = useRef<THREE.SpotLight>(null);
  const aim = useMemo(() => new THREE.Object3D(), []);
  const euler = useMemo(() => new THREE.Euler(0, 0, 0, "YXZ"), []);
  const clock = useRef(0);
  const bob = useRef(0);
  const moving = useRef(false);
  const storage = useGame((s) => s.storage);
  const levels = useGame((s) => s.levels);
  useEffect(() => {
    position.current.set(0, 1.72, 7.6);
    velocity.current.set(0, 0);
    controls.angle = 0;
    controls.pitch = -0.22;
    controls.player = { x: 0, z: 7.6 };
  }, [world]);
  useEffect(() => {
    let ignoreMove = false;
    const mouse = (e: MouseEvent) => {
      if (useGame.getState().screen !== "play") return;
      if (document.pointerLockElement === gl.domElement || controls.dragLook) {
        const locked = document.pointerLockElement === gl.domElement;
        const dx = locked ? e.movementX : e.clientX - controls.lookX,
          dy = locked ? e.movementY : e.clientY - controls.lookY;
        controls.lookX = e.clientX;
        controls.lookY = e.clientY;
        if (ignoreMove && locked) {
          ignoreMove = false;
          return;
        }
        const sensitivity = useGame.getState().sensitivity || 0.1;
        controls.angle -= dx * 0.0018 * sensitivity;
        controls.pitch = THREE.MathUtils.clamp(
          controls.pitch - dy * 0.0018 * sensitivity,
          -1.32,
          1.15,
        );
      }
    };
    const lock = () => {
      const locked = document.pointerLockElement === gl.domElement;
      if (controls.locked && !locked && useGame.getState().screen === "play") {
        useGame.getState().set({ screen: "pause", sucking: false });
        controls.suck = false;
        controls.keys.clear();
      }
      controls.locked = locked;
      if (locked) ignoreMove = true;
    };
    document.addEventListener("mousemove", mouse);
    document.addEventListener("pointerlockchange", lock);
    return () => {
      document.removeEventListener("mousemove", mouse);
      document.removeEventListener("pointerlockchange", lock);
    };
  }, [gl]);
  useFrame((state, delta) => {
    controls.frames++;
    controls.lastDelta = delta;
    const dt = Math.min(delta, 0.05);
    const s = useGame.getState();
    clock.current += dt;
    const playing = s.screen === "play";
    let step = 0;
    if (playing) {
      let x =
        (controls.keys.has("d") || controls.keys.has("arrowright") ? 1 : 0) -
        (controls.keys.has("a") || controls.keys.has("arrowleft") ? 1 : 0) +
        controls.mobileX;
      let z =
        (controls.keys.has("s") || controls.keys.has("arrowdown") ? 1 : 0) -
        (controls.keys.has("w") || controls.keys.has("arrowup") ? 1 : 0) +
        controls.mobileZ;
      const length = Math.max(1, Math.hypot(x, z));
      x /= length;
      z /= length;
      const boosted = controls.keys.has("shift") || controls.boost;
      const speed = (2.6 + levels[3] * 0.4) * (boosted ? 1.65 : 1);
      const tx =
          (x * Math.cos(controls.angle) + z * Math.sin(controls.angle)) * speed,
        tz =
          (-x * Math.sin(controls.angle) + z * Math.cos(controls.angle)) *
          speed;
      velocity.current.lerp(new THREE.Vector2(tx, tz), 1 - Math.exp(-dt * 13));
      position.current.x = THREE.MathUtils.clamp(
        position.current.x + velocity.current.x * dt,
        -15.2,
        15.2,
      );
      position.current.z = THREE.MathUtils.clamp(
        position.current.z + velocity.current.y * dt,
        -13.8,
        13.3,
      );
      resolveObstacles(position.current, 0.32, obstaclesFor(world));
      controls.player.x = position.current.x;
      controls.player.z = position.current.z;
      moving.current = velocity.current.length() > 0.2;
      step = velocity.current.length() * dt;
      bob.current += step * 2.5;
      const amount = Math.min(1, velocity.current.length() / 2.6);
      position.current.y = 1.72 + Math.sin(bob.current * 2) * 0.017 * amount;
      euler.set(
        controls.pitch,
        controls.angle,
        Math.sin(bob.current) * 0.0015 * amount,
        "YXZ",
      );
      camera.position.copy(position.current);
      camera.quaternion.setFromEuler(euler);
      const targetFov = boosted && moving.current ? 79 : 74;
      if ("fov" in camera) {
        (camera as THREE.PerspectiveCamera).fov = THREE.MathUtils.lerp(
          (camera as THREE.PerspectiveCamera).fov,
          targetFov,
          dt * 5,
        );
        camera.updateProjectionMatrix();
      }
      if (
        Math.hypot(position.current.x + 5.8, position.current.z - 4.7) < 1.8 &&
        s.storage
      )
        s.sell();
    } else if (s.screen === "menu") {
      const t = clock.current * 0.045;
      camera.position.set(-0.6 + Math.sin(t) * 0.3, 1.9, 8.2);
      euler.set(-0.08, 0.12 + Math.sin(t) * 0.025, 0, "YXZ");
      camera.quaternion.setFromEuler(euler);
    }
    if (body.current) {
      body.current.visible = playing;
      body.current.position.copy(camera.position);
      body.current.quaternion.copy(camera.quaternion);
    }
    if (tool.current) {
      const sucking = controls.suck || s.sucking || controls.keys.has(" ");
      tool.current.position.set(
        0.46 + Math.sin(bob.current) * 0.009,
        -0.5 +
          Math.cos(bob.current * 2) * 0.009 +
          (sucking ? Math.sin(clock.current * 46) * 0.0015 : 0),
        -0.59 + (sucking ? 0.012 : 0),
      );
      tool.current.rotation.set(-0.08, -0.12, Math.sin(bob.current) * 0.005);
      tool.current.scale.setScalar(0.72);
    }
    const nozzle = new THREE.Vector3(0.24, -0.57, -1.58)
      .applyQuaternion(camera.quaternion)
      .add(camera.position);
    controls.nozzle = { x: nozzle.x, y: nozzle.y, z: nozzle.z };
    const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    controls.look = { x: dir.x, y: dir.y, z: dir.z };
    if (spot.current) {
      spot.current.position.copy(camera.position);
      aim.position.copy(camera.position).addScaledVector(dir, 7);
      aim.updateMatrixWorld();
      spot.current.target = aim;
    }
  }, -1);
  return (
    <>
      <primitive object={aim} />
      <spotLight
        ref={spot}
        intensity={8}
        angle={0.6}
        penumbra={0.8}
        distance={14}
        color="#e1e9e2"
        decay={1.5}
      />
      <group ref={body}>
        <group ref={tool}>
          <Model name="extractor" />
          <Label
            text="VX—01"
            p={[0.258, 0.04, -0.15]}
            w={0.19}
            h={0.046}
            rotation={[0, Math.PI / 2, 0]}
            color="#151c1c"
          />
          <group position={[0, 0.299, -0.14]} rotation={[-Math.PI / 2, 0, 0]}>
            <Label
              text={`${String(storage).padStart(2, "0")} / ${20 + levels[2] * 10}`}
              w={0.17}
              h={0.08}
              color="#243d37"
            />
          </group>
          {levels[0] > 0 && (
            <mesh position={[0, 0.065, -1.35]}>
              <boxGeometry args={[0.45, 0.015, 0.11]} />
              <meshStandardMaterial
                color="#e4ae60"
                metalness={0.7}
                roughness={0.25}
              />
            </mesh>
          )}
        </group>
      </group>
    </>
  );
}
