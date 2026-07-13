# transform — Grammatik & Verletzungs-Taxonomie

`transform` ist eine Sub-Sprache innerhalb PhiloScript, in der **binäres Entscheiden
(die Dichotomie) strukturell unrepräsentierbar** ist. Wo `flux` (Nagarjuna) im
*Datengraphen* erzwingt, erzwingt `transform` (Nietzsche) im **Kontrollfluss**: es
gibt keine Produktion für eine Zwei-Wege-Verzweigung und kein `if/else`. Jede
Entscheidung, die einer Spannung begegnet, hat genau drei Ausgänge —
`overcome` / `remain` / `transcend`. Die Grammatik selbst ist die Bedingung.

Das ist die zweite Enforcement-Dimension (siehe [`../ROADMAP.md`](../ROADMAP.md)):
eine Instanz (`flux`) könnte ein Spezialfall des Dependency-Graphen sein; eine
zweite in einer *anderen* Dimension belegt, dass sich das Muster verallgemeinert.

## Die philosophische These — präzise, nicht naiv

Nietzsche fordert nicht "drei statt zwei Zweige" als Zahlenspiel. Er verwirft das
**reaktive** Entscheiden: das bloße Nein-Sagen zur These (Ressentiment), das in der
Dichotomie gefangen bleibt. Der dritte Weg ist die *aktive, wertsetzende* Antwort.

Zwei Gefahren, die das Design vermeidet (beide aus den Vault-Quellen):

1. **Kein Hegelscher Automatismus.** `transcend` ist *keine* garantierte höhere
   Synthese, die dialektisch aus These+Antithese folgt. Nietzsche lehnt die
   *Aufhebung* ab — Wille zur Macht ist Schöpfung, nicht Notwendigkeit. Deshalb
   ist `transcend` an eine **Bedingung** geknüpft (siehe `affirm_eternal` unten),
   nicht an einen Ableitungsmechanismus. Der neue Wert entsteht *gebunden an beide
   Pole*, aber nicht *aus ihnen erzwungen* — die Brücke zu flux (`arises_from`),
   ohne den Determinismus.
2. **Kein leeres Drei-Wege-Switch.** Ein Programmierer könnte in alle drei Zweige
   dasselbe schreiben. Die Grammatik verhindert die *Form* der Dichotomie, nicht den
   trivialen Gehalt — genau wie flux svabhāva-Ausdruck verhindert, aber keine tiefe
   Kausalität garantiert. Der `transcend`-Zweig trägt daher die **Ewige-Wiederkunft-
   Bedingung** (`affirm_eternal`): er ist nur gültig, wenn er als ewig wiederholbar
   markiert ist. Das gibt dem dritten Weg eine erzwungene semantische Last, die die
   anderen beiden nicht haben — der Unterschied ist strukturell, nicht nur nominell.

## EBNF

```ebnf
transform_program = "transform" identifier "{" decision* "}"    (* genau ein transform-Block pro Programm *)
decision          = "facing" identifier "against" identifier "{" three_branches "}"
three_branches    = overcome_branch remain_branch transcend_branch   (* genau drei, feste Rollen *)
overcome_branch   = "overcome" ":" action ";"
remain_branch     = "remain" ":" action ";"
transcend_branch  = "transcend" ":" action "affirm_eternal" ";"      (* der dritte Weg trägt die Bedingung *)
action            = identifier "(" ")"                               (* eine benannte Handlung *)

(* KEINE Produktion für eine Entscheidung mit zwei Zweigen   => BINARY_BRANCH   *)
(* KEINE Produktion für einen einzelnen Zweig                => DOGMATIC_BRANCH *)
(* KEINE Produktion für if/else/when überhaupt               => (schlicht nicht formulierbar) *)
(* transcend ohne 'affirm_eternal'                           => UNAFFIRMED_TRANSCEND *)
```

Die drei Zweige haben **feste Rollen und feste Reihenfolge** (overcome → remain →
transcend). Das ist bewusst: die Dichotomie versucht sich typischerweise als
overcome/remain (tun/lassen, ja/nein) zu tarnen. Indem transcend als dritte,
verpflichtende Rolle *nach* beiden steht, ist "nur die ersten beiden" grammatikalisch
unmöglich — die Dichotomie kann sich nicht als vollständige Entscheidung ausgeben.

## Was bewusst NICHT existiert

- **Kein `if`, kein `else`, kein `when`, kein boolescher Zweig.** Es gibt keine
  Produktion, die einen Wahrheitswert auf zwei Fortsetzungen abbildet. Binäre
  Kontrolllogik ist in transform nicht formulierbar (nicht nur missbilligt).
- **Keine Entscheidung mit ≠ 3 Zweigen.** Zwei Zweige (die klassische Dichotomie)
  und ein Zweig (Dogma, Alternativlosigkeit) sind beide grammatikalisch ausgeschlossen.
- **Kein `transcend` ohne Ewige-Wiederkunft-Affirmation.** Der dritte Weg ist nicht
  gratis — er muss als das markiert sein, was man ewig wiederholen wollte.

## Verletzungs-Taxonomie (die Codes)

| Code | Wo erkannt | Bedeutung |
|------|-----------|-----------|
| `BINARY_BRANCH` | Parser (syntaktisch) | Genau zwei Zweige. Die klassische Dichotomie (z. B. nur `overcome`+`remain`) hat keine Produktion. |
| `DOGMATIC_BRANCH` | Parser (syntaktisch) | Genau ein Zweig. Eine Entscheidung ohne Alternative wäre Dogma / Alternativlosigkeit. |
| `EMPTY_DECISION` | Parser (syntaktisch) | `facing … { }` ohne Zweige. Eine Entscheidung, die nichts entscheidet. |
| `UNAFFIRMED_TRANSCEND` | Parser (syntaktisch) | `transcend`-Zweig ohne `affirm_eternal`. Der dritte Weg ohne die Bedingung, ihn ewig wiederholen zu wollen — ein bloß behaupteter, nicht getragener Ausweg. |
| `WRONG_BRANCHES` | Checker (semantisch) | Drei Zweige, aber nicht exakt {overcome, remain, transcend} je einmal (Dublette, fehlende Rolle, falsche Reihenfolge). |
| `DUPLICATE_DECISION` | Checker (semantisch) | Zwei `facing`-Blöcke mit demselben Entscheidungs-Namen. Jede benannte Entscheidung ist eindeutig. |

Zusätzlich liefert der Parser `SYNTAX` als Fallback für strukturelle Fehlbildungen,
die keiner der obigen Verletzungen entsprechen (z. B. zwei transform-Blöcke, fehlende
Klammern). Die Codes oben sind der Level-3-Kern.

## Vertrag (identisch zu flux, Decision E)

```js
// Erfolg:
{ ok: true, ast: TransformProgram }

// Ablehnung:
{ ok: false, code, node, message }   // code ∈ {BINARY_BRANCH, DOGMATIC_BRANCH,
                                     //          EMPTY_DECISION, UNAFFIRMED_TRANSCEND,
                                     //          WRONG_BRANCHES, DUPLICATE_DECISION, SYNTAX}
```

Der Einstieg `checkTransform(source)` (in `dichotomy_checker.js`) verkettet
Tokenisieren → Parsen → Prüfen und liefert immer diesen Vertrag.

## Entscheidungen (analog Decisions A–F von flux)

| Entscheidung | Wahl | Gegen-Alternative (abgelehnt) |
|---|---|---|
| **A** Lexer-Integration | 4 transform-Keywords **additiv** (`transform`, `facing`, `against`, `affirm_eternal`); overcome/remain/transcend wiederverwendet | Text-Match im Sub-Parser (schwächt die Sprach-Behauptung) |
| **B** Spannungs-Wert | `facing x against y` benennt Pole; Werte erst zur Laufzeit injiziert | Literal-Spannung im Quelltext (sähe selbst-existent aus — dieselbe svabhāva-Falle wie flux) |
| **C** transcend-Last | `transcend` trägt verpflichtend `affirm_eternal` (Ewige Wiederkunft als Akzeptanzkriterium) | alle drei Zweige gleich behandeln (dann wäre es nur ein 3-Wege-Switch, Risiko R1) |
| **D** Synthese-Modell | transcend = emergenter, an beide Pole *gebundener* neuer Wert (Brücke zu flux `arises_from`) | Hegelsche Aufhebung / garantierte höhere Synthese (Nietzsche verwirft den Automatismus) |
| **E** Ablehnungs-Vertrag | typisiertes `{ok,code,node,message}` (wie flux) | throw |
| **F** Zweig-Rollen | feste Rollen + feste Reihenfolge (overcome→remain→transcend) | beliebige Reihenfolge (die Dichotomie könnte sich als „vollständig" tarnen) |

## Hard claim boundary (wörtlich, wie flux)

> Level 3 **innerhalb** der `transform`-Sub-Sprache. Der Host (Lexer, Checker,
> Interpreter = JS) bleibt konstruktiv Level 1 — er ist die eingestandene
> vertrauenswürdige Grundlage (der „äußere" Vollzieher; die Erdungs-Caveat, kein
> Bug). Der Widerspruchstest ist auf transform-Programme begrenzt: binäres
> Entscheiden lässt sich *in transform* nicht ausdrücken. Das löst **kein**
> Alignment — es zeigt, dass philosophische Struktur im Kontrollfluss ebenso
> *erzwingbar* ist wie im Datengraphen (flux).

**Ehrliche Grenze (wie flux, wörtlich zu übernehmen):** Syntaktisches Enforcement
garantiert die *Form* des dritten Weges und die *Bedingung* (affirm_eternal), nicht
seinen *Gehalt* — der Interpreter prüft die Struktur, nicht die Weisheit der
gewählten Handlung. Wir behaupten präzise, was erzwungen ist, und nichts darüber hinaus.
