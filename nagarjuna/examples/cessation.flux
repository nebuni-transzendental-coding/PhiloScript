// cessation.flux
// Gültiges flux-Programm für die Nirodha/Cessation-Demo (Phase 2: Interpreter).
// 'breath' und 'ground' sind Roots (Werte zur Laufzeit via setRoot).
// 'calm' entsteht aus beiden ('via mirror'); 'focus' entsteht aus 'calm' ('via identity').
// Wird eine Root per withdraw() zurückgezogen, wird sie śūnya (leer) - und da śūnya
// absorbierend ist, werden alle transitiv abhängigen Knoten ebenfalls śūnya.
// => { ok: true }; Withdraw-Verhalten wird im Interpreter geprüft.

flux cessation {
    root breath given_from world;
    root ground given_from world;
    calm arises_from { breath, ground } via mirror;
    focus arises_from { calm } via identity;
}
