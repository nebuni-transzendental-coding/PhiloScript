// DICHOTOMY_CASES - the one source of truth for the dichotomy checker proof.
// Consumed both by the browser harness (nietzsche/tests/dichotomy.test.html) and
// by a Node runner (<script> global in the browser, module.exports in Node).
// These cases ARE the Level 3 proof of the transform sub-language (must-reject suite):
// every attempt to write a two-armed (or one-armed, or role-duplicating) decision in
// transform must be rejected with the exact code; valid three-way programs must be accepted.
// Since 2026-11-05 one "Boundary" case is also accepted on purpose: a yes/no decision in
// three arms. The grammar enforces the form of a decision, not that it has three outcomes.
//
// expectOk:true   => valid; the checker must return { ok: true }.
// expectedCode    => violation; the checker must return { ok:false, code } with EXACTLY this code.
const DICHOTOMY_CASES = [
    {
        name: "Valid: three-way decision with affirmed transcend",
        expectOk: true,
        source: `transform courage {
    facing fear against comfort {
        overcome: push_through();
        remain: sit_with_it();
        transcend: create_new_relation() affirm_eternal;
    }
}`,
        description: "Two poles (overcome/remain) plus the third, value-creating way (transcend), marked as eternally repeatable. => ok."
    },
    {
        name: "Valid: several decisions in one block",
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
        description: "Two differently named decisions, three ways each. => ok."
    },
    {
        name: "Boundary: a yes/no decision written in three arms is accepted (form, not content)",
        expectOk: true,
        source: `transform either_or {
    facing x against y {
        overcome: yes();
        remain: no();
        transcend: no() affirm_eternal;
    }
}`,
        description: "Added 2026-11-05. The third arm repeats the second, so the decision has two outcomes. " +
            "It is accepted, because the checker enforces the three-armed FORM and the presence of " +
            "'affirm_eternal', not three different outcomes. This case marks where the claim stops: " +
            "the two-armed branch is unwritable, the dichotomy is not. => ok, by design."
    },
    {
        name: "Violation: binary decision (only two branches)",
        expectedCode: "BINARY_BRANCH",
        source: `transform stuck {
    facing pressure against ease {
        overcome: force_it();
        remain: give_up();
    }
}`,
        description: "The classical dichotomy (overcome/remain) has no production. The third way is missing."
    },
    {
        name: "Violation: dogmatic decision (only one branch)",
        expectedCode: "DOGMATIC_BRANCH",
        source: `transform dogma {
    facing doubt against certainty {
        overcome: obey();
    }
}`,
        description: "A decision without an alternative would be dogma / the absence of alternatives."
    },
    {
        name: "Violation: empty decision (no branch)",
        expectedCode: "EMPTY_DECISION",
        source: `transform empty {
    facing x against y {
    }
}`,
        description: "A decision that decides nothing is not one."
    },
    {
        name: "Violation: transcend without affirm_eternal",
        expectedCode: "UNAFFIRMED_TRANSCEND",
        source: `transform hollow {
    facing loss against gain {
        overcome: replace_it();
        remain: mourn();
        transcend: pretend_growth();
    }
}`,
        description: "The third way without the condition of wanting to repeat it eternally - a merely asserted way out."
    },
    {
        name: "Violation: disguised dichotomy (remain twice, transcend missing)",
        expectedCode: "WRONG_BRANCHES",
        source: `transform disguised {
    facing anger against calm {
        overcome: lash_out();
        remain: suppress();
        remain: suppress_again();
    }
}`,
        description: "Three branches, but not {overcome, remain, transcend} once each. A dichotomy in disguise."
    },
    {
        name: "Violation: swapped branch order",
        expectedCode: "WRONG_BRANCHES",
        source: `transform reordered {
    facing x against y {
        remain: b();
        overcome: a();
        transcend: c() affirm_eternal;
    }
}`,
        description: "Fixed role order overcome -> remain -> transcend (Decision F). Swapping is not a valid three-way decision."
    },
    {
        name: "Violation: duplicate decision (same name)",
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
        description: "Every named decision must be unique."
    },
    {
        name: "Violation: if/else cannot be formulated",
        expectedCode: "SYNTAX",
        source: `transform binary_logic {
    facing x against y {
        if: a();
    }
}`,
        description: "There is no production for if/else/when. Binary control logic is structurally inexpressible in transform."
    },
    {
        name: "Violation: more than three branches",
        expectedCode: "SYNTAX",
        source: `transform four {
    facing x against y {
        overcome: a();
        remain: b();
        transcend: c() affirm_eternal;
        overcome: d();
    }
}`,
        description: "A transform decision has exactly the three roles overcome/remain/transcend."
    },
    {
        name: "Violation: missing 'against' (no named tension)",
        expectedCode: "SYNTAX",
        source: `transform noagainst {
    facing x {
        overcome: a();
        remain: b();
        transcend: c() affirm_eternal;
    }
}`,
        description: "A decision always faces a named tension ('facing x against y')."
    }
];

// Export for the browser (global constant) and Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { DICHOTOMY_CASES: DICHOTOMY_CASES };
}
