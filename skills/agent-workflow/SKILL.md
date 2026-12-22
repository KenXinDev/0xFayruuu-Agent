---
name: agent-workflow
description: Plan, execute, verify, and report coding tasks.
---
# Agent workflow

For non-trivial changes:
1. Inspect relevant files, project scripts, and `AGENTS.md` before editing.
2. State a short plan in the response.
3. Make the smallest safe change. Keep user changes intact.
4. Run the smallest relevant verification command after an edit. Prefer package scripts, then targeted runtime checks.
5. Fix failures caused by the change. Do not hide unrelated failures.
6. Report changed files, verification command/result, and unresolved risks.

For trivial one-line edits, inspect first and verify only when a command already exists.

Never claim tests passed unless they ran successfully.
