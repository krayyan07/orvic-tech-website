# Project instructions

<!-- BEGIN PROJECT MEMORY PROTOCOL -->
## Durable project memory

- Use the Orvic Tech Website vault registered in `../Knowledge Base/Index/Project Index.md`. Begin with its Home and Current State notes.
- Read linked vault notes, `PRODUCT.md`, and `DESIGN.md` as needed.
- The user's latest instructions, current source code, tests, and tool output override stale memory.
- After meaningful work, update only affected durable-memory files with concise, verified information.
- Mark replaced decisions as superseded and link their replacements; do not silently erase history.
- Do not store raw chats, chain-of-thought, temporary logs, guesses, generated filler, passwords, keys, tokens, or other secrets.
- Do not update memory after a read-only question unless it establishes a new durable project fact.
- Mention significant memory updates in the final handoff.
<!-- END PROJECT MEMORY PROTOCOL -->

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
