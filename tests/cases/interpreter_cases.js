// makeInterpreterCases - the one source of truth for the interpreter suites
// (nirodha / cessation). Consumed both by the browser harness
// (nagarjuna/tests/interpreter.test.html) and by a Node runner.
// Since the suites' build/check functions need dependencies (makeInterp, approx,
// SUNYA), this file is a factory rather than a bare constant: the caller passes
// env = { makeInterp, approx, SUNYA }, and the suite definitions themselves
// remain verbatim unchanged.
//
// Each suite: { name, desc, build() -> interpreter, check(I) -> boolean, skipState? }
function makeInterpreterCases(env) {
    const makeInterp = env.makeInterp;
    const approx = env.approx;
    const SUNYA = env.SUNYA;

    const cessation = `flux cessation {
    root breath given_from world;
    root ground given_from world;
    calm arises_from { breath, ground } via mirror;
    focus arises_from { calm } via identity;
}`;
    const network = `flux flower {
    root sunlight given_from world;
    root water given_from world;
    petals arises_from { sunlight, water } via mirror;
}`;

    const suites = [
        {
            name: "Valid evaluation: mirror & identity",
            desc: "setRoot breath=0.6, ground=0.4 => calm=0.24 (mirror/Produkt), focus=0.24 (identity).",
            build: () => { const I = makeInterp(cessation); I.setRoot('breath',0.6); I.setRoot('ground',0.4); return I; },
            check: (I) => approx(I.get('calm'),0.24) && approx(I.get('focus'),0.24) && !I.isSunya('calm') && !I.isSunya('focus')
        },
        {
            name: "Withdraw is transitive (absorbing)",
            desc: "withdraw('breath') => breath, calm, focus śūnya; ground bleibt lebendig.",
            build: () => { const I = makeInterp(cessation); I.setRoot('breath',0.6); I.setRoot('ground',0.4); I.withdraw('breath'); return I; },
            check: (I) => I.isSunya('breath') && I.isSunya('calm') && I.isSunya('focus') && !I.isSunya('ground') && approx(I.get('ground'),0.4)
        },
        {
            name: "Partial source => dependent is śūnya",
            desc: "only breath set (ground unset => śūnya) => calm śūnya, focus śūnya.",
            build: () => { const I = makeInterp(cessation); I.setRoot('breath',0.6); return I; },
            check: (I) => I.isSunya('ground') && I.isSunya('calm') && I.isSunya('focus')
        },
        {
            name: "Revive: re-setting brings dependents back",
            desc: "nach withdraw('breath') erneut setRoot('breath') => calm & focus wieder lebendig.",
            build: () => { const I = makeInterp(cessation); I.setRoot('breath',0.6); I.setRoot('ground',0.4); I.withdraw('breath'); I.setRoot('breath',0.6); return I; },
            check: (I) => !I.isSunya('calm') && !I.isSunya('focus') && approx(I.get('focus'),0.24)
        },
        {
            name: "Network: mirror + withdraw of one source",
            desc: "sunlight=0.8, water=0.6 => petals=0.48; withdraw('water') => petals śūnya.",
            build: () => { const I = makeInterp(network); I.setRoot('sunlight',0.8); I.setRoot('water',0.6); I.withdraw('water'); return I; },
            check: (I) => I.isSunya('petals')
        },
        {
            name: "SUNYA sentinel: frozen & identity-stable",
            desc: "Object.isFrozen(SUNYA), and SUNYA is neither null nor undefined.",
            build: () => makeInterp(cessation),
            check: (I) => Object.isFrozen(SUNYA) && SUNYA !== null && SUNYA !== undefined,
            skipState: true
        },
        {
            name: "Withdraw on roots only (Decision F)",
            desc: "withdraw('calm') throws: a dependent phenomenon ends through its conditions, not directly.",
            build: () => { const I = makeInterp(cessation); I.setRoot('breath',0.6); I.setRoot('ground',0.4); return I; },
            check: (I) => {
                let threw = false;
                try { I.withdraw('calm'); } catch (e) { threw = true; }
                // throws AND the state is untouched (calm still alive)
                return threw && !I.isSunya('calm') && approx(I.get('calm'),0.24);
            }
        }
    ];

    return suites;
}

// Export for the browser (global function declaration) and Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { makeInterpreterCases: makeInterpreterCases };
}
