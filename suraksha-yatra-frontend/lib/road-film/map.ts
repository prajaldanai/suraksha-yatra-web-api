import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  LinearMipmapLinearFilter,
  MathUtils,
  Mesh,
  NoColorSpace,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Sprite,
  SpriteMaterial,
  Texture,
  Vector2,
  Vector3,
  Vector4,
  type WebGLRenderer,
} from "three";
import { Line2 } from "three/examples/jsm/lines/Line2.js";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import type { Moment, Stage } from "./stage";

type MapFile = {
  size: number; // points along one side of the grid
  reach: number; // metres from the middle to the edge
  power: number; // the grid is finer in the middle
  eye: number; // height of the camera that took the two pictures from above
  near: { lens: [number, number]; area: [number, number, number, number] }; // the sharp one
  wide: [number, number]; // lens of the picture that covers everything
  route: number[]; // x, y, z every 14 m
  hazard: number; // index of the route point with the example hazard
};

const haze = "0.79, 0.84, 0.85";

async function loadPhoto(url: string, renderer: WebGLRenderer) {
  const image = new Image();
  image.src = url;
  await image.decode();
  const texture = new Texture(image);
  texture.colorSpace = NoColorSpace;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  texture.needsUpdate = true;
  return texture;
}

function createLand(map: MapFile, heights: Uint16Array, near: Texture, wide: Texture) {
  const { size, reach, power } = map;
  const positions = new Float32Array(size * size * 3);
  const index = new Uint32Array((size - 1) ** 2 * 6);
  const place = (i: number) => {
    const u = (i / (size - 1)) * 2 - 1;
    return Math.sign(u) * Math.abs(u) ** power * reach;
  };
  let next = 0;
  for (let row = 0; row < size; row++) {
    for (let column = 0; column < size; column++) {
      const here = row * size + column;
      positions.set([place(column), heights[here] / 20, -place(row)], here * 3);
      if (row === 0 || column === 0) continue;
      index.set([here - size - 1, here - size, here, here - size - 1, here, here - 1], next);
      next += 6;
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setIndex(new BufferAttribute(index, 1));

  const material = new ShaderMaterial({
    uniforms: {
      near: { value: near },
      wide: { value: wide },
      nearLens: { value: new Vector2(...map.near.lens) },
      wideLens: { value: new Vector2(...map.wide) },
      area: { value: new Vector4(...map.near.area) },
      eye: { value: map.eye },
      reach: { value: reach },
    },
    vertexShader: `
      varying vec3 ground;
      varying float far;
      void main() {
        ground = vec3(position.x, -position.z, position.y);
        vec4 spot = modelViewMatrix * vec4(position, 1.0);
        far = length(spot.xyz);
        gl_Position = projectionMatrix * spot;
      }`,
    fragmentShader: `
      varying vec3 ground;
      varying float far;
      uniform sampler2D near;
      uniform sampler2D wide;
      uniform vec2 nearLens;
      uniform vec2 wideLens;
      uniform vec4 area;
      uniform float eye;
      uniform float reach;
      void main() {
        // The place of this point in a picture that was taken from straight above.
        vec2 seen = ground.xy / (eye - ground.z);
        vec3 color = texture2D(wide, seen * wideLens * 0.5 + 0.5).rgb;
        vec2 edge = min(ground.xy - area.xz, area.yw - ground.xy);
        float inside = smoothstep(10.0, 220.0, min(edge.x, edge.y));
        color = mix(color, texture2D(near, seen * nearLens * 0.5 + 0.5).rgb, inside);
        float air = 1.0 - exp(-pow(far / 4600.0, 4.0));
        float rim = smoothstep(reach * 0.72, reach * 0.98, max(abs(ground.x), abs(ground.y)));
        gl_FragColor = vec4(mix(color, vec3(${haze}), max(air, rim)), 1.0);
      }`,
  });
  return new Mesh(geometry, material);
}

function createSky() {
  const sky = new Mesh(
    new PlaneGeometry(2, 2),
    new ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      vertexShader: `varying float up; void main() { up = position.y; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: `varying float up; void main() {
        gl_FragColor = vec4(mix(vec3(${haze}), vec3(0.60, 0.72, 0.79), smoothstep(0.3, 1.3, up)), 1.0);
      }`,
    }),
  );
  sky.frustumCulled = false;
  sky.renderOrder = -10;
  return sky;
}

/** The warning triangle at the example hazard, always the same size on the screen. */
function createWarning() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const pen = canvas.getContext("2d")!;
  pen.lineJoin = "round";
  const triangle = () => {
    pen.beginPath();
    pen.moveTo(64, 20);
    pen.lineTo(114, 106);
    pen.lineTo(14, 106);
    pen.closePath();
  };
  triangle();
  pen.lineWidth = 24;
  pen.strokeStyle = "white";
  pen.stroke();
  pen.lineWidth = 14;
  pen.strokeStyle = "#d3173f";
  pen.stroke();
  pen.fillStyle = "white";
  pen.fill();
  pen.fillStyle = "#0c2a33";
  pen.fillRect(59, 50, 10, 28);
  pen.fillRect(59, 84, 10, 10);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = NoColorSpace;
  const sprite = new Sprite(
    new SpriteMaterial({ map: texture, depthTest: false, sizeAttenuation: false }),
  );
  sprite.center.set(0.5, 0.05);
  sprite.renderOrder = 10;
  return sprite;
}

/** The real hills around the hairpins in 3D, with a route on the road. Can be turned by hand. */
export class MapStage implements Stage {
  readonly scene = new Scene();
  readonly camera = new PerspectiveCamera(32, 1, 20, 12000);
  visible = false;

  private readonly land: Mesh;
  private readonly route: Line2;
  private readonly edge: Line2;
  private readonly warning = createWarning();
  private readonly points: number;
  private readonly center = new Vector3(40, 330, 40);
  private turn = -0.35; // radians around the hills
  private tilt = 0.62;
  private drawn = 0; // how much of the route is drawn, 0..1
  private wide = true;

  static async load(renderer: WebGLRenderer) {
    const folder = "/film/map";
    const [map, heights, near, wide] = await Promise.all([
      fetch(`${folder}/map.json`).then((response) => response.json() as Promise<MapFile>),
      fetch(`${folder}/heights.bin`).then((response) => response.arrayBuffer()),
      loadPhoto(`${folder}/near.avif`, renderer),
      loadPhoto(`${folder}/wide.avif`, renderer),
    ]);
    return new MapStage(map, new Uint16Array(heights), near, wide);
  }

  private constructor(map: MapFile, heights: Uint16Array, near: Texture, wide: Texture) {
    this.land = createLand(map, heights, near, wide);

    // The route is drawn twice: a dark line below a light one keeps it clear on every ground.
    const lifted = map.route.map((value, i) => (i % 3 === 1 ? value + 7 : value));
    const geometry = new LineGeometry().setPositions(lifted);
    this.points = map.route.length / 3 - 1;
    this.edge = new Line2(geometry, new LineMaterial({ color: 0x06262b, linewidth: 7 }));
    this.route = new Line2(geometry, new LineMaterial({ color: 0x9ff0e4, linewidth: 3.5 }));
    for (const [i, line] of [this.edge, this.route].entries()) {
      line.renderOrder = 1 + i;
      line.frustumCulled = false;
      line.material.toneMapped = false;
      line.material.depthWrite = false; // the two lines lie on each other
    }

    this.warning.position.fromArray(lifted, map.hazard * 3);
    this.scene.add(createSky(), this.land, this.edge, this.route, this.warning);
  }

  resize(width: number, height: number) {
    this.wide = width / height > 1.15;
    this.camera.aspect = width / height;
    this.camera.fov = this.wide ? 32 : 40;
    // On wide screens the text stands on the left, so the hills move to the right.
    if (this.wide) this.camera.setViewOffset(width, height, -width * 0.17, 0, width, height);
    else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
    for (const line of [this.edge, this.route]) line.material.resolution.set(width, height);
    const size = this.wide ? 0.052 : 0.075;
    this.warning.scale.setScalar(size);
  }

  /** Called while the visitor drags the map. The numbers are shares of the screen. */
  drag(x: number, y: number) {
    this.turn -= x * 3;
    this.tilt = MathUtils.clamp(this.tilt + y * 1.5, 0.35, 1.2);
  }

  update({ seconds, time, active }: Moment) {
    if (active) this.drawn = Math.min(1, this.drawn + seconds / 3.2);
    else if (!this.visible) this.drawn = 0;
    this.route.geometry.instanceCount = Math.max(1, Math.floor(this.points * this.drawn));

    this.turn += seconds * 0.018;
    const distance = this.wide ? 2350 : 2900;
    this.camera.position
      .set(
        Math.sin(this.turn) * Math.cos(this.tilt),
        Math.sin(this.tilt),
        Math.cos(this.turn) * Math.cos(this.tilt),
      )
      .multiplyScalar(distance)
      .add(this.center);
    this.camera.lookAt(this.center);

    const reached = MathUtils.smoothstep(this.drawn, 0.35, 0.5);
    this.warning.material.opacity = reached;
    const beat = 1 + 0.05 * Math.sin(time * 3) * reached;
    this.warning.scale.setScalar((this.wide ? 0.038 : 0.062) * beat);
    return true;
  }

  dispose() {
    this.scene.traverse((node) => {
      if (!(node instanceof Mesh || node instanceof Sprite)) return;
      node.geometry.dispose();
      const { map, uniforms } = node.material as SpriteMaterial & ShaderMaterial;
      map?.dispose();
      uniforms?.near?.value?.dispose?.();
      uniforms?.wide?.value?.dispose?.();
      node.material.dispose();
    });
  }
}
