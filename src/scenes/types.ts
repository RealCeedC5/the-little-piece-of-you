import type { L, SceneId } from '../types';
import type { G } from './pixel';
import type { Pose } from './sprites';

export interface SceneDef {
  id: SceneId;
  name: L;
  /** static layer, cached and redrawn only when phase changes */
  bg: (g: G, p: number) => void;
  /** animated layer drawn behind the character */
  fx?: (g: G, t: number, p: number, motion: boolean) => void;
  /** animated layer drawn in front of the character */
  fg?: (g: G, t: number, p: number, motion: boolean) => void;
  char?: { x: number; y: number; pose: Pose; flip?: boolean };
  /** hidden star fragment */
  frag: { x: number; y: number };
  /** something clickable that makes a sound (a cat, a bell...) */
  pet?: { x: number; y: number; r: number };
}
