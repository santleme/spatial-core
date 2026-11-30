import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const stats = JSON.parse(readFileSync("stats.json", "utf8"));
if ((stats.errors ?? []).length > 0) {
  console.error("webpack compilation failed:");
  for (const error of stats.errors) console.error(error.message ?? String(error));
  process.exit(1);
}

const requiredWorkers = ["pose.worker", "hand.worker"];
const missing = requiredWorkers.filter((worker) => {
  const asset = (stats.assets ?? []).find((candidate) =>
    candidate.info?.sourceFilename?.includes(`node_modules/@nevergear/spatial-core/dist/assets/${worker}-`),
  );
  return !asset || !existsSync(join("dist", asset.name));
});

if (missing.length > 0) {
  throw new Error(`webpack did not emit tarball worker assets: ${missing.join(", ")}`);
}

console.log("consumer-webpack: PASS");
