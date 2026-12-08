# Repo license selector

A short questionnaire that helps you find a licence for your software. You
answer a few plain questions (seven at most) and it ends on a licence to look
at, or on the advice to talk to a lawyer. Each result says why, what the
licence allows and forbids, what you give up, where the official text is, and
which answers led there.

It covers the twenty licences most used on GitHub, the source-available
family (PolyForm, Elastic License 2.0, Business Source License, Functional
Source License, Fair Core License, Sustainable Use License and the Commons
Clause) and the case of publishing with no licence at all.
A separate three-question track looks at how visible your source should be:
public repository, tarball, gated download or closed build.

MIT licensed. A static page: no install, no build step, no dependencies.

![A question in the tool: when others change your code and pass it on, must they share their changes under your licence?](docs/screenshot.png)

## Not legal advice

**Read this before you rely on anything here.**

- This tool gives general information. It is not legal advice, and using it
  creates no lawyer-client relationship with anyone.
- A licence has consequences that depend on your code, your contributors,
  your dependencies, your customers and your jurisdiction. A questionnaire
  cannot see any of those. In particular, it does not check whether a licence
  is compatible with the licences of the code you depend on.
- A licence choice is hard to undo. Copies you have already released stay
  under the licence they were released under, and a later change needs the
  agreement of everyone who holds copyright in the code.
- A licence covers copyright and sometimes patents. It does not settle your
  other duties, such as product security rules, product liability, consumer
  law, privacy law, export control or trade marks.
- As far as the law allows, the authors accept no liability for decisions
  based on this tool.
- Before you publish software or change a licence, read the official licence
  text and consult a qualified lawyer.
- The content is written from an EU perspective and reflects the licence
  texts as read on 2026-12-07. The law is not the same in every EU member
  state. Licence texts and law change, so a result may be out of date when
  you read it.

The same disclaimer is shown before the first question and on every result.

## Use it

Download the [latest release](https://github.com/neleus-agent/repo-license-selector/releases/latest)
or clone this repository, and open `index.html` in a browser. That is all.

If you prefer a local address, there is a small server that listens on your
own machine only (Node.js 20 or newer):

```sh
npm start            # http://127.0.0.1:4173/
```

## Your data stays with you

- The page makes no network calls. A Content-Security-Policy in `index.html`
  blocks every connection (`connect-src 'none'`) and every resource that is
  not in this folder.
- No analytics, no cookies, no fonts or scripts from a CDN. The typeface is
  bundled.
- Nothing is stored by default. If you tick "Save my answers in this
  browser", your answers go into the local storage of that browser so you can
  come back later. Untick the box and they are deleted.
- Links to the official licence texts open the publisher's website. Those are
  ordinary links that you choose to follow; the page itself loads nothing
  from them.

## Where the content comes from

The questions and licence facts come from a legal information review dated
2026-12-07. For every licence except AGPL-3.0, that review read the official
text at the address the tool links to; AGPL-3.0 was read in two published
copies (see the caution markers below). It also checked the SPDX identifier
against the SPDX licence list and the approval status against the licence list
of the Open Source Initiative.

### Which licences are covered, and why these

**Open source and content licences (20).** MIT, Apache-2.0, GPL-3.0,
AGPL-3.0, BSD-3-Clause, GPL-2.0, CC0-1.0, Unlicense, MPL-2.0, BSD-2-Clause,
LGPL-3.0, CC-BY-4.0, LGPL-2.1, ISC, CC-BY-SA-4.0, MIT-0, EUPL-1.2, EPL-2.0,
BSL-1.0 (Boost) and 0BSD. CC-BY-4.0 and CC-BY-SA-4.0 are offered for content
only and are flagged as not for software.

That list is the top twenty identified licences in the
[GitHub Innovation Graph](https://github.com/github/innovationgraph),
file `data/licenses.csv`, quarter 2026 Q2, read on 2026-12-07. The metric is
the number of developers who made at least one push to a public repository
with that licence in the quarter, summed here over all reported economies.
It is a count of active developers, not of repositories. GitHub reports an
economy only when it has at least 100 such developers, and it recognises a
licence by comparing the LICENSE file with a short list of known licences, so
anything else is counted as "other" and has no rank.

The cut is at twenty because that is where the data thins out: each of the
twenty has more than 2,000 developers in the quarter, and what follows is a
variant of a licence already covered (BSD-3-Clause-Clear), a joke licence
(WTFPL) or a niche one (Zlib, MulanPSL-2.0), each well under a tenth of a
percent. The twenty include every licence on the main pages of
choosealicense.com, and the EUPL, which matters for an EU audience.

**Source-available licences (13).** PolyForm Internal Use, Strict,
Noncommercial, Shield, Small Business and Free Trial; Elastic License 2.0;
Business Source License 1.1; Functional Source License 1.1; Fair Core License
1.0; Sustainable Use License 1.0; the Commons Clause; and the Server Side
Public License, which is shown for comparison only and is not a result of the
questionnaire. These are not ranked by use. They are the standard texts a
founder meets when open source does not fit.

**No licence.** Publishing without a licence is treated as a result of its
own, because it is common and widely misunderstood.

### Caution markers

| Label | Meaning |
|---|---|
| Verified | The rights were read in the official licence text on the content date. |
| Verified against a copy | The publisher's own site could not be reached, so the text was read in the copies published by the Open Source Initiative and by SPDX. This applies to AGPL-3.0. |
| search-level | A single fact taken from a search summary of a page, not from the page itself. |
| not verified | A single fact that rests on general knowledge only. |
| Analysis | A conclusion drawn from the texts, not a sentence found in them. |

## Correct the content

All content lives in one file, [`js/data.js`](js/data.js): the disclaimer,
the questions, the answers, the results and the licence facts. The rendering
code in `js/app.js` holds no legal content, so a correction never touches the
interface.

| File | What it holds |
|---|---|
| `index.html` | The page and its Content-Security-Policy |
| `js/data.js` | All content, as data |
| `js/app.js` | Rendering, navigation, print and copy |
| `css/style.css` | Styles, including print |
| `assets/` | The icon and the bundled typeface with its licence |
| `docs/` | The screenshot in this README |
| `test/tree.test.js` | Checks on the tree and on the shipped files |
| `tools/serve.mjs` | The optional local server |

After a change, run the checks:

```sh
npm test
```

They walk every path of the tree and fail if an answer points nowhere, a
result cannot be reached, a path is longer than ten questions, a licence
lacks facts, an official link or a verification label from the fixed
vocabulary, a licence with facts is neither a result of the tree nor on the
short compare-only list with a written reason, or a shipped file would load
something from the network.

If you find a mistake in the content, open an issue or write to
info@neleus.eu. A correction to a licence fact must cite the official text;
[CONTRIBUTING.md](CONTRIBUTING.md) says how. To report a vulnerability, see
[SECURITY.md](SECURITY.md). Changes per version are in
[CHANGELOG.md](CHANGELOG.md).

## Licence

MIT. See [LICENSE](LICENSE). The bundled Quicksand typeface is licensed under
the SIL Open Font License 1.1; see
[assets/fonts/OFL-Quicksand.txt](assets/fonts/OFL-Quicksand.txt). Licence
names are the property of their publishers; this project is not affiliated
with or endorsed by any of them.
