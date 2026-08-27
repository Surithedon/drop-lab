import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { useCursor } from "@react-three/drei";
import {
  BallCollider,
  CuboidCollider,
  CylinderCollider,
  RigidBody,
  type RapierRigidBody,
} from "@react-three/rapier";
import { RigidBodyType } from "@dimforge/rapier3d-compat";
import * as THREE from "three";
import { usePlayground } from "@/lib/playground/store";
import type { SpawnedBody } from "@/lib/playground/types";

const raycaster = new THREE.Raycaster();
const hit = new THREE.Vector3();
const camDir = new THREE.Vector3();
const ndc = new THREE.Vector2();

function dimensions(kind: SpawnedBody["kind"], size: number) {
  if (kind === "sphere") {
    const radius = size * 0.5;
    return { radius, half: radius, height: size };
  }
  if (kind === "cylinder") {
    const radius = size * 0.38;
    const height = size * 1.2;
    return { radius, half: height * 0.5, height };
  }
  const half = size * 0.5;
  return { radius: half, half, height: size };
}

export function ShapeBody({ item }: { item: SpawnedBody }) {
  const bodyRef = useRef<RapierRigidBody>(null);
  const draggingRef = useRef(false);
  const plane = useMemo(() => new THREE.Plane(), []);
  const offset = useMemo(() => new THREE.Vector3(), []);
  const last = useMemo(() => new THREE.Vector3(), []);
  const velocity = useMemo(() => new THREE.Vector3(), []);
  const [hovered, setHovered] = useState(false);

  const { camera, gl } = useThree();
  const restitution = usePlayground((s) => s.restitution);
  const friction = usePlayground((s) => s.friction);
  const blastTick = usePlayground((s) => s.blastTick);
  const setDragging = usePlayground((s) => s.setDragging);
  const remove = usePlayground((s) => s.remove);
  const dim = dimensions(item.kind, item.size);

  useCursor(hovered && !draggingRef.current, "grab", "auto");

  useFrame(() => {
    const rb = bodyRef.current;
    if (!rb) return;
    if (rb.translation().y < -8) remove(item.id);
  });

  useEffect(() => {
    const rb = bodyRef.current;
    if (!rb) return;
    const count = rb.numColliders();
    for (let i = 0; i < count; i += 1) {
      const collider = rb.collider(i);
      collider.setRestitution(restitution);
      collider.setFriction(friction);
    }
  }, [restitution, friction]);

  useEffect(() => {
    if (!blastTick) return;
    const rb = bodyRef.current;
    if (!rb) return;
    const t = rb.translation();
    const len = Math.hypot(t.x, t.z) || 0.35;
    rb.wakeUp();
    rb.applyImpulse({ x: (t.x / len) * 8.5, y: 6.5, z: (t.z / len) * 8.5 }, true);
    rb.applyTorqueImpulse(
      { x: (Math.random() - 0.5) * 1.2, y: 0.4, z: (Math.random() - 0.5) * 1.2 },
      true,
    );
  }, [blastTick]);

  const applyKinematicFromPointer = useCallback(
    (clientX: number, clientY: number, dt: number) => {
      const rb = bodyRef.current;
      if (!rb || !draggingRef.current) return;
      const rect = gl.domElement.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      if (!raycaster.ray.intersectPlane(plane, hit)) return;
      const nextX = hit.x - offset.x;
      const nextY = Math.max(dim.half + 0.02, hit.y - offset.y);
      const nextZ = hit.z - offset.z;
      const safeDt = Math.max(dt, 1 / 120);
      velocity.set((nextX - last.x) / safeDt, (nextY - last.y) / safeDt, (nextZ - last.z) / safeDt);
      const speed = velocity.length();
      if (speed > 18) velocity.multiplyScalar(18 / speed);
      last.set(nextX, nextY, nextZ);
      rb.setNextKinematicTranslation({ x: nextX, y: nextY, z: nextZ });
    },
    [camera, dim.half, gl.domElement, last, offset, plane, velocity],
  );

  const endDrag = useCallback(() => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setDragging(false);
    const rb = bodyRef.current;
    if (rb) {
      rb.setBodyType(RigidBodyType.Dynamic, true);
      rb.setLinvel({ x: velocity.x, y: velocity.y, z: velocity.z }, true);
      rb.wakeUp();
    }
    velocity.set(0, 0, 0);
    gl.domElement.style.cursor = hovered ? "grab" : "";
  }, [gl.domElement, hovered, setDragging, velocity]);

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      if (!draggingRef.current) return;
      applyKinematicFromPointer(event.clientX, event.clientY, 1 / 60);
    };
    const onUp = () => endDrag();
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, [applyKinematicFromPointer, endDrag]);

  const onPointerDown = (event: ThreeEvent<PointerEvent>) => {
    if (event.button !== 0) return;
    event.stopPropagation();
    const rb = bodyRef.current;
    if (!rb) return;
    draggingRef.current = true;
    setDragging(true);
    gl.domElement.setPointerCapture(event.pointerId);
    rb.wakeUp();
    rb.setBodyType(RigidBodyType.KinematicPositionBased, true);
    const t = rb.translation();
    last.set(t.x, t.y, t.z);
    camera.getWorldDirection(camDir);
    plane.setFromNormalAndCoplanarPoint(camDir, event.point);
    offset.copy(event.point).sub(last);
    gl.domElement.style.cursor = "grabbing";
  };

  return (
    <RigidBody
      ref={bodyRef}
      position={item.position}
      rotation={item.rotation}
      colliders={false}
      type="dynamic"
      canSleep
      ccd={item.kind === "sphere"}
      linearDamping={0.18}
      angularDamping={0.22}
      restitution={restitution}
      friction={friction}
      mass={item.size * item.size}
    >
      {item.kind === "sphere" && <BallCollider args={[dim.radius]} />}
      {item.kind === "box" && <CuboidCollider args={[dim.half, dim.half, dim.half]} />}
      {item.kind === "cylinder" && <CylinderCollider args={[dim.half, dim.radius]} />}
      <mesh
        castShadow
        receiveShadow
        onPointerDown={onPointerDown}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        {item.kind === "sphere" && <sphereGeometry args={[dim.radius, 28, 20]} />}
        {item.kind === "box" && <boxGeometry args={[item.size, item.size, item.size]} />}
        {item.kind === "cylinder" && (
          <cylinderGeometry args={[dim.radius, dim.radius, dim.height, 28]} />
        )}
        <meshStandardMaterial
          color={item.color}
          roughness={0.46}
          metalness={0.12}
          emissive={item.color}
          emissiveIntensity={0.045}
        />
      </mesh>
    </RigidBody>
  );
}
