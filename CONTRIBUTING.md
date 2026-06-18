# Contributing to Ledger Live

Thanks for contributing. Please read this guide fully before opening a pull request — it describes the workflow the team has converged on for 2025/2026, including the AI-assisted stages that gate every PR.

## Table of Contents

1. [Disclaimer](#disclaimer)
2. [Getting Started](#getting-started)
3. [Branch & Commit Conventions](#branch--commit-conventions)
4. [The PR Lifecycle](#the-pr-lifecycle)
5. [Review Culture](#review-culture)
6. [Changelogs](#changelogs)
7. [Translations](#translations)
8. [Developer Portal](#developer-portal)

## Disclaimer

For **Ledger Live Desktop and Mobile** we are currently accepting bug fixes and invited contributions only. Feature PRs that do not align with our roadmap or long-term goals will be closed without extensive review.

## Getting Started

1. Fork the repository and create your branch from `develop` (see [Branch naming](#branch-naming) below).
2. Follow the main installation guide: <https://github.com/LedgerHQ/ledger-live#installation>
3. Follow any additional setup steps for the specific package you are working on.

## Branch & Commit Conventions

### Branch naming

| Prefix | When to use |
|--------|-------------|
| `feat/` | Adding a new feature |
| `bugfix/` | Fixing a bug |
| `support/` | Refactors, tests, CI, tooling improvements |

### Commit messages

We follow [Conventional Commits](https://www.conventionalcommits.org/) and enforce it with [commitlint](https://commitlint.js.org/).

Use `pnpm commit` for an interactive prompt, or `pnpm commitlint --from <target-branch>` to validate your branch.

### Rebase & merge strategy

**Always prefer rebasing** unless your branch contains merge commits from sub-features.

- Small, self-contained branches → rebase on `develop`.
- Branches with cross-branch merges → merge `develop` into them to stay up to date.

> ⚠️ Do **not** rebase a branch that is awaiting translations from Smartling.

## The PR Lifecycle

Every PR goes through four stages. **Open your PR as a Draft** and progress through the stages before requesting human review.

```mermaid
flowchart LR
    Draft --> S0[Stage 0\nCI passes]
    S0 --> S1[Stage 1\nSonarQube]
    S1 --> S2[Stage 2\nCopilot review]
    S2 --> Opened
    Opened --> S3[Stage 3\nCode owner review]
```

### Stage 0 — CI passes

CI covers everything automated: lint, TypeScript checks, unit tests, and end-to-end tests.

- Run `pnpm lint:fix` and `pnpm typecheck` locally before pushing.
- Make sure `pnpm test` passes (unit + e2e).
- Wait for all required GitHub Actions to go green.
- Fix any failing checks before moving on. Do not ask others to review a red PR.
- Use this time to let AI agents (Copilot, your local assistant) iterate on the code.

### Stage 1 — SonarQube

SonarQube runs automatically on every PR and analyses code quality, security hotspots, and test coverage.

- Address all SonarQube findings before proceeding: fix them, mark them as accepted technical debt with an explanation, or flag them as false positives.
- Do not silently ignore findings — unaddressed issues block the review.
- Aim for meaningful test coverage on new logic. 0 % is not acceptable.

See [`docs/contributing/sonarqube-guide.md`](docs/contributing/sonarqube-guide.md) for a walkthrough of the SonarQube UI and how to handle each finding type.

### Stage 2 — Copilot review (AI gate)

- Manually request a **Copilot** review from the Reviewers panel.
- Read every Copilot comment and either address it or leave an explicit reply explaining why it does not apply.
- All Copilot threads must be resolved before you proceed.

> ✅ After completing stage 2, convert the PR from **Draft → Open**. This is the signal to code owners that the PR is ready for human review.

### Stage 3 — Code owner review

- Opening the PR (non-draft) automatically requests the relevant code owners via `CODEOWNERS`.
- **Do not ping team channels** to ask for reviews. Every team has a daily duty to triage their incoming review requests — this replaces ad-hoc pinging.
- If a team has not reviewed within **24 hours**, you may send a single polite nudge.
- When a reviewer leaves feedback and you push a fix, **re-request their review** (GitHub "Re-request" button). Without this step they won't be notified.
- If you receive an accidental review request for files you don't own (common after rebases), uncheck it — don't leave unwanted noise in teammates' queues.

#### Your daily review duty

Every developer should check their incoming review requests **at least once per day** (twice is better — morning and afternoon):

👉 [PRs waiting for my review](https://github.com/LedgerHQ/ledger-live/pulls?q=is%3Aopen+is%3Apr+review-requested%3A%40me+sort%3Aupdated-asc+-label%3AHODL+-label%3A%22do+not+review%22+draft%3Afalse)

The more consistently everyone does this, the less individual pinging is needed, and the shorter review cycles become.

## Review Culture

- **Review the files you own.** Use GitHub's "Files changed" → "Viewed" filter to focus on files relevant to your team.
- **A PR is only as ready as its worst stage.** If CI is red or Copilot feedback is unaddressed, it is not ready — move it back to Draft.
- **Resolve before merging.** All review comments should be resolved or explicitly acknowledged before merge.
- **PRs must have value.** Consider whether the change is worth the review cost before opening it. Close low-value or abandoned PRs rather than letting them accumulate.

## Changelogs

We use [changesets](https://github.com/changesets/changesets) for versioning. Run:

```bash
pnpm changeset
```

A changeset is **required** for any user-facing change or library API modification. See the [wiki](https://github.com/LedgerHQ/ledger-live/wiki/Changesets) for the full guide.

## Translations

We use [Smartling](https://www.smartling.com/) for automated translations.

> ⚠️ **Only edit the English source files.** Never commit files for other locales.

| App | English source file |
|-----|---------------------|
| Ledger Live Desktop | `apps/ledger-live-desktop/static/i18n/en/app.json` |
| Ledger Live Mobile | `apps/ledger-live-mobile/src/locales/en/common.json` |

## Developer Portal

Tools and resources for building on Ledger are at the [Ledger Developer Portal](https://developers.ledger.com/).
