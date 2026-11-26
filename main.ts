/* main.ts — entrypoint. One job: hand the site in.
   Copies app/ and screenshots/ from this repository into the output directory
   and writes dossier.json there with buildDossier from vendor/makefun-frontend.ts.
   Every write goes under MAKEFUN_OUTPUT_DIR (or the working directory when the
   variable is unset). Nothing is ever written beside this script or into the repo. */

import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || process.cwd();

const appDir = join(repoRoot, "app");
const shotsDir = join(repoRoot, "screenshots");
const outAppDir = join(outDir, "app");
const outShotsDir = join(outDir, "screenshots");

rmSync(outAppDir, { recursive: true, force: true });
rmSync(outShotsDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

cpSync(appDir, outAppDir, { recursive: true });
cpSync(shotsDir, outShotsDir, { recursive: true });

const dossier = await buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 }
});
writeFileSync(join(outDir, "dossier.json"), dossier);
