# PhiloScript

**Type:** Language experiment · not a usable language
**Status:** 60/60 language cases + 9/9 embedding predictions green (`npm test`, 2026-11-30)
*(Totals here; the per-suite breakdown is under "Testing Results".)*
**Runs:** `npm test` — Node.js, no dependencies · Demo: `poc/playground.html`
**Not included:** arithmetic, nested constructs, type system, module system

Nobody will write real programs in this. The value is in the evidence, not in the use.

[![test](https://github.com/nebuni-transzendental-coding/PhiloScript/actions/workflows/test.yml/badge.svg)](https://github.com/nebuni-transzendental-coding/PhiloScript/actions/workflows/test.yml)

PhiloScript is a research artifact exploring whether philosophy can be a *native, enforced* language construct — not a metaphor in variable names, but a structure the grammar itself makes unavoidable. Two sub-languages carry the claim: `flux` (Nagarjuna) and `transform` (Nietzsche).

> **New here? Read [METHOD.md](./METHOD.md) first.** It explains the one idea that makes this
> project more than themed naming: *"make illegal states unrepresentable" can carry
> metaphysical content.* Two sub-languages ~~prove it~~ show it — in two different
> dimensions; `flux` in full, `transform` for the shape of a decision only *(narrowed
> 2026-11-05 — and "show", because a suite is evidence, not proof)*.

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

**What came out, in one line:** a philosophical counter-thesis can be made unwritable in a
grammar — and, tested in hindsight, the mechanisms that do it here are ones an engineer
already knows ([METHOD.md](./METHOD.md), "The standing test, applied in hindsight").

Three artifacts, one investigation, each at its own level:

| | Where the premise sits |
|---|---|
| **PhiloScript** (this repository) | in the **grammar** — what can be said. The methodological precursor. |
| [**ANANKE**](https://github.com/nebuni-transzendental-coding/ANANKE) | in the **substrate** — what can be carried out. The substrate case study. |
| [**KARENZ**](https://github.com/nebuni-transzendental-coding/KARENZ) | in the **substrate** — what becomes readable, and by what. |

---

## Status: Research artifact (v0.1.0)

**Tests:** green ✅ (`npm test` — counts in the status line at the top) | **Enforced instances:** 2 (`flux`, `transform`) — two dimensions, now **native** top-level statements | **Method:** [METHOD.md](./METHOD.md)

**What This Means:**
- ✅ **Tested & CI-verified:** `npm test` is green headless (host + both enforced sub-languages) and runs in GitHub Actions on every push
- ✅ **Functional:** ~~Complete~~ The pipeline works (Source → JS execution), incl. native `flux`/`transform` blocks
- ~~✅ **Research-Ready:** Suitable for papers, proof-of-concepts, teaching~~ *(withdrawn
  2026-10-08: a readiness claim with nothing measured behind it)*
- ⚠️ **Not a usable language:** it is a *scoped demonstration*, not a production tool — see [METHOD.md](./METHOD.md) "What this method is NOT"

---

## What Actually Works

Based on the headless suite (`npm test`):

> **Levels, as used throughout:** *Level 1* = descriptive — a philosophical term is parsed and
> transpiled, nothing is enforced. *Level 3* = enforced — the counter-thesis cannot be written;
> the checker rejects it with a typed code. (Defined in [PHILOSOPHY.md](./PHILOSOPHY.md),
> "Completion Assessment".)
>
> The host constructs in this section are **named, not enforced** (Level 1). They are kept
> as the before-picture — what "philosophy in code" looks like when it is only named. The
> enforced part is `flux` and `transform`, under *Quick Start* and *Core Philosophical
> Constructs*.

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

### ❌ What the host does not do (and is not planned to)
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

The claim in two lines of `flux` — paste them into [poc/playground.html](./poc/playground.html).
Accepted, because every node is grounded in declared conditions:
```philoscript
flux weather { root sun given_from world; root rain given_from world;
               growth arises_from { sun, rain } via sum; }
```
Rejected, because a value that simply *is* has no production in the grammar:
```philoscript
flux weather { growth: 42; }
```
```
SVABHAVA_INHERENT  'growth' is given an inherent value (':'). In flux nothing possesses
svabhava (inherent existence): every node arises from declared sources ('arises_from') or
receives its value at runtime from the world ('given_from world').
```
Also rejected, `SVABHAVA_CYCLIC`: `growth arises_from { growth, sun } via sum;` — a node
that arises from itself would be self-caused.

*(Example replaced 2026-11-05. It used to be `ubuntu_entity TestSystem { value: 42; }` — a
host construct, which is named and not enforced, so the first code a reader saw was the
kind of philosophy-in-code this repository argues against.)*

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

## Who this is for

~~### ✅ Perfect For — Academic research and papers · Proof-of-concepts and
demonstrations · Teaching language design and philosophy · Exploring philosophical
computing~~ *(withdrawn 2026-10-08: a sales list, not a finding)*

People who want to see, in a small and runnable case, what it takes for a philosophical
thesis to do something in code rather than sit in its names — and where that stops. In
practice: the must-reject suites, the embedding falsifier, and the hindsight test in
METHOD.md. Nobody should build anything on it.

---

## Getting Started

### Prerequisites
- Modern browser (ES6+ support) OR Node.js
- Text editor
- No build or installation needed!

The suite runs on **Node 22 and 24** in GitHub Actions and on Node 24 locally.
`package.json` declares `"engines": { "node": ">=14" }` — that is an assumption from the
language features the sources use, not a measurement. Nothing below Node 22 is tested
here any more (Node 20 reached end of life in April 2026).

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
tests/native.test.html                  # flux/transform as native top-level statements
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
transform courage {
    facing fear against comfort {
        overcome: push_through();
        remain: sit_with_it();
        transcend: create_new_relation() affirm_eternal;
    }
}
```
*(Same text as [`nietzsche/examples/valid_decision.transform`](./nietzsche/examples/valid_decision.transform),
which the checker accepts. Without the enclosing `transform … { }` it does not parse.)*
> The host `will_to_transform` construct is **descriptive only** (Level 1).
> The **`transform` sub-language** (`nietzsche/`) now **enforces** the third way: ~~binary
> deciding (the dichotomy) is structurally unrepresentable~~ the two-armed branch is
> structurally unrepresentable — no `if/else`, every decision is
> three-way, and `transcend` must carry `affirm_eternal`. A **second enforced instance in a
> different dimension** (control flow, where flux is the data graph). See
> [`nietzsche/README.md`](./nietzsche/README.md).
>
> *Correction (2026-11-05): what is unwritable is the two-armed **form**, not the dichotomy.
> `overcome: yes(); remain: no(); transcend: no() affirm_eternal;` — a yes/no decision whose
> third arm repeats the second — is accepted, and is now a test case ("Boundary"). The
> design set out to avoid exactly this ("no empty three-way switch"); it does not. And
> `affirm_eternal` is a keyword the checker requires and nothing interprets, so the burden it
> places on `transcend` is one word long.*

---

## Technical Architecture

```
Source → Lexer → Tokens → Parser → AST → Transpiler → JavaScript → Execution
```

**Files:**
- `src/lexer.js`
- `src/parser.js` — including native `flux`/`transform` dispatch: it slices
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
- flux sub-language (`nagarjuna/`): svabhāva suite 15/15 ✅ (must-reject plus must-accept cases) · interpreter 7/7 ✅
- transform sub-language (`nietzsche/`): dichotomy must-reject 13/13 ✅ (incl. one boundary
  case that is accepted by design — see the correction under *The Third Way*)
- embedding falsifier (`tests/falsify_dispatch.js`): 9/9 ✅ — 7 attacks on the wiring
  plus 2 negative controls, so that "green" can be distinguished from "cannot go red"

The **Native** group is the integration proof: a single program with `ubuntu_entity` + a `flux` block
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
  Built after PhiloScript as a substrate case study, with a must-block suite.
  [METHOD.md](./METHOD.md) and [REVIEW_embedding.md](./REVIEW_embedding.md) both cite it,
  because there the must-reject suite was green while the load-bearing thesis was false — the
  lesson that produced this repository's own embedding falsifier.
- **[KARENZ](https://github.com/nebuni-transzendental-coding/KARENZ)** — a substrate in which
  a value matures only through computation steps outside its own dependency cone. It carries a
  hand proof of its bounding theorem, six falsifiers, and a randomised check whose checker is
  shown to catch each of its invariants when broken.

The line is: PhiloScript states the method and enforces in a grammar; ANANKE moves it into a
substrate and fails the retelling test; KARENZ writes the test down as three filters
(F1–F3) and is the one artifact whose mechanism passes the first two. Neither is needed to
read this repository, and nothing here depends on them.

### Related work

- **Yaron Minsky**, "make illegal states unrepresentable" ("Effective ML", Jane Street) —
  the maxim this project borrows and stretches.
- **Esoteric programming languages.** Daniel Temkin, *Forty-Four Esolangs: The Art of
  Esoteric Code* (MIT Press, 2025), treats languages as conceptual statements. That is the
  closest company this repository keeps; what it adds is a must-reject suite and a test of
  whether the concept did any work.
- **Lawrence Lessig**, *Code and Other Laws of Cyberspace* (1999) — architecture as a
  regulator: what a system makes impossible rather than forbidden.
- **Philip E. Agre**, "Toward a Critical Technical Practice" (1997) — critical reflection
  carried out inside technical work rather than about it.
- **Yusuke Endoh**, *transcendental programming* — programs written to self-imposed,
  impractical constraints. A different sense of the word; see *A note on names*.
- **Mutation testing** — Richard A. DeMillo, Richard J. Lipton and Frederick G. Sayward,
  "Hints on Test Data Selection: Help for the Practicing Programmer", *IEEE Computer* 11(4),
  1978: a suite is judged by whether it catches faults planted on purpose. The negative
  controls in `tests/falsify_dispatch.js` are that idea, and so is the lesson these
  documents keep relearning — a green suite backs only what it checks. Edsger W. Dijkstra
  put it in 1970: "Program testing can be used to show the presence of bugs, but never to
  show their absence" (*Notes on Structured Programming*). *(Added 2026-11-05; it was
  missing, and the technique is older than this project by half a century.)*

### Philosophical sources

- **Nāgārjuna**, *Mūlamadhyamakakārikā* — dependent arising and the absence of svabhāva.
  [PHILOSOPHY.md](./PHILOSOPHY.md) says what `flux` does and does not capture of it.
- **Nietzsche**, *Beyond Good and Evil* §2 — the critique of the "faith in opposite values".
  `transform` takes it as a structural analogy for branching; Nietzsche wrote about values,
  not control flow.
- **Ubuntu** — "I am, because we are": John S. Mbiti's formulation (*African Religions and
  Philosophy*, 1969) of a widely shared idea. In this repository it only names a host
  construct; it does structural work in the sister project ANANKE.
- ~~Licklider 1960: Human-computer symbiosis vision · Buddhist: Emptiness and
  impermanence~~ *(not sources for anything enforced here)*

---

## Recent History

**~July 2025:** Initial concept and philosophical framework
**July–December 2025:** Iterative design, research, language specification
**January 2026 (Weeks 1-2):** Host implementation (Lexer/Parser/Transpiler), host test suite
**January 2026 (Week 3-4):** Git setup, i18n, privacy cleanup
**July 2026:** Two enforced sub-languages — `flux` (Nagarjuna, data graph) and `transform`
(Nietzsche, control flow); [METHOD.md](./METHOD.md) distilling the pattern; native integration of
both into the host dispatch; `npm test` green and CI-verified
**August–October 2026:** reviews of the embedding and of the language, each finding a hole
the suites had not seen; the English pass; the hindsight test against the sister projects'
criterion; the corrections that came of all three
**November 2026:** an outside-in probe of `transform` — a yes/no decision in three arms is
accepted, so the claim is narrowed from "the dichotomy" to "the two-armed decision", and the
case is a test; mutation testing named as the older form of the lesson
~~**Next:** Publication (Phase 6), then optional deeper `transform` runtime semantics~~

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
| Core claim (two enforced instances, two dimensions) | ✅ | `flux` + `transform`, must-reject suites green — `transform` enforces the two-armed *form* only (correction 2026-11-05) |
| Method articulated | ✅ | [METHOD.md](./METHOD.md) — 6-step recipe, two-proof table |
| Test coverage of the claim | ✅ | headless suite green, CI-verified (counts at the top); typed rejection per violation |
| Native integration | ✅ | `flux`/`transform` are host top-level statements |
| Documentation honesty | ~~✅~~ ⚠️ | ~~hard claim boundary stated in every artifact~~ a boundary stated is not a boundary kept: on 2026-11-05 "the dichotomy is inexpressible" turned out larger than the suite, in twelve files. Corrected, struck through, dated |
| Usable general-purpose language | ❌ by design | no type system, modules, or hardening — out of scope |
| Passes the retelling test (F1) | ❌ `flux` · weak ✅ `transform` | the mechanisms are familiar ones; see [METHOD.md](./METHOD.md), "The standing test, applied in hindsight" |
| Illegal state impossible **at runtime** | ❌ | it is unwritable in the source, not impossible: a root still takes any value from `setRoot()`. See [METHOD.md](./METHOD.md), "What this method is NOT" |
| `transform` executed | ❌ | `nietzsche/` has parser and checker, no interpreter; both sub-languages transpile to frozen records. The control-flow dimension is demonstrated at the level of expressibility only |

**Overall:** the scoped claim — enforceability — is demonstrated and CI-verified. The
further claim, that the premise produced the mechanism, does not hold for `flux` and holds
only weakly for `transform`.

---

## A note on names

`flux` and `transform` are keywords inside this experiment, not product names. Several
unrelated projects use the word "flux" — a query language, a GitOps tool, a UI pattern, a
family of image models, a screen-colour utility. None of them has anything to do with this
repository, and no association is implied. The same goes for `transform`, which is simply
the most accurate English word for what the sub-language does.

If you arrived here looking for one of those, this is not it.

Nearby names, also unrelated: *PhiScript*, an experimental scripting language, and
*Philosophy Script*, an entry on the esolangs wiki. `ubuntu_entity` refers to the Southern
African philosophy, not to the Ubuntu operating system. And "Transcendental Coding" — the
name [METHOD.md](./METHOD.md) gives the method — uses *transcendental* by analogy with
Kant's conditions of possibility; Yusuke Endoh's *transcendental programming*, programs
written under self-imposed impractical constraints, is a different sense of the word.

---

## How this was made

This repository was built with AI assistance. Most commits, the first among them, carry a
`Co-Authored-By` line naming the Claude model (Anthropic) that worked on them, and the
review in [REVIEW_embedding.md](./REVIEW_embedding.md) was written by one. The idea, the
questions, the criteria and the decisions are Jonas Landeck's — what to build, what to
test, which claims to withdraw (several are struck in these documents, not deleted), and
what to publish. Code and prose were drafted together with the models and kept only after
they had been run and checked; the status line at the top is a measured run, with its
command and date.

---

## Refute this

If you can write a `flux` program that expresses inherent existence and is accepted, a
`transform` program that decides two-ways and is accepted, or a host program in which a
rejected block still produces runnable JavaScript, please open an issue. Each of those has
happened before in some form; each is now a test case.

---

## License

MIT — see [LICENSE](./LICENSE). Copyright (c) 2026 Jonas Landeck.

---

**"I am because we are." — Ubuntu Principle**

Version 0.1.0 | Status: Research artifact (2 enforced instances, CI-verified)
