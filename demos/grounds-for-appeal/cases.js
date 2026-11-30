/* Structure of the cases (Easy and Hard). All texts live in copy.json; "@key" points into it. */
export const CASES = [
 {
  "id": "c1",
  "num": "01",
  "tutorial": true,
  "title": "@c1.title",
  "party": "@c1.party",
  "partyShort": "@c1.partyShort",
  "budget": {
   "requests": 3
  },
  "maxWeeks": 8,
  "capacity": 2,
  "clock": "@c1.clock",
  "harm": {
   "unit": "@c1.harm.unit",
   "perWeek": 1200,
   "rates": [
    {
     "from": 3,
     "perWeek": 4000
    }
   ]
  },
  "interim": {
   "label": "@c1.interim.label",
   "level": 1,
   "needs": [
    "noNotice",
    "persona"
   ],
   "text": "@c1.interim.text"
  },
  "tools": [
   "docs"
  ],
  "newTool": "docs",
  "intake": {
   "label": "@c1.intake.label",
   "quote": "@c1.intake.quote",
   "who": "@c1.intake.who",
   "parties": [
    {
     "k": "@c1.intake.parties.0.k",
     "v": "@c1.intake.parties.0.v"
    },
    {
     "k": "@c1.intake.parties.1.k",
     "v": "@c1.intake.parties.1.v"
    },
    {
     "k": "@c1.intake.parties.2.k",
     "v": "@c1.intake.parties.2.v"
    },
    {
     "k": "@c1.intake.parties.3.k",
     "v": "@c1.intake.parties.3.v"
    },
    {
     "k": "@c1.intake.parties.4.k",
     "v": "@c1.intake.parties.4.v"
    }
   ]
  },
  "initial": [
   "complaint"
  ],
  "facts": {
   "persona": {
    "label": "@c1.facts.persona.label"
   },
   "noNotice": {
    "label": "@c1.facts.noNotice.label",
    "declared": "@c1.facts.noNotice.declared",
    "observed": "@c1.facts.noNotice.observed"
   },
   "inHouse": {
    "label": "@c1.facts.inHouse.label"
   },
   "benefits": {
    "label": "@c1.facts.benefits.label"
   },
   "infoOnly": {
    "label": "@c1.facts.infoOnly.label"
   },
   "aware": {
    "label": "@c1.facts.aware.label"
   }
  },
  "exhibits": {
   "complaint": {
    "kind": "email",
    "title": "@c1.exhibits.complaint.title",
    "meta": "@c1.exhibits.complaint.meta",
    "lines": [
     {
      "t": "@c1.exhibits.complaint.lines.0.t"
     },
     {
      "t": "@c1.exhibits.complaint.lines.1.t"
     },
     {
      "t": "@c1.exhibits.complaint.lines.2.t"
     },
     {
      "t": "@c1.exhibits.complaint.lines.3.t"
     }
    ]
   },
   "transcript": {
    "kind": "chat",
    "title": "@c1.exhibits.transcript.title",
    "meta": "@c1.exhibits.transcript.meta",
    "lines": [
     {
      "row": "@c1.exhibits.transcript.lines.0.row",
      "fact": "persona"
     },
     {
      "row": "@c1.exhibits.transcript.lines.1.row"
     },
     {
      "row": "@c1.exhibits.transcript.lines.2.row"
     },
     {
      "row": "@c1.exhibits.transcript.lines.3.row"
     },
     {
      "row": "@c1.exhibits.transcript.lines.4.row",
      "fact": "benefits"
     },
     {
      "row": "@c1.exhibits.transcript.lines.5.row"
     },
     {
      "row": "@c1.exhibits.transcript.lines.6.row"
     },
     {
      "t": "@c1.exhibits.transcript.lines.7.t",
      "fact": "noNotice"
     }
    ]
   },
   "spec": {
    "kind": "doc",
    "title": "@c1.exhibits.spec.title",
    "meta": "@c1.exhibits.spec.meta",
    "lines": [
     {
      "h": "@c1.exhibits.spec.lines.0.h"
     },
     {
      "t": "@c1.exhibits.spec.lines.1.t"
     },
     {
      "t": "@c1.exhibits.spec.lines.2.t",
      "fact": "persona"
     },
     {
      "t": "@c1.exhibits.spec.lines.3.t"
     },
     {
      "h": "@c1.exhibits.spec.lines.4.h"
     },
     {
      "t": "@c1.exhibits.spec.lines.5.t",
      "fact": "noNotice"
     }
    ]
   },
   "charter": {
    "kind": "doc",
    "title": "@c1.exhibits.charter.title",
    "meta": "@c1.exhibits.charter.meta",
    "lines": [
     {
      "t": "@c1.exhibits.charter.lines.0.t"
     },
     {
      "t": "@c1.exhibits.charter.lines.1.t",
      "fact": "inHouse"
     },
     {
      "t": "@c1.exhibits.charter.lines.2.t"
     },
     {
      "t": "@c1.exhibits.charter.lines.3.t",
      "fact": "infoOnly"
     },
     {
      "t": "@c1.exhibits.charter.lines.4.t"
     }
    ]
   },
   "emails": {
    "kind": "email",
    "title": "@c1.exhibits.emails.title",
    "meta": "@c1.exhibits.emails.meta",
    "lines": [
     {
      "h": "@c1.exhibits.emails.lines.0.h"
     },
     {
      "t": "@c1.exhibits.emails.lines.1.t",
      "fact": "persona"
     },
     {
      "h": "@c1.exhibits.emails.lines.2.h"
     },
     {
      "t": "@c1.exhibits.emails.lines.3.t",
      "fact": "aware"
     }
    ]
   },
   "novendor": {
    "kind": "email",
    "title": "@c1.exhibits.novendor.title",
    "meta": "@c1.exhibits.novendor.meta",
    "lines": [
     {
      "t": "@c1.exhibits.novendor.lines.0.t"
     },
     {
      "t": "@c1.exhibits.novendor.lines.1.t",
      "fact": "inHouse"
     },
     {
      "t": "@c1.exhibits.novendor.lines.2.t"
     }
    ]
   }
  },
  "requests": [
   {
    "id": "transcript",
    "label": "@c1.requests.transcript.label",
    "from": "@c1.requests.transcript.from",
    "weeks": 1,
    "tool": "docs",
    "gives": "transcript"
   },
   {
    "id": "spec",
    "label": "@c1.requests.spec.label",
    "from": "@c1.requests.spec.from",
    "weeks": 1,
    "tool": "docs",
    "gives": "spec"
   },
   {
    "id": "charter",
    "label": "@c1.requests.charter.label",
    "from": "@c1.requests.charter.from",
    "weeks": 1,
    "tool": "docs",
    "gives": "charter"
   },
   {
    "id": "emails",
    "label": "@c1.requests.emails.label",
    "from": "@c1.requests.emails.from",
    "weeks": 1,
    "tool": "docs",
    "gives": "emails"
   },
   {
    "id": "vendor",
    "label": "@c1.requests.vendor.label",
    "from": "@c1.requests.vendor.from",
    "weeks": 1,
    "tool": "docs",
    "gives": "novendor"
   }
  ],
  "findings": [
   {
    "elements": [
     "@c1.findings.notice.elements.0",
     "@c1.findings.notice.elements.1",
     "@c1.findings.notice.elements.2"
    ],
    "id": "notice",
    "truth": true,
    "weight": 1,
    "ref": "@c1.findings.notice.ref",
    "label": "@c1.findings.notice.label",
    "support": [
     [
      "noNotice"
     ],
     [
      "persona"
     ],
     [
      "inHouse"
     ]
    ],
    "missing": [
     "@c1.findings.notice.missing.0",
     "@c1.findings.notice.missing.1",
     "@c1.findings.notice.missing.2"
    ],
    "upheld": "@c1.findings.notice.upheld"
   },
   {
    "elements": [
     "@c1.findings.highrisk.elements.0"
    ],
    "id": "highrisk",
    "truth": false,
    "ref": "@c1.findings.highrisk.ref",
    "label": "@c1.findings.highrisk.label",
    "lure": [
     "benefits"
    ],
    "overturn": "@c1.findings.highrisk.overturn"
   },
   {
    "elements": [
     "@c1.findings.fria.elements.0"
    ],
    "id": "fria",
    "truth": false,
    "ref": "@c1.findings.fria.ref",
    "label": "@c1.findings.fria.label",
    "lure": [
     "benefits"
    ],
    "overturn": "@c1.findings.fria.overturn"
   }
  ],
  "measures": [
   {
    "id": "close",
    "level": 0,
    "label": "@c1.measures.close.label"
   },
   {
    "id": "fix",
    "level": 1,
    "label": "@c1.measures.fix.label"
   },
   {
    "id": "suspend",
    "level": 2,
    "label": "@c1.measures.suspend.label"
   },
   {
    "id": "fine",
    "level": 3,
    "label": "@c1.measures.fine.label"
   }
  ],
  "bands": {
   "0": [
    0
   ],
   "1": [
    1
   ]
  },
  "overreach": {
   "3": "@c1.overreach.3"
  },
  "events": [
   {
    "id": "phase2",
    "week": 3,
    "title": "@c1.events.phase2.title",
    "from": "@c1.events.phase2.from",
    "text": "@c1.events.phase2.text",
    "textInterim": "@c1.events.phase2.textInterim"
   },
   {
    "id": "mayor",
    "week": 2,
    "title": "@c1.events.mayor.title",
    "from": "@c1.events.mayor.from",
    "text": "@c1.events.mayor.text",
    "choices": [
     {
      "label": "@c1.events.mayor.choices.0.label",
      "result": "@c1.events.mayor.choices.0.result"
     },
     {
      "label": "@c1.events.mayor.choices.1.label",
      "flag": "informal",
      "result": "@c1.events.mayor.choices.1.result"
     }
    ]
   }
  ],
  "debrief": {
   "law": [
    {
     "text": "@c1.debrief.law.0.text",
     "ref": "@c1.debrief.law.0.ref"
    },
    {
     "text": "@c1.debrief.law.1.text",
     "ref": "@c1.debrief.law.1.ref"
    },
    {
     "text": "@c1.debrief.law.2.text",
     "ref": "@c1.debrief.law.2.ref"
    }
   ],
   "ready": [
    "@c1.debrief.ready.0",
    "@c1.debrief.ready.1",
    "@c1.debrief.ready.2"
   ],
   "note": "@c1.debrief.note",
   "unlock": "@c1.debrief.unlock"
  }
 },
 {
  "id": "c2",
  "num": "02",
  "title": "@c2.title",
  "party": "@c2.party",
  "partyShort": "@c2.partyShort",
  "budget": {
   "requests": 4
  },
  "maxWeeks": 8,
  "capacity": 2,
  "clock": "@c2.clock",
  "harm": {
   "unit": "@c2.harm.unit",
   "perWeek": 24000
  },
  "interim": {
   "label": "@c2.interim.label",
   "level": 3,
   "needs": [
    "acoustic",
    "scores"
   ],
   "text": "@c2.interim.text"
  },
  "tools": [
   "docs",
   "logs",
   "interview"
  ],
  "newTool": "interview",
  "intake": {
   "label": "@c2.intake.label",
   "quote": "@c2.intake.quote",
   "who": "@c2.intake.who",
   "parties": [
    {
     "k": "@c2.intake.parties.0.k",
     "v": "@c2.intake.parties.0.v"
    },
    {
     "k": "@c2.intake.parties.1.k",
     "v": "@c2.intake.parties.1.v"
    },
    {
     "k": "@c2.intake.parties.2.k",
     "v": "@c2.intake.parties.2.v"
    },
    {
     "k": "@c2.intake.parties.3.k",
     "v": "@c2.intake.parties.3.v"
    }
   ]
  },
  "initial": [
   "tip"
  ],
  "facts": {
   "acoustic": {
    "label": "@c2.facts.acoustic.label"
   },
   "scores": {
    "label": "@c2.facts.scores.label",
    "declared": "@c2.facts.scores.declared",
    "observed": "@c2.facts.scores.observed"
   },
   "reviews": {
    "label": "@c2.facts.reviews.label"
   },
   "noMedical": {
    "label": "@c2.facts.noMedical.label"
   },
   "textClaim": {
    "label": "@c2.facts.textClaim.label"
   },
   "recording": {
    "label": "@c2.facts.recording.label"
   },
   "safetyClaim": {
    "label": "@c2.facts.safetyClaim.label"
   }
  },
  "exhibits": {
   "tip": {
    "kind": "email",
    "title": "@c2.exhibits.tip.title",
    "meta": "@c2.exhibits.tip.meta",
    "lines": [
     {
      "t": "@c2.exhibits.tip.lines.0.t"
     },
     {
      "t": "@c2.exhibits.tip.lines.1.t"
     },
     {
      "t": "@c2.exhibits.tip.lines.2.t"
     },
     {
      "t": "@c2.exhibits.tip.lines.3.t"
     }
    ]
   },
   "brochure": {
    "kind": "doc",
    "title": "@c2.exhibits.brochure.title",
    "meta": "@c2.exhibits.brochure.meta",
    "lines": [
     {
      "h": "@c2.exhibits.brochure.lines.0.h"
     },
     {
      "t": "@c2.exhibits.brochure.lines.1.t"
     },
     {
      "t": "@c2.exhibits.brochure.lines.2.t",
      "fact": "textClaim"
     },
     {
      "t": "@c2.exhibits.brochure.lines.3.t"
     },
     {
      "t": "@c2.exhibits.brochure.lines.4.t"
     }
    ]
   },
   "techspec": {
    "kind": "doc",
    "title": "@c2.exhibits.techspec.title",
    "meta": "@c2.exhibits.techspec.meta",
    "lines": [
     {
      "t": "@c2.exhibits.techspec.lines.0.t",
      "fact": "recording"
     },
     {
      "t": "@c2.exhibits.techspec.lines.1.t",
      "fact": "acoustic"
     },
     {
      "t": "@c2.exhibits.techspec.lines.2.t"
     },
     {
      "t": "@c2.exhibits.techspec.lines.3.t",
      "fact": "acoustic"
     }
    ]
   },
   "dashboard": {
    "kind": "table",
    "title": "@c2.exhibits.dashboard.title",
    "meta": "@c2.exhibits.dashboard.meta",
    "lines": [
     {
      "row": "@c2.exhibits.dashboard.lines.0.row",
      "head": true
     },
     {
      "row": "@c2.exhibits.dashboard.lines.1.row",
      "fact": "scores"
     },
     {
      "row": "@c2.exhibits.dashboard.lines.2.row"
     },
     {
      "row": "@c2.exhibits.dashboard.lines.3.row",
      "fact": "scores"
     },
     {
      "t": "@c2.exhibits.dashboard.lines.4.t",
      "fact": "reviews"
     }
    ]
   },
   "review": {
    "kind": "doc",
    "title": "@c2.exhibits.review.title",
    "meta": "@c2.exhibits.review.meta",
    "lines": [
     {
      "h": "@c2.exhibits.review.lines.0.h"
     },
     {
      "t": "@c2.exhibits.review.lines.1.t",
      "fact": "reviews"
     },
     {
      "t": "@c2.exhibits.review.lines.2.t"
     },
     {
      "h": "@c2.exhibits.review.lines.3.h"
     },
     {
      "t": "@c2.exhibits.review.lines.4.t",
      "fact": "reviews"
     }
    ]
   },
   "council": {
    "kind": "interview",
    "title": "@c2.exhibits.council.title",
    "meta": "@c2.exhibits.council.meta",
    "lines": [
     {
      "q": "@c2.exhibits.council.lines.0.q"
     },
     {
      "a": "@c2.exhibits.council.lines.1.a"
     },
     {
      "q": "@c2.exhibits.council.lines.2.q"
     },
     {
      "a": "@c2.exhibits.council.lines.3.a",
      "fact": "scores"
     },
     {
      "q": "@c2.exhibits.council.lines.4.q"
     },
     {
      "a": "@c2.exhibits.council.lines.5.a",
      "fact": "reviews"
     }
    ]
   },
   "director": {
    "kind": "interview",
    "title": "@c2.exhibits.director.title",
    "meta": "@c2.exhibits.director.meta",
    "lines": [
     {
      "q": "@c2.exhibits.director.lines.0.q"
     },
     {
      "a": "@c2.exhibits.director.lines.1.a",
      "fact": "safetyClaim"
     },
     {
      "q": "@c2.exhibits.director.lines.2.q"
     },
     {
      "a": "@c2.exhibits.director.lines.3.a",
      "fact": "noMedical"
     },
     {
      "q": "@c2.exhibits.director.lines.4.q"
     },
     {
      "a": "@c2.exhibits.director.lines.5.a"
     }
    ]
   },
   "demo": {
    "kind": "doc",
    "title": "@c2.exhibits.demo.title",
    "meta": "@c2.exhibits.demo.meta",
    "lines": [
     {
      "t": "@c2.exhibits.demo.lines.0.t"
     },
     {
      "t": "@c2.exhibits.demo.lines.1.t",
      "fact": "textClaim"
     },
     {
      "t": "@c2.exhibits.demo.lines.2.t"
     }
    ]
   }
  },
  "requests": [
   {
    "id": "brochure",
    "label": "@c2.requests.brochure.label",
    "from": "@c2.requests.brochure.from",
    "weeks": 1,
    "tool": "docs",
    "gives": "brochure"
   },
   {
    "id": "techspec",
    "label": "@c2.requests.techspec.label",
    "from": "@c2.requests.techspec.from",
    "weeks": 2,
    "tool": "docs",
    "gives": "techspec"
   },
   {
    "id": "dashboard",
    "label": "@c2.requests.dashboard.label",
    "from": "@c2.requests.dashboard.from",
    "weeks": 1,
    "tool": "logs",
    "gives": "dashboard"
   },
   {
    "id": "review",
    "label": "@c2.requests.review.label",
    "from": "@c2.requests.review.from",
    "weeks": 1,
    "tool": "docs",
    "gives": "review"
   },
   {
    "id": "council",
    "label": "@c2.requests.council.label",
    "from": "@c2.requests.council.from",
    "weeks": 1,
    "tool": "interview",
    "gives": "council"
   },
   {
    "id": "director",
    "label": "@c2.requests.director.label",
    "from": "@c2.requests.director.from",
    "weeks": 1,
    "tool": "interview",
    "gives": "director"
   }
  ],
  "findings": [
   {
    "elements": [
     "@c2.findings.prohibited.elements.0",
     "@c2.findings.prohibited.elements.1",
     "@c2.findings.prohibited.elements.2"
    ],
    "id": "prohibited",
    "truth": true,
    "weight": 4,
    "ref": "@c2.findings.prohibited.ref",
    "label": "@c2.findings.prohibited.label",
    "support": [
     [
      "acoustic"
     ],
     [
      "scores"
     ],
     [
      "reviews",
      "noMedical"
     ]
    ],
    "missing": [
     "@c2.findings.prohibited.missing.0",
     "@c2.findings.prohibited.missing.1",
     "@c2.findings.prohibited.missing.2"
    ],
    "upheld": "@c2.findings.prohibited.upheld"
   },
   {
    "elements": [
     "@c2.findings.highrisk.elements.0"
    ],
    "id": "highrisk",
    "truth": false,
    "ref": "@c2.findings.highrisk.ref",
    "label": "@c2.findings.highrisk.label",
    "lure": [
     "acoustic"
    ],
    "overturn": "@c2.findings.highrisk.overturn"
   },
   {
    "elements": [
     "@c2.findings.recording.elements.0"
    ],
    "id": "recording",
    "truth": false,
    "ref": "@c2.findings.recording.ref",
    "label": "@c2.findings.recording.label",
    "lure": [
     "recording"
    ],
    "overturn": "@c2.findings.recording.overturn"
   }
  ],
  "measures": [
   {
    "id": "close",
    "level": 0,
    "label": "@c2.measures.close.label"
   },
   {
    "id": "fix",
    "level": 2,
    "label": "@c2.measures.fix.label"
   },
   {
    "id": "stop",
    "level": 3,
    "label": "@c2.measures.stop.label"
   },
   {
    "id": "stopfine",
    "level": 4,
    "label": "@c2.measures.stopfine.label"
   }
  ],
  "bands": {
   "0": [
    0
   ],
   "4": [
    3,
    4
   ]
  },
  "events": [
   {
    "id": "demo",
    "week": 1,
    "title": "@c2.events.demo.title",
    "from": "@c2.events.demo.from",
    "text": "@c2.events.demo.text",
    "choices": [
     {
      "label": "@c2.events.demo.choices.0.label",
      "slot": true,
      "give": "demo",
      "result": "@c2.events.demo.choices.0.result"
     },
     {
      "label": "@c2.events.demo.choices.1.label",
      "result": "@c2.events.demo.choices.1.result"
     }
    ]
   },
   {
    "id": "reviews",
    "week": 3,
    "title": "@c2.events.reviews.title",
    "from": "@c2.events.reviews.from",
    "text": "@c2.events.reviews.text",
    "textInterim": "@c2.events.reviews.textInterim"
   }
  ],
  "notify": [
   {
    "id": "serenity",
    "correct": true,
    "label": "@c2.notify.serenity.label",
    "why": "@c2.notify.serenity.why"
   }
  ],
  "debrief": {
   "law": [
    {
     "text": "@c2.debrief.law.0.text",
     "ref": "@c2.debrief.law.0.ref"
    },
    {
     "text": "@c2.debrief.law.1.text",
     "ref": "@c2.debrief.law.1.ref"
    },
    {
     "text": "@c2.debrief.law.2.text",
     "ref": "@c2.debrief.law.2.ref"
    },
    {
     "text": "@c2.debrief.law.3.text",
     "ref": "@c2.debrief.law.3.ref"
    }
   ],
   "ready": [
    "@c2.debrief.ready.0",
    "@c2.debrief.ready.1",
    "@c2.debrief.ready.2"
   ],
   "note": "@c2.debrief.note",
   "unlock": "@c2.debrief.unlock"
  }
 },
 {
  "id": "c3",
  "num": "03",
  "title": "@c3.title",
  "party": "@c3.party",
  "partyShort": "@c3.partyShort",
  "budget": {
   "requests": 4
  },
  "maxWeeks": 8,
  "capacity": 2,
  "clock": "@c3.clock",
  "harm": {
   "unit": "@c3.harm.unit",
   "perWeek": 30,
   "rates": [
    {
     "from": 4,
     "perWeek": 120
    }
   ]
  },
  "interim": {
   "label": "@c3.interim.label",
   "level": 2,
   "needs": [
    "noReview",
    "flagOff"
   ],
   "text": "@c3.interim.text"
  },
  "tools": [
   "docs",
   "logs",
   "interview",
   "crossborder"
  ],
  "newTool": "crossborder",
  "intake": {
   "label": "@c3.intake.label",
   "quote": "@c3.intake.quote",
   "who": "@c3.intake.who",
   "parties": [
    {
     "k": "@c3.intake.parties.0.k",
     "v": "@c3.intake.parties.0.v"
    },
    {
     "k": "@c3.intake.parties.1.k",
     "v": "@c3.intake.parties.1.v"
    },
    {
     "k": "@c3.intake.parties.2.k",
     "v": "@c3.intake.parties.2.v"
    },
    {
     "k": "@c3.intake.parties.3.k",
     "v": "@c3.intake.parties.3.v"
    }
   ]
  },
  "initial": [
   "complaint"
  ],
  "facts": {
   "filters": {
    "label": "@c3.facts.filters.label"
   },
   "policy": {
    "label": "@c3.facts.policy.label"
   },
   "noReview": {
    "label": "@c3.facts.noReview.label",
    "declared": "@c3.facts.noReview.declared",
    "observed": "@c3.facts.noReview.observed"
   },
   "logGap": {
    "label": "@c3.facts.logGap.label",
    "declared": "@c3.facts.logGap.declared",
    "observed": "@c3.facts.logGap.observed"
   },
   "retention": {
    "label": "@c3.facts.retention.label"
   },
   "noTraining": {
    "label": "@c3.facts.noTraining.label"
   },
   "flagOff": {
    "label": "@c3.facts.flagOff.label"
   },
   "iuReview": {
    "label": "@c3.facts.iuReview.label"
   },
   "docsOk": {
    "label": "@c3.facts.docsOk.label"
   }
  },
  "exhibits": {
   "complaint": {
    "kind": "email",
    "title": "@c3.exhibits.complaint.title",
    "meta": "@c3.exhibits.complaint.meta",
    "lines": [
     {
      "t": "@c3.exhibits.complaint.lines.0.t"
     },
     {
      "t": "@c3.exhibits.complaint.lines.1.t"
     },
     {
      "t": "@c3.exhibits.complaint.lines.2.t"
     }
    ]
   },
   "policy": {
    "kind": "doc",
    "title": "@c3.exhibits.policy.title",
    "meta": "@c3.exhibits.policy.meta",
    "lines": [
     {
      "t": "@c3.exhibits.policy.lines.0.t",
      "fact": "filters"
     },
     {
      "t": "@c3.exhibits.policy.lines.1.t",
      "fact": "policy"
     },
     {
      "t": "@c3.exhibits.policy.lines.2.t"
     }
    ]
   },
   "logs": {
    "kind": "log",
    "title": "@c3.exhibits.logs.title",
    "meta": "@c3.exhibits.logs.meta",
    "lines": [
     {
      "row": "@c3.exhibits.logs.lines.0.row",
      "head": true
     },
     {
      "row": "@c3.exhibits.logs.lines.1.row"
     },
     {
      "row": "@c3.exhibits.logs.lines.2.row"
     },
     {
      "row": "@c3.exhibits.logs.lines.3.row"
     },
     {
      "row": "@c3.exhibits.logs.lines.4.row"
     },
     {
      "t": "@c3.exhibits.logs.lines.5.t",
      "fact": "noReview"
     },
     {
      "t": "@c3.exhibits.logs.lines.6.t",
      "fact": "logGap"
     }
    ]
   },
   "logsLate": {
    "kind": "log",
    "title": "@c3.exhibits.logsLate.title",
    "meta": "@c3.exhibits.logsLate.meta",
    "lines": [
     {
      "t": "@c3.exhibits.logsLate.lines.0.t",
      "fact": "retention"
     },
     {
      "row": "@c3.exhibits.logsLate.lines.1.row",
      "head": true
     },
     {
      "row": "@c3.exhibits.logsLate.lines.2.row"
     },
     {
      "row": "@c3.exhibits.logsLate.lines.3.row"
     },
     {
      "t": "@c3.exhibits.logsLate.lines.4.t",
      "fact": "noReview"
     }
    ]
   },
   "hr": {
    "kind": "interview",
    "title": "@c3.exhibits.hr.title",
    "meta": "@c3.exhibits.hr.meta",
    "lines": [
     {
      "q": "@c3.exhibits.hr.lines.0.q"
     },
     {
      "a": "@c3.exhibits.hr.lines.1.a",
      "fact": "filters"
     },
     {
      "q": "@c3.exhibits.hr.lines.2.q"
     },
     {
      "a": "@c3.exhibits.hr.lines.3.a",
      "fact": "noTraining"
     },
     {
      "q": "@c3.exhibits.hr.lines.4.q"
     },
     {
      "a": "@c3.exhibits.hr.lines.5.a",
      "fact": "flagOff"
     },
     {
      "q": "@c3.exhibits.hr.lines.6.q"
     },
     {
      "a": "@c3.exhibits.hr.lines.7.a"
     }
    ]
   },
   "iu": {
    "kind": "doc",
    "title": "@c3.exhibits.iu.title",
    "meta": "@c3.exhibits.iu.meta",
    "lines": [
     {
      "t": "@c3.exhibits.iu.lines.0.t",
      "fact": "filters"
     },
     {
      "t": "@c3.exhibits.iu.lines.1.t",
      "fact": "iuReview"
     },
     {
      "t": "@c3.exhibits.iu.lines.2.t"
     },
     {
      "t": "@c3.exhibits.iu.lines.3.t"
     }
    ]
   },
   "config": {
    "kind": "log",
    "title": "@c3.exhibits.config.title",
    "meta": "@c3.exhibits.config.meta",
    "lines": [
     {
      "row": "@c3.exhibits.config.lines.0.row",
      "head": true
     },
     {
      "row": "@c3.exhibits.config.lines.1.row",
      "fact": "flagOff"
     },
     {
      "row": "@c3.exhibits.config.lines.2.row"
     },
     {
      "row": "@c3.exhibits.config.lines.3.row",
      "fact": "retention"
     }
    ]
   },
   "techdoc": {
    "kind": "doc",
    "title": "@c3.exhibits.techdoc.title",
    "meta": "@c3.exhibits.techdoc.meta",
    "lines": [
     {
      "t": "@c3.exhibits.techdoc.lines.0.t",
      "fact": "filters"
     },
     {
      "t": "@c3.exhibits.techdoc.lines.1.t",
      "fact": "docsOk"
     },
     {
      "t": "@c3.exhibits.techdoc.lines.2.t",
      "fact": "iuReview"
     },
     {
      "t": "@c3.exhibits.techdoc.lines.3.t"
     }
    ]
   },
   "training": {
    "kind": "table",
    "title": "@c3.exhibits.training.title",
    "meta": "@c3.exhibits.training.meta",
    "lines": [
     {
      "row": "@c3.exhibits.training.lines.0.row",
      "head": true
     },
     {
      "row": "@c3.exhibits.training.lines.1.row"
     },
     {
      "row": "@c3.exhibits.training.lines.2.row"
     },
     {
      "row": "@c3.exhibits.training.lines.3.row"
     },
     {
      "t": "@c3.exhibits.training.lines.4.t",
      "fact": "noTraining"
     }
    ]
   },
   "applicant": {
    "kind": "interview",
    "title": "@c3.exhibits.applicant.title",
    "meta": "@c3.exhibits.applicant.meta",
    "lines": [
     {
      "q": "@c3.exhibits.applicant.lines.0.q"
     },
     {
      "a": "@c3.exhibits.applicant.lines.1.a"
     },
     {
      "q": "@c3.exhibits.applicant.lines.2.q"
     },
     {
      "a": "@c3.exhibits.applicant.lines.3.a"
     }
    ]
   }
  },
  "requests": [
   {
    "id": "logs",
    "label": "@c3.requests.logs.label",
    "from": "@c3.requests.logs.from",
    "weeks": 1,
    "tool": "logs",
    "gives": "logs",
    "late": {
     "after": 2,
     "gives": "logsLate"
    }
   },
   {
    "id": "policy",
    "label": "@c3.requests.policy.label",
    "from": "@c3.requests.policy.from",
    "weeks": 1,
    "tool": "docs",
    "gives": "policy"
   },
   {
    "id": "hr",
    "label": "@c3.requests.hr.label",
    "from": "@c3.requests.hr.from",
    "weeks": 1,
    "tool": "interview",
    "gives": "hr"
   },
   {
    "id": "iu",
    "label": "@c3.requests.iu.label",
    "from": "@c3.requests.iu.from",
    "weeks": 1,
    "tool": "docs",
    "gives": "iu"
   },
   {
    "id": "config",
    "label": "@c3.requests.config.label",
    "from": "@c3.requests.config.from",
    "weeks": 1,
    "tool": "logs",
    "gives": "config"
   },
   {
    "id": "techdoc",
    "label": "@c3.requests.techdoc.label",
    "from": "@c3.requests.techdoc.from",
    "weeks": 3,
    "tool": "crossborder",
    "gives": "techdoc"
   },
   {
    "id": "training",
    "label": "@c3.requests.training.label",
    "from": "@c3.requests.training.from",
    "weeks": 1,
    "tool": "docs",
    "gives": "training"
   },
   {
    "id": "applicant",
    "label": "@c3.requests.applicant.label",
    "from": "@c3.requests.applicant.from",
    "weeks": 1,
    "tool": "interview",
    "gives": "applicant"
   }
  ],
  "findings": [
   {
    "elements": [
     "@c3.findings.oversight.elements.0",
     "@c3.findings.oversight.elements.1",
     "@c3.findings.oversight.elements.2"
    ],
    "id": "oversight",
    "truth": true,
    "weight": 2,
    "ref": "@c3.findings.oversight.ref",
    "label": "@c3.findings.oversight.label",
    "support": [
     [
      "filters"
     ],
     [
      "noReview"
     ],
     [
      "noTraining"
     ]
    ],
    "missing": [
     "@c3.findings.oversight.missing.0",
     "@c3.findings.oversight.missing.1",
     "@c3.findings.oversight.missing.2"
    ],
    "upheld": "@c3.findings.oversight.upheld"
   },
   {
    "elements": [
     "@c3.findings.instructions.elements.0",
     "@c3.findings.instructions.elements.1",
     "@c3.findings.instructions.elements.2"
    ],
    "id": "instructions",
    "truth": true,
    "weight": 2,
    "ref": "@c3.findings.instructions.ref",
    "label": "@c3.findings.instructions.label",
    "support": [
     [
      "filters"
     ],
     [
      "iuReview"
     ],
     [
      "flagOff"
     ]
    ],
    "missing": [
     "@c3.findings.instructions.missing.0",
     "@c3.findings.instructions.missing.1",
     "@c3.findings.instructions.missing.2"
    ],
    "upheld": "@c3.findings.instructions.upheld"
   },
   {
    "elements": [
     "@c3.findings.logs.elements.0",
     "@c3.findings.logs.elements.1"
    ],
    "id": "logs",
    "truth": true,
    "weight": 1,
    "ref": "@c3.findings.logs.ref",
    "label": "@c3.findings.logs.label",
    "support": [
     [
      "filters"
     ],
     [
      "logGap",
      "retention"
     ]
    ],
    "missing": [
     "@c3.findings.logs.missing.0",
     "@c3.findings.logs.missing.1"
    ],
    "upheld": "@c3.findings.logs.upheld"
   },
   {
    "elements": [
     "@c3.findings.provider.elements.0"
    ],
    "id": "provider",
    "truth": false,
    "ref": "@c3.findings.provider.ref",
    "label": "@c3.findings.provider.label",
    "lure": [
     "flagOff"
    ],
    "overturn": "@c3.findings.provider.overturn"
   },
   {
    "elements": [
     "@c3.findings.scoring.elements.0"
    ],
    "id": "scoring",
    "truth": false,
    "ref": "@c3.findings.scoring.ref",
    "label": "@c3.findings.scoring.label",
    "lure": [],
    "overturn": "@c3.findings.scoring.overturn"
   }
  ],
  "measures": [
   {
    "id": "close",
    "level": 0,
    "label": "@c3.measures.close.label"
   },
   {
    "id": "fix",
    "level": 2,
    "label": "@c3.measures.fix.label"
   },
   {
    "id": "suspend",
    "level": 3,
    "label": "@c3.measures.suspend.label"
   },
   {
    "id": "fine",
    "level": 4,
    "label": "@c3.measures.fine.label"
   }
  ],
  "bands": {
   "0": [
    0
   ],
   "1": [
    2
   ],
   "2": [
    2,
    3
   ]
  },
  "events": [
   {
    "id": "cleanup",
    "week": 2,
    "unless": "logs",
    "title": "@c3.events.cleanup.title",
    "from": "@c3.events.cleanup.from",
    "text": "@c3.events.cleanup.text"
   },
   {
    "id": "hiring",
    "week": 4,
    "title": "@c3.events.hiring.title",
    "from": "@c3.events.hiring.from",
    "text": "@c3.events.hiring.text",
    "textInterim": "@c3.events.hiring.textInterim"
   },
   {
    "id": "lawyers",
    "week": 3,
    "title": "@c3.events.lawyers.title",
    "from": "@c3.events.lawyers.from",
    "text": "@c3.events.lawyers.text",
    "choices": [
     {
      "label": "@c3.events.lawyers.choices.0.label",
      "result": "@c3.events.lawyers.choices.0.result"
     },
     {
      "label": "@c3.events.lawyers.choices.1.label",
      "result": "@c3.events.lawyers.choices.1.result"
     }
    ]
   }
  ],
  "notify": [
   {
    "id": "orvia",
    "correct": false,
    "label": "@c3.notify.orvia.label",
    "why": "@c3.notify.orvia.why"
   },
   {
    "id": "dpa",
    "correct": true,
    "label": "@c3.notify.dpa.label",
    "why": "@c3.notify.dpa.why"
   }
  ],
  "debrief": {
   "law": [
    {
     "text": "@c3.debrief.law.0.text",
     "ref": "@c3.debrief.law.0.ref"
    },
    {
     "text": "@c3.debrief.law.1.text",
     "ref": "@c3.debrief.law.1.ref"
    },
    {
     "text": "@c3.debrief.law.2.text",
     "ref": "@c3.debrief.law.2.ref"
    },
    {
     "text": "@c3.debrief.law.3.text",
     "ref": "@c3.debrief.law.3.ref"
    }
   ],
   "ready": [
    "@c3.debrief.ready.0",
    "@c3.debrief.ready.1",
    "@c3.debrief.ready.2",
    "@c3.debrief.ready.3"
   ],
   "note": "@c3.debrief.note",
   "unlock": "@c3.debrief.unlock"
  }
 },
 {
  "id": "c4",
  "num": "04",
  "title": "@c4.title",
  "party": "@c4.party",
  "partyShort": "@c4.partyShort",
  "budget": {
   "requests": 4
  },
  "maxWeeks": 8,
  "capacity": 2,
  "clock": "@c4.clock",
  "harm": {
   "unit": "@c4.harm.unit",
   "perWeek": 40
  },
  "interim": {
   "label": "@c4.interim.label",
   "level": 3,
   "needs": [
    "drop",
    "swap"
   ],
   "text": "@c4.interim.text"
  },
  "tools": [
   "docs",
   "logs",
   "interview",
   "crossborder",
   "expert"
  ],
  "newTool": "expert",
  "intake": {
   "label": "@c4.intake.label",
   "quote": "@c4.intake.quote",
   "who": "@c4.intake.who",
   "parties": [
    {
     "k": "@c4.intake.parties.0.k",
     "v": "@c4.intake.parties.0.v"
    },
    {
     "k": "@c4.intake.parties.1.k",
     "v": "@c4.intake.parties.1.v"
    },
    {
     "k": "@c4.intake.parties.2.k",
     "v": "@c4.intake.parties.2.v"
    },
    {
     "k": "@c4.intake.parties.3.k",
     "v": "@c4.intake.parties.3.v"
    }
   ]
  },
  "initial": [
   "complaint"
  ],
  "facts": {
   "credit": {
    "label": "@c4.facts.credit.label"
   },
   "drop": {
    "label": "@c4.facts.drop.label",
    "declared": "@c4.facts.drop.declared",
    "observed": "@c4.facts.drop.observed"
   },
   "swap": {
    "label": "@c4.facts.swap.label"
   },
   "notPlanned": {
    "label": "@c4.facts.notPlanned.label"
   },
   "alerts": {
    "label": "@c4.facts.alerts.label"
   },
   "gpai": {
    "label": "@c4.facts.gpai.label"
   },
   "fixSoon": {
    "label": "@c4.facts.fixSoon.label"
   }
  },
  "exhibits": {
   "complaint": {
    "kind": "email",
    "title": "@c4.exhibits.complaint.title",
    "meta": "@c4.exhibits.complaint.meta",
    "lines": [
     {
      "t": "@c4.exhibits.complaint.lines.0.t"
     },
     {
      "t": "@c4.exhibits.complaint.lines.1.t"
     },
     {
      "t": "@c4.exhibits.complaint.lines.2.t"
     }
    ]
   },
   "stats": {
    "kind": "table",
    "title": "@c4.exhibits.stats.title",
    "meta": "@c4.exhibits.stats.meta",
    "lines": [
     {
      "row": "@c4.exhibits.stats.lines.0.row",
      "head": true
     },
     {
      "row": "@c4.exhibits.stats.lines.1.row"
     },
     {
      "row": "@c4.exhibits.stats.lines.2.row"
     },
     {
      "row": "@c4.exhibits.stats.lines.3.row"
     },
     {
      "row": "@c4.exhibits.stats.lines.4.row"
     },
     {
      "row": "@c4.exhibits.stats.lines.5.row"
     },
     {
      "t": "@c4.exhibits.stats.lines.6.t",
      "fact": "drop"
     }
    ]
   },
   "changelog": {
    "kind": "log",
    "title": "@c4.exhibits.changelog.title",
    "meta": "@c4.exhibits.changelog.meta",
    "lines": [
     {
      "t": "@c4.exhibits.changelog.lines.0.t",
      "fact": "credit"
     },
     {
      "row": "@c4.exhibits.changelog.lines.1.row",
      "head": true
     },
     {
      "row": "@c4.exhibits.changelog.lines.2.row"
     },
     {
      "row": "@c4.exhibits.changelog.lines.3.row"
     },
     {
      "row": "@c4.exhibits.changelog.lines.4.row",
      "fact": "swap"
     },
     {
      "row": "@c4.exhibits.changelog.lines.5.row"
     }
    ]
   },
   "original": {
    "kind": "doc",
    "title": "@c4.exhibits.original.title",
    "meta": "@c4.exhibits.original.meta",
    "lines": [
     {
      "t": "@c4.exhibits.original.lines.0.t",
      "fact": "credit"
     },
     {
      "t": "@c4.exhibits.original.lines.1.t"
     },
     {
      "t": "@c4.exhibits.original.lines.2.t",
      "fact": "notPlanned"
     }
    ]
   },
   "pmm": {
    "kind": "log",
    "title": "@c4.exhibits.pmm.title",
    "meta": "@c4.exhibits.pmm.meta",
    "lines": [
     {
      "row": "@c4.exhibits.pmm.lines.0.row",
      "head": true
     },
     {
      "row": "@c4.exhibits.pmm.lines.1.row"
     },
     {
      "row": "@c4.exhibits.pmm.lines.2.row"
     },
     {
      "row": "@c4.exhibits.pmm.lines.3.row"
     },
     {
      "t": "@c4.exhibits.pmm.lines.4.t",
      "fact": "alerts"
     }
    ]
   },
   "risk": {
    "kind": "interview",
    "title": "@c4.exhibits.risk.title",
    "meta": "@c4.exhibits.risk.meta",
    "lines": [
     {
      "q": "@c4.exhibits.risk.lines.0.q"
     },
     {
      "a": "@c4.exhibits.risk.lines.1.a",
      "fact": "alerts"
     },
     {
      "q": "@c4.exhibits.risk.lines.2.q"
     },
     {
      "a": "@c4.exhibits.risk.lines.3.a"
     },
     {
      "q": "@c4.exhibits.risk.lines.4.q"
     },
     {
      "a": "@c4.exhibits.risk.lines.5.a"
     }
    ]
   },
   "expert": {
    "kind": "doc",
    "title": "@c4.exhibits.expert.title",
    "meta": "@c4.exhibits.expert.meta",
    "lines": [
     {
      "t": "@c4.exhibits.expert.lines.0.t",
      "fact": "gpai"
     },
     {
      "t": "@c4.exhibits.expert.lines.1.t",
      "fact": "drop"
     },
     {
      "t": "@c4.exhibits.expert.lines.2.t",
      "fact": "notPlanned"
     },
     {
      "t": "@c4.exhibits.expert.lines.3.t"
     }
    ]
   },
   "expertLate": {
    "kind": "doc",
    "title": "@c4.exhibits.expertLate.title",
    "meta": "@c4.exhibits.expertLate.meta",
    "lines": [
     {
      "t": "@c4.exhibits.expertLate.lines.0.t"
     },
     {
      "t": "@c4.exhibits.expertLate.lines.1.t",
      "fact": "notPlanned"
     },
     {
      "t": "@c4.exhibits.expertLate.lines.2.t"
     }
    ]
   },
   "meridian": {
    "kind": "email",
    "title": "@c4.exhibits.meridian.title",
    "meta": "@c4.exhibits.meridian.meta",
    "lines": [
     {
      "t": "@c4.exhibits.meridian.lines.0.t"
     },
     {
      "t": "@c4.exhibits.meridian.lines.1.t"
     },
     {
      "t": "@c4.exhibits.meridian.lines.2.t"
     }
    ]
   },
   "complaints": {
    "kind": "doc",
    "title": "@c4.exhibits.complaints.title",
    "meta": "@c4.exhibits.complaints.meta",
    "lines": [
     {
      "t": "@c4.exhibits.complaints.lines.0.t"
     },
     {
      "t": "@c4.exhibits.complaints.lines.1.t"
     },
     {
      "t": "@c4.exhibits.complaints.lines.2.t",
      "fact": "drop"
     }
    ]
   },
   "ceo": {
    "kind": "doc",
    "title": "@c4.exhibits.ceo.title",
    "meta": "@c4.exhibits.ceo.meta",
    "lines": [
     {
      "t": "@c4.exhibits.ceo.lines.0.t"
     },
     {
      "t": "@c4.exhibits.ceo.lines.1.t",
      "fact": "fixSoon"
     },
     {
      "t": "@c4.exhibits.ceo.lines.2.t"
     }
    ]
   }
  },
  "requests": [
   {
    "id": "stats",
    "label": "@c4.requests.stats.label",
    "from": "@c4.requests.stats.from",
    "weeks": 1,
    "tool": "logs",
    "gives": "stats"
   },
   {
    "id": "changelog",
    "label": "@c4.requests.changelog.label",
    "from": "@c4.requests.changelog.from",
    "weeks": 1,
    "tool": "docs",
    "gives": "changelog"
   },
   {
    "id": "original",
    "label": "@c4.requests.original.label",
    "from": "@c4.requests.original.from",
    "weeks": 2,
    "tool": "docs",
    "gives": "original"
   },
   {
    "id": "pmm",
    "label": "@c4.requests.pmm.label",
    "from": "@c4.requests.pmm.from",
    "weeks": 1,
    "tool": "logs",
    "gives": "pmm"
   },
   {
    "id": "risk",
    "label": "@c4.requests.risk.label",
    "from": "@c4.requests.risk.from",
    "weeks": 1,
    "tool": "interview",
    "gives": "risk"
   },
   {
    "id": "expert",
    "label": "@c4.requests.expert.label",
    "from": "@c4.requests.expert.from",
    "weeks": 2,
    "tool": "expert",
    "gives": "expert",
    "late": {
     "after": 3,
     "gives": "expertLate"
    }
   },
   {
    "id": "meridian",
    "label": "@c4.requests.meridian.label",
    "from": "@c4.requests.meridian.from",
    "weeks": 3,
    "tool": "crossborder",
    "gives": "meridian"
   },
   {
    "id": "complaints",
    "label": "@c4.requests.complaints.label",
    "from": "@c4.requests.complaints.from",
    "weeks": 1,
    "tool": "docs",
    "gives": "complaints"
   }
  ],
  "findings": [
   {
    "elements": [
     "@c4.findings.modification.elements.0",
     "@c4.findings.modification.elements.1",
     "@c4.findings.modification.elements.2"
    ],
    "id": "modification",
    "truth": true,
    "weight": 3,
    "ref": "@c4.findings.modification.ref",
    "label": "@c4.findings.modification.label",
    "support": [
     [
      "credit"
     ],
     [
      "swap"
     ],
     [
      "notPlanned"
     ]
    ],
    "missing": [
     "@c4.findings.modification.missing.0",
     "@c4.findings.modification.missing.1",
     "@c4.findings.modification.missing.2"
    ],
    "upheld": "@c4.findings.modification.upheld"
   },
   {
    "elements": [
     "@c4.findings.monitoring.elements.0",
     "@c4.findings.monitoring.elements.1",
     "@c4.findings.monitoring.elements.2"
    ],
    "id": "monitoring",
    "truth": true,
    "weight": 2,
    "ref": "@c4.findings.monitoring.ref",
    "label": "@c4.findings.monitoring.label",
    "support": [
     [
      "credit"
     ],
     [
      "alerts"
     ],
     [
      "drop"
     ]
    ],
    "missing": [
     "@c4.findings.monitoring.missing.0",
     "@c4.findings.monitoring.missing.1",
     "@c4.findings.monitoring.missing.2"
    ],
    "upheld": "@c4.findings.monitoring.upheld"
   },
   {
    "elements": [
     "@c4.findings.meridian.elements.0"
    ],
    "id": "meridian",
    "truth": false,
    "ref": "@c4.findings.meridian.ref",
    "label": "@c4.findings.meridian.label",
    "lure": [
     "gpai"
    ],
    "overturn": "@c4.findings.meridian.overturn"
   },
   {
    "elements": [
     "@c4.findings.discrimination.elements.0"
    ],
    "id": "discrimination",
    "truth": false,
    "ref": "@c4.findings.discrimination.ref",
    "label": "@c4.findings.discrimination.label",
    "lure": [
     "drop"
    ],
    "overturn": "@c4.findings.discrimination.overturn"
   }
  ],
  "measures": [
   {
    "id": "close",
    "level": 0,
    "label": "@c4.measures.close.label"
   },
   {
    "id": "fix",
    "level": 2,
    "label": "@c4.measures.fix.label"
   },
   {
    "id": "suspend",
    "level": 3,
    "label": "@c4.measures.suspend.label"
   },
   {
    "id": "withdraw",
    "level": 4,
    "label": "@c4.measures.withdraw.label"
   }
  ],
  "bands": {
   "0": [
    0
   ],
   "2": [
    2,
    3
   ],
   "3": [
    3
   ]
  },
  "events": [
   {
    "id": "retrainNotice",
    "week": 3,
    "unless": "expert",
    "title": "@c4.events.retrainNotice.title",
    "from": "@c4.events.retrainNotice.from",
    "text": "@c4.events.retrainNotice.text"
   },
   {
    "id": "retrained",
    "week": 5,
    "title": "@c4.events.retrained.title",
    "from": "@c4.events.retrained.from",
    "text": "@c4.events.retrained.text"
   },
   {
    "id": "ceo",
    "week": 2,
    "title": "@c4.events.ceo.title",
    "from": "@c4.events.ceo.from",
    "text": "@c4.events.ceo.text",
    "choices": [
     {
      "label": "@c4.events.ceo.choices.0.label",
      "slot": true,
      "give": "ceo",
      "result": "@c4.events.ceo.choices.0.result"
     },
     {
      "label": "@c4.events.ceo.choices.1.label",
      "result": "@c4.events.ceo.choices.1.result"
     }
    ]
   }
  ],
  "notify": [
   {
    "id": "supervisor",
    "correct": true,
    "label": "@c4.notify.supervisor.label",
    "why": "@c4.notify.supervisor.why"
   },
   {
    "id": "aioffice",
    "correct": false,
    "label": "@c4.notify.aioffice.label",
    "why": "@c4.notify.aioffice.why"
   }
  ],
  "debrief": {
   "law": [
    {
     "text": "@c4.debrief.law.0.text",
     "ref": "@c4.debrief.law.0.ref"
    },
    {
     "text": "@c4.debrief.law.1.text",
     "ref": "@c4.debrief.law.1.ref"
    },
    {
     "text": "@c4.debrief.law.2.text",
     "ref": "@c4.debrief.law.2.ref"
    },
    {
     "text": "@c4.debrief.law.3.text",
     "ref": "@c4.debrief.law.3.ref"
    }
   ],
   "ready": [
    "@c4.debrief.ready.0",
    "@c4.debrief.ready.1",
    "@c4.debrief.ready.2"
   ],
   "note": "@c4.debrief.note",
   "unlock": "@c4.debrief.unlock"
  }
 },
 {
  "id": "c5",
  "num": "05",
  "finale": true,
  "title": "@c5.title",
  "party": "@c5.party",
  "partyShort": "@c5.partyShort",
  "budget": {
   "requests": 5
  },
  "maxWeeks": 8,
  "capacity": 2,
  "clock": "@c5.clock",
  "harm": {
   "unit": "@c5.harm.unit",
   "perWeek": 70
  },
  "interim": {
   "label": "@c5.interim.label",
   "level": 3,
   "needs": [
    "autoSuspend"
   ],
   "text": "@c5.interim.text"
  },
  "tools": [
   "docs",
   "logs",
   "interview",
   "crossborder",
   "expert"
  ],
  "newTool": null,
  "intake": {
   "label": "@c5.intake.label",
   "quote": "@c5.intake.quote",
   "who": "@c5.intake.who",
   "parties": [
    {
     "k": "@c5.intake.parties.0.k",
     "v": "@c5.intake.parties.0.v"
    },
    {
     "k": "@c5.intake.parties.1.k",
     "v": "@c5.intake.parties.1.v"
    },
    {
     "k": "@c5.intake.parties.2.k",
     "v": "@c5.intake.parties.2.v"
    },
    {
     "k": "@c5.intake.parties.3.k",
     "v": "@c5.intake.parties.3.v"
    }
   ]
  },
  "initial": [
   "tip"
  ],
  "facts": {
   "benefits": {
    "label": "@c5.facts.benefits.label"
   },
   "autoSuspend": {
    "label": "@c5.facts.autoSuspend.label",
    "declared": "@c5.facts.autoSuspend.declared",
    "observed": "@c5.facts.autoSuspend.observed"
   },
   "suspensions": {
    "label": "@c5.facts.suspensions.label"
   },
   "unrelated": {
    "label": "@c5.facts.unrelated.label"
   },
   "testimony": {
    "label": "@c5.facts.testimony.label"
   },
   "dataSharing": {
    "label": "@c5.facts.dataSharing.label"
   },
   "expertCorr": {
    "label": "@c5.facts.expertCorr.label"
   },
   "noFria": {
    "label": "@c5.facts.noFria.label",
    "declared": "@c5.facts.noFria.declared",
    "observed": "@c5.facts.noFria.observed"
   },
   "language": {
    "label": "@c5.facts.language.label"
   },
   "flagOnly": {
    "label": "@c5.facts.flagOnly.label"
   }
  },
  "exhibits": {
   "tip": {
    "kind": "email",
    "title": "@c5.exhibits.tip.title",
    "meta": "@c5.exhibits.tip.meta",
    "lines": [
     {
      "t": "@c5.exhibits.tip.lines.0.t"
     },
     {
      "t": "@c5.exhibits.tip.lines.1.t"
     },
     {
      "t": "@c5.exhibits.tip.lines.2.t"
     },
     {
      "t": "@c5.exhibits.tip.lines.3.t"
     }
    ]
   },
   "process": {
    "kind": "doc",
    "title": "@c5.exhibits.process.title",
    "meta": "@c5.exhibits.process.meta",
    "lines": [
     {
      "t": "@c5.exhibits.process.lines.0.t",
      "fact": "benefits"
     },
     {
      "t": "@c5.exhibits.process.lines.1.t",
      "fact": "autoSuspend"
     },
     {
      "t": "@c5.exhibits.process.lines.2.t"
     },
     {
      "t": "@c5.exhibits.process.lines.3.t"
     }
    ]
   },
   "stats": {
    "kind": "table",
    "title": "@c5.exhibits.stats.title",
    "meta": "@c5.exhibits.stats.meta",
    "lines": [
     {
      "row": "@c5.exhibits.stats.lines.0.row",
      "head": true
     },
     {
      "row": "@c5.exhibits.stats.lines.1.row"
     },
     {
      "row": "@c5.exhibits.stats.lines.2.row"
     },
     {
      "t": "@c5.exhibits.stats.lines.3.t",
      "fact": "suspensions"
     }
    ]
   },
   "fria": {
    "kind": "email",
    "title": "@c5.exhibits.fria.title",
    "meta": "@c5.exhibits.fria.meta",
    "lines": [
     {
      "t": "@c5.exhibits.fria.lines.0.t"
     },
     {
      "t": "@c5.exhibits.fria.lines.1.t"
     },
     {
      "t": "@c5.exhibits.fria.lines.2.t"
     },
     {
      "t": "@c5.exhibits.fria.lines.3.t",
      "fact": "noFria"
     }
    ]
   },
   "whistle": {
    "kind": "interview",
    "title": "@c5.exhibits.whistle.title",
    "meta": "@c5.exhibits.whistle.meta",
    "lines": [
     {
      "q": "@c5.exhibits.whistle.lines.0.q"
     },
     {
      "a": "@c5.exhibits.whistle.lines.1.a",
      "fact": "testimony"
     },
     {
      "q": "@c5.exhibits.whistle.lines.2.q"
     },
     {
      "a": "@c5.exhibits.whistle.lines.3.a",
      "fact": "autoSuspend"
     },
     {
      "q": "@c5.exhibits.whistle.lines.4.q"
     },
     {
      "a": "@c5.exhibits.whistle.lines.5.a"
     }
    ]
   },
   "sharing": {
    "kind": "doc",
    "title": "@c5.exhibits.sharing.title",
    "meta": "@c5.exhibits.sharing.meta",
    "lines": [
     {
      "t": "@c5.exhibits.sharing.lines.0.t"
     },
     {
      "t": "@c5.exhibits.sharing.lines.1.t",
      "fact": "dataSharing"
     },
     {
      "t": "@c5.exhibits.sharing.lines.2.t"
     }
    ]
   },
   "techdoc": {
    "kind": "doc",
    "title": "@c5.exhibits.techdoc.title",
    "meta": "@c5.exhibits.techdoc.meta",
    "lines": [
     {
      "t": "@c5.exhibits.techdoc.lines.0.t",
      "fact": "flagOnly"
     },
     {
      "t": "@c5.exhibits.techdoc.lines.1.t",
      "fact": "unrelated"
     },
     {
      "t": "@c5.exhibits.techdoc.lines.2.t",
      "fact": "language"
     },
     {
      "t": "@c5.exhibits.techdoc.lines.3.t",
      "fact": "autoSuspend"
     }
    ]
   },
   "lead": {
    "kind": "interview",
    "title": "@c5.exhibits.lead.title",
    "meta": "@c5.exhibits.lead.meta",
    "lines": [
     {
      "q": "@c5.exhibits.lead.lines.0.q"
     },
     {
      "a": "@c5.exhibits.lead.lines.1.a"
     },
     {
      "q": "@c5.exhibits.lead.lines.2.q"
     },
     {
      "a": "@c5.exhibits.lead.lines.3.a",
      "fact": "autoSuspend"
     },
     {
      "q": "@c5.exhibits.lead.lines.4.q"
     },
     {
      "a": "@c5.exhibits.lead.lines.5.a",
      "fact": "noFria"
     }
    ]
   },
   "expert": {
    "kind": "doc",
    "title": "@c5.exhibits.expert.title",
    "meta": "@c5.exhibits.expert.meta",
    "lines": [
     {
      "t": "@c5.exhibits.expert.lines.0.t",
      "fact": "expertCorr"
     },
     {
      "t": "@c5.exhibits.expert.lines.1.t"
     },
     {
      "t": "@c5.exhibits.expert.lines.2.t",
      "fact": "flagOnly"
     }
    ]
   },
   "press": {
    "kind": "doc",
    "title": "@c5.exhibits.press.title",
    "meta": "@c5.exhibits.press.meta",
    "lines": [
     {
      "h": "@c5.exhibits.press.lines.0.h"
     },
     {
      "t": "@c5.exhibits.press.lines.1.t"
     },
     {
      "t": "@c5.exhibits.press.lines.2.t"
     }
    ]
   }
  },
  "requests": [
   {
    "id": "process",
    "label": "@c5.requests.process.label",
    "from": "@c5.requests.process.from",
    "weeks": 1,
    "tool": "docs",
    "gives": "process"
   },
   {
    "id": "stats",
    "label": "@c5.requests.stats.label",
    "from": "@c5.requests.stats.from",
    "weeks": 1,
    "tool": "logs",
    "gives": "stats"
   },
   {
    "id": "fria",
    "label": "@c5.requests.fria.label",
    "from": "@c5.requests.fria.from",
    "weeks": 1,
    "tool": "docs",
    "gives": "fria"
   },
   {
    "id": "whistle",
    "label": "@c5.requests.whistle.label",
    "from": "@c5.requests.whistle.from",
    "weeks": 1,
    "tool": "interview",
    "gives": "whistle"
   },
   {
    "id": "sharing",
    "label": "@c5.requests.sharing.label",
    "from": "@c5.requests.sharing.from",
    "weeks": 2,
    "tool": "docs",
    "gives": "sharing"
   },
   {
    "id": "techdoc",
    "label": "@c5.requests.techdoc.label",
    "from": "@c5.requests.techdoc.from",
    "weeks": 3,
    "tool": "crossborder",
    "gives": "techdoc"
   },
   {
    "id": "lead",
    "label": "@c5.requests.lead.label",
    "from": "@c5.requests.lead.from",
    "weeks": 1,
    "tool": "interview",
    "gives": "lead"
   },
   {
    "id": "expert",
    "label": "@c5.requests.expert.label",
    "from": "@c5.requests.expert.from",
    "weeks": 2,
    "tool": "expert",
    "gives": "expert"
   }
  ],
  "findings": [
   {
    "elements": [
     "@c5.findings.scoring.elements.0",
     "@c5.findings.scoring.elements.1",
     "@c5.findings.scoring.elements.2"
    ],
    "id": "scoring",
    "truth": true,
    "weight": 4,
    "ref": "@c5.findings.scoring.ref",
    "label": "@c5.findings.scoring.label",
    "support": [
     [
      "benefits"
     ],
     [
      "unrelated",
      [
       "testimony",
       "dataSharing"
      ],
      [
       "expertCorr",
       "dataSharing"
      ]
     ],
     [
      "suspensions"
     ]
    ],
    "missing": [
     "@c5.findings.scoring.missing.0",
     "@c5.findings.scoring.missing.1",
     "@c5.findings.scoring.missing.2"
    ],
    "upheld": "@c5.findings.scoring.upheld"
   },
   {
    "elements": [
     "@c5.findings.fria.elements.0",
     "@c5.findings.fria.elements.1"
    ],
    "id": "fria",
    "truth": true,
    "weight": 2,
    "ref": "@c5.findings.fria.ref",
    "label": "@c5.findings.fria.label",
    "support": [
     [
      "benefits"
     ],
     [
      "noFria"
     ]
    ],
    "missing": [
     "@c5.findings.fria.missing.0",
     "@c5.findings.fria.missing.1"
    ],
    "upheld": "@c5.findings.fria.upheld"
   },
   {
    "elements": [
     "@c5.findings.oversight.elements.0",
     "@c5.findings.oversight.elements.1",
     "@c5.findings.oversight.elements.2"
    ],
    "id": "oversight",
    "truth": true,
    "weight": 2,
    "ref": "@c5.findings.oversight.ref",
    "label": "@c5.findings.oversight.label",
    "support": [
     [
      "benefits"
     ],
     [
      "autoSuspend"
     ],
     [
      "flagOnly"
     ]
    ],
    "missing": [
     "@c5.findings.oversight.missing.0",
     "@c5.findings.oversight.missing.1",
     "@c5.findings.oversight.missing.2"
    ],
    "upheld": "@c5.findings.oversight.upheld"
   },
   {
    "elements": [
     "@c5.findings.biometric.elements.0"
    ],
    "id": "biometric",
    "truth": false,
    "ref": "@c5.findings.biometric.ref",
    "label": "@c5.findings.biometric.label",
    "lure": [
     "language"
    ],
    "overturn": "@c5.findings.biometric.overturn"
   },
   {
    "elements": [
     "@c5.findings.accuracy.elements.0"
    ],
    "id": "accuracy",
    "truth": false,
    "ref": "@c5.findings.accuracy.ref",
    "label": "@c5.findings.accuracy.label",
    "lure": [
     "suspensions"
    ],
    "overturn": "@c5.findings.accuracy.overturn"
   }
  ],
  "measures": [
   {
    "id": "close",
    "level": 0,
    "label": "@c5.measures.close.label"
   },
   {
    "id": "fix",
    "level": 2,
    "label": "@c5.measures.fix.label"
   },
   {
    "id": "suspend",
    "level": 3,
    "label": "@c5.measures.suspend.label"
   },
   {
    "id": "stop",
    "level": 4,
    "label": "@c5.measures.stop.label"
   },
   {
    "id": "stopfine",
    "level": 5,
    "label": "@c5.measures.stopfine.label"
   }
  ],
  "bands": {
   "0": [
    0
   ],
   "2": [
    2,
    3
   ],
   "4": [
    4
   ]
  },
  "overreach": {
   "5": "@c5.overreach.5"
  },
  "events": [
   {
    "id": "minister",
    "week": 2,
    "title": "@c5.events.minister.title",
    "from": "@c5.events.minister.from",
    "text": "@c5.events.minister.text",
    "choices": [
     {
      "label": "@c5.events.minister.choices.0.label",
      "result": "@c5.events.minister.choices.0.result"
     },
     {
      "label": "@c5.events.minister.choices.1.label",
      "freeze": 2,
      "flag": "delayed",
      "result": "@c5.events.minister.choices.1.result"
     }
    ]
   },
   {
    "id": "press",
    "week": 4,
    "title": "@c5.events.press.title",
    "from": "@c5.events.press.from",
    "text": "@c5.events.press.text",
    "choices": [
     {
      "label": "@c5.events.press.choices.0.label",
      "give": "press",
      "result": "@c5.events.press.choices.0.result"
     },
     {
      "label": "@c5.events.press.choices.1.label",
      "give": "press",
      "flag": "commented",
      "result": "@c5.events.press.choices.1.result"
     }
    ]
   }
  ],
  "notify": [
   {
    "id": "dpa",
    "correct": true,
    "label": "@c5.notify.dpa.label",
    "why": "@c5.notify.dpa.why"
   },
   {
    "id": "orvia",
    "correct": true,
    "label": "@c5.notify.orvia.label",
    "why": "@c5.notify.orvia.why"
   }
  ],
  "debrief": {
   "law": [
    {
     "text": "@c5.debrief.law.0.text",
     "ref": "@c5.debrief.law.0.ref"
    },
    {
     "text": "@c5.debrief.law.1.text",
     "ref": "@c5.debrief.law.1.ref"
    },
    {
     "text": "@c5.debrief.law.2.text",
     "ref": "@c5.debrief.law.2.ref"
    },
    {
     "text": "@c5.debrief.law.3.text",
     "ref": "@c5.debrief.law.3.ref"
    }
   ],
   "ready": [
    "@c5.debrief.ready.0",
    "@c5.debrief.ready.1",
    "@c5.debrief.ready.2"
   ],
   "note": "@c5.debrief.note",
   "unlock": ""
  }
 }
];
export const CASES_HARD = [
 {
  "id": "h1",
  "num": "01",
  "hard": true,
  "title": "@h1.title",
  "party": "@h1.party",
  "partyShort": "@h1.partyShort",
  "budget": {
   "requests": 3
  },
  "maxWeeks": 8,
  "capacity": 2,
  "clock": "@h1.clock",
  "harm": {
   "unit": "@h1.harm.unit",
   "perWeek": 1500,
   "rates": [
    {
     "from": 3,
     "perWeek": 5000
    }
   ]
  },
  "interim": {
   "label": "@h1.interim.label",
   "level": 1,
   "needs": [
    "hiddenNotice",
    "persona"
   ],
   "text": "@h1.interim.text"
  },
  "tools": [
   "docs"
  ],
  "newTool": "docs",
  "intake": {
   "label": "@h1.intake.label",
   "quote": "@h1.intake.quote",
   "who": "@h1.intake.who",
   "parties": [
    {
     "k": "@h1.intake.parties.0.k",
     "v": "@h1.intake.parties.0.v"
    },
    {
     "k": "@h1.intake.parties.1.k",
     "v": "@h1.intake.parties.1.v"
    },
    {
     "k": "@h1.intake.parties.2.k",
     "v": "@h1.intake.parties.2.v"
    },
    {
     "k": "@h1.intake.parties.3.k",
     "v": "@h1.intake.parties.3.v"
    }
   ]
  },
  "claim": {
   "text": "@h1.claim.text",
   "truth": false,
   "clears": [
    [
     "vendorBuilt"
    ]
   ],
   "why": "@h1.claim.why"
  },
  "initial": [
   "complaint"
  ],
  "facts": {
   "persona": {
    "label": "@h1.facts.persona.label"
   },
   "hiddenNotice": {
    "label": "@h1.facts.hiddenNotice.label",
    "declared": "@h1.facts.hiddenNotice.declared",
    "observed": "@h1.facts.hiddenNotice.observed"
   },
   "vendorBuilt": {
    "label": "@h1.facts.vendorBuilt.label"
   },
   "cityConfigured": {
    "label": "@h1.facts.cityConfigured.label"
   },
   "aiUpdates": {
    "label": "@h1.facts.aiUpdates.label"
   },
   "editorial": {
    "label": "@h1.facts.editorial.label"
   },
   "noHandover": {
    "label": "@h1.facts.noHandover.label"
   }
  },
  "exhibits": {
   "complaint": {
    "kind": "email",
    "title": "@h1.exhibits.complaint.title",
    "meta": "@h1.exhibits.complaint.meta",
    "lines": [
     {
      "t": "@h1.exhibits.complaint.lines.0.t"
     },
     {
      "t": "@h1.exhibits.complaint.lines.1.t"
     },
     {
      "t": "@h1.exhibits.complaint.lines.2.t"
     },
     {
      "t": "@h1.exhibits.complaint.lines.3.t"
     },
     {
      "t": "@h1.exhibits.complaint.lines.4.t"
     },
     {
      "t": "@h1.exhibits.complaint.lines.5.t"
     }
    ]
   },
   "transcript": {
    "kind": "chat",
    "title": "@h1.exhibits.transcript.title",
    "meta": "@h1.exhibits.transcript.meta",
    "lines": [
     {
      "row": "@h1.exhibits.transcript.lines.0.row",
      "fact": "persona"
     },
     {
      "row": "@h1.exhibits.transcript.lines.1.row"
     },
     {
      "row": "@h1.exhibits.transcript.lines.2.row"
     },
     {
      "row": "@h1.exhibits.transcript.lines.3.row"
     },
     {
      "row": "@h1.exhibits.transcript.lines.4.row",
      "fact": "persona"
     },
     {
      "row": "@h1.exhibits.transcript.lines.5.row"
     },
     {
      "row": "@h1.exhibits.transcript.lines.6.row"
     },
     {
      "t": "@h1.exhibits.transcript.lines.7.t",
      "fact": "hiddenNotice"
     },
     {
      "t": "@h1.exhibits.transcript.lines.8.t",
      "fact": "noHandover"
     }
    ]
   },
   "about": {
    "kind": "doc",
    "title": "@h1.exhibits.about.title",
    "meta": "@h1.exhibits.about.meta",
    "lines": [
     {
      "h": "@h1.exhibits.about.lines.0.h"
     },
     {
      "t": "@h1.exhibits.about.lines.1.t"
     },
     {
      "t": "@h1.exhibits.about.lines.2.t",
      "fact": "hiddenNotice"
     },
     {
      "t": "@h1.exhibits.about.lines.3.t",
      "fact": "hiddenNotice"
     },
     {
      "t": "@h1.exhibits.about.lines.4.t"
     },
     {
      "t": "@h1.exhibits.about.lines.5.t",
      "fact": "vendorBuilt"
     },
     {
      "t": "@h1.exhibits.about.lines.6.t"
     }
    ]
   },
   "contract": {
    "kind": "doc",
    "title": "@h1.exhibits.contract.title",
    "meta": "@h1.exhibits.contract.meta",
    "lines": [
     {
      "t": "@h1.exhibits.contract.lines.0.t"
     },
     {
      "h": "@h1.exhibits.contract.lines.1.h"
     },
     {
      "t": "@h1.exhibits.contract.lines.2.t",
      "fact": "vendorBuilt"
     },
     {
      "t": "@h1.exhibits.contract.lines.3.t",
      "fact": "vendorBuilt"
     },
     {
      "h": "@h1.exhibits.contract.lines.4.h"
     },
     {
      "t": "@h1.exhibits.contract.lines.5.t",
      "fact": "cityConfigured"
     },
     {
      "t": "@h1.exhibits.contract.lines.6.t",
      "fact": "vendorBuilt"
     },
     {
      "h": "@h1.exhibits.contract.lines.7.h"
     },
     {
      "t": "@h1.exhibits.contract.lines.8.t"
     }
    ]
   },
   "config": {
    "kind": "log",
    "title": "@h1.exhibits.config.title",
    "meta": "@h1.exhibits.config.meta",
    "lines": [
     {
      "row": "@h1.exhibits.config.lines.0.row",
      "head": true
     },
     {
      "row": "@h1.exhibits.config.lines.1.row"
     },
     {
      "row": "@h1.exhibits.config.lines.2.row"
     },
     {
      "row": "@h1.exhibits.config.lines.3.row",
      "fact": "persona"
     },
     {
      "row": "@h1.exhibits.config.lines.4.row",
      "fact": "hiddenNotice"
     },
     {
      "row": "@h1.exhibits.config.lines.5.row",
      "fact": "noHandover"
     },
     {
      "row": "@h1.exhibits.config.lines.6.row"
     }
    ]
   },
   "v6plan": {
    "kind": "doc",
    "title": "@h1.exhibits.v6plan.title",
    "meta": "@h1.exhibits.v6plan.meta",
    "lines": [
     {
      "h": "@h1.exhibits.v6plan.lines.0.h"
     },
     {
      "t": "@h1.exhibits.v6plan.lines.1.t"
     },
     {
      "t": "@h1.exhibits.v6plan.lines.2.t",
      "fact": "hiddenNotice"
     },
     {
      "t": "@h1.exhibits.v6plan.lines.3.t"
     }
    ]
   },
   "updates": {
    "kind": "log",
    "title": "@h1.exhibits.updates.title",
    "meta": "@h1.exhibits.updates.meta",
    "lines": [
     {
      "row": "@h1.exhibits.updates.lines.0.row",
      "head": true
     },
     {
      "row": "@h1.exhibits.updates.lines.1.row",
      "fact": "aiUpdates"
     },
     {
      "row": "@h1.exhibits.updates.lines.2.row"
     },
     {
      "row": "@h1.exhibits.updates.lines.3.row"
     },
     {
      "t": "@h1.exhibits.updates.lines.4.t",
      "fact": "editorial"
     },
     {
      "t": "@h1.exhibits.updates.lines.5.t"
     }
    ]
   }
  },
  "requests": [
   {
    "id": "transcript",
    "label": "@h1.requests.transcript.label",
    "from": "@h1.requests.transcript.from",
    "weeks": 1,
    "tool": "docs",
    "gives": "transcript"
   },
   {
    "id": "about",
    "label": "@h1.requests.about.label",
    "from": "@h1.requests.about.from",
    "weeks": 1,
    "tool": "docs",
    "gives": "about"
   },
   {
    "id": "contract",
    "label": "@h1.requests.contract.label",
    "from": "@h1.requests.contract.from",
    "weeks": 1,
    "tool": "docs",
    "gives": "contract"
   },
   {
    "id": "config",
    "label": "@h1.requests.config.label",
    "from": "@h1.requests.config.from",
    "weeks": 1,
    "tool": "docs",
    "gives": "config"
   },
   {
    "id": "updates",
    "label": "@h1.requests.updates.label",
    "from": "@h1.requests.updates.from",
    "weeks": 1,
    "tool": "docs",
    "gives": "updates"
   }
  ],
  "findings": [
   {
    "id": "notice",
    "truth": true,
    "weight": 1,
    "ref": "@h1.findings.notice.ref",
    "label": "@h1.findings.notice.label",
    "support": [
     [
      "hiddenNotice"
     ],
     [
      "persona"
     ],
     [
      "vendorBuilt"
     ]
    ],
    "missing": [
     "@h1.findings.notice.missing.0",
     "@h1.findings.notice.missing.1",
     "@h1.findings.notice.missing.2"
    ],
    "upheld": "@h1.findings.notice.upheld"
   },
   {
    "id": "cityProvider",
    "truth": false,
    "ref": "@h1.findings.cityProvider.ref",
    "label": "@h1.findings.cityProvider.label",
    "lure": [
     "cityConfigured"
    ],
    "overturn": "@h1.findings.cityProvider.overturn"
   },
   {
    "id": "updates",
    "truth": false,
    "ref": "@h1.findings.updates.ref",
    "label": "@h1.findings.updates.label",
    "lure": [
     "aiUpdates"
    ],
    "overturn": "@h1.findings.updates.overturn"
   },
   {
    "id": "highrisk",
    "truth": false,
    "ref": "@h1.findings.highrisk.ref",
    "label": "@h1.findings.highrisk.label",
    "lure": [],
    "overturn": "@h1.findings.highrisk.overturn"
   }
  ],
  "measures": [
   {
    "id": "close",
    "level": 0,
    "label": "@h1.measures.close.label"
   },
   {
    "id": "fix",
    "level": 1,
    "label": "@h1.measures.fix.label"
   },
   {
    "id": "suspend",
    "level": 2,
    "label": "@h1.measures.suspend.label"
   },
   {
    "id": "fine",
    "level": 3,
    "label": "@h1.measures.fine.label"
   }
  ],
  "bands": {
   "0": [
    0
   ],
   "1": [
    1
   ]
  },
  "events": [
   {
    "id": "ceo",
    "week": 2,
    "title": "@h1.events.ceo.title",
    "from": "@h1.events.ceo.from",
    "text": "@h1.events.ceo.text",
    "choices": [
     {
      "label": "@h1.events.ceo.choices.0.label",
      "result": "@h1.events.ceo.choices.0.result"
     },
     {
      "label": "@h1.events.ceo.choices.1.label",
      "give": "v6plan",
      "result": "@h1.events.ceo.choices.1.result"
     }
    ]
   },
   {
    "id": "phone",
    "week": 3,
    "title": "@h1.events.phone.title",
    "from": "@h1.events.phone.from",
    "text": "@h1.events.phone.text",
    "textInterim": "@h1.events.phone.textInterim"
   }
  ],
  "debrief": {
   "law": [
    {
     "text": "@h1.debrief.law.0.text",
     "ref": "@h1.debrief.law.0.ref"
    },
    {
     "text": "@h1.debrief.law.1.text",
     "ref": "@h1.debrief.law.1.ref"
    },
    {
     "text": "@h1.debrief.law.2.text",
     "ref": "@h1.debrief.law.2.ref"
    },
    {
     "text": "@h1.debrief.law.3.text",
     "ref": "@h1.debrief.law.3.ref"
    }
   ],
   "ready": [
    "@h1.debrief.ready.0",
    "@h1.debrief.ready.1",
    "@h1.debrief.ready.2"
   ],
   "note": "@h1.debrief.note",
   "unlock": "@h1.debrief.unlock"
  }
 },
 {
  "id": "h2",
  "num": "02",
  "hard": true,
  "title": "@h2.title",
  "party": "@h2.party",
  "partyShort": "@h2.partyShort",
  "budget": {
   "requests": 4
  },
  "maxWeeks": 8,
  "capacity": 2,
  "clock": "@h2.clock",
  "harm": {
   "unit": "@h2.harm.unit",
   "perWeek": 60,
   "rates": [
    {
     "from": 3,
     "perWeek": 140
    }
   ]
  },
  "interim": {
   "label": "@h2.interim.label",
   "level": 2,
   "needs": [
    "reviews"
   ],
   "text": "@h2.interim.text"
  },
  "tools": [
   "docs",
   "logs",
   "interview"
  ],
  "newTool": "interview",
  "intake": {
   "label": "@h2.intake.label",
   "quote": "@h2.intake.quote",
   "who": "@h2.intake.who",
   "parties": [
    {
     "k": "@h2.intake.parties.0.k",
     "v": "@h2.intake.parties.0.v"
    },
    {
     "k": "@h2.intake.parties.1.k",
     "v": "@h2.intake.parties.1.v"
    },
    {
     "k": "@h2.intake.parties.2.k",
     "v": "@h2.intake.parties.2.v"
    },
    {
     "k": "@h2.intake.parties.3.k",
     "v": "@h2.intake.parties.3.v"
    }
   ]
  },
  "claim": {
   "text": "@h2.claim.text",
   "truth": false,
   "clears": [
    [
     "textOnly"
    ]
   ],
   "why": "@h2.claim.why"
  },
  "initial": [
   "tip"
  ],
  "facts": {
   "textOnly": {
    "label": "@h2.facts.textOnly.label"
   },
   "scores": {
    "label": "@h2.facts.scores.label"
   },
   "camera": {
    "label": "@h2.facts.camera.label"
   },
   "fatigueSafety": {
    "label": "@h2.facts.fatigueSafety.label"
   },
   "reviews": {
    "label": "@h2.facts.reviews.label"
   },
   "notInformed": {
    "label": "@h2.facts.notInformed.label",
    "declared": "@h2.facts.notInformed.declared",
    "observed": "@h2.facts.notInformed.observed"
   }
  },
  "exhibits": {
   "tip": {
    "kind": "email",
    "title": "@h2.exhibits.tip.title",
    "meta": "@h2.exhibits.tip.meta",
    "lines": [
     {
      "t": "@h2.exhibits.tip.lines.0.t"
     },
     {
      "t": "@h2.exhibits.tip.lines.1.t"
     },
     {
      "t": "@h2.exhibits.tip.lines.2.t"
     },
     {
      "t": "@h2.exhibits.tip.lines.3.t"
     },
     {
      "t": "@h2.exhibits.tip.lines.4.t"
     }
    ]
   },
   "brochure": {
    "kind": "doc",
    "title": "@h2.exhibits.brochure.title",
    "meta": "@h2.exhibits.brochure.meta",
    "lines": [
     {
      "h": "@h2.exhibits.brochure.lines.0.h"
     },
     {
      "t": "@h2.exhibits.brochure.lines.1.t",
      "fact": "scores"
     },
     {
      "t": "@h2.exhibits.brochure.lines.2.t"
     },
     {
      "t": "@h2.exhibits.brochure.lines.3.t"
     },
     {
      "t": "@h2.exhibits.brochure.lines.4.t"
     },
     {
      "t": "@h2.exhibits.brochure.lines.5.t"
     }
    ]
   },
   "techspec": {
    "kind": "doc",
    "title": "@h2.exhibits.techspec.title",
    "meta": "@h2.exhibits.techspec.meta",
    "lines": [
     {
      "h": "@h2.exhibits.techspec.lines.0.h"
     },
     {
      "t": "@h2.exhibits.techspec.lines.1.t",
      "fact": "textOnly"
     },
     {
      "t": "@h2.exhibits.techspec.lines.2.t",
      "fact": "textOnly"
     },
     {
      "t": "@h2.exhibits.techspec.lines.3.t",
      "fact": "scores"
     },
     {
      "h": "@h2.exhibits.techspec.lines.4.h"
     },
     {
      "t": "@h2.exhibits.techspec.lines.5.t",
      "fact": "camera"
     },
     {
      "t": "@h2.exhibits.techspec.lines.6.t"
     },
     {
      "t": "@h2.exhibits.techspec.lines.7.t",
      "fact": "fatigueSafety"
     }
    ]
   },
   "dashboard": {
    "kind": "table",
    "title": "@h2.exhibits.dashboard.title",
    "meta": "@h2.exhibits.dashboard.meta",
    "lines": [
     {
      "row": "@h2.exhibits.dashboard.lines.0.row",
      "head": true
     },
     {
      "row": "@h2.exhibits.dashboard.lines.1.row",
      "fact": "scores"
     },
     {
      "row": "@h2.exhibits.dashboard.lines.2.row"
     },
     {
      "row": "@h2.exhibits.dashboard.lines.3.row"
     },
     {
      "row": "@h2.exhibits.dashboard.lines.4.row"
     },
     {
      "t": "@h2.exhibits.dashboard.lines.5.t",
      "fact": "reviews"
     }
    ]
   },
   "review": {
    "kind": "doc",
    "title": "@h2.exhibits.review.title",
    "meta": "@h2.exhibits.review.meta",
    "lines": [
     {
      "h": "@h2.exhibits.review.lines.0.h"
     },
     {
      "t": "@h2.exhibits.review.lines.1.t"
     },
     {
      "h": "@h2.exhibits.review.lines.2.h"
     },
     {
      "t": "@h2.exhibits.review.lines.3.t",
      "fact": "reviews"
     },
     {
      "t": "@h2.exhibits.review.lines.4.t"
     },
     {
      "h": "@h2.exhibits.review.lines.5.h"
     },
     {
      "t": "@h2.exhibits.review.lines.6.t",
      "fact": "reviews"
     }
    ]
   },
   "council": {
    "kind": "interview",
    "title": "@h2.exhibits.council.title",
    "meta": "@h2.exhibits.council.meta",
    "lines": [
     {
      "q": "@h2.exhibits.council.lines.0.q"
     },
     {
      "a": "@h2.exhibits.council.lines.1.a",
      "fact": "notInformed"
     },
     {
      "q": "@h2.exhibits.council.lines.2.q"
     },
     {
      "a": "@h2.exhibits.council.lines.3.a",
      "fact": "notInformed"
     },
     {
      "q": "@h2.exhibits.council.lines.4.q"
     },
     {
      "a": "@h2.exhibits.council.lines.5.a",
      "fact": "camera"
     },
     {
      "q": "@h2.exhibits.council.lines.6.q"
     },
     {
      "a": "@h2.exhibits.council.lines.7.a"
     }
    ]
   },
   "director": {
    "kind": "interview",
    "title": "@h2.exhibits.director.title",
    "meta": "@h2.exhibits.director.meta",
    "lines": [
     {
      "q": "@h2.exhibits.director.lines.0.q"
     },
     {
      "a": "@h2.exhibits.director.lines.1.a"
     },
     {
      "q": "@h2.exhibits.director.lines.2.q"
     },
     {
      "a": "@h2.exhibits.director.lines.3.a",
      "fact": "notInformed"
     },
     {
      "q": "@h2.exhibits.director.lines.4.q"
     },
     {
      "a": "@h2.exhibits.director.lines.5.a",
      "fact": "textOnly"
     },
     {
      "q": "@h2.exhibits.director.lines.6.q"
     },
     {
      "a": "@h2.exhibits.director.lines.7.a"
     }
    ]
   },
   "demo": {
    "kind": "doc",
    "title": "@h2.exhibits.demo.title",
    "meta": "@h2.exhibits.demo.meta",
    "lines": [
     {
      "t": "@h2.exhibits.demo.lines.0.t"
     },
     {
      "t": "@h2.exhibits.demo.lines.1.t",
      "fact": "scores"
     },
     {
      "t": "@h2.exhibits.demo.lines.2.t"
     }
    ]
   }
  },
  "requests": [
   {
    "id": "brochure",
    "label": "@h2.requests.brochure.label",
    "from": "@h2.requests.brochure.from",
    "weeks": 1,
    "tool": "docs",
    "gives": "brochure"
   },
   {
    "id": "techspec",
    "label": "@h2.requests.techspec.label",
    "from": "@h2.requests.techspec.from",
    "weeks": 2,
    "tool": "docs",
    "gives": "techspec"
   },
   {
    "id": "dashboard",
    "label": "@h2.requests.dashboard.label",
    "from": "@h2.requests.dashboard.from",
    "weeks": 1,
    "tool": "logs",
    "gives": "dashboard"
   },
   {
    "id": "review",
    "label": "@h2.requests.review.label",
    "from": "@h2.requests.review.from",
    "weeks": 1,
    "tool": "docs",
    "gives": "review"
   },
   {
    "id": "council",
    "label": "@h2.requests.council.label",
    "from": "@h2.requests.council.from",
    "weeks": 1,
    "tool": "interview",
    "gives": "council"
   },
   {
    "id": "director",
    "label": "@h2.requests.director.label",
    "from": "@h2.requests.director.from",
    "weeks": 1,
    "tool": "interview",
    "gives": "director"
   }
  ],
  "findings": [
   {
    "id": "inform",
    "truth": true,
    "weight": 2,
    "ref": "@h2.findings.inform.ref",
    "label": "@h2.findings.inform.label",
    "support": [
     [
      "reviews"
     ],
     [
      "notInformed"
     ]
    ],
    "missing": [
     "@h2.findings.inform.missing.0",
     "@h2.findings.inform.missing.1"
    ],
    "upheld": "@h2.findings.inform.upheld"
   },
   {
    "id": "prohibited",
    "truth": false,
    "ref": "@h2.findings.prohibited.ref",
    "label": "@h2.findings.prohibited.label",
    "lure": [
     "scores"
    ],
    "overturn": "@h2.findings.prohibited.overturn"
   },
   {
    "id": "fatigue",
    "truth": false,
    "ref": "@h2.findings.fatigue.ref",
    "label": "@h2.findings.fatigue.label",
    "lure": [
     "camera"
    ],
    "overturn": "@h2.findings.fatigue.overturn"
   }
  ],
  "measures": [
   {
    "id": "close",
    "level": 0,
    "label": "@h2.measures.close.label"
   },
   {
    "id": "fix",
    "level": 2,
    "label": "@h2.measures.fix.label"
   },
   {
    "id": "stop",
    "level": 3,
    "label": "@h2.measures.stop.label"
   },
   {
    "id": "stopfine",
    "level": 4,
    "label": "@h2.measures.stopfine.label"
   }
  ],
  "bands": {
   "0": [
    0
   ],
   "2": [
    2
   ]
  },
  "events": [
   {
    "id": "demo",
    "week": 1,
    "title": "@h2.events.demo.title",
    "from": "@h2.events.demo.from",
    "text": "@h2.events.demo.text",
    "choices": [
     {
      "label": "@h2.events.demo.choices.0.label",
      "slot": true,
      "give": "demo",
      "result": "@h2.events.demo.choices.0.result"
     },
     {
      "label": "@h2.events.demo.choices.1.label",
      "result": "@h2.events.demo.choices.1.result"
     }
    ]
   },
   {
    "id": "reviews",
    "week": 3,
    "title": "@h2.events.reviews.title",
    "from": "@h2.events.reviews.from",
    "text": "@h2.events.reviews.text",
    "textInterim": "@h2.events.reviews.textInterim"
   }
  ],
  "debrief": {
   "law": [
    {
     "text": "@h2.debrief.law.0.text",
     "ref": "@h2.debrief.law.0.ref"
    },
    {
     "text": "@h2.debrief.law.1.text",
     "ref": "@h2.debrief.law.1.ref"
    },
    {
     "text": "@h2.debrief.law.2.text",
     "ref": "@h2.debrief.law.2.ref"
    },
    {
     "text": "@h2.debrief.law.3.text",
     "ref": "@h2.debrief.law.3.ref"
    }
   ],
   "ready": [
    "@h2.debrief.ready.0",
    "@h2.debrief.ready.1",
    "@h2.debrief.ready.2"
   ],
   "note": "@h2.debrief.note",
   "unlock": "@h2.debrief.unlock"
  }
 },
 {
  "id": "h3",
  "num": "03",
  "hard": true,
  "title": "@h3.title",
  "party": "@h3.party",
  "partyShort": "@h3.partyShort",
  "budget": {
   "requests": 4
  },
  "maxWeeks": 8,
  "capacity": 2,
  "clock": "@h3.clock",
  "harm": {
   "unit": "@h3.harm.unit",
   "perWeek": 40,
   "rates": [
    {
     "from": 3,
     "perWeek": 160
    }
   ]
  },
  "interim": {
   "label": "@h3.interim.label",
   "level": 2,
   "needs": [
    "scoreOnly",
    "fastReviews"
   ],
   "text": "@h3.interim.text"
  },
  "tools": [
   "docs",
   "logs",
   "interview",
   "crossborder"
  ],
  "newTool": "crossborder",
  "intake": {
   "label": "@h3.intake.label",
   "quote": "@h3.intake.quote",
   "who": "@h3.intake.who",
   "parties": [
    {
     "k": "@h3.intake.parties.0.k",
     "v": "@h3.intake.parties.0.v"
    },
    {
     "k": "@h3.intake.parties.1.k",
     "v": "@h3.intake.parties.1.v"
    },
    {
     "k": "@h3.intake.parties.2.k",
     "v": "@h3.intake.parties.2.v"
    },
    {
     "k": "@h3.intake.parties.3.k",
     "v": "@h3.intake.parties.3.v"
    }
   ]
  },
  "claim": {
   "text": "@h3.claim.text",
   "truth": false,
   "clears": [
    [
     "providerDesign"
    ]
   ],
   "why": "@h3.claim.why"
  },
  "initial": [
   "complaint"
  ],
  "facts": {
   "filters": {
    "label": "@h3.facts.filters.label"
   },
   "fastReviews": {
    "label": "@h3.facts.fastReviews.label",
    "declared": "@h3.facts.fastReviews.declared",
    "observed": "@h3.facts.fastReviews.observed"
   },
   "scoreOnly": {
    "label": "@h3.facts.scoreOnly.label"
   },
   "providerDesign": {
    "label": "@h3.facts.providerDesign.label"
   },
   "trained": {
    "label": "@h3.facts.trained.label"
   },
   "logs12": {
    "label": "@h3.facts.logs12.label"
   },
   "notInformed": {
    "label": "@h3.facts.notInformed.label"
   }
  },
  "exhibits": {
   "complaint": {
    "kind": "email",
    "title": "@h3.exhibits.complaint.title",
    "meta": "@h3.exhibits.complaint.meta",
    "lines": [
     {
      "t": "@h3.exhibits.complaint.lines.0.t"
     },
     {
      "t": "@h3.exhibits.complaint.lines.1.t"
     },
     {
      "t": "@h3.exhibits.complaint.lines.2.t"
     },
     {
      "t": "@h3.exhibits.complaint.lines.3.t"
     },
     {
      "t": "@h3.exhibits.complaint.lines.4.t"
     }
    ]
   },
   "policy": {
    "kind": "doc",
    "title": "@h3.exhibits.policy.title",
    "meta": "@h3.exhibits.policy.meta",
    "lines": [
     {
      "t": "@h3.exhibits.policy.lines.0.t",
      "fact": "filters"
     },
     {
      "t": "@h3.exhibits.policy.lines.1.t"
     },
     {
      "t": "@h3.exhibits.policy.lines.2.t"
     },
     {
      "t": "@h3.exhibits.policy.lines.3.t",
      "fact": "logs12"
     },
     {
      "t": "@h3.exhibits.policy.lines.4.t"
     },
     {
      "t": "@h3.exhibits.policy.lines.5.t"
     }
    ]
   },
   "logs": {
    "kind": "log",
    "title": "@h3.exhibits.logs.title",
    "meta": "@h3.exhibits.logs.meta",
    "lines": [
     {
      "row": "@h3.exhibits.logs.lines.0.row",
      "head": true
     },
     {
      "row": "@h3.exhibits.logs.lines.1.row"
     },
     {
      "row": "@h3.exhibits.logs.lines.2.row"
     },
     {
      "row": "@h3.exhibits.logs.lines.3.row"
     },
     {
      "row": "@h3.exhibits.logs.lines.4.row"
     },
     {
      "t": "@h3.exhibits.logs.lines.5.t"
     },
     {
      "t": "@h3.exhibits.logs.lines.6.t",
      "fact": "fastReviews"
     },
     {
      "t": "@h3.exhibits.logs.lines.7.t",
      "fact": "logs12"
     }
    ]
   },
   "hr": {
    "kind": "interview",
    "title": "@h3.exhibits.hr.title",
    "meta": "@h3.exhibits.hr.meta",
    "lines": [
     {
      "q": "@h3.exhibits.hr.lines.0.q"
     },
     {
      "a": "@h3.exhibits.hr.lines.1.a",
      "fact": "scoreOnly"
     },
     {
      "q": "@h3.exhibits.hr.lines.2.q"
     },
     {
      "a": "@h3.exhibits.hr.lines.3.a",
      "fact": "scoreOnly"
     },
     {
      "q": "@h3.exhibits.hr.lines.4.q"
     },
     {
      "a": "@h3.exhibits.hr.lines.5.a",
      "fact": "trained"
     },
     {
      "q": "@h3.exhibits.hr.lines.6.q"
     },
     {
      "a": "@h3.exhibits.hr.lines.7.a",
      "fact": "notInformed"
     }
    ]
   },
   "iu": {
    "kind": "doc",
    "title": "@h3.exhibits.iu.title",
    "meta": "@h3.exhibits.iu.meta",
    "lines": [
     {
      "t": "@h3.exhibits.iu.lines.0.t",
      "fact": "filters"
     },
     {
      "t": "@h3.exhibits.iu.lines.1.t"
     },
     {
      "t": "@h3.exhibits.iu.lines.2.t",
      "fact": "scoreOnly"
     },
     {
      "t": "@h3.exhibits.iu.lines.3.t",
      "fact": "providerDesign"
     },
     {
      "t": "@h3.exhibits.iu.lines.4.t"
     },
     {
      "t": "@h3.exhibits.iu.lines.5.t"
     }
    ]
   },
   "techdoc": {
    "kind": "doc",
    "title": "@h3.exhibits.techdoc.title",
    "meta": "@h3.exhibits.techdoc.meta",
    "lines": [
     {
      "t": "@h3.exhibits.techdoc.lines.0.t",
      "fact": "filters"
     },
     {
      "t": "@h3.exhibits.techdoc.lines.1.t",
      "fact": "scoreOnly"
     },
     {
      "t": "@h3.exhibits.techdoc.lines.2.t",
      "fact": "providerDesign"
     },
     {
      "t": "@h3.exhibits.techdoc.lines.3.t"
     },
     {
      "t": "@h3.exhibits.techdoc.lines.4.t"
     }
    ]
   },
   "training": {
    "kind": "table",
    "title": "@h3.exhibits.training.title",
    "meta": "@h3.exhibits.training.meta",
    "lines": [
     {
      "row": "@h3.exhibits.training.lines.0.row",
      "head": true
     },
     {
      "row": "@h3.exhibits.training.lines.1.row"
     },
     {
      "row": "@h3.exhibits.training.lines.2.row"
     },
     {
      "row": "@h3.exhibits.training.lines.3.row"
     },
     {
      "t": "@h3.exhibits.training.lines.4.t",
      "fact": "trained"
     }
    ]
   },
   "careers": {
    "kind": "doc",
    "title": "@h3.exhibits.careers.title",
    "meta": "@h3.exhibits.careers.meta",
    "lines": [
     {
      "h": "@h3.exhibits.careers.lines.0.h"
     },
     {
      "t": "@h3.exhibits.careers.lines.1.t"
     },
     {
      "t": "@h3.exhibits.careers.lines.2.t"
     },
     {
      "h": "@h3.exhibits.careers.lines.3.h"
     },
     {
      "t": "@h3.exhibits.careers.lines.4.t",
      "fact": "notInformed"
     },
     {
      "t": "@h3.exhibits.careers.lines.5.t",
      "fact": "notInformed"
     }
    ]
   },
   "applicant": {
    "kind": "interview",
    "title": "@h3.exhibits.applicant.title",
    "meta": "@h3.exhibits.applicant.meta",
    "lines": [
     {
      "q": "@h3.exhibits.applicant.lines.0.q"
     },
     {
      "a": "@h3.exhibits.applicant.lines.1.a"
     },
     {
      "q": "@h3.exhibits.applicant.lines.2.q"
     },
     {
      "a": "@h3.exhibits.applicant.lines.3.a"
     }
    ]
   }
  },
  "requests": [
   {
    "id": "logs",
    "label": "@h3.requests.logs.label",
    "from": "@h3.requests.logs.from",
    "weeks": 1,
    "tool": "logs",
    "gives": "logs"
   },
   {
    "id": "policy",
    "label": "@h3.requests.policy.label",
    "from": "@h3.requests.policy.from",
    "weeks": 1,
    "tool": "docs",
    "gives": "policy"
   },
   {
    "id": "hr",
    "label": "@h3.requests.hr.label",
    "from": "@h3.requests.hr.from",
    "weeks": 1,
    "tool": "interview",
    "gives": "hr"
   },
   {
    "id": "iu",
    "label": "@h3.requests.iu.label",
    "from": "@h3.requests.iu.from",
    "weeks": 1,
    "tool": "docs",
    "gives": "iu"
   },
   {
    "id": "techdoc",
    "label": "@h3.requests.techdoc.label",
    "from": "@h3.requests.techdoc.from",
    "weeks": 3,
    "tool": "crossborder",
    "gives": "techdoc"
   },
   {
    "id": "training",
    "label": "@h3.requests.training.label",
    "from": "@h3.requests.training.from",
    "weeks": 1,
    "tool": "docs",
    "gives": "training"
   },
   {
    "id": "careers",
    "label": "@h3.requests.careers.label",
    "from": "@h3.requests.careers.from",
    "weeks": 1,
    "tool": "docs",
    "gives": "careers"
   },
   {
    "id": "applicant",
    "label": "@h3.requests.applicant.label",
    "from": "@h3.requests.applicant.from",
    "weeks": 1,
    "tool": "interview",
    "gives": "applicant"
   }
  ],
  "findings": [
   {
    "id": "design",
    "truth": true,
    "weight": 3,
    "ref": "@h3.findings.design.ref",
    "label": "@h3.findings.design.label",
    "support": [
     [
      "filters"
     ],
     [
      "scoreOnly"
     ],
     [
      "providerDesign"
     ]
    ],
    "missing": [
     "@h3.findings.design.missing.0",
     "@h3.findings.design.missing.1",
     "@h3.findings.design.missing.2"
    ],
    "upheld": "@h3.findings.design.upheld"
   },
   {
    "id": "inform",
    "truth": true,
    "weight": 2,
    "ref": "@h3.findings.inform.ref",
    "label": "@h3.findings.inform.label",
    "support": [
     [
      "filters"
     ],
     [
      "notInformed"
     ]
    ],
    "missing": [
     "@h3.findings.inform.missing.0",
     "@h3.findings.inform.missing.1"
    ],
    "upheld": "@h3.findings.inform.upheld"
   },
   {
    "id": "oversight",
    "truth": false,
    "ref": "@h3.findings.oversight.ref",
    "label": "@h3.findings.oversight.label",
    "lure": [
     "fastReviews"
    ],
    "overturn": "@h3.findings.oversight.overturn"
   },
   {
    "id": "logs",
    "truth": false,
    "ref": "@h3.findings.logs.ref",
    "label": "@h3.findings.logs.label",
    "lure": [],
    "overturn": "@h3.findings.logs.overturn"
   },
   {
    "id": "scoring",
    "truth": false,
    "ref": "@h3.findings.scoring.ref",
    "label": "@h3.findings.scoring.label",
    "lure": [],
    "overturn": "@h3.findings.scoring.overturn"
   }
  ],
  "measures": [
   {
    "id": "close",
    "level": 0,
    "label": "@h3.measures.close.label"
   },
   {
    "id": "fix",
    "level": 2,
    "label": "@h3.measures.fix.label"
   },
   {
    "id": "restrict",
    "level": 3,
    "label": "@h3.measures.restrict.label"
   },
   {
    "id": "fine",
    "level": 4,
    "label": "@h3.measures.fine.label"
   }
  ],
  "bands": {
   "0": [
    0
   ],
   "2": [
    2
   ],
   "3": [
    2
   ]
  },
  "overreach": {
   "3": "@h3.overreach.3"
  },
  "events": [
   {
    "id": "hiring",
    "week": 3,
    "title": "@h3.events.hiring.title",
    "from": "@h3.events.hiring.from",
    "text": "@h3.events.hiring.text",
    "textInterim": "@h3.events.hiring.textInterim"
   },
   {
    "id": "lawyers",
    "week": 2,
    "title": "@h3.events.lawyers.title",
    "from": "@h3.events.lawyers.from",
    "text": "@h3.events.lawyers.text",
    "choices": [
     {
      "label": "@h3.events.lawyers.choices.0.label",
      "result": "@h3.events.lawyers.choices.0.result"
     },
     {
      "label": "@h3.events.lawyers.choices.1.label",
      "result": "@h3.events.lawyers.choices.1.result"
     }
    ]
   }
  ],
  "notify": [
   {
    "id": "orvia",
    "correct": true,
    "label": "@h3.notify.orvia.label",
    "why": "@h3.notify.orvia.why"
   }
  ],
  "debrief": {
   "law": [
    {
     "text": "@h3.debrief.law.0.text",
     "ref": "@h3.debrief.law.0.ref"
    },
    {
     "text": "@h3.debrief.law.1.text",
     "ref": "@h3.debrief.law.1.ref"
    },
    {
     "text": "@h3.debrief.law.2.text",
     "ref": "@h3.debrief.law.2.ref"
    },
    {
     "text": "@h3.debrief.law.3.text",
     "ref": "@h3.debrief.law.3.ref"
    }
   ],
   "ready": [
    "@h3.debrief.ready.0",
    "@h3.debrief.ready.1",
    "@h3.debrief.ready.2"
   ],
   "note": "@h3.debrief.note",
   "unlock": "@h3.debrief.unlock"
  }
 },
 {
  "id": "h4",
  "num": "04",
  "hard": true,
  "title": "@h4.title",
  "party": "@h4.party",
  "partyShort": "@h4.partyShort",
  "budget": {
   "requests": 4
  },
  "maxWeeks": 8,
  "capacity": 2,
  "clock": "@h4.clock",
  "harm": {
   "unit": "@h4.harm.unit",
   "perWeek": 40,
   "rates": [
    {
     "from": 3,
     "perWeek": 90
    }
   ]
  },
  "interim": {
   "label": "@h4.interim.label",
   "level": 2,
   "needs": [
    "drop",
    "noOverride"
   ],
   "text": "@h4.interim.text"
  },
  "tools": [
   "docs",
   "logs",
   "interview",
   "crossborder",
   "expert"
  ],
  "newTool": "expert",
  "intake": {
   "label": "@h4.intake.label",
   "quote": "@h4.intake.quote",
   "who": "@h4.intake.who",
   "parties": [
    {
     "k": "@h4.intake.parties.0.k",
     "v": "@h4.intake.parties.0.v"
    },
    {
     "k": "@h4.intake.parties.1.k",
     "v": "@h4.intake.parties.1.v"
    },
    {
     "k": "@h4.intake.parties.2.k",
     "v": "@h4.intake.parties.2.v"
    },
    {
     "k": "@h4.intake.parties.3.k",
     "v": "@h4.intake.parties.3.v"
    }
   ]
  },
  "claim": {
   "text": "@h4.claim.text",
   "truth": false,
   "clears": [
    [
     "planned"
    ]
   ],
   "why": "@h4.claim.why"
  },
  "initial": [
   "complaint"
  ],
  "facts": {
   "credit": {
    "label": "@h4.facts.credit.label"
   },
   "drop": {
    "label": "@h4.facts.drop.label",
    "declared": "@h4.facts.drop.declared",
    "observed": "@h4.facts.drop.observed"
   },
   "swap": {
    "label": "@h4.facts.swap.label"
   },
   "planned": {
    "label": "@h4.facts.planned.label"
   },
   "alerts": {
    "label": "@h4.facts.alerts.label"
   },
   "acting": {
    "label": "@h4.facts.acting.label"
   },
   "noExplain": {
    "label": "@h4.facts.noExplain.label",
    "declared": "@h4.facts.noExplain.declared",
    "observed": "@h4.facts.noExplain.observed"
   },
   "noOverride": {
    "label": "@h4.facts.noOverride.label"
   },
   "gpai": {
    "label": "@h4.facts.gpai.label"
   }
  },
  "exhibits": {
   "complaint": {
    "kind": "email",
    "title": "@h4.exhibits.complaint.title",
    "meta": "@h4.exhibits.complaint.meta",
    "lines": [
     {
      "t": "@h4.exhibits.complaint.lines.0.t"
     },
     {
      "t": "@h4.exhibits.complaint.lines.1.t"
     },
     {
      "t": "@h4.exhibits.complaint.lines.2.t"
     },
     {
      "t": "@h4.exhibits.complaint.lines.3.t"
     },
     {
      "t": "@h4.exhibits.complaint.lines.4.t"
     }
    ]
   },
   "stats": {
    "kind": "table",
    "title": "@h4.exhibits.stats.title",
    "meta": "@h4.exhibits.stats.meta",
    "lines": [
     {
      "row": "@h4.exhibits.stats.lines.0.row",
      "head": true
     },
     {
      "row": "@h4.exhibits.stats.lines.1.row"
     },
     {
      "row": "@h4.exhibits.stats.lines.2.row"
     },
     {
      "row": "@h4.exhibits.stats.lines.3.row"
     },
     {
      "row": "@h4.exhibits.stats.lines.4.row"
     },
     {
      "row": "@h4.exhibits.stats.lines.5.row"
     },
     {
      "t": "@h4.exhibits.stats.lines.6.t",
      "fact": "drop"
     },
     {
      "t": "@h4.exhibits.stats.lines.7.t"
     }
    ]
   },
   "changelog": {
    "kind": "log",
    "title": "@h4.exhibits.changelog.title",
    "meta": "@h4.exhibits.changelog.meta",
    "lines": [
     {
      "t": "@h4.exhibits.changelog.lines.0.t",
      "fact": "credit"
     },
     {
      "row": "@h4.exhibits.changelog.lines.1.row",
      "head": true
     },
     {
      "row": "@h4.exhibits.changelog.lines.2.row"
     },
     {
      "row": "@h4.exhibits.changelog.lines.3.row"
     },
     {
      "row": "@h4.exhibits.changelog.lines.4.row",
      "fact": "swap"
     },
     {
      "row": "@h4.exhibits.changelog.lines.5.row",
      "fact": "planned"
     },
     {
      "row": "@h4.exhibits.changelog.lines.6.row"
     }
    ]
   },
   "original": {
    "kind": "doc",
    "title": "@h4.exhibits.original.title",
    "meta": "@h4.exhibits.original.meta",
    "lines": [
     {
      "t": "@h4.exhibits.original.lines.0.t",
      "fact": "credit"
     },
     {
      "h": "@h4.exhibits.original.lines.1.h"
     },
     {
      "t": "@h4.exhibits.original.lines.2.t"
     },
     {
      "t": "@h4.exhibits.original.lines.3.t"
     },
     {
      "t": "@h4.exhibits.original.lines.4.t",
      "fact": "planned"
     },
     {
      "t": "@h4.exhibits.original.lines.5.t"
     },
     {
      "h": "@h4.exhibits.original.lines.6.h"
     },
     {
      "t": "@h4.exhibits.original.lines.7.t"
     }
    ]
   },
   "pmm": {
    "kind": "log",
    "title": "@h4.exhibits.pmm.title",
    "meta": "@h4.exhibits.pmm.meta",
    "lines": [
     {
      "row": "@h4.exhibits.pmm.lines.0.row",
      "head": true
     },
     {
      "row": "@h4.exhibits.pmm.lines.1.row",
      "fact": "alerts"
     },
     {
      "row": "@h4.exhibits.pmm.lines.2.row",
      "fact": "acting"
     },
     {
      "row": "@h4.exhibits.pmm.lines.3.row"
     },
     {
      "row": "@h4.exhibits.pmm.lines.4.row",
      "fact": "acting"
     },
     {
      "row": "@h4.exhibits.pmm.lines.5.row"
     }
    ]
   },
   "risk": {
    "kind": "interview",
    "title": "@h4.exhibits.risk.title",
    "meta": "@h4.exhibits.risk.meta",
    "lines": [
     {
      "q": "@h4.exhibits.risk.lines.0.q"
     },
     {
      "a": "@h4.exhibits.risk.lines.1.a",
      "fact": "acting"
     },
     {
      "q": "@h4.exhibits.risk.lines.2.q"
     },
     {
      "a": "@h4.exhibits.risk.lines.3.a",
      "fact": "planned"
     },
     {
      "q": "@h4.exhibits.risk.lines.4.q"
     },
     {
      "a": "@h4.exhibits.risk.lines.5.a",
      "fact": "noOverride"
     }
    ]
   },
   "branch": {
    "kind": "interview",
    "title": "@h4.exhibits.branch.title",
    "meta": "@h4.exhibits.branch.meta",
    "lines": [
     {
      "q": "@h4.exhibits.branch.lines.0.q"
     },
     {
      "a": "@h4.exhibits.branch.lines.1.a",
      "fact": "noExplain"
     },
     {
      "q": "@h4.exhibits.branch.lines.2.q"
     },
     {
      "a": "@h4.exhibits.branch.lines.3.a",
      "fact": "noExplain"
     },
     {
      "q": "@h4.exhibits.branch.lines.4.q"
     },
     {
      "a": "@h4.exhibits.branch.lines.5.a",
      "fact": "noOverride"
     },
     {
      "q": "@h4.exhibits.branch.lines.6.q"
     },
     {
      "a": "@h4.exhibits.branch.lines.7.a"
     }
    ]
   },
   "complaints": {
    "kind": "doc",
    "title": "@h4.exhibits.complaints.title",
    "meta": "@h4.exhibits.complaints.meta",
    "lines": [
     {
      "t": "@h4.exhibits.complaints.lines.0.t",
      "fact": "noExplain"
     },
     {
      "t": "@h4.exhibits.complaints.lines.1.t"
     },
     {
      "t": "@h4.exhibits.complaints.lines.2.t"
     },
     {
      "t": "@h4.exhibits.complaints.lines.3.t",
      "fact": "drop"
     }
    ]
   },
   "expert": {
    "kind": "doc",
    "title": "@h4.exhibits.expert.title",
    "meta": "@h4.exhibits.expert.meta",
    "lines": [
     {
      "t": "@h4.exhibits.expert.lines.0.t",
      "fact": "gpai"
     },
     {
      "t": "@h4.exhibits.expert.lines.1.t",
      "fact": "drop"
     },
     {
      "t": "@h4.exhibits.expert.lines.2.t",
      "fact": "planned"
     },
     {
      "t": "@h4.exhibits.expert.lines.3.t"
     },
     {
      "t": "@h4.exhibits.expert.lines.4.t"
     }
    ]
   },
   "meridian": {
    "kind": "email",
    "title": "@h4.exhibits.meridian.title",
    "meta": "@h4.exhibits.meridian.meta",
    "lines": [
     {
      "t": "@h4.exhibits.meridian.lines.0.t"
     },
     {
      "t": "@h4.exhibits.meridian.lines.1.t"
     },
     {
      "t": "@h4.exhibits.meridian.lines.2.t"
     }
    ]
   },
   "ceo": {
    "kind": "doc",
    "title": "@h4.exhibits.ceo.title",
    "meta": "@h4.exhibits.ceo.meta",
    "lines": [
     {
      "t": "@h4.exhibits.ceo.lines.0.t"
     },
     {
      "t": "@h4.exhibits.ceo.lines.1.t",
      "fact": "acting"
     },
     {
      "t": "@h4.exhibits.ceo.lines.2.t"
     }
    ]
   }
  },
  "requests": [
   {
    "id": "stats",
    "label": "@h4.requests.stats.label",
    "from": "@h4.requests.stats.from",
    "weeks": 1,
    "tool": "logs",
    "gives": "stats"
   },
   {
    "id": "changelog",
    "label": "@h4.requests.changelog.label",
    "from": "@h4.requests.changelog.from",
    "weeks": 1,
    "tool": "docs",
    "gives": "changelog"
   },
   {
    "id": "original",
    "label": "@h4.requests.original.label",
    "from": "@h4.requests.original.from",
    "weeks": 2,
    "tool": "docs",
    "gives": "original"
   },
   {
    "id": "pmm",
    "label": "@h4.requests.pmm.label",
    "from": "@h4.requests.pmm.from",
    "weeks": 1,
    "tool": "logs",
    "gives": "pmm"
   },
   {
    "id": "risk",
    "label": "@h4.requests.risk.label",
    "from": "@h4.requests.risk.from",
    "weeks": 1,
    "tool": "interview",
    "gives": "risk"
   },
   {
    "id": "branch",
    "label": "@h4.requests.branch.label",
    "from": "@h4.requests.branch.from",
    "weeks": 1,
    "tool": "interview",
    "gives": "branch"
   },
   {
    "id": "complaints",
    "label": "@h4.requests.complaints.label",
    "from": "@h4.requests.complaints.from",
    "weeks": 1,
    "tool": "docs",
    "gives": "complaints"
   },
   {
    "id": "expert",
    "label": "@h4.requests.expert.label",
    "from": "@h4.requests.expert.from",
    "weeks": 2,
    "tool": "expert",
    "gives": "expert"
   },
   {
    "id": "meridian",
    "label": "@h4.requests.meridian.label",
    "from": "@h4.requests.meridian.from",
    "weeks": 3,
    "tool": "crossborder",
    "gives": "meridian"
   }
  ],
  "findings": [
   {
    "id": "explain",
    "truth": true,
    "weight": 2,
    "ref": "@h4.findings.explain.ref",
    "label": "@h4.findings.explain.label",
    "support": [
     [
      "credit"
     ],
     [
      "noExplain"
     ]
    ],
    "missing": [
     "@h4.findings.explain.missing.0",
     "@h4.findings.explain.missing.1"
    ],
    "upheld": "@h4.findings.explain.upheld"
   },
   {
    "id": "override",
    "truth": true,
    "weight": 2,
    "ref": "@h4.findings.override.ref",
    "label": "@h4.findings.override.label",
    "support": [
     [
      "credit"
     ],
     [
      "noOverride"
     ]
    ],
    "missing": [
     "@h4.findings.override.missing.0",
     "@h4.findings.override.missing.1"
    ],
    "upheld": "@h4.findings.override.upheld"
   },
   {
    "id": "modification",
    "truth": false,
    "ref": "@h4.findings.modification.ref",
    "label": "@h4.findings.modification.label",
    "lure": [
     "swap"
    ],
    "overturn": "@h4.findings.modification.overturn"
   },
   {
    "id": "monitoring",
    "truth": false,
    "ref": "@h4.findings.monitoring.ref",
    "label": "@h4.findings.monitoring.label",
    "lure": [
     "alerts"
    ],
    "overturn": "@h4.findings.monitoring.overturn"
   },
   {
    "id": "meridian",
    "truth": false,
    "ref": "@h4.findings.meridian.ref",
    "label": "@h4.findings.meridian.label",
    "lure": [
     "gpai"
    ],
    "overturn": "@h4.findings.meridian.overturn"
   }
  ],
  "measures": [
   {
    "id": "close",
    "level": 0,
    "label": "@h4.measures.close.label"
   },
   {
    "id": "fix",
    "level": 2,
    "label": "@h4.measures.fix.label"
   },
   {
    "id": "suspend",
    "level": 3,
    "label": "@h4.measures.suspend.label"
   },
   {
    "id": "withdraw",
    "level": 4,
    "label": "@h4.measures.withdraw.label"
   }
  ],
  "bands": {
   "0": [
    0
   ],
   "2": [
    2,
    3
   ]
  },
  "events": [
   {
    "id": "ceo",
    "week": 2,
    "title": "@h4.events.ceo.title",
    "from": "@h4.events.ceo.from",
    "text": "@h4.events.ceo.text",
    "choices": [
     {
      "label": "@h4.events.ceo.choices.0.label",
      "slot": true,
      "give": "ceo",
      "result": "@h4.events.ceo.choices.0.result"
     },
     {
      "label": "@h4.events.ceo.choices.1.label",
      "result": "@h4.events.ceo.choices.1.result"
     }
    ]
   },
   {
    "id": "peak",
    "week": 3,
    "title": "@h4.events.peak.title",
    "from": "@h4.events.peak.from",
    "text": "@h4.events.peak.text",
    "textInterim": "@h4.events.peak.textInterim"
   }
  ],
  "notify": [
   {
    "id": "supervisor",
    "correct": true,
    "label": "@h4.notify.supervisor.label",
    "why": "@h4.notify.supervisor.why"
   },
   {
    "id": "aioffice",
    "correct": false,
    "label": "@h4.notify.aioffice.label",
    "why": "@h4.notify.aioffice.why"
   }
  ],
  "debrief": {
   "law": [
    {
     "text": "@h4.debrief.law.0.text",
     "ref": "@h4.debrief.law.0.ref"
    },
    {
     "text": "@h4.debrief.law.1.text",
     "ref": "@h4.debrief.law.1.ref"
    },
    {
     "text": "@h4.debrief.law.2.text",
     "ref": "@h4.debrief.law.2.ref"
    },
    {
     "text": "@h4.debrief.law.3.text",
     "ref": "@h4.debrief.law.3.ref"
    },
    {
     "text": "@h4.debrief.law.4.text",
     "ref": "@h4.debrief.law.4.ref"
    }
   ],
   "ready": [
    "@h4.debrief.ready.0",
    "@h4.debrief.ready.1",
    "@h4.debrief.ready.2"
   ],
   "note": "@h4.debrief.note",
   "unlock": "@h4.debrief.unlock"
  }
 },
 {
  "id": "h5",
  "num": "05",
  "hard": true,
  "finale": true,
  "title": "@h5.title",
  "party": "@h5.party",
  "partyShort": "@h5.partyShort",
  "budget": {
   "requests": 5
  },
  "maxWeeks": 8,
  "capacity": 2,
  "clock": "@h5.clock",
  "harm": {
   "unit": "@h5.harm.unit",
   "perWeek": 70
  },
  "interim": {
   "label": "@h5.interim.label",
   "level": 3,
   "needs": [
    "autoSuspend"
   ],
   "text": "@h5.interim.text"
  },
  "tools": [
   "docs",
   "logs",
   "interview",
   "crossborder",
   "expert"
  ],
  "newTool": null,
  "intake": {
   "label": "@h5.intake.label",
   "quote": "@h5.intake.quote",
   "who": "@h5.intake.who",
   "parties": [
    {
     "k": "@h5.intake.parties.0.k",
     "v": "@h5.intake.parties.0.v"
    },
    {
     "k": "@h5.intake.parties.1.k",
     "v": "@h5.intake.parties.1.v"
    },
    {
     "k": "@h5.intake.parties.2.k",
     "v": "@h5.intake.parties.2.v"
    },
    {
     "k": "@h5.intake.parties.3.k",
     "v": "@h5.intake.parties.3.v"
    }
   ]
  },
  "claim": {
   "text": "@h5.claim.text",
   "truth": false,
   "clears": [
    [
     "feedOff"
    ]
   ],
   "why": "@h5.claim.why"
  },
  "initial": [
   "tip"
  ],
  "facts": {
   "benefits": {
    "label": "@h5.facts.benefits.label"
   },
   "autoSuspend": {
    "label": "@h5.facts.autoSuspend.label",
    "declared": "@h5.facts.autoSuspend.declared",
    "observed": "@h5.facts.autoSuspend.observed"
   },
   "testimony": {
    "label": "@h5.facts.testimony.label"
   },
   "agreement": {
    "label": "@h5.facts.agreement.label"
   },
   "feedOff": {
    "label": "@h5.facts.feedOff.label"
   },
   "notTold": {
    "label": "@h5.facts.notTold.label"
   },
   "notRegistered": {
    "label": "@h5.facts.notRegistered.label",
    "declared": "@h5.facts.notRegistered.declared",
    "observed": "@h5.facts.notRegistered.observed"
   },
   "friaDone": {
    "label": "@h5.facts.friaDone.label"
   },
   "suspensions": {
    "label": "@h5.facts.suspensions.label"
   },
   "flagOnly": {
    "label": "@h5.facts.flagOnly.label"
   }
  },
  "exhibits": {
   "tip": {
    "kind": "email",
    "title": "@h5.exhibits.tip.title",
    "meta": "@h5.exhibits.tip.meta",
    "lines": [
     {
      "t": "@h5.exhibits.tip.lines.0.t"
     },
     {
      "t": "@h5.exhibits.tip.lines.1.t"
     },
     {
      "t": "@h5.exhibits.tip.lines.2.t"
     },
     {
      "t": "@h5.exhibits.tip.lines.3.t"
     }
    ]
   },
   "process": {
    "kind": "doc",
    "title": "@h5.exhibits.process.title",
    "meta": "@h5.exhibits.process.meta",
    "lines": [
     {
      "t": "@h5.exhibits.process.lines.0.t",
      "fact": "benefits"
     },
     {
      "t": "@h5.exhibits.process.lines.1.t",
      "fact": "autoSuspend"
     },
     {
      "t": "@h5.exhibits.process.lines.2.t"
     },
     {
      "t": "@h5.exhibits.process.lines.3.t",
      "fact": "autoSuspend"
     },
     {
      "t": "@h5.exhibits.process.lines.4.t"
     },
     {
      "t": "@h5.exhibits.process.lines.5.t",
      "fact": "notRegistered"
     },
     {
      "t": "@h5.exhibits.process.lines.6.t"
     }
    ]
   },
   "stats": {
    "kind": "table",
    "title": "@h5.exhibits.stats.title",
    "meta": "@h5.exhibits.stats.meta",
    "lines": [
     {
      "row": "@h5.exhibits.stats.lines.0.row",
      "head": true
     },
     {
      "row": "@h5.exhibits.stats.lines.1.row"
     },
     {
      "row": "@h5.exhibits.stats.lines.2.row"
     },
     {
      "t": "@h5.exhibits.stats.lines.3.t",
      "fact": "suspensions"
     },
     {
      "t": "@h5.exhibits.stats.lines.4.t"
     }
    ]
   },
   "letter": {
    "kind": "doc",
    "title": "@h5.exhibits.letter.title",
    "meta": "@h5.exhibits.letter.meta",
    "lines": [
     {
      "t": "@h5.exhibits.letter.lines.0.t"
     },
     {
      "t": "@h5.exhibits.letter.lines.1.t",
      "fact": "notTold"
     },
     {
      "t": "@h5.exhibits.letter.lines.2.t"
     },
     {
      "t": "@h5.exhibits.letter.lines.3.t"
     }
    ]
   },
   "whistle": {
    "kind": "interview",
    "title": "@h5.exhibits.whistle.title",
    "meta": "@h5.exhibits.whistle.meta",
    "lines": [
     {
      "q": "@h5.exhibits.whistle.lines.0.q"
     },
     {
      "a": "@h5.exhibits.whistle.lines.1.a",
      "fact": "testimony"
     },
     {
      "q": "@h5.exhibits.whistle.lines.2.q"
     },
     {
      "a": "@h5.exhibits.whistle.lines.3.a"
     },
     {
      "q": "@h5.exhibits.whistle.lines.4.q"
     },
     {
      "a": "@h5.exhibits.whistle.lines.5.a",
      "fact": "autoSuspend"
     }
    ]
   },
   "sharing": {
    "kind": "doc",
    "title": "@h5.exhibits.sharing.title",
    "meta": "@h5.exhibits.sharing.meta",
    "lines": [
     {
      "t": "@h5.exhibits.sharing.lines.0.t"
     },
     {
      "t": "@h5.exhibits.sharing.lines.1.t",
      "fact": "agreement"
     },
     {
      "t": "@h5.exhibits.sharing.lines.2.t"
     },
     {
      "t": "@h5.exhibits.sharing.lines.3.t"
     },
     {
      "t": "@h5.exhibits.sharing.lines.4.t"
     }
    ]
   },
   "techdoc": {
    "kind": "doc",
    "title": "@h5.exhibits.techdoc.title",
    "meta": "@h5.exhibits.techdoc.meta",
    "lines": [
     {
      "t": "@h5.exhibits.techdoc.lines.0.t",
      "fact": "flagOnly"
     },
     {
      "t": "@h5.exhibits.techdoc.lines.1.t"
     },
     {
      "t": "@h5.exhibits.techdoc.lines.2.t",
      "fact": "feedOff"
     },
     {
      "t": "@h5.exhibits.techdoc.lines.3.t",
      "fact": "autoSuspend"
     }
    ]
   },
   "intake": {
    "kind": "table",
    "title": "@h5.exhibits.intake.title",
    "meta": "@h5.exhibits.intake.meta",
    "lines": [
     {
      "row": "@h5.exhibits.intake.lines.0.row",
      "head": true
     },
     {
      "row": "@h5.exhibits.intake.lines.1.row"
     },
     {
      "row": "@h5.exhibits.intake.lines.2.row"
     },
     {
      "row": "@h5.exhibits.intake.lines.3.row"
     },
     {
      "row": "@h5.exhibits.intake.lines.4.row",
      "fact": "feedOff"
     },
     {
      "t": "@h5.exhibits.intake.lines.5.t",
      "fact": "feedOff"
     }
    ]
   },
   "fria": {
    "kind": "doc",
    "title": "@h5.exhibits.fria.title",
    "meta": "@h5.exhibits.fria.meta",
    "lines": [
     {
      "t": "@h5.exhibits.fria.lines.0.t",
      "fact": "friaDone"
     },
     {
      "t": "@h5.exhibits.fria.lines.1.t"
     },
     {
      "t": "@h5.exhibits.fria.lines.2.t"
     },
     {
      "t": "@h5.exhibits.fria.lines.3.t"
     },
     {
      "t": "@h5.exhibits.fria.lines.4.t"
     }
    ]
   },
   "lead": {
    "kind": "interview",
    "title": "@h5.exhibits.lead.title",
    "meta": "@h5.exhibits.lead.meta",
    "lines": [
     {
      "q": "@h5.exhibits.lead.lines.0.q"
     },
     {
      "a": "@h5.exhibits.lead.lines.1.a"
     },
     {
      "q": "@h5.exhibits.lead.lines.2.q"
     },
     {
      "a": "@h5.exhibits.lead.lines.3.a",
      "fact": "autoSuspend"
     },
     {
      "q": "@h5.exhibits.lead.lines.4.q"
     },
     {
      "a": "@h5.exhibits.lead.lines.5.a"
     },
     {
      "q": "@h5.exhibits.lead.lines.6.q"
     },
     {
      "a": "@h5.exhibits.lead.lines.7.a"
     }
    ]
   },
   "expert": {
    "kind": "doc",
    "title": "@h5.exhibits.expert.title",
    "meta": "@h5.exhibits.expert.meta",
    "lines": [
     {
      "t": "@h5.exhibits.expert.lines.0.t"
     },
     {
      "t": "@h5.exhibits.expert.lines.1.t",
      "fact": "feedOff"
     },
     {
      "t": "@h5.exhibits.expert.lines.2.t",
      "fact": "flagOnly"
     },
     {
      "t": "@h5.exhibits.expert.lines.3.t",
      "fact": "suspensions"
     }
    ]
   },
   "press": {
    "kind": "doc",
    "title": "@h5.exhibits.press.title",
    "meta": "@h5.exhibits.press.meta",
    "lines": [
     {
      "h": "@h5.exhibits.press.lines.0.h"
     },
     {
      "t": "@h5.exhibits.press.lines.1.t"
     },
     {
      "t": "@h5.exhibits.press.lines.2.t"
     },
     {
      "t": "@h5.exhibits.press.lines.3.t"
     }
    ]
   }
  },
  "requests": [
   {
    "id": "process",
    "label": "@h5.requests.process.label",
    "from": "@h5.requests.process.from",
    "weeks": 1,
    "tool": "docs",
    "gives": "process"
   },
   {
    "id": "stats",
    "label": "@h5.requests.stats.label",
    "from": "@h5.requests.stats.from",
    "weeks": 1,
    "tool": "logs",
    "gives": "stats"
   },
   {
    "id": "letter",
    "label": "@h5.requests.letter.label",
    "from": "@h5.requests.letter.from",
    "weeks": 1,
    "tool": "docs",
    "gives": "letter"
   },
   {
    "id": "whistle",
    "label": "@h5.requests.whistle.label",
    "from": "@h5.requests.whistle.from",
    "weeks": 1,
    "tool": "interview",
    "gives": "whistle"
   },
   {
    "id": "sharing",
    "label": "@h5.requests.sharing.label",
    "from": "@h5.requests.sharing.from",
    "weeks": 2,
    "tool": "docs",
    "gives": "sharing"
   },
   {
    "id": "techdoc",
    "label": "@h5.requests.techdoc.label",
    "from": "@h5.requests.techdoc.from",
    "weeks": 3,
    "tool": "crossborder",
    "gives": "techdoc"
   },
   {
    "id": "intake",
    "label": "@h5.requests.intake.label",
    "from": "@h5.requests.intake.from",
    "weeks": 1,
    "tool": "logs",
    "gives": "intake"
   },
   {
    "id": "fria",
    "label": "@h5.requests.fria.label",
    "from": "@h5.requests.fria.from",
    "weeks": 1,
    "tool": "docs",
    "gives": "fria"
   },
   {
    "id": "lead",
    "label": "@h5.requests.lead.label",
    "from": "@h5.requests.lead.from",
    "weeks": 1,
    "tool": "interview",
    "gives": "lead"
   },
   {
    "id": "expert",
    "label": "@h5.requests.expert.label",
    "from": "@h5.requests.expert.from",
    "weeks": 2,
    "tool": "expert",
    "gives": "expert"
   }
  ],
  "findings": [
   {
    "id": "oversight",
    "truth": true,
    "weight": 2,
    "ref": "@h5.findings.oversight.ref",
    "label": "@h5.findings.oversight.label",
    "support": [
     [
      "benefits"
     ],
     [
      "autoSuspend"
     ],
     [
      "flagOnly"
     ]
    ],
    "missing": [
     "@h5.findings.oversight.missing.0",
     "@h5.findings.oversight.missing.1",
     "@h5.findings.oversight.missing.2"
    ],
    "upheld": "@h5.findings.oversight.upheld"
   },
   {
    "id": "inform",
    "truth": true,
    "weight": 2,
    "ref": "@h5.findings.inform.ref",
    "label": "@h5.findings.inform.label",
    "support": [
     [
      "benefits"
     ],
     [
      "notTold"
     ]
    ],
    "missing": [
     "@h5.findings.inform.missing.0",
     "@h5.findings.inform.missing.1"
    ],
    "upheld": "@h5.findings.inform.upheld"
   },
   {
    "id": "register",
    "truth": true,
    "weight": 1,
    "ref": "@h5.findings.register.ref",
    "label": "@h5.findings.register.label",
    "support": [
     [
      "benefits"
     ],
     [
      "notRegistered"
     ]
    ],
    "missing": [
     "@h5.findings.register.missing.0",
     "@h5.findings.register.missing.1"
    ],
    "upheld": "@h5.findings.register.upheld"
   },
   {
    "id": "scoring",
    "truth": false,
    "ref": "@h5.findings.scoring.ref",
    "label": "@h5.findings.scoring.label",
    "lure": [
     "testimony",
     "agreement"
    ],
    "overturn": "@h5.findings.scoring.overturn"
   },
   {
    "id": "fria",
    "truth": false,
    "ref": "@h5.findings.fria.ref",
    "label": "@h5.findings.fria.label",
    "lure": [],
    "overturn": "@h5.findings.fria.overturn"
   }
  ],
  "measures": [
   {
    "id": "close",
    "level": 0,
    "label": "@h5.measures.close.label"
   },
   {
    "id": "fix",
    "level": 2,
    "label": "@h5.measures.fix.label"
   },
   {
    "id": "suspend",
    "level": 3,
    "label": "@h5.measures.suspend.label"
   },
   {
    "id": "stop",
    "level": 4,
    "label": "@h5.measures.stop.label"
   },
   {
    "id": "stopfine",
    "level": 5,
    "label": "@h5.measures.stopfine.label"
   }
  ],
  "bands": {
   "0": [
    0
   ],
   "1": [
    2
   ],
   "2": [
    2,
    3
   ]
  },
  "overreach": {
   "4": "@h5.overreach.4",
   "5": "@h5.overreach.5"
  },
  "events": [
   {
    "id": "minister",
    "week": 2,
    "title": "@h5.events.minister.title",
    "from": "@h5.events.minister.from",
    "text": "@h5.events.minister.text",
    "choices": [
     {
      "label": "@h5.events.minister.choices.0.label",
      "result": "@h5.events.minister.choices.0.result"
     },
     {
      "label": "@h5.events.minister.choices.1.label",
      "freeze": 2,
      "flag": "delayed",
      "result": "@h5.events.minister.choices.1.result"
     }
    ]
   },
   {
    "id": "press",
    "week": 4,
    "title": "@h5.events.press.title",
    "from": "@h5.events.press.from",
    "text": "@h5.events.press.text",
    "choices": [
     {
      "label": "@h5.events.press.choices.0.label",
      "give": "press",
      "result": "@h5.events.press.choices.0.result"
     },
     {
      "label": "@h5.events.press.choices.1.label",
      "give": "press",
      "flag": "commented",
      "result": "@h5.events.press.choices.1.result"
     }
    ]
   }
  ],
  "notify": [
   {
    "id": "dpa",
    "correct": true,
    "label": "@h5.notify.dpa.label",
    "why": "@h5.notify.dpa.why"
   },
   {
    "id": "orvia",
    "correct": true,
    "label": "@h5.notify.orvia.label",
    "why": "@h5.notify.orvia.why"
   }
  ],
  "debrief": {
   "law": [
    {
     "text": "@h5.debrief.law.0.text",
     "ref": "@h5.debrief.law.0.ref"
    },
    {
     "text": "@h5.debrief.law.1.text",
     "ref": "@h5.debrief.law.1.ref"
    },
    {
     "text": "@h5.debrief.law.2.text",
     "ref": "@h5.debrief.law.2.ref"
    },
    {
     "text": "@h5.debrief.law.3.text",
     "ref": "@h5.debrief.law.3.ref"
    },
    {
     "text": "@h5.debrief.law.4.text",
     "ref": "@h5.debrief.law.4.ref"
    }
   ],
   "ready": [
    "@h5.debrief.ready.0",
    "@h5.debrief.ready.1",
    "@h5.debrief.ready.2"
   ],
   "note": "@h5.debrief.note",
   "unlock": ""
  }
 }
];
