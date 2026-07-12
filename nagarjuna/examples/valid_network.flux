// valid_network.flux
// Ein gültiges flux-Programm: nichts besitzt inhärente Existenz (svabhava).
// Sonnenlicht und Wasser sind Roots - sie erhalten ihre Werte erst zur Laufzeit
// via setRoot() aus der Welt ('given_from world'). Blütenblätter entstehen aus
// beiden (pratītyasamutpāda - abhängiges Entstehen) und spiegeln sie ('via mirror').
// => Der SvabhavaChecker akzeptiert dies: { ok: true }.

flux flower {
    root sunlight given_from world;
    root water given_from world;
    petals arises_from { sunlight, water } via mirror;
}
