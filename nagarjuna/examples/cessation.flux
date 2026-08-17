// cessation.flux
// A valid flux program for the nirodha/cessation demo (Phase 2: interpreter).
// 'breath' and 'ground' are roots (values at runtime via setRoot).
// 'calm' arises from both ('via mirror'); 'focus' arises from 'calm' ('via identity').
// If a root is withdrawn via withdraw() it becomes śūnya (empty) - and since śūnya
// is absorbing, all transitively dependent nodes become śūnya as well.
// => { ok: true }; withdraw behaviour is checked in the interpreter.

flux cessation {
    root breath given_from world;
    root ground given_from world;
    calm arises_from { breath, ground } via mirror;
    focus arises_from { calm } via identity;
}
