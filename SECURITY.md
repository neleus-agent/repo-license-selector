# Security policy

## Reporting a vulnerability

Please report security problems privately through GitHub: open the **Security** tab of this
repository and choose **Report a vulnerability**. Do not open a public issue for a security problem.
If you cannot use GitHub, write to info@neleus.eu.

Include what you found, how to reproduce it, and which version you used. You will get a reply on the
report itself.

## Supported versions

Only the latest release on the `main` branch receives security fixes.

## Scope

Repo license selector is a static page that runs entirely in your browser. It makes no network calls, sets no
cookies, and stores nothing unless you tick "Save my answers in this browser", which writes your
answers to the local storage of that browser only. A Content-Security-Policy in `index.html` blocks
every connection and every resource that is not part of the page.

In scope: anything that makes the page contact a host, load a resource from outside its own folder,
run injected script, or store data without the save box being ticked. The optional local server in
`tools/serve.mjs` listens on `127.0.0.1` only; anything that makes it serve a file outside the page's
own folders is in scope too.

Out of scope: the content of the licences themselves, and disagreement with a result. For a content
correction, open a normal issue.
