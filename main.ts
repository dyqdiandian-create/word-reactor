/*
 * main.ts — Word Reactor entry packager for make.fun.
 *
 * Role: the single runnable entry point of this repository. With no
 * network access and only the Node standard library it:
 *   1. copies the static game (game/) and the screenshot set
 *      (screenshots/) from this repository into the output directory
 *      (default /output, override with the OUTPUT_DIR env var), and
 *   2. calls buildDossier from vendor/makefun-game.ts to inventory the
 *      copied files and write dossier.json beside them.
 *
 * Run it with Node >= 22 (type stripping handles the .ts sources):
 *   node main.ts
 */

const fs = require("node:fs");
const path = require("node:path");

const { buildDossier } = require("./vendor/makefun-game.ts");

function main(): void {
  const projectRoot = __dirname;
  const outputDir = process.env.OUTPUT_DIR || "/output";
  const started = Date.now();

  fs.mkdirSync(outputDir, { recursive: true });
  for (const sub of ["game", "screenshots"]) {
    const src = path.join(projectRoot, sub);
    const dest = path.join(outputDir, sub);
    if (!fs.existsSync(src)) {
      throw new Error("missing source directory: " + src);
    }
    fs.rmSync(dest, { recursive: true, force: true });
    fs.cpSync(src, dest, { recursive: true });
    console.log("copied " + sub + "/ -> " + dest);
  }

  const dossier = buildDossier(outputDir);
  console.log(
    "dossier.json written: " +
      dossier.totals.files +
      " files, " +
      dossier.totals.bytes +
      " bytes, in " +
      (Date.now() - started) +
      "ms"
  );
}

try {
  main();
} catch (err) {
  console.error("main.ts failed:", err instanceof Error ? err.message : err);
  process.exitCode = 1;
}
