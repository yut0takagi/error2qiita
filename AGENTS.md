# Repository Guidelines

## Project Structure & Module Organization
- `src/`: React app source (TypeScript).
  - `components/`: Reusable UI (e.g., `ErrorForm.tsx`).
  - `pages/`: Route-level views (e.g., `Home.tsx`, `Preview.tsx`).
  - `lib/qiita/`: Qiita API client and payload builders.
  - `lib/generation/`: Error analysis and article generation logic.
  - `styles/`, `assets/`: Global styles and static assets.
- `public/`: Static files served as-is.
- `tests/`: Unit/integration tests (mirrors `src` structure).
- `scripts/`: Dev utilities (e.g., content checks).
- `.env.example`: Document required env vars (copy to `.env.local`).

## Build, Test, and Development Commands
- `npm run dev`: Start local dev server with HMR.
- `npm run build`: Production build (outputs to `dist/`).
- `npm run preview`: Serve the built app locally.
- `npm run test`: Run test suite in watch/CI modes.
- `npm run lint` / `npm run format`: Lint and auto-format code.

## Coding Style & Naming Conventions
- TypeScript, 2-space indent, semicolons on, single quotes.
- Components: `PascalCase` filenames and exports (`ErrorForm.tsx`).
- Functions/vars: `camelCase`; constants `UPPER_SNAKE_CASE`.
- Tests: colocate or mirror in `tests/` as `*.test.ts(x)`.
- Tools: ESLint (TypeScript + React rules) and Prettier. Run `npm run lint` before pushing.

## Testing Guidelines
- Framework: Vitest + React Testing Library.
- Aim for >80% critical-path coverage (`lib/` and `pages/`).
- Write tests for: error parsing, article sections, Qiita payloads.
- Example: `tests/lib/qiita/payload.test.ts` validates tags/title/body.

## Commit & Pull Request Guidelines
- Conventional Commits: `feat:`, `fix:`, `docs:`, `chore:`, `refactor:`.
- PRs include: summary, linked issue, screenshots of article preview, and notes on API/UX changes.
- Keep PRs focused; add tests and update docs as needed.

## Security & Configuration Tips
- Qiita API token: `QIITA_TOKEN` (required for posting). Do not commit `.env*`.
- Optional LLM provider keys (e.g., `OPENAI_API_KEY`) live in `.env.local`.
- Respect rate limits; implement retry/backoff in `lib/qiita/client.ts`.
- Sanitize user input; never send secrets to logs.

## Architecture Notes
- Flow: User inputs error code → generation builds 日本語: 問題点/訳/解説/解決策 → preview → post via Qiita API.
- Keep generation pure/deterministic; network calls isolated in `lib/qiita/`.
