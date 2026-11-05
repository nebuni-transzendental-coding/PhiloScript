# Nietzsche — `transform`, the second Level 3 instance

The second **genuinely Level 3** building block of "Transcendental Coding": a Nietzsche
sub-language inside PhiloScript in which ~~**binary deciding (the dichotomy) is structurally
unrepresentable**~~ **the two-armed decision is structurally unrepresentable**. There is no
`if/else`, no two-way branch — every decision that faces a tension has exactly three ways:
`overcome` / `remain` / `transcend`. The counter-thesis is *rejected* by the system, not
merely disapproved of.

> *Correction (2026-11-05): the form is unrepresentable, the dichotomy is not.
> `overcome: yes(); remain: no(); transcend: no() affirm_eternal;` is accepted — a yes/no
> decision whose third arm repeats the second. It is now a test case ("Boundary"). Trap 2
> below names this risk and claims to avoid it; it is not avoided.*

**Why this matters:** `flux` (Nagarjuna) enforces in the *data graph*. `transform`
(Nietzsche) enforces in the **control flow** — a *different* enforcement dimension. One
instance could be a special case of the dependency graph; two instances in two dimensions
show that the pattern "philosophical structure is enforceable" generalises. That is the
point at which "Transcendental Coding" turns from a single data point into a *method* (see
[`../METHOD.md`](../METHOD.md)).

## Hard claim boundary (verbatim)

> Level 3 **within the `transform` sub-language**. The host (lexer, checker, interpreter =
> JS) remains constructively Level 1 — the admitted trusted base (the "outside" executor;
> the grounding caveat, not a bug). The contradiction test is scoped to transform programs:
> binary deciding cannot be expressed *in transform*. Solves **no** alignment problem —
> shows that philosophical structure is just as *enforceable* in control flow as in the
> data graph.

## The thesis — precisely, not naively

Nietzsche does not demand "three branches instead of two" as a numbers game. He rejects
**reactive** deciding — the mere saying-no that stays trapped in the dichotomy
(ressentiment). The third way is the *active, value-creating* answer. Two traps the design
deliberately avoids:

1. **No Hegelian automatism.** `transcend` is *not* a guaranteed higher synthesis
   following dialectically from thesis + antithesis. Nietzsche rejects *Aufhebung* — will
   to power is value-creating creation, not necessity. `transcend` therefore hangs on a
   **condition** (`affirm_eternal`), not on a derivation mechanism.
2. **No empty three-way switch** (that would be risk R1: "merely a 3-way switch"). The
   `transcend` branch obligatorily carries the **eternal recurrence affirmation**: it is
   valid only if marked as something one would repeat eternally. ~~That gives the third way
   an enforced semantic burden the other two do not have — the difference is structural,
   not merely nominal.~~ *Correction (2026-11-05): the burden is a keyword. The checker
   requires `affirm_eternal` to be present; nothing interprets it, and nothing stops the
   `transcend` arm from naming the same action as `remain`. So the difference is enforced,
   but it is nominal — risk R1 is not avoided, see the "Boundary" test case.*

Eternal recurrence is formalised as an acceptance criterion: "would you want to repeat
this decision eternally?" — that is exactly the burden `affirm_eternal` carries.

## Structure

```
nietzsche/
├── README.md                  # this text + hard boundary (verbatim)
├── grammar.md                 # grammar (EBNF) + violation taxonomy (6 codes) + Decisions A–F
├── src/
│   ├── transform_parser.js    # recursive descent over lexer tokens; {ok,code,node,message}
│   └── dichotomy_checker.js   # semantic checks (WRONG_BRANCHES, DUPLICATE_DECISION) + checkTransform(source)
├── examples/
│   ├── valid_decision.transform         # facing fear against comfort { overcome / remain / transcend … affirm_eternal }
│   ├── violation_binary.transform       # only 2 branches => BINARY_BRANCH
│   ├── violation_dogmatic.transform     # only 1 branch => DOGMATIC_BRANCH
│   ├── violation_unaffirmed.transform   # transcend without affirm_eternal => UNAFFIRMED_TRANSCEND
│   ├── violation_wrongbranches.transform# remain twice, transcend missing => WRONG_BRANCHES
│   └── violation_duplicate.transform    # two facing blocks with the same name => DUPLICATE_DECISION
└── tests/
    └── dichotomy.test.html    # THE Level 3 test (must-reject suite), runs automatically on load
```

The test cases live in [`../tests/cases/dichotomy_cases.js`](../tests/cases/dichotomy_cases.js)
(one source of truth for the browser harness AND the Node runner). `npm test` runs them
headless; the HTML harness shows them visually.

## Violation taxonomy (short — details in [`grammar.md`](./grammar.md))

| Code | Meaning |
|------|---------|
| `BINARY_BRANCH` | Exactly two branches — the classical dichotomy. |
| `DOGMATIC_BRANCH` | Exactly one branch — the absence of alternatives / dogma. |
| `EMPTY_DECISION` | `facing … { }` — decides nothing. |
| `UNAFFIRMED_TRANSCEND` | `transcend` without `affirm_eternal` — the third way without its burden. |
| `WRONG_BRANCHES` | Three branches, but not {overcome, remain, transcend} once each in order (disguised dichotomy). |
| `DUPLICATE_DECISION` | Two `facing` blocks with the same name. |

Plus `SYNTAX` as a structural fallback (including `if/else`, which simply has no
production).

## Running it

No build, no dependencies.

- **Node:** `npm test` (in the project root) — runs host + flux + transform headless.
- **Browser:** open `nietzsche/tests/dichotomy.test.html` — the Level 3 suite, auto-run.

## Honest scoping

This is **not** a general alignment technique. Syntactic enforcement guarantees the *form*
of the third way and the *condition* (affirm_eternal), not its *content* — the checker
checks the structure, not the wisdom of the chosen action. A programmer can write trivial
actions into all three branches. We claim precisely what is enforced (~~the dichotomy is
inexpressible, the third way carries its burden~~ the two-armed decision is inexpressible,
and the third arm carries a required keyword), and nothing beyond it — exactly the
discipline `flux` established. *(Narrowed 2026-11-05: a yes/no decision in three arms is
accepted, so "the dichotomy" was more than the checker backs.)*
