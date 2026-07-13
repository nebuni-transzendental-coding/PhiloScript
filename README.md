# PhiloScript

**A philosophical programming language that thinks differently.**

PhiloScript is the first programming language with philosophy as native constructs—not as metaphors, but as executable code. Born from Ubuntu philosophy, Nietzschean will-to-power, Buddhist interdependence, and Licklider's 1960 vision of human-computer symbiosis.

> **New here? Read [METHOD.md](./METHOD.md) first.** It explains the one idea that makes this
> project more than themed naming: *"make illegal states unrepresentable" can carry
> metaphysical content.* Two sub-languages prove it — in two different dimensions.

---

## Status: Prototype (v0.1-test)

**Tests:** 52/52 passing ✅ (`npm test`) | **Enforced instances:** 2 (`flux`, `transform`) — two dimensions | **Method:** [METHOD.md](./METHOD.md) | **Roadmap:** [ROADMAP.md](./ROADMAP.md)

**What This Means:**
- ✅ **Fully Tested:** 100% test pass rate (Lexer, Parser, Transpiler, Integration)
- ✅ **Functional:** Complete pipeline works (Source → JS execution)
- ✅ **Research-Ready:** Suitable for papers, proof-of-concepts, teaching
- ⚠️ **Not Production-Ready:** Missing advanced features, limited error handling

---

## What Actually Works

Based on comprehensive testing (see [TEST_REPORT.md](./TEST_REPORT.md)):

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

**Honest Assessment:** ~55% complete (95% concept, 60% implementation, 30% documentation)

---

## Quick Start

### Minimal Working Example

**PhiloScript:**
```philoscript
ubuntu_entity TestSystem { value: 42; }
```

**Try It Yourself:**
1. Open `tests/lexer.test.html` in browser to see tests running
2. Open `poc/interactive_demo.html` for interactive demo
3. Check [TEST_REPORT.md](./TEST_REPORT.md) for detailed results

---

## Documentation Navigation

| Document | Purpose |
|----------|---------|
| **[TEST_REPORT.md](./TEST_REPORT.md)** | Complete test results, what works |
| **[research/](./research/)** | Academic context (Licklider, compiler theory) |
| **[ARCHIVE_2025_GENESIS/](./ARCHIVE_2025_GENESIS/)** | Historical concept notes & philosophy |

---

## Who Should Use PhiloScript?

### ✅ Perfect For
- Academic research and papers
- Proof-of-concepts and demonstrations
- Teaching language design and philosophy
- Exploring philosophical computing
- ecosystem integration

### ❌ Not (Yet) For
- Production systems
- Performance-critical applications
- Security-sensitive contexts
- Complex programs

---

## Getting Started

### Prerequisites
- Modern browser (ES6+ support) OR Node.js v14+
- Text editor
- No build or installation needed!

### Run Tests
```bash
# Node (headless, all 40 cases: host 20 + flux svabhāva 13 + flux interpreter 7):
npm test

# Or open the visual harnesses in a browser (same test cases, from tests/cases/):
tests/lexer.test.html
tests/parser.test.html
tests/transpiler.test.html
tests/integration.test.html
nagarjuna/tests/svabhava.test.html      # the flux Level-3 must-reject suite
nagarjuna/tests/interpreter.test.html
```

### Interactive Demo
```bash
# Open in browser:
poc/interactive_demo.html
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
- `src/lexer.js` (431 lines)
- `src/parser.js` (789 lines)
- `src/transpiler.js` (450 lines)
- `nagarjuna/` — the enforced `flux` sub-language (Level 3 within flux, data-graph dimension):
  own parser, svabhāva checker, interpreter, tests, and demo. See [`nagarjuna/README.md`](./nagarjuna/README.md).
- `nietzsche/` — the enforced `transform` sub-language (Level 3 within transform, control-flow
  dimension): own parser, dichotomy checker, tests. See [`nietzsche/README.md`](./nietzsche/README.md).

**Performance:** <5ms for typical programs

---

## Testing Results

**100% Pass Rate:**
- Lexer: 8/8 tests ✅
- Parser: 5/5 tests ✅
- Transpiler: 4/4 tests ✅
- Integration: 3/3 tests ✅
- flux sub-language: svabhāva 12/12 ✅ · interpreter 6/6 ✅ · regression 18/18 ✅ (`nagarjuna/tests/`)

See [TEST_REPORT.md](./TEST_REPORT.md) for detailed analysis.

---

## Project Context

PhiloScript is project **PhiloScript** within the research series—exploring philosophy, AI, and human-computer symbiosis.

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
**January 2026 (Weeks 1-2):** Complete implementation, 100% test pass rate, documentation
**January 2026 (Week 3-4):** Git setup, i18n, privacy cleanup
**Next:** Extended operators, nested constructs, better errors

---

## Resources

- [research/licklider_1960_theory.md](./research/licklider_1960_theory.md) - Historical context
- [research/compiler_crashkurs.md](./research/compiler_crashkurs.md) - Compiler fundamentals
- [research/philoscript_autonomy_safeguards.md](./research/philoscript_autonomy_safeguards.md) - Safety principles
- [ARCHIVE_2025_GENESIS/](./ARCHIVE_2025_GENESIS/) - Historical concept notes and philosophy

---

## Current Maturity Assessment

| Aspect | Status | Evidence |
|--------|--------|----------|
| Concept | 95% ✅ | Well-defined philosophy |
| Design | 85% ✅ | Core constructs clear |
| Implementation | 60% ⚠️ | Code works, features missing |
| Testing | 40% ⚠️ | Good basic tests, needs expansion |
| Documentation | 30% ⚠️ | Test reports exist, user guides minimal |
| Production | 25% ❌ | Technically functional, not hardened |

**Overall:** ~55% complete and growing

---

**"I am because we are." — Ubuntu Principle**

*A programming language that remembers philosophy is not decoration—it's the foundation.*

Version 0.1-test | Last Updated: 2026-01-30 | Status: Prototype
