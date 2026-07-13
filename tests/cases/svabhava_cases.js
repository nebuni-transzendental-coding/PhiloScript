// SVABHAVA_CASES - eine Quelle der Wahrheit für den Svabhava-Checker-Beweis.
// Wird sowohl vom Browser-Harness (nagarjuna/tests/svabhava.test.html) als auch
// von einem Node-Runner konsumiert (<script>-Global im Browser, module.exports in Node).
// Diese 13 Fälle SIND der Level-3-Beweis (MUST-REJECT-Suite): jeder Versuch, svabhāva
// (inhärente Existenz) in flux zu formulieren, muss mit dem exakten Code abgelehnt werden;
// gültige Programme müssen angenommen werden.
//
// expectOk:true   => gültig; Checker muss { ok: true } liefern.
// expectedCode    => Verletzung; Checker muss { ok:false, code } mit GENAU diesem Code liefern.
const SVABHAVA_CASES = [
    {
        name: "Gültig: vollständiges Netzwerk",
        expectOk: true,
        source: `flux flower {
    root sunlight given_from world;
    root water given_from world;
    petals arises_from { sunlight, water } via mirror;
}`,
        description: "Roots erhalten Werte zur Laufzeit; Blütenblätter entstehen aus beiden. => ok."
    },
    {
        name: "Gültig: Cessation-Netzwerk (für Phase 2)",
        expectOk: true,
        source: `flux cessation {
    root breath given_from world;
    root ground given_from world;
    calm arises_from { breath, ground } via mirror;
    focus arises_from { calm } via identity;
}`,
        description: "Geschachtelte Abhängigkeit mit verschiedenen Kombinatoren. => ok."
    },
    {
        name: "Verletzung: inhärenter Wert (x: 42)",
        expectedCode: "SVABHAVA_INHERENT",
        source: `flux bad {
    x: 42;
}`,
        description: "Die Grammatik hat keine Produktion für 'id : literal'. Inhärente Existenz ist unausdrückbar."
    },
    {
        name: "Verletzung: inhärenter Wert (x = 42)",
        expectedCode: "SVABHAVA_INHERENT",
        source: `flux bad {
    x = 42;
}`,
        description: "Auch die Zuweisungs-Form '=' ist grammatikalisch ausgeschlossen."
    },
    {
        name: "Verletzung: selbst-ursächliche Root (root x;)",
        expectedCode: "SVABHAVA_SELF_CAUSED",
        source: `flux bad {
    root x;
}`,
        description: "Root ohne 'given_from world' wäre selbst-ursächlich."
    },
    {
        name: "Verletzung: Root given_from <nicht world>",
        expectedCode: "SVABHAVA_SELF_CAUSED",
        source: `flux bad {
    root x given_from self;
}`,
        description: "Nur 'given_from world' (Laufzeit-Injektion) erdet eine Wurzel ohne svabhāva."
    },
    {
        name: "Verletzung: Zyklus (a <-> b)",
        expectedCode: "SVABHAVA_CYCLIC",
        source: `flux bad {
    a arises_from { b };
    b arises_from { a };
}`,
        description: "Ein Knoten, der transitiv aus sich selbst entsteht, wäre selbst-ursächlich."
    },
    {
        name: "Verletzung: Selbst-Schleife (a <- a)",
        expectedCode: "SVABHAVA_CYCLIC",
        source: `flux bad {
    a arises_from { a };
}`,
        description: "Direkte Selbst-Abhängigkeit ist ein Zyklus der Länge 1."
    },
    {
        name: "Verletzung: leere Quelle",
        expectedCode: "EMPTY_SOURCE",
        source: `flux bad {
    x arises_from {};
}`,
        description: "Nichts entsteht aus nichts; mindestens eine Quelle ist erforderlich."
    },
    {
        name: "Verletzung: doppelte Root",
        expectedCode: "DUPLICATE_ROOT",
        source: `flux bad {
    root x given_from world;
    root x given_from world;
}`,
        description: "Jede Wurzel muss eindeutig sein."
    },
    {
        name: "Verletzung: undefinierte Quelle",
        expectedCode: "UNDEFINED_SOURCE",
        source: `flux bad {
    x arises_from { y };
}`,
        description: "'y' ist weder root noch abhängiger Knoten. Jede Quelle muss geerdet sein."
    },
    {
        name: "Verletzung: unbekannter Kombinator",
        expectedCode: "SYNTAX",
        source: `flux bad {
    root r given_from world;
    x arises_from { r } via average;
}`,
        description: "combiner ist auf identity | sum | mirror beschränkt. 'via average' ist keine gültige Produktion."
    },
    {
        name: "Verletzung: identity mit mehreren Quellen",
        expectedCode: "SYNTAX",
        source: `flux bad {
    root a given_from world;
    root b given_from world;
    x arises_from { a, b } via identity;
}`,
        description: "'via identity' verlangt genau eine Quelle - mehrere würden still verworfen. Für mehrere Quellen: sum | mirror."
    }
];

// Export für Browser (globale Konstante) und Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SVABHAVA_CASES: SVABHAVA_CASES };
}
