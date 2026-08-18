// SVABHAVA_CASES - the one source of truth for the svabhava checker proof.
// Consumed both by the browser harness (nagarjuna/tests/svabhava.test.html) and
// by a Node runner (<script> global in the browser, module.exports in Node).
// These 15 cases ARE the Level 3 proof (must-reject suite): every attempt to express
// svabhāva (inherent existence) in flux must be rejected with the exact code;
// valid programs must be accepted.
//
// expectOk:true   => valid; the checker must return { ok: true }.
// expectedCode    => violation; the checker must return { ok:false, code } with EXACTLY this code.
const SVABHAVA_CASES = [
    {
        name: "Valid: complete network",
        expectOk: true,
        source: `flux flower {
    root sunlight given_from world;
    root water given_from world;
    petals arises_from { sunlight, water } via mirror;
}`,
        description: "Roots receive values at runtime; the petals arise from both. => ok."
    },
    {
        name: "Valid: cessation network (for Phase 2)",
        expectOk: true,
        source: `flux cessation {
    root breath given_from world;
    root ground given_from world;
    calm arises_from { breath, ground } via mirror;
    focus arises_from { calm } via identity;
}`,
        description: "Nested dependency with different combiners. => ok."
    },
    {
        name: "Violation: inherent value (x: 42)",
        expectedCode: "SVABHAVA_INHERENT",
        source: `flux bad {
    x: 42;
}`,
        description: "The grammar has no production for 'id : literal'. Inherent existence is inexpressible."
    },
    {
        name: "Violation: inherent value (x = 42)",
        expectedCode: "SVABHAVA_INHERENT",
        source: `flux bad {
    x = 42;
}`,
        description: "The assignment form '=' is grammatically excluded as well."
    },
    {
        name: "Violation: self-caused root (root x;)",
        expectedCode: "SVABHAVA_SELF_CAUSED",
        source: `flux bad {
    root x;
}`,
        description: "A root without 'given_from world' would be self-caused."
    },
    {
        name: "Violation: root given_from <not world>",
        expectedCode: "SVABHAVA_SELF_CAUSED",
        source: `flux bad {
    root x given_from self;
}`,
        description: "Only 'given_from world' (runtime injection) grounds a root without svabhāva."
    },
    {
        name: "Violation: cycle (a <-> b)",
        expectedCode: "SVABHAVA_CYCLIC",
        source: `flux bad {
    a arises_from { b };
    b arises_from { a };
}`,
        description: "A node that transitively arises from itself would be self-caused."
    },
    {
        name: "Violation: self-loop (a <- a)",
        expectedCode: "SVABHAVA_CYCLIC",
        source: `flux bad {
    a arises_from { a };
}`,
        description: "Direct self-dependence is a cycle of length 1."
    },
    {
        name: "Violation: empty source",
        expectedCode: "EMPTY_SOURCE",
        source: `flux bad {
    x arises_from {};
}`,
        description: "Nothing arises from nothing; at least one source is required."
    },
    {
        name: "Violation: duplicate root",
        expectedCode: "DUPLICATE_ROOT",
        source: `flux bad {
    root x given_from world;
    root x given_from world;
}`,
        description: "Every root must be unique."
    },
    {
        name: "Violation: undefined source",
        expectedCode: "UNDEFINED_SOURCE",
        source: `flux bad {
    x arises_from { y };
}`,
        description: "'y' is neither a root nor a dependent node. Every source must be grounded."
    },
    {
        name: "Violation: unknown combiner",
        expectedCode: "SYNTAX",
        source: `flux bad {
    root r given_from world;
    x arises_from { r } via average;
}`,
        description: "combiner is limited to identity, sum or mirror. 'via average' is not a valid production."
    },
    {
        name: "Violation: identity with several sources",
        expectedCode: "SYNTAX",
        source: `flux bad {
    root a given_from world;
    root b given_from world;
    x arises_from { a, b } via identity;
}`,
        description: "'via identity' requires exactly one source - several would be silently dropped. For several sources: sum or mirror."
    },
    {
        name: "Violation: redeclaration hides a written cycle",
        expectedCode: "DUPLICATE_NODE",
        source: `flux bad {
    root r given_from world;
    a arises_from { b };
    b arises_from { a };
    a arises_from { r };
}`,
        description: "The mutual self-causation a<-b<-a is written out in full. Before DUPLICATE_NODE the third declaration silently replaced the first, the cycle check never saw the edge a<-b, and the program was accepted - while the same four lines in a different order were rejected as SVABHAVA_CYCLIC."
    },
    {
        name: "Violation: same name as root and as dependent node",
        expectedCode: "DUPLICATE_NODE",
        source: `flux bad {
    root r given_from world;
    a arises_from { r };
    root a given_from world;
}`,
        description: "'a' is written as arising from r and then as an ungrounded root. The interpreter kept the last declaration, so a took an injected value and its declared condition was dropped - svabhava through shadowing."
    }
];

// Export for the browser (global constant) and Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SVABHAVA_CASES: SVABHAVA_CASES };
}
