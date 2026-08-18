# flux — grammar and violation taxonomy

`flux` is a sub-language inside PhiloScript in which **inherent existence (svabhāva) is
structurally unrepresentable**. The grammar itself is the constraint: anyone who wants to
express svabhāva simply cannot formulate it in flux. The SvabhavaChecker carries out that
rejection with typed codes.

## EBNF

```ebnf
flux_program = "flux" identifier "{" declaration* "}"        (* exactly one flux block per program *)
declaration  = root_decl | arises_decl
root_decl    = "root" identifier "given_from" "world" ";"     (* the value is injected only at runtime *)
arises_decl  = identifier "arises_from" "{" id_list "}" ("via" combiner)? ";"
id_list      = identifier ("," identifier)*                   (* >= 1 source; empty => EMPTY_SOURCE *)
combiner     = "identity" | "sum" | "mirror"                  (* runs only on fully living sources;
                                                                  identity requires exactly ONE source *)

(* NO production for:  identifier (":" | "=") literal ";"
   => SVABHAVA_INHERENT (grammatically excluded) *)
```

## What deliberately does NOT exist

- No literal for roots in the source text. Roots receive values **only at runtime** via
  `interp.setRoot('id', value)`. `given_from world` means literally that: the world injects
  it. This keeps the grammar free of svabhāva (Decision B).
- No production `identifier (":"|"=") literal`. A bare self-existent value cannot be
  formulated (decision: exclude svabhāva, do not merely disapprove of it).

## Violation taxonomy (the 7 codes)

| Code | Detected where | Meaning |
|------|----------------|---------|
| `SVABHAVA_INHERENT` | parser (syntactic) | Bare self-existent value: `x: 42` / `x = 42`. The grammar has no production for it. |
| `SVABHAVA_SELF_CAUSED` | parser (syntactic) | `root x;` without `given_from world`, or `given_from <not world>`. A root that does not draw on the world would be self-caused. |
| `EMPTY_SOURCE` | parser (syntactic) | `x arises_from {}`. Nothing arises from nothing. |
| `SVABHAVA_CYCLIC` | checker (semantic) | Cycle in the `arises_from` graph, including the self-loop `a arises_from { a }`. Whatever arises from itself would be self-caused. |
| `UNDEFINED_SOURCE` | checker (semantic) | `x arises_from { y }` where `y` is neither a root nor a dependent node. Every source must be grounded. |
| `DUPLICATE_ROOT` | checker (semantic) | Two `root x`. Every root must be unique. |
| `DUPLICATE_NODE` | checker (semantic) | A name declared twice in any other combination: a dependent node redeclared, or the same name used once as a root and once as a dependent node. A second declaration silently replaced the first, which let a written cycle pass unseen and let a dependent node be evaluated as an ungrounded root. |

In addition the parser returns `SYNTAX` as a fallback for structural malformations that do
not correspond to any of the seven philosophical violations (e.g. two flux blocks, missing
braces). The seven above are the Level 3 core.

## Contract

```js
// Success:
{ ok: true, ast: FluxProgram }

// Rejection:
{ ok: false, code, node, message }   // code ∈ {SVABHAVA_INHERENT, SVABHAVA_SELF_CAUSED,
                                     //          SVABHAVA_CYCLIC, EMPTY_SOURCE,
                                     //          UNDEFINED_SOURCE, DUPLICATE_ROOT,
                                     //          DUPLICATE_NODE, SYNTAX}
```

The entry point `checkFlux(source)` (in `svabhava_checker.js`) chains tokenize → parse →
check and always returns this contract. Tests assert on `code` or `ok`.

## Combinators (only in the interpreter, Phase 2)

`identity | sum | mirror` are evaluated **only on a complete, fully living set of
sources** (Decision C: śūnya is absorbing). If even one source is missing (śūnya), the
dependent node is śūnya — the combinator then never sees incomplete input. `identity`
requires exactly one source (more would mean silently dropping them; the parser rejects
with `SYNTAX`).

**`withdraw()` applies to roots only.** A dependent node cannot cease while its conditions
persist — the fixpoint evaluation would let it arise again immediately. Cessation of a
dependent phenomenon happens through its sources; `withdraw` on a dependent node therefore
throws an error.
