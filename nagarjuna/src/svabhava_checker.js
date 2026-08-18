// SvabhavaChecker - semantic checks for the flux sub-language (Nagarjuna / Level 3)
// The parser already rejects on syntax (SVABHAVA_INHERENT, SVABHAVA_SELF_CAUSED,
// EMPTY_SOURCE). This checker inspects the graph properties of a successfully parsed
// flux program and rejects when inherent existence (svabhava) creeps back in at the
// graph level: cycles (self-causation), undefined sources, duplicate roots, or a
// name declared twice.
//
// Contract (shared with flux_parser.js):
//   Success:   { ok: true,  ast }
//   Rejection: { ok: false, code, node, message }
//   code (semantic, this file): SVABHAVA_CYCLIC, UNDEFINED_SOURCE, DUPLICATE_ROOT,
//                               DUPLICATE_NODE
//
// Hard claim boundary (verbatim, see nagarjuna/README.md):
//   Level 3 WITHIN the flux sub-language. The host (lexer, checker, interpreter = JS)
//   remains constructively Level 1 - it is the admitted trusted base (the 'outer'
//   executor; the grounding caveat, not a bug). The contradiction test is scoped to
//   flux programs: inherent existence cannot be expressed IN FLUX.

class SvabhavaChecker {
    check(ast) {
        if (!ast || ast.type !== 'FluxProgram') {
            return this.reject('SYNTAX', ast, 'No flux program to check.');
        }

        // 1) DUPLICATE_ROOT / DUPLICATE_NODE - every name is declared exactly once.
        //
        // This is not bookkeeping, it is what keeps the checks below honest. Both
        // the cycle check and the interpreter read the declarations into a map
        // keyed by name, so a second declaration for a name silently replaced the
        // first. Two ways for svabhava to come back through that door, both
        // accepted before this check existed:
        //   a arises_from { b }; b arises_from { a }; a arises_from { r };
        //     - a written cycle, hidden behind a later harmless redeclaration.
        //   a arises_from { r }; root a given_from world;
        //     - a node written as dependent, evaluated as an ungrounded root that
        //       takes an injected value; the declared condition is dropped.
        const seen = new Map();          // id -> 'root' | 'arises'
        for (const d of ast.declarations) {
            const kind = d.type === 'RootDecl' ? 'root' : 'arises';
            const prev = seen.get(d.id);
            if (prev === 'root' && kind === 'root') {
                return this.reject('DUPLICATE_ROOT', d,
                    "Root '" + d.id + "' is declared more than once. Every root must be unique.");
            }
            if (prev !== undefined) {
                return this.reject('DUPLICATE_NODE', d,
                    "'" + d.id + "' is declared more than once (as " + prev + ", then as " + kind +
                    "). Every name arises exactly once, from exactly one set of conditions. A second " +
                    "declaration would silently replace the first, and what the program states about " +
                    "'" + d.id + "' would no longer be what the graph does.");
            }
            seen.set(d.id, kind);
        }

        const roots = [];
        const arises = [];
        for (const d of ast.declarations) {
            if (d.type === 'RootDecl') roots.push(d);
            else if (d.type === 'ArisesDecl') arises.push(d);
        }

        // declared nodes = roots + dependent nodes
        const declared = new Set();
        for (const r of roots) declared.add(r.id);
        for (const a of arises) declared.add(a.id);

        // 2) UNDEFINED_SOURCE - source is neither a root nor a dependent node
        for (const a of arises) {
            for (const s of a.sources) {
                if (!declared.has(s)) {
                    return this.reject('UNDEFINED_SOURCE', a,
                        "'" + a.id + "' arises from '" + s + "', which is declared neither as a root " +
                        "nor as a dependent node. Every source must be grounded.");
                }
            }
        }

        // 3) SVABHAVA_CYCLIC - cycle in the arising graph (incl. self-loop a<-a)
        const adj = {};
        for (const a of arises) adj[a.id] = a.sources.slice();
        const color = {}; // 0 = white, 1 = grey, 2 = black
        for (const id of Object.keys(adj)) color[id] = 0; // every node starts white
        let cyclic = null;

        const dfs = (u, path) => {
            color[u] = 1;
            const here = path.concat([u]);
            for (const v of (adj[u] || [])) {
                if (v === u) { cyclic = { id: u, path: here.concat([u]) }; return true; }
                if (!(v in color)) continue; // a root (or undefined) has no outgoing edges
                if (color[v] === 1) { cyclic = { id: u, path: here.concat([v]) }; return true; }
                if (color[v] === 0) { if (dfs(v, here)) return true; }
            }
            color[u] = 2;
            return false;
        };

        for (const id of Object.keys(adj)) {
            if (color[id] === 0) { if (dfs(id, [])) break; }
        }
        if (cyclic) {
            return this.reject('SVABHAVA_CYCLIC', { id: cyclic.id, line: null },
                "Cycle detected: " + cyclic.path.join(' -> ') + ". A node that arises (directly or " +
                "transitively) from itself would be self-caused (svabhava).");
        }

        return { ok: true, ast: ast };
    }

    reject(code, node, message) {
        return { ok: false, code: code, node: node, message: message };
    }
}

// checkFlux - convenience entry point: tokenize -> parse -> check.
// In the browser: PhiloScriptLexer and FluxParser exist as <script> globals,
//   so checkFlux(source) is enough.
// In Node (CommonJS, e.g. a throwaway verify): pass lexer/parser explicitly.
// Always returns the contract { ok, code?, node?, message?, ast? }.
function checkFlux(source, LexerCtor, ParserCtor) {
    const L = LexerCtor || (typeof PhiloScriptLexer !== 'undefined' ? PhiloScriptLexer : null);
    const P = ParserCtor || (typeof FluxParser !== 'undefined' ? FluxParser : null);

    if (!L) return { ok: false, code: 'SYNTAX', node: null, message: 'PhiloScriptLexer not available.' };
    if (!P) return { ok: false, code: 'SYNTAX', node: null, message: 'FluxParser not available.' };

    let tokens;
    try {
        tokens = new L().tokenize(source);
    } catch (e) {
        return { ok: false, code: 'SYNTAX', node: null, message: 'Lexing failed: ' + e.message };
    }

    const parsed = new P(tokens).parse();
    if (!parsed.ok) return parsed;          // syntactic violation from flux_parser.js

    return new SvabhavaChecker().check(parsed.ast); // semantic check
}

// Export for the browser (global class/function) and Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SvabhavaChecker: SvabhavaChecker, checkFlux: checkFlux };
}
