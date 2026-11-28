// FamilyWallet v5 entrypoint: hands the site in to make.fun.
// Copies app/ and screenshots/ beside this file into the output
// directory and writes output dossier.json with buildDossier from
// vendor/makefun-frontend.ts. The output directory is created with a
// recursive mkdir and only ever written into, never removed: the grader
// mounts it and runs this program as an unprivileged user, and deleting
// a mounted directory fails the whole grade. The run is deterministic:
// the same input files always produce the same dossier bytes.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const root = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(root, 'app'), join(out, 'app'), { recursive: true });
cpSync(join(root, 'screenshots'), join(out, 'screenshots'), { recursive: true });

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
  app_path_max_bytes: 1000,
});
// Write the dossier last, after app/ and screenshots/ are in place,
// so a failed copy never leaves a stale dossier behind.
writeFileSync(join(out, 'dossier.json'), dossier);
