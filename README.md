# PhiloScript

**Type:** Language experiment · not a usable language
**Status:** 59/59 language cases + 9/9 embedding predictions green (`npm test`, 2026-09-05)
*(Counts are stated here only; the rest of this README points back to this line.)*
**Runs:** `npm test` — Node.js, no dependencies · Demo: `poc/playground.html`
**Not included:** arithmetic, nested constructs, type system, module system

Nobody will write real programs in this. The value is in the evidence, not in the use.

[![test](https://github.com/nebuni-transzendental-coding/PhiloScript/actions/workflows/test.yml/badge.svg)](https://github.com/nebuni-transzendental-coding/PhiloScript/actions/workflows/test.yml)

PhiloScript is a research artifact exploring whether philosophy can be a *native, enforced* language construct — not a metaphor in variable names, but a structure the grammar itself makes unavoidable. Two sub-languages carry the claim: `flux` (Nagarjuna) and `transform` (Nietzsche).

> **New here? Read [METHOD.md](./METHOD.md) first.** It explains the one idea that makes this
> project more than themed naming: *"make illegal states unrepresentable" can carry
> metaphysical content.* Two sub-languages prove it — in two different dimensions.

---

## Why this exists

PhiloScript is not a tool and solves no problem. It is one of three artifacts
testing a single methodological question:

> Can a philosophical premise **generate** a mechanism that an engineer would never
> have built out of expediency — or does the name of the premise merely get pinned
> afterwards onto a mechanism that was obvious anyway?

The enemy is not reducibility — every computable system can be reduced to something
— but **decoration**: a mechanism that would be identical without the premise.
Naming a variable `karma` is decoration. The question is whether a premise can force
a structure that nobody would otherwise have chosen.

PhiloScript asks it at the level of **grammar**. Not whether a program can be made
to behave philosophically, but whether the counter-thesis can be made impossible to
write down. That is why the evidence here is a must-reject suite rather than a
feature list: a feature shows what the language permits, and only a rejection can
carry a claim about what is unsayable.

Three artifacts, one investigation, each at its own level:

| | Where the premise sits |
|---|---|
| **PhiloScript** (this repository) | in the **grammar** — what can be said. The methodological precursor. |
| [**ANANKE**](https://github.com/nebuni-transzendental-coding/ANANKE) | in the **substrate** — what can be carried out. The substrate case study. |
| [**KARENZ**](https://github.com/nebuni-transzendental-coding/KARENZ) | in the **substrate** — what becomes readable, and by what. |

---

## Status: Prototype (v0.1-test)

**Tests:** green ✅ (`npm test` — counts in the status line at the top) | **Enforced instances:** 2 (`flux`, `transform`) — two dimensions, now **native** top-level statements | **Method:** [METHOD.md](./METHOD.md)

**What This Means:**
- ✅ **Tested & CI-verified:** `npm test` is green headless (host + both enforced sub-languages) and runs in GitHub Actions on every push
- ✅ **Functional:** Complete pipeline works (Source → JS execution), incl. native `flux`/`transform` blocks
- ✅ **Research-Ready:** Suitable for papers, proof-of-concepts, teaching
- ⚠️ **Not a usable language:** it is a *scoped demonstration*, not a production tool — see [METHOD.md](./METHOD.md) "What this method is NOT"

---

## What Actually Works

Based on the headless suite (`npm test`):

### ✅ Core Language Constructs
```philoscript
ubuntu_entity MySys { wisdom: 0.7; }  // Collective entities
will_to_transform(dilemma) {         // Three-way decisions
    overcome: solve();
    remain: embrace();
    transcend: emerge();
}
identity: depends_on(community);     // Philosophical operators
wisdom: emerges_from(interaction);
```

### ✅ Data Types & Syntax
- Numbers (integers, floats)
- Strings (with escape sequences)
- Booleans (true/false)
- Comments (line `//` and block `/* */`)
- Identifiers and function calls

### ✅ Code Generation
- Valid, executable JavaScript output
- Utility class generation (`UbuntuCollective`)
- Method stubs for philosophical operations

### ❌ What Doesn't Work Yet
- Complex expressions (arithmetic, logical)
- Nested constructs
- Arrays/collections
- Actual cosmic synchronization logic
- Type system
- Module/import system
- Production-grade error handling

**Honest Assessment:** The host language (`ubuntu_entity`, `will_to_transform`) is a Level-1,
*descriptive* prototype — it names philosophy, it doesn't enforce it. The enforced claim lives
entirely in the `flux` and `transform` sub-languages. The "doesn't work yet" list above is about
the host toy language and is deliberately not the project's point (see [METHOD.md](./METHOD.md)).

---

## Quick Start

### See the Claim, Not Just the Test Output

**[poc/playground.html](./poc/playground.html)** — open it in any browser. Write `flux` or
`transform` code yourself (or pick a preset), hit "Check", and watch the real checker from
`nagarjuna/` or `nietzsche/` accept or reject it live, with its typed code and message. This is
the fastest way to *feel* what "illegal states unrepresentable" means before reading a line of
the method — no server, no build, the actual project code running in your browser.

### Minimal Working Example

**PhiloScript:**
```philoscript
ubuntu_entity TestSystem { value: 42; }
```

**Try It Yourself:**
1. Open [poc/playground.html](./poc/playground.html) to try flux/transform yourself and see live accept/reject
2. Open `tests/lexer.test.html` in browser to see tests running
3. Run `npm test` for the full headless suite

---

## Documentation Navigation

| Document | Purpose |
|----------|---------|
| **[poc/playground.html](./poc/playground.html)** | **Try it live.** Write flux/transform code, see the real checker accept or reject it in your browser |
| **[METHOD.md](./METHOD.md)** | **Start here.** The pattern: how a philosophical thesis is made *enforceable*, with the two proofs |
| **[REVIEW_embedding.md](./REVIEW_embedding.md)** | A review that attacked this project's own weakest point, found two gaps, and records how they were closed |
| **[ARCHITECTURE.md](./ARCHITECTURE.md)** | Pipeline, native `flux`/`transform` dispatch, module responsibilities |
| **[LANGUAGE_SPEC.md](./LANGUAGE_SPEC.md)** | Formal grammar of the host language (Level 1) |
| **[nagarjuna/README.md](./nagarjuna/README.md)** · **[nietzsche/README.md](./nietzsche/README.md)** | The two enforced sub-languages in depth |
| **[PHILOSOPHY.md](./PHILOSOPHY.md)** | The philosophical background of the host constructs |

---

## Who Should Use PhiloScript?

### ✅ Perfect For
- Academic research and papers
- Proof-of-concepts and demonstrations
- Teaching language design and philosophy
- Exploring philosophical computing
- Reading the source of a must-reject suite

### ❌ Not (Yet) For
- Production systems
- Performance-critical applications
- Security-sensitive contexts
- Complex programs

---

## Getting Started

### Prerequisites
- Modern browser (ES6+ support) OR Node.js
- Text editor
- No build or installation needed!

The suite has actually been run on **Node 20** (GitHub Actions) and **Node 24** (locally).
`package.json` declares `"engines": { "node": ">=14" }` — that is an assumption from the
language features the sources use, not a measurement. Nothing below Node 20 has been tested
here.

### Run Tests
```bash
# Node (headless). Runs both suites, and fails if either one does:
#   the language cases (host + flux + transform)
#   the embedding predictions (tests/falsify_dispatch.js)
# Per-suite breakdown: see "Testing Results" below.
npm test

# Or one at a time:
npm run test:cases        # the language: does the grammar reject what it must?
npm run test:embedding    # the wiring: does a rejection survive the path to the consumer?

# Or open the visual harnesses in a browser (same test cases, from tests/cases/):
tests/lexer.test.html
tests/parser.test.html
tests/transpiler.test.html
tests/integration.test.html
tests/native.test.html                  # flux/transform as native top-level statements (Phase 5)
nagarjuna/tests/svabhava.test.html      # the flux Level-3 must-reject suite
nagarjuna/tests/interpreter.test.html
nietzsche/tests/dichotomy.test.html     # the transform Level-3 must-reject suite
```

### Interactive Demo
```bash
# Open in a browser — write flux/transform yourself and watch the real checker respond:
poc/playground.html

# The flux data graph as a live picture (withdraw a root, watch cessation propagate):
nagarjuna/demo.html
```

---

## Core Philosophical Constructs

### Ubuntu Entity (African Philosophy)
```philoscript
ubuntu_entity Community { wisdom: depends_on(others); }
// "I am because we are"
```

### Will-to-Transform (Nietzsche)
```philoscript
will_to_transform(choice) {
    overcome: transcend();
    remain: embrace();
    transcend: redefine();
}
```

### Interdependence (Nagarjuna)
```philoscript
identity: emerges_from(interaction);
```
> Host constructs (`depends_on`/`emerges_from`) are **descriptive only** (Level 1).
> The **`flux` sub-language** (`nagarjuna/`) now **enforces** Nagarjuna: inherent existence
> (svabhāva) is structurally unrepresentable and rejected by the svabhāva checker. See
> [`nagarjuna/README.md`](./nagarjuna/README.md).

### The Third Way (Nietzsche)
```philoscript
facing fear against comfort {
    overcome: push_through();
    remain: sit_with_it();
    transcend: create_new_relation() affirm_eternal;
}
```
> The host `will_to_transform` construct is **descriptive only** (Level 1).
> The **`transform` sub-language** (`nietzsche/`) now **enforces** the third way: binary
> deciding (the dichotomy) is structurally unrepresentable — no `if/else`, every decision is
> three-way, and `transcend` must carry `affirm_eternal`. A **second enforced instance in a
> different dimension** (control flow, where flux is the data graph). See
> [`nietzsche/README.md`](./nietzsche/README.md).

---

## Technical Architecture

```
Source → Lexer → Tokens → Parser → AST → Transpiler → JavaScript → Execution
```

**Files:**
- `src/lexer.js`
- `src/parser.js` — including native `flux`/`transform` dispatch (Phase 5): it slices
  a sub-block's tokens and delegates them verbatim to the enforcing sub-parser + checker
- `src/transpiler.js`
- `nagarjuna/` — the enforced `flux` sub-language (Level 3 within flux, data-graph dimension):
  own parser, svabhāva checker, interpreter, tests, and demo. See [`nagarjuna/README.md`](./nagarjuna/README.md).
- `nietzsche/` — the enforced `transform` sub-language (Level 3 within transform, control-flow
  dimension): own parser, dichotomy checker, tests. See [`nietzsche/README.md`](./nietzsche/README.md).

Native integration keeps the hard claim boundary intact: the host only *dispatches* to the
enforced sub-language and stays Level 1 (the trusted computing base); enforcement happens inside
`flux`/`transform`. See [ARCHITECTURE.md](./ARCHITECTURE.md) and [METHOD.md](./METHOD.md).

---

## Testing Results

**`npm test` — headless and CI-verified; the totals are in the status line at the top, the
per-suite breakdown is here:**
- Host suite: 25/25 ✅ (Lexer 8 · Parser 5 · Transpiler 6 · Integration 3 · **Native 3**)
- flux sub-language (`nagarjuna/`): svabhāva must-reject 15/15 ✅ · interpreter 7/7 ✅
- transform sub-language (`nietzsche/`): dichotomy must-reject 12/12 ✅
- embedding falsifier (`tests/falsify_dispatch.js`): 9/9 ✅ — 7 attacks on the wiring
  plus 2 negative controls, so that "green" can be distinguished from "cannot go red"

The **Native** group is the Phase-5 proof: a single program with `ubuntu_entity` + a `flux` block
+ a `transform` block runs through one pipeline, and an illegal sub-structure (a dichotomy, a
svabhāva cycle) is hard-rejected with its typed code — no valid JS is produced. The one source of
truth for every case is `tests/cases/`; the browser harnesses and the Node runner consume it.

---

## Project Context

PhiloScript is one artifact in a series of small, self-contained experiments on whether
philosophical structure can be enforced rather than merely named. The method it
demonstrates is written up in [METHOD.md](./METHOD.md).

### Sister projects

Two later artifacts apply the same method one layer below the grammar, in the substrate
rather than in what is sayable:

- **[ANANKE](https://github.com/nebuni-transzendental-coding/ANANKE)** — a VM
  ("transcendental substrate") in which no single execution context can constitute a value.
  Built after PhiloScript as a substrate case study; its must-block suite runs 9/9.
  [METHOD.md](./METHOD.md) and [REVIEW_embedding.md](./REVIEW_embedding.md) both cite it,
  because there the must-reject suite was green while the load-bearing thesis was false — the
  lesson that produced this repository's own embedding falsifier.
- **[KARENZ](https://github.com/nebuni-transzendental-coding/KARENZ)** — a substrate in which
  a value matures only through computation steps outside its own dependency cone. It carries a
  formal proof and a falsifier suite (6/6), plus 2000 random runs without an invariant
  violation and a negative control caught in 200 of 200 cases.

The line is: PhiloScript is the method, ANANKE is the substrate case study that put it under
load, KARENZ generalises it into a checking procedure. Neither is needed to read this
repository, and nothing here depends on them.

**References:**
- Ubuntu philosophy: "I am because we are"
- Nietzsche: Will-to-power as overcoming binary logic
- Nagarjuna: Interdependent arising (no inherent essence)
- Licklider 1960: Human-computer symbiosis vision
- Buddhist: Emptiness and impermanence

---

## Recent History

**~July 2025:** Initial concept and philosophical framework
**July–December 2025:** Iterative design, research, language specification
**January 2026 (Weeks 1-2):** Host implementation (Lexer/Parser/Transpiler), host test suite
**January 2026 (Week 3-4):** Git setup, i18n, privacy cleanup
**July 2026:** Two enforced sub-languages — `flux` (Nagarjuna, data graph) and `transform`
(Nietzsche, control flow); [METHOD.md](./METHOD.md) distilling the pattern; native integration of
both into the host dispatch (Phase 5); `npm test` green and CI-verified
**Next:** Publication (Phase 6), then optional deeper `transform` runtime semantics — *not* new
enforced instances before publishing

---

## Citation

If you refer to this work, see [CITATION.cff](./CITATION.cff) — GitHub renders it as a
"Cite this repository" button.

---

## Current Maturity Assessment

This is a **research artifact**, so "maturity" means *is the demonstrated claim solid and honest?*
— not *is this a usable language?* (it deliberately isn't; see [METHOD.md](./METHOD.md)).

| Aspect | Status | Evidence |
|--------|--------|----------|
| Core claim (two enforced instances, two dimensions) | ✅ | `flux` + `transform`, must-reject suites green |
| Method articulated | ✅ | [METHOD.md](./METHOD.md) — 6-step recipe, two-proof table |
| Test coverage of the claim | ✅ | headless suite green, CI-verified (counts at the top); typed rejection per violation |
| Native integration | ✅ | `flux`/`transform` are host top-level statements (Phase 5) |
| Documentation honesty | ✅ | hard claim boundary stated in every artifact |
| Usable general-purpose language | ❌ by design | no type system, modules, or hardening — out of scope |
| Illegal state impossible **at runtime** | ❌ | it is unwritable in the source, not impossible: a root still takes any value from `setRoot()`. See [METHOD.md](./METHOD.md), "What this method is NOT" |
| `transform` executed | ❌ | `nietzsche/` has parser and checker, no interpreter; both sub-languages transpile to frozen records. The control-flow dimension is demonstrated at the level of expressibility only |

**Overall:** the scoped claim is demonstrated and CI-verified; publication is Phase 6.

---

## A note on names

`flux` and `transform` are keywords inside this experiment, not product names. Several
unrelated projects use the word "flux" — a query language, a GitOps tool, a UI pattern, a
family of image models, a screen-colour utility. None of them has anything to do with this
repository, and no association is implied. The same goes for `transform`, which is simply
the most accurate English word for what the sub-language does.

If you arrived here looking for one of those, this is not it.

---

## License

MIT — see [LICENSE](./LICENSE). Copyright (c) 2026 Jonas Landeck.

---

**"I am because we are." — Ubuntu Principle**

Version 0.1-test | Status: Research prototype (2 enforced instances, CI-verified)
