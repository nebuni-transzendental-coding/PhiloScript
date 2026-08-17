// valid_network.flux
// A valid flux program: nothing possesses inherent existence (svabhava).
// Sunlight and water are roots - they receive their values only at runtime
// via setRoot() from the world ('given_from world'). The petals arise from
// both (pratītyasamutpāda - dependent arising) and mirror them ('via mirror').
// => The SvabhavaChecker accepts this: { ok: true }.

flux flower {
    root sunlight given_from world;
    root water given_from world;
    petals arises_from { sunlight, water } via mirror;
}
