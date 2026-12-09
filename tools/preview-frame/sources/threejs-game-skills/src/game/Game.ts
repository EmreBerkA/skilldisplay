// @ts-nocheck: the site's `astro check` covers the whole repo, where three is not installed. Type-check in the game project (see README).
import * as THREE from 'three';
import { Input } from '../core/Input';
import { IceBoatModel } from '../entities/IceBoatModel';
import { Audio } from '../systems/Audio';
import { CameraRig, type CamMode } from '../systems/CameraRig';
import { Hud } from '../systems/Hud';
import { PostFX } from '../systems/PostFX';
import { createSeededRandom } from '../utils/random';
import { GateFx } from '../vfx/GateFx';
import { GlintSystem, Kind, PowderSystem } from '../vfx/Particles';
import { TrailRibbon } from '../vfx/Trails';
import { createIce, type IceSurface } from '../world/Ice';
import { createProps, type WorldProps } from '../world/Props';
import { createShore } from '../world/Shore';
import { createSkyDome, installSkyFog, SKY_GLSL, SUN_VECTOR } from '../world/Sky';
import { Autopilot, buildRacingLine } from './Autopilot';
import { BoatSim, gustAt, optimalSheet, WIND_X, WIND_Z, type GameEvent, type Intents } from './BoatSim';
import { GATES, KNOTS, SIM_DT, START, TUNING, WIND } from './config';
import { filmCamera, FILM_FPS, FILM_T0 } from './Film';

const FRAME_DT = 1 / FILM_FPS;
const STEPS_PER_FRAME = Math.round(FRAME_DT / SIM_DT);

export type GameOptions = { film?: boolean; bot?: boolean; maxDpr?: number; samples?: number };

export class Game {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly world = new THREE.Group();
  private readonly rig = new CameraRig();
  private readonly post: PostFX;
  private readonly ice: IceSurface;
  private readonly props: WorldProps;
  private readonly sky: THREE.Mesh;
  private readonly sunLight = new THREE.DirectionalLight(new THREE.Color(1.0, 0.6, 0.34), 3.4);
  private readonly boat = new IceBoatModel();
  private readonly ghostModel = new IceBoatModel({ ghost: true });
  private readonly powder = new PowderSystem(3200);
  private readonly glints = new GlintSystem(1400);
  private readonly trails = [new TrailRibbon(1500, 0.1, 1), new TrailRibbon(1500, 0.1, 1), new TrailRibbon(1500, 0.07, 0.7)];
  private readonly trailGroup = new THREE.Group();
  private readonly gateFx: GateFx;
  private readonly hud = new Hud();
  private readonly input: Input;
  private readonly audio = new Audio();
  private readonly line = buildRacingLine(2, 0);
  private readonly ghostLine = buildRacingLine(2, -5.5);
  private readonly player = new BoatSim(0);
  private readonly ghost = new BoatSim(1);
  private readonly pilot = new Autopilot(this.line, { sheetBias: 0, lookahead: 9, gain: 2.6, easeFrom: 0.16, easeGain: 3.5 });
  private readonly ghostPilot = new Autopilot(this.ghostLine, { sheetBias: -0.12, lookahead: 11, gain: 2.4, easeFrom: 0.07, easeGain: 5 });
  private readonly events: GameEvent[] = [];
  private readonly runners = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  private readonly emitAcc = [0, 0, 0, 0, 0, 0];
  private vfxRng = createSeededRandom(31);
  private simTime = 0;
  private accumulator = 0;
  private lastNow = 0;
  private frame = 0;
  private filmFrame = -100000;
  private paused = false;
  private bot: boolean;
  private camMode: CamMode = 'chase';
  private intents: Intents = { steer: 0, sheet: 0.9 };
  private lastSheetError = 0;
  private raf = 0;
  private width = 1;
  private height = 1;
  private dpr = 1;
  private pausedForScreenshot = false;
  private reducedMotion = false;

  constructor(private readonly canvas: HTMLCanvasElement, private readonly opts: GameOptions = {}) {
    this.bot = !!opts.bot || !!opts.film;
    installSkyFog();
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!opts.film });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = TUNING.exposure;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    this.scene.add(this.world);
    this.scene.fog = new THREE.FogExp2(0xffffff, 0.00048);
    this.sky = createSkyDome();
    this.world.add(this.sky);
    this.ice = createIce();
    this.world.add(this.ice.mesh);
    this.world.add(createShore());
    this.props = createProps();
    this.world.add(this.props.root);
    this.gateFx = new GateFx(this.props.gates);
    this.world.add(this.gateFx.group);
    this.world.add(this.boat.root, this.ghostModel.root);
    for (const t of this.trails) this.trailGroup.add(t.mesh);
    this.world.add(this.trailGroup);
    this.world.add(this.powder.mesh, this.glints.mesh);
    this.powder.windX = WIND_X;
    this.powder.windZ = WIND_Z;

    // light: low key sun with long soft shadows, sky/ice hemisphere fill
    const hemi = new THREE.HemisphereLight(new THREE.Color(0.42, 0.5, 0.62), new THREE.Color(0.05, 0.06, 0.07), 1.25);
    this.world.add(hemi);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    const sc = this.sunLight.shadow.camera;
    sc.left = -16; sc.right = 16; sc.top = 16; sc.bottom = -16; sc.near = 1; sc.far = 400;
    this.sunLight.shadow.bias = -0.0004;
    this.sunLight.shadow.normalBias = 0.02;
    this.world.add(this.sunLight, this.sunLight.target);

    // image-based light from the same sky (clearcoat hull, steel runners, metal roofs)
    const envScene = new THREE.Scene();
    const envDome = new THREE.Mesh(
      new THREE.SphereGeometry(50, 32, 16),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader: `varying vec3 vDir; ${SKY_GLSL} void main(){ vec3 d = vDir; if (d.y < 0.0) d.y *= -0.6; gl_FragColor = vec4(skyColor(d, 1.0) * (vDir.y < 0.0 ? 0.35 : 1.0), 1.0); }`,
      }),
    );
    envScene.add(envDome);
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(envScene, 0.02).texture;
    this.scene.environmentIntensity = 0.85;
    pmrem.dispose();

    this.post = new PostFX(this.renderer, this.scene, this.rig.camera, opts.samples ?? 4);
    this.input = new Input(canvas);
    this.input.onPause = () => this.togglePause();
    this.input.onCamera = () => {
      const order: CamMode[] = ['chase', 'track', 'high'];
      this.camMode = order[(order.indexOf(this.camMode) + 1) % order.length];
    };
    this.input.onRestart = () => this.reset();
    this.bindOverlay();

    this.reset();
    this.resize();
    window.addEventListener('resize', this.resize);
    this.installHooks();
  }

  // ---------------------------------------------------------------- lifecycle

  start(): void {
    this.lastNow = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - this.lastNow) / 1000);
      this.lastNow = now;
      if (!this.paused && !this.pausedForScreenshot) {
        this.accumulator += dt;
        while (this.accumulator >= SIM_DT) {
          this.stepSim();
          this.accumulator -= SIM_DT;
        }
        this.updateVisuals(dt, this.camWeights());
      }
      this.render();
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  dispose(): void {
    cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this.resize);
    this.input.dispose();
    this.audio.dispose();
    this.renderer.dispose();
  }

  reset(): void {
    this.player.reset(START.x, START.z, START.heading, 6);
    this.ghost.reset(START.x - 6, START.z - 24, START.heading, 6);
    this.pilot.reset();
    this.ghostPilot.reset();
    this.powder.clear();
    this.glints.clear();
    this.powder.rng = createSeededRandom(4);
    this.glints.rng = createSeededRandom(8);
    this.vfxRng = createSeededRandom(31);
    this.emitAcc.fill(0);
    for (const t of this.trails) t.reset();
    this.gateFx.reset();
    this.hud.reset();
    this.rig.reset();
    this.simTime = 0;
    this.accumulator = 0;
    this.events.length = 0;
    this.paused = false;
    this.setOverlay(null);
  }

  private readonly resize = () => {
    if (this.opts.film) {
      this.width = 1920;
      this.height = 1080;
      this.dpr = 1;
    } else {
      this.width = Math.max(1, this.canvas.clientWidth);
      this.height = Math.max(1, this.canvas.clientHeight);
      this.dpr = Math.min(window.devicePixelRatio || 1, this.opts.maxDpr ?? 1.5);
    }
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(this.width, this.height, false);
    this.rig.camera.aspect = this.width / this.height;
    this.rig.camera.updateProjectionMatrix();
    this.post.setSize(this.width, this.height, this.dpr);
    this.ice.setSize(Math.floor(this.width * this.dpr), Math.floor(this.height * this.dpr));
  };

  // ---------------------------------------------------------------- simulation

  private stepSim(): void {
    if (this.bot) this.intents = this.pilot.update(this.player);
    else {
      this.intents = this.input.update(SIM_DT);
      this.pilot.track(this.player);
    }
    const ghostIntents = this.ghostPilot.update(this.ghost);
    this.player.step(this.intents, this.simTime, this.events);
    this.ghost.step(ghostIntents, this.simTime, this.events);
    this.lastSheetError = this.intents.sheet - optimalSheet(this.player.apparentAngle);
    this.simTime += SIM_DT;
    this.handleEvents();
    this.emitStep(SIM_DT);
  }

  private delta(): number {
    // seconds behind the record ghost at the current pace (negative = ahead)
    return (this.ghostPilot.progress - this.pilot.progress) / Math.max(6, this.player.speed);
  }

  private handleEvents(): void {
    for (const e of this.events) {
      if (e.boat !== 0) continue;
      if (e.type === 'gate') {
        const gi = e.gate % GATES.length;
        const g = GATES[gi];
        const lateral = (this.player.x - g.x) * -Math.cos(g.heading) + (this.player.z - g.z) * Math.sin(g.heading);
        this.gateFx.trigger(gi, this.simTime, -lateral);
        this.hud.showGate(gi + 1, e.split, this.delta(), this.simTime);
        this.rig.addTrauma(0.22);
        this.audio.chime();
        for (let k = 0; k < 36; k += 1) {
          const r = this.vfxRng;
          this.glints.emit(this.player.x, 0.2, this.player.z, (r() - 0.5) * 9 + this.player.fwdX * this.player.speed * 0.3, 2 + r() * 5, (r() - 0.5) * 9 + this.player.fwdZ * this.player.speed * 0.3, 0.5 + r() * 0.5, 0.03, 2.4);
        }
      } else if (e.type === 'gust') {
        this.hud.showGust(this.simTime);
        this.rig.punchFov(5);
        this.rig.addTrauma(0.18);
      } else if (e.type === 'touchdown') {
        this.burst(1, 26, 22);
        this.rig.addTrauma(0.3);
      } else if (e.type === 'lift') {
        this.rig.addTrauma(0.12);
      } else if (e.type === 'spin') {
        this.rig.addTrauma(0.6);
        this.burst(0, 60, 30);
        this.burst(1, 60, 30);
      } else if (e.type === 'finish' && !this.opts.film) {
        this.setOverlay('finish');
      }
    }
    this.events.length = 0;
  }

  /** windward runner index: 1 (starboard) when the sail is to port. */
  private windwardIndex(): number { return this.player.heelSide > 0 ? 1 : 0; }

  private burst(which: 0 | 1, puffs: number, glints: number): void {
    const idx = which === 1 ? this.windwardIndex() : 1 - this.windwardIndex();
    this.boat.runnerWorld(this.runners);
    const p = this.runners[idx];
    const r = this.vfxRng;
    for (let k = 0; k < puffs; k += 1) {
      this.powder.emit(Kind.Spray, p.x, 0.1, p.z, (r() - 0.5) * 6 + this.player.fwdX * this.player.speed * 0.25, 0.8 + r() * 2.2, (r() - 0.5) * 6 + this.player.fwdZ * this.player.speed * 0.25, 0.9 + r() * 0.9, 0.12, 0.6 + r() * 0.8, 0.3);
    }
    for (let k = 0; k < glints; k += 1) {
      this.glints.emit(p.x, 0.08, p.z, (r() - 0.5) * 8, 1.5 + r() * 3.5, (r() - 0.5) * 8, 0.4 + r() * 0.5, 0.025, 2.2);
    }
  }

  private emitStep(dt: number): void {
    const b = this.player;
    this.boat.update(b.x, b.z, b.heading, b.heel, b.heelSide, b.boom, this.intents.steer, this.simTime, b.gust);
    this.boat.runnerWorld(this.runners);
    const windward = this.windwardIndex();
    const leeward = 1 - windward;
    const r = this.vfxRng;
    const carve = Math.min(1.5, Math.abs(b.yawRate) * b.speed * 0.06);
    const outX = b.rightX * -b.heelSide; // leeward direction
    const outZ = b.rightZ * -b.heelSide;
    for (let i = 0; i < 3; i += 1) {
      const p = this.runners[i];
      const onIce = !(i === windward && this.boat.liftedAmount > 0.03);
      this.trails[i].push(p.x, p.z, onIce, this.simTime);
      if (!onIce || b.speed < 2) continue;
      const roleMul = i === leeward ? 1.8 : i === windward ? 1.0 : 0.45;
      const rate = b.speed * 3.4 * roleMul * (0.7 + carve * 1.6 + (b.gust - 1) * 1.2);
      this.emitAcc[i] += rate * dt;
      while (this.emitAcc[i] >= 1) {
        this.emitAcc[i] -= 1;
        const side = (i === 2 ? (r() - 0.5) * 2 : i === leeward ? 1 : -0.4) * (1.2 + r() * 3.2);
        this.powder.emit(
          Kind.Spray,
          p.x + (r() - 0.5) * 0.3, 0.08, p.z + (r() - 0.5) * 0.3,
          b.fwdX * b.speed * (0.18 + r() * 0.12) + outX * side + (r() - 0.5) * 1.2,
          0.4 + r() * 2.4 + carve * 1.0,
          b.fwdZ * b.speed * (0.18 + r() * 0.12) + outZ * side + (r() - 0.5) * 1.2,
          0.7 + r() * 1.0, 0.06, 0.28 + r() * 0.55 + carve * 0.2, 0.3 + r() * 0.14,
        );
      }
      this.emitAcc[i + 3] += rate * 0.14 * dt;
      while (this.emitAcc[i + 3] >= 1) {
        this.emitAcc[i + 3] -= 1;
        const side = (i === leeward ? 1 : -0.5) * (2 + r() * 4);
        this.glints.emit(
          p.x, 0.06, p.z,
          b.fwdX * b.speed * (0.25 + r() * 0.2) + outX * side,
          1.4 + r() * 3.2,
          b.fwdZ * b.speed * (0.25 + r() * 0.2) + outZ * side,
          0.3 + r() * 0.5, 0.018 + r() * 0.018, 1.2 + r() * 1.8,
        );
      }
    }
  }

  // ---------------------------------------------------------------- visuals

  private camWeights(): Record<CamMode, number> {
    return { chase: this.camMode === 'chase' ? 1 : 0, track: this.camMode === 'track' ? 1 : 0, high: this.camMode === 'high' ? 1 : 0 };
  }

  private snowAcc = 0;
  private smokeAcc = 0;

  private updateVisuals(dt: number, weights: Record<CamMode, number>): void {
    const b = this.player;
    const g = this.ghost;
    const animT = this.reducedMotion ? 0 : this.simTime;
    this.props.timeUniform.uTime.value = animT;
    this.boat.update(b.x, b.z, b.heading, b.heel, b.heelSide, b.boom, this.intents.steer, animT, b.gust);
    this.ghostModel.update(g.x, g.z, g.heading, g.heel, g.heelSide, g.boom, 0, animT, g.gust);
    const ghostGap = Math.hypot(g.x - b.x, g.z - b.z);
    this.ghostModel.setGhostOpacity(0.08 + 0.16 * Math.min(1, ghostGap / 12));

    // snow snakes: candidates around the boat, kept where the gust field is strong
    const r = this.vfxRng;
    this.snowAcc += dt * 130;
    while (this.snowAcc >= 1) {
      this.snowAcc -= 1;
      const ang = r() * Math.PI * 2;
      const rad = 6 + Math.sqrt(r()) * 150;
      const x = b.x + Math.cos(ang) * rad + b.fwdX * 60;
      const z = b.z + Math.sin(ang) * rad + b.fwdZ * 60;
      const gust = gustAt(x, z, this.simTime);
      if (r() > 0.1 + (gust - 1) * 2.2) continue;
      const w = 0.4 + r() * 0.8;
      const v = WIND.speed * gust * (0.9 + r() * 0.5);
      this.powder.emit(Kind.Snow, x, 0.03, z, WIND_X * v, 0, WIND_Z * v, 2.4 + r() * 2.2, w, w, 0.2 + r() * 0.22 + (gust - 1) * 0.6);
    }
    // stovepipe smoke from the shacks
    this.smokeAcc += dt * 2.2;
    while (this.smokeAcc >= 1) {
      this.smokeAcc -= 1;
      for (const c of this.props.chimneys) {
        if (Math.abs(c.x - b.x) + Math.abs(c.z - b.z) > 900) continue;
        this.powder.emit(Kind.Smoke, c.x, c.y, c.z, (r() - 0.5) * 0.3, 0.9 + r() * 0.4, (r() - 0.5) * 0.3, 6 + r() * 3, 0.35, 3.2 + r() * 1.5, 0.3);
      }
    }
    this.powder.update(dt);
    this.glints.update(dt);
    for (const t of this.trails) t.setTime(this.simTime);
    const next = GATES[b.nextGate];
    this.gateFx.update(this.simTime, b.nextGate, Math.hypot(next.x - b.x, next.z - b.z));

    const speedFov = Math.min(6, Math.max(0, (b.speed - 18) * 0.25));
    this.rig.update(dt, b, weights, speedFov);
    const cam = this.rig.camera;
    this.sky.position.copy(cam.position);
    this.sunLight.position.set(b.x + SUN_VECTOR.x * 200, SUN_VECTOR.y * 200, b.z + SUN_VECTOR.z * 200);
    this.sunLight.target.position.set(b.x + b.fwdX * 4, 0, b.z + b.fwdZ * 4);

    this.hud.update(b, g, this.delta(), this.lastSheetError, this.simTime);
    this.audio.update(b.speed, b.lifted);
  }

  private render(): void {
    // planar reflection: the world mirrored in y, ice and trails hidden, no shadow pass
    this.ice.mesh.visible = false;
    this.trailGroup.visible = false;
    this.world.scale.y = -1;
    this.world.updateMatrixWorld(true);
    this.renderer.shadowMap.enabled = false;
    this.renderer.setRenderTarget(this.ice.reflection);
    this.renderer.render(this.scene, this.rig.camera);
    this.renderer.setRenderTarget(null);
    this.world.scale.y = 1;
    this.world.updateMatrixWorld(true);
    this.ice.mesh.visible = true;
    this.trailGroup.visible = true;
    this.renderer.shadowMap.enabled = true;
    this.post.render(this.frame);
    this.frame += 1;
  }

  // ---------------------------------------------------------------- film capture

  /** Advance one film frame: STEPS_PER_FRAME sim steps, visuals at exactly 1/30 s. */
  private filmStep(f: number): void {
    for (let s = 0; s < STEPS_PER_FRAME; s += 1) this.stepSim();
    this.updateVisuals(FRAME_DT, filmCamera(f / FILM_FPS));
  }

  renderFilmFrame(f: number): void {
    if (f !== this.filmFrame + 1) {
      // seek: replay the race from the gun, frame by frame, without drawing
      this.reset();
      const start = -Math.round(FILM_T0 * FILM_FPS);
      for (let k = start; k < f; k += 1) this.filmStep(k);
    }
    this.filmStep(f);
    this.filmFrame = f;
    this.frame = f;
    this.render();
  }

  // ---------------------------------------------------------------- UI states

  private togglePause(): void {
    if (this.opts.film) return;
    this.paused = !this.paused;
    this.setOverlay(this.paused ? 'pause' : null);
  }

  private setOverlay(state: 'pause' | 'finish' | null): void {
    const el = document.querySelector<HTMLElement>('#overlay');
    if (!el) return;
    el.hidden = state === null;
    const kicker = document.querySelector('#overlay-kicker');
    const title = document.querySelector('#overlay-title');
    const primary = document.querySelector('#overlay-primary');
    if (state === 'pause' && kicker && title && primary) {
      kicker.textContent = 'Paused';
      title.textContent = 'Skerrow';
      primary.textContent = 'Resume';
    } else if (state === 'finish' && kicker && title && primary) {
      kicker.textContent = `Finished · ${(this.player.speed * KNOTS).toFixed(0)} kn at the line`;
      title.textContent = `${Math.floor(this.player.raceTime / 60)}:${(this.player.raceTime % 60).toFixed(2).padStart(5, '0')}`;
      primary.textContent = 'Race again';
    }
  }

  private bindOverlay(): void {
    document.querySelector('#overlay-primary')?.addEventListener('click', () => {
      if (this.player.finished) this.reset();
      else this.togglePause();
    });
    document.querySelector('#overlay-secondary')?.addEventListener('click', () => this.reset());
  }

  // ---------------------------------------------------------------- test hooks

  private installHooks(): void {
    window.__THREE_GAME_TEST_HOOKS__ = {
      seed: (value: number) => { this.vfxRng = createSeededRandom(value); },
      setState: (name: string) => {
        if (name !== 'active-play' && name !== 'complete') throw new Error(`Unknown test state: ${name}`);
        this.reset();
        if (name === 'active-play') {
          for (let i = 0; i < 30 * FILM_FPS; i += 1) this.filmStep(i);
        }
        this.render();
        return { state: name };
      },
      setPausedForScreenshot: (p: boolean) => { this.pausedForScreenshot = p; },
      setReducedMotion: (on: boolean) => { this.reducedMotion = on; },
      hideDebugUi: () => {},
    };
    window.__SKERROW_FILM__ = {
      renderFrame: (f: number) => this.renderFilmFrame(f),
      hide: (name: string, hidden: boolean) => {
        this.scene.traverse((o) => { if (o.name === name) o.visible = !hidden; });
        if (name === 'bloom') this.post.bloom.enabled = !hidden;
      },
      state: () => ({
        t: this.simTime,
        speedKn: this.player.speed * KNOTS,
        heel: this.player.heel,
        lifted: this.player.lifted,
        gate: this.player.nextGate,
        delta: this.delta(),
        calls: this.renderer.info.render.calls,
        triangles: this.renderer.info.render.triangles,
        runnersY: (this.boat.runnerWorld(this.runners), this.runners.map((v) => +v.y.toFixed(2))),
        windward: this.windwardIndex(),
      }),
    };
    const publish = () => {
      const info = this.renderer.info;
      window.__THREE_GAME_DIAGNOSTICS__ = {
        frame: this.frame,
        elapsed: this.player.raceTime,
        score: this.player.gatesPassed,
        targetScore: GATES.length * this.player.laps,
        complete: this.player.finished,
        player: { position: { x: this.player.x, y: 0, z: this.player.z }, speed: this.player.speed },
        renderer: { calls: info.render.calls, triangles: info.render.triangles, geometries: info.memory.geometries, textures: info.memory.textures },
        canvas: { clientWidth: this.canvas.clientWidth, clientHeight: this.canvas.clientHeight, width: this.canvas.width, height: this.canvas.height, dpr: this.dpr },
      };
      if (!this.opts.film) requestAnimationFrame(publish);
    };
    publish();
  }
}
