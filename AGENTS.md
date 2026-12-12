<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

---

## Mandatory Project Workflow (Read First Every Time)

At the start of **every** task in this repository, you MUST read:
1. This file (`AGENTS.md`)
2. [md/changes.md](./md/changes.md) — full record of all changes implemented so far
3. [md/security-audit.md](./md/security-audit.md) — latest security audit findings and status

> **Important:** The `md/` folder is listed in `.gitignore` and MUST NEVER be pushed to GitHub. Keep it local only.

### One-command local startup

On every task, check whether the root `start.ps1` still starts the entire project with `.\start.ps1`. Whenever you discover, add, or change a backend or other required local service, update the script in the same task if it no longer covers all startup requirements. Start each service only once, including services already launched by `npm run dev`.

After changing the launcher, verify that the single command starts the frontend and all required local services and that Ctrl+C stops the processes it launched.

### 3-Step Execution Workflow (Run on Every Change)

1. **Step 1 — Record Changes (`md/changes.md`)**
   - Document every feature, fix, refactor, or file change you make in `md/changes.md` with the date and a clear summary.
2. **Step 2 — Security Audit (`md/security-audit.md`)**
   - Audit your changes and affected trust boundaries using the globally installed `security-audit` skill (`C:\Users\talha\.agents\skills\security-audit\SKILL.md`).
   - Update `md/security-audit.md` with any new findings, resolved findings, or verification notes.
3. **Step 3 — Update `README.md` (if needed) & Push to GitHub**
   - Keep `README.md` accurate and promotional when new user-facing features are added.
   - Commit your changes (verifying `md/` is ignored by Git) and push to `origin/main` on GitHub (`git -c http.sslBackend=openssl push origin main` if `schannel` hits a root-cert error on Windows).
