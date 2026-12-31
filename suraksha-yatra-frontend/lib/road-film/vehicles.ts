import {
  AdditiveBlending,
  CanvasTexture,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  ShaderChunk,
  ShaderMaterial,
  Sprite,
  SpriteMaterial,
  Vector2,
  Vector3,
  type IUniform,
  type Object3D,
  type Texture,
  type WebGLProgramParametersWithUniforms,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { RoadPath } from "./path";
import { grade } from "./shaders";

// Measurements of the two models, in metres. The nose of a model points to -z.
const models = {
  truck: {
    file: "/film/vehicles/truck.glb",
    brightness: 1, // of the paint
    frontAxle: 2.85,
    rearAxle: 1.67, // the middle of the two rear axles
    wheelRadius: 0.469,
    length: 8.4,
    width: 2.5,
    headlight: [0.92, 1.02, -4.16],
    tailLight: [1.0, 0.98, 4.18],
    acceleration: 1.1,
    braking: 1.7,
    topSpeed: 8.5,
  },
  jeep: {
    file: "/film/vehicles/jeep.glb",
    brightness: 0.58, // dusty white: pure white would be too bright on a dark road
    frontAxle: 1.46,
    rearAxle: 1.33,
    wheelRadius: 0.377,
    length: 4.45,
    width: 1.85,
    headlight: [0.68, 0.9, -2.12],
    tailLight: [0.8, 1.15, 2.16],
    acceleration: 1.9,
    braking: 2.4,
    topSpeed: 11,
  },
} as const;

export type VehicleModel = keyof typeof models;

/** Values shared by every material of one vehicle. */
type Paint = {
  look: IUniform<Vector3>; // exposure, saturation, contrast: the same as the picture
  air: IUniform<{ x: number; y: number; z: number; w: number }>; // haze colour and amount
  sunShare: IUniform<number>; // 1 in the sun, 0 in the shade of a hill
  roadHeight: IUniform<number>;
};

const keepLeft = 1.25; // Nepal drives on the left: distance from the middle of the road

const loader = new GLTFLoader();
const files = new Map<VehicleModel, Promise<Group>>();

function loadModel(model: VehicleModel) {
  let file = files.get(model);
  if (!file) {
    file = loader.loadAsync(models[model].file).then((gltf) => gltf.scene);
    files.set(model, file);
  }
  return file;
}

// Water reflects much more at a flat angle than from above, and only near things clearly.
const reflection = `
  float fromAbove = dot(normalize(vViewPosition), (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
  gl_FragColor.a = (0.04 + 0.8 * pow(1.0 - fromAbove, 3.0)) * exp(-max(vBelow, 0.0) * 0.75);`;

// Three.js would convert the colours for the screen by itself. The pictures use their own
// colour treatment, so the vehicles have to go through exactly the same one.
function matchThePicture(material: MeshStandardMaterial, paint: Paint, isReflection: boolean) {
  material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
    Object.assign(shader.uniforms, paint);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float roadHeight; varying float vBelow;")
      .replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nvBelow = roadHeight - (modelMatrix * vec4(transformed, 1.0)).y;",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform vec3 look;
        uniform vec4 air;
        uniform float sunShare;
        varying float vBelow;
        ${grade}`,
      )
      .replace(
        "#include <lights_fragment_begin>",
        ShaderChunk.lights_fragment_begin.replace(
          "getDirectionalLightInfo( directionalLight, directLight );",
          "getDirectionalLightInfo( directionalLight, directLight ); directLight.color *= sunShare;",
        ),
      )
      .replace(
        "#include <tonemapping_fragment>",
        `gl_FragColor.rgb = filmGrade(mix(gl_FragColor.rgb, air.rgb, air.a), look);
        ${isReflection ? reflection : ""}`,
      )
      .replace("#include <colorspace_fragment>", "");
  };
}

let glowTexture: Texture | undefined;

/** A soft round light, drawn once and used for every lamp. */
function getGlow() {
  if (glowTexture) return glowTexture;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const context = canvas.getContext("2d")!;
  const light = context.createRadialGradient(32, 32, 0, 32, 32, 32);
  light.addColorStop(0, "rgba(255,255,255,1)");
  light.addColorStop(0.12, "rgba(255,255,255,0.75)");
  light.addColorStop(0.35, "rgba(255,255,255,0.16)");
  light.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = light;
  context.fillRect(0, 0, 64, 64);
  glowTexture = new CanvasTexture(canvas);
  return glowTexture;
}

const mostWheels = 6;

/** The dark area under a vehicle, where the sky cannot reach the road. Darkest at the tyres. */
function createContactShadow(length: number, width: number, wheels: Vector2[]) {
  const geometry = new PlaneGeometry(width + 1.8, length + 1.8);
  geometry.rotateX(-Math.PI / 2);
  const tyres = Array.from({ length: mostWheels }, (_, i) => wheels[i % wheels.length]);
  const material = new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { size: { value: [width / 2, length / 2] }, tyres: { value: tyres } },
    vertexShader: `varying vec2 spot; void main() { spot = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec2 spot; uniform vec2 size; uniform vec2 tyres[${mostWheels}];
      void main() {
        vec2 q = abs(spot) - size + 0.35;
        float edge = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
        float light = 1.0 - 0.72 * (1.0 - smoothstep(-0.55, 0.95, edge));
        for (int i = 0; i < ${mostWheels}; i++) {
          vec2 t = (spot - tyres[i]) / vec2(0.34, 0.42);
          light = min(light, 1.0 - 0.94 * exp(-pow(dot(t, t), 1.5)));
        }
        gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0 - light);
      }`,
  });
  const mesh = new Mesh(geometry, material);
  mesh.position.y = 0.03;
  mesh.renderOrder = -4;
  return mesh;
}

type Wheel = { node: Object3D; steers: boolean };

export class Vehicle {
  readonly root = new Group();
  readonly paint: Paint;
  /** Where the vehicle is: metres along the road, and metres per second. */
  at = 0;
  speed = 0;
  /** Lamp brightness, 0..1. */
  lamps = 0;
  hazardLights = false;

  private readonly size;
  private readonly body: Object3D;
  private readonly wheels: Wheel[] = [];
  private readonly lampSprites: { sprite: Sprite; kind: "head" | "tail" | "blinker" }[] = [];
  private rolled = 0; // how far the wheels have turned, in radians
  private lean = 0;
  private braking = 0;
  private readonly forward = new Vector3(0, 0, -1);

  static async load(model: VehicleModel, paint: Paint, onWetRoad: boolean) {
    return new Vehicle(model, await loadModel(model), paint, onWetRoad);
  }

  private constructor(model: VehicleModel, original: Object3D, paint: Paint, onWetRoad: boolean) {
    const scene = original.clone(true);
    this.size = models[model];
    this.paint = paint;
    this.root.add(scene);
    if (onWetRoad) this.addReflection(original.clone(true));
    this.body = scene.getObjectByName("body")!;

    scene.traverse((node) => {
      if (node.name.startsWith("wheel")) {
        node.rotation.order = "YXZ"; // steer first, then roll
        this.wheels.push({ node, steers: node.name.startsWith("wheel_f") });
      }
      if (node instanceof Mesh) {
        const material = (node.material as MeshStandardMaterial).clone();
        material.color.multiplyScalar(this.size.brightness);
        matchThePicture(material, paint, false);
        node.material = material;
        node.castShadow = true;
        node.receiveShadow = true;
      }
    });

    const tyres = this.wheels.map(({ node }) => new Vector2(node.position.x, node.position.z));
    this.root.add(createContactShadow(this.size.length, this.size.width, tyres));

    for (const side of [-1, 1]) {
      this.addLamp("head", this.size.headlight, side, 0xffe2b0);
      this.addLamp("tail", this.size.tailLight, side, 0xff2a14);
      this.addLamp("blinker", this.size.headlight, side * 1.12, 0xff9a1e);
      this.addLamp("blinker", this.size.tailLight, side * 1.05, 0xff9a1e);
    }
  }

  /** A faint copy of the vehicle, upside down below the road, drawn before the vehicle. */
  private addReflection(mirrored: Object3D) {
    mirrored.scale.y = -1;
    const parts: Mesh[] = [];
    mirrored.traverse((node) => {
      if (node instanceof Mesh) parts.push(node);
    });
    for (const part of parts) {
      const material = (part.material as MeshStandardMaterial).clone();
      material.transparent = true;
      matchThePicture(material, this.paint, true);
      part.material = material;
      part.renderOrder = -6;
      // Drawn first without colour, so that the far side does not shine through the near one.
      const shape = new Mesh(part.geometry, new MeshBasicMaterial({ colorWrite: false, side: 2 }));
      shape.renderOrder = -7;
      part.add(shape);
    }
    this.root.add(mirrored);
  }

  private addLamp(
    kind: "head" | "tail" | "blinker",
    [x, y, z]: readonly [number, number, number],
    side: number,
    color: number,
  ) {
    const sprite = new Sprite(
      new SpriteMaterial({ map: getGlow(), color, blending: AdditiveBlending, depthWrite: false }),
    );
    sprite.position.set(x * side, y, z);
    sprite.visible = false;
    this.root.add(sprite);
    this.lampSprites.push({ sprite, kind });
  }

  get length() {
    return this.size.length;
  }

  /** The speed from which the vehicle can still stop at the target. */
  private speedTowards(target: number, pace: number) {
    const { braking, topSpeed } = this.size;
    const left = target - this.at;
    return Math.sign(left) * Math.min(topSpeed * pace, Math.sqrt(1.6 * braking * Math.abs(left)));
  }

  /** Puts the vehicle at the start of its way, already moving. */
  enter(from: number, to: number, pace = 1) {
    this.at = from;
    this.speed = this.speedTowards(to, pace);
    this.hazardLights = false;
  }

  /** Drives towards a point of the road and brakes in time to stop there. */
  driveTo(target: number, seconds: number, pace = 1) {
    const left = target - this.at;
    const { acceleration, braking } = this.size;
    const wanted = this.speedTowards(target, pace);
    const change = wanted - this.speed;
    const limit = (Math.abs(wanted) < Math.abs(this.speed) ? braking : acceleration) * seconds;
    const step = Math.min(limit, Math.abs(change)) * Math.sign(change);

    this.speed += step;
    this.at += this.speed * seconds;
    if (Math.abs(left) < 0.03 && Math.abs(this.speed) < 0.1) this.speed = 0;
    this.rolled -= (Math.abs(this.speed) * seconds) / this.size.wheelRadius;

    // The body dips forward when braking and settles again.
    const push = (step / Math.max(seconds, 0.001)) * Math.sign(this.speed || 1);
    const slowing = push < -0.25 && Math.abs(this.speed) > 0.2;
    this.braking += ((slowing ? 1 : 0) - this.braking) * Math.min(1, seconds * 8);
    this.lean += (push * 0.011 - this.lean) * Math.min(1, seconds * 5);
  }

  /** Puts the vehicle on the road. `direction` is 1 or -1: which way along the path it faces. */
  place(road: RoadPath, direction: number, time: number, camera: Vector3) {
    const { frontAxle, rearAxle } = this.size;
    const front = road.lane(this.at + frontAxle * direction, direction, keepLeft);
    const rear = road.lane(this.at - rearAxle * direction, direction, keepLeft);
    this.forward.copy(front).sub(rear).normalize();

    this.root.position.copy(rear).addScaledVector(this.forward, rearAxle);
    this.root.rotation.order = "YXZ";
    const heading = Math.atan2(-this.forward.x, -this.forward.z);
    this.root.rotation.set(Math.asin(this.forward.y), heading, 0);
    this.paint.roadHeight.value = this.root.position.y;

    const ahead = road.lane(this.at + (frontAxle + 1) * direction, direction, keepLeft).sub(front);
    let steer = Math.atan2(-ahead.x, -ahead.z) - heading;
    steer = Math.atan2(Math.sin(steer), Math.cos(steer));
    for (const { node, steers } of this.wheels) {
      node.rotation.set(this.rolled, steers ? steer : 0, 0);
    }

    // Small movements of the suspension on patched asphalt.
    const rough = Math.min(1, Math.abs(this.speed) / 4) * 0.0045;
    this.body.rotation.set(
      this.lean + Math.sin(this.at * 1.9) * rough * 0.6,
      0,
      Math.sin(this.at * 1.3 + 1) * rough + steer * Math.min(1, Math.abs(this.speed) / 6) * 0.05,
    );

    this.updateLamps(time, camera);
  }

  private updateLamps(time: number, camera: Vector3) {
    const toCamera = camera.clone().sub(this.root.position);
    const distance = toCamera.length();
    const facing = toCamera.normalize().dot(this.forward); // 1: we look at the front
    const blinkOn = this.hazardLights && time % 0.84 < 0.44;

    for (const { sprite, kind } of this.lampSprites) {
      const isFront = sprite.position.z < 0;
      const seen = Math.max(0, isFront ? facing : -facing);
      let light = 0;
      let size = 1;
      if (kind === "head") {
        light = this.lamps * seen ** 1.5;
        size = (0.4 + 0.7 * this.lamps) * (1 + distance * 0.018 * this.lamps * seen ** 4);
      } else if (kind === "tail") {
        light = Math.max(this.lamps * 0.45, this.braking * 0.85) * Math.min(1, seen * 2);
        size = 0.75 + distance * 0.004;
      } else {
        light = blinkOn ? Math.min(1, seen * 2.2) : 0;
        size = 0.85 + distance * 0.006;
      }
      sprite.visible = light > 0.01;
      sprite.material.opacity = light;
      sprite.scale.setScalar(size);
    }
  }

  /** The middle of the two headlights and the direction they shine in, for lighting the picture. */
  headlights(spot: Vector3, aim: Vector3) {
    const [, height, nose] = this.size.headlight;
    aim.copy(this.forward).setY(this.forward.y - 0.06).normalize();
    spot.copy(this.root.position).addScaledVector(this.forward, -nose);
    spot.y += height;
  }
}
