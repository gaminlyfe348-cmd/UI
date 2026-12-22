// Records the cat's exact files, so tests can tell if they ever change.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
export const fingerprint = () => ['cat.js', 'coat.js', 'body.js', 'three.js'].map(f => `${createHash('sha256').update(readFileSync(new URL('../cat/' + f, import.meta.url))).digest('hex')}  ${f}\n`).join('');
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) { writeFileSync(new URL('../cat/cat.lock', import.meta.url), fingerprint()); console.log('Cat locked'); }
