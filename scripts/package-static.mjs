// The same build can run with next start (including /api/health), or as a
// fully static portrait studio on an HTTPS host.
import { cp, mkdir, rm } from "node:fs/promises";

await rm("dist", { force: true, recursive: true });
await mkdir("dist/_next", { recursive: true });
await cp("public", "dist", { recursive: true });
await cp(".next/static", "dist/_next/static", { recursive: true });
await cp(".next/server/app/index.html", "dist/index.html");
