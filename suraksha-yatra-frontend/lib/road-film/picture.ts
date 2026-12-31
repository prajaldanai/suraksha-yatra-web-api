import {
  BufferGeometry,
  Color,
  DataTexture,
  DataUtils,
  DirectionalLight,
  Float32BufferAttribute,
  HalfFloatType,
  LinearFilter,
  MathUtils,
  Matrix3,
  Matrix4,
  Mesh,
  NoColorSpace,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  RedFormat,
  Scene,
  ShaderMaterial,
  ShadowMaterial,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector2,
  Vector3,
  Vector4,
  type WebGLRenderer,
} from "three";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { RoadPath } from "./path";
import { plateFragment, plateVertex } from "./shaders";
import { pictureUrl, pictureWidth, shots, type Drive, type ShotName } from "./shots";
import type { Moment, Stage } from "./stage";
import { Vehicle } from "./vehicles";

/** The numbers saved next to every picture when it was made. */
type ShotFile = {
  path: number[];
  half: number[];
  lit: number[];
  size: [number, number];
  fx: number;
  fy: number;
  camera: number[]; // three axes, then the position
  sun: [number, number, number];
  sunLight?: { color: [number, number, number]; strength: number };
  depth: [number, number];
  exposure: number;
  saturation: number;
  contrast: number;
  haze: { color: [number, number, number]; density: number };
};

// How near and how far the live camera can see, in metres.
const near = 0.5;
const far = 4000;
const zoom = 1.05; // a small margin, so that parallax never shows the edge of the picture

async function loadPicture(name: string, width: number) {
  const image = new Image();
  image.src = pictureUrl(name, pictureWidth(width));
  await image.decode();
  const texture = new Texture(image);
  texture.colorSpace = NoColorSpace; // the picture is already in screen colours
  texture.minFilter = LinearFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
}

const textures = new TextureLoader();

async function loadData(url: string) {
  const texture = await textures.loadAsync(url);
  texture.minFilter = LinearFilter;
  texture.generateMipmaps = false;
  return texture;
}

/** The distance of every part of the picture. Red and green together make one 16 bit number. */
async function loadDepth(url: string) {
  const image = new Image();
  image.src = url;
  await image.decode();
  const { naturalWidth: width, naturalHeight: height } = image;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.drawImage(image, 0, 0);
  const pixels = context.getImageData(0, 0, width, height).data;

  const depth = new Uint16Array(width * height);
  for (let i = 0; i < depth.length; i++) {
    const row = height - 1 - Math.floor(i / width); // WebGL counts rows from below
    const pixel = (row * width + (i % width)) * 4;
    depth[i] = DataUtils.toHalfFloat((pixels[pixel] * 256 + pixels[pixel + 1]) / 65535);
  }
  const texture = new DataTexture(depth, width, height, RedFormat, HalfFloatType);
  texture.minFilter = texture.magFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

/** The road surface as an invisible mesh that only shows the shadows falling on it. */
function createShadowCatcher(road: RoadPath, strength: number) {
  const positions: number[] = [];
  const shade: number[] = [];
  const index: number[] = [];
  const count = road.points.length / 3;

  for (let i = 0; i < count; i++) {
    const center = road.center(i * 2);
    const ahead = road.center(i * 2 + 1).sub(road.center(i * 2 - 1)).normalize();
    const half = road.halfWidth[i];
    [-half - 1.1, -half + 0.2, half - 0.2, half + 1.1].forEach((side, k) => {
      positions.push(center.x + ahead.z * side, center.y + 0.03, center.z - ahead.x * side);
      shade.push(k === 0 || k === 3 ? 0 : road.sunAt(i * 2));
      if (i > 0 && k > 0) {
        const here = i * 4 + k;
        index.push(here - 5, here - 1, here - 4, here - 4, here - 1, here);
      }
    });
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("shade", new Float32BufferAttribute(shade, 1));
  geometry.setIndex(index);
  geometry.computeVertexNormals();

  const material = new ShadowMaterial({ color: 0x05080c, opacity: strength, depthWrite: false });
  material.side = 2;
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("void main() {", "attribute float shade; varying float vShade; void main() { vShade = shade;");
    shader.fragmentShader = shader.fragmentShader
      .replace("void main() {", "varying float vShade; void main() {")
      .replace("1.0 - getShadowMask()", "vShade * (1.0 - getShadowMask())")
      .replace("#include <colorspace_fragment>", "");
  };
  const mesh = new Mesh(geometry, material);
  mesh.receiveShadow = true;
  mesh.renderOrder = -5;
  mesh.frustumCulled = false;
  return mesh;
}

type Traffic = { vehicle: Vehicle; drive: Drive; waiting: number; direction: number };

/** One picture of the road with everything that moves in it. */
export class PictureStage implements Stage {
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera();

  private readonly traffic: Traffic[] = [];
  private readonly sun?: DirectionalLight;
  private readonly spot = new Vector3(); // where the camera stood when the picture was made
  private readonly right = new Vector3();
  private readonly up = new Vector3();
  private readonly plate: ShaderMaterial;
  private readonly garbage: { dispose(): void }[] = [];
  private started = false;
  private stageShape = 16 / 9; // width / height of the canvas

  static async load(name: ShotName, renderer: WebGLRenderer, width: number) {
    const folder = `/film/${name}`;
    const settings = shots[name];
    const file: ShotFile = await fetch(`${folder}/shot.json`).then((response) => response.json());
    const hasRoad = file.path.length > 0 && settings.drives.length > 0;
    const [plate, plateB, depth, front, sky] = await Promise.all([
      loadPicture(name, width),
      settings.before ? loadPicture(settings.before, width) : undefined,
      loadDepth(`${folder}/depth.webp`),
      hasRoad ? loadData(`${folder}/front.webp`) : undefined,
      hasRoad ? new HDRLoader().loadAsync(`${folder}/sky.hdr`) : undefined,
    ]);

    const stage = new PictureStage(name, file, { plate, plateB, depth, front });
    if (sky && hasRoad) {
      const generator = new PMREMGenerator(renderer);
      const light = generator.fromEquirectangular(sky);
      stage.scene.environment = light.texture;
      stage.garbage.push(light);
      sky.dispose();
      generator.dispose();
      await stage.addTraffic();
      await renderer.compileAsync(stage.scene, stage.camera);
    }
    return stage;
  }

  private constructor(
    private readonly name: ShotName,
    private readonly file: ShotFile,
    maps: { plate: Texture; plateB?: Texture; depth: Texture; front?: Texture },
  ) {
    const settings = shots[name];
    const turn = new Matrix3().fromArray(file.camera);
    this.spot.fromArray(file.camera, 9);
    this.right.fromArray(file.camera, 0);
    this.up.fromArray(file.camera, 3);
    this.camera.matrixAutoUpdate = false;
    this.camera.matrixWorldAutoUpdate = false;

    const mist = settings.mist;
    this.plate = new ShaderMaterial({
      vertexShader: plateVertex,
      fragmentShader: plateFragment,
      defines: settings.lampGain ? { LAMPS: 1 } : {},
      depthTest: false,
      depthWrite: false,
      uniforms: {
        plate: { value: maps.plate },
        plateB: { value: maps.plateB ?? maps.plate },
        plateMix: { value: 0 },
        depthMap: { value: maps.depth },
        frontMap: { value: maps.front ?? null },
        depthRange: { value: new Vector2(...file.depth) },
        crop: { value: new Vector4(1, 1, 0, 0) },
        focal: { value: new Vector2(file.fx, file.fy) },
        cameraTurn: { value: turn },
        cameraSpot: { value: this.spot },
        sway: { value: new Vector2() },
        swayDepth: { value: settings.swayDepth },
        time: { value: 0 },
        reach: { value: new Vector2(near, far) },
        mist: {
          value: new Vector4(mist?.amount ?? 0, mist?.top ?? 0, mist?.softness ?? 1, mist?.scale ?? 1),
        },
        mistColor: { value: new Color().setStyle(mist?.color ?? "#fff", SRGBColorSpace).convertLinearToSRGB() },
        lampSpot: { value: [0, 1, 2, 3].map(() => new Vector3()) },
        lampAim: { value: [0, 1, 2, 3].map(() => new Vector3(0, 0, 1)) },
        lampPower: { value: [0, 0, 0, 0] },
        lampGain: { value: settings.lampGain ?? 1 },
      },
    });
    this.addSheet(this.plate, -10);
    this.garbage.push(...Object.values(maps).filter((map) => map !== undefined));

    if (maps.front) {
      const front = this.plate.clone();
      front.uniforms = this.plate.uniforms; // the same values, always in step
      front.defines = { ...this.plate.defines, FRONT: 1 };
      front.transparent = true;
      front.depthTest = true; // a tree far away must not cover a truck close by
      this.addSheet(front, 100);
    }

    if (maps.front && file.sunLight) {
      const { color, strength } = file.sunLight;
      this.sun = new DirectionalLight(new Color(...color), strength);
      this.sun.castShadow = true;
      this.sun.shadow.mapSize.set(2048, 2048);
      this.sun.shadow.bias = -0.0004;
      this.sun.shadow.normalBias = 0.03;
      this.sun.shadow.radius = 3;
      this.scene.add(this.sun, this.sun.target);
    }
  }

  private addSheet(material: ShaderMaterial, order: number) {
    const sheet = new Mesh(new PlaneGeometry(2, 2), material);
    sheet.frustumCulled = false;
    sheet.renderOrder = order;
    this.scene.add(sheet);
    this.garbage.push(sheet.geometry, material);
  }

  private async addTraffic() {
    const { file } = this;
    const road = new RoadPath(file.path, file.half, file.lit);
    this.road = road;
    if (this.sun) this.scene.add(createShadowCatcher(road, 0.62));

    for (const drive of shots[this.name].drives) {
      const paint = {
        look: { value: new Vector3(file.exposure, file.saturation, file.contrast) },
        air: { value: new Vector4(...file.haze.color, 0) },
        sunShare: { value: 1 },
        roadHeight: { value: 0 },
      };
      const vehicle = await Vehicle.load(drive.model, paint, drive.isReflected ?? false);
      vehicle.enter(drive.start ?? drive.from, drive.to, drive.pace);
      this.traffic.push({
        vehicle,
        drive,
        waiting: drive.wait ?? 0,
        direction: drive.to > drive.from ? 1 : -1,
      });
      this.scene.add(vehicle.root);
    }
  }

  private road?: RoadPath;

  resize(width: number, height: number) {
    this.stageShape = width / height;
  }

  /** Chooses the part of the picture that fills the stage. `closer` is the extra zoom. */
  private frame(closer: number) {
    const { focus, dive } = shots[this.name];
    const picture = this.file.size[0] / this.file.size[1];
    const [restX, restY] = this.stageShape > 1.15 ? focus.wide : focus.tall;
    // The same rule as CSS "object-fit: cover" with "object-position".
    const scaleX = Math.min(1, this.stageShape / picture) / zoom / (1 + closer);
    const scaleY = Math.min(1, picture / this.stageShape) / zoom / (1 + closer);
    const [x, y] = [restX, restY].map((rest, i) =>
      MathUtils.lerp(rest, dive?.[i] ?? rest, Math.min(1, closer * 2.5)),
    );
    this.plate.uniforms.crop.value.set(
      scaleX,
      scaleY,
      (x * 2 - 1) * (1 - scaleX),
      (1 - y * 2) * (1 - scaleY),
    );
  }

  update({ time, seconds, pointer, active, progress, leaving, entering }: Moment) {
    const settings = shots[this.name];
    const { uniforms } = this.plate;
    const swayX = pointer.x * settings.sway + Math.sin(time * 0.11) * settings.sway * 0.25;
    const swayY = pointer.y * settings.sway * 0.35;
    uniforms.time.value = time;
    uniforms.sway.value.set(swayX, swayY);
    if (settings.before) uniforms.plateMix.value = 1 - progress;

    this.frame(leaving * leaving * (settings.dive ? 0.55 : 0.12) + entering * entering * 0.1);
    this.moveCamera(swayX, swayY, uniforms.crop.value);
    if (!this.road) return Boolean(settings.mist);

    if (active) this.started = true;
    this.traffic.forEach((traffic, i) => this.moveVehicle(traffic, i, time, seconds, progress, active));
    this.aimSun();
    return true;
  }

  /** The live camera stands exactly where the picture was taken, plus the sway. */
  private moveCamera(swayX: number, swayY: number, crop: Vector4) {
    const { fx, fy } = this.file;
    const { swayDepth } = shots[this.name];
    const x = (swayX * fx) / swayDepth;
    const y = (swayY * fy) / swayDepth;

    this.camera.projectionMatrix.set(
      fx / crop.x, 0, (crop.z - x) / crop.x, 0,
      0, fy / crop.y, (crop.w - y) / crop.y, 0,
      0, 0, -(far + near) / (far - near), (-2 * far * near) / (far - near),
      0, 0, -1, 0,
    );
    this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert();

    const [a, b, c, d, e, f, g, h, i] = this.file.camera;
    const spot = this.camera.position
      .copy(this.spot)
      .addScaledVector(this.right, swayX)
      .addScaledVector(this.up, swayY);
    this.camera.matrix.copy(
      new Matrix4().set(a, d, g, spot.x, b, e, h, spot.y, c, f, i, spot.z, 0, 0, 0, 1),
    );
    this.camera.matrixWorld.copy(this.camera.matrix);
    this.camera.matrixWorldInverse.copy(this.camera.matrixWorld).invert();
  }

  private moveVehicle(
    traffic: Traffic,
    index: number,
    time: number,
    seconds: number,
    progress: number,
    active: boolean,
  ) {
    const { vehicle, drive, direction } = traffic;
    const settings = shots[this.name];

    if (traffic.waiting > 0) {
      if (this.started) traffic.waiting -= seconds;
    } else if (this.started) {
      vehicle.driveTo(drive.to, seconds, drive.pace);
      const arrived = Math.abs(drive.to - vehicle.at) < 0.5;
      if (arrived && drive.mode === "loop") {
        vehicle.enter(drive.from, drive.to, drive.pace);
        traffic.waiting = drive.pause ?? 4;
      }
      if (arrived && drive.hazardLights) vehicle.hazardLights = true;
    }
    // Scrolling back above the chapter sends an "arrive" vehicle back to its start.
    if (!active && drive.mode === "arrive" && !this.visible) {
      vehicle.enter(drive.from, drive.to, drive.pace);
      traffic.waiting = drive.wait ?? 0;
      this.started = false;
    }

    vehicle.lamps = (settings.lamps ?? 0) * (settings.before ? 1 - progress : 1);
    vehicle.root.visible = traffic.waiting <= 0 || drive.mode !== "loop";
    vehicle.place(this.road!, direction, time, this.camera.position);

    const { sunShare, air } = vehicle.paint;
    sunShare.value = this.road!.sunAt(vehicle.at);
    const distance = vehicle.root.position.distanceTo(this.camera.position);
    air.value.w = 1 - Math.exp(-this.file.haze.density * distance);

    const { lampSpot, lampAim, lampPower } = this.plate.uniforms;
    if (index < 4) {
      vehicle.headlights(lampSpot.value[index], lampAim.value[index]);
      lampPower.value[index] = vehicle.root.visible ? vehicle.lamps : 0;
    }
  }

  /** Set by the film: is any part of this picture on the screen? */
  visible = false;

  /** The shadow map covers just the vehicles, so that it stays sharp. */
  private aimSun() {
    if (!this.sun) return;
    const shown = this.traffic.filter(({ vehicle }) => vehicle.root.visible);
    this.sun.castShadow = shown.length > 0;
    if (shown.length === 0) return;

    const middle = new Vector3();
    shown.forEach(({ vehicle }) => middle.add(vehicle.root.position));
    middle.divideScalar(shown.length);
    const reach = Math.max(
      ...shown.map(({ vehicle }) => vehicle.root.position.distanceTo(middle) + vehicle.length),
    );
    this.sun.target.position.copy(middle);
    this.sun.position.fromArray(this.file.sun).multiplyScalar(reach + 60).add(middle);
    const { camera } = this.sun.shadow;
    camera.left = camera.bottom = -reach;
    camera.right = camera.top = reach;
    camera.near = 1;
    camera.far = 2 * reach + 120;
    camera.updateProjectionMatrix();
  }

  dispose() {
    this.garbage.forEach((item) => item.dispose());
    this.sun?.dispose();
    this.scene.traverse((node) => {
      if (node instanceof Mesh) (node.material as ShaderMaterial).dispose();
    });
  }
}
