/**
 * Imperative three.js globe used as the living backdrop of AirAura.
 *
 * - Idles with a slow spin and drifting clouds.
 * - flyTo() turns the Earth so a city faces the viewer, drawing a flight arc
 *   from the previous city, then drops a pulsing pin with a light beam.
 * - A DOM overlay element is kept glued to the pin every frame (labels, bubbles).
 *
 * Kept framework-free so React only creates it once and sends it commands.
 */
import * as THREE from "three";

export type GlobeTheme = "light" | "dark";

export interface GlobeTarget {
  lat: number;
  lon: number;
  color: string;
}

export interface GlobeOptions {
  theme: GlobeTheme;
  reducedMotion: boolean;
  onReady?: () => void;
  onArrive?: () => void;
}

export interface GlobeController {
  flyTo(target: GlobeTarget | null): void;
  setColor(color: string): void;
  setTheme(theme: GlobeTheme): void;
  setReducedMotion(reduced: boolean): void;
  setOverlay(el: HTMLElement | null): void;
  dispose(): void;
}

const TEXTURES = {
  day: "/textures/earth-day.webp",
  night: "/textures/earth-night.webp",
  bump: "/textures/earth-bump.webp",
  water: "/textures/earth-water.webp",
  clouds: "/textures/earth-clouds.webp",
};

/** Decorative city lights (lat, lon). */
const CITY_DOTS: [number, number][] = [
  [51.5, -0.12], [48.85, 2.35], [52.52, 13.4], [41.9, 12.5], [40.4, -3.7], [59.33, 18.06], [55.75, 37.6],
  [41.0, 28.97], [30.04, 31.24], [25.2, 55.27], [19.07, 72.88], [28.61, 77.21], [6.93, 79.85], [13.75, 100.5],
  [1.35, 103.82], [22.32, 114.17], [31.23, 121.47], [39.9, 116.4], [35.68, 139.69], [37.57, 126.98],
  [-33.87, 151.21], [-37.81, 144.96], [-1.29, 36.82], [6.52, 3.38], [-26.2, 28.04], [-33.92, 18.42],
  [40.71, -74.0], [34.05, -118.24], [41.88, -87.63], [43.65, -79.38], [19.43, -99.13], [-23.55, -46.63],
  [-34.6, -58.38], [4.71, -74.07], [-12.05, -77.04], [64.15, -21.94],
];

const D2R = Math.PI / 180;
const TAU = Math.PI * 2;
const IDLE_TILT = 0.32;
const IDLE_SPEED = 0.055; // rad/s
const Z_AXIS = new THREE.Vector3(0, 0, 1);

/** Same convention as three's SphereGeometry UVs with an equirectangular map. */
export function latLonToVector(lat: number, lon: number, r = 1): THREE.Vector3 {
  const phi = (90 - lat) * D2R;
  const a = (lon + 180) * D2R;
  return new THREE.Vector3(-Math.cos(a) * Math.sin(phi) * r, Math.cos(phi) * r, Math.sin(a) * Math.sin(phi) * r);
}

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutBack = (t: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

function glowTexture(): THREE.Texture {
  const size = 128;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.18, "rgba(255,255,255,0.95)");
  grad.addColorStop(0.32, "rgba(255,255,255,0.35)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const THEMES = {
  light: { glow: 0.55, atmosphere: new THREE.Color("#a6cfff"), rim: new THREE.Color("#d9ecff"), ambient: 1.05, sun: 2.6, clouds: 0.75, dots: new THREE.Color("#ffffff"), arc: new THREE.Color("#ffffff") },
  dark: { glow: 0.42, atmosphere: new THREE.Color("#4d82e8"), rim: new THREE.Color("#5b8cff"), ambient: 0.22, sun: 0.75, clouds: 0.16, dots: new THREE.Color("#ffe6b3"), arc: new THREE.Color("#7fe3df") },
};

export function createGlobe(canvas: HTMLCanvasElement, options: GlobeOptions): GlobeController {
  let theme = options.theme;
  let reduced = options.reducedMotion;
  let overlay: HTMLElement | null = null;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

  /* Lights stay fixed relative to the camera, so the lit side always faces us. */
  const ambient = new THREE.AmbientLight(0xffffff, THEMES[theme].ambient);
  const sun = new THREE.DirectionalLight(0xffffff, THEMES[theme].sun);
  sun.position.set(-2.2, 1.6, 3);
  scene.add(ambient, sun);

  /* Globe group: everything that rotates with the Earth. */
  const globe = new THREE.Group();
  globe.rotation.order = "XYZ";
  globe.rotation.x = IDLE_TILT;
  globe.rotation.y = -Math.PI / 2 - 80 * D2R; // start over Asia / Indian Ocean
  scene.add(globe);

  const earthMat = new THREE.MeshPhongMaterial({ color: 0xffffff, shininess: 14, specular: new THREE.Color("#3a5a80") });
  const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 96), earthMat);
  globe.add(earth);

  const cloudMat = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
  const clouds = new THREE.Mesh(new THREE.SphereGeometry(1.012, 72, 72), cloudMat);
  globe.add(clouds);

  /* Soft fresnel rim on the surface and an outer additive glow (the atmosphere). */
  const rimMat = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: THEMES[theme].rim.clone() }, uStrength: { value: 0.9 } },
    vertexShader: `varying vec3 vN; varying vec3 vV;
      void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 uColor; uniform float uStrength; varying vec3 vN; varying vec3 vV;
      void main(){ float f = pow(1.0 - max(dot(vN, vV), 0.0), 2.6); gl_FragColor = vec4(uColor, f * uStrength); }`,
    transparent: true,
    depthWrite: false,
  });
  const rim = new THREE.Mesh(new THREE.SphereGeometry(1.004, 64, 64), rimMat);
  scene.add(rim);

  const atmoMat = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: THEMES[theme].atmosphere.clone() }, uIntensity: { value: THEMES[theme].glow } },
    vertexShader: `varying vec3 vN; varying vec3 vV;
      void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 uColor; uniform float uIntensity; varying vec3 vN; varying vec3 vV;
      // Back faces: d is 0 at the outer silhouette and about -0.5 at the Earth's limb,
      // so the glow fades to nothing at its edge and peaks against the planet.
      void main(){ float d = dot(vN, vV); float f = pow(clamp(-d / 0.5, 0.0, 1.0), 2.2); gl_FragColor = vec4(uColor, f * uIntensity); }`,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });
  const atmosphere = new THREE.Mesh(new THREE.SphereGeometry(1.16, 64, 64), atmoMat);
  scene.add(atmosphere);

  /* City lights. */
  const glow = glowTexture();
  const dots: { sprite: THREE.Sprite; phase: number }[] = [];
  const dotGroup = new THREE.Group();
  globe.add(dotGroup);
  for (const [lat, lon] of CITY_DOTS) {
    const mat = new THREE.SpriteMaterial({ map: glow, color: THEMES[theme].dots, transparent: true, depthWrite: false, opacity: 0.9 });
    const sprite = new THREE.Sprite(mat);
    sprite.position.copy(latLonToVector(lat, lon, 1.006));
    sprite.scale.setScalar(0.036);
    dotGroup.add(sprite);
    dots.push({ sprite, phase: Math.random() * TAU });
  }

  /* The target pin: glow core, pulsing rings and a vertical beam, oriented along the surface normal. */
  const pin = new THREE.Group();
  pin.visible = false;
  globe.add(pin);
  const pinColor = new THREE.Color("#109ea3");

  const coreGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: pinColor, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  coreGlow.scale.setScalar(0.11);
  const coreDot = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xffffff, transparent: true, depthWrite: false }));
  coreDot.scale.setScalar(0.035);

  const rings: THREE.Mesh[] = [];
  const ringGeo = new THREE.RingGeometry(0.86, 1, 64);
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: pinColor, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    ring.position.z = 0.003;
    rings.push(ring);
  }

  const beamMat = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: pinColor } },
    vertexShader: `varying float vY; void main(){ vY = uv.y; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 uColor; varying float vY; void main(){ gl_FragColor = vec4(mix(vec3(1.0), uColor, 0.35), pow(1.0 - vY, 1.6) * 0.85); }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const beamGeo = new THREE.CylinderGeometry(0.0035, 0.0065, 0.26, 12, 1, true);
  beamGeo.rotateX(Math.PI / 2); // align with +Z (the pin's outward normal)
  beamGeo.translate(0, 0, 0.13);
  const beam = new THREE.Mesh(beamGeo, beamMat);

  // Orient children so +Z points away from the globe centre.
  const pinInner = new THREE.Group();
  pinInner.add(...rings, beam);
  pin.add(pinInner, coreGlow, coreDot);

  /* Flight arc between the previous and new city. */
  let arc: THREE.Mesh | null = null;
  let arcCount = 0;
  const arcMat = new THREE.MeshBasicMaterial({ color: THEMES[theme].arc, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending });
  const comet = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  comet.scale.setScalar(0.07);
  comet.visible = false;
  globe.add(comet);
  let arcCurve: THREE.Curve<THREE.Vector3> | null = null;

  function buildArc(from: THREE.Vector3, to: THREE.Vector3) {
    if (arc) {
      globe.remove(arc);
      arc.geometry.dispose();
    }
    const a = from.clone().normalize();
    const b = to.clone().normalize();
    const angle = a.angleTo(b);
    const height = 0.12 + 0.38 * (angle / Math.PI);
    const pts: THREE.Vector3[] = [];
    const n = 64;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const p = new THREE.Vector3().copy(a).lerp(b, t);
      if (p.lengthSq() < 1e-6) p.set(0, 1, 0); // antipodal guard
      p.normalize().multiplyScalar(1.01 + Math.sin(Math.PI * t) * height);
      pts.push(p);
    }
    arcCurve = new THREE.CatmullRomCurve3(pts);
    const geo = new THREE.TubeGeometry(arcCurve, 160, 0.0045, 8, false);
    arcCount = geo.index ? geo.index.count : 0;
    geo.setDrawRange(0, 0);
    arc = new THREE.Mesh(geo, arcMat);
    globe.add(arc);
  }

  function scaleAll(s: number) {
    globe.scale.setScalar(s);
    rim.scale.setScalar(s);
    atmosphere.scale.setScalar(s);
  }

  /* Layout: where the globe sits on screen and how big it is. */
  let width = 1;
  let height = 1;
  function layout() {
    width = canvas.clientWidth || window.innerWidth;
    height = canvas.clientHeight || window.innerHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;

    let diameter: number;
    let cx = width / 2;
    let cy: number;
    if (width >= 1024) {
      diameter = Math.min(height * 0.84, width * 0.5);
      cy = 76 + (height - 76) / 2;
    } else {
      // Matches the .globe-band spacer in globals.css.
      diameter = Math.min(width * 0.86, height * 0.46);
      cy = 92 + 20 + diameter / 2;
      cx = width / 2;
    }
    const fov = camera.fov * D2R;
    const k = (diameter / 2 / (height / 2)) * Math.tan(fov / 2);
    const dist = 1 / Math.sin(Math.atan(k));
    camera.position.set(0, 0, dist);
    camera.lookAt(0, 0, 0);
    camera.setViewOffset(width, height, width / 2 - cx, height / 2 - cy, width, height);
    camera.updateProjectionMatrix();
    dirty = true;
  }

  /* Textures (lazy, cached per theme). */
  const loader = new THREE.TextureLoader();
  const cache = new Map<string, Promise<THREE.Texture>>();
  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  function tex(url: string, srgb = true) {
    let p = cache.get(url);
    if (!p) {
      p = loader.loadAsync(url).then((t) => {
        if (srgb) t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = maxAniso;
        return t;
      });
      cache.set(url, p);
    }
    return p;
  }

  let ready = false;
  let introStart = 0;
  let disposed = false;

  async function applyTheme(next: GlobeTheme) {
    theme = next;
    const t = THEMES[next];
    ambient.intensity = t.ambient;
    sun.intensity = t.sun;
    (rimMat.uniforms.uColor.value as THREE.Color).copy(t.rim);
    rimMat.uniforms.uStrength.value = next === "dark" ? 0.55 : 0.9;
    (atmoMat.uniforms.uColor.value as THREE.Color).copy(t.atmosphere);
    atmoMat.uniforms.uIntensity.value = t.glow;
    arcMat.color.copy(t.arc);
    for (const d of dots) (d.sprite.material as THREE.SpriteMaterial).color.copy(t.dots);

    const [surface, bump, water, cloudAlpha] = await Promise.all([
      tex(next === "dark" ? TEXTURES.night : TEXTURES.day),
      tex(TEXTURES.bump, false),
      tex(TEXTURES.water, false),
      tex(TEXTURES.clouds, false),
    ]);
    if (disposed || theme !== next) return;
    earthMat.map = surface;
    earthMat.bumpMap = bump;
    earthMat.bumpScale = 3;
    earthMat.specularMap = water;
    if (next === "dark") {
      earthMat.emissiveMap = surface;
      earthMat.emissive.set("#ffd9a0");
      earthMat.emissiveIntensity = 1.15;
      earthMat.shininess = 6;
    } else {
      earthMat.emissiveMap = null;
      earthMat.emissive.set("#000000");
      earthMat.emissiveIntensity = 0;
      earthMat.shininess = 14;
    }
    earthMat.needsUpdate = true;
    cloudMat.alphaMap = cloudAlpha;
    cloudMat.opacity = t.clouds;
    cloudMat.needsUpdate = true;
    dirty = true;
    if (!ready) {
      ready = true;
      introStart = performance.now();
      canvas.style.opacity = "1";
      options.onReady?.();
    }
  }

  /* Flight state. */
  let target: GlobeTarget | null = null;
  let flight: { from: THREE.Euler; toX: number; toY: number; start: number; duration: number } | null = null;
  let arrivedAt = 0;
  let arcFadeStart = 0;

  function placePin(t: GlobeTarget) {
    const pos = latLonToVector(t.lat, t.lon, 1.004);
    pin.position.copy(pos);
    // Orient in the globe's local space so the pin's +Z is the surface normal.
    pin.quaternion.setFromUnitVectors(Z_AXIS, pos.clone().normalize());
    pin.visible = true;
    pin.scale.setScalar(0.0001);
  }

  function flyTo(next: GlobeTarget | null) {
    const prev = target;
    target = next;
    if (!next) {
      pin.visible = false;
      flight = null;
      return;
    }
    setColor(next.color);

    const toX = next.lat * D2R * 0.92;
    let toY = -Math.PI / 2 - next.lon * D2R;
    // Take the short way round.
    toY += TAU * Math.round((globe.rotation.y - toY) / TAU);

    const dist = Math.hypot(toY - globe.rotation.y, toX - globe.rotation.x);

    if (prev) buildArc(latLonToVector(prev.lat, prev.lon), latLonToVector(next.lat, next.lon));
    else if (arc) arc.visible = false;
    if (arc) {
      arc.visible = !!prev;
      arcMat.opacity = 0.95;
    }
    arcFadeStart = 0;

    pin.visible = false;
    arrivedAt = 0;
    if (reduced) {
      globe.rotation.set(toX, toY, 0);
      if (arc) arc.visible = false;
      placePin(next);
      pin.scale.setScalar(1);
      arrivedAt = performance.now();
      dirty = true;
      options.onArrive?.();
      return;
    }
    flight = {
      from: globe.rotation.clone(),
      toX,
      toY,
      start: performance.now(),
      duration: 1500 + Math.min(dist, Math.PI) * 650,
    };
  }

  function setColor(color: string) {
    pinColor.set(color);
    (coreGlow.material as THREE.SpriteMaterial).color.copy(pinColor);
    for (const r of rings) (r.material as THREE.MeshBasicMaterial).color.copy(pinColor);
    dirty = true;
  }

  /* Overlay tracking. */
  const tmp = new THREE.Vector3();
  const normal = new THREE.Vector3();
  function updateOverlay() {
    if (!overlay) return;
    if (!pin.visible || !target) {
      overlay.style.opacity = "0";
      return;
    }
    pin.getWorldPosition(tmp);
    normal.copy(tmp).normalize();
    const facing = normal.dot(camera.position.clone().normalize());
    tmp.project(camera);
    const x = ((tmp.x + 1) / 2) * width;
    const y = ((1 - tmp.y) / 2) * height;
    overlay.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    overlay.style.opacity = facing > 0.25 ? "" : "0";
  }

  /* Scroll: dim the globe as content scrolls over it. */
  function onScroll() {
    const f = clamp01(window.scrollY / (window.innerHeight * 0.7));
    const root = document.documentElement.style;
    root.setProperty("--globe-dim", (1 - f * 0.6).toFixed(3));
    // The pin's label and bubbles fade out completely so they never peek between cards.
    root.setProperty("--pin-dim", clamp01(1 - f * 1.6).toFixed(3));
  }

  /* Main loop. */
  let raf = 0;
  let last = performance.now();
  let dirty = true;
  let visible = !document.hidden;

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!visible || !ready) return;
    if (reduced && !dirty) return;
    dirty = false;

    const time = now / 1000;

    // Intro: grow in.
    const intro = reduced ? 1 : easeOutBack(clamp01((now - introStart) / 1600));
    const baseScale = 0.82 + 0.18 * intro;

    if (flight) {
      const t = clamp01((now - flight.start) / flight.duration);
      const e = easeInOutCubic(t);
      globe.rotation.x = flight.from.x + (flight.toX - flight.from.x) * e;
      globe.rotation.y = flight.from.y + (flight.toY - flight.from.y) * e;
      // Cinematic pull-back mid-flight.
      scaleAll(baseScale * (1 - 0.07 * Math.sin(Math.PI * e)));
      if (arc && arc.visible && arcCurve) {
        const p = clamp01(t * 1.15);
        const count = Math.floor((arcCount * p) / 3) * 3;
        arc.geometry.setDrawRange(0, count);
        comet.visible = p < 1;
        comet.position.copy(arcCurve.getPoint(p));
      }
      if (t >= 1) {
        flight = null;
        comet.visible = false;
        if (target) placePin(target);
        arrivedAt = now;
        arcFadeStart = now + 600;
        options.onArrive?.();
      }
    } else if (!target) {
      if (!reduced) globe.rotation.y += IDLE_SPEED * dt;
      globe.rotation.x += (IDLE_TILT - globe.rotation.x) * Math.min(1, dt * 1.5);
      scaleAll(baseScale);
    } else {
      scaleAll(baseScale);
    }

    // Pin pop-in and pulses.
    if (pin.visible) {
      const p = reduced ? 1 : clamp01((now - arrivedAt) / 700);
      pin.scale.setScalar(Math.max(0.0001, easeOutBack(p)));
      beam.scale.set(1, 1, Math.max(0.001, reduced ? 1 : easeInOutCubic(clamp01((now - arrivedAt - 150) / 800))));
      rings.forEach((ring, i) => {
        const cycle = reduced ? 0.5 : ((time * 0.55 + i / rings.length) % 1);
        ring.scale.setScalar(0.02 + cycle * 0.16);
        (ring.material as THREE.MeshBasicMaterial).opacity = (1 - cycle) * 0.85;
      });
      coreGlow.scale.setScalar(0.1 + Math.sin(time * 2.4) * (reduced ? 0 : 0.015));
    }

    // Fade the arc after arrival.
    if (arc && arc.visible && arcFadeStart && now > arcFadeStart) {
      arcMat.opacity = Math.max(0, 0.95 - (now - arcFadeStart) / 1400);
      if (arcMat.opacity <= 0) arc.visible = false;
    }

    // Clouds drift and city lights twinkle.
    if (!reduced) {
      clouds.rotation.y += dt * 0.012;
      for (const d of dots) {
        (d.sprite.material as THREE.SpriteMaterial).opacity = 0.55 + 0.45 * Math.sin(time * 1.3 + d.phase);
      }
    }

    renderer.render(scene, camera);
    updateOverlay();
  }

  const onVisibility = () => {
    visible = !document.hidden;
    last = performance.now();
  };
  const ro = new ResizeObserver(layout);
  ro.observe(canvas);
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("scroll", onScroll, { passive: true });

  layout();
  onScroll();
  void applyTheme(theme);
  raf = requestAnimationFrame(frame);

  return {
    flyTo,
    setColor,
    setTheme(next) {
      if (next !== theme) void applyTheme(next);
    },
    setReducedMotion(next) {
      reduced = next;
      dirty = true;
    },
    setOverlay(el) {
      overlay = el;
      dirty = true;
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("scroll", onScroll);
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else mat?.dispose();
      });
      cache.forEach((p) => p.then((t) => t.dispose()).catch(() => undefined));
      glow.dispose();
      renderer.dispose();
    },
  };
}
