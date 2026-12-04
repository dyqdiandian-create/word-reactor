/*
 * vendor/makefun-game.ts — make.fun dossier builder (buildDossier).
 *
 * Role in this repository: main.ts copies game/ and screenshots/ into
 * the output directory and then calls buildDossier(outputDir), which
 * inventories those files and writes dossier.json next to them. The
 * dossier is the machine-readable outline of the entry: for every file
 * it records the path, byte size, SHA-256 digest and — for text files —
 * the file's leading declaration (its opening comment block or first
 * line), so a reviewer can see what each file is without opening it.
 * PNG screenshots additionally report their pixel dimensions.
 *
 * Provenance: this is a clean-room local implementation of the starter
 * contract (a single exported buildDossier function). The official
 * make.fun starter file was not publicly retrievable when this entry
 * was built; drop the official vendor/makefun-game.ts in here as a
 * replacement — main.ts only depends on the buildDossier signature.
 *
 * Node >= 22, standard library only, no network access.
 */

const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

interface DossierEntry {
  path: string;
  bytes: number;
  sha256: string;
  declaration: string | null;
  width?: number;
  height?: number;
}

interface Dossier {
  format: string;
  version: number;
  generatedAt: string;
  files: DossierEntry[];
  screenshots: DossierEntry[];
  totals: { files: number; bytes: number };
}

const TEXT_EXT = new Set([
  ".html", ".css", ".js", ".ts", ".md", ".json", ".txt", ".xml", ".svg",
]);

/** Extract a file's leading declaration: its opening comment block
 *  (/* ... *\/, <!-- ... -->, or a run of // lines) or its first line. */
function leadingDeclaration(text: string): string {
  const head = text.slice(0, 4096);
  let decl = "";
  if (head.startsWith("/*")) {
    const end = head.indexOf("*/");
    decl = end >= 0 ? head.slice(0, end + 2) : head;
  } else if (head.startsWith("<!--")) {
    const end = head.indexOf("-->");
    decl = end >= 0 ? head.slice(0, end + 3) : head;
  } else if (/^<!DOCTYPE/i.test(head)) {
    // HTML: the doctype plus the file's opening comment block, if any.
    const firstLine = head.split("\n")[0] || "";
    const cStart = head.indexOf("<!--");
    if (cStart >= 0 && cStart < 200) {
      const cEnd = head.indexOf("-->", cStart);
      decl = firstLine + " " + head.slice(cStart, cEnd >= 0 ? cEnd + 3 : undefined);
    } else {
      decl = firstLine;
    }
  } else if (head.startsWith("//")) {
    const lines = head.split("\n");
    const taken: string[] = [];
    for (const line of lines) {
      if (line.startsWith("//")) taken.push(line);
      else break;
    }
    decl = taken.join("\n");
  } else {
    decl = head.split("\n")[0] || "";
  }
  decl = decl.replace(/\s+/g, " ").trim();
  return decl.length > 300 ? decl.slice(0, 297) + "..." : decl;
}

/** PNG pixel size from the IHDR chunk (bytes 16..24), or null. */
function pngSize(buf: Buffer): { width: number; height: number } | null {
  if (buf.length < 24) return null;
  const sig = "89504e470d0a1a0a";
  if (buf.subarray(0, 8).toString("hex") !== sig) return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

function inventory(rootDir: string, sub: string): DossierEntry[] {
  const base = path.join(rootDir, sub);
  const entries: DossierEntry[] = [];
  if (!fs.existsSync(base)) return entries;
  const walk = (dir: string): void => {
    for (const name of fs.readdirSync(dir).sort()) {
      const full = path.join(dir, name);
      const stat = fs.statSync(full);
      if (stat.isDirectory()) {
        walk(full);
      } else if (stat.isFile()) {
        const buf = fs.readFileSync(full);
        const rel = path.relative(rootDir, full).split(path.sep).join("/");
        const entry: DossierEntry = {
          path: rel,
          bytes: buf.length,
          sha256: crypto.createHash("sha256").update(buf).digest("hex"),
          declaration: null,
        };
        const ext = path.extname(name).toLowerCase();
        if (TEXT_EXT.has(ext)) {
          entry.declaration = leadingDeclaration(buf.toString("utf8"));
        } else if (ext === ".png") {
          const size = pngSize(buf);
          if (size) {
            entry.width = size.width;
            entry.height = size.height;
          }
        }
        entries.push(entry);
      }
    }
  };
  walk(base);
  entries.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  return entries;
}

/**
 * Inventory <outputDir>/game and <outputDir>/screenshots and write the
 * manifest to <outputDir>/dossier.json. Returns the dossier object.
 */
function buildDossier(outputDir: string): Dossier {
  const files = inventory(outputDir, "game");
  const screenshots = inventory(outputDir, "screenshots");
  const all = files.concat(screenshots);
  const dossier: Dossier = {
    format: "makefun-dossier",
    version: 1,
    generatedAt: new Date().toISOString(),
    files,
    screenshots,
    totals: {
      files: all.length,
      bytes: all.reduce((sum, e) => sum + e.bytes, 0),
    },
  };
  fs.writeFileSync(
    path.join(outputDir, "dossier.json"),
    JSON.stringify(dossier, null, 2) + "\n",
    "utf8"
  );
  return dossier;
}

module.exports = { buildDossier };
