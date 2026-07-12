// violation_empty.flux
// Verletzung: 'x arises_from {}' - eine leere Quelle.
// Im abhängigen Entstehen gibt es kein Erstes aus dem Nichts; nichts entsteht
// aus nichts. Mindestens eine Quelle ist erforderlich.
// => Code: EMPTY_SOURCE

flux bad {
    x arises_from {};
}
