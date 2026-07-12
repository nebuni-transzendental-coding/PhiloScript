// SvabhavaChecker - Semantische Prüfungen für die flux-Sub-Sprache (Nagarjuna / Level-3)
// Der Parser lehnt bereits syntaktisch ab (SVABHAVA_INHERENT, SVABHAVA_SELF_CAUSED,
// EMPTY_SOURCE). Dieser Checker prüft die Graph-Eigenschaften eines gültig geparsten
// flux-Programms und lehnt ab, wenn inherent existence (svabhava) sich auf Graph-Ebene
// einschleicht: Zyklen (Selbst-Ursächlichkeit), undefinierte Quellen oder doppelte Roots.
//
// Vertrag (shared mit flux_parser.js):
//   Erfolg:    { ok: true,  ast }
//   Ablehnung: { ok: false, code, node, message }
//   code (semantisch, diese Datei): SVABHAVA_CYCLIC, UNDEFINED_SOURCE, DUPLICATE_ROOT
//
// Hard claim boundary (wörtlich, siehe nagarjuna/README.md):
//   Level 3 INNERHALB der flux-Sub-Sprache. Der Host (Lexer, Checker, Interpreter = JS)
//   bleibt konstruktiv Level 1 - er ist die eingestandene vertrauenswürdige Grundlage
//   (der 'äußere' Vollzieher; die Erdungs-Caveat, kein Bug). Der Widerspruchstest ist
//   auf flux-Programme begrenzt: inhärente Existenz lässt sich IN FLUX nicht ausdrücken.

class SvabhavaChecker {
    check(ast) {
        if (!ast || ast.type !== 'FluxProgram') {
            return this.reject('SYNTAX', ast, 'Kein flux-Programm zum Prüfen.');
        }

        const roots = [];
        const arises = [];
        for (const d of ast.declarations) {
            if (d.type === 'RootDecl') roots.push(d);
            else if (d.type === 'ArisesDecl') arises.push(d);
        }

        // 1) DUPLICATE_ROOT - zwei 'root x'
        const seenRoot = new Set();
        for (const r of roots) {
            if (seenRoot.has(r.id)) {
                return this.reject('DUPLICATE_ROOT', r,
                    "Root '" + r.id + "' ist mehrfach deklariert. Jede Wurzel muss eindeutig sein.");
            }
            seenRoot.add(r.id);
        }

        // deklarierte Knoten = Roots + abhängige Knoten
        const declared = new Set();
        for (const r of roots) declared.add(r.id);
        for (const a of arises) declared.add(a.id);

        // 2) UNDEFINED_SOURCE - Quelle ist weder Root noch abhängiger Knoten
        for (const a of arises) {
            for (const s of a.sources) {
                if (!declared.has(s)) {
                    return this.reject('UNDEFINED_SOURCE', a,
                        "'" + a.id + "' entsteht aus '" + s + "', das weder als root noch als " +
                        "abhängiger Knoten deklariert ist. Jede Quelle muss geerdet sein.");
                }
            }
        }

        // 3) SVABHAVA_CYCLIC - Zyklus im Entstehungs-Graphen (inkl. Selbst-Schleife a<-a)
        const adj = {};
        for (const a of arises) adj[a.id] = a.sources.slice();
        const color = {}; // 0 = weiß, 1 = grau, 2 = schwarz
        for (const id of Object.keys(adj)) color[id] = 0; // alle Knoten anfangs weiß
        let cyclic = null;

        const dfs = (u, path) => {
            color[u] = 1;
            const here = path.concat([u]);
            for (const v of (adj[u] || [])) {
                if (v === u) { cyclic = { id: u, path: here.concat([u]) }; return true; }
                if (!(v in color)) continue; // Root (oder undefiniert) hat keine ausgehenden Kanten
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
                "Zyklus erkannt: " + cyclic.path.join(' -> ') + ". Ein Knoten, der (direkt oder " +
                "transitiv) aus sich selbst entsteht, wäre selbst-ursächlich (svabhava).");
        }

        return { ok: true, ast: ast };
    }

    reject(code, node, message) {
        return { ok: false, code: code, node: node, message: message };
    }
}

// checkFlux - Komfort-Einstieg: tokenize -> parse -> check.
// Im Browser: PhiloScriptLexer und FluxParser sind als <script>-Globals vorhanden,
//   also genügt checkFlux(source).
// In Node (CommonJS, z.B. temporärer Verify): Lexer/Parser explizit übergeben.
// Liefert immer den Vertrag { ok, code?, node?, message?, ast? }.
function checkFlux(source, LexerCtor, ParserCtor) {
    const L = LexerCtor || (typeof PhiloScriptLexer !== 'undefined' ? PhiloScriptLexer : null);
    const P = ParserCtor || (typeof FluxParser !== 'undefined' ? FluxParser : null);

    if (!L) return { ok: false, code: 'SYNTAX', node: null, message: 'PhiloScriptLexer nicht verfügbar.' };
    if (!P) return { ok: false, code: 'SYNTAX', node: null, message: 'FluxParser nicht verfügbar.' };

    let tokens;
    try {
        tokens = new L().tokenize(source);
    } catch (e) {
        return { ok: false, code: 'SYNTAX', node: null, message: 'Lexing fehlgeschlagen: ' + e.message };
    }

    const parsed = new P(tokens).parse();
    if (!parsed.ok) return parsed;          // syntaktische Verletzung aus flux_parser.js

    return new SvabhavaChecker().check(parsed.ast); // semantische Prüfung
}

// Export für Browser (globale Klasse/Funktion) und Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SvabhavaChecker: SvabhavaChecker, checkFlux: checkFlux };
}
