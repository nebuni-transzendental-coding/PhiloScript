// SvabhavaChecker - semantic checks for the flux sub-language (Nagarjuna / Level 3)
// The parser already rejects on syntax (SVABHAVA_INHERENT, SVABHAVA_SELF_CAUSED,
// EMPTY_SOURCE). This checker inspects the graph properties of a successfully parsed
// flux program and rejects when inherent existence (svabhava) creeps back in at the
// graph level: cycles (self-causation), undefined sources, or duplicate roots.
//
// Contract (shared with flux_parser.js):
//   Success:   { ok: true,  ast }
//   Rejection: { ok: false, code, node, message }
//   code (semantic, this file): SVABHAVA_CYCLIC, UNDEFINED_SOURCE, DUPLICATE_ROOT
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

        const roots = [];
        const arises = [];
        for (const d of ast.declarations) {
            if (d.type === 'RootDecl') roots.push(d);
            else if (d.type === 'ArisesDecl') arises.push(d);
        }

        // 1) DUPLICATE_ROOT - two 'root x'
        const seenRoot = new Set();
        for (const r of roots) {
            if (seenRoot.has(r.id)) {
                return this.reject('DUPLICATE_ROOT', r,
                    "Root '" + r.id + "' is declared more than once. Every root must be unique.");
            }
            seenRoot.add(r.id);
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
