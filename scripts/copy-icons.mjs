// Copies each folder's icons next to its built file (n8n loads `file:qwiktest.svg` from the node's own folder).
import { copyFileSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
for (const dir of ["nodes/Qwiktest", "nodes/QwiktestTrigger", "credentials"]) {
  mkdirSync(join(root, "dist", dir), { recursive: true });
  for (const file of readdirSync(join(root, dir)).filter((name) => name.endsWith(".svg"))) copyFileSync(join(root, dir, file), join(root, "dist", dir, file));
}
