// main.ts — hand Prism Reef Patrol in: copy game/ and screenshots/ to the
// output directory and write dossier.json with the kit's buildDossier.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The gate's caps: text_max_bytes shapes the dossier bytes (160 KiB of
// source text); the rest mirror the published game/screenshot limits so a
// local run refuses exactly what the grader would refuse.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function copyEntry(name: string): void {
  const source = join(repoRoot, name);
  if (!existsSync(source)) {
    throw new Error(`main.ts: ${name}/ is missing from the repository`);
  }
  cpSync(source, join(outputDir, name), { recursive: true });
}

function main(): void {
  mkdirSync(outputDir, { recursive: true });
  copyEntry("game");
  copyEntry("screenshots");
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, "dossier.json"), dossier);
  const shots = readdirSync(join(outputDir, "screenshots")).filter((name) => !name.startsWith("."));
  console.log(
    `main.ts: wrote game/, screenshots/ (${shots.length} images: ${shots.sort().join(", ")}) ` +
    `and dossier.json (${dossier.length} bytes) to ${outputDir}`,
  );
}

main();
