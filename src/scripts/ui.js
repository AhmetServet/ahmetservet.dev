// Page behaviors. This module runs once; everything that touches page DOM
// re-initializes on `astro:page-load`, which fires on the first load and
// after every ClientRouter navigation.
const root = document.documentElement;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* Theme toggle ---------------------------------------------------------- */
const syncThemeButton = () => {
  document.querySelector('#theme-toggle')?.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
};
new MutationObserver(syncThemeButton).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

document.addEventListener('click', event => {
  if (!event.target.closest?.('#theme-toggle')) return;
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  // Picking the theme the OS already uses clears the saved choice, so the
  // site goes back to following the system setting.
  window.__theme.save(next === window.__theme.system() ? null : next);
  const update = () => window.__theme.set(next);
  if (document.startViewTransition && !reducedMotion.matches) document.startViewTransition(update);
  else update();
});

/* Copy email ------------------------------------------------------------ */
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const field = Object.assign(document.createElement('textarea'), { value: text });
    field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;opacity:0';
    document.body.append(field);
    field.select();
    const ok = document.execCommand('copy');
    field.remove();
    return ok;
  }
}

function initCopyEmail() {
  for (const button of document.querySelectorAll('.copy-email')) {
    button.hidden = false;
    if (button.dataset.bound) continue;
    button.dataset.bound = 'true';
    const label = button.querySelector('.copy-label');
    const status = button.parentElement.querySelector('.copy-status');
    let timer;
    button.addEventListener('click', async () => {
      if (!(await copyText(button.dataset.email))) return;
      label.textContent = button.dataset.copied;
      status.textContent = button.dataset.copied;
      clearTimeout(timer);
      timer = setTimeout(() => {
        label.textContent = button.dataset.copy;
        status.textContent = '';
      }, 2000);
    });
  }
}

/* Image zoom ------------------------------------------------------------ */
let lightbox;
function getLightbox(closeLabel) {
  if (lightbox?.isConnected) return lightbox;
  lightbox = document.createElement('dialog');
  lightbox.className = 'lightbox';
  lightbox.innerHTML = '<button type="button" class="lightbox-close"></button><img alt="" decoding="async">';
  lightbox.querySelector('button').setAttribute('aria-label', closeLabel);
  lightbox.addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('close', () => root.classList.remove('has-lightbox'));
  document.body.append(lightbox);
  return lightbox;
}

function initZoom() {
  const prose = document.querySelector('.article-prose');
  if (!prose) return;
  for (const image of prose.querySelectorAll('img[data-zoomable]')) {
    if (image.dataset.zoomBound) continue;
    image.dataset.zoomBound = 'true';
    image.tabIndex = 0;
    image.setAttribute('role', 'button');
    image.setAttribute('aria-label', `${prose.dataset.enlarge}: ${image.alt}`);
    image.setAttribute('aria-haspopup', 'dialog');
    const open = () => {
      const dialog = getLightbox(prose.dataset.close);
      const large = dialog.querySelector('img');
      large.src = image.dataset.full || image.currentSrc || image.src;
      large.alt = image.alt;
      root.classList.add('has-lightbox');
      dialog.showModal();
    };
    image.addEventListener('click', open);
    image.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      open();
    });
  }
}

/* Résumé viewer --------------------------------------------------------- */
// The inline PDF viewer only loads where it is shown (desktop). Phones get
// page images instead, since most mobile browsers can't render PDFs inline.
function initResumeViewer() {
  const frame = document.querySelector('.resume-viewer iframe[data-src]');
  if (frame && !frame.getAttribute('src') && getComputedStyle(frame.parentElement).display !== 'none') {
    frame.src = frame.dataset.src;
  }
}
window.matchMedia('(min-width: 681px) and (pointer: fine)').addEventListener('change', initResumeViewer);

document.addEventListener('astro:page-load', () => {
  syncThemeButton();
  initCopyEmail();
  initZoom();
  initResumeViewer();
});
