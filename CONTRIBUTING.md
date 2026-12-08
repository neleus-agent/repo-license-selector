# Contributing

Issues are welcome: a mistake in the content, a question that reads badly, a
licence you miss, a bug in the page. Pull requests are welcome too. For a
larger change, open an issue first so we can agree on the direction.

## Content corrections

All content lives in [`js/data.js`](js/data.js). A correction to a licence
fact must cite the official licence text: give the address of the text at its
publisher, the section, and the sentence you rely on. A blog post, a summary
page or a chat answer is not a source. If your point is a conclusion drawn
from the text and not a sentence found in it, say so, and it will be labelled
"Analysis".

Please keep the verification labels honest. A fact you could not read in the
official text keeps its label, or gets a weaker one.

Nothing in this project is legal advice, and a contribution does not make it
so. See the disclaimer in the [README](README.md).

## Code changes

- No dependencies, no build step, no network calls. The page must keep
  working when `index.html` is opened straight from disk.
- Keep legal content out of `js/app.js`. It belongs in `js/data.js`.
- Write in plain British English ("licence" as a noun, "license" as a verb).
  The product name keeps its own spelling: Repo license selector. Use no em
  dashes or en dashes.
- Keep personal data out: no private e-mail addresses, no paths from your own
  machine. The only contact address in this repository is info@neleus.eu.

Run the checks before you open a pull request (Node.js 20 or newer):

```sh
npm test
```

The same checks run on every push and pull request.

## Security

Do not report a vulnerability in a public issue. See
[SECURITY.md](SECURITY.md).

## Licence of contributions

By contributing you agree that your contribution is licensed under the MIT
licence of this project. See [LICENSE](LICENSE).
