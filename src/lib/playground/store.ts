import { create } from "zustand";
import {
  MAX_BODIES,
  SHAPE_COLORS,
  type ScenePreset,
  type ShapeKind,
  type SpawnedBody,
  type Vec3,
} from "./types";

function uid() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function pickColor(index = Math.floor(Math.random() * SHAPE_COLORS.length)) {
  return SHAPE_COLORS[index % SHAPE_COLORS.length]!;
}

function jitter(amount: number) {
  return (Math.random() - 0.5) * amount;
}

export function seedScene(preset: ScenePreset): SpawnedBody[] {
  const bodies: SpawnedBody[] = [];

  if (preset === "tower") {
    for (let i = 0; i < 7; i += 1) {
      bodies.push({
        id: uid(),
        kind: "box",
        position: [jitter(0.08), 0.42 + i * 0.84, jitter(0.08)],
        rotation: [0, i * 0.12, 0],
        size: 0.82,
        color: pickColor(i),
      });
    }
    bodies.push({
      id: uid(),
      kind: "sphere",
      position: [2.35, 4.2, 0.35],
      rotation: [0, 0, 0],
      size: 0.95,
      color: pickColor(0),
    });
    bodies.push({
      id: uid(),
      kind: "cylinder",
      position: [-2.45, 3.4, 1.05],
      rotation: [0.12, 0.4, 0.05],
      size: 1,
      color: pickColor(2),
    });
    return bodies;
  }

  if (preset === "pyramid") {
    const levels = 5;
    for (let row = 0; row < levels; row += 1) {
      const count = levels - row;
      for (let col = 0; col < count; col += 1) {
        const x = (col - (count - 1) / 2) * 0.88;
        const z = jitter(0.04);
        bodies.push({
          id: uid(),
          kind: "box",
          position: [x, 0.42 + row * 0.84, z],
          rotation: [0, 0, 0],
          size: 0.8,
          color: pickColor(row + col),
        });
      }
    }
    return bodies;
  }

  const kinds: ShapeKind[] = ["sphere", "box", "cylinder"];
  for (let i = 0; i < 14; i += 1) {
    bodies.push({
      id: uid(),
      kind: kinds[i % 3]!,
      position: [jitter(8), 2.4 + Math.random() * 5, jitter(8)],
      rotation: [jitter(0.8), jitter(2), jitter(0.8)],
      size: 0.55 + Math.random() * 0.7,
      color: pickColor(i),
    });
  }
  return bodies;
}

interface PlaygroundState {
  bodies: SpawnedBody[];
  selectedKind: ShapeKind;
  gravity: number;
  restitution: number;
  friction: number;
  size: number;
  paused: boolean;
  raining: boolean;
  dragging: boolean;
  blastTick: number;
  hintVisible: boolean;
  spawnAt: (x: number, y: number, z: number, kind?: ShapeKind) => void;
  dropSelected: () => void;
  clear: () => void;
  loadPreset: (preset: ScenePreset) => void;
  remove: (id: string) => void;
  setKind: (kind: ShapeKind) => void;
  setGravity: (gravity: number) => void;
  setRestitution: (restitution: number) => void;
  setFriction: (friction: number) => void;
  setSize: (size: number) => void;
  setPaused: (paused: boolean) => void;
  togglePaused: () => void;
  setRaining: (raining: boolean) => void;
  toggleRain: () => void;
  setDragging: (dragging: boolean) => void;
  blast: () => void;
  dismissHint: () => void;
}

export const usePlayground = create<PlaygroundState>((set, get) => ({
  bodies: seedScene("tower"),
  selectedKind: "sphere",
  gravity: 9.81,
  restitution: 0.32,
  friction: 0.72,
  size: 0.85,
  paused: false,
  raining: false,
  dragging: false,
  blastTick: 0,
  hintVisible: true,
  spawnAt: (x, y, z, kind) => {
    const state = get();
    const next: SpawnedBody = {
      id: uid(),
      kind: kind ?? state.selectedKind,
      position: [x, y, z],
      rotation: [jitter(0.5), jitter(Math.PI), jitter(0.5)] as Vec3,
      size: state.size,
      color: pickColor(),
    };
    const bodies = [...state.bodies, next];
    set({
      bodies: bodies.length > MAX_BODIES ? bodies.slice(bodies.length - MAX_BODIES) : bodies,
      hintVisible: false,
    });
  },
  dropSelected: () => {
    const { spawnAt, size } = get();
    spawnAt(jitter(3.4), 6.5 + size, jitter(3.4));
  },
  clear: () => set({ bodies: [], raining: false, hintVisible: false }),
  loadPreset: (preset) =>
    set({
      bodies: seedScene(preset),
      raining: false,
      paused: false,
      hintVisible: false,
    }),
  remove: (id) => set({ bodies: get().bodies.filter((body) => body.id !== id) }),
  setKind: (selectedKind) => set({ selectedKind }),
  setGravity: (gravity) => set({ gravity }),
  setRestitution: (restitution) => set({ restitution }),
  setFriction: (friction) => set({ friction }),
  setSize: (size) => set({ size }),
  setPaused: (paused) => set({ paused }),
  togglePaused: () => set({ paused: !get().paused }),
  setRaining: (raining) => set({ raining }),
  toggleRain: () => set({ raining: !get().raining }),
  setDragging: (dragging) => set({ dragging }),
  blast: () => set({ blastTick: get().blastTick + 1, hintVisible: false }),
  dismissHint: () => set({ hintVisible: false }),
}));
