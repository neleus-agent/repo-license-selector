'use strict';
// Walks every path of the tree data and checks the shipped files.
// No dependencies: node --test

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const D = require('../js/data.js');

// Every path from the start question to a leaf, as { leaf, questions }.
function allPaths() {
  const out = [];
  (function visit(id, trail) {
    if (D.leaves[id]) return void out.push({ leaf: id, questions: trail });
    assert.ok(D.questions[id], `"${id}" is neither a question nor a leaf (reached via ${trail.join(' > ')})`);
    assert.ok(!trail.includes(id), `the tree loops back to ${id}`);
    for (const a of D.questions[id].answers) visit(a.next, trail.concat(id));
  })(D.start, []);
  return out;
}

test('every answer leads to an existing question or leaf', () => {
  for (const [id, q] of Object.entries(D.questions)) {
    assert.ok(q.text, `${id} has no text`);
    assert.ok(q.answers.length >= 2, `${id} needs at least two answers`);
    for (const a of q.answers) {
      assert.ok(a.label, `${id} has an answer without a label`);
      assert.ok(D.questions[a.next] || D.leaves[a.next], `${id} > "${a.label}" points to missing "${a.next}"`);
    }
  }
  assert.ok(D.questions[D.start], 'the start question exists');
});

test('every leaf and every question is reachable', () => {
  const paths = allPaths();
  const leaves = new Set(paths.map((p) => p.leaf));
  const questions = new Set(paths.flatMap((p) => p.questions));
  for (const id of Object.keys(D.leaves)) assert.ok(leaves.has(id), `leaf ${id} is unreachable`);
  for (const id of Object.keys(D.questions)) assert.ok(questions.has(id), `question ${id} is unreachable`);
});

test('no path is longer than ten questions', () => {
  const longest = Math.max(...allPaths().map((p) => p.questions.length));
  assert.ok(longest <= 10, `longest path is ${longest} questions, the limit is ten`);
  assert.ok(longest <= D.meta.maxQuestions && D.meta.maxQuestions <= 10, `longest path is ${longest} questions`);
});

test('every leaf is complete, and "talk to a lawyer" leaves say why', () => {
  for (const [id, leaf] of Object.entries(D.leaves)) {
    assert.ok(leaf.title && leaf.why, `${id} needs a title and a why`);
    assert.ok(['no', 'also', 'only'].includes(leaf.lawyer), `${id} has an unknown lawyer value`);
    if (leaf.lawyer !== 'no') assert.ok(leaf.lawyerWhy, `${id} must say where the lawyer comes in`);
    if (leaf.lawyer === 'only') assert.equal(leaf.licences.length, 0, `${id} is lawyer-only and names a licence`);
    else assert.ok(leaf.licences.length > 0, `${id} names no licence`);
  }
  assert.ok(D.leafFooter.length > 0, 'the footer for every leaf exists');
});

test('every licence referenced by a leaf has facts and an official URL', () => {
  const keys = D.matrixColumns.map((c) => c.key);
  for (const [id, leaf] of Object.entries(D.leaves)) {
    for (const lid of leaf.licences) assert.ok(D.licences[lid], `${id} references unknown licence "${lid}"`);
  }
  for (const [lid, L] of Object.entries(D.licences)) {
    assert.ok(L.name && L.osi && L.spdx && L.adopters, `${lid} is missing a standing fact`);
    assert.match(L.url, /^https:\/\/[^\s]+$/, `${lid} has no official https URL`);
    assert.ok(Array.isArray(L.allows) && Array.isArray(L.forbids) && Array.isArray(L.tradeoffs), `${lid} lists`);
    assert.ok(L.allows.length > 0, `${lid} says nothing about what it allows`);
    assert.ok(L.forbids.length > 0, `${lid} says nothing about what it forbids`);
    assert.ok(L.tradeoffs.length > 0, `${lid} names no trade-off`);
    for (const k of keys) assert.ok(L.matrix && L.matrix[k], `${lid} is missing matrix cell "${k}"`);
    assert.ok(D.compareOrder.includes(lid), `${lid} is missing from the compare table`);
  }
  assert.equal(new Set(D.compareOrder).size, Object.keys(D.licences).length, 'compare table lists each licence once');
});

test('every licence carries a verification label from the fixed vocabulary', () => {
  assert.deepEqual(D.verificationValues, ['verified', 'verified-copy'], 'the vocabulary changed: review every label');
  for (const v of D.verificationValues) assert.ok(D.labels[v], `the vocabulary value "${v}" has no label text`);
  for (const v of D.verificationValues) if (v !== 'verified') assert.ok(D.labelsShort[v], `the vocabulary value "${v}" has no short label for the compare table`);
  for (const [lid, L] of Object.entries(D.licences)) {
    assert.ok(D.verificationValues.includes(L.verification), `${lid} has the verification value "${L.verification}", which is not in the vocabulary`);
  }
});

test('every licence with facts is a result of the tree, or is listed as compare-only with a reason', () => {
  const reached = new Set();
  for (const p of allPaths()) for (const lid of D.leaves[p.leaf].licences) reached.add(lid);
  const compareOnly = D.compareOnly || {};
  for (const lid of Object.keys(D.licences)) {
    if (reached.has(lid)) {
      assert.ok(!(lid in compareOnly), `${lid} is a result of the tree and is also listed as compare-only`);
    } else {
      assert.ok(typeof compareOnly[lid] === 'string' && compareOnly[lid].length >= 40, `${lid} is not a result of any path and has no written compare-only reason`);
    }
  }
  for (const lid of Object.keys(compareOnly)) assert.ok(D.licences[lid], `compare-only entry "${lid}" has no facts`);
  assert.ok(Object.keys(compareOnly).length <= 3, 'the compare-only list must stay small');
});

test('the visibility side track has three questions with advice on every answer', () => {
  assert.equal(D.visibility.questions.length, 3);
  for (const q of D.visibility.questions) {
    assert.ok(q.id && q.text && q.answers.length >= 2);
    for (const a of q.answers) assert.ok(a.label && a.advice, `${q.id} has an answer without advice`);
  }
});

// ---- shipped files ----

const IGNORED_DIRS = new Set(['.git', 'node_modules', 'tmp']);
const TEXT = new Set(['.html', '.css', '.js', '.mjs', '.json', '.md', '.svg', '.txt', '.yml', '']);
// A third-party licence text, shipped unmodified as its licence requires.
const THIRD_PARTY = new Set(['assets/fonts/OFL-Quicksand.txt']);

function shippedFiles(dir = root, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) shippedFiles(full, out);
    else out.push(path.relative(root, full).split(path.sep).join('/'));
  }
  return out;
}

const textFiles = shippedFiles().filter((f) => TEXT.has(path.extname(f)));
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

// Dash characters (U+2012 to U+2015) and their HTML entities. Built from parts so this file passes its own check.
const DASH = new RegExp(
  '[' + String.fromCharCode(0x2012) + '-' + String.fromCharCode(0x2015) + ']|&(?:m|n)' + 'dash;|&#821' + '[12];|&#x201' + '[34];',
  'i'
);

test('no shipped file contains an em dash or an en dash', () => {
  assert.ok(textFiles.length > 5, 'found the shipped files');
  for (const f of textFiles) {
    if (THIRD_PARTY.has(f)) continue;
    const hit = read(f).split('\n').findIndex((line) => DASH.test(line));
    assert.equal(hit, -1, `${f}:${hit + 1} contains an em dash or en dash`);
  }
});

test('the page loads no resource from the network', () => {
  const pageFiles = textFiles.filter((f) => f === 'index.html' || /^(css|js|assets)\//.test(f)).filter((f) => !THIRD_PARTY.has(f));
  assert.ok(pageFiles.includes('index.html') && pageFiles.includes('js/app.js') && pageFiles.includes('css/style.css'));
  const remote = '(?:https?:)?//';
  const loaders = [
    // HTML and SVG: anything with src, plus <link href>, srcset, poster, data, action, SVG href and xlink:href
    new RegExp(`\\b(?:src|srcset|poster|data|action|xlink:href)\\s*=\\s*["']?\\s*${remote}`, 'i'),
    new RegExp(`<(?:link|image|use|script|iframe|object|embed)\\b[^>]*\\bhref\\s*=\\s*["']?\\s*${remote}`, 'i'),
    // CSS
    new RegExp(`url\\(\\s*["']?\\s*${remote}`, 'i'),
    new RegExp(`@import\\s+["']\\s*${remote}`, 'i'),
    // JS: any network API at all
    /\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|importScripts|serviceWorker|RTCPeerConnection)\b/,
    /\bimport\s*\(/,
    /\bnew\s+(?:Image|Worker|SharedWorker)\b/,
    /document\.cookie/
  ];
  for (const f of pageFiles) {
    const lines = read(f).split('\n');
    for (const re of loaders) {
      const hit = lines.findIndex((line) => re.test(line));
      assert.equal(hit, -1, `${f}:${hit + 1} matches ${re}`);
    }
  }
});

test('index.html carries a strict Content-Security-Policy and only local scripts and styles', () => {
  const html = read('index.html');
  const csp = (html.match(/http-equiv="Content-Security-Policy"\s+content="([^"]+)"/) || [])[1];
  assert.ok(csp, 'CSP meta tag is present');
  assert.match(csp, /default-src 'none'/);
  assert.match(csp, /connect-src 'none'/);
  assert.doesNotMatch(csp, /unsafe-inline|unsafe-eval|https?:|\*/);
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>/i, 'no inline script');
  assert.doesNotMatch(html, /<style\b|\sstyle\s*=/i, 'no inline style');
  assert.doesNotMatch(html, /\son[a-z]+\s*=/i, 'no inline event handler');
});

test('the disclaimer is present at the gate, in the README and with the right substance', () => {
  const all = D.disclaimer.points.join(' ') + ' ' + D.disclaimer.short;
  for (const needle of ['not legal advice', 'lawyer-client relationship', 'liability', 'official licence text', 'qualified lawyer', 'EU perspective', D.meta.contentDate, 'law change']) {
    assert.ok(D.disclaimer.points.join(' ').includes(needle), `gate disclaimer misses "${needle}"`);
    assert.ok(all.includes(needle));
  }
  const readme = read('README.md');
  for (const needle of ['not legal advice', 'lawyer-client relationship', 'liability', 'qualified lawyer', D.meta.contentDate]) {
    assert.ok(readme.includes(needle), `README misses "${needle}"`);
  }
});

test('the only contact address in shipped files is the public one', () => {
  for (const f of textFiles) {
    if (THIRD_PARTY.has(f)) continue;
    for (const m of read(f).match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z]{2,}/g) || []) {
      assert.equal(m, D.meta.contact, `${f} contains the address ${m}`);
    }
  }
});

// ---- leak guard: tracked files ----

// The files git tracks. Falls back to the walk above when this folder is not a git checkout (a downloaded archive).
function trackedFiles() {
  try {
    const out = require('node:child_process').execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    const list = out.split('\0').filter(Boolean);
    if (list.length) return list;
  } catch { /* no git, or not a repository */ }
  return shippedFiles();
}

// A home folder path on Windows, in Git Bash or on macOS (drive letter optional, either slash). Built from parts so this file passes its own check.
const SLASH = '[' + String.fromCharCode(92, 92) + '/]+';
const USER_PATH = new RegExp('(?:[A-Za-z]:)?' + SLASH + 'Us' + 'ers' + SLASH + '[A-Za-z0-9._-]', 'i');
const ADDRESS = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;

test('no tracked file contains a personal e-mail address or a path from a user folder', () => {
  const files = trackedFiles();
  assert.ok(files.includes('index.html') && files.includes('test/tree.test.js'), 'found the tracked files');
  for (const f of files) {
    if (THIRD_PARTY.has(f)) continue;
    let buf;
    try { buf = fs.readFileSync(path.join(root, f)); } catch { continue; } // deleted but not yet committed
    if (buf.includes(0)) continue; // binary
    const lines = buf.toString('utf8').split('\n');
    lines.forEach((line, i) => {
      for (const m of line.match(ADDRESS) || []) assert.equal(m, D.meta.contact, `${f}:${i + 1} contains the address ${m}`);
      assert.ok(!USER_PATH.test(line), `${f}:${i + 1} contains a path from a user folder`);
    });
  }
});
