# PhiloScript Language Specification (v0.1)

**Formal language definition and grammar**

This specification documents PhiloScript v0.1-test, derived from the actual implementation in `src/lexer.js`, `src/parser.js`, and `src/transpiler.js`.

---

## Lexical Grammar

### Keywords (12 host keywords)

Counted from `this.keywords` in `src/lexer.js`: 12 host entries, listed below. The
sub-languages add 6 (`flux`) and 4 (`transform`); `true`/`false` sit in the same map but
lex as BOOLEAN literals, not keywords. See "Reserved Words" for the full tally.

```
ubuntu_entity          will_to_transform      overcome
remain                 transcend              cosmic_sync
when                   eternal_recurrence     symbiotic_consciousness
transient              depends_on             emerges_from
```

### Token Types

| Category | Tokens |
|----------|--------|
| **Keywords** | 12 host (listed above); 22 including both sub-languages |
| **Literals** | NUMBER, STRING, BOOLEAN |
| **Identifiers** | `[a-zA-Z_][a-zA-Z0-9_]*` |
| **Delimiters** | `{` `}` `(` `)` `;` `:` `,` `.` |
| **Operators** | `=` `==` `<` `>` |
| **Comments** | `//` ... (line) or `/* ... */` (block) |
| **Special** | NEWLINE, WHITESPACE, EOF |

### Literal Definitions

```
NUMBER      = integer | float
              integer = [0-9]+
              float = [0-9]+ "." [0-9]+

STRING      = '"' chars '"' | "'" chars "'"
              chars = (character | escape_seq)*
              escape_seq = "\n" | "\t" | "\r" | "\\" | "\"" | "'"

BOOLEAN     = "true" | "false"

IDENTIFIER  = [a-zA-Z_][a-zA-Z0-9_]*
```

---

## Syntax Grammar (EBNF)

```ebnf
(* Top-level program *)
program             = statement*

(* Statements *)
statement           = ubuntu_entity
                    | will_to_transform
                    | comment

comment             = "//" .* newline
                    | "/*" .* "*/"

(* Ubuntu Entity: Core collective construct *)
ubuntu_entity       = "ubuntu_entity" identifier "{" property* "}"

property            = identifier ":" value ";"

value               = number_literal
                    | string_literal
                    | boolean_literal
                    | identifier
                    | philosophical_expression

(* Philosophical Expressions *)
philosophical_expr  = depends_on_expr
                    | emerges_from_expr

depends_on_expr     = "depends_on" "(" identifier ")"

emerges_from_expr   = "emerges_from" "(" identifier ")"

(* Will-to-Transform: Three-way decision *)
will_to_transform   = "will_to_transform" "(" condition ")"
                      "{" overcome_branch remain_branch transcend_branch "}"

condition           = identifier | string_literal | expression

overcome_branch     = "overcome" ":" statement*

remain_branch       = "remain" ":" statement*

transcend_branch    = "transcend" ":" statement*

(* Statements within branches *)
statement_in_branch = function_call | assignment

function_call       = identifier "(" arguments? ")" ";"

arguments           = value ("," value)*

assignment          = identifier "=" value ";"

expression          = value relational_op value

relational_op       = "==" | "<" | ">"

(* CosmicSync: Temporal construct *)
cosmic_sync         = "cosmic_sync" identifier "{" when_clause* "}"

when_clause         = "when" expression "{" statement* "}"

(* Terminals *)
number_literal      = NUMBER
string_literal      = STRING
boolean_literal     = BOOLEAN
identifier          = IDENTIFIER
```

---

## Semantic Rules

### Ubuntu Entity Semantics

```
ubuntu_entity Name {
    property1: value1;
    property2: value2;
}
```

**Semantics:**
- Creates a collective entity named `Name`
- Properties define the entity's attributes
- Each property has a value (literal or expression)
- Entity is marked with philosophical metadata: "ubuntu principle"
- Dependency relationships tracked at runtime

### Will-to-Transform Semantics

```
will_to_transform(condition) {
    overcome: statements...
    remain: statements...
    transcend: statements...
}
```

**Semantics:**
- Three-way decision structure (not binary if/else)
- `overcome`: Surpass the limitation through creative transformation
- `remain`: Work with the tension, embrace paradox
- `transcend`: Create entirely new dimension beyond the dichotomy
- **All three branches execute.** The transpiler wraps each branch body in a closure and
  registers it on a `WillToTransformEngine` (`.overcome()`, `.remain()`, `.transcend()`).
  `execute()` then calls every registered branch in source order — overcome, remain,
  transcend — and collects the return values in a `perspectives` object, which
  `synthesizeResults()` returns. There is no condition test and no branch selection: the
  `condition` given to `will_to_transform(...)` is logged and passed through, never
  evaluated. See `src/transpiler.js`, `WillToTransformEngine.execute()`.
- A branch is skipped only if it was never declared; a declared branch always runs
- Encodes Nietzschean will-to-power logic *by naming*, not by enforcement: the host is a
  Level-1 descriptive prototype (see `README.md`). The three-way form is what the syntax
  requires; the runtime does not choose between the three. The enforced three-way decision
  lives in the `transform` sub-language (Nietzsche), not here

### Philosophical Operators

```
depends_on(entity)      // "A exists because B exists"
emerges_from(source)    // "A arises from B's interaction"
```

**Semantics:**
- `depends_on`: Declares explicit dependency relationship
- `emerges_from`: Declares that value emerges from process
- Both are relational operators (not assignments)
- Tracked in collective model

---

## Type System (Current)

**Note:** PhiloScript v0.1 uses dynamic typing. Static type system planned for v0.2+.

```
All values are dynamically typed:

- number: IEEE 754 floating-point (parsed as float or int)
- string: UTF-8 text (quoted, with escape sequences)
- boolean: true | false
- identifier: Reference to entity or function
- expression: Evaluated at runtime
```

---

## Operator Precedence & Associativity

```
Current (Limited Operators):

Precedence (highest to lowest):
1. () [] .            (primary, grouping)
2. function_call()    (invocation)
3. == < >             (comparison)
4. = (assignment)     (lowest)

Associativity: Left-to-right for binary ops
```

**Note:** Arithmetic operators (+, -, *, /) NOT YET SUPPORTED. Planned for v0.2.

---

## Reserved Words

The host language reserves 12 keywords. The `flux` sub-language (Nagarjuna) adds 6 more and
the `transform` sub-language (Nietzsche) 4 more — 22 in total (see `nagarjuna/grammar.md`
and `nietzsche/grammar.md` for their grammars). `overcome`, `remain` and `transcend` are
host keywords that `transform` reuses; they are counted once, with the host. `true` and
`false` are recognised in the same lookup table but lex as BOOLEAN literals, so they are not
counted as keywords. None of these can be used as identifiers:

```
(* Host language *)
ubuntu_entity, will_to_transform, overcome, remain, transcend,
cosmic_sync, when, eternal_recurrence, symbiotic_consciousness,
transient, depends_on, emerges_from, true, false

(* flux sub-language (Nagarjuna) *)
flux, root, arises_from, given_from, via, world

(* transform sub-language (Nietzsche) *)
transform, facing, against, affirm_eternal
```

All counts in this section are taken from `this.keywords` in `src/lexer.js`:
`Object.keys(lexer.keywords).length` is 24, of which 2 (`true`, `false`) map to BOOLEAN.

---

## Sub-Language: `flux` (Nagarjuna)

`flux` is a separate, strictly-enforced sub-language (directory `nagarjuna/`) that shares the
host lexer but has its **own parser, checker, and interpreter**. Its grammar makes inherent
existence (svabhāva) structurally unrepresentable — the opposite philosophy is *rejected by the
system*, not merely discouraged. The full grammar and the 6-code violation taxonomy live in
`nagarjuna/grammar.md` (single source of truth); proof suite: `nagarjuna/tests/svabhava.test.html`.

> Hard claim boundary: Level 3 **within `flux`**. The host (lexer, checker, interpreter = JS)
> remains Level 1 by construction — the trusted computing base, not a bug.

---

## Lexical Scoping (Current)

```
- Global scope: All entities visible everywhere
- No block scope: Properties visible globally after declaration
- No function scope: Functions called globally
```

**Note:** Scoping rules will be formalized in v0.2.

---

## Concrete Examples

### Example 1: Simple Ubuntu Entity

```philoscript
ubuntu_entity MySys { value: 42; }
```

**Tokens:** `UBUNTU_ENTITY | IDENTIFIER(MySys) | LBRACE | IDENTIFIER(value) | COLON | NUMBER(42) | SEMICOLON | RBRACE | EOF`

**AST Node:**
```javascript
{
  type: "UbuntuEntity",
  name: "MySys",
  properties: [{
    key: "value",
    value: { type: "NumberLiteral", value: 42 }
  }]
}
```

### Example 2: Philosophical Operators

```philoscript
ubuntu_entity Mind {
    exists: depends_on(consciousness);
    wisdom: emerges_from(experience);
}
```

**Parsed as:** Two properties, each with a philosophical expression value.

### Example 3: Will-to-Transform

```philoscript
will_to_transform(problem) {
    overcome: solve_creatively();
    remain: accept_tension();
    transcend: redefine_problem();
}
```

**AST Node:**
```javascript
{
  type: "WillToTransform",
  condition: { type: "Identifier", name: "problem" },
  branches: {
    overcome: [ /* function call */ ],
    remain: [ /* function call */ ],
    transcend: [ /* function call */ ]
  }
}
```

---

## Implementation Status

### ✅ Fully Implemented
- Lexical analysis (tokenization)
- Ubuntu entity parsing
- Will-to-transform branching
- Philosophical operators (depends_on, emerges_from)
- Basic expression parsing
- Comment handling
- String/number/boolean literals
- Transpilation to JavaScript

### ⚠️ Partially Implemented
- Cosmic sync (parsing only, no semantics)
- Error recovery (basic synchronization)
- Runtime dependency checking (declaration only)

### ❌ Not Yet Implemented
- Arithmetic operators (+, -, *, /)
- Logical operators (&&, ||, !)
- Comparison chains (a < b < c)
- Nested constructs (entity within entity)
- Arrays and maps
- Functions with parameters
- Loops and iteration
- String interpolation
- Type annotations
- Module system
- Error messages (improved)
- Actual cosmic synchronization

---

## Transpilation Rules

### Ubuntu Entity → JavaScript
```philoscript
ubuntu_entity System {
    name: "Test";
    value: 42;
}
```

**Becomes** — actual transpiler output for the program above (generated header and footer
omitted; trailing whitespace on blank lines stripped):
```javascript
// Ubuntu Entity: "System"
// Philosophical Principle: I am because we are
class System {
  constructor() {
    // Ubuntu principle: existence through the collective
    ubuntuCollective.acknowledge(this);
    this._properties = {};
    this._philosophical = {
      principle: "ubuntu",
      meaning: "I am because we are",
      collective: true
    };
    this.name = "Test";
    this.value = 42;
  }

  // Ubuntu methods
  exists() {
    return ubuntuCollective.exists(this);
  }

  through(others) {
    console.log(`${this.constructor.name} exists through:`, others);
    return `I am because we are: ${JSON.stringify(others)}`;
  }
}

let system_1 = new System();
console.log('🔮 Ubuntu Entity created:', system_1.constructor.name);
```

The instance suffix (`_1`) is `instanceCounter`, incremented once per `transpile()` call so
repeated runs do not collide.

### Will-to-Transform → JavaScript
```philoscript
will_to_transform(x) {
    overcome: f();
    remain: g();
    transcend: h();
}
```

**Becomes** — actual transpiler output for the program above (generated header and footer
omitted; trailing whitespace on blank lines stripped):
```javascript
// Will-to-Transform: Nietzschean decision logic
// Condition: {"type":"Identifier","name":"x"}
function willToTransform_x(condition) {
  console.log("🔥 Will-to-Transform activated for:", condition);

  const willEngine = new WillToTransformEngine(condition);

  // OVERCOME Branch
  // Overcoming - transcend the present situation through creative will
  willEngine.overcome(() => {
    console.log('  Executing: f');
    f();
    return "overcome path completed";
  });

  // REMAIN Branch
  // Remaining - accept the tension and use it as a creative force
  willEngine.remain(() => {
    console.log('  Executing: g');
    g();
    return "remain path completed";
  });

  // TRANSCEND Branch
  // Self-overcoming - create an entirely new dimension beyond the dichotomy
  willEngine.transcend(() => {
    console.log('  Executing: h');
    h();
    return "transcend path completed";
  });

  // Execute philosophical decision
  return willEngine.execute();
}

// Test the Will-to-Transform
const result = willToTransform_x("x");
console.log('🎯 Will-to-Transform Result:', result);
```

There is no `if`/`else if`/`else` and no choice mechanism. `execute()` runs `f()`, `g()` and
`h()` — in that order — and returns
`{ condition, perspectives: { overcome, remain, transcend }, synthesis }`. Earlier revisions
of this document showed mutually exclusive branches here; the implementation has never done
that.

---

## Error Handling Specification

### Syntax Errors
- Reported with line/column information
- Token type expected vs. received
- Error recovery via synchronization to next statement

### Runtime Errors
- Type mismatches detected at execution
- In the **host**: undefined identifiers generate warnings (no enforcement)
- In the **`flux` sub-language**: missing/illicit dependencies and inherent existence are
  **rejected** by the svabhāva checker with typed codes (see `nagarjuna/grammar.md`). Enforcement
  exists in flux; the host remains descriptive (Level 1).

**Not present in the host language:** error messages carrying source context, suggested
fixes, or stack traces. Host errors are bare. The typed rejection codes of the two
sub-languages are the exception, and they are the point — see `nagarjuna/grammar.md` and
`nietzsche/grammar.md`.

---

## Complexity

```
Lexer:         O(n) where n = input length
Parser:        O(m) where m = token count
Transpiler:    O(p) where p = AST nodes

Full Pipeline: O(n+m+p)
```

These bounds are read off the implementation. No timings are stated: the repo
contains no benchmark and no timing harness, so there is nothing to report.

---

## Compatibility Notes

### Browser Support
- ✅ Chrome, Firefox, Safari, Edge (ES6+)
- ✅ Node.js — run on 20 (CI) and 24 (locally); `package.json` declares `>=14` as an
  assumption, not a measurement
- ⚠️ Older browsers (ES5): Not supported

### Transpilation Target
- **Target Language:** JavaScript (ES6+)
- **Target Runtime:** Any JavaScript engine
- **Dependencies:** None (pure JavaScript)

---

## Formal Specification Status

**Version:** 0.1-test
**Last Updated:** 2026-09-05
**Next Version:** 0.2 (planned)

**What's Missing from Formal Spec:**
- Type system rules (planned)
- Module system grammar (planned)
- Error handling specification (planned)
- Memory model (planned)
- Concurrency model (planned)

---

## Reference

**Grammar Source:** `src/parser.js` (lines 1-500)
**Tokens Source:** `src/lexer.js` (lines 1-350)
**Transpilation Rules:** `src/transpiler.js` (lines 1-400)

**See Also:**
- [PHILOSOPHY.md](./PHILOSOPHY.md) - Semantic meaning
- [METHOD.md](./METHOD.md) - The demonstrated method
- [README.md](./README.md) - Project overview

---

**"Language is the house of being." — Martin Heidegger**

*This specification is a blueprint for making philosophy executable.*

Version 0.1-test | Status: Specification Phase
