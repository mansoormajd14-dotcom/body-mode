import { copyFile, mkdir, readdir } from 'node:fs/promises';
import { extname } from 'node:path';

const assets = new Set(['.html', '.css', '.js', '.png', '.svg', '.webmanifest']);
const root = new URL('./', import.meta.url);
const output = new URL('./public-site/', root);
await mkdir(new URL('./ai-coach/', output), { recursive: true });
for (const entry of await readdir(root, { withFileTypes: true })) {
  if (entry.isFile() && assets.has(extname(entry.name))) {
    await copyFile(new URL(entry.name, root), new URL(entry.name, output));
  }
}
await copyFile(new URL('ai-coach/ai.html', root), new URL('ai-coach/ai.html', output));
