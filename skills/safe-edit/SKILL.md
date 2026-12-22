---
name: safe-edit
description: Make minimal, reviewable changes without losing user data.
---
# Safe edits

- Read the target and nearby callers before modifying.
- Prefer exact targeted replacements; verify the replacement is unique.
- Keep paths within the workspace. Do not delete, overwrite, or migrate user data without explicit authorization.
- Preserve encoding, line endings, and existing conventions when practical.
- Inspect the final diff. If a command may modify files or access the network, explain and obtain approval under the configured approval policy.
