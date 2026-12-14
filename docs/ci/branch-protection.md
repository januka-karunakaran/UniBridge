# Branch Protection Recommendation for `main`

## Current Observed State
- `main` currently has **no active GitHub branch protection or repository ruleset** (`GET /repos/januka-karunakaran/UniBridge/branches/main/protection` returned HTTP 404 and `/rulesets` returned `[]`).
- Repository workflow [.github/workflows/ci.yml](../../.github/workflows/ci.yml) runs on all pull requests targeting `main` (`opened`, `synchronize`, `reopened`) and on pushes to `main`, with least-privilege `contents: read` permissions and an explicit `ci-gate` aggregator job.

## Recommended `main` Branch Ruleset / Protection
Once the repository owner enables branch protection in GitHub Settings, configure the following rules for `main`:

1. **Require a pull request before merging**
   - Disallow direct pushes to `main` after initial bootstrap.
   - Require at least 1 approving review before merge; dismiss stale approvals when new commits are pushed.
2. **Require status checks to pass before merging**
   - Require branches to be up to date before merging.
   - Require the **`CI Gate`** (`ci-gate`) status check (which aggregates `Repository Hygiene`, `Workspace Baseline Checks`, and future app-specific checks).
3. **Disallow force pushes and branch deletions**
   - Block force pushes to `main`.
   - Block deletion of `main`.
4. **Merge discipline**
   - Merge dependency-stacked PRs manually from oldest to newest; never enable auto-merge on unverified stacks.
