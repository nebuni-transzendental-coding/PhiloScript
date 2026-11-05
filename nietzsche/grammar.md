# transform — grammar and violation taxonomy

`transform` is a sub-language inside PhiloScript in which ~~**binary deciding (the
dichotomy) is structurally unrepresentable**~~ **the two-armed decision is structurally
unrepresentable** *(narrowed 2026-11-05 — see trap 2 below)*. Where `flux` (Nagarjuna) enforces in the
*data graph*, `transform` (Nietzsche) enforces in the **control flow**: there is no
production for a two-way branch and no `if/else`. Every decision that faces a tension has
exactly three outcomes — `overcome` / `remain` / `transcend`. The grammar itself is the
constraint.

This is the second enforcement dimension (see [`../METHOD.md`](../METHOD.md)): one
instance (`flux`) could be a special case of the dependency graph; a second one in a
*different* dimension shows that the pattern generalises.

## The philosophical thesis — precisely, not naively

Nietzsche does not demand "three branches instead of two" as a numbers game. He rejects
**reactive** deciding: the mere saying-no to the thesis (ressentiment) that stays trapped
in the dichotomy. The third way is the *active, value-creating* answer.

Two dangers the design avoids (both from the source material):

1. **No Hegelian automatism.** `transcend` is *not* a guaranteed higher synthesis
   following dialectically from thesis + antithesis. Nietzsche rejects *Aufhebung* — will
   to power is creation, not necessity. `transcend` is therefore tied to a **condition**
   (see `affirm_eternal` below), not to a derivation mechanism. The new value arises *bound
   to both poles*, but not *forced out of them* — the bridge to flux (`arises_from`)
   without the determinism.
2. **No empty three-way switch.** A programmer could write the same thing into all three
   branches. The grammar prevents the *form* of the dichotomy, not trivial content — just
   as flux prevents expressing svabhāva but guarantees no deep causality. The `transcend`
   branch therefore carries the **eternal recurrence condition** (`affirm_eternal`): it is
   valid only if it is marked as eternally repeatable. ~~That gives the third way an enforced
   semantic burden the other two do not have — the difference is structural, not merely
   nominal.~~
   *Correction (2026-11-05): the burden is one required keyword that nothing interprets.
   `overcome: yes(); remain: no(); transcend: no() affirm_eternal;` is accepted: a yes/no
   decision in three arms. The grammar prevents the two-armed form; it does not prevent the
   dichotomy, and this trap is not avoided. Now a test case ("Boundary").*

## EBNF

```ebnf
transform_program = "transform" identifier "{" decision* "}"    (* exactly one transform block per program *)
decision          = "facing" identifier "against" identifier "{" three_branches "}"
three_branches    = overcome_branch remain_branch transcend_branch   (* exactly three, fixed roles *)
overcome_branch   = "overcome" ":" action ";"
remain_branch     = "remain" ":" action ";"
transcend_branch  = "transcend" ":" action "affirm_eternal" ";"      (* the third way carries the condition *)
action            = identifier "(" ")"                               (* a named action *)

(* NO production for a decision with two branches   => BINARY_BRANCH   *)
(* NO production for a single branch                => DOGMATIC_BRANCH *)
(* NO production for if/else/when at all            => (simply not formulable) *)
(* transcend without 'affirm_eternal'               => UNAFFIRMED_TRANSCEND *)
```

The three branches have **fixed roles and a fixed order** (overcome → remain →
transcend). That is deliberate: the dichotomy typically tries to disguise itself as
overcome/remain (do/don't, yes/no). By placing transcend as a third, obligatory role
*after* both, "only the first two" is grammatically impossible — ~~the dichotomy cannot pass
itself off as a complete decision.~~ a two-armed decision cannot pass itself off as a
complete one. *(Correction 2026-11-05: the dichotomy itself can — by giving `transcend` the
same action as `remain`. See trap 2 and the "Boundary" test case.)*

## What deliberately does NOT exist

- **No `if`, no `else`, no `when`, no boolean branch.** There is no production mapping a
  truth value onto two continuations. Binary control logic cannot be formulated in
  transform (not merely disapproved of).
- **No decision with a number of branches other than 3.** Two branches (the classical
  dichotomy) and one branch (dogma, the absence of alternatives) are both grammatically
  excluded.
- **No `transcend` without the eternal recurrence affirmation.** The third way is not free
  — it must be marked as something one would repeat eternally.

## Violation taxonomy (the codes)

| Code | Detected where | Meaning |
|------|----------------|---------|
| `BINARY_BRANCH` | parser (syntactic) | Exactly two branches. The classical dichotomy (e.g. only `overcome` + `remain`) has no production. |
| `DOGMATIC_BRANCH` | parser (syntactic) | Exactly one branch. A decision without an alternative would be dogma / the absence of alternatives. |
| `EMPTY_DECISION` | parser (syntactic) | `facing … { }` with no branches. A decision that decides nothing. |
| `UNAFFIRMED_TRANSCEND` | parser (syntactic) | `transcend` branch without `affirm_eternal`. The third way without the condition of wanting to repeat it eternally — a merely asserted, unsupported way out. |
| `WRONG_BRANCHES` | checker (semantic) | Three branches, but not exactly {overcome, remain, transcend} once each (duplicate, missing role, wrong order). |
| `DUPLICATE_DECISION` | checker (semantic) | Two `facing` blocks with the same decision name. Every named decision is unique. |

In addition the parser returns `SYNTAX` as a fallback for structural malformations that do
not correspond to any of the above violations (e.g. two transform blocks, missing braces).
The codes above are the Level 3 core.

## Contract (identical to flux, Decision E)

```js
// Success:
{ ok: true, ast: TransformProgram }

// Rejection:
{ ok: false, code, node, message }   // code ∈ {BINARY_BRANCH, DOGMATIC_BRANCH,
                                     //          EMPTY_DECISION, UNAFFIRMED_TRANSCEND,
                                     //          WRONG_BRANCHES, DUPLICATE_DECISION, SYNTAX}
```

The entry point `checkTransform(source)` (in `dichotomy_checker.js`) chains tokenize →
parse → check and always returns this contract.

## Decisions (analogous to flux Decisions A–F)

| Decision | Choice | Rejected alternative |
|---|---|---|
| **A** lexer integration | 4 transform keywords added **additively** (`transform`, `facing`, `against`, `affirm_eternal`); overcome/remain/transcend reused | text matching in the sub-parser (weakens the language claim) |
| **B** tension value | `facing x against y` names the poles; values injected only at runtime | literal tension in the source text (would look self-existent — the same svabhāva trap as in flux) |
| **C** transcend burden | `transcend` obligatorily carries `affirm_eternal` (eternal recurrence as the acceptance criterion) | treating all three branches alike (then it would be merely a 3-way switch, risk R1) |
| **D** synthesis model | transcend = an emergent new value *bound* to both poles (bridge to flux `arises_from`) | Hegelian Aufhebung / guaranteed higher synthesis (Nietzsche rejects the automatism) |
| **E** rejection contract | typed `{ok,code,node,message}` (as in flux) | throw |
| **F** branch roles | fixed roles + fixed order (overcome→remain→transcend) | arbitrary order (the dichotomy could disguise itself as "complete") |

## Hard claim boundary (verbatim, as in flux)

> Level 3 **within** the `transform` sub-language. The host (lexer, checker, interpreter =
> JS) remains constructively Level 1 — it is the admitted trusted base (the "outer"
> executor; the grounding caveat, not a bug). The contradiction test is scoped to transform
> programs: binary deciding cannot be expressed *in transform*. This solves **no**
> alignment problem — it shows that philosophical structure is just as *enforceable* in
> control flow as in the data graph (flux).

**Honest limit (as in flux, to be carried over verbatim):** syntactic enforcement
guarantees the *form* of the third way and the *condition* (affirm_eternal), not its
*content* — the interpreter checks the structure, not the wisdom of the chosen action. We
claim precisely what is enforced, and nothing beyond it.
