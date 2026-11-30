/**
 * No-bundler consumption: install the packed tarball into a scratch consumer and verify the
 * static browser contract — plain ESM entry plus worker assets reachable relative to dist/.
 * No bundler rewrites anything in this consumption mode.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const run = (command, args, cwd) => execFileSync(command, args, { cwd, encoding: "utf8" }).trim();
const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const packOutput = run("npm", ["pack", "--json"], repoRoot);
const tarball = JSON.parse(packOutput)[0].filename;
const tarballPath = join(repoRoot, tarball);
const scratch = mkdtempSync(join(tmpdir(), "spatial-core-no-bundler-"));

try {
  writeFileSync(join(scratch, "package.json"), JSON.stringify({ name: "no-bundler-consumer", type: "module" }));
  run("npm", ["install", "--no-save", "--ignore-scripts", tarballPath], scratch);

  const packageRoot = join(scratch, "node_modules", "@nevergear", "spatial-core");
  const distIndex = readFileSync(join(packageRoot, "dist", "index.js"), "utf8");

  // The import entry must be a plain relative-resolution ESM file with no bundler magic.
  if (!distIndex.includes("export")) throw new Error("dist/index.js has no exports");

  // Worker references must be relative URLs resolvable from dist/index.js — never absolute,
  // never bare specifiers, since a browser importmap world has no resolver for those.
  const refs = [...distIndex.matchAll(/new URL\(["']([^"']+)["']/g)].map((m) => m[1]).filter((r) => r.includes("worker"));
  if (refs.length < 2) throw new Error("expected at least two worker asset references");
  for (const ref of new Set(refs)) {
    if (ref.startsWith("/") || ref.includes("://")) throw new Error(`worker reference is not relative: ${ref}`);
    if (!existsSync(join(packageRoot, "dist", ref))) throw new Error(`worker asset unreachable: ${ref}`);
  }
  console.log("consumer-no-bundler: PASS");
} finally {
  rmSync(scratch, { recursive: true, force: true });
  rmSync(tarballPath, { force: true });
}
