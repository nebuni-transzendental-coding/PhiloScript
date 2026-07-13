# flux — Grammatik & Verletzungs-Taxonomie

`flux` ist eine Sub-Sprache innerhalb PhiloScript, in der **inhärente Existenz
(svabhāva) strukturell unrepräsentierbar** ist. Die Grammatik selbst ist die
Bedingung: wer svabhāva ausdrücken will, kann es in flux schlicht nicht formulieren.
Der SvabhavaChecker vollzieht diese Ablehnung mit typisierten Codes.

## EBNF

```ebnf
flux_program = "flux" identifier "{" declaration* "}"        (* genau ein flux-Block pro Programm *)
declaration  = root_decl | arises_decl
root_decl    = "root" identifier "given_from" "world" ";"     (* Wert wird erst zur Laufzeit injiziert *)
arises_decl  = identifier "arises_from" "{" id_list "}" ("via" combiner)? ";"
id_list      = identifier ("," identifier)*                   (* ≥ 1 Quelle; leer => EMPTY_SOURCE *)
combiner     = "identity" | "sum" | "mirror"                  (* läuft nur auf vollständig lebendigen Quellen;
                                                                  identity verlangt genau EINE Quelle *)

(* KEINE Produktion für:  identifier (":" | "=") literal ";"
   => SVABHAVA_INHERENT (grammatikalisch ausgeschlossen) *)
```

## Was bewusst NICHT existiert

- Kein Literal für Roots im Quelltext. Roots erhalten Werte **nur zur Laufzeit** via
  `interp.setRoot('id', value)`. `given_from world` bedeutet buchstäblich: die Welt
  injiziert es. Damit bleibt die Grammatik svabhāva-frei (Decision B).
- Keine Produktion `identifier (":"|"=") literal`. Ein " nackter" selbst-existenter
  Wert ist nicht formulierbar (Decision: svabhāva ausschließen, nicht nur missbilligen).

## Verletzungs-Taxonomie (die 6 Codes)

| Code | Wo erkannt | Bedeutung |
|------|-----------|-----------|
| `SVABHAVA_INHERENT` | Parser (syntaktisch) | Barer selbst-existenter Wert: `x: 42` / `x = 42`. Grammatik hat keine Produktion dafür. |
| `SVABHAVA_SELF_CAUSED` | Parser (syntaktisch) | `root x;` ohne `given_from world`, oder `given_from <nicht world>`. Eine Wurzel, die sich nicht aus der Welt speist, wäre selbst-ursächlich. |
| `EMPTY_SOURCE` | Parser (syntaktisch) | `x arises_from {}`. Aus nichts entsteht nichts. |
| `SVABHAVA_CYCLIC` | Checker (semantisch) | Zyklus im `arises_from`-Graph, inkl. Selbst-Schleife `a arises_from { a }`. Wer aus sich selbst entsteht, wäre selbst-ursächlich. |
| `UNDEFINED_SOURCE` | Checker (semantisch) | `x arises_from { y }`, wobei `y` weder Root noch abhängiger Knoten ist. Jede Quelle muss geerdet sein. |
| `DUPLICATE_ROOT` | Checker (semantisch) | Zwei `root x`. Jede Wurzel muss eindeutig sein. |

Zusätzlich liefert der Parser `SYNTAX` als Fallback für strukturelle Fehlbildungen,
die keiner der sechs philosophischen Verletzungen entsprechen (z. B. zwei flux-Blöcke,
fehlende Klammern). Die sechs oben sind der Level-3-Kern.

## Vertrag

```js
// Erfolg:
{ ok: true, ast: FluxProgram }

// Ablehnung:
{ ok: false, code, node, message }   // code ∈ {SVABHAVA_INHERENT, SVABHAVA_SELF_CAUSED,
                                     //          SVABHAVA_CYCLIC, EMPTY_SOURCE,
                                     //          UNDEFINED_SOURCE, DUPLICATE_ROOT, SYNTAX}
```

Der Einstieg `checkFlux(source)` (in `svabhava_checker.js`) verkettet
Tokenisieren → Parsen → Prüfen und liefert immer diesen Vertrag. Tests asserten
auf `code` bzw. `ok`.

## Kombinatoren (erst im Interpreter, Phase 2)

`identity | sum | mirror` werden **nur auf einer vollständigen, vollständig
lebendigen Quellmenge** ausgewertet (Decision C: śūnya ist absorbierend). Fehlt
auch nur eine Quelle (śūnya), ist der abhängige Knoten śūnya — der Kombinator
sieht dann keine unvollständige Eingabe. `identity` verlangt genau eine Quelle
(mehr wäre stilles Verwerfen; der Parser lehnt mit `SYNTAX` ab).

**`withdraw()` gilt nur für Roots.** Ein abhängiger Knoten kann nicht aufhören,
solange seine Bedingungen fortbestehen — die Fixpunkt-Auswertung ließe ihn sofort
wieder entstehen. Cessation eines abhängigen Phänomens geschieht über seine
Quellen; `withdraw` auf einem abhängigen Knoten wirft daher einen Fehler.
