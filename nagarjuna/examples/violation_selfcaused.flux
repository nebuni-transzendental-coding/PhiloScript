// violation_selfcaused.flux
// Violation: 'root x;' without 'given_from world'.
// A root that does not receive its value from the world would be self-caused.
// Roots may receive values only at runtime via setRoot() - never as a literal.
// => code: SVABHAVA_SELF_CAUSED

flux bad {
    root x;
}
