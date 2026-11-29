# GitHub repository settings checklist

Security settings that live in GitHub, not in the code (BACKLOG task 16). Labels match GitHub's UI. Tick each one when it is set.

## Account

- [x] Two-factor authentication on the GitHub account.
- [x] Settings → Emails → "Keep my email addresses private" and "Block command line pushes that expose my email". Git uses the noreply address.

## Repository → Settings → Code security

- [x] **Private vulnerability reporting**: Enable. `SECURITY.md` tells people to report through it.
- [x] **Dependabot alerts**: Enable.
- [x] **Dependabot security updates**: Enable.
- [x] **Secret scanning** and **Push protection**: Enable (usually on by default for public repos).

## Repository → Settings → Actions → General

- [x] **Actions permissions**: "Allow EmreBerkA, and select non-EmreBerkA, actions and reusable workflows", then tick only "Allow actions created by GitHub". The workflows only use `actions/*`.
- [x] If offered: **Require actions to be pinned to a full-length commit SHA**. All workflows already do this.
- [x] **Fork pull request workflows from outside collaborators**: "Require approval for all external contributors".
- [x] **Workflow permissions**: "Read repository contents and packages permissions". Each workflow asks for what it needs itself.
- [x] **Allow GitHub Actions to create and approve pull requests**: leave unticked.

## Repository → Settings → Rules → Rulesets

- [x] New branch ruleset, name `main`, enforcement **Active**, target branch **Default branch**, rules:
  - **Restrict deletions**
  - **Block force pushes**
- [ ] Same ruleset: **Require a pull request before merging**, required approvals **0**, bypass list **empty**. Save only after the commit that removes `metadata.yml` is on `main`.

  Why: the nightly cloud job pushes to GitHub **as EmreBerkA** (tested 2026-11-29), so a bypass for the owner would also let the job through. With this rule nobody, the owner included, can push to `main` directly; changes land only through the **Merge** button on a pull request. No workflow writes to the repo any more: `deploy.yml` fetches the GitHub metadata into each build instead of committing it.

  Own changes from now on:
  ```
  git switch -c <short-name>
  git add . && git commit -m "..."
  git push -u origin <short-name>
  ```
  then open the pull request on GitHub, wait for the check, **Merge**, delete the branch, and locally `git switch main && git pull`.

## Repository → Settings → Pages

- [x] **Enforce HTTPS** ticked. On the default `github.io` domain it is always on and the box cannot be clicked. If a custom domain is added later, tick it once the certificate is issued.
