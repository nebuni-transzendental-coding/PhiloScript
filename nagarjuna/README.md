# Nagarjuna — `flux`, die erste Level-3-Instanz

Der erste **genuin Level-3** Baustein von "Transcendental Coding": eine Nagarjuna-
Sub-Sprache in PhiloScript, in der **inhärente Existenz (svabhāva) strukturell
unrepräsentierbar** ist. Die Gegenthese wird vom System *abgelehnt*, nicht bloß
missbilligt. Das ist das ausgearbeitete Beispiel, das "Transcendental Coding" von
einem Namen zu einem zitierbaren Artefakt macht — und es schließt die Lücke, die
PhiloScripts eigenes `PHILOSOPHY.md` eingesteht (Nagarjuna-Enforcement stand aus).

## Hard claim boundary (verbatim)

> Level 3 **within the `flux` sub-language**. The host (lexer, checker, interpreter = JS) remains
> Level 1 by construction — it is the acknowledged trusted computing base (the "outside" enforcer;
> the grounding caveat, not a bug). The Widerspruchstest is scoped to flux programs: inherent
> existence cannot be expressed *in flux*.

One philosophy only (Nagarjuna). Ubuntu/Nietzsche/Wu Wei = future instances. Does NOT solve
alignment — it demonstrates structural alignment is *enforceable in the small*.

## Was Level 3 hier bedeutet

Der **Widerspruchstest**: jeder Versuch, in flux inhärente Existenz auszudrücken,
wird mit einem exakten, typisierten Code abgelehnt. Die Grammatik selbst ist die
Bedingung (siehe [`grammar.md`](./grammar.md)) — es gibt schlicht keine Produktion,
um svabhāva zu formulieren. Gültige Programme (abhängiges Entstehen,
*pratītyasamutpāda*) werden angenommen.

Der Beweis ist die Suite [`tests/svabhava.test.html`](./tests/svabhava.test.html):
wenn jeder Verletzungsfall mit dem exakten Code abgelehnt wird und die gültigen
Fälle angenommen werden, ist Level 3 (in flux) erreicht.

## Struktur

```
nagarjuna/
├── README.md                  # dieser Text + hard boundary (wörtlich)
├── grammar.md                 # Grammatik (EBNF) + Verletzungs-Taxonomie (6 Codes)
├── src/
│   ├── flux_parser.js         # Recursive-Descent über Lexer-Tokens; {ok,code,node,message}
│   ├── svabhava_checker.js    # semantische Prüfungen + checkFlux(source)
│   └── nagarjuna_interpreter.js   # Phase 2: DAG, SUNYA-Sentinel, setRoot, absorbierendes withdraw
├── examples/
│   ├── valid_network.flux     # sunlight(root) → petals arise_from {sunlight, water} via mirror
│   ├── violation_inherent.flux     # x: 42
│   ├── violation_selfcaused.flux   # root x;
│   ├── violation_cycle.flux        # a <-> b
│   ├── violation_empty.flux        # arises_from {}
│   └── cessation.flux              # für withdraw()-Demo (Phase 2)
├── tests/
│   ├── svabhava.test.html     # DER Level-3-Test (MUST-REJECT-Suite)
│   ├── interpreter.test.html  # Phase 2: eval + transitives śūnya bei withdraw
│   └── regression.test.html   # Guardrail: bestehende PhiloScript-Suites bleiben grün
└── demo.html                  # Phase 3: SVG-Graph, lebendig vs. śūnya, withdraw-Buttons
```

## Ausführen

Kein Build, keine Abhängigkeiten. Die `.html`-Dateien in einem Browser öffnen
(genau wie die bestehenden PhiloScript-Harnesses — alles sind `<script>`-Globals,
kein ESM):

- `nagarjuna/tests/svabhava.test.html` — die Level-3-Suite (auto-run beim Laden).
- `nagarjuna/tests/regression.test.html` — Guardrail: Lexer (8) · Parser (5) ·
  Transpiler (4) · Integration (1) bleiben nach der flux-Keyword-Erweiterung grün.

## Entscheidungen (resolviert)

| Entscheidung | Wahl | Gegen-Alternative (abgelehnt) |
|---|---|---|
| **A** Lexer-Integration | 6 flux-Keywords **additiv** hinzufügen | Text-Match im Sub-Parser (schwächt die Sprach-Behauptung) |
| **B** Root-Werte | nur Laufzeit-Injektion via `setRoot` | Literal `as 1.0` im Quelltext (sieht selbst-existent aus) |
| **C** Cessation-Strenge | **śūnya ist absorbierend** | śūnya-neutral (halbierte Nagarjuna-Lesart) |
| **D** śūnya-Repräsentation | ein**gefrorener Sentinel** `SUNYA` | `null`/`undefined` (mehrdeutig) |
| **E** Ablehnungs-Vertrag | typisiertes `{ok,code,node,message}` | throw |
| **F** Cessation-Adressat | `withdraw()` **nur auf Roots** (abhängige Phänomene enden über ihre Bedingungen) | withdraw auf beliebigen Knoten (würde vom Fixpunkt-Eval sofort rückgängig gemacht — stilles No-op) |

## Status

- **Phase 1 (Level-3-Beweis):** ✅ Lexer-Keywords, `flux_parser.js`, `svabhava_checker.js`,
  Beispiele, `svabhava.test.html`, `regression.test.html`.
- **Phase 2 (abhängiges Entstehen + Cessation):** Interpreter mit absorbierendem śūnya
  und transitivem `withdraw()`.
- **Phase 3:** visuelle Demo (`demo.html`).
- **Phase 4:** Korrektur der übergeordneten Doku (PhiloScript war Level 1; flux ist die
  erste Level-3-Fähigkeit *in der flux-Sub-Sprache*).

## Ehrliche Abgrenzung

Das ist **kein** allgemeines Alignment-Verfahren und **kein** Level-3-Compiler-Stack.
Es ist ein minimaler, in sich stimmiger Beweis, dass philosophische Struktur im Kleinen
*erzwingbar* ist — innerhalb genau begrenzter Sub-Sprache, auf einem eingestandenen
Level-1-Host. Der Host bleibt bewusst der "äußere" Vollzieher.
