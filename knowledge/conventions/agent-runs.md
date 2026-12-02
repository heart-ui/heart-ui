---
type: convention
title: How agents run tasks here
description: The owner's working agreement for agent task runs, merges, approvals and commit identity.
---

# How agents run tasks here

The owner delegates in-flow decisions and reviews the finished product, not each task (agreed 2026-11-12).

- **Run ready tasks back to back** when asked for a run, without check-ins. Take the recommended option on in-flow decisions and on open questions in [docs/questions.md](../../docs/questions.md), and record each choice there as "Decided by the agent (delegated)". A dependency in `review` counts as ready.
- **One branch and pull request per task.** Ask before each merge to `main`: a push to `main` deploys the docs ([deploy runbook](../runbooks/deploy.md)). Merging is also how the owner approves the task's new visual baselines; list them in the PR.
- **Never mark a task `done`**, even when asked in passing: the owner marks tasks done by running a script the agent prepares (CLAUDE.md hard rule; auto mode also blocks the edit).
- **"Agent drafts, human decides" tasks (such as P2-02) are the agent's to start.** Write the decision doc and any spike, then ask the owner to decide. Don't skip past them.
- **Still stop** for `owner: human` tasks and for sdlc stops that need a typed reply (the review round cap, a trust-anchor notice). Write the review report before asking, or the reply doesn't count. Say it in one line.
- **Token values change only** when a task says so or the owner approves; a delegated answer counts only when its question is about that token.
- **New dependencies need asking**, except those [docs/conventions.md](../../docs/conventions.md) names (`@vueuse/core`: prefer it over hand-rolled composables).
- **Commit as the GitHub noreply address** set in the repo's local `user.email`; never push commits carrying a personal or work email.
- **Never force-push.** When `main` moves under a PR, merge `origin/main` into the branch instead of rebasing.
