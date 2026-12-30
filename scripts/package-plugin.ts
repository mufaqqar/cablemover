/**
 * Package wordpress/cablemover-core into export/cablemover-core.zip with
 * forward-slash entry names (required by WordPress on Linux hosts).
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const AdmZip = require('adm-zip');

const root = process.cwd();
const sourceDir = path.join(root, 'wordpress', 'cablemover-core');
const outputPath = path.join(root, 'export', 'cablemover-core.zip');

function collectFiles(dir: string, prefix: string): Array<{ disk: string; entry: string }> {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const disk = path.join(dir, entry.name);
    const archiveName = `${prefix}/${entry.name}`;
    return entry.isDirectory()
      ? collectFiles(disk, archiveName)
      : [{ disk, entry: archiveName }];
  });
}

const files = collectFiles(sourceDir, 'cablemover-core');
const zip = new AdmZip();
for (const file of files) {
  zip.addFile(file.entry, fs.readFileSync(file.disk));
}
fs.mkdirSync(path.dirname(outputPath), { recursive: true });
zip.writeZip(outputPath);

const verify = new AdmZip(outputPath);
const names = verify.getEntries().map((entry: { entryName: string }) => entry.entryName);
console.log(`Packaged ${names.length} files to export/cablemover-core.zip`);
for (const name of names) {
  if (name.includes('\\')) {
    throw new Error(`Backslash in zip entry name: ${name}`);
  }
  console.log(`  ${name}`);
}
