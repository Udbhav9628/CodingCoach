# Coding Coach

**An AI coach that teaches beginners web development by building a real app with them, inside a real code editor.**

Live: [codingcoach.dev](https://codingcoach.dev)

![Coding Coach: the coach pointing at a bug in the learner's code](apps/web/public/og-coach-finds-bug.jpg)

Most beginners learn from YouTube videos they can follow but not reproduce, or from a chatbot that hands them the answer. Coding Coach combines the two: an AI coach that **types the code into a real editor while it explains it**, then hands over the keyboard, watches the learner build, and reviews their work like a teacher sitting beside them.

Learners build **QuizMe**, a notes-to-quiz app for college students, one piece per lesson, moving from HTML to CSS to JavaScript.

---

## What it does

- **Coach-led lessons in a live workspace.** The coach creates files, types code, and the preview updates in real time, with a synced voice-over, captions and a video-style timeline. A pointer moves across the editor and the running page as the coach talks.
- **Real code, real preview.** Learners edit `index.html`, `styles.css` and `script.js` in a Monaco editor. Their code runs in a sandboxed iframe with its own console and error reporting. Nothing on screen is faked.
- **AI code review on Submit.** The model compares the learner's files and rendered page against the goal, then walks them through what is missing, step by step. It gives hints first and the answer only when the learner is really stuck.
- **"Stuck? Ask me" help that knows the context.** Every question carries the learner's current files, the rendered page, console errors, and a diff of what changed since the coach last looked, so the help is about their code and not generic.
- **Code-to-page linking.** Hover a line of HTML, a CSS rule or a JS variable and the elements it affects light up in the preview. The map is built from the learner's own code by parsing it.
- **Guided product tour.** An interactive walkthrough of the finished app, with animated scenes made in Remotion, shows learners what they are building before lesson 1.

## Tech stack

| Area      | Tools                                                                           |
| --------- | ------------------------------------------------------------------------------- |
| Frontend  | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Framer Motion    |
| Editor    | Monaco Editor, sandboxed iframe runtime, Acorn (JS parsing for code mapping)    |
| AI        | Vercel AI SDK, OpenAI (structured output in strict mode), Zod validation        |
| Backend   | Next.js route handlers, Supabase (Postgres, Auth), Google One Tap sign-in       |
| Animation | Remotion (in-app animated scenes), synced voice-over audio                      |
| Analytics | PostHog (product analytics, session replay that includes the sandboxed iframes) |
| Tooling   | Turborepo, Yarn workspaces, Vitest, ESLint, Prettier, Husky + lint-staged       |

## Engineering highlights

- **Monorepo with strict layering.** Eight internal packages (`ui`, `sandbox`, `content`, `ai`, `coach`, `workspace`, `data`, `analytics`) with dependencies that only flow one way, each exposing a single public entry point. About 25k lines of TypeScript.
- **Reliable AI output.** Every model call goes through one typed function that requests structured JSON, validates it with Zod, and fails gracefully. The server checks that every place the AI points to really exists (a line in the file, text on the page) before the UI shows it.
- **Prompts and keys stay on the server.** API keys, prompts and learner context are built only in server code. The AI endpoint refuses unauthenticated requests, and sign-in is asked for only at the moment a feature calls the model, so the rest of the product stays open.
- **Prompt caching by design.** The shared system prompt, the feature's instructions and the lesson facts are sent first and in a fixed order, so they can be cached across calls to cut cost and latency.
- **Scripted tour engine.** Lessons are written as data (typed steps: create a file, type text, wrap a tag pair, wait for the learner to act, point at part of a line). One player runs them all, so a new lesson needs no new UI code.
- **Content tested like code.** Vitest checks every lesson against its own files: each pointer lands on a line that exists at that step, cue words come in order, the hand-over never gives away the answer, and the lesson's goal matches the real app screen.
- **Design system.** All colours, type, spacing and radii are tokens, documented in [`docs/design-system.md`](docs/design-system.md).

## How it works

```mermaid
flowchart LR
    Learner["Learner's browser<br/>Monaco editor + tour player"]
    Preview["Preview iframe<br/>sandboxed runtime"]
    Google["Google One Tap"]

    Learner -- "HTML / CSS / JS" --> Preview
    Preview -- "postMessage: console,<br/>errors, element positions" --> Learner

    Learner -- "sign in<br/>(only before an AI call)" --> Google
    Google -- "ID token" --> Auth[("Supabase Auth")]

    Learner -- "files + rendered page +<br/>errors + diff since last turn" --> Coach[/"api/ai/coach-help<br/>api/ai/submit-review"/]
    Coach -- "session check" --> Auth
    Coach -- "cached prompt + lesson facts<br/>structured output" --> LLM["OpenAI<br/>GPT"]
    LLM -- "JSON, validated with Zod" --> Coach
    Coach -- "NDJSON stream: one step per line,<br/>each line HMAC-signed" --> Learner

    Learner -- "signed line" --> Speech[/"api/ai/speech"/]
    Speech -- "verify signature" --> TTS["OpenAI TTS"]
    TTS -- "streamed mp3" --> Learner

    Script["tour-voice script<br/>(build time)"] -- "TTS + Whisper<br/>word timestamps" --> Clips[("Voice clips +<br/>cue manifest")]
    Clips -- "scripted lessons" --> Learner

    Learner -- "lesson passed" --> DB[("Supabase Postgres<br/>progress")]
    Learner -- "events + session replay" --> Ingest[/"/ingest proxy"/] --> PostHog["PostHog"]
```

1. **Scripted lessons.** Each lesson is a typed script in `packages/content`. The tour player types the coach's code into the editor and the iframe re-renders it. Voice clips are made ahead of time, and Whisper word timestamps make each cue fire on the word it names.
2. **The learner builds.** Their code runs in a sandboxed iframe. An injected runtime sends console output, errors and element positions back to the editor, which uses them to draw the pointer and the hover rings.
3. **Help and Submit.** The browser sends the files, the rendered page, any errors and a diff of what changed. The server checks the Supabase session, builds the prompt with a cacheable prefix, and asks the model for structured output, which it validates with Zod. Replies stream back one step at a time, so the coach starts talking before the whole answer is written.
4. **Live voice.** Each streamed step carries an HMAC signature. The speech endpoint only voices signed lines, so nobody can use the API key to turn arbitrary text into speech.

## Architecture

```text
apps/web            Next.js app: routes, API endpoint, auth wiring
packages/
  ui                buttons, icons, motion constants
  sandbox           preview runtime injected into the iframe (console, errors, element positions)
  content           lessons, tour scripts, the QuizMe app's screens, lesson tests
  ai                model calls, prompts, response schemas (server only)
  coach             tour player, pointer, help and review UI, floating coach and timeline
  workspace         editor, preview, file state, submit flow
  data              Supabase client, auth, saved progress
  analytics         typed PostHog events (browser and server)
```

Dependencies run in one direction: `ui / sandbox / analytics → content → ai → coach → workspace → apps/web`.

## Run it locally

```bash
yarn install
yarn dev        # http://localhost:3000
```

```bash
yarn build
yarn typecheck
yarn lint
yarn test
```

Copy `apps/web/.env.example` to `apps/web/.env.local` and fill it in:

| Variable                                                    | What it's for                                                |
| ----------------------------------------------------------- | ------------------------------------------------------------ |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Sign-in and saved progress                                   |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID`                              | Google sign-in (the client Supabase's Google provider lists) |
| `LLM_KEY`                                                   | OpenAI key, used only on the server (`packages/ai`)          |
| `MODEL_NAME`                                                | Model name (defaults to `gpt-4o`)                            |
| `MODEL_REASONING_EFFORT`                                    | Optional, reasoning models only (e.g. `none`)                |
| `NEXT_PUBLIC_POSTHOG_TOKEN`, `NEXT_PUBLIC_POSTHOG_HOST`     | Analytics (off in development)                               |

## Status

Three lessons are live (HTML tags, HTML forms, CSS rules and classes), along with the guided tour of the finished app. The roadmap continues through CSS layout and JavaScript to the first capstone, a working quiz form, and later to a full-stack version of QuizMe.
