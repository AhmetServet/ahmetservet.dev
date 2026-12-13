// Renders public/resume.pdf into page images for the mobile résumé preview
// (most mobile browsers can't show a PDF inside an iframe). Output goes to
// src/assets/generated/ (gitignored) and is regenerated on every build, so it
// never drifts from the PDF. Needs `pdftoppm` (poppler); without it the
// build still succeeds and the page falls back to the PDF links only.
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import sharp from 'sharp';

const pdf = 'public/resume.pdf';
const outDir = 'src/assets/generated/resume';

const probe = spawnSync('pdftoppm', ['-v']);
if (probe.error) {
  console.warn('[resume-preview] pdftoppm not found; skipping résumé page images.');
  process.exit(0);
}

const tmp = mkdtempSync(join(tmpdir(), 'resume-preview-'));
try {
  const result = spawnSync('pdftoppm', ['-png', '-r', '150', pdf, join(tmp, 'page')], { stdio: 'inherit' });
  if (result.status !== 0) throw new Error(`pdftoppm exited with ${result.status}`);
  const pages = readdirSync(tmp)
    .filter(name => name.endsWith('.png'))
    .sort((a, b) => Number(a.match(/(\d+)\.png$/)[1]) - Number(b.match(/(\d+)\.png$/)[1]));
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  for (const [index, name] of pages.entries()) {
    await sharp(join(tmp, name)).flatten({ background: '#ffffff' }).png({ compressionLevel: 9 }).toFile(join(outDir, `page-${index + 1}.png`));
  }
  console.log(`[resume-preview] rendered ${pages.length} page(s).`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
