import { createAmbient } from './engine.js';

// One background instance lives for the whole session. The container is
// persisted across ClientRouter navigations, so the WebGL context survives
// page changes instead of being rebuilt on every visit.
let active = null;
let mounting = false;

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const currentContainer = () => {
  const container = document.querySelector('.ambient-background');
  return container && container.dataset.static !== 'true' && !reducedMotion.matches ? container : null;
};

async function mount() {
  const container = currentContainer();
  if (!container || active || mounting) return;
  mounting = true;
  try {
    const effect = container.dataset.variant === 'silk'
      ? (await import('./silk.js')).default
      : (await import('./grainient.js')).default;
    if (container === currentContainer() && !active) active = createAmbient(container, effect);
  } finally {
    mounting = false;
  }
}

function sync() {
  const container = currentContainer();
  if (active && active.container !== container) {
    active.destroy();
    active = null;
  }
  if (container && !active) mount();
}

document.addEventListener('astro:page-load', sync);
reducedMotion.addEventListener('change', sync);
