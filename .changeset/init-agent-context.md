---
'heart-ui': minor
---

`heart-ui init` now puts the registry's API index in `AGENTS.md`, after the rules, with the project's import aliases, and installs the Heart UI skill at `.agents/skills/heart-ui/SKILL.md` and `.claude/skills/heart-ui/SKILL.md` (P2-50).
- A skill already at either path is kept.
- When one link makes the two paths the same file, the skill is written once.
- A skill path that leads through a link outside the project stops `init` before it writes anything.
- If the registry can't supply the index or the skill, `init` stops before writing anything.
- A `--registry` template that puts `{name}` outside the file name gives no folder to find them in, so `init` sets up without them and lists them as skipped.
