export type ShapeKind = "sphere" | "box" | "cylinder";

export type ScenePreset = "tower" | "pyramid" | "scatter";

export type Vec3 = [number, number, number];

export interface SpawnedBody {
  id: string;
  kind: ShapeKind;
  position: Vec3;
  rotation: Vec3;
  size: number;
  color: string;
}

export const MAX_BODIES = 72;

export const SHAPE_COLORS = [
  "#c6c1b4",
  "#8e96a2",
  "#b8a394",
  "#6f7a73",
  "#d6d1c6",
  "#5c6570",
] as const;

export const FLOOR_SIZE = 28;
