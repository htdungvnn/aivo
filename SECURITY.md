# Security Policy

## Supported versions

Security fixes are prioritized for the latest supported code on `main`. Older releases and forks are not guaranteed to receive fixes.

## Scope

**In scope:**

- Authentication, session management, and authorization in AIVO's Hono API on Cloudflare Workers.
- Cross-account access and per-user data isolation, including Cloudflare D1 queries.
- Web and Mobile login/session flows, OAuth callbacks, Email OTP, and protected navigation.
- Exposure of secrets or sensitive health information caused by AIVO code or configuration.

**Out of scope:**

- Denial-of-service, load testing, spam, or resource exhaustion.
- Social engineering, phishing, physical attacks, and attacks on other users.
- Vulnerabilities exclusively in Google, Facebook, Cloudflare, or other third-party services that AIVO cannot fix.
- Reports without a reproducible security impact, and scanner-only findings without validation.

## Private reporting

**Do not open a public GitHub issue, discussion, or pull request for an unpatched vulnerability.**

Use this repository's **Security → Report a vulnerability** flow (GitHub Private Vulnerability Reporting / Security Advisories). Include:

- Affected component and commit/version.
- Impact, prerequisites, and minimal reproduction steps.
- Sanitized proof of concept and suggested mitigation, if known.
- A safe contact method for follow-up.

If private vulnerability reporting is not enabled, maintainers must enable it in repository settings before publishing this policy. Do not publish sensitive details while looking for a contact channel.

## Safe harbor and disclosure

- Test only on accounts and resources you own or are explicitly authorized to test.
- Minimize data access; stop immediately if you encounter another user's information.
- Do not exfiltrate, modify, or destroy data or disrupt availability.
- Give maintainers a reasonable opportunity to investigate and fix before public disclosure; coordinate disclosure timing privately.
- Maintainers aim to acknowledge reports within **5 business days** and provide an initial triage update within **15 business days**. These are targets, not guarantees.

## Rewards and recognition

**AIVO does not currently operate a funded cash bug bounty program. No cash reward, swag, or payment is promised.** Valid, responsibly disclosed reports may receive optional public credit in a Hall of Fame or release notes, with the researcher's consent. Any future paid bounty must be announced with explicit eligibility, scope, and terms before it applies.

## Privacy

Never include real passwords, access tokens, OTPs, or personal health data in a report. Redact logs and screenshots.
