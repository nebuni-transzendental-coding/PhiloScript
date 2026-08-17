// violation_cycle.flux
// Violation: cyclic arising (a arises from b, b arises from a).
// A node that arises (directly or transitively) from itself would be
// self-caused. The self-loop 'a arises_from { a }' is cyclic too.
// => code: SVABHAVA_CYCLIC

flux bad {
    a arises_from { b };
    b arises_from { a };
}
