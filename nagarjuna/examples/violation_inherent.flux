// violation_inherent.flux
// Violation: 'x' is given an inherent value ('x: 42').
// The flux grammar has no production at all for "identifier (':'|'=') literal".
// Anyone wanting to express inherent existence simply cannot formulate it in flux.
// => code: SVABHAVA_INHERENT

flux bad {
    x: 42;
}
