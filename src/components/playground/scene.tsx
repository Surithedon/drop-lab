import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { ContactShadows, Grid, OrbitControls } from "@react-three/drei";
import { CuboidCollider, RigidBody, useRapier } from "@react-three/rapier";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { usePlayground } from "@/lib/playground/store";
import { FLOOR_SIZE } from "@/lib/playground/types";
import { ShapeBody } from "./shape-body";

const dropRaycaster = new THREE.Raycaster();
const dropPoint = new THREE.Vector3();

export function WorldScene() {
  const bodies = usePlayground((s) => s.bodies);
  const dragging = usePlayground((s) => s.dragging);
  const gravity = usePlayground((s) => s.gravity);
  const { world } = useRapier();

  useEffect(() => {
    world.gravity.y = -gravity;
    world.forEachRigidBody((body) => {
      if (body.bodyType() === 0) body.wakeUp();
    });
  }, [gravity, world]);

  return (
    <>
      <color attach="background" args={["#09090b"]} />
      <fog attach="fog" args={["#09090b", 16, 46]} />
      <hemisphereLight color="#d7dbe3" groundColor="#14161b" intensity={0.58} />
      <directionalLight
        castShadow
        position={[9, 15, 7]}
        intensity={1.4}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={42}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-8, 5, -6]} intensity={0.28} />

      <OrbitControls
        makeDefault
        enabled={!dragging}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minDistance={5}
        maxDistance={30}
        maxPolarAngle={Math.PI / 2.08}
        target={[0, 1.15, 0]}
        mouseButtons={{
          LEFT: -1 as unknown as THREE.MOUSE,
          MIDDLE: THREE.MOUSE.DOLLY,
          RIGHT: THREE.MOUSE.ROTATE,
        }}
        touches={{
          ONE: -1 as unknown as THREE.TOUCH,
          TWO: THREE.TOUCH.DOLLY_ROTATE,
        }}
      />
      <CameraReset />

      <Ground />
      <StaticFixtures />
      <DropCursor />
      <RainSpawner />

      {bodies.map((body) => (
        <ShapeBody key={body.id} item={body} />
      ))}

      <ContactShadows position={[0, 0.01, 0]} opacity={0.42} scale={FLOOR_SIZE} blur={2.4} far={10} />

      <Grid
        args={[FLOOR_SIZE, FLOOR_SIZE]}
        cellSize={1}
        cellThickness={0.55}
        cellColor="#2a2d33"
        sectionSize={4}
        sectionThickness={1.05}
        sectionColor="#3d424c"
        fadeDistance={34}
        fadeStrength={1.15}
        position={[0, 0.012, 0]}
      />
    </>
  );
}

function CameraReset() {
  const controls = useThree((s) => s.controls);

  useEffect(() => {
    const reset = () => {
      const orbit = controls as OrbitControlsImpl | null;
      if (!orbit || !("object" in orbit)) return;
      orbit.object.position.set(9.5, 7.2, 12.5);
      orbit.target.set(0, 1.15, 0);
      orbit.update();
    };
    window.addEventListener("droplab:reset-camera", reset);
    return () => window.removeEventListener("droplab:reset-camera", reset);
  }, [controls]);

  return null;
}

function Ground() {
  const spawnAt = usePlayground((s) => s.spawnAt);
  const dragging = usePlayground((s) => s.dragging);
  const half = FLOOR_SIZE * 0.5;

  const onPointerDown = (event: ThreeEvent<PointerEvent>) => {
    if (event.button !== 0 || dragging) return;
    event.stopPropagation();
    spawnAt(event.point.x, event.point.y + 3.6, event.point.z);
  };

  return (
    <RigidBody type="fixed" position={[0, -0.25, 0]} friction={0.9} restitution={0.08} colliders={false}>
      <CuboidCollider args={[half, 0.25, half]} />
      <mesh receiveShadow onPointerDown={onPointerDown}>
        <boxGeometry args={[FLOOR_SIZE, 0.5, FLOOR_SIZE]} />
        <meshStandardMaterial color="#14161b" roughness={0.92} metalness={0.04} />
      </mesh>
    </RigidBody>
  );
}

function StaticFixtures() {
  return (
    <>
      <RigidBody type="fixed" position={[-5.2, 1.05, -3.1]} friction={0.88} restitution={0.06} colliders={false}>
        <CuboidCollider args={[2.1, 0.18, 1.4]} />
        <mesh castShadow receiveShadow>
          <boxGeometry args={[4.2, 0.36, 2.8]} />
          <meshStandardMaterial color="#1d2026" roughness={0.78} metalness={0.08} />
        </mesh>
      </RigidBody>

      <RigidBody type="fixed" position={[4.8, 1.85, 2.4]} friction={0.88} restitution={0.06} colliders={false}>
        <CuboidCollider args={[1.5, 0.16, 1.35]} />
        <mesh castShadow receiveShadow>
          <boxGeometry args={[3, 0.32, 2.7]} />
          <meshStandardMaterial color="#1d2026" roughness={0.78} metalness={0.08} />
        </mesh>
      </RigidBody>

      <RigidBody
        type="fixed"
        position={[0.4, 0.95, 6.2]}
        rotation={[0, 0.15, -0.38]}
        friction={0.55}
        restitution={0.12}
        colliders={false}
      >
        <CuboidCollider args={[3.2, 0.12, 1.15]} />
        <mesh castShadow receiveShadow>
          <boxGeometry args={[6.4, 0.24, 2.3]} />
          <meshStandardMaterial color="#23262d" roughness={0.7} metalness={0.1} />
        </mesh>
      </RigidBody>

      <Walls />
    </>
  );
}

function Walls() {
  const h = 14;
  const t = 0.4;
  const half = FLOOR_SIZE * 0.5 + t * 0.5;
  const length = FLOOR_SIZE + t * 2;
  return (
    <>
      <RigidBody type="fixed" position={[0, h * 0.5, half]} colliders={false}>
        <CuboidCollider args={[length * 0.5, h * 0.5, t * 0.5]} />
      </RigidBody>
      <RigidBody type="fixed" position={[0, h * 0.5, -half]} colliders={false}>
        <CuboidCollider args={[length * 0.5, h * 0.5, t * 0.5]} />
      </RigidBody>
      <RigidBody type="fixed" position={[half, h * 0.5, 0]} colliders={false}>
        <CuboidCollider args={[t * 0.5, h * 0.5, length * 0.5]} />
      </RigidBody>
      <RigidBody type="fixed" position={[-half, h * 0.5, 0]} colliders={false}>
        <CuboidCollider args={[t * 0.5, h * 0.5, length * 0.5]} />
      </RigidBody>
      <RigidBody type="fixed" position={[0, h, 0]} colliders={false}>
        <CuboidCollider args={[half, t * 0.5, half]} />
      </RigidBody>
    </>
  );
}

function DropCursor() {
  const ref = useRef<THREE.Mesh>(null);
  const selectedKind = usePlayground((s) => s.selectedKind);
  const dragging = usePlayground((s) => s.dragging);
  const size = usePlayground((s) => s.size);
  const { camera } = useThree();
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);

  useFrame(({ pointer }) => {
    const mesh = ref.current;
    if (!mesh) return;
    if (dragging) {
      mesh.visible = false;
      return;
    }
    dropRaycaster.setFromCamera(pointer, camera);
    if (!dropRaycaster.ray.intersectPlane(plane, dropPoint)) {
      mesh.visible = false;
      return;
    }
    const limit = FLOOR_SIZE * 0.5 - 0.6;
    if (Math.abs(dropPoint.x) > limit || Math.abs(dropPoint.z) > limit) {
      mesh.visible = false;
      return;
    }
    mesh.visible = true;
    mesh.position.set(dropPoint.x, 0.04, dropPoint.z);
    const scale = selectedKind === "cylinder" ? size * 0.85 : size;
    mesh.scale.setScalar(scale);
  });

  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
      <ringGeometry args={[0.42, 0.52, 40]} />
      <meshBasicMaterial color="#c8ccd4" transparent opacity={0.55} />
    </mesh>
  );
}

function RainSpawner() {
  const raining = usePlayground((s) => s.raining);
  const spawnAt = usePlayground((s) => s.spawnAt);
  const acc = useRef(0);

  useFrame((_, delta) => {
    if (!raining) {
      acc.current = 0;
      return;
    }
    acc.current += Math.min(delta, 0.1);
    if (acc.current < 0.38) return;
    acc.current = 0;
    const kinds = ["sphere", "box", "cylinder"] as const;
    spawnAt(
      (Math.random() - 0.5) * 10,
      8.5 + Math.random() * 2.4,
      (Math.random() - 0.5) * 10,
      kinds[Math.floor(Math.random() * kinds.length)],
    );
  });

  return null;
}
