import {
  Mesh,
  NoToneMapping,
  OrthographicCamera,
  PCFShadowMap,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
  WebGLRenderTarget,
} from "three";
import type { MapStage } from "./map";
import { PictureStage } from "./picture";
import { mistFragment, plateVertex } from "./shaders";
import type { ShotName } from "./shots";
import type { Stage } from "./stage";

export type FilmView = ShotName | "map";

type FilmOptions = {
  canvas: HTMLCanvasElement;
  views: FilmView[];
  /** Called once, when the first live frame is on the canvas. */
  onReady: () => void;
  /** Called when the graphics card gives up. The still pictures stay on the page. */
  onFail: () => void;
};

const ease = (t: number) => t * t * (3 - 2 * t);

/** Draws the film on a canvas. React only tells it where the visitor is. */
export class RoadFilm {
  /** Which view to show. 1.5 is half way between the second and the third. */
  position = 0;
  /** 0..1, used by views that follow a form. */
  progress = 0;

  private readonly renderer: WebGLRenderer;
  private readonly stages = new Map<FilmView, Stage | "loading">();
  private readonly pointer = new Vector2();
  private readonly pointerTarget = new Vector2();
  private readonly size = new Vector2(1, 1);
  private readonly resizeWatcher: ResizeObserver;

  // For the change from one picture to the next.
  private nextFrame?: WebGLRenderTarget;
  private readonly mist: ShaderMaterial;
  private readonly mistScene = new Scene();
  private readonly mistCamera = new OrthographicCamera();

  private request = 0;
  private running = false;
  private disposed = false;
  private ready = false;
  private time = 0;
  private lastTime = 0;
  private shownPosition = -1;
  private shownProgress = 0;

  // Adaptive quality: fewer pixels if the computer cannot keep up.
  private sharpness = 1;
  private slowFrames = 0;
  private countedFrames = 0;

  constructor(private readonly options: FilmOptions) {
    this.renderer = new WebGLRenderer({
      canvas: options.canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    this.renderer.toneMapping = NoToneMapping; // the shaders do this themselves
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;
    this.renderer.autoClear = false;
    options.canvas.addEventListener("webglcontextlost", this.fail);

    this.mist = new ShaderMaterial({
      vertexShader: plateVertex,
      fragmentShader: mistFragment,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: { next: { value: null }, amount: { value: 0 }, time: { value: 0 } },
    });
    const sheet = new Mesh(new PlaneGeometry(2, 2), this.mist);
    sheet.frustumCulled = false;
    this.mistScene.add(sheet);

    this.resizeWatcher = new ResizeObserver(() => this.resize());
    this.resizeWatcher.observe(options.canvas);
    this.resize();
  }

  start() {
    if (this.running || this.disposed) return;
    this.running = true;
    this.lastTime = performance.now();
    this.request = requestAnimationFrame(this.frame);
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.request);
  }

  /** -1..1 from the middle of the picture. */
  point(x: number, y: number) {
    this.pointerTarget.set(x, y);
  }

  /** Turns the map. The numbers are shares of the canvas size. */
  drag(x: number, y: number) {
    const map = this.stages.get("map");
    if (map && map !== "loading") (map as MapStage).drag(x, y);
  }

  dispose() {
    this.stop();
    this.disposed = true;
    this.resizeWatcher.disconnect();
    this.options.canvas.removeEventListener("webglcontextlost", this.fail);
    for (const stage of this.stages.values()) if (stage !== "loading") stage.dispose();
    this.nextFrame?.dispose();
    this.mist.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss(); // browsers allow only a few live 3D canvases
  }

  private readonly fail = () => {
    this.stop();
    this.options.onFail();
  };

  private resize() {
    const { clientWidth, clientHeight } = this.options.canvas;
    if (clientWidth === 0 || clientHeight === 0) return;
    const density = Math.min(window.devicePixelRatio, 1.5) * this.sharpness;
    this.renderer.setPixelRatio(density);
    this.renderer.setSize(clientWidth, clientHeight, false);
    this.renderer.getDrawingBufferSize(this.size);
    this.nextFrame?.setSize(this.size.x, this.size.y);
    for (const stage of this.stages.values()) {
      if (stage !== "loading") stage.resize(clientWidth, clientHeight);
    }
  }

  /** Gives a finished view, or starts loading it. */
  private getStage(view: FilmView) {
    const stage = this.stages.get(view);
    if (stage) return stage === "loading" ? undefined : stage;

    this.stages.set(view, "loading");
    const { clientWidth, clientHeight } = this.options.canvas;
    // A picture that is cut off at the sides is drawn larger than the canvas.
    const width = Math.max(clientWidth, clientHeight * (16 / 9));
    const loading =
      view === "map"
        ? import("./map").then(({ MapStage }) => MapStage.load(this.renderer))
        : PictureStage.load(view, this.renderer, width);

    loading.then(
      (loaded) => {
        if (this.disposed) return loaded.dispose();
        loaded.resize(clientWidth, clientHeight);
        this.stages.set(view, loaded);
      },
      (error) => {
        console.warn(`The view "${view}" could not be loaded.`, error);
        if (!this.ready) this.fail();
      },
    );
    return undefined;
  }

  private readonly frame = (now: number) => {
    if (!this.running) return;
    this.request = requestAnimationFrame(this.frame);
    const milliseconds = now - this.lastTime;
    if (milliseconds < 12) return; // 60 frames a second are enough on faster screens
    this.lastTime = now;
    const seconds = Math.min(milliseconds / 1000, 0.05);
    this.time += seconds;
    this.watchSpeed(milliseconds);

    const { views } = this.options;
    const target = Math.min(views.length - 1, Math.max(0, this.position));
    if (this.shownPosition < 0) this.shownPosition = target;
    this.shownPosition += (target - this.shownPosition) * (1 - Math.exp(-seconds * 5));
    if (Math.abs(target - this.shownPosition) < 0.002) this.shownPosition = target;
    this.shownProgress += (this.progress - this.shownProgress) * (1 - Math.exp(-seconds * 1.6));
    this.pointer.lerp(this.pointerTarget, 1 - Math.exp(-seconds * 3));

    const first = Math.floor(this.shownPosition);
    const between = ease(this.shownPosition - first);
    const stage = this.getStage(views[first]);
    // Load the next view as soon as the first one is there.
    const following =
      stage && first + 1 < views.length ? this.getStage(views[first + 1]) : undefined;
    const closest = Math.round(this.shownPosition);

    for (const [view, other] of this.stages) {
      if (other === "loading") continue;
      const index = views.indexOf(view);
      other.visible = index === first || (index === first + 1 && between > 0);
      if (!other.visible) continue;
      other.update({
        time: this.time,
        seconds,
        pointer: this.pointer,
        active: index === closest,
        progress: this.shownProgress,
        leaving: index === first ? this.shownPosition - first : 0,
        entering: index === first ? 0 : 1 - (this.shownPosition - first),
      });
    }

    if (stage && (between === 0 || !following)) this.draw(stage);
    else if (following && between === 1) this.draw(following);
    else if (stage && following) this.drawChange(stage, following, between);
    else return;

    if (!this.ready) {
      this.ready = true;
      this.options.onReady();
    }
  };

  private draw(stage: Stage) {
    this.renderer.setRenderTarget(null);
    this.renderer.clear();
    this.renderer.render(stage.scene, stage.camera);
  }

  /** Mist rolls over the first view. When it clears, the next one is there. */
  private drawChange(from: Stage, to: Stage, amount: number) {
    this.nextFrame ??= new WebGLRenderTarget(this.size.x, this.size.y, { samples: 4 });
    this.renderer.setRenderTarget(this.nextFrame);
    this.renderer.clear();
    this.renderer.render(to.scene, to.camera);

    this.draw(from);
    this.mist.uniforms.next.value = this.nextFrame.texture;
    this.mist.uniforms.amount.value = amount;
    this.mist.uniforms.time.value = this.time;
    this.renderer.render(this.mistScene, this.mistCamera);
  }

  private watchSpeed(milliseconds: number) {
    if (!this.ready || milliseconds > 250) return;
    this.countedFrames++;
    if (milliseconds > 26) this.slowFrames++;
    if (this.countedFrames < 50) return;
    if (this.slowFrames > 25 && this.sharpness > 0.55) {
      this.sharpness *= 0.8;
      this.resize();
    }
    this.countedFrames = this.slowFrames = 0;
  }
}
