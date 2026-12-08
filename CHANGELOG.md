# Changelog

Notable changes to this project. Versions follow
[semantic versioning](https://semver.org/).

## 0.1.1 (2026-12-08)

- AGPL-3.0 is now checked against the official text and labelled verified. No
  licence fact changed.

## 0.1.0 (2026-12-08)

First version.

- A questionnaire of at most seven questions that ends on a licence to look
  at, or on the advice to talk to a lawyer.
- Facts for 33 licences: the twenty most used on GitHub, and thirteen
  source-available texts. Publishing with no licence is a result of its own.
- A three-question track on how visible your source should be.
- A table that compares every licence, with notes on EU and Dutch law.
- A verification label on every licence. The content date is 2026-12-07.
- Print and copy as plain text for every result.
- A static page with a strict Content-Security-Policy: no network calls, no
  analytics, no cookies, nothing stored unless you ask.
- Checks on the tree and on the shipped files, run with `npm test`.
