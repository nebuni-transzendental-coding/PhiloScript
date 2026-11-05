// DichotomyChecker - semantic checks for the transform sub-language (Nietzsche / Level 3)
// The parser already rejects on syntax (BINARY_BRANCH, DOGMATIC_BRANCH, EMPTY_DECISION,
// UNAFFIRMED_TRANSCEND). This checker inspects the role properties of a successfully
// parsed transform program and rejects when the dichotomy creeps back in at the role
// level: wrong or duplicated branch roles, or duplicate decision names.
//
// Contract (shared with transform_parser.js):
//   Success:   { ok: true,  ast }
//   Rejection: { ok: false, code, node, message }
//   code (semantic, this file): WRONG_BRANCHES, DUPLICATE_DECISION
//
// Hard claim boundary (verbatim, see nietzsche/grammar.md):
//   Level 3 WITHIN the transform sub-language. The host (lexer, checker, interpreter = JS)
//   remains constructively Level 1 - the admitted trusted base. The contradiction test is
//   scoped to transform programs: a two-armed decision cannot be expressed IN TRANSFORM.
//   (Narrowed 2026-11-05 from "binary deciding": roles are checked, outcomes are not, so a
//   yes/no decision in three arms passes. See the "Boundary" case in dichotomy_cases.js.)

class DichotomyChecker {
    check(ast) {
        if (!ast || ast.type !== 'TransformProgram') {
            return this.reject('SYNTAX', ast, 'No transform program to check.');
        }

        // 1) DUPLICATE_DECISION - two 'facing x' with the same name
        const seen = new Set();
        for (const d of ast.decisions) {
            if (seen.has(d.id)) {
                return this.reject('DUPLICATE_DECISION', d,
                    "Decision '" + d.id + "' is declared more than once. Every named decision " +
                    "must be unique.");
            }
            seen.add(d.id);
        }

        // 2) WRONG_BRANCHES - exactly {overcome, remain, transcend}, each once, in order.
        // The parser has already ensured there are exactly three branches; here we check
        // role identity. Otherwise a dichotomy could disguise itself as "overcome, remain,
        // remain" (three branches, but only two real ways out).
        const expected = ['overcome', 'remain', 'transcend'];
        for (const d of ast.decisions) {
            const roles = d.branches.map(b => b.role);
            const ok = roles.length === 3 &&
                       roles[0] === expected[0] &&
                       roles[1] === expected[1] &&
                       roles[2] === expected[2];
            if (!ok) {
                return this.reject('WRONG_BRANCHES', d,
                    "Decision '" + d.id + "' has branches [" + roles.join(', ') + "], expected " +
                    "[overcome, remain, transcend] (each role exactly once, in this order). " +
                    "A disguised dichotomy (e.g. one role twice, one missing) is not a genuine " +
                    "three-way decision.");
            }
        }

        return { ok: true, ast: ast };
    }

    reject(code, node, message) {
        return { ok: false, code: code, node: node, message: message };
    }
}

// checkTransform - convenience entry point: tokenize -> parse -> check.
// In the browser: PhiloScriptLexer and TransformParser exist as <script> globals,
//   so checkTransform(source) is enough.
// In Node (CommonJS): pass lexer/parser explicitly.
// Always returns the contract { ok, code?, node?, message?, ast? }.
function checkTransform(source, LexerCtor, ParserCtor) {
    const L = LexerCtor || (typeof PhiloScriptLexer !== 'undefined' ? PhiloScriptLexer : null);
    const P = ParserCtor || (typeof TransformParser !== 'undefined' ? TransformParser : null);

    if (!L) return { ok: false, code: 'SYNTAX', node: null, message: 'PhiloScriptLexer not available.' };
    if (!P) return { ok: false, code: 'SYNTAX', node: null, message: 'TransformParser not available.' };

    let tokens;
    try {
        tokens = new L().tokenize(source);
    } catch (e) {
        return { ok: false, code: 'SYNTAX', node: null, message: 'Lexing failed: ' + e.message };
    }

    const parsed = new P(tokens).parse();
    if (!parsed.ok) return parsed;          // syntactic violation from transform_parser.js

    return new DichotomyChecker().check(parsed.ast); // semantic check
}

// Export for the browser (global class/function) and Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { DichotomyChecker: DichotomyChecker, checkTransform: checkTransform };
}
