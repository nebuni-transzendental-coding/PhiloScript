// violation_selfcaused.flux
// Verletzung: 'root x;' ohne 'given_from world'.
// Eine Wurzel, die ihren Wert nicht aus der Welt empfängt, wäre selbst-ursächlich.
// Roots dürfen Werte nur zur Laufzeit über setRoot() erhalten - nie als Literal.
// => Code: SVABHAVA_SELF_CAUSED

flux bad {
    root x;
}
