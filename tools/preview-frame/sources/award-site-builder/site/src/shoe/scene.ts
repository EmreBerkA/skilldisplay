// @ts-nocheck: checked in its own project, see README
// Renders the Undo shoe on a transparent canvas. One frame is the mean of several light samples:
// each sample moves the softbox and one dome light a little, so shadows and contact shade come out soft.
import * as THREE from 'three';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { build, smooth } from './geometry';

export type Look = { ground: string; shade: string; knit: string; hole: string; panel: string; lining: string; foamA: string; foamB: string; insole: string; ink: string; outsole: string; lace: string; fleck: string };
export type Pose = { open: number; yaw: number; pitch: number; roll: number; x: number; y: number; scale: number };

const NOISE = /* glsl */ `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 bump(vec3 N,vec3 vp,vec2 u,vec2 dh){vec3 a=dFdx(vp),b=dFdy(vp);vec2 ux=dFdx(u),uy=dFdy(u);vec3 r1=cross(b,N),r2=cross(N,a);float d=dot(a,r1);vec3 g=sign(d)*(dot(dh,ux)*r1+dot(dh,uy)*r2);return normalize(abs(d)*N-g);}
vec3 bumpH(vec3 N,vec3 vp,float h){vec3 a=dFdx(vp),b=dFdy(vp),r1=cross(b,N),r2=cross(N,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(d)*N-g);}
`;
type Patch = { dim: number; head?: string; color?: string; rough?: string; normal?: string };

export class Shoe {
  renderer: THREE.WebGLRenderer; scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(20, 1, 20, 400);
  root = new THREE.Group(); parts: Record<string, THREE.Group> = {}; pose: Pose = { open: 0, yaw: -0.5, pitch: 0.2, roll: 0, x: 0, y: 0, scale: 1 };
  samples = 2; time = 0; solo = ''; soloK = 0; ease = 1; private away: Record<string, number> = {};
  private uDiff = { value: 1 }; private uFull = { value: 1 }; private uWall = { value: 1 }; private uShade = { value: new THREE.Color() };
  private col: Record<string, { value: THREE.Color }> = {}; private uPrint = { value: null as THREE.Texture | null };
  private key = new THREE.DirectionalLight(0xffffff, 1); private dome = new THREE.DirectionalLight(0xffffff, 1); private hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 0);
  private rt: THREE.WebGLRenderTarget; private acc: THREE.WebGLRenderTarget; private quad: THREE.Mesh; private qs = new THREE.Scene(); private qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private add: THREE.ShaderMaterial; private out: THREE.ShaderMaterial; private lace!: { geo: THREE.BufferGeometry; P: THREE.Vector3[]; U: THREE.Vector3[]; Q: THREE.Vector3[]; V: THREE.Vector3[]; n: number; last: string };
  private w = 1; private h = 1; ground = new THREE.Color();

  constructor(canvas: HTMLCanvasElement, look: Look, public q = 1) {
    const r = (this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' }));
    r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping; r.autoClear = true;
    const o = { type: THREE.HalfFloatType, depthBuffer: true, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    this.rt = new THREE.WebGLRenderTarget(1, 1, o); this.acc = new THREE.WebGLRenderTarget(1, 1, { ...o, depthBuffer: false });
    const vs = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
    this.add = new THREE.ShaderMaterial({ uniforms: { t: { value: this.rt.texture }, k: { value: 1 } }, vertexShader: vs, fragmentShader: 'uniform sampler2D t;uniform float k;varying vec2 v;void main(){vec4 c=texture2D(t,v);gl_FragColor=min(c,vec4(6.))*k;}', blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor, depthTest: false, depthWrite: false, transparent: true });
    this.out = new THREE.ShaderMaterial({ uniforms: { t: { value: this.acc.texture } }, vertexShader: vs, fragmentShader: /* glsl */ `uniform sampler2D t;varying vec2 v;
      float n(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
      void main(){vec4 c=texture2D(t,v);float a=clamp(c.a,0.,1.);vec3 x=c.rgb/max(a,1e-4);
        float pk=max(x.r,max(x.g,x.b));float s=.72;if(pk>s){float d=1.-s,q=1.-d*d/(pk+d-s);x*=q/pk;x=mix(x,vec3(q),.35*(1.-1./(.4*(pk-q)+1.)));}
        x=max(mix(vec3(dot(x,vec3(.3,.59,.11))),x,1.14),0.);x=mix(x*12.92,1.055*pow(max(x,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,x));
        gl_FragColor=vec4(x*a,a)+(n(gl_FragCoord.xy)-.5)/255.*step(.002,a);}`, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.qs.add(this.quad);

    for (const k of Object.keys(look)) this.col[k] = { value: new THREE.Color((look as any)[k]) };
    this.ground.copy(this.col.ground.value); this.uShade.value.copy(this.col.shade.value);
    for (const l of [this.key, this.dome]) { l.castShadow = true; l.shadow.mapSize.set(q < 0.8 ? 1024 : 2048, q < 0.8 ? 1024 : 2048); const c = l.shadow.camera; c.left = -34; c.right = 34; c.top = 30; c.bottom = -30; c.near = 10; c.far = 200; l.shadow.bias = -0.0006; l.shadow.normalBias = 0.07; l.shadow.radius = l === this.dome ? 10 : 6; this.scene.add(l, l.target); }
    this.scene.add(this.hemi, this.root); this.build(); this.wall();
  }

  private mat(p: THREE.MeshPhysicalMaterialParameters, patch: Patch) {
    const m = new THREE.MeshPhysicalMaterial({ roughness: 0.7, ...p }), t = 'vec' + patch.dim, C = Object.keys(this.col);
    m.onBeforeCompile = (s) => {
      s.uniforms.uDiff = this.uDiff; s.uniforms.uPrint = this.uPrint; for (const k of C) s.uniforms['c_' + k] = this.col[k];
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute ${t} aS;varying ${t} vS;varying vec3 vO;`).replace('#include <begin_vertex>', '#include <begin_vertex>\nvS=aS;vO=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float uDiff;uniform sampler2D uPrint;${C.map((k) => `uniform vec3 c_${k};`).join('')}varying ${t} vS;varying vec3 vO;${NOISE}${patch.head ?? ''}`)
        .replace('#include <color_fragment>', `#include <color_fragment>\n${patch.color ?? ''}`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${patch.rough ?? ''}`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${patch.normal ?? ''}`)
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_SHEEN\nmaterial.sheenColor*=mix(c_knit,vec3(1.),.25);\n#endif')
        .replace('#include <lights_fragment_maps>', THREE.ShaderChunk.lights_fragment_maps.replace('iblIrradiance += getIBLIrradiance( geometryNormal );', 'iblIrradiance += uDiff * getIBLIrradiance( geometryNormal );'));
    };
    m.customProgramCacheKey = () => JSON.stringify(patch).slice(0, 4000);
    return m;
  }

  private build() {
    const g = build(this.q);
    const mesh = (part: string, geo: THREE.BufferGeometry, mat: THREE.Material) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; (this.parts[part] ??= new THREE.Group()).add(m); return m; };
    const KNIT = /* glsl */ `
      vec2 hexd(vec2 p){vec2 r=vec2(1.,1.732),h=r*.5;vec2 a=mod(p,r)-h,b=mod(p-h,r)-h;return dot(a,a)<dot(b,b)?a:b;}
      float hole(vec2 u,float z){vec2 p=hexd(u/vec2(.30,.27));return length(p*vec2(1.,.92))-z;}
      float yarn(vec2 u){float k=u.x*24.;return .5+.5*sin(k+1.6*abs(sin(u.y*16.)));}
      float knitH(vec2 u,float z){return .030*smoothstep(-.06,.10,hole(u,z))+.007*yarn(u);}
    `;
    for (const k of ['upper', 'foam', 'outsole', 'insole', 'tongue'] as const) { const t = g[k].attributes.aS as THREE.BufferAttribute, m = t.count, d = new Float32Array(m * 4); for (let i = 0; i < m; i++) for (let j = 0; j < 4; j++) d[i * 4 + j] = t.array[i * 5 + j]; g[k].setAttribute('aS', new THREE.BufferAttribute(d, 4)); }
    mesh('upper', g.upper, this.mat({ side: THREE.DoubleSide, sheen: 0.45, sheenRoughness: 0.5, sheenColor: new THREE.Color(1, 0.9, 0.82) }, {
      dim: 4, head: KNIT,
      color: `float far=smoothstep(.03,.12,fwidth(vS.x)+fwidth(vS.y));float pan=1.-smoothstep(-.012,.012,vS.z);float lin=vS.w>0.?1.:0.;
        float band=.5+.5*sin(vS.y*2.1+sin(vS.x*.21)*1.7);float open=.13+.21*band*smoothstep(.5,2.,vS.z+.4);
        float ho=(1.-smoothstep(-.05,.03,hole(vS.xy,open)))*(1.-pan)*(1.-lin);
        vec3 kn=mix(c_knit,c_hole,ho*(1.-.45*far));kn*=.86+.2*yarn(vS.xy);
        vec3 pa=c_panel*(.93+.14*vn(vO*9.));float st=smoothstep(.02,0.,abs(vS.z+.17))*step(.38,fract(vS.x*3.2+vS.y*3.2));
        pa=mix(pa,c_foamA,st*.8);
        diffuseColor.rgb=mix(mix(kn,pa,pan),c_lining*(.9+.2*vn(vO*14.)),lin);`,
      rough: `roughnessFactor=mix(mix(.82,.52,pan),.9,lin);`,
      normal: `if(lin<.5){if(pan<.5){float e=.012;float h0=knitH(vS.xy,open);normal=bump(normal,-vViewPosition,vS.xy,(1.-far)*vec2(knitH(vS.xy+vec2(e,0),open)-h0,knitH(vS.xy+vec2(0,e),open)-h0)/e);}
        else normal=bumpH(normal,-vViewPosition,(1.-far)*(.006*vn(vO*42.)-.03*st));}else normal=bumpH(normal,-vViewPosition,(1.-far)*.012*vn(vO*26.));`,
    }));
    mesh('foam', g.foam, this.mat({ sheen: 0.25, sheenRoughness: 0.7 }, {
      dim: 4, head: `float cell(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(x,y,z);vec3 o=vec3(h31(i+g),h31(i+g+17.3),h31(i+g+41.7));vec3 r=g+o-f;a=min(a,dot(r,r));}return sqrt(a);}`,
      color: `float gx=smoothstep(3.,27.,vO.x+1.6*sin(vS.y*5.));float ce=cell(vO*3.4);float fr=1.-smoothstep(.03,.14,fwidth(vO.x)+fwidth(vO.y));diffuseColor.rgb=mix(c_foamA,c_foamB,gx)*(1.-.13*fr*smoothstep(.35,.8,ce));`,
      rough: 'roughnessFactor=.66;', normal: 'normal=bumpH(normal,-vViewPosition,-.035*fr*ce*ce);',
    }));
    mesh('outsole', g.outsole, this.mat({ clearcoat: 0.35, clearcoatRoughness: 0.35 }, { dim: 4, color: 'diffuseColor.rgb=c_outsole*(.94+.1*vn(vO*3.));', rough: 'roughnessFactor=.42+.12*vn(vO*20.);', normal: 'normal=bumpH(normal,-vViewPosition,.004*vn(vO*30.));' }));
    mesh('insole', g.insole, this.mat({ sheen: 0.5, sheenRoughness: 0.5 }, { dim: 4, color: `float pr=vS.z>.5?0.:texture2D(uPrint,vec2(vS.x/30.,.5-vS.y/11.25)).r;diffuseColor.rgb=mix(c_insole,c_ink,pr)*(.9+.2*vn(vec3(vS.xy*22.,1.)));if(vS.z>.5)diffuseColor.rgb=c_foamB;`, rough: 'roughnessFactor=.86;', normal: 'normal=bumpH(normal,-vViewPosition,.012*vn(vec3(vS.xy*22.,1.)));' }));
    mesh('upper', g.tongue, this.mat({ sheen: 0.45, sheenRoughness: 0.5 }, { dim: 4, head: KNIT, color: `diffuseColor.rgb=mix(c_knit,c_lining,smoothstep(.82,.86,vS.w))*(.84+.24*yarn(vS.xy));`, rough: 'roughnessFactor=.85;', normal: `{float e=.012;normal=bump(normal,-vViewPosition,vS.xy,.8*vec2(yarn(vS.xy+vec2(e,0))-yarn(vS.xy),yarn(vS.xy+vec2(0,e))-yarn(vS.xy))*.007/e);}` }));
    const eye = new THREE.MeshPhysicalMaterial({ color: 0x9a9088, metalness: 1, roughness: 0.32 }), ring = new THREE.TorusGeometry(0.33, 0.085, 10, 28), pit = new THREE.CircleGeometry(0.3, 20), dark = new THREE.MeshBasicMaterial({ color: 0x140503 });
    for (const e of g.eyelets) { const N = new THREE.Vector3(...e.n), at = new THREE.Vector3(...e.p); for (const [G, M, k] of [[ring, eye, 0.03], [pit, dark, 0.02]] as const) { const m = mesh('upper', G, M); m.position.copy(at).addScaledVector(N, k); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), N); } }

    // lace
    const path = (P: number[][], n: number) => { const c = new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(...(p as [number, number, number]))), false, 'centripetal'); return Array.from({ length: n }, (_, i) => c.getPoint(i / (n - 1))); };
    const nL = Math.round(640 * this.q), K = 14, P = path(g.lace.P, nL), U = path(g.lace.U, nL).map((u) => u.normalize());
    // where it floats once it is out: a long slow wave with one loop in it
    const Q = path([[40, 7.4, 3], [36, 4.6, 5], [31, 3.0, 4], [26, 4.2, 1], [21.5, 5.6, 0], [17, 7.6, 2], [13.2, 9.8, 4], [9.8, 8.8, 4], [9.8, 6.2, 1], [13.2, 5.2, 0], [15.6, 7.0, 0], [10, 9.6, 1], [3.5, 9.2, 2], [-2, 6.4, 3], [-7.5, 4.6, 3], [-12, 5.4, 4]], nL), V = path([[0, 1, 0.3], [0.2, 0.9, 0.5], [0, 0.6, 0.9], [0, 0.9, 0.3], [-0.6, 0.6, 0.4], [-0.6, 0.3, 0.7], [0, 0.4, 0.9], [0.7, 0.2, 0.7], [0.4, -0.5, 0.8], [0, 0.5, 0.9], [0, 0.8, 0.6], [0, 0.9, 0.4], [0, 0.7, 0.7], [0, 0.95, 0.2], [0, 0.6, 0.8], [0, 0.9, 0.3]], nL).map((u) => u.normalize());
    const geo = new THREE.BufferGeometry(), W = K + 1; geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nL * W * 3), 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(nL * W * 3), 3));
    const aS = new Float32Array(nL * W * 4), idx: number[] = []; for (let i = 0; i < nL; i++) for (let k = 0; k < W; k++) { aS.set([(i / (nL - 1)) * 105, (k / K) * 6.2832, i / (nL - 1), 0], (i * W + k) * 4); if (i < nL - 1 && k < K) { const a = i * W + k, b = a + 1, c = a + W, d = c + 1; idx.push(a, c, b, b, c, d); } }
    geo.setAttribute('aS', new THREE.BufferAttribute(aS, 4)); geo.setIndex(idx); this.lace = { geo, P, U, Q, V, n: nL, last: '' };
    mesh('lace', geo, this.mat({ side: THREE.DoubleSide, sheen: 0.4, sheenRoughness: 0.5 }, { dim: 4,
      head: 'float br(vec2 u){float a=sin(u.x*13.+u.y*4.),b=sin(u.x*13.-u.y*4.);return max(a,b);}',
      color: `float tip=max(step(.985,vS.z),step(vS.z,.012));float fk=step(.80,fract(vS.x*.52+vS.y/6.2832))*step(.2,sin(vS.x*13.-vS.y*4.));diffuseColor.rgb=mix(c_lace*(.80+.22*br(vS.xy)),c_fleck,fk*.85);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95),tip);`,
      rough: 'roughnessFactor=mix(.78,.25,tip);', normal: 'normal=bumpH(normal,-vViewPosition,(1.-tip)*.022*br(vS.xy));' }));
    this.setLace(0);
    const tp = path(g.tab.P, 60), tu = path(g.tab.U, 60), tg = new THREE.BufferGeometry(), tv: number[] = [], ti: number[] = [], ts: number[] = [], X = [[-0.55, 0.07], [0.55, 0.07], [0.62, 0], [0.55, -0.07], [-0.55, -0.07], [-0.62, 0], [-0.55, 0.07]];
    tp.forEach((c, i) => { const n = tu[i].normalize(); X.forEach(([a, b], k) => { tv.push(c.x + n.x * b, c.y + n.y * b, c.z + a); ts.push(i * 0.12, a, 0, 0); if (i < 59 && k < 6) { const o = i * 7 + k; ti.push(o, o + 1, o + 7, o + 1, o + 8, o + 7); } }); });
    tg.setAttribute('position', new THREE.Float32BufferAttribute(tv, 3)); tg.setAttribute('aS', new THREE.Float32BufferAttribute(ts, 4)); tg.setIndex(ti); tg.computeVertexNormals();
    mesh('upper', tg, this.mat({ side: THREE.DoubleSide, sheen: 0.4 }, { dim: 4, color: 'diffuseColor.rgb=c_foamA*(.82+.2*sin(vS.x*60.)*sin(vS.y*50.));', rough: 'roughnessFactor=.8;' }));
    for (const k of Object.keys(this.parts)) { this.parts[k].position.set(0, 0, 0); const wrap = new THREE.Group(); wrap.position.set(-14.6, -6.2, 0); wrap.add(this.parts[k]); this.root.add(wrap); }
  }

  /** k 0: tied. 1: out of the shoe and floating. The loose end leads. */
  setLace(k: number, drift = 0) {
    const key = k.toFixed(4) + drift.toFixed(3); const L = this.lace; if (L.last === key) return; L.last = key;
    const pos = L.geo.attributes.position as THREE.BufferAttribute, nor = L.geo.attributes.normal as THREE.BufferAttribute, C: THREE.Vector3[] = [], A: THREE.Vector3[] = [];
    for (let i = 0; i < L.n; i++) {
      const u = i / (L.n - 1), e = smooth(0, 1, Math.min(1, Math.max(0, k * 1.75 - (1 - u) * 0.75))), hop = Math.sin(e * Math.PI) * 5;
      C.push(new THREE.Vector3().lerpVectors(L.P[i], L.Q[i], e).add(new THREE.Vector3(0, hop + e * 0.35 * Math.sin(drift * 1.1 + u * 9), e * 0.5 * Math.sin(drift * 0.9 + u * 7))));
      A.push(new THREE.Vector3().lerpVectors(L.U[i], L.V[i], e).normalize());
    }
    const T = new THREE.Vector3(), B = new THREE.Vector3(), N = new THREE.Vector3(), W = 15;
    for (let i = 0; i < L.n; i++) {
      T.subVectors(C[Math.min(L.n - 1, i + 1)], C[Math.max(0, i - 1)]).normalize(); N.copy(A[i]).addScaledVector(T, -A[i].dot(T)).normalize(); B.crossVectors(T, N);
      const u = i / (L.n - 1), tip = u > 0.985 || u < 0.012, a = tip ? 0.17 : 0.37, b = tip ? 0.15 : 0.13;
      for (let j = 0; j < W; j++) { const g = (j / 14) * Math.PI * 2, c = Math.cos(g), s = Math.sin(g), x = Math.sign(c) * Math.abs(c) ** 0.8 * a, y = Math.sign(s) * Math.abs(s) ** 0.8 * b, nl = Math.hypot(c / a, s / b);
        pos.setXYZ(i * W + j, C[i].x + B.x * x + N.x * y, C[i].y + B.y * x + N.y * y, C[i].z + B.z * x + N.z * y);
        nor.setXYZ(i * W + j, (B.x * c / a + N.x * s / b) / nl, (B.y * c / a + N.y * s / b) / nl, (B.z * c / a + N.z * s / b) / nl); }
    }
    pos.needsUpdate = nor.needsUpdate = true;
  }

  private wall() {
    const m = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true });
    m.onBeforeCompile = (s) => { s.uniforms.uFull = this.uFull; s.uniforms.uWall = this.uWall; s.uniforms.uShade = this.uShade;
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position.xy;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uFull,uWall;uniform vec3 uShade;varying vec2 vP;').replace('#include <opaque_fragment>', `float sh=1.-clamp(reflectedLight.directDiffuse.r*3.14159/uFull,0.,1.);float fall=smoothstep(14.,62.,length((vP-vec2(-9.,9.))*vec2(.8,1.)));float al=1.-(1.-.62*sh*uWall)*(1.-.5*fall);gl_FragColor=vec4(uShade,al);`).replace('#include <premultiplied_alpha_fragment>', 'gl_FragColor.rgb*=gl_FragColor.a;'); };
    m.premultipliedAlpha = true; m.envMapIntensity = 0;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(260, 160), m); p.position.z = -15; p.receiveShadow = true; this.scene.add(p);
  }

  async env(url: string) {
    const t = await new HDRLoader().loadAsync(url); { const d = t.image.data as any, H = THREE.DataUtils, hf = !(d instanceof Float32Array); for (let i = 0; i < d.length; i += 4) { const g = (k: number) => (hf ? H.fromHalfFloat(d[i + k]) : d[i + k]), l = 0.3 * g(0) + 0.55 * g(1) + 0.15 * g(2); [1.04, 1, 0.95].forEach((m, k) => { d[i + k] = hf ? H.toHalfFloat(Math.min(6e4, l * m)) : l * m; }); } } t.mapping = THREE.EquirectangularReflectionMapping; const g = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = g.fromEquirectangular(t).texture; t.dispose(); g.dispose(); this.scene.environmentRotation.set(0, 0.6, 0); this.scene.environmentIntensity = 0.75;
  }
  print(word: string, font: string) {
    const c = document.createElement('canvas'); c.width = 1536; c.height = 576; const x = c.getContext('2d')!; x.fillStyle = '#000'; x.fillRect(0, 0, 1536, 576); x.fillStyle = '#fff'; x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.translate(760, 262); const w = x.measureText(word).width; x.scale(1080 / w, 1); x.fillText(word, 0, 22); x.restore();
    const t = new THREE.CanvasTexture(c); t.anisotropy = 8; this.uPrint.value = t;
  }
  look(a: Look, b: Look = a, k = 0) { const q = new THREE.Color(); for (const n of Object.keys(a) as (keyof Look)[]) this.col[n].value.set(a[n]).lerp(q.set(b[n]), k); this.ground.copy(this.col.ground.value); this.uShade.value.copy(this.col.shade.value); }
  size(w: number, h: number, dpr: number) { this.w = Math.round(w * dpr); this.h = Math.round(h * dpr); this.renderer.setPixelRatio(1); this.renderer.setSize(this.w, this.h, false); this.rt.setSize(this.w, this.h); this.acc.setSize(this.w, this.h); this.camera.aspect = w / h; this.camera.position.set(0, 0, 150); this.camera.fov = 2 * Math.atan(((w / h > 1 ? 40 : 58) / 2) / 150) * 57.29578; this.camera.updateProjectionMatrix(); }

  private sync: WebGLSync | null = null; private sent = 0; cost = 0;
  /** True while the graphics card is still drawing the last frame. Asking for more would only build a queue. */
  busy() { if (!this.sync) return false; const g = this.renderer.getContext() as WebGL2RenderingContext; if (g.getSyncParameter(this.sync, g.SYNC_STATUS) !== g.SIGNALED) return true; g.deleteSync(this.sync); this.sync = null; this.cost = performance.now() - this.sent; return false; }
  fence() { const g = this.renderer.getContext() as WebGL2RenderingContext; this.sync = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0); g.flush(); this.sent = performance.now(); }

  /** Compile the shaders without blocking, then draw once. */
  async warm() { const n = this.samples; this.samples = 1; this.arrange(); await this.renderer.compileAsync(this.scene, this.camera); this.render(); this.samples = n; }

  private arrange() {
    const p = this.pose, o = p.open, t = this.time, st = (a: number, b: number) => smooth(a, b, o);
    this.root.position.set(p.x, p.y, 0); this.root.scale.setScalar(p.scale); this.root.rotation.set(p.pitch, p.yaw, p.roll, 'XYZ');
    const e = { lace: st(0.0, 0.6), upper: st(0.14, 0.78), insole: st(0.26, 0.9), foam: st(0.36, 0.95), outsole: st(0.42, 1) };
    const Y = { lace: 13.2, upper: 6.4, insole: 0.6, foam: -5.8, outsole: -11.2 }, i = { lace: 0, upper: 1, insole: 2, foam: 3, outsole: 4 };
    for (const k of Object.keys(Y) as (keyof typeof Y)[]) { const g = this.parts[k]; g.position.y = Y[k] * e[k] + e[k] * 0.22 * Math.sin(t * 0.9 + i[k] * 1.3); g.rotation.z = e[k] * 0.012 * Math.sin(t * 0.7 + i[k]); }
    // solo: one part comes to the middle, the rest leave
    for (const k of Object.keys(Y) as (keyof typeof Y)[]) { const g = this.parts[k], to = this.solo && this.solo !== k ? (i[k] < i[this.solo as keyof typeof i] ? 1 : -1) : 0; this.away[k] = (this.away[k] ?? 0) + (to - (this.away[k] ?? 0)) * this.ease; g.position.y += this.away[k] * 46; if (this.solo === k) g.position.y += (-(k === 'upper' ? 2 : k === 'lace' ? 0 : -4) - Y[k]) * this.soloK; g.visible = Math.abs(this.away[k]) < 0.97; }
    this.setLace(e.lace, t);
  }
  render() {
    this.arrange(); const N = this.samples, r = this.renderer, fine = N >= 6; this.uDiff.value = fine ? 0.22 : 0.8;
    const G = this.ground; this.hemi.color.set(0xffffff); this.hemi.groundColor.copy(G); this.hemi.intensity = fine ? 0.2 : 0.3;
    r.setRenderTarget(this.acc); r.clear();
    for (let k = 0; k < N; k++) {
      const a = (k + 0.5) / N, f = (k * 0.61803398875 + 0.13) % 1, f2 = (k * 0.7548776662 + 0.37) % 1, f3 = (k * 0.5698402909 + 0.71) % 1;
      this.key.position.set(-34 + (f - 0.5) * 34, 62 + (f2 - 0.5) * 16, 58 + (f3 - 0.5) * 30); this.key.intensity = fine ? 2.7 : 2.6;
      const ph = f * 6.2832, cy = 1 - 1.35 * a, sy = Math.sqrt(1 - cy * cy); this.dome.position.set(Math.cos(ph) * sy * 80, cy * 80, Math.sin(ph) * sy * 60 + 35);
      this.dome.color.set(0xffffff).lerp(G, cy > 0.2 ? 0.12 : 0.75); this.dome.intensity = fine ? 1.5 : 0; this.dome.castShadow = fine; this.dome.visible = fine;
      const full = (l: THREE.DirectionalLight) => (l.intensity * Math.max(0, l.position.z)) / l.position.length(); this.uFull.value = Math.max(0.2, full(this.key) + (fine ? full(this.dome) : 0)) ;
      this.camera.setViewOffset(this.w, this.h, f - 0.5, f2 - 0.5, this.w, this.h);
      r.setRenderTarget(this.rt); r.clear(); r.render(this.scene, this.camera);
      this.add.uniforms.k.value = 1 / N; this.quad.material = this.add; r.autoClear = false; r.setRenderTarget(this.acc); r.render(this.qs, this.qc); r.autoClear = true;
    }
    this.quad.material = this.out; r.setRenderTarget(null); r.render(this.qs, this.qc);
  }
  /** Screen position (0..1) of a point on a part, for the labels. */
  at(part: string, p: [number, number, number]) { this.root.updateMatrixWorld(true); const v = new THREE.Vector3(...p); this.parts[part].localToWorld(v); this.camera.clearViewOffset(); v.project(this.camera); return [v.x / 2 + 0.5, 0.5 - v.y / 2]; }
}
