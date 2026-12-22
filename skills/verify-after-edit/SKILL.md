---
name: verify-after-edit
description: Run minimal verification after code changes.
---
# Verify after edit

After an edit:
1. If a `package.json` script exists for linting or testing, prefer it. Example: `npm run lint` or `npm test`.
2. Otherwise, run the smallest targeted command. For Node: `node --check file.js`. For Python: `python -m py_compile file.py`. For TypeScript: `npx tsc --noEmit`.
3. Report the verification command and its result. If it fails and the failure is caused by this change, fix it immediately. Do not hide unrelated failures.
4. If no verification command exists and the change is non-trivial, state that verification is unavailable.

Never claim success unless the command exited 0.
