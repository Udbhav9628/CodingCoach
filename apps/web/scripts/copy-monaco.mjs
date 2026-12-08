// Serves the editor (Monaco) from this site instead of a public CDN: a slow or blocked CDN left the
// editor on "Loading…" for good. Runs before dev and build; the copy is not committed.
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const pkgDir = dirname(require.resolve('monaco-editor/package.json'));
const { version } = JSON.parse(readFileSync(join(pkgDir, 'package.json'), 'utf8'));
const target = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'monaco', 'vs');
const stamp = join(target, '.version');

if (existsSync(stamp) && readFileSync(stamp, 'utf8') === version) process.exit(0);

rmSync(target, { recursive: true, force: true });
cpSync(join(pkgDir, 'min', 'vs'), target, { recursive: true });
writeFileSync(stamp, version);
console.log(`Copied Monaco ${version} to public/monaco/vs`);
