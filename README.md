# CodingCoach

A beginner-first platform that teaches JavaScript as the on-ramp to React: the learner works in a real project, and concepts are taught just in time.

- Layout: `apps/web` (the Next.js app) and `packages/*` (shared code, see CLAUDE.md)
- Conventions for working in this repo: [`CLAUDE.md`](CLAUDE.md)

## Running it

```bash
yarn install
yarn dev      # http://localhost:34007
yarn build
yarn typecheck
yarn lint
```

`apps/web/.env.local` needs:

| Variable                                                    | What it's for                                       |
| ----------------------------------------------------------- | --------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Sign-in and saved progress                          |
| `LLM_KEY`                                                   | OpenAI key, used only on the server (`packages/ai`) |
| `MODEL_NAME`                                                | Model name (defaults to `gpt-4o`)                   |
| `MODEL_REASONING_EFFORT`                                    | Optional, reasoning models only (e.g. `none`)       |
| `NEXT_PUBLIC_POSTHOG_TOKEN`, `NEXT_PUBLIC_POSTHOG_HOST`     | Analytics (off in development)                      |
