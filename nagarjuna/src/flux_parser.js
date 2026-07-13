// FluxParser - Recursive-Descent-Parser für die flux-Sub-Sprache (Nagarjuna / Level-3)
// Baut auf den Tokens des gemeinsamen PhiloScript-Lexers auf. Erzeugt einen AST
// oder lehnt syntaktisch ab. Die Ablehnung ist philosophisch, nicht willkürlich:
// wer inherent existence (svabhava) ausdrücken will, kann es in flux gar nicht erst
// formulieren - die Grammatik selbst ist die Bedingung.
//
// Vertrag (shared mit svabhava_checker.js):
//   Erfolg:    { ok: true,  ast: FluxProgram }
//   Ablehnung: { ok: false, code, node, message }
//   code (syntaktisch, dieser Datei): SVABHAVA_INHERENT, SVABHAVA_SELF_CAUSED,
//                                     EMPTY_SOURCE, SYNTAX (Struktur-Fallback)
//   code (semantisch, svabhava_checker.js): SVABHAVA_CYCLIC, UNDEFINED_SOURCE, DUPLICATE_ROOT
//
// Grammar (EBNF):
//   flux_program = "flux" identifier "{" declaration* "}"      (* genau ein flux-Block *)
//   declaration  = root_decl | arises_decl
//   root_decl    = "root" identifier "given_from" "world" ";"  (* Wert erst zur Laufzeit *)
//   arises_decl  = identifier "arises_from" "{" id_list "}" ("via" combiner)? ";"
//   id_list      = identifier ("," identifier)*                (* >=1; leer => EMPTY_SOURCE *)
//   combiner     = "identity" | "sum" | "mirror"               (* nur auf vollstaendig lebendigen Quellen *)
//   (* KEINE Produktion fuer: identifier (":"|"=") literal ";"  => SVABHAVA_INHERENT *)

class FluxParser {
    constructor(tokens) {
        // Signifikante Tokens behalten; COMMENT/WHITESPACE/NEWLINE sind trivia.
        this.tokens = (tokens || []).filter(function (t) {
            return t && t.type && !['COMMENT', 'WHITESPACE', 'NEWLINE'].includes(t.type);
        });
        this.pos = 0;
    }

    parse() {
        // flux_program = FLUX IDENTIFIER LBRACE declaration* RBRACE
        if (!this.check('FLUX')) {
            return this.reject('SYNTAX', this.peek(),
                "Ein flux-Programm beginnt mit 'flux'.");
        }
        this.advance(); // FLUX

        const nameTok = this.peek();
        if (!this.check('IDENTIFIER')) {
            return this.reject('SYNTAX', nameTok,
                "Nach 'flux' wird ein Programmname erwartet.");
        }
        const name = this.advance().value;

        if (!this.check('LBRACE')) {
            return this.reject('SYNTAX', this.peek(),
                "Nach dem flux-Namen wird '{' erwartet.");
        }
        this.advance(); // LBRACE

        const declarations = [];
        while (!this.check('RBRACE') && !this.atEnd()) {
            const d = this.parseDeclaration();
            if (!d.ok) return d;          // syntaktische Verletzung nach oben reichen
            declarations.push(d.node);
        }

        if (!this.check('RBRACE')) {
            return this.reject('SYNTAX', this.peek(),
                "Der flux-Block muss mit '}' geschlossen werden.");
        }
        this.advance(); // RBRACE

        if (!this.atEnd()) {
            return this.reject('SYNTAX', this.peek(),
                "Ein flux-Programm besteht aus genau einem flux-Block.");
        }

        return { ok: true, ast: { type: 'FluxProgram', name: name, declarations: declarations } };
    }

    parseDeclaration() {
        // root_decl
        if (this.check('ROOT')) return this.parseRootDecl();

        // arises_decl  ODER  inherent anti-pattern
        if (this.check('IDENTIFIER')) {
            const next = this.peekAt(1);
            const idTok = this.peek();

            // inherent self-existent value: identifier (':' | '=') ...
            if (next && (next.type === 'COLON' || next.type === 'ASSIGN')) {
                return this.reject('SVABHAVA_INHERENT', idTok,
                    "'" + idTok.value + "' wird mit einem inhärenten Wert versehen ('" +
                    next.value + "'). In flux besitzt nichts svabhava (inhärente Existenz): " +
                    "jeder Knoten entsteht aus erklärten Quellen ('arises_from') oder empfängt " +
                    "seinen Wert zur Laufzeit aus der Welt ('given_from world').");
            }

            if (next && next.type === 'ARISES_FROM') return this.parseArisesDecl();

            return this.reject('SYNTAX', this.peek(),
                "Nach '" + idTok.value + "' wird 'arises_from' erwartet.");
        }

        return this.reject('SYNTAX', this.peek(),
            "Deklaration erwartet: 'root <name> given_from world;' oder '<name> arises_from { ... }'.");
    }

    parseRootDecl() {
        this.advance(); // ROOT
        const idTok = this.peek();
        if (!this.check('IDENTIFIER')) {
            return this.reject('SYNTAX', idTok, "Nach 'root' wird ein Name erwartet.");
        }
        const id = this.advance().value;

        // Ein root ohne 'given_from world' wäre selbst-ursächlich (svabhava).
        if (!this.check('GIVEN_FROM')) {
            return this.reject('SVABHAVA_SELF_CAUSED', idTok,
                "Root '" + id + "' ohne 'given_from world'. Eine Wurzel, die ihren Wert nicht " +
                "aus der Welt empfängt, wäre selbst-ursächlich. Roots erhalten Werte erst zur " +
                "Laufzeit über setRoot().");
        }
        this.advance(); // GIVEN_FROM

        // 'given_from' von etwas anderem als 'world' ist ebenfalls nicht geerdet.
        if (!this.check('WORLD')) {
            return this.reject('SVABHAVA_SELF_CAUSED', idTok,
                "Root '" + id + "' ist 'given_from' etwas anderem als 'world'. Nur " +
                "'given_from world' (Laufzeit-Injektion) erdet eine Wurzel ohne svabhava.");
        }
        this.advance(); // WORLD

        if (!this.check('SEMICOLON')) {
            return this.reject('SYNTAX', this.peek(), "Nach der Root-Deklaration wird ';' erwartet.");
        }
        this.advance(); // SEMICOLON

        return { ok: true, node: { type: 'RootDecl', id: id, line: idTok.line } };
    }

    parseArisesDecl() {
        const idTok = this.advance(); // IDENTIFIER (der abhängige Knoten)
        const id = idTok.value;

        if (!this.check('ARISES_FROM')) {
            return this.reject('SYNTAX', this.peek(), "Nach '" + id + "' wird 'arises_from' erwartet.");
        }
        this.advance(); // ARISES_FROM

        if (!this.check('LBRACE')) {
            return this.reject('SYNTAX', this.peek(), "Nach 'arises_from' wird '{' erwartet.");
        }
        this.advance(); // LBRACE

        // Leere Quelle: aus nichts entsteht nichts.
        if (this.check('RBRACE')) {
            return this.reject('EMPTY_SOURCE', idTok,
                "'" + id + "' entsteht aus einer leeren Menge. Im abhängigen Entstehen gibt es " +
                "kein Erstes aus dem Nichts; mindestens eine Quelle ist erforderlich.");
        }

        // id_list = identifier ("," identifier)*
        const sources = [];
        if (!this.check('IDENTIFIER')) {
            return this.reject('SYNTAX', this.peek(),
                "In '" + id + " arises_from { ... }' wird ein Quellname erwartet.");
        }
        sources.push(this.advance().value);

        while (this.check('COMMA')) {
            this.advance(); // COMMA
            if (!this.check('IDENTIFIER')) {
                return this.reject('SYNTAX', this.peek(), "Nach ',' wird ein Quellname erwartet.");
            }
            sources.push(this.advance().value);
        }

        if (!this.check('RBRACE')) {
            return this.reject('SYNTAX', this.peek(), "Nach der Quellliste wird '}' erwartet.");
        }
        this.advance(); // RBRACE

        // Optionaler Kombinator (läuft erst im Interpreter auf vollständig lebendigen Quellen).
        let combiner = null;
        if (this.check('VIA')) {
            this.advance(); // VIA
            if (!this.check('IDENTIFIER')) {
                return this.reject('SYNTAX', this.peek(), "Nach 'via' wird ein Kombinator erwartet.");
            }
            const combTok = this.advance();
            // Grammar: combiner = "identity" | "sum" | "mirror"  (hier durchgesetzt, nicht nur deklariert)
            if (!['identity', 'sum', 'mirror'].includes(combTok.value)) {
                return this.reject('SYNTAX', combTok,
                    "Unbekannter Kombinator '" + combTok.value + "'. Erlaubt: identity | sum | mirror.");
            }
            // identity = Durchreichung genau EINER Quelle; mehrere Quellen wären still verworfen.
            if (combTok.value === 'identity' && sources.length !== 1) {
                return this.reject('SYNTAX', combTok,
                    "'via identity' verlangt genau eine Quelle; '" + id + "' hat " +
                    sources.length + ". Für mehrere Quellen: sum | mirror.");
            }
            combiner = combTok.value;
        }

        if (!this.check('SEMICOLON')) {
            return this.reject('SYNTAX', this.peek(), "Nach der Deklaration von '" + id + "' wird ';' erwartet.");
        }
        this.advance(); // SEMICOLON

        return {
            ok: true,
            node: { type: 'ArisesDecl', id: id, sources: sources, combiner: combiner, line: idTok.line }
        };
    }

    // ===== Hilfsmethoden =====
    peek() { return this.tokens[this.pos] || null; }
    peekAt(n) { return this.tokens[this.pos + n] || null; }
    check(type) { const t = this.peek(); return !!t && t.type === type; }
    advance() { const t = this.tokens[this.pos]; if (t) this.pos++; return t; }
    atEnd() { const t = this.peek(); return !t || t.type === 'EOF'; }

    reject(code, node, message) {
        return { ok: false, code: code, node: node, message: message };
    }
}

// Export für Browser (globale Klasse) und Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { FluxParser: FluxParser };
}
