// violation_inherent.flux
// Verletzung: 'x' wird ein inhärenter Wert zugewiesen ('x: 42').
// Die flux-Grammatik besitzt gar keine Produktion für 'identifier (':'|'=) literal'.
// Wer inhärente Existenz ausdrücken will, kann es in flux schlicht nicht formulieren.
// => Code: SVABHAVA_INHERENT

flux bad {
    x: 42;
}
