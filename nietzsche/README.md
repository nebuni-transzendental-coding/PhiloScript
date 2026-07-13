# Nietzsche — `transform`, die zweite Level-3-Instanz

Der zweite **genuin Level-3** Baustein von "Transcendental Coding": eine Nietzsche-
Sub-Sprache in PhiloScript, in der **binäres Entscheiden (die Dichotomie) strukturell
unrepräsentierbar** ist. Es gibt kein `if/else`, keine Zwei-Wege-Verzweigung — jede
Entscheidung, die einer Spannung begegnet, hat genau drei Wege: `overcome` / `remain`
/ `transcend`. Die Gegenthese wird vom System *abgelehnt*, nicht bloß missbilligt.

**Warum das zählt:** `flux` (Nagarjuna) erzwingt im *Datengraphen*. `transform`
(Nietzsche) erzwingt im **Kontrollfluss** — eine *andere* Enforcement-Dimension. Eine
Instanz könnte ein Spezialfall des Dependency-Graphen sein; zwei Instanzen in zwei
Dimensionen belegen, dass sich das Muster "philosophische Struktur ist erzwingbar"
verallgemeinert. Das ist der Punkt, an dem "Transcendental Coding" von einem einzelnen
Datenpunkt zu einer *Methode* wird (siehe [`../METHOD.md`](../METHOD.md), sobald erstellt,
und [`../ROADMAP.md`](../ROADMAP.md) Phase 3–4).

## Hard claim boundary (verbatim)

> Level 3 **innerhalb der `transform`-Sub-Sprache**. Der Host (Lexer, Checker, Interpreter
> = JS) bleibt konstruktiv Level 1 — die eingestandene vertrauenswürdige Grundlage (der
> "äußere" Vollzieher; die Erdungs-Caveat, kein Bug). Der Widerspruchstest ist auf
> transform-Programme begrenzt: binäres Entscheiden lässt sich *in transform* nicht
> ausdrücken. Löst **kein** Alignment — zeigt, dass philosophische Struktur im Kontrollfluss
> ebenso *erzwingbar* ist wie im Datengraphen.

## Die These — präzise, nicht naiv

Nietzsche fordert nicht "drei statt zwei Zweige" als Zahlenspiel. Er verwirft das
**reaktive** Entscheiden — das bloße Nein-Sagen, das in der Dichotomie gefangen bleibt
(Ressentiment). Der dritte Weg ist die *aktive, wertsetzende* Antwort. Zwei Fallen, die
das Design bewusst vermeidet (beide aus den Vault-Quellen belegt):

1. **Kein Hegelscher Automatismus.** `transcend` ist *keine* garantierte höhere Synthese,
   die dialektisch aus These+Antithese folgt. Nietzsche lehnt die *Aufhebung* ab — Wille
   zur Macht ist wertsetzende Schöpfung, nicht Notwendigkeit. Deshalb hängt `transcend`
   an einer **Bedingung** (`affirm_eternal`), nicht an einem Ableitungsmechanismus.
2. **Kein leeres Drei-Wege-Switch** (das wäre Risiko R1: "nur ein 3-Wege-switch"). Der
   `transcend`-Zweig trägt verpflichtend die **Ewige-Wiederkunft-Affirmation**: er ist nur
   gültig, wenn er als das markiert ist, was man ewig wiederholen wollte. Das gibt dem
   dritten Weg eine erzwungene semantische Last, die die anderen beiden nicht haben — der
   Unterschied ist strukturell, nicht nur nominell.

Die Ewige Wiederkunft ist im Vault als Akzeptanzkriterium formalisiert
(`EternalRecurrenceValidator`, `Nietzsche_Algorithms.md`): "Würdest du diese Entscheidung
ewig wiederholen wollen?" — genau diese Last trägt `affirm_eternal`.

## Struktur

```
nietzsche/
├── README.md                  # dieser Text + hard boundary (wörtlich)
├── grammar.md                 # Grammatik (EBNF) + Verletzungs-Taxonomie (6 Codes) + Decisions A–F
├── src/
│   ├── transform_parser.js    # Recursive-Descent über Lexer-Tokens; {ok,code,node,message}
│   └── dichotomy_checker.js   # semantische Prüfungen (WRONG_BRANCHES, DUPLICATE_DECISION) + checkTransform(source)
├── examples/
│   ├── valid_decision.transform         # facing fear against comfort { overcome / remain / transcend … affirm_eternal }
│   ├── violation_binary.transform       # nur 2 Zweige => BINARY_BRANCH
│   ├── violation_dogmatic.transform     # nur 1 Zweig => DOGMATIC_BRANCH
│   ├── violation_unaffirmed.transform   # transcend ohne affirm_eternal => UNAFFIRMED_TRANSCEND
│   ├── violation_wrongbranches.transform# remain doppelt, transcend fehlt => WRONG_BRANCHES
│   └── violation_duplicate.transform    # zwei gleichnamige facing-Blöcke => DUPLICATE_DECISION
└── tests/
    └── dichotomy.test.html    # DER Level-3-Test (MUST-REJECT-Suite), auto-run beim Laden
```

Die Testfälle leben in [`../tests/cases/dichotomy_cases.js`](../tests/cases/dichotomy_cases.js)
(eine Quelle der Wahrheit für Browser-Harness UND Node-Runner). `npm test` fährt sie
headless mit; das HTML-Harness zeigt sie visuell.

## Verletzungs-Taxonomie (kurz — Details in [`grammar.md`](./grammar.md))

| Code | Bedeutung |
|------|-----------|
| `BINARY_BRANCH` | Genau zwei Zweige — die klassische Dichotomie. |
| `DOGMATIC_BRANCH` | Genau ein Zweig — Alternativlosigkeit / Dogma. |
| `EMPTY_DECISION` | `facing … { }` — entscheidet nichts. |
| `UNAFFIRMED_TRANSCEND` | `transcend` ohne `affirm_eternal` — der dritte Weg ohne seine Last. |
| `WRONG_BRANCHES` | Drei Zweige, aber nicht {overcome, remain, transcend} je einmal in Reihenfolge (getarnte Dichotomie). |
| `DUPLICATE_DECISION` | Zwei `facing`-Blöcke mit demselben Namen. |

Plus `SYNTAX` als Struktur-Fallback (u. a. `if/else`, das schlicht keine Produktion hat).

## Ausführen

Kein Build, keine Abhängigkeiten.

- **Node:** `npm test` (im Projekt-Root) — fährt Host + flux + transform headless.
- **Browser:** `nietzsche/tests/dichotomy.test.html` öffnen — die Level-3-Suite, auto-run.

## Ehrliche Abgrenzung

Das ist **kein** allgemeines Alignment-Verfahren. Syntaktisches Enforcement garantiert die
*Form* des dritten Weges und die *Bedingung* (affirm_eternal), nicht seinen *Gehalt* — der
Checker prüft die Struktur, nicht die Weisheit der gewählten Handlung. Ein Programmierer
kann in alle drei Zweige triviale Handlungen schreiben. Wir behaupten präzise, was erzwungen
ist (die Dichotomie ist unausdrückbar, der dritte Weg trägt seine Last), und nichts darüber
hinaus — genau die Disziplin, die `flux` etabliert hat.
