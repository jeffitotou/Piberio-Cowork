// Prepara (y opcionalmente publica) una nueva versión con actualización automática.
// Uso (desde desktop-app/):
//   npm run release            -> compila, firma y genera latest.json en desktop-app/release/
//   npm run release:publish    -> lo anterior + sube todo a GitHub Releases (necesita `gh`)
//   npm run release -- 1.2.0   -> además cambia el número de versión a 1.2.0
import { execSync, spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

const root = process.cwd(); // desktop-app/
const args = process.argv.slice(2);
const publish = args.includes("--publish");
const newVersion = args.find((a) => /^\d+\.\d+\.\d+$/.test(a));
const fail = (m) => { console.error("\n✖ " + m); process.exit(1); };
const readJson = (p) => JSON.parse(readFileSync(p, "utf8"));
const writeJson = (p, o) => writeFileSync(p, JSON.stringify(o, null, 2) + "\n");

// 1) Versión: package.json manda; se copia a tauri.conf.json y Cargo.toml
const pkgPath = join(root, "package.json");
const confPath = join(root, "src-tauri/tauri.conf.json");
const cargoPath = join(root, "src-tauri/Cargo.toml");
const pkg = readJson(pkgPath);
if (newVersion) { pkg.version = newVersion; writeJson(pkgPath, pkg); }
const version = pkg.version;
const conf = readJson(confPath);
conf.version = version; writeJson(confPath, conf);
writeFileSync(cargoPath, readFileSync(cargoPath, "utf8").replace(/^version = ".*"$/m, `version = "${version}"`));
console.log(`Versión: ${version}`);

// 2) Comprobaciones
const upd = conf.plugins?.updater;
if (!upd || /PEGAR/.test(upd.pubkey)) fail("Falta la clave pública en src-tauri/tauri.conf.json (plugins.updater.pubkey).");
const m = /github\.com\/([^/]+)\/([^/]+)\/releases/.exec(upd.endpoints[0]);
if (!m) fail("El endpoint de tauri.conf.json debe ser una URL de GitHub Releases.");
const [, owner, repo] = m;
const keyPath = process.env.TAURI_SIGNING_PRIVATE_KEY_PATH || join(homedir(), ".tauri", "aisync.key");
if (!existsSync(keyPath)) fail(`No encuentro la clave privada en ${keyPath}. Genérala una vez con: npx tauri signer generate -w "${keyPath}"`);
const notesPath = join(root, "RELEASE_NOTES.md");
const notes = existsSync(notesPath) ? readFileSync(notesPath, "utf8").trim() : "";
if (!notes) fail("Escribe las novedades de esta versión en desktop-app/RELEASE_NOTES.md");

// 3) Compilar y firmar
const env = { ...process.env, TAURI_SIGNING_PRIVATE_KEY: readFileSync(keyPath, "utf8"), TAURI_SIGNING_PRIVATE_KEY_PASSWORD: process.env.TAURI_SIGNING_PRIVATE_KEY_PASSWORD ?? "" };
console.log("Compilando y firmando (tarda unos minutos)…");
const b = spawnSync("npm", ["run", "tauri", "build", "--", "--bundles", "nsis"], { cwd: root, env, stdio: "inherit", shell: true });
if (b.status !== 0) fail("La compilación falló.");

// 4) Reunir archivos (nombre sin espacios: GitHub los cambia por puntos)
const nsis = join(root, "src-tauri/target/release/bundle/nsis");
const exe = readdirSync(nsis).find((f) => f.endsWith(`_${version}_x64-setup.exe`));
if (!exe || !existsSync(join(nsis, exe + ".sig"))) fail(`No encuentro el instalador ${version} firmado en ${nsis}`);
const out = join(root, "release");
rmSync(out, { recursive: true, force: true }); mkdirSync(out);
const exeName = exe.replace(/ /g, "-");
copyFileSync(join(nsis, exe), join(out, exeName));
const signature = readFileSync(join(nsis, exe + ".sig"), "utf8").trim();
const latest = {
  version, notes, pub_date: new Date().toISOString(),
  platforms: { "windows-x86_64": { signature, url: `https://github.com/${owner}/${repo}/releases/download/v${version}/${exeName}` } },
};
writeJson(join(out, "latest.json"), latest);
console.log(`\n✔ Listo en ${out}\n  - ${exeName}\n  - latest.json`);

// 5) Publicar
if (!publish) {
  console.log(`\nPara publicarla: npm run release:publish   (o sube esos 2 archivos a una release "v${version}" en github.com/${owner}/${repo})`);
  process.exit(0);
}
try { execSync("gh --version", { stdio: "ignore" }); } catch { fail("Falta GitHub CLI (gh). Instálalo o sube los 2 archivos a mano."); }
const r = spawnSync("gh", ["release", "create", `v${version}`, join(out, exeName), join(out, "latest.json"), "--repo", `${owner}/${repo}`, "--title", `v${version}`, "--notes-file", notesPath], { stdio: "inherit" });
if (r.status !== 0) fail("No se pudo crear la release en GitHub.");
console.log(`\n✔ Publicada: https://github.com/${owner}/${repo}/releases/tag/v${version}`);
