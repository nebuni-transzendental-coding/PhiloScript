// DichotomyChecker - Semantische Prüfungen für die transform-Sub-Sprache (Nietzsche / Level-3)
// Der Parser lehnt bereits syntaktisch ab (BINARY_BRANCH, DOGMATIC_BRANCH, EMPTY_DECISION,
// UNAFFIRMED_TRANSCEND). Dieser Checker prüft die Rollen-Eigenschaften eines gültig
// geparsten transform-Programms und lehnt ab, wenn die Dichotomie sich auf Rollen-Ebene
// einschleicht: falsche/dublette Zweigrollen oder doppelte Entscheidungs-Namen.
//
// Vertrag (shared mit transform_parser.js):
//   Erfolg:    { ok: true,  ast }
//   Ablehnung: { ok: false, code, node, message }
//   code (semantisch, diese Datei): WRONG_BRANCHES, DUPLICATE_DECISION
//
// Hard claim boundary (wörtlich, siehe nietzsche/grammar.md):
//   Level 3 INNERHALB der transform-Sub-Sprache. Der Host (Lexer, Checker, Interpreter = JS)
//   bleibt konstruktiv Level 1 - die eingestandene vertrauenswürdige Grundlage. Der
//   Widerspruchstest ist auf transform-Programme begrenzt: binäres Entscheiden lässt sich
//   IN TRANSFORM nicht ausdrücken.

class DichotomyChecker {
    check(ast) {
        if (!ast || ast.type !== 'TransformProgram') {
            return this.reject('SYNTAX', ast, 'Kein transform-Programm zum Prüfen.');
        }

        // 1) DUPLICATE_DECISION - zwei 'facing x' mit demselben Namen
        const seen = new Set();
        for (const d of ast.decisions) {
            if (seen.has(d.id)) {
                return this.reject('DUPLICATE_DECISION', d,
                    "Entscheidung '" + d.id + "' ist mehrfach deklariert. Jede benannte Entscheidung " +
                    "muss eindeutig sein.");
            }
            seen.add(d.id);
        }

        // 2) WRONG_BRANCHES - genau {overcome, remain, transcend}, jede genau einmal, in Reihenfolge.
        // Der Parser hat bereits sichergestellt, dass es exakt drei Zweige sind; hier prüfen wir
        // die Rollen-Identität. Eine Dichotomie könnte sich sonst als "overcome, remain, remain"
        // tarnen (drei Zweige, aber nur zwei echte Wege).
        const expected = ['overcome', 'remain', 'transcend'];
        for (const d of ast.decisions) {
            const roles = d.branches.map(b => b.role);
            const ok = roles.length === 3 &&
                       roles[0] === expected[0] &&
                       roles[1] === expected[1] &&
                       roles[2] === expected[2];
            if (!ok) {
                return this.reject('WRONG_BRANCHES', d,
                    "Entscheidung '" + d.id + "' hat die Zweige [" + roles.join(', ') + "], erwartet " +
                    "[overcome, remain, transcend] (jede Rolle genau einmal, in dieser Reihenfolge). " +
                    "Eine getarnte Dichotomie (z. B. eine Rolle doppelt, eine fehlend) ist keine echte " +
                    "Drei-Wege-Entscheidung.");
            }
        }

        return { ok: true, ast: ast };
    }

    reject(code, node, message) {
        return { ok: false, code: code, node: node, message: message };
    }
}

// checkTransform - Komfort-Einstieg: tokenize -> parse -> check.
// Im Browser: PhiloScriptLexer und TransformParser sind als <script>-Globals vorhanden,
//   also genügt checkTransform(source).
// In Node (CommonJS): Lexer/Parser explizit übergeben.
// Liefert immer den Vertrag { ok, code?, node?, message?, ast? }.
function checkTransform(source, LexerCtor, ParserCtor) {
    const L = LexerCtor || (typeof PhiloScriptLexer !== 'undefined' ? PhiloScriptLexer : null);
    const P = ParserCtor || (typeof TransformParser !== 'undefined' ? TransformParser : null);

    if (!L) return { ok: false, code: 'SYNTAX', node: null, message: 'PhiloScriptLexer nicht verfügbar.' };
    if (!P) return { ok: false, code: 'SYNTAX', node: null, message: 'TransformParser nicht verfügbar.' };

    let tokens;
    try {
        tokens = new L().tokenize(source);
    } catch (e) {
        return { ok: false, code: 'SYNTAX', node: null, message: 'Lexing fehlgeschlagen: ' + e.message };
    }

    const parsed = new P(tokens).parse();
    if (!parsed.ok) return parsed;          // syntaktische Verletzung aus transform_parser.js

    return new DichotomyChecker().check(parsed.ast); // semantische Prüfung
}

// Export für Browser (globale Klasse/Funktion) und Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { DichotomyChecker: DichotomyChecker, checkTransform: checkTransform };
}
