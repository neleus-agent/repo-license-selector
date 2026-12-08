/*
 * Repo license selector: the rendering code.
 * No legal content lives here. All text about licences comes from data.js.
 * No network calls. Nothing is stored unless the user ticks the save box.
 */
(function () {
  'use strict';

  var D = window.WHICH_LICENCE_DATA;
  var STORAGE_KEY = 'repo-license-selector:v0';
  var app = document.getElementById('app');

  var state = {
    ack: false,
    view: 'gate', // gate | home | tree | visibility | compare
    path: [],     // answer indexes, from the start question
    vis: D.visibility.questions.map(function () { return null; }),
    save: false
  };

  /* ---------- storage (opt-in only) ---------- */

  function loadSaved() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      var saved = JSON.parse(raw);
      if (Array.isArray(saved.path) && walk(saved.path)) state.path = saved.path;
      if (Array.isArray(saved.vis) && saved.vis.length === state.vis.length) {
        state.vis = saved.vis.map(function (v, i) {
          return Number.isInteger(v) && D.visibility.questions[i].answers[v] ? v : null;
        });
      }
      state.save = true;
    } catch (e) { /* storage unavailable or unreadable: carry on without it */ }
  }

  function persist() {
    try {
      if (state.save) {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ path: state.path, vis: state.vis }));
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch (e) { /* ignore */ }
  }

  /* ---------- tree helpers ---------- */

  // Follows a list of answer indexes. Returns { steps, node, leaf } or null if the path is invalid.
  function walk(path) {
    var id = D.start;
    var steps = [];
    for (var i = 0; i < path.length; i++) {
      var q = D.questions[id];
      if (!q || !Number.isInteger(path[i]) || !q.answers[path[i]]) return null;
      steps.push({ question: q, answer: q.answers[path[i]] });
      id = q.answers[path[i]].next;
    }
    return { steps: steps, id: id, question: D.questions[id] || null, leaf: D.leaves[id] || null };
  }

  function longestFrom(id) {
    var q = D.questions[id];
    if (!q) return 0;
    return 1 + Math.max.apply(null, q.answers.map(function (a) { return longestFrom(a.next); }));
  }

  /* ---------- DOM helper ---------- */

  function h(tag, attrs, children) {
    var el = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (v === false || v == null) return;
      if (k === 'class') el.className = v;
      else if (k === 'text') el.textContent = v;
      else if (k.slice(0, 2) === 'on') el.addEventListener(k.slice(2), v);
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, v);
    });
    [].concat(children || []).forEach(function (c) {
      if (c == null || c === false) return;
      el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return el;
  }

  function list(items, cls) {
    return h('ul', { class: cls || '' }, items.map(function (t) { return h('li', { text: t }); }));
  }

  function button(label, onclick, cls) {
    return h('button', { type: 'button', class: cls || 'btn', onclick: onclick, text: label });
  }

  function go(view) {
    state.view = view;
    render();
  }

  /* ---------- shared blocks ---------- */

  function disclaimerBox() {
    return h('aside', { class: 'disclaimer', role: 'note', 'aria-label': 'Disclaimer' }, [
      h('strong', { text: 'Not legal advice. ' }),
      D.disclaimer.short
    ]);
  }

  function saveControl() {
    var id = 'save-toggle';
    var box = h('input', {
      type: 'checkbox', id: id, checked: state.save,
      onchange: function (e) { state.save = e.target.checked; persist(); }
    });
    return h('div', { class: 'save no-print' }, [
      box,
      h('label', { for: id }, [
        'Save my answers in this browser',
        h('span', { class: 'hint', text: ' Off by default. When ticked, your answers are kept in this browser only, so you can come back later. Untick to delete them. Nothing is ever sent anywhere.' })
      ])
    ]);
  }

  function topNav(current) {
    var items = [['home', 'Overview'], ['tree', 'Licence questions'], ['visibility', 'Visibility'], ['compare', 'Compare all']];
    return h('nav', { class: 'nav no-print', 'aria-label': 'Sections' }, items.map(function (it) {
      return h('button', {
        type: 'button', class: 'nav-link', 'aria-current': current === it[0] ? 'page' : null,
        onclick: function () { go(it[0]); }, text: it[1]
      });
    }));
  }

  /* ---------- views ---------- */

  function viewGate() {
    return [
      h('h1', { tabindex: '-1', text: D.meta.title }),
      h('section', { class: 'gate', 'aria-labelledby': 'gate-h' }, [
        h('h2', { id: 'gate-h', text: D.disclaimer.heading }),
        list(D.disclaimer.points),
        button(D.disclaimer.acknowledge, function () { state.ack = true; go('home'); }, 'btn primary')
      ])
    ];
  }

  function viewHome() {
    var started = state.path.length > 0;
    var max = longestFrom(D.start);
    return [
      h('h1', { tabindex: '-1', text: D.meta.title }),
      h('p', { class: 'lead', text: 'A short set of plain questions, at most ' + max + ', that ends on a licence to look at, or on the advice to talk to a lawyer. Each result explains why, what the licence allows and forbids, and what you give up.' }),
      h('div', { class: 'cards' }, [
        h('section', { class: 'card' }, [
          h('h2', { text: 'Licence questions' }),
          h('p', { text: 'Find a licence that matches what you want others to be able to do with your software.' }),
          h('div', { class: 'row' }, [
            button(started ? 'Continue' : 'Start', function () { go('tree'); }, 'btn primary'),
            started ? button('Start over', startOver) : null
          ])
        ]),
        h('section', { class: 'card' }, [
          h('h2', { text: 'Visibility' }),
          h('p', { text: 'Three separate questions: public repository, tarball, gated download or closed build.' }),
          button('Open', function () { go('visibility'); })
        ]),
        h('section', { class: 'card' }, [
          h('h2', { text: 'Compare all' }),
          h('p', { text: 'Every licence in the tool side by side: rights, standing and the official text.' }),
          button('Open', function () { go('compare'); })
        ])
      ]),
      h('p', { class: 'hint', text: 'Everything runs in this page. No network calls, no analytics, no cookies.' })
    ];
  }

  function startOver() {
    state.path = [];
    persist();
    go('tree');
  }

  function back() {
    if (state.path.length === 0) return go('home');
    state.path.pop();
    persist();
    render();
  }

  function viewTree() {
    var w = walk(state.path);
    if (!w) { state.path = []; w = walk([]); }
    return w.leaf ? viewResult(w) : viewQuestion(w);
  }

  function viewQuestion(w) {
    var n = state.path.length + 1;
    var total = state.path.length + longestFrom(w.id);
    var q = w.question;
    return [
      h('div', { class: 'progress' }, [
        h('span', { id: 'progress-label', text: 'Question ' + n + ' of at most ' + total }),
        h('progress', { max: String(total), value: String(n - 1), 'aria-labelledby': 'progress-label' })
      ]),
      h('h1', { tabindex: '-1', class: 'question', text: q.text }),
      q.help ? h('p', { class: 'help', text: q.help }) : null,
      h('div', { class: 'answers', role: 'group', 'aria-label': 'Answers' }, q.answers.map(function (a, i) {
        return button(a.label, function () { state.path.push(i); persist(); render(); }, 'btn answer');
      })),
      h('div', { class: 'row' }, [
        button('Back', back),
        state.path.length ? button('Start over', startOver) : null
      ])
    ];
  }

  function licenceCard(id) {
    var L = D.licences[id];
    var parts = [
      h('h3', { text: L.name }),
      h('p', { class: 'label ' + L.verification, text: D.labels[L.verification] })
    ];
    if (L.allows.length) parts.push(h('h4', { text: 'What it allows' }), list(L.allows));
    if (L.forbids.length) parts.push(h('h4', { text: 'What it forbids' }), list(L.forbids));
    if (L.tradeoffs.length) parts.push(h('h4', { text: 'Trade-offs' }), list(L.tradeoffs));
    parts.push(h('h4', { text: 'Standing' }), h('dl', {}, [
      h('dt', { text: 'OSI-approved' }), h('dd', { text: L.osi }),
      h('dt', { text: 'SPDX identifier' }), h('dd', { text: L.spdx }),
      h('dt', { text: 'Use and adopters' }), h('dd', { text: L.adopters })
    ]));
    parts.push(h('p', { class: 'official' }, [
      'Official text: ',
      h('a', { href: L.url, rel: 'noopener noreferrer', target: '_blank', text: L.url })
    ]));
    return h('article', { class: 'licence' }, parts);
  }

  function lawyerText(leaf) {
    if (leaf.lawyer === 'only') return 'Result: talk to a lawyer';
    if (leaf.lawyer === 'also') return 'Part of this route needs a lawyer';
    return null;
  }

  function viewResult(w) {
    var leaf = w.leaf;
    var status = h('p', { class: 'status no-print', role: 'status', 'aria-live': 'polite' });
    var fallback = h('div', { class: 'no-print' });
    var badge = lawyerText(leaf);
    return [
      h('p', { class: 'eyebrow', text: leaf.lawyer === 'only' ? 'Your result' : 'A licence to look at' }),
      h('h1', { tabindex: '-1', text: leaf.title }),
      badge ? h('p', { class: 'badge', text: badge }) : null,
      disclaimerBox(),
      h('h2', { text: 'Why' }),
      h('p', { text: leaf.why }),
      leaf.lawyerWhy ? h('p', { class: 'lawyer-why' }, [h('strong', { text: 'Where the lawyer comes in: ' }), leaf.lawyerWhy]) : null,
      leaf.notes ? list(leaf.notes, 'notes') : null,
      leaf.licences.length ? h('h2', { text: leaf.licences.length > 1 ? 'The licences' : 'The licence' }) : null,
      h('div', {}, leaf.licences.map(licenceCard)),
      h('h2', { text: 'Your answers' }),
      h('ol', { class: 'trail' }, w.steps.map(function (s) {
        return h('li', {}, [s.question.text, h('br'), h('strong', { text: s.answer.label })]);
      })),
      h('h2', { text: 'For every result' }),
      list(D.leafFooter),
      h('div', { class: 'row no-print' }, [
        button('Back', back),
        button('Start over', startOver),
        button('Print', function () { window.print(); }),
        button('Copy as plain text', function () { copyText(resultText(w), status, fallback); })
      ]),
      status,
      fallback,
      h('p', { class: 'print-only', text: 'Content as of ' + D.meta.contentDate + '. Questions: ' + D.meta.contact })
    ];
  }

  function resultText(w) {
    var leaf = w.leaf;
    var out = [D.meta.title, '', 'RESULT: ' + leaf.title];
    var badge = lawyerText(leaf);
    if (badge) out.push(badge + '.');
    out.push('', 'NOT LEGAL ADVICE. ' + D.disclaimer.short, '', 'WHY', leaf.why);
    if (leaf.lawyerWhy) out.push('Where the lawyer comes in: ' + leaf.lawyerWhy);
    (leaf.notes || []).forEach(function (n) { out.push('Note: ' + n); });
    leaf.licences.forEach(function (id) {
      var L = D.licences[id];
      out.push('', L.name.toUpperCase(), D.labels[L.verification]);
      [['Allows', L.allows], ['Forbids', L.forbids], ['Trade-offs', L.tradeoffs]].forEach(function (g) {
        if (!g[1].length) return;
        out.push(g[0] + ':');
        g[1].forEach(function (t) { out.push('  - ' + t); });
      });
      out.push('OSI-approved: ' + L.osi, 'SPDX identifier: ' + L.spdx, 'Use and adopters: ' + L.adopters, 'Official text: ' + L.url);
    });
    out.push('', 'YOUR ANSWERS');
    w.steps.forEach(function (s, i) { out.push((i + 1) + '. ' + s.question.text, '   ' + s.answer.label); });
    out.push('', 'FOR EVERY RESULT');
    D.leafFooter.forEach(function (t) { out.push('  - ' + t); });
    out.push('', 'Content as of ' + D.meta.contentDate + '.');
    return out.join('\n');
  }

  function copyText(text, status, fallback) {
    function shown() {
      // Clipboard not available: show the text so it can be copied by hand.
      fallback.textContent = '';
      var ta = h('textarea', { readonly: true, rows: '14', 'aria-label': 'Result as plain text' });
      ta.value = text;
      fallback.appendChild(ta);
      ta.focus();
      ta.select();
      status.textContent = 'Copying is not available here. The text is selected below: copy it by hand.';
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { status.textContent = 'Copied.'; }, shown);
    } else {
      shown();
    }
  }

  function viewVisibility() {
    var V = D.visibility;
    var blocks = V.questions.map(function (q, qi) {
      var advice = h('p', { class: 'advice', role: 'status', 'aria-live': 'polite' });
      function show() {
        var a = state.vis[qi];
        advice.textContent = a == null ? '' : q.answers[a].advice;
        advice.hidden = a == null;
      }
      var options = q.answers.map(function (a, ai) {
        var id = q.id + '-' + ai;
        return h('div', { class: 'option' }, [
          h('input', {
            type: 'radio', name: q.id, id: id, checked: state.vis[qi] === ai,
            onchange: function () { state.vis[qi] = ai; persist(); show(); }
          }),
          h('label', { for: id, text: a.label })
        ]);
      });
      show();
      return h('fieldset', {}, [
        h('legend', { text: (qi + 1) + '. ' + q.text }),
        q.help ? h('p', { class: 'help', text: q.help }) : null,
        h('div', { class: 'options' }, options),
        advice
      ]);
    });
    return [
      h('h1', { tabindex: '-1', text: V.title }),
      h('p', { class: 'lead', text: V.intro }),
      disclaimerBox(),
      h('form', { onsubmit: function (e) { e.preventDefault(); } }, blocks),
      h('div', { class: 'row no-print' }, [
        button('Clear answers', function () {
          state.vis = state.vis.map(function () { return null; });
          persist();
          render();
        }),
        button('Print', function () { window.print(); })
      ])
    ];
  }

  function viewCompare() {
    var cols = D.matrixColumns;
    var head = h('tr', {}, [h('th', { scope: 'col', text: 'Licence' })]
      .concat(cols.map(function (c) { return h('th', { scope: 'col', text: c.label }); }))
      .concat([h('th', { scope: 'col', text: 'OSI' }), h('th', { scope: 'col', text: 'SPDX id' }), h('th', { scope: 'col', text: 'Use and adopters' })]));
    var rows = D.compareOrder.map(function (id) {
      var L = D.licences[id];
      var first = h('th', { scope: 'row' }, [
        h('a', { href: L.url, rel: 'noopener noreferrer', target: '_blank', text: L.name }),
        L.verification !== 'verified' ? h('span', { class: 'label ' + L.verification, text: D.labelsShort[L.verification] }) : null
      ]);
      var cells = L.matrix
        ? cols.map(function (c) { return h('td', { text: L.matrix[c.key] }); })
        : [h('td', { colspan: String(cols.length), class: 'muted', text: D.labels[L.verification] })];
      return h('tr', {}, [first].concat(cells, [h('td', { text: L.osi }), h('td', { text: L.spdx }), h('td', { text: L.adopters })]));
    });
    var B = D.bespoke;
    rows.push(h('tr', {}, [
      h('th', { scope: 'row', text: B.name }),
      h('td', { colspan: String(cols.length), class: 'muted', text: B.note }),
      h('td', { text: B.osi }), h('td', { text: B.spdx }), h('td', { text: B.adopters })
    ]));
    return [
      h('h1', { tabindex: '-1', text: 'Compare all licences' }),
      h('p', { class: 'lead', text: 'Rights as read in each licence text on ' + D.meta.contentDate + ', unless a cell or a row says otherwise. The licence name links to the official text.' }),
      disclaimerBox(),
      h('div', { class: 'table-wrap', role: 'region', 'aria-label': 'Licence comparison table, scrolls sideways', tabindex: '0' }, [
        h('table', {}, [h('thead', {}, [head]), h('tbody', {}, rows)])
      ]),
      h('h2', { text: 'Notes on EU and Dutch law that apply to every licence' }),
      h('ul', { class: 'eu-notes' }, D.euNotes.map(function (n) {
        return h('li', {}, [
          h('strong', { text: n.title + '. ' }),
          n.text,
          n.label ? h('span', { class: 'label', text: ' (' + D.labels[n.label] + ')' }) : null
        ]);
      })),
      h('h2', { text: 'How to read the labels' }),
      list([
        'No label: the point was read in the primary text.',
        'search-level: ' + D.labels['search-level'].replace('search-level: ', '') + '.',
        'not verified: ' + D.labels['not-verified'].replace('not verified: ', '') + '.'
      ])
    ];
  }

  /* ---------- render ---------- */

  function render() {
    var view = state.ack ? state.view : 'gate';
    var body = { gate: viewGate, home: viewHome, tree: viewTree, visibility: viewVisibility, compare: viewCompare }[view]();
    app.textContent = '';
    if (view !== 'gate') app.appendChild(topNav(view));
    app.appendChild(h('main', { id: 'main', class: 'view view-' + view }, body));
    if (view !== 'gate') app.appendChild(saveControl());
    var h1 = app.querySelector('h1');
    if (h1) h1.focus();
    window.scrollTo(0, 0);
  }

  loadSaved();
  render();
})();
