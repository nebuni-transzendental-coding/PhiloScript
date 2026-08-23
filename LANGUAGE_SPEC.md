# PhiloScript Language Specification (v0.1)

**Formal language definition and grammar**

This specification documents PhiloScript v0.1-test, derived from the actual implementation in `src/lexer.js`, `src/parser.js`, and `src/transpiler.js`.

---

## Lexical Grammar

### Keywords (11 total)

```
ubuntu_entity          will_to_transform      overcome
remain                 transcend              cosmic_sync
when                   eternal_recurrence     symbiotic_consciousness
transient              depends_on             emerges_from
```

### Token Types

| Category | Tokens |
|----------|--------|
| **Keywords** | 11 (listed above) |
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
- Exactly one branch executes (implementation-dependent choice)
- Encodes Nietzschean will-to-power logic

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

The host language reserves 11 keywords. The `flux` sub-language (Nagarjuna) adds 6 more
(see `nagarjuna/grammar.md` for its grammar). None can be used as identifiers:

```
(* Host language *)
ubuntu_entity, will_to_transform, overcome, remain, transcend,
cosmic_sync, when, eternal_recurrence, symbiotic_consciousness,
transient, depends_on, emerges_from, true, false

(* flux sub-language (Nagarjuna) *)
flux, root, arises_from, given_from, via, world
```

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

**Becomes:**
```javascript
const System = new UbuntuCollective();
System.members.add({ name: "Test", value: 42 });
```

### Will-to-Transform → JavaScript
```philoscript
will_to_transform(x) {
    overcome: f();
    remain: g();
    transcend: h();
}
```

**Becomes:**
```javascript
if (/* overcome chosen */) {
    f();
} else if (/* remain chosen */) {
    g();
} else {
    h();
}
```

(Choice mechanism determined at runtime by philosophical evaluator)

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

## Performance Characteristics

```
Lexer:         O(n) where n = input length
               Typical: <1ms for 500-char input

Parser:        O(m) where m = token count
               Typical: <1ms for 50 tokens

Transpiler:    O(p) where p = AST nodes
               Typical: <1ms for 5 nodes

Full Pipeline: <5ms end-to-end for typical programs
```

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

**Version:** 0.1
**Completeness:** ~70%
**Last Updated:** 2026-01-29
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

Version 0.1-test | Last Updated: 2026-01-29 | Status: Specification Phase
