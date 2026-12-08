/*
 * Repo license selector: the content.
 *
 * Everything the questionnaire says lives in this file: the disclaimer, the
 * questions, the answers, the results and the licence facts. The rendering
 * code in app.js holds no legal content, so this file can be reviewed and
 * corrected on its own.
 *
 * Source: a legal information review of the licence texts, dated 2026-12-07.
 * Each licence carries a "verification" value from a fixed vocabulary:
 *   "verified"       the rights were read in the official text, at the
 *                    address given in "url", during that review
 *   "verified-copy"  the rights were read in a copy of the text published by
 *                    the Open Source Initiative and by SPDX, because the
 *                    publisher's own site could not be reached that day
 * Single facts that rest on a search summary are labelled "search-level";
 * facts that rest on general knowledge are labelled "not verified". A fact
 * introduced with "Analysis:" is a conclusion drawn from the texts, not a
 * sentence found in them.
 *
 * Usage figures come from the GitHub Innovation Graph, licenses.csv, quarter
 * 2026 Q2: the number of developers who pushed to a public repository with
 * that licence, summed over all reported economies.
 *
 * Plain script on purpose (no module syntax), so the page also works when
 * index.html is opened straight from disk.
 */
(function (root) {
  'use strict';

  var meta = {
    title: 'Which licence fits my software?',
    contentDate: '2026-12-07',
    perspective: 'EU',
    contact: 'info@neleus.eu',
    maxQuestions: 10,
    usageSource: 'GitHub Innovation Graph, licenses.csv, 2026 Q2',
    usageUrl: 'https://github.com/github/innovationgraph'
  };

  var disclaimer = {
    heading: 'Read this first: this is not legal advice',
    points: [
      'This tool gives general information. It is not legal advice, and using it creates no lawyer-client relationship with anyone.',
      'A licence has consequences that depend on your code, your contributors, your dependencies, your customers and your jurisdiction. A questionnaire cannot see any of those. In particular, it does not check whether a licence is compatible with the licences of the code you depend on.',
      'A licence choice is hard to undo. Copies you have already released stay under the licence they were released under, and a later change needs the agreement of everyone who holds copyright in the code.',
      'A licence covers copyright and sometimes patents. It does not settle your other duties, such as product security rules, product liability, consumer law, privacy law, export control or trade marks.',
      'As far as the law allows, the authors accept no liability for decisions based on this tool.',
      'Before you publish software or change a licence, read the official licence text and consult a qualified lawyer.',
      'The content is written from an EU perspective and reflects the licence texts as read on 2026-12-07. The law is not the same in every EU member state. Licence texts and law change, so a result may be out of date when you read it.'
    ],
    short: 'General information, not legal advice. No lawyer-client relationship. As far as the law allows, no liability for decisions based on it. It does not check your dependencies, and a licence choice is hard to undo. Written from an EU perspective, content as of 2026-12-07; licence texts and law change, and the law differs between member states. Read the official licence text and consult a qualified lawyer before you publish or change a licence.',
    acknowledge: 'I understand, continue'
  };

  /* The fixed vocabulary for a licence is verificationValues. The other two labels mark single facts. */
  var verificationValues = ['verified', 'verified-copy'];

  var labels = {
    verified: 'Verified: read in the official licence text on 2026-12-07.',
    'verified-copy': 'Verified against a copy: read on 2026-12-07 in the copies of the text published by the Open Source Initiative and by SPDX, because the publisher\'s own site could not be reached.',
    'search-level': 'search-level: taken from a search summary, not from the page itself',
    'not-verified': 'not verified: general knowledge only'
  };

  /* Shown next to the licence name in the compare table when a licence is not plainly "verified". */
  var labelsShort = {
    'verified-copy': 'Read in a copy of the text'
  };

  var matrixColumns = [
    { key: 'internalUse', label: 'Free internal commercial use' },
    { key: 'modification', label: 'Modification' },
    { key: 'redistribution', label: 'Redistribution' },
    { key: 'hosting', label: 'Hosting or SaaS for others' },
    { key: 'licenceKeys', label: 'Licence-key circumvention' },
    { key: 'patent', label: 'Patent grant' },
    { key: 'converts', label: 'Converts to open source' }
  ];

  /* ------------------------------------------------------------------ */
  /* Decision tree                                                       */
  /* ------------------------------------------------------------------ */

  var start = 'Q0';

  var questions = {
    Q0: {
      text: 'Do you own all the code you want to license?',
      help: 'Owning it all means: no outside contributors without a signed contributor agreement, and no copyleft dependencies linked in.',
      answers: [
        { label: 'Yes', next: 'QK' },
        { label: 'No, or I am not sure', next: 'LEAF_OWNERSHIP' }
      ]
    },
    QK: {
      text: 'What are you publishing?',
      help: 'Software licences and content licences are different tools. A repository can hold both: code under one licence, documentation under another.',
      answers: [
        { label: 'Software: source code', next: 'Q1' },
        { label: 'Content, not code: documentation, text, images or data', next: 'QC' },
        { label: 'Nothing decided yet: I plan to publish it without a licence', next: 'LEAF_NO_LICENCE' }
      ]
    },
    QC: {
      text: 'What must people do when they reuse your content?',
      answers: [
        { label: 'Nothing. I give up my rights as far as the law allows', next: 'LEAF_CC0' },
        { label: 'Credit me', next: 'LEAF_CC_BY' },
        { label: 'Credit me, and share their adaptations under the same terms', next: 'LEAF_CC_BY_SA' }
      ]
    },
    Q1: {
      text: 'May other people pass your software on and build products or services from it without asking you?',
      help: 'Yes leads to the open source licences. No leads to the source-available licences, where you keep some uses for yourself.',
      answers: [
        { label: 'Yes', next: 'Q2' },
        { label: 'No', next: 'Q3' }
      ]
    },
    Q2: {
      text: 'When others change your code and pass it on, must they share their changes under your licence?',
      help: 'A licence that demands this is called copyleft. A licence that does not is called permissive.',
      answers: [
        { label: 'No, they may keep their changes closed', next: 'QP' },
        { label: 'Yes', next: 'QCL' }
      ]
    },
    QP: {
      text: 'What must they do when they reuse your code?',
      answers: [
        { label: 'Keep my copyright notice and the licence text with it', next: 'QPERM' },
        { label: 'Nothing at all, not even credit me', next: 'QPD' }
      ]
    },
    QPERM: {
      text: 'What matters most to you in a permissive licence?',
      answers: [
        { label: 'Nothing special: the shortest, best known text', next: 'LEAF_SIMPLE' },
        { label: 'An explicit patent licence from every contributor', next: 'LEAF_APACHE' },
        { label: 'My name must not be used to promote their products', next: 'LEAF_BSD3' },
        { label: 'People who ship only compiled programs need not include my notice', next: 'LEAF_BOOST' }
      ]
    },
    QPD: {
      text: 'Do you want to give up your copyright, or keep it and simply ask for nothing?',
      help: 'Giving up copyright is a public domain dedication. Not every country lets an author do that completely, so these texts carry a fallback licence.',
      answers: [
        { label: 'Give it up: dedicate the code to the public domain', next: 'LEAF_PUBLIC_DOMAIN' },
        { label: 'Keep it, and grant everything with no conditions', next: 'LEAF_NO_ATTRIBUTION' }
      ]
    },
    QCL: {
      text: 'How far must the duty to share changes reach?',
      answers: [
        { label: 'Only the files of mine that they change', next: 'LEAF_FILE_COPYLEFT' },
        { label: 'My library as a whole, but a program that only links to it may stay closed', next: 'QLIB' },
        { label: 'The whole program that contains my code', next: 'QWHOLE' },
        { label: 'The whole program, also when it is only run as a network service', next: 'QNET' },
        { label: 'The whole work, in a licence drafted for EU law with a governing-law clause', next: 'LEAF_EUPL' }
      ]
    },
    QLIB: {
      text: 'Must programs licensed under GPL version 2 only be able to use your library?',
      help: 'Some older projects say "version 2 only" and cannot take code under version 3 terms. If you do not know of such a project, answer No.',
      answers: [
        { label: 'No', next: 'LEAF_LGPL3' },
        { label: 'Yes', next: 'LEAF_LGPL21' }
      ]
    },
    QWHOLE: {
      text: 'Must your code be combinable with code licensed under GPL version 2 only?',
      help: 'Some older projects say "version 2 only" and cannot take code under version 3 terms. If you do not know of such a project, answer No.',
      answers: [
        { label: 'No', next: 'LEAF_GPL3' },
        { label: 'Yes', next: 'LEAF_GPL2' }
      ]
    },
    QNET: {
      text: 'Do you also want to sell exceptions to people who cannot accept those terms?',
      answers: [
        { label: 'No', next: 'LEAF_AGPL' },
        { label: 'Yes', next: 'LEAF_AGPL_DUAL' }
      ]
    },
    Q3: {
      text: 'Who may use it without paying?',
      answers: [
        { label: 'Nobody beyond a short trial', next: 'LEAF_TRIAL' },
        { label: 'Only non-commercial users', next: 'Q4' },
        { label: 'Only small businesses', next: 'LEAF_SMALL_BUSINESS' },
        { label: 'Any organisation, for its own internal use', next: 'Q5' }
      ]
    },
    Q4: {
      text: 'May non-commercial users change it and share it?',
      answers: [
        { label: 'Yes', next: 'LEAF_NONCOMMERCIAL' },
        { label: 'No', next: 'LEAF_STRICT' }
      ]
    },
    Q5: {
      text: 'May users give copies to others?',
      answers: [
        { label: 'No, copies come only from me', next: 'Q6' },
        { label: 'Yes, as long as they do not undercut me', next: 'Q7' }
      ]
    },
    Q6: {
      text: 'Must the licence text itself do any of these: forbid tampering with licence keys, name hosting in so many words, or cover private consumers?',
      answers: [
        { label: 'No', next: 'LEAF_INTERNAL_USE' },
        { label: 'Yes, at least one of them', next: 'LEAF_BESPOKE' }
      ]
    },
    Q7: {
      text: 'Should each release become fully open source after a fixed delay?',
      answers: [
        { label: 'Yes, after two years', next: 'Q8' },
        { label: 'Yes, on my own schedule (up to four years) with my own production-use wording', next: 'LEAF_BUSL' },
        { label: 'No', next: 'Q9' }
      ]
    },
    Q8: {
      text: 'Do paid features sit in the same code behind a licence key?',
      answers: [
        { label: 'Yes', next: 'LEAF_FCL' },
        { label: 'No', next: 'LEAF_FSL' }
      ]
    },
    Q9: {
      text: 'What exactly must be stopped?',
      answers: [
        { label: 'Offering it as a hosted service, and bypassing licence keys', next: 'LEAF_ELASTIC' },
        { label: 'Any competing product, hosted or not', next: 'LEAF_SHIELD' },
        { label: 'Commercial redistribution, with internal and personal use free', next: 'LEAF_SUL' },
        { label: 'Only selling it, on top of a permissive licence', next: 'LEAF_COMMONS_CLAUSE' }
      ]
    }
  };

  /*
   * lawyer: "only"  the result is "talk to a lawyer", no licence is recommended
   *         "also"  a licence is named, and part of the route needs a lawyer
   *         "no"    a licence is named (the general footer still applies)
   */
  var leaves = {
    LEAF_OWNERSHIP: {
      title: 'Talk to a lawyer first',
      lawyer: 'only',
      licences: [],
      why: 'You do not own all the code, or you are not sure. You may not be free to choose a licence at all.',
      lawyerWhy: 'Outside contributions without a signed contributor agreement, and copyleft dependencies linked into your code, can both limit which licences you may use. Sort out ownership before you pick one.'
    },
    LEAF_NO_LICENCE: {
      title: 'No licence: all rights reserved, and a trap',
      lawyer: 'no',
      licences: ['no-licence'],
      why: 'Publishing without a licence is not the same as publishing freely. Copyright applies by default, so nobody may copy, change or redistribute your code, even though everyone can read it. On GitHub, other users may still view and fork the repository inside GitHub, because the terms of service say so.',
      notes: [
        'If you want people to use the code, go back and pick a licence. If you want to keep every right, say so in the repository so that nobody has to guess.',
        'Adding a licence later is always possible. Taking one away is not: copies released under a licence stay under it.'
      ]
    },
    LEAF_CC0: {
      title: 'CC0 1.0 (public domain dedication)',
      lawyer: 'no',
      licences: ['cc0-1.0'],
      why: 'You are publishing content, not code, and you ask nothing of the people who reuse it. CC0 waives your rights as far as the law allows and adds a fallback licence for countries where a waiver does not work.'
    },
    LEAF_CC_BY: {
      title: 'Creative Commons Attribution 4.0 (CC BY 4.0)',
      lawyer: 'no',
      licences: ['cc-by-4.0'],
      why: 'You are publishing content, not code, and the one thing you ask is credit. CC BY 4.0 lets anyone share and adapt the material if they credit you and say what they changed.',
      notes: ['Do not use this licence for software. Its publisher recommends against that. For the code in the same repository, answer the questionnaire again and choose "Software".']
    },
    LEAF_CC_BY_SA: {
      title: 'Creative Commons Attribution-ShareAlike 4.0 (CC BY-SA 4.0)',
      lawyer: 'no',
      licences: ['cc-by-sa-4.0'],
      why: 'You are publishing content, not code. You ask for credit, and adaptations must be shared under the same licence or one that Creative Commons lists as compatible.',
      notes: ['Do not use this licence for software. Its publisher recommends against that. For the code in the same repository, answer the questionnaire again and choose "Software".']
    },
    LEAF_SIMPLE: {
      title: 'MIT, or its close relatives ISC and BSD 2-Clause',
      lawyer: 'no',
      licences: ['mit', 'isc', 'bsd-2-clause'],
      why: 'Others may pass the software on and build on it, they may keep their changes closed, and all you ask is that your copyright notice and the licence text stay with the code. These three short licences do that. For a founder they are equivalent in effect.',
      notes: [
        'The difference in one line: MIT is by far the most used and spells out the rights most fully (including sublicensing and selling copies); ISC says the same in fewer words; BSD 2-Clause states separate notice rules for source and for binary form.',
        'None of the three contains an express patent licence. If patents matter, look at Apache-2.0.'
      ]
    },
    LEAF_APACHE: {
      title: 'Apache License 2.0',
      lawyer: 'no',
      licences: ['apache-2.0'],
      why: 'Others may pass the software on and build on it, and they may keep their changes closed. You also want the licence to carry an express patent licence from every contributor. Apache-2.0 has one, and it ends for anyone who sues claiming that the software infringes a patent.'
    },
    LEAF_BSD3: {
      title: 'BSD 3-Clause',
      lawyer: 'no',
      licences: ['bsd-3-clause'],
      why: 'Others may pass the software on and build on it, and they may keep their changes closed. You also want it written down that your name may not be used to endorse or promote their products. BSD 3-Clause adds exactly that clause to the two notice rules of BSD 2-Clause.',
      notes: ['The clause is a statement in a copyright licence. It is not a substitute for registering a trade mark.']
    },
    LEAF_BOOST: {
      title: 'Boost Software License 1.0',
      lawyer: 'no',
      licences: ['bsl-1.0'],
      why: 'Others may pass the software on and build on it, and they may keep their changes closed. The notice must stay with the source, but people who ship only compiled programs do not have to include it. The Boost licence says so in its text, which suits libraries that end up inside other programs.',
      notes: ['Do not confuse its short name, BSL-1.0, with the Business Source License, whose short name is BUSL-1.1.']
    },
    LEAF_PUBLIC_DOMAIN: {
      title: 'The Unlicense, or CC0 1.0',
      lawyer: 'no',
      licences: ['unlicense', 'cc0-1.0'],
      why: 'You want to give up your copyright in the code and ask for nothing, not even credit. Both texts dedicate the work to the public domain and add a fallback for countries where an author cannot simply do that.',
      notes: [
        'The difference in one line: the Unlicense is written for software and is approved by the Open Source Initiative; CC0 has the more careful fallback licence but is not OSI-approved and says in so many words that it licenses no patent rights.',
        'In the EU an author cannot give up every right. Moral rights stay with you in most member states, so the fallback wording matters (not verified: general knowledge).'
      ]
    },
    LEAF_NO_ATTRIBUTION: {
      title: 'BSD Zero Clause (0BSD), or MIT No Attribution (MIT-0)',
      lawyer: 'no',
      licences: ['0bsd', 'mit-0'],
      why: 'You keep your copyright and grant everything, with no conditions at all: nobody has to keep your notice or credit you. These are ordinary licences, not public domain dedications, so they work the same way in every country.',
      notes: ['The difference in one line: 0BSD is the ISC licence with the notice condition removed; MIT-0 is the MIT licence with the notice condition removed, so it keeps the fuller MIT list of rights.']
    },
    LEAF_FILE_COPYLEFT: {
      title: 'MPL-2.0, or EPL-2.0',
      lawyer: 'no',
      licences: ['mpl-2.0', 'epl-2.0'],
      why: 'Others may pass the software on and build on it. Changes to your own files must be shared under your licence, but new files of theirs, and a larger program around your code, may stay closed. Both licences work that way and both carry an express patent licence.',
      notes: ['The difference in one line: MPL-2.0 draws the line at the file and can be combined with GPL code unless you opt out; EPL-2.0 draws it at "modified works" of the program, is the house licence of Eclipse Foundation projects, and can be combined with GPL code only if you opt in.']
    },
    LEAF_LGPL3: {
      title: 'GNU Lesser General Public License 3.0 (LGPL-3.0)',
      lawyer: 'no',
      licences: ['lgpl-3.0'],
      why: 'You are licensing a library. Changes to the library itself must stay open, but a program that only uses the library may be distributed under its own terms, as long as users can replace the library with a changed version.'
    },
    LEAF_LGPL21: {
      title: 'GNU Lesser General Public License 2.1 (LGPL-2.1)',
      lawyer: 'no',
      licences: ['lgpl-2.1'],
      why: 'You are licensing a library that programs under GPL version 2 only must be able to use. Changes to the library must stay open, and a program that only uses it may be distributed under its own terms. Version 2.1 lets a copy be switched to the GPL, version 2 or later.',
      notes: ['Version 2.1 has no express patent licence. If you do not need the link with version 2 only projects, version 3.0 is the more modern text.']
    },
    LEAF_GPL3: {
      title: 'GNU General Public License 3.0 (GPL-3.0)',
      lawyer: 'no',
      licences: ['gpl-3.0'],
      why: 'Others may pass the software on and build on it, and when they distribute a changed or extended version, the whole program must be under the same licence, with its source.',
      notes: ['Running the software as a network service is not distribution under this licence. If that gap matters to you, go back and choose the network service answer.']
    },
    LEAF_GPL2: {
      title: 'GNU General Public License 2.0 (GPL-2.0)',
      lawyer: 'no',
      licences: ['gpl-2.0'],
      why: 'Others may pass the software on and build on it, the whole program must stay under the same licence when it is distributed, and your code must be combinable with projects that are under version 2 only.',
      notes: [
        'You choose between "version 2 only" and "version 2 or any later version" in the notice you put on your files. "Or later" keeps the door to version 3 open; "only" closes it.',
        'Version 2 has no express patent licence and no grace period after a breach. Choose it for compatibility, not as a default.'
      ]
    },
    LEAF_AGPL: {
      title: 'AGPL-3.0',
      lawyer: 'no',
      licences: ['agpl-3.0'],
      why: 'Others may pass the software on and build on it, and the whole program must stay under the same licence. On top of that, someone who changes it and lets people use the changed version over a network must offer those users the source.'
    },
    LEAF_AGPL_DUAL: {
      title: 'AGPL-3.0 plus a commercial licence',
      lawyer: 'also',
      licences: ['agpl-3.0'],
      why: 'You want changes to stay open, also for network services, and you want to sell exceptions to people who cannot accept those terms. That is the dual licence model: AGPL-3.0 for everyone, a separate commercial licence for paying customers.',
      lawyerWhy: 'You can only sell exceptions for code you hold the rights to. The contributor agreement that secures those rights, and the commercial terms, need a lawyer.'
    },
    LEAF_EUPL: {
      title: 'European Union Public Licence 1.2 (EUPL-1.2)',
      lawyer: 'no',
      licences: ['eupl-1.2'],
      why: 'You want a copyleft licence written for EU law. The EUPL is published by the European Commission, every approved language version has the same value, it names the governing law and the court, and its duty to share also covers giving others access to the software online.',
      notes: ['Its copyleft is softer than it looks: a compatibility clause lets a combined work move to one of the licences in its appendix, such as the GPL or MPL-2.0.']
    },
    LEAF_TRIAL: {
      title: 'PolyForm Free Trial, or a proprietary EULA',
      lawyer: 'also',
      licences: ['polyform-free-trial'],
      why: 'Nobody may use the software without paying beyond a short trial. PolyForm Free Trial is a standard text for evaluation only. The alternative is your own proprietary licence agreement (EULA).',
      lawyerWhy: 'The trial licence covers the trial only. The paid licence that follows it, or a proprietary EULA, is drafted for you, so that part needs a lawyer.'
    },
    LEAF_SMALL_BUSINESS: {
      title: 'PolyForm Small Business',
      lawyer: 'no',
      licences: ['polyform-small-business'],
      why: 'You keep commercial use for yourself, except that small businesses may use the software without paying. PolyForm Small Business sets the size limit in its text: fewer than 100 people and less than 1,000,000 US dollars of revenue.'
    },
    LEAF_NONCOMMERCIAL: {
      title: 'PolyForm Noncommercial',
      lawyer: 'no',
      licences: ['polyform-noncommercial'],
      why: 'Only non-commercial users may use the software without paying, and they may change it and share it.'
    },
    LEAF_STRICT: {
      title: 'PolyForm Strict',
      lawyer: 'no',
      licences: ['polyform-strict'],
      why: 'Only non-commercial users may use the software without paying, and the licence gives them no right to change it or share it.',
      notes: ['In the EU a lawful user keeps some rights whatever the licence says: a back-up copy, studying how the program works, and decompiling for interoperability. See the notes on EU law under "Compare all licences".']
    },
    LEAF_INTERNAL_USE: {
      title: 'PolyForm Internal Use',
      lawyer: 'no',
      licences: ['polyform-internal-use'],
      why: 'Any organisation may use the software for its own internal business operations without paying, copies come only from you, and you do not need the licence text itself to deal with licence keys, hosting or private consumers.',
      notes: ['Ship paid parts as separate packages under their own agreement.']
    },
    LEAF_BESPOKE: {
      title: 'Talk to a lawyer: no standard licence does all of this',
      lawyer: 'only',
      licences: [],
      why: 'You want free internal use, no copies from anyone but you, and a licence text that itself forbids tampering with licence keys, names hosting, or covers private consumers. None of the standard licences compared here does all of this unmodified.',
      lawyerWhy: 'The two routes are a bespoke EULA, or a standard licence plus separate terms that users accept. Both need a lawyer.'
    },
    LEAF_BUSL: {
      title: 'Business Source License 1.1',
      lawyer: 'also',
      licences: ['busl-1.1'],
      why: 'Users may pass copies on, and each release becomes open source on a schedule you set (four years per version at the latest), with your own wording for what production use is allowed.',
      lawyerWhy: 'The Additional Use Grant is a paragraph you draft yourself. Without it the licence grants only non-production use, so that paragraph needs a lawyer.'
    },
    LEAF_FCL: {
      title: 'Fair Core License',
      lawyer: 'no',
      licences: ['fcl-1.0'],
      why: 'Users may pass copies on as long as they do not compete with you, each release becomes open source after two years, and paid features sit in the same code behind a licence key. The Fair Core License addresses licence keys in its text.',
      notes: ['Read the trade-off about its disclaimer clause before you rely on this licence in the EU.']
    },
    LEAF_FSL: {
      title: 'Functional Source License (FSL-1.1)',
      lawyer: 'no',
      licences: ['fsl-1.1'],
      why: 'Users may pass copies on as long as they do not compete with you, each release becomes open source after two years, and there are no paid features behind a licence key in the same code.'
    },
    LEAF_ELASTIC: {
      title: 'Elastic License 2.0',
      lawyer: 'no',
      licences: ['elastic-2.0'],
      why: 'Users may pass copies on, releases do not convert to open source, and the two things to stop are offering the software as a hosted service and bypassing licence keys. Elastic License 2.0 names both in its text.'
    },
    LEAF_SHIELD: {
      title: 'PolyForm Shield',
      lawyer: 'no',
      licences: ['polyform-shield'],
      why: 'Users may pass copies on, releases do not convert to open source, and the thing to stop is any competing product, hosted or not, paid or free.'
    },
    LEAF_SUL: {
      title: 'Sustainable Use License 1.0',
      lawyer: 'no',
      licences: ['sul-1.0'],
      why: 'Releases do not convert to open source. Users may use the software for their own internal business purposes or for non-commercial or personal use, and may pass copies on only free of charge and for non-commercial purposes.'
    },
    LEAF_COMMONS_CLAUSE: {
      title: 'Commons Clause on top of a permissive licence',
      lawyer: 'also',
      licences: ['commons-clause'],
      why: 'Users may pass copies on, releases do not convert to open source, and the only thing to stop is selling the software. In the Commons Clause, selling means providing a product or service whose value comes substantially from the software for a fee or other consideration, and that includes paid hosting, consulting and support.',
      lawyerWhy: 'The Commons Clause is a rider added to another licence, and scanners do not recognise it. Combining it with a base licence needs a lawyer.'
    }
  };

  var leafFooter = [
    'In the EU, the Cyber Resilience Act (Regulation (EU) 2024/2847) can make you a "manufacturer" with security duties when you supply software in the course of a commercial activity. For free and open-source software that depends on whether you monetise it (recital 18). No licence takes you out of it.',
    'Consumer sales, and any licence change on a project with outside contributors, need a lawyer.',
    'This tool does not check whether the licence fits the licences of your dependencies.'
  ];

  /* ------------------------------------------------------------------ */
  /* Licence facts                                                       */
  /* ------------------------------------------------------------------ */

  var NOT_ADDRESSED = 'Not addressed';
  var OPEN_KEYS = 'Not addressed. Any user may change the code, so a licence check can be removed';
  var OPEN_ALREADY = 'Already open source';
  var NO_LAW_CLAUSE = 'The text chooses no governing law or court.';

  function usage(rank, count) {
    return 'Usage on GitHub: rank ' + rank + ' of the identified licences in 2026 Q2, about ' + count + ' developers pushing to public repositories under it (GitHub Innovation Graph).';
  }

  var licences = {
    'polyform-internal-use': {
      name: 'PolyForm Internal Use 1.0.0',
      url: 'https://polyformproject.org/licenses/internal-use/1.0.0',
      verification: 'verified',
      osi: 'No',
      spdx: 'None. It is not on the SPDX licence list.',
      adopters: 'None found on the PolyForm adopters page (search-level).',
      matrix: {
        internalUse: 'Yes: "internal business operations of you and your company"',
        modification: 'Yes, for the permitted purpose',
        redistribution: 'No: "you may not distribute the software"',
        hosting: 'Not named. Excluded only by inference from "internal business operations"',
        licenceKeys: NOT_ADDRESSED,
        patent: 'Yes, with a patent defence clause',
        converts: 'No'
      },
      allows: [
        'Free use for the internal business operations of the user and their company, including commercial use. "Company" includes organisations under common control.',
        'Changes and new works based on the software, for that permitted purpose.'
      ],
      forbids: [
        'Distributing the software. Copies come only from you.',
        'Sublicensing or transferring the licence.'
      ],
      tradeoffs: [
        'Hosting for others is not named in the text. It is excluded only by inference from "internal business operations".',
        'Tampering with licence keys is not addressed. Because internal changes are allowed, the text does not stop a user from changing a check in their own copy.',
        'It does not cover purely private use.',
        'No SPDX identifier, and no adopters found on the PolyForm adopters page (search-level).',
        'Not OSI-approved. ' + NO_LAW_CLAUSE
      ]
    },
    'polyform-strict': {
      name: 'PolyForm Strict 1.0.0',
      url: 'https://polyformproject.org/licenses/strict/1.0.0',
      verification: 'verified',
      osi: 'No',
      spdx: 'None',
      adopters: 'GAIA, ViewFinder, 22120 (search-level).',
      matrix: {
        internalUse: 'No: noncommercial purposes only',
        modification: 'No',
        redistribution: 'No',
        hosting: 'Not named. Outside the grant unless noncommercial',
        licenceKeys: NOT_ADDRESSED,
        patent: 'Yes',
        converts: 'No'
      },
      allows: [
        'Use for noncommercial purposes, including personal study, hobby projects and research.',
        'Use by charities, schools and universities, public research, public safety, health and environmental organisations and government bodies, whatever their funding.'
      ],
      forbids: [
        'Commercial use, including internal use inside a business.',
        'Making changes or new works based on the software.',
        'Distributing the software.'
      ],
      tradeoffs: [
        'In the EU a lawful user keeps some rights that a licence cannot remove (back-up copy, studying the program, decompiling for interoperability), and a total ban on correcting errors is doubtful. A strict no-modification term runs into that.',
        'Tampering with licence keys is not addressed.',
        'Not OSI-approved, and no SPDX identifier. ' + NO_LAW_CLAUSE
      ]
    },
    'polyform-noncommercial': {
      name: 'PolyForm Noncommercial 1.0.0',
      url: 'https://polyformproject.org/licenses/noncommercial/1.0.0',
      verification: 'verified',
      osi: 'No',
      spdx: 'PolyForm-Noncommercial-1.0.0',
      adopters: 'Not checked.',
      matrix: {
        internalUse: 'No',
        modification: 'Yes, for noncommercial purposes',
        redistribution: 'Yes, with the licence terms passed on',
        hosting: 'Noncommercial only',
        licenceKeys: NOT_ADDRESSED,
        patent: 'Yes',
        converts: 'No'
      },
      allows: [
        'Use for noncommercial purposes, including personal study, hobby projects and research.',
        'Use by charities, schools and universities, public research, public safety, health and environmental organisations and government bodies, whatever their funding.',
        'Changes and new works, for those purposes.',
        'Distributing copies, changed or not, if the licence terms and any "Required Notice" lines go with them.'
      ],
      forbids: [
        'Commercial use, including free internal use inside a business.'
      ],
      tradeoffs: [
        'Copies can circulate, because redistribution is allowed.',
        'Government bodies count as noncommercial users under this text, which you may not expect.',
        'Tampering with licence keys is not addressed.',
        'Not OSI-approved. ' + NO_LAW_CLAUSE
      ]
    },
    'polyform-shield': {
      name: 'PolyForm Shield 1.0.0',
      url: 'https://polyformproject.org/licenses/shield/1.0.0',
      verification: 'verified',
      osi: 'No',
      spdx: 'None',
      adopters: 'Micro, Polygonjs (search-level).',
      matrix: {
        internalUse: 'Yes: any purpose except a competing product',
        modification: 'Yes',
        redistribution: 'Yes, with the licence terms passed on',
        hosting: 'Yes, unless it competes',
        licenceKeys: NOT_ADDRESSED,
        patent: 'Yes',
        converts: 'No'
      },
      allows: [
        'Use for any purpose except providing a competing product.',
        'Changes and new works.',
        'Distributing copies, changed or not, if the licence terms and any "Required Notice" lines go with them.',
        'Hosting it for others, unless that competes.'
      ],
      forbids: [
        'Providing any product that competes with the software, or with any product that you or your affiliates provide using the software.'
      ],
      tradeoffs: [
        'The text defines competition widely: products compete even when they are free of charge, use another interface or run on another platform.',
        'Copies can circulate, because redistribution is allowed.',
        'Tampering with licence keys is not addressed.',
        'Not OSI-approved, and no SPDX identifier. ' + NO_LAW_CLAUSE
      ]
    },
    'polyform-small-business': {
      name: 'PolyForm Small Business 1.0.0',
      url: 'https://polyformproject.org/licenses/small-business/1.0.0',
      verification: 'verified',
      osi: 'No',
      spdx: 'PolyForm-Small-Business-1.0.0',
      adopters: 'Not checked.',
      matrix: {
        internalUse: 'Only under 100 people and under 1,000,000 USD (2019, inflation-adjusted) revenue',
        modification: 'Yes',
        redistribution: 'Yes, with the licence terms passed on',
        hosting: 'Within the size limit',
        licenceKeys: NOT_ADDRESSED,
        patent: 'Yes',
        converts: 'No'
      },
      allows: [
        'Use for the benefit of a company with fewer than 100 people (employees and contractors together) and less than 1,000,000 US dollars of revenue in the prior tax year (2019 dollars, adjusted for US inflation).',
        'Changes and new works, for that purpose.',
        'Distributing copies, changed or not, if the licence terms and any "Required Notice" lines go with them.'
      ],
      forbids: [
        'Free use by a company above the size limit. The limit counts the whole group of companies under common control.'
      ],
      tradeoffs: [
        'The limit is in US dollars and follows a US price index.',
        'Copies can circulate, because redistribution is allowed.',
        'Tampering with licence keys is not addressed.',
        'Not OSI-approved. ' + NO_LAW_CLAUSE
      ]
    },
    'polyform-free-trial': {
      name: 'PolyForm Free Trial 1.0.0',
      url: 'https://polyformproject.org/licenses/free-trial/1.0.0',
      verification: 'verified',
      osi: 'No',
      spdx: 'None',
      adopters: 'Not checked.',
      matrix: {
        internalUse: 'Evaluation only, under 32 consecutive days',
        modification: 'Yes, for evaluation',
        redistribution: 'No',
        hosting: 'Not named. Outside the grant',
        licenceKeys: NOT_ADDRESSED,
        patent: 'Yes',
        converts: 'No'
      },
      allows: [
        'Use to evaluate whether the software suits a particular application, for less than 32 consecutive calendar days.',
        'Changes and new works, for that evaluation.'
      ],
      forbids: [
        'Any use beyond evaluation.',
        'Distributing copies of the software.'
      ],
      tradeoffs: [
        'It covers the trial only. Paid use after the trial needs its own agreement.',
        'Tampering with licence keys is not addressed, so the text itself does not stop a user from restarting a trial.',
        'Not OSI-approved, and no SPDX identifier. ' + NO_LAW_CLAUSE
      ]
    },
    'elastic-2.0': {
      name: 'Elastic License 2.0',
      url: 'https://www.elastic.co/licensing/elastic-license',
      verification: 'verified',
      osi: 'No',
      spdx: 'Elastic-2.0',
      adopters: 'Elastic, which added AGPLv3 as a further option in August 2024 (search-level).',
      matrix: {
        internalUse: 'Yes',
        modification: 'Yes',
        redistribution: 'Yes ("use, copy, distribute, make available")',
        hosting: 'No, explicit: no "hosted or managed service" exposing a substantial set of features',
        licenceKeys: 'Yes, explicit: may not "move, change, disable, or circumvent the license key functionality"',
        patent: 'Yes',
        converts: 'No'
      },
      allows: [
        'Free use, including internal commercial use.',
        'Changes and derivative works.',
        'Distributing copies ("use, copy, distribute, make available"), if the licence terms go with them and changed copies say prominently that they were changed.'
      ],
      forbids: [
        'Providing the software to third parties as a "hosted or managed service" that gives users access to a substantial set of its features.',
        'Moving, changing, disabling or circumventing the licence key functionality, or removing or hiding features that the key protects.',
        'Altering, removing or hiding the licensing and copyright notices.'
      ],
      tradeoffs: [
        'Copies can circulate, also for money, because redistribution is allowed. Only the hosted service is barred.',
        'Releases never convert to open source.',
        'Not OSI-approved. ' + NO_LAW_CLAUSE
      ]
    },
    'busl-1.1': {
      name: 'Business Source License 1.1',
      url: 'https://mariadb.com/bsl11/',
      verification: 'verified',
      osi: 'No',
      spdx: 'BUSL-1.1',
      adopters: 'HashiCorp Vault (now IBM, Change License MPL 2.0), MariaDB.',
      matrix: {
        internalUse: 'Only through the Additional Use Grant. The default grant is non-production use',
        modification: 'Yes',
        redistribution: 'Yes',
        hosting: 'Whatever the Additional Use Grant says',
        licenceKeys: NOT_ADDRESSED,
        patent: 'No patent clause in the text',
        converts: 'Yes: at the Change Date or 4 years per version, to a GPL-compatible Change License'
      },
      allows: [
        'Copying, changing, making derivative works and redistributing.',
        'Non-production use by default.',
        'Production use as far as your Additional Use Grant allows it.'
      ],
      forbids: [
        'Production use beyond your Additional Use Grant, until the version converts. A user who goes beyond it must buy a commercial licence or stop.'
      ],
      tradeoffs: [
        'Free production use depends entirely on a paragraph you draft: the Additional Use Grant. It may only add rights, never restrictions.',
        'Each version becomes open source at the Change Date, or after four years at the latest, under a licence compatible with the GPL, version 2 or later.',
        'Any breach ends the rights for all versions automatically. The text has no grace period.',
        'Tampering with licence keys is not addressed.',
        'The text contains no patent clause.',
        'Not OSI-approved. ' + NO_LAW_CLAUSE
      ]
    },
    'fsl-1.1': {
      name: 'Functional Source License 1.1 (FSL-1.1)',
      url: 'https://fsl.software/',
      verification: 'verified',
      osi: 'No',
      spdx: 'FSL-1.1-ALv2 or FSL-1.1-MIT',
      adopters: 'Sentry, GitButler (search-level).',
      matrix: {
        internalUse: 'Yes: "internal use and access" is expressly permitted',
        modification: 'Yes',
        redistribution: 'Yes, for any permitted purpose',
        hosting: 'Barred only as a Competing Use',
        licenceKeys: NOT_ADDRESSED,
        patent: 'Yes, narrow ("necessarily infringe")',
        converts: 'Yes, 2 years per version, to Apache-2.0 or MIT'
      },
      allows: [
        'Use, copying, changes and derivative works for any permitted purpose.',
        'Internal use and access, non-commercial education and research, and professional services for another licensee, all expressly.',
        'Redistribution for a permitted purpose, if the licence terms go with the copies and copyright notices stay.'
      ],
      forbids: [
        'A Competing Use: making the software available to others in a commercial product or service that substitutes for it, substitutes for another product or service you already offer with it, or offers the same or substantially similar functionality.'
      ],
      tradeoffs: [
        'Each version becomes Apache-2.0 or MIT two years after you release it.',
        'Copies can circulate, because redistribution is allowed.',
        'A competing product that is given away free is not a "commercial product or service", so the text may not catch it (Analysis).',
        'Tampering with licence keys is not addressed.',
        'The patent grant is narrow.',
        'Not OSI-approved. ' + NO_LAW_CLAUSE
      ]
    },
    'fcl-1.0': {
      name: 'Fair Core License 1.0',
      url: 'https://fcl.dev/',
      verification: 'verified',
      osi: 'No',
      spdx: 'None',
      adopters: 'Keygen.',
      matrix: {
        internalUse: 'Yes, same as FSL',
        modification: 'Yes, except the key-protected parts',
        redistribution: 'Yes, for any permitted purpose',
        hosting: 'Same as FSL: barred only as a Competing Use',
        licenceKeys: 'Yes, explicit',
        patent: 'Yes, narrow',
        converts: 'Yes, 2 years per version, to Apache-2.0 or MIT'
      },
      allows: [
        'Use, copying, changes and derivative works for any permitted purpose, with the same list of permitted purposes as the Functional Source License.',
        'Redistribution for a permitted purpose, if the licence terms go with the copies and notices stay.'
      ],
      forbids: [
        'A Competing Use, defined as in the Functional Source License.',
        'Moving, changing, disabling or circumventing the licence key functionality.',
        'Changing key-protected code to unlock it without a valid key, or to remove the protected functionality.'
      ],
      tradeoffs: [
        'Each version becomes Apache-2.0 or MIT two years after you release it, and the licence key rule falls away with it.',
        'The disclaimer section ends with: if it is unenforceable under applicable law, "the licenses granted herein are void". In the EU a total exclusion of liability is not always enforceable, so ask a lawyer what that sentence does to your users (Analysis).',
        'Copies can circulate, because redistribution is allowed.',
        'The patent grant is narrow.',
        'Not OSI-approved, and no SPDX identifier. ' + NO_LAW_CLAUSE
      ]
    },
    'sul-1.0': {
      name: 'Sustainable Use License 1.0',
      url: 'https://github.com/n8n-io/n8n/blob/master/LICENSE.md',
      verification: 'verified',
      osi: 'No',
      spdx: 'SUL-1.0',
      adopters: 'n8n.',
      matrix: {
        internalUse: 'Yes: "own internal business purposes or for non-commercial or personal use"',
        modification: 'Yes, for those purposes',
        redistribution: 'Partly: only "free of charge for non-commercial purposes"',
        hosting: 'Not named. Excluded by inference',
        licenceKeys: 'Not in the licence. Its publisher handles licence keys in a separate enterprise licence',
        patent: 'Yes',
        converts: 'No'
      },
      allows: [
        'Use and changes for the user\'s "own internal business purposes or for non-commercial or personal use".',
        'Distributing the software or providing it to others, but only "free of charge for non-commercial purposes", with the licence terms and a notice of any changes.'
      ],
      forbids: [
        'Use or changes for any other purpose than the user\'s own internal business purposes or non-commercial or personal use.',
        'Distributing it or providing it to others for a fee or for commercial purposes.',
        'Altering, removing or hiding the licensing and copyright notices.'
      ],
      tradeoffs: [
        'Hosting for others is not named in the text. It is excluded only by inference.',
        'Licence keys are not covered by this licence. Its publisher handles them in a separate enterprise licence.',
        'Free non-commercial copies can circulate.',
        'Not OSI-approved. ' + NO_LAW_CLAUSE
      ]
    },
    'commons-clause': {
      name: 'Commons Clause (added to a permissive licence)',
      url: 'https://commonsclause.com/',
      verification: 'verified',
      osi: 'No',
      spdx: 'None',
      adopters: 'Not checked.',
      matrix: {
        internalUse: 'Yes, as far as the base licence allows',
        modification: 'As in the base licence',
        redistribution: 'As in the base licence, but not as part of something sold',
        hosting: 'Barred for a fee or other consideration ("Sell" includes hosting fees)',
        licenceKeys: NOT_ADDRESSED,
        patent: 'Depends on the base licence',
        converts: 'No'
      },
      allows: [
        'Everything the base licence allows, except the right to "Sell" the software.',
        'So, with a permissive base licence: use, changes, and passing copies on without payment.'
      ],
      forbids: [
        'Selling the software: providing to third parties, "for a fee or other consideration", a product or service whose value derives entirely or substantially from the functionality of the software.',
        'That expressly includes fees for hosting, and for consulting or support services related to the software.'
      ],
      tradeoffs: [
        'The definition of selling covers paid consulting and support as well as resale and hosting. A partner who earns money by supporting your software needs your permission.',
        '"Substantially" and "other consideration" are open terms, so the edge of the ban is uncertain.',
        'It is a rider on another licence, not a licence on its own. You still choose the base licence, and the notice of the clause must travel with the licence notice.',
        'Scanners do not recognise it, and it has no SPDX identifier.',
        'Its own publisher says software under it should not be called open source.',
        'Not OSI-approved.'
      ]
    },
    'sspl-1.0': {
      name: 'Server Side Public License 1.0 (SSPL)',
      url: 'https://www.mongodb.com/legal/licensing/server-side-public-license',
      verification: 'verified',
      osi: 'No. It is not on the list of OSI-approved licences. The OSI published "The SSPL is Not an Open Source License" (title-level).',
      spdx: 'SSPL-1.0',
      adopters: 'MongoDB, and Elastic as an option (search-level).',
      matrix: {
        internalUse: 'Yes',
        modification: 'Yes (copyleft)',
        redistribution: 'Yes (copyleft)',
        hosting: 'Allowed, if the source of the whole service stack is released (section 13)',
        licenceKeys: OPEN_KEYS,
        patent: 'Yes, in the same words as GPL-3.0 section 11',
        converts: 'No'
      },
      allows: [
        'Use, including internal commercial use.',
        'Changes and redistribution, under copyleft terms modelled on GPL-3.0.',
        'Offering it as a service, if the "Service Source Code" is released (section 13).'
      ],
      forbids: [
        'Making the functionality of the program, changed or unchanged, available to third parties as a service without releasing the source of everything used to run that service: management, user interface, monitoring, backup, storage and hosting software.'
      ],
      tradeoffs: [
        'The decision tree does not lead to this licence. It is listed for comparison only.',
        'The duty in section 13 reaches far beyond the program itself, and it applies to an unchanged copy too.',
        'Not OSI-approved. ' + NO_LAW_CLAUSE
      ]
    },

    /* ---- Open source licences, in order of use on GitHub ---- */

    'mit': {
      name: 'MIT License',
      url: 'https://opensource.org/license/mit',
      verification: 'verified',
      osi: 'Yes',
      spdx: 'MIT',
      adopters: usage(1, '2,176,000'),
      matrix: {
        internalUse: 'Yes',
        modification: 'Yes',
        redistribution: 'Yes, with the notice kept',
        hosting: 'Yes',
        licenceKeys: OPEN_KEYS,
        patent: 'No express patent licence',
        converts: OPEN_ALREADY
      },
      allows: [
        'Dealing in the software "without restriction": use, copy, modify, merge, publish, distribute, sublicense and sell copies.',
        'Keeping changes closed, and putting the code into closed products.'
      ],
      forbids: [
        'Passing on copies, or substantial portions, without the copyright notice and the permission notice.'
      ],
      tradeoffs: [
        'It has no express patent licence.',
        'Anyone may build a closed or competing product from your code.',
        'It says nothing about trade marks. ' + NO_LAW_CLAUSE
      ]
    },
    'apache-2.0': {
      name: 'Apache License 2.0',
      url: 'https://www.apache.org/licenses/LICENSE-2.0',
      verification: 'verified',
      osi: 'Yes',
      spdx: 'Apache-2.0',
      adopters: usage(2, '607,000'),
      matrix: {
        internalUse: 'Yes',
        modification: 'Yes',
        redistribution: 'Yes, with the notice conditions of section 4',
        hosting: 'Yes',
        licenceKeys: OPEN_KEYS,
        patent: 'Yes, express, from each contributor (section 3)',
        converts: OPEN_ALREADY
      },
      allows: [
        'Reproducing, changing, publicly displaying, sublicensing and distributing the work and derivative works, in source or object form (section 2).',
        'Using the patents of each contributor that their contribution necessarily infringes (section 3).',
        'Putting your own licence terms on your changes, or on a derivative work as a whole (section 4).'
      ],
      forbids: [
        'Distributing without a copy of the licence, without notices on the files you changed, or without the existing copyright, patent, trade mark and attribution notices (section 4).',
        'Dropping the attribution notices from a NOTICE file, if the work has one (section 4).',
        'Using the licensor\'s trade names and trade marks, except to describe where the work comes from (section 6).'
      ],
      tradeoffs: [
        'The patent licence ends for anyone who starts patent litigation claiming that the work infringes (section 3).',
        'Anyone may build a closed or competing product from your code.',
        'More conditions to follow than MIT.',
        'According to the Apache Software Foundation, Apache-2.0 code may be included in GPL version 3 projects, and the Free Software Foundation has never considered it compatible with GPL version 2.',
        NO_LAW_CLAUSE
      ]
    },
    'gpl-3.0': {
      name: 'GNU General Public License 3.0 (GPL-3.0)',
      url: 'https://www.gnu.org/licenses/gpl-3.0.html',
      verification: 'verified',
      osi: 'Yes',
      spdx: 'GPL-3.0-only or GPL-3.0-or-later',
      adopters: usage(3, '383,000'),
      matrix: {
        internalUse: 'Yes',
        modification: 'Yes (copyleft)',
        redistribution: 'Yes, under GPL-3.0 with source',
        hosting: 'Yes, with no duty: network use is not "conveying"',
        licenceKeys: 'Not protected. Users may remove checks, and section 3 waives anti-circumvention claims',
        patent: 'Yes, express (section 11)',
        converts: OPEN_ALREADY
      },
      allows: [
        'Running and changing the program privately with no conditions (section 2).',
        'Passing on copies, changed or not, under this licence.',
        'Using each contributor\'s essential patent claims (section 11).'
      ],
      forbids: [
        'Passing on a changed or extended version unless the entire work, as a whole, is under this licence (section 5).',
        'Passing on compiled code without the corresponding source (section 6).',
        'Adding further restrictions, such as a licence fee for the rights or a patent claim against users (section 10).'
      ],
      tradeoffs: [
        'Interaction over a network with no transfer of a copy is not "conveying", so someone may run a changed version as a service and keep the changes. AGPL-3.0 closes that gap.',
        'Putting the program on the same medium as separate, independent works does not bring those works under the licence (section 5, "aggregate").',
        'You cannot use it to protect licence keys: every user may change the code, and section 3 waives the legal power to forbid circumvention.',
        'A first-time violator who fixes the breach within 30 days of notice gets the licence back (section 8).',
        'You choose "version 3 only" or "version 3 or any later version" in your notice (section 14).',
        'Analysis: it cannot be combined with code under GPL version 2 only, because each licence wants the whole work under its own terms.',
        NO_LAW_CLAUSE
      ]
    },
    'agpl-3.0': {
      name: 'GNU Affero General Public License 3.0 (AGPL-3.0)',
      url: 'https://www.gnu.org/licenses/agpl-3.0.html',
      verification: 'verified-copy',
      osi: 'Yes',
      spdx: 'AGPL-3.0-only or AGPL-3.0-or-later',
      adopters: usage(4, '150,000'),
      matrix: {
        internalUse: 'Yes',
        modification: 'Yes (copyleft)',
        redistribution: 'Yes, under AGPL-3.0 with source',
        hosting: 'Allowed. Someone who runs a modified version must offer its source to remote users (section 13)',
        licenceKeys: 'Not protected. Users may remove checks',
        patent: 'Yes, express (section 11)',
        converts: OPEN_ALREADY
      },
      allows: [
        'Everything GPL-3.0 allows: use, changes, and passing on copies under the same licence with source.',
        'Hosting it for others.',
        'Combining it with GPL version 3 code in one work (section 13).'
      ],
      forbids: [
        'Passing on a changed or extended version unless the entire work is under this licence, with its source.',
        'Running a modified version for remote users without prominently offering them the corresponding source of that version, at no charge (section 13).'
      ],
      tradeoffs: [
        'The network duty applies only to someone who has modified the program. A host who runs your unchanged version owes its users nothing extra.',
        'Redistribution and hosting are rights of every user. You cannot reserve them.',
        'Every user may change the code, including removing a licence check.',
        'Many companies do not allow AGPL code in their products (not verified: general knowledge). That is what makes the dual licence model work, and it also limits adoption.',
        'A dual licence (AGPL-3.0 plus a commercial licence) needs a contributor agreement and commercial terms.',
        NO_LAW_CLAUSE
      ]
    },
    'bsd-3-clause': {
      name: 'BSD 3-Clause License',
      url: 'https://opensource.org/license/bsd-3-clause',
      verification: 'verified',
      osi: 'Yes',
      spdx: 'BSD-3-Clause',
      adopters: usage(5, '73,000'),
      matrix: {
        internalUse: 'Yes',
        modification: 'Yes',
        redistribution: 'Yes, with the notice kept',
        hosting: 'Yes',
        licenceKeys: OPEN_KEYS,
        patent: 'No express patent licence',
        converts: OPEN_ALREADY
      },
      allows: [
        'Redistribution and use in source and binary form, with or without changes.',
        'Keeping changes closed, and putting the code into closed products.'
      ],
      forbids: [
        'Passing on source without the copyright notice, the list of conditions and the disclaimer.',
        'Passing on binaries without reproducing those in the documentation or other materials.',
        'Using the name of the copyright holder or of contributors to endorse or promote derived products without written permission.'
      ],
      tradeoffs: [
        'It has no express patent licence.',
        'The endorsement clause does not replace a registered trade mark.',
        NO_LAW_CLAUSE
      ]
    },
    'gpl-2.0': {
      name: 'GNU General Public License 2.0 (GPL-2.0)',
      url: 'https://www.gnu.org/licenses/old-licenses/gpl-2.0.html',
      verification: 'verified',
      osi: 'Yes',
      spdx: 'GPL-2.0-only or GPL-2.0-or-later',
      adopters: usage(6, '71,000'),
      matrix: {
        internalUse: 'Yes',
        modification: 'Yes (copyleft)',
        redistribution: 'Yes, under GPL-2.0 with source',
        hosting: 'Yes, with no duty: network use is not addressed',
        licenceKeys: 'Not protected. Users may remove checks',
        patent: 'No express patent licence',
        converts: OPEN_ALREADY
      },
      allows: [
        'Copying, changing and distributing the program under this licence.'
      ],
      forbids: [
        'Distributing a work that contains the program, or is derived from it, unless the work as a whole is licensed under this licence at no charge (section 2).',
        'Distributing compiled code without the source or a written offer of it (section 3).',
        'Adding further restrictions on the rights of recipients (section 6).'
      ],
      tradeoffs: [
        'It has no express patent licence. Section 7 only says that if a patent duty stops you from meeting the licence, you may not distribute at all.',
        'A breach ends the licence automatically, and the text has no grace period (section 4).',
        'You choose "version 2 only" or "version 2 or any later version" in your notice (section 9). Analysis: code under version 2 only cannot be combined with code under version 3.',
        'According to the Apache Software Foundation, the Free Software Foundation has never considered Apache-2.0 compatible with GPL version 2.',
        'Running the program as a network service triggers nothing.',
        NO_LAW_CLAUSE
      ]
    },
    'cc0-1.0': {
      name: 'Creative Commons Zero 1.0 Universal (CC0 1.0)',
      url: 'https://creativecommons.org/publicdomain/zero/1.0/legalcode',
      verification: 'verified',
      osi: 'No. It is not on the list of OSI-approved licences.',
      spdx: 'CC0-1.0',
      adopters: usage(7, '52,000'),
      matrix: {
        internalUse: 'Yes',
        modification: 'Yes',
        redistribution: 'Yes, with no conditions',
        hosting: 'Yes',
        licenceKeys: OPEN_KEYS,
        patent: 'No: section 4(a) says no patent rights are waived or licensed',
        converts: 'Not applicable: a public domain dedication, not OSI-approved'
      },
      allows: [
        'Everything: the author waives all copyright and related rights, worldwide, as far as the law allows (section 2).',
        'Where the waiver does not work, an unconditional, irrevocable, royalty-free licence takes its place (section 3).'
      ],
      forbids: [
        'Nothing. There are no conditions, not even credit.'
      ],
      tradeoffs: [
        'No patent or trade mark rights of the author are waived or licensed (section 4(a)). For software that is a real gap.',
        'It is not OSI-approved, so some projects and companies will not treat CC0 code as open source.',
        'Its publisher says CC0 is acceptable for software and compatible with the GPL.',
        'It is irrevocable. You cannot take the dedication back.',
        'A good fit for data, documentation and small examples.'
      ]
    },
    'unlicense': {
      name: 'The Unlicense',
      url: 'https://unlicense.org/',
      verification: 'verified',
      osi: 'Yes',
      spdx: 'Unlicense',
      adopters: usage(8, '31,000'),
      matrix: {
        internalUse: 'Yes',
        modification: 'Yes',
        redistribution: 'Yes, with no conditions',
        hosting: 'Yes',
        licenceKeys: OPEN_KEYS,
        patent: 'No: patents are not mentioned',
        converts: OPEN_ALREADY
      },
      allows: [
        'Everything: "Anyone is free to copy, modify, publish, use, compile, sell, or distribute this software", in source or compiled form, for any purpose.',
        'The author dedicates all copyright interest in the software to the public domain.'
      ],
      forbids: [
        'Nothing. There are no conditions, not even credit.'
      ],
      tradeoffs: [
        'Patents are not mentioned.',
        'The text is short. Its free-to-use sentence is the fallback where a public domain dedication does not work, and it is less worked out than the fallback in CC0.',
        'Its publisher advises asking major contributors to dedicate their contributions to the public domain as well.',
        NO_LAW_CLAUSE
      ]
    },
    'mpl-2.0': {
      name: 'Mozilla Public License 2.0 (MPL-2.0)',
      url: 'https://www.mozilla.org/en-US/MPL/2.0/',
      verification: 'verified',
      osi: 'Yes',
      spdx: 'MPL-2.0',
      adopters: usage(9, '29,000'),
      matrix: {
        internalUse: 'Yes',
        modification: 'Yes (copyleft per file)',
        redistribution: 'Yes. Covered files stay under MPL-2.0 with source',
        hosting: 'Yes',
        licenceKeys: OPEN_KEYS,
        patent: 'Yes, express, from each contributor (section 2.1)',
        converts: OPEN_ALREADY
      },
      allows: [
        'Using, changing and distributing the code, also as part of a larger work (section 2.1).',
        'Using each contributor\'s patent claims (section 2.1).',
        'Combining it with closed code and distributing the larger work under terms of your choice, as long as the covered files keep following this licence (section 3.3).',
        'Distributing the compiled form under different terms, if those terms do not limit the rights in the source (section 3.2).'
      ],
      forbids: [
        'Distributing covered files, including your changes to them, in source form under other terms (section 3.1).',
        'Distributing the compiled form without making the source of the covered files available (section 3.2).',
        'Removing or changing the licence notices in the source (section 3.4).'
      ],
      tradeoffs: [
        'The duty stops at the file. New files that others add may stay closed.',
        'The rights end for anyone who starts patent litigation claiming that a contributor\'s version infringes (section 5.2).',
        'Within a larger work, the code may also be distributed under the GPL 2.0, LGPL 2.1 or AGPL 3.0, or later versions, unless you attach the "Incompatible With Secondary Licenses" notice (sections 1.12 and 3.3).',
        'It has a litigation clause: a dispute goes to the courts, and under the law, of the place where the defendant has its principal place of business (section 8).'
      ]
    },
    'bsd-2-clause': {
      name: 'BSD 2-Clause License',
      url: 'https://opensource.org/license/bsd-2-clause',
      verification: 'verified',
      osi: 'Yes',
      spdx: 'BSD-2-Clause',
      adopters: usage(10, '21,000'),
      matrix: {
        internalUse: 'Yes',
        modification: 'Yes',
        redistribution: 'Yes, with the notice kept',
        hosting: 'Yes',
        licenceKeys: OPEN_KEYS,
        patent: 'No express patent licence',
        converts: OPEN_ALREADY
      },
      allows: [
        'Redistribution and use in source and binary form, with or without changes.',
        'Keeping changes closed, and putting the code into closed products.'
      ],
      forbids: [
        'Passing on source without the copyright notice, the list of conditions and the disclaimer.',
        'Passing on binaries without reproducing those in the documentation or other materials.'
      ],
      tradeoffs: [
        'It has no express patent licence.',
        'Anyone may build a closed or competing product from your code.',
        NO_LAW_CLAUSE
      ]
    },
    'lgpl-3.0': {
      name: 'GNU Lesser General Public License 3.0 (LGPL-3.0)',
      url: 'https://www.gnu.org/licenses/lgpl-3.0.html',
      verification: 'verified',
      osi: 'Yes',
      spdx: 'LGPL-3.0-only or LGPL-3.0-or-later',
      adopters: usage(11, '19,000'),
      matrix: {
        internalUse: 'Yes',
        modification: 'Yes (copyleft for the library)',
        redistribution: 'Yes. The library stays under LGPL-3.0; a program that uses it may have its own terms',
        hosting: 'Yes, with no duty',
        licenceKeys: 'Not protected. Users may remove checks from the library',
        patent: 'Yes, through the GPL-3.0 terms it incorporates',
        converts: OPEN_ALREADY
      },
      allows: [
        'Everything GPL-3.0 allows for the library itself. The licence incorporates the GPL-3.0 terms and adds permissions.',
        'Distributing a program combined with the library under terms of your choice (section 4).'
      ],
      forbids: [
        'Terms on the combined program that restrict changing the library part, or reverse engineering to debug such changes (section 4).',
        'Distributing the combined program without a notice that the library is used, copies of the licence texts, and a way for the user to swap in a changed library: either the material needed to relink, or a shared library mechanism (section 4).',
        'Keeping changes to the library itself closed when you pass it on.'
      ],
      tradeoffs: [
        'Static linking is the hard case: you must supply what the user needs to relink the program with a changed library.',
        'A program that uses the library may stay closed, so competitors can build on it.',
        'Analysis: because it incorporates GPL-3.0, it does not fit programs under GPL version 2 only.',
        NO_LAW_CLAUSE
      ]
    },
    'cc-by-4.0': {
      name: 'Creative Commons Attribution 4.0 International (CC BY 4.0)',
      url: 'https://creativecommons.org/licenses/by/4.0/legalcode',
      verification: 'verified',
      osi: 'No. It is a content licence, not a software licence.',
      spdx: 'CC-BY-4.0',
      adopters: usage(12, '17,000'),
      matrix: {
        internalUse: 'Yes',
        modification: 'Yes, with credit and a note of the changes',
        redistribution: 'Yes, with credit',
        hosting: 'Yes',
        licenceKeys: 'Not applicable to content',
        patent: 'No: section 2(b)(2) says patent rights are not licensed',
        converts: 'Not applicable: a content licence'
      },
      allows: [
        'Reproducing and sharing the material, in whole or in part, for any purpose including commercial (section 2).',
        'Producing and sharing adapted material.'
      ],
      forbids: [
        'Sharing it without credit to the creator, the copyright notice, a reference to the licence and, where practical, a link to the material (section 3).',
        'Sharing a changed version without saying that it was changed.',
        'Adding terms or technical measures that restrict what recipients may do under the licence (section 2).'
      ],
      tradeoffs: [
        'Not for software. Its publisher recommends against using Creative Commons licences for software: they say nothing about source code, do not license patents and do not fit the main software licences.',
        'Patent and trade mark rights are not licensed (section 2(b)(2)).',
        'A breach ends the licence automatically. It comes back if the breach is cured within 30 days of discovering it (section 6).',
        'It is irrevocable.'
      ]
    },
    'lgpl-2.1': {
      name: 'GNU Lesser General Public License 2.1 (LGPL-2.1)',
      url: 'https://www.gnu.org/licenses/old-licenses/lgpl-2.1.html',
      verification: 'verified',
      osi: 'Yes',
      spdx: 'LGPL-2.1-only or LGPL-2.1-or-later',
      adopters: usage(13, '12,000'),
      matrix: {
        internalUse: 'Yes',
        modification: 'Yes (copyleft for the library)',
        redistribution: 'Yes. The library stays under LGPL-2.1; a program that uses it may have its own terms',
        hosting: 'Yes, with no duty',
        licenceKeys: 'Not protected. Users may remove checks from the library',
        patent: 'No express patent licence',
        converts: OPEN_ALREADY
      },
      allows: [
        'Copying, changing and distributing the library under this licence.',
        'Linking a program with the library and distributing the result under terms of your choice (section 6).',
        'Switching a copy of the library to the ordinary GPL, version 2 or later (section 3).'
      ],
      forbids: [
        'Distributing a changed library unless the whole of it is licensed under this licence at no charge (section 2).',
        'Terms on the linked program that stop the customer from changing it for their own use, or from reverse engineering to debug such changes (section 6).',
        'Distributing the linked program without notice that the library is used, a copy of the licence, and a way to relink with a changed library (section 6).'
      ],
      tradeoffs: [
        'It has no express patent licence. Section 11 only says that if a patent duty stops you from meeting the licence, you may not distribute at all.',
        'Older wording than version 3.0, built around a "work that uses the Library".',
        'You choose "version 2.1 only" or "or any later version" in your notice (section 13).',
        NO_LAW_CLAUSE
      ]
    },
    'isc': {
      name: 'ISC License',
      url: 'https://opensource.org/license/isc-license-txt',
      verification: 'verified',
      osi: 'Yes',
      spdx: 'ISC',
      adopters: usage(14, '8,000'),
      matrix: {
        internalUse: 'Yes',
        modification: 'Yes',
        redistribution: 'Yes, with the notice kept',
        hosting: 'Yes',
        licenceKeys: OPEN_KEYS,
        patent: 'No express patent licence',
        converts: OPEN_ALREADY
      },
      allows: [
        'Using, copying, changing and distributing the software "for any purpose with or without fee".',
        'Keeping changes closed, and putting the code into closed products.'
      ],
      forbids: [
        'Passing on copies without the copyright notice and the permission notice.'
      ],
      tradeoffs: [
        'It has no express patent licence.',
        'It does not name sublicensing or selling in so many words, as MIT does.',
        NO_LAW_CLAUSE
      ]
    },
    'cc-by-sa-4.0': {
      name: 'Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)',
      url: 'https://creativecommons.org/licenses/by-sa/4.0/legalcode',
      verification: 'verified',
      osi: 'No. It is a content licence, not a software licence.',
      spdx: 'CC-BY-SA-4.0',
      adopters: usage(15, '7,000'),
      matrix: {
        internalUse: 'Yes',
        modification: 'Yes, with credit; adaptations stay under the same licence',
        redistribution: 'Yes, with credit',
        hosting: 'Yes',
        licenceKeys: 'Not applicable to content',
        patent: 'No: patent rights are not licensed',
        converts: 'Not applicable: a content licence'
      },
      allows: [
        'Reproducing and sharing the material for any purpose, including commercial.',
        'Producing and sharing adapted material.'
      ],
      forbids: [
        'Sharing it without credit, or sharing a changed version without saying that it was changed (section 3(a)).',
        'Sharing adapted material under any licence other than a Creative Commons licence with the same elements, this version or later, or a licence Creative Commons lists as compatible (section 3(b)).',
        'Adding terms or technical measures that restrict what recipients may do.'
      ],
      tradeoffs: [
        'Not for software. Its publisher recommends against using Creative Commons licences for software.',
        'Patent and trade mark rights are not licensed.',
        'Its publisher says version 4.0 is one-way compatible with GPL version 3, for content that ends up inside software.',
        'It is irrevocable.'
      ]
    },
    'mit-0': {
      name: 'MIT No Attribution License (MIT-0)',
      url: 'https://opensource.org/license/mit-0',
      verification: 'verified',
      osi: 'Yes',
      spdx: 'MIT-0',
      adopters: usage(16, '4,000'),
      matrix: {
        internalUse: 'Yes',
        modification: 'Yes',
        redistribution: 'Yes, with no conditions',
        hosting: 'Yes',
        licenceKeys: OPEN_KEYS,
        patent: 'No express patent licence',
        converts: OPEN_ALREADY
      },
      allows: [
        'Everything the MIT licence allows: use, copy, modify, merge, publish, distribute, sublicense and sell copies.',
        'Passing on copies without any notice. The MIT notice condition is left out.'
      ],
      forbids: [
        'Nothing. There are no conditions.'
      ],
      tradeoffs: [
        'You keep your copyright, but nobody has to mention you.',
        'It has no express patent licence.',
        NO_LAW_CLAUSE
      ]
    },
    'eupl-1.2': {
      name: 'European Union Public Licence 1.2 (EUPL-1.2)',
      url: 'https://eur-lex.europa.eu/eli/dec_impl/2017/863/oj',
      verification: 'verified',
      osi: 'Yes',
      spdx: 'EUPL-1.2',
      adopters: usage(17, '3,000'),
      matrix: {
        internalUse: 'Yes',
        modification: 'Yes (copyleft)',
        redistribution: 'Yes, under the EUPL or a listed compatible licence, with source',
        hosting: 'Allowed. Giving others access to the essential functionalities counts as distribution or communication (article 1)',
        licenceKeys: 'Not protected. Users may remove checks',
        patent: 'Yes: usage rights to the licensor\'s patents, as far as needed (article 2)',
        converts: OPEN_ALREADY
      },
      allows: [
        'Using the work in any circumstances and for all usage, reproducing it, changing it, communicating it to the public, distributing, lending and renting it, and sublicensing (article 2).',
        'Using the licensor\'s patents as far as needed to exercise those rights (article 2).',
        'Distributing a work that combines it with code under a licence in the appendix under that other licence. The appendix lists, among others, GPL 2 and 3, AGPL 3, LGPL 2.1 and 3, MPL 2 and EPL 1.0 (article 5).'
      ],
      forbids: [
        'Distributing or communicating copies or derivative works under other terms than this licence, or a later version of it (article 5, copyleft clause).',
        'Adding terms that alter or restrict the licence.',
        'Distributing without the source, or without pointing to a repository where the source is freely available (article 5).'
      ],
      tradeoffs: [
        '"Distribution or communication" includes providing others with access to the essential functionalities of the work, online or offline (article 1). Analysis: that brings software offered as an online service within the duty to share.',
        'The compatibility clause makes the copyleft softer in practice: a combined work can move to a licence in the appendix.',
        'It names the law and the court: the law of the EU member state where the licensor is established, and the court where the licensor resides or does business; Belgian law if the licensor is outside the EU (articles 14 and 15).',
        'All language versions approved by the European Commission have identical value (article 13).',
        'Its liability clause is written for EU law: no exclusion for wilful misconduct or for damage directly caused to natural persons, and product liability law stays in place (article 8).',
        'A breach ends the licence automatically, with no grace period (article 12).',
        'Less known outside Europe and the public sector.'
      ]
    },
    'epl-2.0': {
      name: 'Eclipse Public License 2.0 (EPL-2.0)',
      url: 'https://www.eclipse.org/legal/epl-2.0/',
      verification: 'verified',
      osi: 'Yes',
      spdx: 'EPL-2.0',
      adopters: usage(18, '3,000'),
      matrix: {
        internalUse: 'Yes',
        modification: 'Yes (copyleft for the program and modified works)',
        redistribution: 'Yes. Source stays under EPL-2.0; other forms may carry another licence',
        hosting: 'Yes',
        licenceKeys: OPEN_KEYS,
        patent: 'Yes, express, from each contributor (section 2)',
        converts: OPEN_ALREADY
      },
      allows: [
        'Reproducing, changing, publicly displaying, distributing and sublicensing each contribution (section 2).',
        'Using each contributor\'s licensed patents (section 2).',
        'Distributing the program in another form, such as compiled, under a different licence, if that licence protects the other contributors and the source stays available under this licence (section 3.1).',
        'Linking to the program or subclassing it from your own code: a work that only does that is not a "Modified Work".'
      ],
      forbids: [
        'Distributing the source of the program or of modified works under other terms (section 3.2).',
        'Distributing any form of it without making the source available and telling recipients how to get it (section 3.1).'
      ],
      tradeoffs: [
        'The patent licence ends for a recipient who starts patent litigation claiming that the program infringes (section 7).',
        'It can be combined with GPL code only if the first contributor opted in with the "Secondary License" notice (GPL version 2 or later).',
        'Someone who includes the program in a commercial product must defend and indemnify the other contributors against claims caused by that product (section 4).',
        'The usual choice for Eclipse Foundation projects, less common elsewhere.',
        NO_LAW_CLAUSE
      ]
    },
    'bsl-1.0': {
      name: 'Boost Software License 1.0 (BSL-1.0)',
      url: 'https://www.boost.org/LICENSE_1_0.txt',
      verification: 'verified',
      osi: 'Yes',
      spdx: 'BSL-1.0',
      adopters: usage(19, '2,000'),
      matrix: {
        internalUse: 'Yes',
        modification: 'Yes',
        redistribution: 'Yes. Notice needed with source, not with compiled code alone',
        hosting: 'Yes',
        licenceKeys: OPEN_KEYS,
        patent: 'No express patent licence',
        converts: OPEN_ALREADY
      },
      allows: [
        'Using, reproducing, displaying, distributing, executing and transmitting the software, and preparing derivative works.',
        'Shipping compiled programs without any notice: the notice rule does not apply to copies "solely in the form of machine-executable object code generated by a source language processor".'
      ],
      forbids: [
        'Passing on the source, or a derivative work in source form, without the copyright notices and the licence statement.'
      ],
      tradeoffs: [
        'It has no express patent licence.',
        'Its short name is easily confused with the Business Source License (BUSL-1.1), which is a very different licence.',
        NO_LAW_CLAUSE
      ]
    },
    '0bsd': {
      name: 'BSD Zero Clause License (0BSD)',
      url: 'https://opensource.org/license/0bsd',
      verification: 'verified',
      osi: 'Yes',
      spdx: '0BSD',
      adopters: usage(20, '2,000'),
      matrix: {
        internalUse: 'Yes',
        modification: 'Yes',
        redistribution: 'Yes, with no conditions',
        hosting: 'Yes',
        licenceKeys: OPEN_KEYS,
        patent: 'No express patent licence',
        converts: OPEN_ALREADY
      },
      allows: [
        'Using, copying, changing and distributing the software "for any purpose with or without fee".',
        'Passing on copies without any notice. There is no condition at all.'
      ],
      forbids: [
        'Nothing. There are no conditions.'
      ],
      tradeoffs: [
        'You keep your copyright, but nobody has to mention you.',
        'It has no express patent licence.',
        NO_LAW_CLAUSE
      ]
    },

    /* ---- Not a licence ---- */

    'no-licence': {
      name: 'No licence (all rights reserved)',
      url: 'https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository',
      verification: 'verified',
      osi: 'No. Code without a licence is not open source.',
      spdx: 'None',
      adopters: 'Not ranked. The usage data counts only repositories with a licence file.',
      matrix: {
        internalUse: 'No',
        modification: 'No',
        redistribution: 'No',
        hosting: 'No',
        licenceKeys: 'Not applicable',
        patent: 'No',
        converts: 'No'
      },
      allows: [
        'On GitHub: other users may view the repository and fork it within GitHub. You grant that through the GitHub terms of service when you make a repository public (section D.5).',
        'Nothing else. GitHub\'s own documentation says: without a licence, default copyright applies and nobody may reproduce, distribute or create derivative works from your work.'
      ],
      forbids: [
        'Running it in a business, changing it, copying it outside GitHub and redistributing it. None of that is permitted without your consent.'
      ],
      tradeoffs: [
        'People will assume public code is free to use, and they will be wrong. Careful companies will not touch it.',
        'Contributors keep the copyright in what they send you, and without a licence it is unclear on what terms you hold their code.',
        'Forks on GitHub will exist, and you cannot stop them while the repository is public.',
        'In the EU, a person who lawfully obtained a copy has some rights by law. Whether a public download is enough for that is a question for a lawyer (Analysis).',
        'You can add a licence at any time. Until then, say in the repository what you intend.'
      ]
    }
  };

  /*
   * Licences that have a fact card but are not the outcome of any path of the
   * tree. Each needs a written reason. Keep this list short.
   */
  var compareOnly = {
    'sspl-1.0': 'Listed because it is often weighed against AGPL-3.0 and Elastic License 2.0. The tree does not recommend it: it is not OSI-approved, and section 13 reaches the whole service stack, which makes it a poor starting point for a founder.'
  };

  /* A row of the comparison that is not a standard licence and has no text to link to. */
  var bespoke = {
    name: 'Bespoke proprietary EULA',
    osi: 'No',
    spdx: 'None',
    adopters: 'Not applicable.',
    note: 'Everything is as drafted. It is written for you, so it needs a lawyer.'
  };

  var compareOrder = [
    'mit', 'apache-2.0', 'gpl-3.0', 'agpl-3.0', 'bsd-3-clause', 'gpl-2.0', 'cc0-1.0', 'unlicense',
    'mpl-2.0', 'bsd-2-clause', 'lgpl-3.0', 'cc-by-4.0', 'lgpl-2.1', 'isc', 'cc-by-sa-4.0', 'mit-0',
    'eupl-1.2', 'epl-2.0', 'bsl-1.0', '0bsd',
    'polyform-internal-use', 'polyform-strict', 'polyform-noncommercial', 'polyform-shield',
    'polyform-small-business', 'polyform-free-trial', 'elastic-2.0', 'busl-1.1', 'fsl-1.1',
    'fcl-1.0', 'sul-1.0', 'commons-clause', 'sspl-1.0',
    'no-licence'
  ];

  var euNotes = [
    {
      title: 'User rights that a licence cannot take away',
      text: 'Directive 2009/24/EC art. 8 voids any contract term contrary to art. 5(2) (back-up copy), art. 5(3) (observe, study, test) and art. 6 (decompilation for interoperability). Dutch law goes one step further: Auteurswet art. 45j says reproduction for loading, displaying or correcting errors cannot be forbidden by agreement.'
    },
    {
      title: 'Use restrictions are allowed',
      text: 'Directive 2009/24/EC art. 5(1) applies only "in the absence of specific contractual provisions", so a limit such as internal use only is allowed in principle.'
    },
    {
      title: 'Decompiling to correct errors',
      text: 'Top System (C-13/20): a lawful acquirer may decompile to correct errors. A licence may arrange how errors are corrected, but a total ban is doubtful.',
      label: 'search-level'
    },
    {
      title: 'Exhaustion after a sale',
      text: 'UsedSoft (C-128/11): the distribution right is exhausted by a sale, meaning a copy licensed for an unlimited period for a fee. A free download is unlikely to be a sale; a paid perpetual licence would be different. The second sentence is analysis, not settled law.',
      label: 'search-level'
    },
    {
      title: 'Warranty and liability disclaimers',
      text: 'Nearly every licence here disclaims all warranty and liability, often "as far as the law allows". Between businesses that largely holds. It does not exclude liability for intent or gross negligence, consumer rights, or the Product Liability Directive 2024/2853. The EUPL is the one text in the comparison whose liability clause was written with that in mind.',
      label: 'not-verified'
    },
    {
      title: 'Giving up copyright',
      text: 'A public domain dedication (CC0, the Unlicense) does not work the same way everywhere in the EU. In most member states an author cannot give up moral rights completely, which is why those texts carry a fallback licence.',
      label: 'not-verified'
    },
    {
      title: 'Consumers',
      text: 'Apart from the EUPL, the texts in the comparison were drafted in the United States and were not written for EU consumer law.'
    },
    {
      title: 'Governing law',
      text: 'Only two texts in the comparison settle the question: the EUPL (law of the licensor\'s member state, articles 14 and 15) and MPL-2.0 (law and courts of the defendant\'s principal place of business, section 8). The others, including MIT, Apache-2.0, the GPL family, PolyForm, Elastic, FSL and Sustainable Use, choose no law or court.'
    },
    {
      title: 'Security duties do not depend on the licence',
      text: 'The Cyber Resilience Act (Regulation (EU) 2024/2847) defines a manufacturer as whoever markets a product with digital elements under its name, "whether for payment, monetisation or free of charge" (art. 3(13)). Free and open-source software that is not monetised is not treated as a commercial activity (recital 18). Its reporting duties apply from 11 September 2026 and the rest from 11 December 2027 (art. 71).'
    }
  ];

  /* ------------------------------------------------------------------ */
  /* Visibility side track                                               */
  /* ------------------------------------------------------------------ */

  var visibility = {
    title: 'How visible should the source be?',
    intro: 'Three questions about how you publish the code. They are independent of the licence, and each one gives its own piece of advice.',
    questions: [
      {
        id: 'V1',
        text: 'Is the shipped artefact readable?',
        help: 'Readable means an interpreted or scripted language, where what you ship can be read as source.',
        answers: [
          { label: 'Yes', advice: 'Closing the source buys little, because what you ship can be read anyway. Choose between a public repository and a tarball.' },
          { label: 'No', advice: 'Closed binaries are a real option. Weigh that against buyer trust.' }
        ]
      },
      {
        id: 'V2',
        text: 'Do you need to know who your users are?',
        help: 'For example for security notifications, export control, or proof that the licence was accepted.',
        answers: [
          { label: 'Yes', advice: 'Record acceptance at install, or gate the download.' },
          { label: 'No', advice: 'Use an open download.' }
        ]
      },
      {
        id: 'V3',
        text: 'Can you prepare security fixes privately and publish the fix and the advisory together?',
        answers: [
          { label: 'Yes', advice: 'Public history is workable.' },
          { label: 'No', advice: 'Publish per-release snapshots only.' }
        ]
      }
    ]
  };

  var data = {
    meta: meta,
    disclaimer: disclaimer,
    verificationValues: verificationValues,
    labels: labels,
    labelsShort: labelsShort,
    matrixColumns: matrixColumns,
    start: start,
    questions: questions,
    leaves: leaves,
    leafFooter: leafFooter,
    licences: licences,
    compareOnly: compareOnly,
    bespoke: bespoke,
    compareOrder: compareOrder,
    euNotes: euNotes,
    visibility: visibility
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = data;
  } else {
    root.WHICH_LICENCE_DATA = data;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
