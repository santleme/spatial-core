import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const checker = fileURLToPath(new URL("../examples/consumer-webpack/check-output.mjs", import.meta.url));

const workerAsset = (worker: string, output: string) => ({
  name: output,
  info: { sourceFilename: `node_modules/@nevergear/spatial-core/dist/assets/${worker}-hash.js` },
});

function runChecker(stats: unknown, emittedFiles: string[] = []) {
  const cwd = mkdtempSync(join(tmpdir(), "webpack-check-test-"));
  try {
    mkdirSync(join(cwd, "dist"));
    writeFileSync(join(cwd, "stats.json"), JSON.stringify(stats));
    for (const file of emittedFiles) writeFileSync(join(cwd, "dist", file), "");
    return spawnSync(process.execPath, [checker], { cwd, encoding: "utf8" });
  } finally {
    rmSync(cwd, { recursive: true, force: true });
  }
}

describe("consumer webpack output checker", () => {
  it("passes when both provider workers are emitted from the installed tarball", () => {
    const result = runChecker(
      { assets: [workerAsset("pose.worker", "pose.js"), workerAsset("hand.worker", "hand.js")] },
      ["pose.js", "hand.js"],
    );
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("consumer-webpack: PASS");
  });

  it("fails when either provider worker is missing", () => {
    const result = runChecker({ assets: [workerAsset("pose.worker", "pose.js")] }, ["pose.js"]);
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("hand.worker");
  });

  it("prints compilation errors before worker validation", () => {
    const result = runChecker(
      {
        errors: [{ message: "Module not found: broken import" }],
        assets: [workerAsset("pose.worker", "pose.js"), workerAsset("hand.worker", "hand.js")],
      },
      ["pose.js", "hand.js"],
    );
    expect(result.status).toBe(1);
    expect(result.stderr).toContain("webpack compilation failed");
    expect(result.stderr).toContain("Module not found: broken import");
    expect(result.stdout).not.toContain("consumer-webpack: PASS");
  });
});
