// PostHog's recorder (rrweb), served from this site so the learner's preview pages can record themselves into
// the session replay (see setPreviewRecorder in @coding-coach/sandbox). Runs before dev and build; the copy is
// not committed, and it always matches the installed posthog-js, so the page's recorder and the frames' agree.
import { copyFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const source = join(dirname(require.resolve('posthog-js')), 'recorder.js');
const target = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'posthog');

mkdirSync(target, { recursive: true });
copyFileSync(source, join(target, 'recorder.js'));
