// makeInterpreterCases - eine Quelle der Wahrheit für die Interpreter-Suiten
// (Nirodha / Cessation). Wird sowohl vom Browser-Harness
// (nagarjuna/tests/interpreter.test.html) als auch von einem Node-Runner konsumiert.
// Da die build/check-Funktionen der Suiten Abhängigkeiten brauchen (makeInterp, approx,
// SUNYA), ist diese Datei eine Factory statt einer nackten Konstante: der Aufrufer
// übergibt env = { makeInterp, approx, SUNYA }, und die Suiten-Definitionen selbst
// bleiben wörtlich unverändert.
//
// Jede Suite: { name, desc, build() -> Interpreter, check(I) -> boolean, skipState? }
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
            name: "Gültige Auswertung: mirror & identity",
            desc: "setRoot breath=0.6, ground=0.4 => calm=0.24 (mirror/Produkt), focus=0.24 (identity).",
            build: () => { const I = makeInterp(cessation); I.setRoot('breath',0.6); I.setRoot('ground',0.4); return I; },
            check: (I) => approx(I.get('calm'),0.24) && approx(I.get('focus'),0.24) && !I.isSunya('calm') && !I.isSunya('focus')
        },
        {
            name: "Withdraw ist transitiv (absorbierend)",
            desc: "withdraw('breath') => breath, calm, focus śūnya; ground bleibt lebendig.",
            build: () => { const I = makeInterp(cessation); I.setRoot('breath',0.6); I.setRoot('ground',0.4); I.withdraw('breath'); return I; },
            check: (I) => I.isSunya('breath') && I.isSunya('calm') && I.isSunya('focus') && !I.isSunya('ground') && approx(I.get('ground'),0.4)
        },
        {
            name: "Partielle Quelle => abhängig śūnya",
            desc: "nur breath gesetzt (ground unset => śūnya) => calm śūnya, focus śūnya.",
            build: () => { const I = makeInterp(cessation); I.setRoot('breath',0.6); return I; },
            check: (I) => I.isSunya('ground') && I.isSunya('calm') && I.isSunya('focus')
        },
        {
            name: "Revive: Re-Set bringt Abhängige zurück",
            desc: "nach withdraw('breath') erneut setRoot('breath') => calm & focus wieder lebendig.",
            build: () => { const I = makeInterp(cessation); I.setRoot('breath',0.6); I.setRoot('ground',0.4); I.withdraw('breath'); I.setRoot('breath',0.6); return I; },
            check: (I) => !I.isSunya('calm') && !I.isSunya('focus') && approx(I.get('focus'),0.24)
        },
        {
            name: "Netzwerk: mirror + withdraw einer Quelle",
            desc: "sunlight=0.8, water=0.6 => petals=0.48; withdraw('water') => petals śūnya.",
            build: () => { const I = makeInterp(network); I.setRoot('sunlight',0.8); I.setRoot('water',0.6); I.withdraw('water'); return I; },
            check: (I) => I.isSunya('petals')
        },
        {
            name: "SUNYA-Sentinel: eingefroren & identitätsstabil",
            desc: "Object.isFrozen(SUNYA) und SUNYA ist weder null noch undefined.",
            build: () => makeInterp(cessation),
            check: (I) => Object.isFrozen(SUNYA) && SUNYA !== null && SUNYA !== undefined,
            skipState: true
        },
        {
            name: "Withdraw nur auf Roots (Decision F)",
            desc: "withdraw('calm') wirft: ein abhängiges Phänomen endet über seine Bedingungen, nicht direkt.",
            build: () => { const I = makeInterp(cessation); I.setRoot('breath',0.6); I.setRoot('ground',0.4); return I; },
            check: (I) => {
                let threw = false;
                try { I.withdraw('calm'); } catch (e) { threw = true; }
                // wirft UND der Zustand bleibt unangetastet (calm weiterhin lebendig)
                return threw && !I.isSunya('calm') && approx(I.get('calm'),0.24);
            }
        }
    ];

    return suites;
}

// Export für Browser (globale Funktionsdeklaration, automatisch verfügbar) und Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { makeInterpreterCases: makeInterpreterCases };
}
