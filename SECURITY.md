# Security

## Reporting a problem

Please report privately, not in a public issue:

1. Open the repository's **Security** tab.
2. Click **Report a vulnerability**.

This sends a private report to the maintainer through GitHub.

What to report:

- A security issue in this site or its build (for example a way to inject content or scripts, or a weakness in the GitHub Actions workflows).
- **A listed skill that looks malicious or compromised**: for example it sends data to unknown servers, pipes remote scripts into a shell, contains obfuscated code, or asks for credentials it should not need. Include the skill's page on this site and what you found. A confirmed report gets the skill removed from the site straight away.

For a listing you simply want removed or corrected (not a security problem), use the [removal request form](https://github.com/EmreBerkA/skilldisplay/issues/new?template=removal-request.yml) instead.

## What this site does to stay safe

- Static site with no server, database, accounts or forms. It does not collect personal data.
- A Content Security Policy allows only the site's own scripts, styles, fonts and media; no third-party code or trackers are loaded.
- Text fetched from GitHub (descriptions, licenses) is treated as untrusted and rendered as plain text.
- Listed skills are reviewed: their SKILL.md and bundled scripts are read for red flags, and the reviewed commit is recorded. Reviews of the first listings are still in progress. A review lowers the risk but is not a guarantee: always check a skill yourself before installing it, because it runs with your agent's permissions.
- GitHub Actions run with minimal permissions, are pinned to commit SHAs and are kept up to date by Dependabot. No personal access tokens are used.
