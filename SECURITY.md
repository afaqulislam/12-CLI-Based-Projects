# Security Policy

## Supported versions

| Version | Supported |
| ------- | --------- |
| 2.x     | Yes       |
| < 2.0   | No        |

## Reporting a vulnerability

Please do **not** open a public issue for security problems.

Report privately through GitHub Security Advisories:

<https://github.com/afaqulislam/12-CLI-Based-Projects/security/advisories/new>

If advisories are unavailable, contact the maintainer through GitHub and ask
for a private channel before sharing details.

## What to include

- The affected project and version (or commit SHA).
- A description of the issue and its impact.
- Steps to reproduce, ideally a minimal proof of concept.
- Your environment (OS, Node version, terminal).
- Any suggested fix or mitigation.

## Response timeline

- Acknowledgement within 72 hours.
- An initial assessment within 7 days.
- A fix or mitigation plan communicated as soon as it is ready.

## Scope

These packages run locally and do not ship a server component. Relevant issues
include, but are not limited to:

- Command injection or unsafe shell usage.
- Path traversal in file-backed projects (for example the ToDo list).
- Denial of service through crafted input that crashes a CLI.
- Dependency vulnerabilities with a realistic exploit path.

## Disclosure

Please allow time for a fix before public disclosure. Credit will be given in
the release notes unless you prefer to remain anonymous.
