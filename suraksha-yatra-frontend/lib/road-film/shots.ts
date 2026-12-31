import type { VehicleModel } from "./vehicles";

// The pictures of the film and what moves in each of them. The numbers that belong to a
// picture itself (camera, road, sun, haze) are in public/film/<name>/shot.json.

export type ShotName = "hero" | "hazard" | "above" | "login" | "register";

export type Drive = {
  model: VehicleModel;
  /** Metres along the visible road. Driving from a high to a low number is fine. */
  from: number;
  to: number;
  start?: number; // where it is when the film begins, if not at "from"
  /**
   * loop: drives through again and again. arrive: drives in once and stops.
   */
  mode: "loop" | "arrive";
  pace?: number; // share of the vehicle's top speed
  wait?: number; // seconds before a loop starts
  pause?: number; // seconds between two loops
  hazardLights?: boolean;
  isReflected?: boolean; // in the wet road
};

export type ShotSettings = {
  alt: string;
  /** The part to keep in view, 0..1 from the left and the top. */
  focus: { wide: [number, number]; tall: [number, number] };
  /** The part the camera moves towards when the visitor scrolls on. */
  dive?: [number, number];
  drives: Drive[];
  /** Amount 0..1, height of its upper edge and softness in metres, size of the clouds. */
  mist?: { amount: number; top: number; softness: number; scale: number; color: string };
  /** Brightness of the headlights, 0..1. At night they also light up the road. */
  lamps?: number;
  lampGain?: number;
  /** The same view in other light. The picture changes from it to this one with progress. */
  before?: ShotName | "register-dawn";
  /** How far the camera can move with the pointer, in metres, and what stays still. */
  sway: number;
  swayDepth: number;
};

export const shots: Record<ShotName, ShotSettings> = {
  hero: {
    alt: "A road on a forested ridge in the hills of Nepal, with snow peaks on the horizon",
    focus: { wide: [0.6, 0.5], tall: [0.66, 0.5] },
    dive: [0.55, 0.86],
    drives: [
      { model: "truck", mode: "loop", from: 692, to: 250, start: 590, pause: 3 },
      { model: "jeep", mode: "loop", from: 250, to: 692, start: 330, pace: 0.8, pause: 6 },
      { model: "truck", mode: "loop", from: 250, to: 692, pace: 0.85, wait: 15, pause: 8 },
    ],
    mist: { amount: 0.6, top: -60, softness: 90, scale: 0.0035, color: "#c9d0d4" },
    sway: 2.2,
    swayDepth: 400,
  },
  hazard: {
    alt: "A landslide of soil and rock blocking a wet hill road",
    focus: { wide: [0.5, 0.5], tall: [0.56, 0.5] },
    drives: [
      { model: "truck", mode: "arrive", from: -26, to: 8.6, wait: 0.2, hazardLights: true, isReflected: true },
      { model: "jeep", mode: "arrive", from: 128, to: 42, wait: 2, hazardLights: true },
    ],
    lamps: 0.45,
    sway: 0.14,
    swayDepth: 24,
  },
  above: {
    alt: "The same landslide seen from above",
    focus: { wide: [0, 0.5], tall: [0.5, 0.5] },
    drives: [
      { model: "truck", mode: "arrive", from: 75, to: 76.5, hazardLights: true },
      { model: "jeep", mode: "arrive", from: 109, to: 108, hazardLights: true },
      { model: "truck", mode: "arrive", from: 200, to: 118, wait: 0.4, hazardLights: true },
    ],
    lamps: 0.45,
    sway: 0.7,
    swayDepth: 36,
  },
  login: {
    alt: "A hill road at dusk, winding down through pine forest",
    focus: { wide: [0.6, 0.5], tall: [0.6, 0.5] },
    drives: [
      { model: "truck", mode: "loop", from: 400, to: 2, start: 336, pause: 5 },
      { model: "jeep", mode: "loop", from: 2, to: 420, pace: 0.8, wait: 8, pause: 10 },
    ],
    lamps: 1,
    lampGain: 8,
    mist: { amount: 0.45, top: -4, softness: 16, scale: 0.02, color: "#6f8596" },
    sway: 0.8,
    swayDepth: 90,
  },
  register: {
    alt: "A road climbing through a forest in long bends",
    focus: { wide: [0.4, 0.5], tall: [0.35, 0.5] },
    drives: [
      // Two trucks half a lap apart: when one disappears behind the form, the other comes up.
      { model: "truck", mode: "loop", from: 424, to: 846, start: 504, pause: 1 },
      { model: "truck", mode: "loop", from: 424, to: 846, start: 715, pause: 1 },
      { model: "jeep", mode: "loop", from: 846, to: 96, start: 760, pace: 0.8, pause: 12 },
    ],
    before: "register-dawn",
    mist: { amount: 0.35, top: -8, softness: 20, scale: 0.009, color: "#cfd8da" },
    sway: 1.2,
    swayDepth: 140,
  },
};

const widths = [1280, 2048];

export const pictureUrl = (name: string, width: number) => `/film/${name}/plate-${width}.avif`;

/** For <img srcset>, so that a phone does not download the largest picture. */
export const pictureSet = (name: string) =>
  widths.map((width) => `${pictureUrl(name, width)} ${width}w`).join(", ");

/** The file that <img srcset> chooses too, so the film gets it from the browser cache. */
export const pictureWidth = (cssWidth: number) =>
  widths.find((width) => width >= cssWidth * window.devicePixelRatio) ?? widths[widths.length - 1];
