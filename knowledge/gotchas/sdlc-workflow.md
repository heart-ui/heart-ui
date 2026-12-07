---
type: gotcha
title: sdlc workflow gotchas
description: Background commands in Review, code-review targets, ship.py staging, security triggers, state plans.
---

# sdlc workflow gotchas

- **In Review, background commands and Monitor are denied, except the project's own commands.** `pnpm check:item` and baseline runs can't run in the background there: run them in Build, and after Review's fixes, run verify before advancing to Review again. Run `check:item` once before Ship, not after every verify.
- **`code-review <sha>` reviews that commit, not the diff since it.** For uncommitted work pass no target. A round that ran on the base commit by mistake doesn't count; rerun it on the working tree (P2-16, P2-31).
- **Security review fires on every component task.** `.changeset/**` is in `areas.sensitive`, so start it with the code review in round 1, not after.
- **The state file's plan lists files, not folders.** A folder entry makes verify report drift.
- **Acceptance-test Run commands run only the named tests** (`-t '<name>'` for Vitest, `--grep` for the visual runner), never a whole heavy file.
- **A test changed after Review starts asks a trust-anchor question.** Expect the stop; answer it before going on.
- **`ship.py`'s `git add` fails on a file already `git rm`ed.** Unstage the deletion first. Never chain `ship.py … | tail && git commit`: the pipe hides a failed ship, and a stale message once got committed.
- **`verify.py red --at <Base>` is not the first red.** It re-locks a test changed after red; the first red is plain `verify.py red AC-…`, run with the feature's code absent (set aside, then put back). A feature whose only red was `--at` fails verify with "no red run recorded". After a test change, `red --at` must name every AC that uses that test file.
