# PhiloScript Architecture

**Technical system design and component overview**

---

## System Overview

```
Source code (a string)
        ↓
    [LEXER]           (src/lexer.js)
        ↓
  Token Stream
        ↓
    [PARSER]          (src/parser.js)
        ↓
   Abstract Syntax Tree (AST)
        ↓
   [TRANSPILER]       (src/transpiler.js)
        ↓
  JavaScript Code
        ↓
  [JavaScript Engine]
        ↓
    Execution Result
```

There is no file reader and no command-line tool: the pipeline is called from
JavaScript, by the test runners and the browser pages.

**Pipeline Characteristics:**
- Single-pass lexical analysis
- Recursive-descent parsing
- Tree-walking transpilation
- Direct JavaScript generation

> **`flux` sub-language (Nagarjuna):** an *enforced* path (`nagarjuna/`). It reuses the
> shared Lexer and routes through its own `flux_parser.js` → `svabhava_checker.js` (rejects
> inherent existence with typed codes) → `nagarjuna_interpreter.js` (dependent origination with
> absorbing cessation). Level 3 within flux; host remains Level 1 (trusted computing base).
> Enforcement dimension: **data graph**.
>
> **`transform` sub-language (Nietzsche):** a second enforced path (`nietzsche/`), same shape:
> shared Lexer → `transform_parser.js` → `dichotomy_checker.js` (rejects binary deciding with
> typed codes). Level 3 within transform; host remains Level 1. Enforcement dimension:
> **control flow** — the second dimension that turns the approach from a single instance into a
> demonstrated method (see `METHOD.md`).
>
> **Native integration:** `flux` and `transform` are **native top-level
> statements** in the host `parser.js` dispatch. When the parser meets a `flux`/`transform`
> keyword it slices the block's tokens (brace-matched, plus a synthetic EOF) and delegates them
> **verbatim** to the sub-parser + checker — the slice *is* a whole sub-program to them, so the
> sub-parsers/checkers stay byte-for-byte unchanged and remain usable standalone. An accepted
> block becomes a `FluxProgram`/`TransformProgram` host-AST node (embedding the sub-AST) that the
> Transpiler emits as a frozen, Level-3-marked record. An **illegal** sub-structure (a dichotomy,
> a svabhāva cycle, …) is a **hard rejection**: the typed code (`BINARY_BRANCH`, `SVABHAVA_CYCLIC`,
> …) is recorded as a parse error and the pipeline produces no valid JS for that program — the
> rejection *is* the proof, not a warning. A single `.philo` program may now carry
> `ubuntu_entity` + a `flux` block + a `transform` block through one pipeline (regression group
> `native` in `tests/cases/host_cases.js`; browser harness `tests/native.test.html`). The host is
> still Level 1 — it only *dispatches* to the enforced sub-language; the hard claim boundary in
> `METHOD.md` is unchanged.

---

## Module: Lexer (src/lexer.js)

**Responsibility:** Convert raw PhiloScript source into tokens

**Input:** String (PhiloScript source code)
**Output:** Array of Token objects

**Key Components:**
- `PhiloScriptLexer` class
- Token type definitions (43 types: 33 host + 6 flux + 4 transform sub-language)
- Keyword mapping (22 keywords: 12 host + 6 flux + 4 transform sub-language)
  (counted from `this.tokenTypes` / `this.keywords` in `src/lexer.js`;
  the keyword map has 24 entries, 2 of which — `true`/`false` — lex as BOOLEAN literals)
- Character classification utilities

**Algorithm:**
1. Scan input character-by-character
2. Identify token boundaries
3. Classify tokens by type
4. Preserve metadata (line, column, value)
5. Handle comments and whitespace

**Performance:** O(n) where n = input length

**Status:** ✅ Tested within its scope — counts in [README.md](./README.md), "Testing Results"

---

## Module: Parser (src/parser.js)

**Responsibility:** Convert token stream into Abstract Syntax Tree

**Input:** Array of tokens
**Output:** AST with metadata

**Key Components:**
- `PhiloScriptParser` class
- Statement parsers (ubuntu_entity, will_to_transform, cosmic_sync)
- Native sub-language dispatch (flux, transform) — slices block tokens and delegates to the
  enforcing sub-parser + checker
- Expression parsers
- Error recovery mechanism
- Philosophical metadata injection

**Algorithm:**
1. Initialize parser with token stream
2. Parse top-level statements
3. For each statement, call appropriate parser
4. Build AST nodes with line/column tracking
5. Add philosophical metadata to nodes
6. Return complete Program AST

**Key Methods:**
- `parse()` - Main entry point
- `parseUbuntuEntity()` - Parse collective entities
- `parseWillToTransform()` - Parse three-way decisions
- `parseFluxProgram()` / `parseTransformProgram()` - Native sub-language dispatch:
  slice the block, delegate to the enforcing sub-parser + checker, hard-reject on violation
- `sliceBlockTokens()` - Brace-matched token slice for a native sub-block (+ synthetic EOF)
- `resolveDep()` - Resolve a sub-language dependency (browser global, else Node `require`)
- `parseValue()` - Parse literals and expressions
- `parseDependsOnExpression()` - Parse philosophical operators

**Performance:** O(m) where m = token count

**Status:** ✅ Tested within its scope — counts in [README.md](./README.md), "Testing Results"

---

## Module: Transpiler (src/transpiler.js)

**Responsibility:** Convert AST into executable JavaScript

**Input:** AST object
**Output:** JavaScript code string

**Key Components:**
- `PhiloScriptTranspiler` class
- Node visitors (visit methods for each AST node type)
- Utility class generation (UbuntuCollective, WillToTransform, etc.)
- Code generation with proper indentation

**Algorithm:**
1. Generate header (imports, utilities)
2. Walk AST depth-first
3. For each node type, generate corresponding JavaScript
4. Track indentation and output formatting
5. Generate footer (exports if needed)
6. Return complete JavaScript code

**Code Generation Rules:**
- `UbuntuEntity` → UbuntuCollective instance
- `will_to_transform` → a `WillToTransformEngine` with one closure per branch; `execute()` runs all three, it does not select one (see LANGUAGE_SPEC.md, "Will-to-Transform")
- `depends_on()` → Method call on collective
- `emerges_from()` → Method call on collective
- Properties → Object literal assignments

**Performance:** O(p) where p = AST node count

**Status:** ✅ Tested within its scope — counts in [README.md](./README.md), "Testing Results"

---

## Data Structures

### Token Object
```javascript
{
  type: "UBUNTU_ENTITY",      // Token type
  value: "ubuntu_entity",     // Literal text
  line: 1,                    // Source line
  column: 1,                  // Source column
  isKeyword: true
}
```

> **Correction (2026-10-08).** This example used to show a `metadata` object with
> `philosophicalWeight: "high"`. No token has ever carried one; the shape above is what
> `new PhiloScriptLexer().tokenize('ubuntu_entity A { x: 1; }')[0]` returns.

### AST Node (ubuntu_entity)
```javascript
{
  type: "UbuntuEntity",
  name: "MyEntity",
  properties: [
    {
      type: "Property",
      key: "wisdom",
      value: {
        type: "NumberLiteral",
        value: 0.7
      }
    }
  ],
  philosophical: {
    principle: "ubuntu",
    meaning: "I am because we are"
  },
  location: {
    line: 1,
    column: 1
  }
}
```

### AST Node (will_to_transform)
```javascript
{
  type: "WillToTransform",
  condition: {
    type: "Identifier",
    name: "dilemma"
  },
  branches: {
    overcome: [ /* statements */ ],
    remain: [ /* statements */ ],
    transcend: [ /* statements */ ]
  },
  philosophical: {
    principle: "will-to-power",
    meaning: "Nietzschean overcoming of binary logic"
  }
}
```

---

## Design Decisions

### 1. Single-Pass Pipeline
**Decision:** Lexer → Parser → Transpiler (no intermediate optimization pass)
**Rationale:** Simplicity, directness, educational value
**Trade-off:** Slightly less optimized code, but faster implementation

### 2. Direct JavaScript Transpilation
**Decision:** Generate JavaScript, not lower-level intermediate code
**Rationale:** Portable, usable in any JavaScript environment
**Trade-off:** Tied to JavaScript semantics and performance

### 3. ~~Tree-Walking Interpreter~~ No interpreter for the host
**Decision:** Transpile to JavaScript rather than interpret directly
**Rationale:** Leverage JavaScript runtime, delegate optimizations to V8/SpiderMonkey
**Trade-off:** Less control over execution, less introspection possible

### 4. Recursive-Descent Parser
**Decision:** Hand-written recursive-descent parser rather than generated (Yacc/ANTLR)
**Rationale:** Smaller footprint, philosophical metadata injection easier
**Trade-off:** More code, less automated error recovery

### 5. Philosophical Metadata in AST
**Decision:** ~~Embed philosophical meaning in every AST node~~ Attach a `philosophical`
field to the nodes of the named host constructs (`UbuntuEntity`, `WillToTransform` and a
few others) — not to every node.
**Rationale:** Preserve philosophical intent through pipeline, enable philosophical analysis
**Trade-off:** Slightly larger AST, redundant with code structure

> Read with [METHOD.md](./METHOD.md): this field changes nothing about what the program
> does. It is the clearest case of what the project calls *decoration*, and it is kept as
> such — the before-picture against which the two enforced sub-languages are measured.

---

## Error Handling

### Lexer Errors
- Unknown characters marked as UNKNOWN token
- Position tracking for error reporting
- No exceptions thrown (partial tokens preserved)

### Parser Errors
- Expected token mismatch reported
- Error recovery via `synchronize()` method
- Parser attempts to continue to next statement
- Errors collected in metadata

### Runtime Errors
- JavaScript engine handles execution errors
- Type mismatches detected by JavaScript
- Missing methods caught as undefined

**Limitations:** Error messages not user-friendly. ~~(will improve in v0.2)~~

---

## File Organization

```
PhiloScript/
├── src/                  the host: lexer, parser, transpiler
├── tests/
│   ├── cases/            the single source of truth for every case
│   ├── run_node.js       headless runner (npm test)
│   ├── falsify_dispatch.js   the embedding falsifier
│   └── *.test.html       browser harnesses, same cases
├── poc/playground.html   write flux/transform, watch the real checker respond
├── nagarjuna/            the enforced flux sub-language
└── nietzsche/            the enforced transform sub-language
```

No line counts and no file sizes: they are wrong the moment a line is added, and
this section had carried three that no longer matched. What the tree is for is the
shape — where enforcement lives, and that `tests/cases/` feeds both consumers.

---

## Testing Architecture

### Test Harnesses
- Interactive HTML-based test suites
- No external testing framework (pure JavaScript)
- Real-time test execution in browser
- Visual pass/fail indicators

### Test Counts

The counts live in one place — [README.md](./README.md), section "Testing Results", which
states which suite covers what and when it last ran. They are deliberately not repeated here:
two copies of a number are two numbers that can drift apart.

What belongs here is the shape rather than the count: the browser harnesses in `tests/` and the
Node runner both consume `tests/cases/`, so a case added there is picked up by every consumer
without being written down twice. That is the same reason this section points instead of counts.

---

## Complexity

```
Phase         Complexity
────────────────────────
Lexer:        O(n)
Parser:       O(m)
Transpiler:   O(p)
────────────────────────
Total:        O(n+m+p)
```

These bounds are read off the implementation. No timings are stated: the repo
contains no benchmark and no timing harness, so there is nothing to report.

### Memory Usage
- Lexer: O(n) for token array
- Parser: O(h) for AST height + recursion stack
- Transpiler: O(p) for code string

---

## Future Architecture Improvements

None are planned. This is a research artifact, and the host language is deliberately not
being developed into a usable one ([METHOD.md](./METHOD.md), "What this method is NOT").

<details>
<summary>Withdrawn roadmap (struck 2026-10-08, kept for the record)</summary>

An earlier version listed three phases of future work. It is withdrawn because it
described a product this repository is not, and because two of its items —
"cosmic synchronization runtime" and "symbiotic consciousness mode" — promised exactly
the kind of named-but-empty construct the project exists to tell apart from an enforced
one.

- ~~Phase 2 (v0.2): optimization pass, better error messages, module system, type
  annotations, improved error recovery~~
- ~~Phase 3 (v0.3): CLI tool, REPL, source maps, incremental compilation, VSCode
  extension~~
- ~~Phase 4+ (v0.4+): full compiler, JIT compilation to native code, philosophical
  optimization (prefer transcend branches), cosmic synchronization runtime, symbiotic
  consciousness mode~~

</details>

---

## Dependencies

**Runtime Dependencies:** None
**Build Dependencies:** None
**Test Dependencies:** None

Pure JavaScript implementation with no external libraries.

---

## Known Limitations

1. **No nested constructs** - Can't define ubuntu_entity within ubuntu_entity
2. **No arithmetic operators** - Only literal numbers, no +, -, *, /
3. **No type system** - Everything is dynamically typed
4. **No scoping** - All entities global
5. **No modules** - Single-file programs only
6. **Limited error messages** - Could be more helpful
7. **No introspection** - Can't reflect on generated code
8. **No optimization** - Direct code generation, no passes

---

## Integration Points

### Input Sources
- A source string passed from JavaScript (the Node test runner, the browser harnesses)
- The text field of `poc/playground.html`
- ~~File system (read .philo files)~~ — there is no file reader
- ~~Clipboard (paste and transpile)~~ — only in the sense that one can paste into the playground

### Output Targets
- A JavaScript code string (`transpile()`)
- The browser pages (`poc/playground.html`, `nagarjuna/demo.html`, the test harnesses)
- ~~Node.js (command line)~~ — there is no CLI; the modules can be `require`d from Node
- ~~Web pages (embedded)~~ — nothing is packaged for embedding

---

## Philosophical Layer

**Embedded in Every Component:**

**Lexer:** Preserves philosophical keywords as first-class tokens
**Parser:** Injects philosophical metadata into ~~every AST node~~ the nodes of the named host constructs
**Transpiler:** Maps philosophical constructs to JavaScript equivalents
**Pipeline:** Maintains Ubuntu principle: "Nothing exists in isolation"

> **How to read this section (2026-10-08).** Everything listed here is naming. None of it
> changes what a program can say or do, and by the project's own criterion
> ([METHOD.md](./METHOD.md)) that makes it decoration. It is kept on purpose, as the
> before-picture: the host language is what "philosophy in code" looks like when it is
> only named, and `flux` and `transform` are what it looks like when it is enforced.

---

## Contact & References

- [LANGUAGE_SPEC.md](./LANGUAGE_SPEC.md) - Formal grammar
- [PHILOSOPHY.md](./PHILOSOPHY.md) - Philosophical basis
- [METHOD.md](./METHOD.md) - The demonstrated method
- [README.md](./README.md) - Project overview

---

**Version:** 0.1.0 | **Status:** Research artifact | **Last Updated:** 2026-10-08
