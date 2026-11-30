# Nagarjuna — `flux`, the first of the two Level 3 instances

The first of the two **genuinely Level 3** building blocks (the second is `transform`, in `nietzsche/`) of "Transcendental Coding": a Nagarjuna
sub-language inside PhiloScript in which **inherent existence (svabhāva) is structurally
unrepresentable**. The counter-thesis is *rejected* by the system, not merely disapproved
of. This is the worked example that turns "Transcendental Coding" from a name into a
citable artifact — and it closes the gap that PhiloScript's own `PHILOSOPHY.md` admits
(Nagarjuna enforcement was outstanding).

## Hard claim boundary (verbatim)

> Level 3 **within the `flux` sub-language**. The host (lexer, checker, interpreter = JS)
> remains Level 1 by construction — it is the acknowledged trusted computing base (the
> "outside" enforcer; the grounding caveat, not a bug). The contradiction test is scoped to
> flux programs: inherent existence cannot be expressed *in flux*.

One philosophy only (Nagarjuna). ~~Ubuntu/Nietzsche/Wu wei = future instances.~~
*(2026-10-08: Nietzsche became the second instance, `transform` in
[`../nietzsche/`](../nietzsche/); Ubuntu and Wu wei are discussed in
[METHOD.md](../METHOD.md) as candidates, not plans.)* Does NOT
solve alignment — it demonstrates that structural alignment is *enforceable in the small*.

## What Level 3 means here

The **contradiction test**: every attempt to express inherent existence in flux is
rejected with an exact, typed code. The grammar is the constraint (see
[`grammar.md`](./grammar.md)): no derivation produces a node for svabhāva, so nothing
downstream ever sees one. Read [METHOD.md](../METHOD.md), step 3, for what that claim
covers and what it does not — the parser does recognise the forbidden form, in order to
name the violation rather than to permit it.
Valid programs (dependent arising, *pratītyasamutpāda*) are accepted.

The proof is the suite [`tests/svabhava.test.html`](./tests/svabhava.test.html): when
every violation case is rejected with the exact code and the valid cases are accepted,
Level 3 (in flux) has been reached.

## Structure

```
nagarjuna/
├── README.md                  # this text + hard boundary (verbatim)
├── grammar.md                 # grammar (EBNF) + violation taxonomy (7 codes)
├── src/
│   ├── flux_parser.js         # recursive descent over lexer tokens; {ok,code,node,message}
│   ├── svabhava_checker.js    # semantic checks + checkFlux(source)
│   └── nagarjuna_interpreter.js   # Phase 2: DAG, SUNYA sentinel, setRoot, absorbing withdraw
├── examples/
│   ├── valid_network.flux     # sunlight(root) → petals arise_from {sunlight, water} via mirror
│   ├── violation_inherent.flux     # x: 42
│   ├── violation_selfcaused.flux   # root x;
│   ├── violation_cycle.flux        # a <-> b
│   ├── violation_empty.flux        # arises_from {}
│   └── cessation.flux              # for the withdraw() demo (Phase 2)
├── tests/
│   ├── svabhava.test.html     # THE Level 3 test (must-reject suite)
│   ├── interpreter.test.html  # Phase 2: eval + transitive śūnya on withdraw
│   └── regression.test.html   # guardrail: the existing PhiloScript suites stay green
└── demo.html                  # Phase 3: SVG graph, living vs. śūnya, withdraw buttons
```

## Running it

No build, no dependencies. Open the `.html` files in a browser (exactly like the existing
PhiloScript harnesses — everything is `<script>` globals, no ESM):

- `nagarjuna/tests/svabhava.test.html` — the Level 3 suite (runs automatically on load).
- `nagarjuna/tests/regression.test.html` — guardrail: lexer (8) · parser (5) ·
  transpiler (4) · integration (1) stay green after the flux keyword extension.

## Decisions (resolved)

| Decision | Choice | Rejected alternative |
|---|---|---|
| **A** lexer integration | add 6 flux keywords **additively** | text matching in the sub-parser (weakens the language claim) |
| **B** root values | runtime injection via `setRoot` only | literal `as 1.0` in the source text (looks self-existent) |
| **C** strictness of cessation | **śūnya is absorbing** | śūnya-neutral (a halved reading of Nagarjuna) |
| **D** representation of śūnya | a **frozen sentinel** `SUNYA` | `null`/`undefined` (ambiguous) |
| **E** rejection contract | typed `{ok,code,node,message}` | throw |
| **F** target of cessation | `withdraw()` **on roots only** (dependent phenomena end through their conditions) | withdraw on arbitrary nodes (would be undone immediately by the fixpoint evaluation — a silent no-op) |

## How it was built

- **Phase 1 (Level 3 proof):** ✅ lexer keywords, `flux_parser.js`, `svabhava_checker.js`,
  examples, `svabhava.test.html`, `regression.test.html`.
- **Phase 2 (dependent arising + cessation):** interpreter with absorbing śūnya and
  transitive `withdraw()`.
- **Phase 3:** visual demo (`demo.html`).
- **Phase 4:** correction of the higher-level documentation (PhiloScript was Level 1; flux
  is the first Level 3 capability *within the flux sub-language*).

## Honest scoping

This is **not** a general alignment technique and **not** a Level 3 compiler stack. It is
a minimal, internally consistent demonstration that philosophical structure is
*enforceable in the small* — inside a precisely bounded sub-language, on an admitted
Level 1 host. The host deliberately remains the "outside" executor.
