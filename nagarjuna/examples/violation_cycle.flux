// violation_cycle.flux
// Verletzung: zyklisches Entstehen (a entsteht aus b, b entsteht aus a).
// Ein Knoten, der (direkt oder transitiv) aus sich selbst entsteht, wäre
// selbst-ursächlich. Auch die Selbst-Schleife 'a arises_from { a }' ist zyklisch.
// => Code: SVABHAVA_CYCLIC

flux bad {
    a arises_from { b };
    b arises_from { a };
}
