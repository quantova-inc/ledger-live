# PR Review Guide

A practical reference for reviewing PRs in the `ledger-live` monorepo.

## Your daily duty

Check your incoming review queue **at least once a day** (morning and afternoon when possible):

👉 [My review queue](https://github.com/LedgerHQ/ledger-live/pulls?q=is%3Aopen+is%3Apr+review-requested%3A%40me+sort%3Aupdated-asc+-label%3AHODL+-label%3A%22do+not+review%22+draft%3Afalse)

This replaces channel pinging. As long as every developer maintains this habit, PRs get reviewed without anyone having to chase anyone.

## Before you review

**A PR should only reach your queue if it is already at [Stage 3](../../CONTRIBUTING.md#stage-3--code-owner-review)** — meaning [Stage 0 (CI)](../../CONTRIBUTING.md#stage-0--ci-passes), [Stage 1 (SonarQube)](../../CONTRIBUTING.md#stage-1--sonarqube), and [Stage 2 (Copilot)](../../CONTRIBUTING.md#stage-2--copilot-review-ai-gate) are all complete. If a PR lands in your queue without meeting these, you can:

1. Leave a comment pointing to the relevant stage in `CONTRIBUTING.md`.
2. Request the author put it back in Draft.

You do not have to review work that hasn't passed the automated gates.

## Focusing your review

### Review only the files you own

GitHub shows every changed file by default. Use the **"Files changed"** tab and filter to files your team owns via `CODEOWNERS`. You are not expected to review the entire diff.

Click the file-tree icon (left sidebar in Files changed), hide files outside your ownership scope, and mark files as "Viewed" as you go.

While you're at it: if you notice files in the diff that are **not covered by any `CODEOWNERS` entry** — no team owns them — update `CODEOWNERS` yourself to claim them. Unclaimed files get reviewed by nobody. If you're not sure which team should own a file, it's still better to make a best-guess assignment than to leave it blank.

### What to look for

Focus on things automated tools cannot catch:

- **Requirements** — does the code actually solve what the linked issue describes?
- **Correctness** — is the logic sound? Are edge cases and error paths handled?
- **Design** — does this fit the existing architecture? Are there simpler approaches?
- **Trade-offs** — are technical decisions and any incurred debt clearly explained in the description?
- **New dependencies** — are they justified? Check bundle size and peer compatibility.
- **Performance** — have the changes been profiled or benchmarked where necessary?
- **Cross-team impact** — does this touch shared APIs or contracts that affect other teams?

Leave style, lint, and code-smell comments to Copilot and SonarQube. Your review bandwidth is valuable — spend it on substance.

## Leaving feedback

- Be specific: file path, line reference, concrete suggestion.
- Distinguish between blockers (must fix before merge) and suggestions (nice to have).
- Resolve threads once addressed, or explicitly state why you disagree.

## After you review

If you approve but the author pushes further commits, your approval may become stale. The author is responsible for **re-requesting your review** after significant changes. If they don't, you are not obligated to re-review unprompted.

If you requested changes:
- The author will push fixes and re-request your review.
- You will receive a notification — pick it up in your next review cycle.

## Tips

### 1 — Review only files owned by you

<img alt="Only files owned by you" src="https://github.com/user-attachments/assets/1966a4eb-6921-49d5-ad01-da7a2e70cf23" />

### 2 — Remove accidental review requests

If a rebase pulled in your name on files you don't own, uncheck yourself from the Reviewers panel — don't leave noise in teammates' queues.

<img width="700" height="117" alt="Remove request for unwanted teams" src="https://github.com/user-attachments/assets/e9b5a5aa-d4e8-4fde-8a88-f59738924299" />

### 3 — Trigger Copilot early, while still in Draft

Request a Copilot review as soon as you open the PR in Draft mode — get AI feedback before human reviewers ever see the code.

<img width="353" height="164" alt="Request Copilot on a Draft PR" src="https://github.com/user-attachments/assets/1326c947-61bc-4793-b70c-9e39b04eb630" />

If you need to re-run Copilot after pushing new commits, re-request it the same way:

<img width="361" height="104" alt="Re-request review of Copilot to retrigger it" src="https://github.com/user-attachments/assets/8109025c-ba89-4f17-8496-47bacc694cca" />

### 4 — Re-request human reviewers after pushing fixes

After addressing feedback, always click "Re-request review" on each reviewer. Without this, they won't be notified and the PR silently stalls.

<img width="378" height="187" alt="Re-request review on a reviewer that did the review" src="https://github.com/user-attachments/assets/80f83822-0557-4375-8ed6-a4aebfcb5d10" />

## Common pitfalls

| Situation | What to do |
|-----------|------------|
| PR requests my review for a file I don't own | Ask the author to uncheck the accidental request (tip 2 above). |
| PR has been in my queue for > 24 h | The author may ping once — respond promptly when pinged. |
| I reviewed but the author pushed more commits | Wait for a re-request. You'll be notified. |
| I approved but CI broke after my approval | The author must fix CI before merging; no re-review needed unless the fix is substantial. |
| I disagree with a Copilot comment the author dismissed | Raise it explicitly in your review if you think it matters. |
