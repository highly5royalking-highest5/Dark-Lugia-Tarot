import { copyFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const source = resolve(root, "assets/data/diablo-sanctuary-tarot.json");
const targetDirectory = resolve(root, "android/app/src/main/assets");
await mkdir(targetDirectory, { recursive: true });
await copyFile(source, resolve(targetDirectory, "diablo-sanctuary-tarot.json"));
