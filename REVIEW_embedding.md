# Finding — the embedding, not the language

**Reviewer:** Claude Opus 5 · **Date:** 2026-08-09 · **Status:** both findings repaired on 2026-08-17
**Subject:** the thinnest point of the proof, as named in [METHOD.md](./METHOD.md) itself
**Artifact:** [`tests/falsify_dispatch.js`](./tests/falsify_dispatch.js) — `node tests/falsify_dispatch.js`

> **Update 2026-08-17.** Both findings below are fixed. The rest of the document is left
> unchanged (a historical finding), so that what was found and what was made of it stays
> traceable. What changed:
> - **Finding 1:** `transpile()` now has a guard (`src/transpiler.js`) that throws on
>   non-empty `ast.metadata.parseErrors` instead of producing JS without complaint. The
>   comment in `src/parser.js` that had always claimed this is now true.
> - **Finding 2:** a nested `flux`/`transform` block is now rejected with the typed code
>   `NESTED_SUBLANG` (`src/parser.js`, `parseUbuntuEntity`) instead of a generic syntax
>   error. The top-level-only dispatch itself was left unchanged — that was never the
>   defect; the kind of failure was.
>
>   > **CORRECTION 2026-08-18:** ~~a nested block is now rejected with a typed code~~ —
>   > that held for `ubuntu_entity` only, because the guard was written into
>   > `parseUbuntuEntity`. Inside `will_to_transform` a nested block still failed with
>   > a generic syntax error. The guard now sits in `guardNestedSubLanguage()` and is
>   > called from all three places where host code can contain further statements;
>   > `tests/falsify_dispatch.js` gained E6 and E7 for the second container and runs
>   > 9/9. The finding above was right about the defect and wrong about the reach of
>   > its repair.
> - `tests/falsify_dispatch.js` was updated accordingly (E1/E2/E5 now measure the repaired
>   guard, E3/E4 the typed rejection) and runs **7/7**.
> - `tests/run_node.js` was not changed and still runs **55/55**.

> **What was not examined here:** the grammar. `flux` and `transform` are covered by 55/55,
> and N2 below confirms the `SvabhavaChecker` directly. No finding in this document
> concerns the language level. What was examined is exclusively **whether the demonstrated
> thesis survives the path from the checker to the consumer.**
>
> **Correction 2026-10-08:** "covered by 55/55" was read, here and elsewhere, as "the
> grammar is sound". It was not. On 2026-08-18 a further review found that in `flux` a
> later declaration silently replaced an earlier one: a self-caused node, written out in
> four lines, was accepted, while the same four lines in another order were rejected as
> `SVABHAVA_CYCLIC`. Repaired with the typed code `DUPLICATE_NODE`. The suite was green
> and the language had a hole — it had never declared a node twice.

## Occasion

METHOD.md, addendum 2026-08-09, names the gap itself:

> "the flux/transform suites check source texts. They do *not* check whether the host
> dispatch actually always hands a sub-block to the checker (Phase 5) — only the `native`
> group does that, with three cases. That is the thinnest point of the proof and it is
> named honestly here."

Named it was. Tested it was not. This suite is the corresponding test, built the same way
as the falsifiers in KARENZ: fix the
expectation before the measurement, report expected against observed, and carry two
negative controls so that "green" means something.

**Result: 7 of 7 predictions held.** Two of them are findings.

---

## Finding 1 — a comment in the source claims a safeguard that does not exist

[`src/parser.js`](./src/parser.js) explains why a rejection is passed upwards as a parse
error:

> "It is passed upwards as a parse error (parse() collects it in metadata.parseErrors,
> **the transpiler then produces no valid JS**)."

Measured (E1): the transpiler produces valid JS.

```
E1  transpiler reach-through (flux cycle)
      expected   : {"rejected":true,"jsProduced":true,"jsValid":true,"hintInJS":false}
      observed   : {"rejected":true,"jsProduced":true,"jsValid":true,"hintInJS":false}
```

The sequence, readable in three places:

1. `parseFluxProgram` correctly throws with a typed code ([parser.js](./src/parser.js)).
2. `parse()` **catches** it, puts it into `metadata.parseErrors` and continues at the next
   statement via `synchronize()` ([parser.js](./src/parser.js)). The rejected block
   disappears from `ast.body`.
3. `transpile(ast)` **never** reads `ast.metadata` and iterates only `ast.body`
   ([transpiler.js](./src/transpiler.js)).

As a result the output does not look like a failure but like a success:

- **E2** — a program of `ubuntu_entity` + a cyclic `flux`: the legal part appears in the
  JS, the rejected part is gone without a trace, with no hint anywhere.
- **E5** — if a legal `transform` block follows the rejected one, it is transpiled
  normally thanks to `synchronize()`. That makes the output look even more complete.

**This is not a hypothetical integrator.** The project's own integration route does
exactly this: [`nagarjuna/tests/regression.test.html`](./nagarjuna/tests/regression.test.html)
calls `parse` → `transpile` and measures success as "output is non-empty and contains the
expected strings". `parseErrors` does not appear there.

**Assessment.** The language is fine and so is the proof — but its **reach** ends at
`metadata.parseErrors`. Anyone who does not inspect that return value gets clean, runnable
JavaScript for a program containing svabhāva. That is exactly the pattern from ANANKE's
`peer === self`: the instruction set was correct, the wiring was not, and the suite stayed
green because it never produced the wiring.

The one hard, uncontestable part of the finding is the comment: it claims a property of
the system that measurably does not hold.

---

## Finding 2 — the dispatch exists only at the top level

`parseStatement()` dispatches `FLUX`/`TRANSFORM` exclusively in the top-level switch
([parser.js](./src/parser.js)). A `flux` block inside the body of an `ubuntu_entity`
reaches no checker (E3).

Measured, followed up in detail:

```
source      : ubuntu_entity Sys { wisdom: 0.7; flux loop { a arises_from { b }; b arises_from { a }; } }
parseErrors : [{ msg: "Unexpected token: SEMICOLON \";\" at line 4" }]   <- NO philoRejection, NO typed code
body        : ["UbuntuEntity"]
JS          : produced, valid
```

**Precisely calibrated:** **no** svabhāva-carrying output is produced — the block never
becomes a `flux` program at all. What is missing is the **proof artifact**: instead of
`SVABHAVA_CYCLIC` you get "Unexpected token: SEMICOLON". To a user that is
indistinguishable from a typo. So the statement "illegal states are unrepresentable" holds
with the typed evidence only at the top level; below it, the statement degrades into an
ordinary syntax error.

---

## No finding

- **E4** — flux content under a transform header is rejected with the typed code `SYNTAX`.
  A block is checked by the checker its header names; that is consistent and tight.
- **N2** — `checkFlux` called directly returns `{ ok: false, code: 'SVABHAVA_CYCLIC' }`.
  The grammar level is intact. Everything named above sits in the embedding.
- **N1** — a legal mixed program passes with 0 errors and contains both blocks. The suite
  measures what it claims to.

---

## Repairs, in this order

1. **✅ Repaired (2026-08-17). A guard in `transpile()`.** With
   `ast.metadata.parseErrors.length > 0` it now throws instead of transpiling
   (`src/transpiler.js`, top of `transpile()`). The comment in `parser.js` is now true.
   Verified via `tests/falsify_dispatch.js` E1/E2/E5 and reproduced manually against the
   `regression.test.html` integration route (which now throws instead of transpiling
   silently).
2. **✅ Repaired (2026-08-17). Reject `FLUX`/`TRANSFORM` outside the top level with a typed
   code.** `parseUbuntuEntity()` now detects `FLUX`/`TRANSFORM` tokens in the property body
   before calling `parseProperty()` and rejects with the code `NESTED_SUBLANG`. The
   dispatch itself stays top-level only (a design decision, not generalised) — what was
   repaired is only the kind of failure. Incidental finding while building this: the
   original `catch` block in `parseUbuntuEntity` never pushed property errors to
   `this.errors`, so they never appeared in `metadata.parseErrors` — that was corrected
   along with the fix, otherwise `NESTED_SUBLANG` would have taken the same path and been
   swallowed. Verified via E3/E4.
3. **Open — not part of this repair round.** Taking these cases into `npm test`. The suite
   still deliberately runs standalone; `tests/run_node.js` was **not** changed, so that the
   documented 55/55 stays untouched. Only in CI would the wiring be checked permanently.

   > **Update 2026-08-18:** done. `npm test` now runs `run_node.js` and
   > `falsify_dispatch.js` in sequence and fails if either fails, so the CI workflow
   > checks the wiring on every push without a change to the workflow file. Verified
   > in both directions: a deliberately broken prediction makes the run exit 1.

## Limits of this finding

- Only the **Node path** was examined. The browser harnesses and `poc/playground.html`
  resolve the sub-languages via `globalThis` (`resolveDep`) and may differ.
- The suite checks **wiring**, not language. Red cases would not be bugs in
  `flux`/`transform`.
- **The review itself changed no existing file.** It added only
  `tests/falsify_dispatch.js` and this document; the repairs listed above came afterwards,
  on 2026-08-17.
