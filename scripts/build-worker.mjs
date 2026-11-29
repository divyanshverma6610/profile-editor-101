import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

async function files(dir, prefix = "") {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(entries.map(entry => {
    const name = prefix + entry.name;
    return entry.isDirectory() ? files(path.join(dir, entry.name), name + "/") : name;
  }));
  return nested.flat();
}

export async function buildWorker(distDir) {
  const staticRoot = path.join(distDir, "static");
  const publicFiles = (await files("public")).filter(name => name !== "sw.js");
  const staticFiles = (await files(staticRoot)).filter(name => /\.(?:js|css|woff2?)$/.test(name));
  const urls = ["/", ...publicFiles.map(name => "/" + name), ...staticFiles.map(name => "/_next/static/" + name)].sort();
  const hash = createHash("sha256").update(JSON.stringify(urls));
  for (const file of publicFiles.sort()) hash.update(await readFile(path.join("public", file)));
  const template = await readFile("scripts/service-worker.template.js", "utf8");
  const version = hash.update(template).digest("hex").slice(0, 18);
  const worker = template.replace("__BUILD_VERSION__", JSON.stringify(version)).replace("__ASSET_PATHS__", JSON.stringify(urls));
  await writeFile("public/sw.js", worker);
}
