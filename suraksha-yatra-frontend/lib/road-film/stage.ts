import type { Camera, Scene, Vector2 } from "three";

/** What a stage needs to know to draw the next frame. */
export type Moment = {
  time: number; // seconds since the film started
  seconds: number; // since the last frame
  pointer: Vector2; // -1..1 from the middle of the picture, already smoothed
  active: boolean; // this is the picture the visitor is looking at
  progress: number; // 0..1, for example the share of finished form fields
  leaving: number; // 0..1, how far the change to the next view has come
  entering: number; // 1..0, how far this view still is from being complete
};

/** One view of the film: a picture with live vehicles, or the 3D map. */
export interface Stage {
  readonly scene: Scene;
  readonly camera: Camera;
  visible: boolean;
  resize(width: number, height: number): void;
  /** Moves everything on. Returns true while something other than the pointer moves. */
  update(moment: Moment): boolean;
  dispose(): void;
}
