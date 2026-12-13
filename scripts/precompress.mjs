// Writes a maximum-level .gz next to every text asset in the build output so
// Nginx can serve it with `gzip_static on` instead of compressing per request.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { constants, gzipSync } from 'node:zlib';

const root = process.argv[2] ?? 'dist';
const extensions = /\.(html|css|js|mjs|json|xml|txt|svg)$/;
let count = 0;

const walk = dir => {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path);
    else if (extensions.test(name) && statSync(path).size >= 1024) {
      writeFileSync(`${path}.gz`, gzipSync(readFileSync(path), { level: constants.Z_BEST_COMPRESSION }));
      count++;
    }
  }
};

walk(root);
console.log(`[precompress] wrote ${count} .gz file(s).`);
