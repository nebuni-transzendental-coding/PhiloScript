// DICHOTOMY_CASES - eine Quelle der Wahrheit für den Dichotomy-Checker-Beweis.
// Wird sowohl vom Browser-Harness (nietzsche/tests/dichotomy.test.html) als auch
// von einem Node-Runner konsumiert (<script>-Global im Browser, module.exports in Node).
// Diese Fälle SIND der Level-3-Beweis der transform-Sub-Sprache (MUST-REJECT-Suite):
// jeder Versuch, binäres Entscheiden (die Dichotomie) in transform zu formulieren, muss
// mit dem exakten Code abgelehnt werden; gültige Drei-Wege-Programme müssen angenommen werden.
//
// expectOk:true   => gültig; Checker muss { ok: true } liefern.
// expectedCode    => Verletzung; Checker muss { ok:false, code } mit GENAU diesem Code liefern.
const DICHOTOMY_CASES = [
    {
        name: "Gültig: Drei-Wege-Entscheidung mit affirmiertem transcend",
        expectOk: true,
        source: `transform courage {
    facing fear against comfort {
        overcome: push_through();
        remain: sit_with_it();
        transcend: create_new_relation() affirm_eternal;
    }
}`,
        description: "Zwei Pole (overcome/remain) plus der dritte, wertsetzende Weg (transcend), als ewig wiederholbar markiert. => ok."
    },
    {
        name: "Gültig: mehrere Entscheidungen in einem Block",
        expectOk: true,
        source: `transform day {
    facing fear against comfort {
        overcome: act();
        remain: pause();
        transcend: reframe() affirm_eternal;
    }
    facing doubt against certainty {
        overcome: test_it();
        remain: hold();
        transcend: revalue() affirm_eternal;
    }
}`,
        description: "Zwei verschieden benannte Entscheidungen, je drei Wege. => ok."
    },
    {
        name: "Verletzung: binäre Entscheidung (nur zwei Zweige)",
        expectedCode: "BINARY_BRANCH",
        source: `transform stuck {
    facing pressure against ease {
        overcome: force_it();
        remain: give_up();
    }
}`,
        description: "Die klassische Dichotomie (overcome/remain) hat keine Produktion. Der dritte Weg fehlt."
    },
    {
        name: "Verletzung: dogmatische Entscheidung (nur ein Zweig)",
        expectedCode: "DOGMATIC_BRANCH",
        source: `transform dogma {
    facing doubt against certainty {
        overcome: obey();
    }
}`,
        description: "Eine Entscheidung ohne Alternative wäre Dogma / Alternativlosigkeit."
    },
    {
        name: "Verletzung: leere Entscheidung (kein Zweig)",
        expectedCode: "EMPTY_DECISION",
        source: `transform empty {
    facing x against y {
    }
}`,
        description: "Eine Entscheidung, die nichts entscheidet, ist keine."
    },
    {
        name: "Verletzung: transcend ohne affirm_eternal",
        expectedCode: "UNAFFIRMED_TRANSCEND",
        source: `transform hollow {
    facing loss against gain {
        overcome: replace_it();
        remain: mourn();
        transcend: pretend_growth();
    }
}`,
        description: "Der dritte Weg ohne die Bedingung, ihn ewig wiederholen zu wollen - ein bloß behaupteter Ausweg."
    },
    {
        name: "Verletzung: getarnte Dichotomie (remain doppelt, transcend fehlt)",
        expectedCode: "WRONG_BRANCHES",
        source: `transform disguised {
    facing anger against calm {
        overcome: lash_out();
        remain: suppress();
        remain: suppress_again();
    }
}`,
        description: "Drei Zweige, aber nicht {overcome, remain, transcend} je einmal. Eine Dichotomie in Verkleidung."
    },
    {
        name: "Verletzung: vertauschte Zweig-Reihenfolge",
        expectedCode: "WRONG_BRANCHES",
        source: `transform reordered {
    facing x against y {
        remain: b();
        overcome: a();
        transcend: c() affirm_eternal;
    }
}`,
        description: "Feste Rollen-Reihenfolge overcome -> remain -> transcend (Decision F). Vertauschung ist keine gültige Drei-Wege-Entscheidung."
    },
    {
        name: "Verletzung: doppelte Entscheidung (gleicher Name)",
        expectedCode: "DUPLICATE_DECISION",
        source: `transform muddled {
    facing crossroads against drift {
        overcome: choose_path();
        remain: wait();
        transcend: make_new_path() affirm_eternal;
    }
    facing crossroads against drift {
        overcome: choose_again();
        remain: wait_again();
        transcend: another_path() affirm_eternal;
    }
}`,
        description: "Jede benannte Entscheidung muss eindeutig sein."
    },
    {
        name: "Verletzung: if/else ist nicht formulierbar",
        expectedCode: "SYNTAX",
        source: `transform binary_logic {
    facing x against y {
        if: a();
    }
}`,
        description: "Es gibt keine Produktion für if/else/when. Binäre Kontrolllogik ist in transform strukturell unausdrückbar."
    },
    {
        name: "Verletzung: mehr als drei Zweige",
        expectedCode: "SYNTAX",
        source: `transform four {
    facing x against y {
        overcome: a();
        remain: b();
        transcend: c() affirm_eternal;
        overcome: d();
    }
}`,
        description: "Eine transform-Entscheidung hat genau die drei Rollen overcome/remain/transcend."
    },
    {
        name: "Verletzung: fehlendes 'against' (keine benannte Spannung)",
        expectedCode: "SYNTAX",
        source: `transform noagainst {
    facing x {
        overcome: a();
        remain: b();
        transcend: c() affirm_eternal;
    }
}`,
        description: "Eine Entscheidung begegnet immer einer benannten Spannung ('facing x against y')."
    }
];

// Export für Browser (globale Konstante) und Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { DICHOTOMY_CASES: DICHOTOMY_CASES };
}
