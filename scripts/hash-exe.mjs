// Calcula el SHA-256 de los instaladores .exe generados por `npm run tauri build`.
// Uso (desde desktop-app/): npm run hash
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";

const dir = resolve(process.cwd(), "src-tauri/target/release/bundle/nsis");
if (!existsSync(dir)) {
  console.error("No encuentro " + dir + "\nPrimero ejecuta: npm run tauri build");
  process.exit(1);
}
const exes = readdirSync(dir).filter((f) => f.toLowerCase().endsWith(".exe"));
if (!exes.length) { console.error("No hay .exe en " + dir); process.exit(1); }
const lines = exes.map((f) => `${createHash("sha256").update(readFileSync(join(dir, f))).digest("hex")}  ${f}`);
writeFileSync(join(dir, "SHA256SUMS.txt"), lines.join("\n") + "\n");
console.log(lines.join("\n"));
console.log("\nGuardado en SHA256SUMS.txt. Pega estas líneas en las notas de la release.");
