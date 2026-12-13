import { Renderer, Program, Mesh, Triangle } from 'ogl';

// Rendering matches the original React Bits components exactly: device pixel
// ratio up to 2 and a frame on every display refresh. Lowering either visibly
// blurs the grain and makes the motion choppy.
const MAX_DPR = 2;
const CROSSFADE_MS = 700;

const hexToRgb = hex => {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return m ? [1, 2, 3].map(i => parseInt(m[i], 16) / 255) : [1, 1, 1];
};
const toValue = v => (typeof v === 'string' ? hexToRgb(v) : v);
const lerp = (a, b, t) => (Array.isArray(a) ? a.map((x, i) => x + (b[i] - x) * t) : a + (b - a) * t);
const ease = t => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const currentTheme = () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

/**
 * Mounts a full-screen shader into `container`. Returns a handle with
 * `destroy()`, or null when the effect cannot run (e.g. no WebGL 2).
 */
export function createAmbient(container, effect) {
  let renderer;
  try {
    renderer = new Renderer({ webgl: 2, alpha: false, antialias: false, dpr: Math.min(window.devicePixelRatio || 1, MAX_DPR) });
  } catch {
    return null;
  }
  const { gl } = renderer;
  if (!gl || (effect.requiresWebgl2 && !renderer.isWebgl2)) return null;

  const palettes = Object.fromEntries(
    Object.entries(effect.palettes).map(([theme, values]) => [theme, Object.fromEntries(Object.entries(values).map(([k, v]) => [k, toValue(v)]))])
  );
  const uniforms = {};
  for (const [name, value] of Object.entries({ ...effect.uniforms, ...palettes[currentTheme()] })) {
    uniforms[name] = { value: Array.isArray(value) ? [...value] : value };
  }
  uniforms.iResolution = { value: [1, 1] };

  let program;
  try {
    program = new Program(gl, { vertex: effect.vertex, fragment: effect.fragment, uniforms });
  } catch {
    return null;
  }
  const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });
  const canvas = gl.canvas;
  canvas.className = 'ambient-canvas';
  container.append(canvas);

  const setSize = () => {
    const rect = container.getBoundingClientRect();
    renderer.setSize(Math.max(1, Math.floor(rect.width)), Math.max(1, Math.floor(rect.height)));
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    uniforms.iResolution.value = [gl.drawingBufferWidth, gl.drawingBufferHeight];
  };
  const resizeObserver = new ResizeObserver(setSize);
  resizeObserver.observe(container);
  setSize();

  // Theme cross-fade: interpolate palette uniforms instead of jumping.
  let fade = null;
  const startFade = () => {
    const target = palettes[currentTheme()];
    const from = Object.fromEntries(Object.keys(target).map(k => [k, uniforms[k].value]));
    fade = { from, target, start: performance.now() };
  };
  const stepFade = now => {
    if (!fade) return;
    const t = Math.min(1, (now - fade.start) / CROSSFADE_MS);
    for (const key of Object.keys(fade.target)) uniforms[key].value = lerp(fade.from[key], fade.target[key], ease(t));
    if (t === 1) fade = null;
  };
  const themeObserver = new MutationObserver(startFade);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  const t0 = performance.now();
  let raf = 0;
  let drawn = false;
  const frame = now => {
    raf = requestAnimationFrame(frame);
    stepFade(now);
    effect.tick(uniforms, (now - t0) / 1000);
    renderer.render({ scene: mesh });
    if (!drawn) {
      drawn = true;
      container.dataset.ready = 'true';
    }
  };
  const start = () => { if (!raf && !document.hidden) raf = requestAnimationFrame(frame); };
  const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; };
  const onVisibility = () => (document.hidden ? stop() : start());
  document.addEventListener('visibilitychange', onVisibility);

  let destroyed = false;
  const destroy = () => {
    if (destroyed) return;
    destroyed = true;
    stop();
    resizeObserver.disconnect();
    themeObserver.disconnect();
    document.removeEventListener('visibilitychange', onVisibility);
    delete container.dataset.ready;
    canvas.remove();
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  };
  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); destroy(); });

  start();
  return { container, destroy };
}
