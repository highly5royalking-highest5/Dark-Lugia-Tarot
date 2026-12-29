import { spawnSync } from "node:child_process";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

async function listJavaScriptFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(entries.map(async entry => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return listJavaScriptFiles(path);
    return /\.(?:c|m)?js$/i.test(entry.name) ? [path] : [];
  }));
  return files.flat();
}

function checkSyntax(source, label) {
  const result = spawnSync(process.execPath, ["--check", "--input-type=module"], {
    encoding: "utf8",
    input: source
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new SyntaxError(`${label}:\n${result.stderr || result.stdout}`);
  }
}

const sourceFiles = (await Promise.all(["src", "test", "scripts"].map(listJavaScriptFiles)))
  .flat()
  .sort();
for (const file of sourceFiles) {
  checkSyntax(await readFile(file, "utf8"), file);
}

const html = await readFile("index.html", "utf8");
const inlineScripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
if (inlineScripts.length === 0) throw new Error("No inline scripts found in index.html.");
for (const [index, match] of inlineScripts.entries()) {
  checkSyntax(match[1], `index.html inline script ${index + 1}`);
}

console.log(`Syntax checked ${sourceFiles.length} JavaScript files and ${inlineScripts.length} index.html scripts.`);
