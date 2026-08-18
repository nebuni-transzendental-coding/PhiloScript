// FluxParser - recursive-descent parser for the flux sub-language (Nagarjuna / Level 3)
// Built on the tokens of the shared PhiloScript lexer. Produces an AST or rejects on
// syntax. The rejection is philosophical, not arbitrary: anyone wanting to express
// inherent existence (svabhava) cannot even formulate it in flux - the grammar itself
// is the constraint.
//
// Contract (shared with svabhava_checker.js):
//   Success:   { ok: true,  ast: FluxProgram }
//   Rejection: { ok: false, code, node, message }
//   code (syntactic, this file): SVABHAVA_INHERENT, SVABHAVA_SELF_CAUSED,
//                                EMPTY_SOURCE, SYNTAX (structural fallback)
//   code (semantic, svabhava_checker.js): SVABHAVA_CYCLIC, UNDEFINED_SOURCE, DUPLICATE_ROOT,
//                                          DUPLICATE_NODE
//
// Grammar (EBNF):
//   flux_program = "flux" identifier "{" declaration* "}"      (* exactly one flux block *)
//   declaration  = root_decl | arises_decl
//   root_decl    = "root" identifier "given_from" "world" ";"  (* value only at runtime *)
//   arises_decl  = identifier "arises_from" "{" id_list "}" ("via" combiner)? ";"
//   id_list      = identifier ("," identifier)*                (* >=1; empty => EMPTY_SOURCE *)
//   combiner     = "identity" | "sum" | "mirror"               (* only on fully living sources *)
//   (* NO production for: identifier (":"|"=") literal ";"  => SVABHAVA_INHERENT *)

class FluxParser {
    constructor(tokens) {
        // Keep significant tokens; COMMENT/WHITESPACE/NEWLINE are trivia.
        this.tokens = (tokens || []).filter(function (t) {
            return t && t.type && !['COMMENT', 'WHITESPACE', 'NEWLINE'].includes(t.type);
        });
        this.pos = 0;
    }

    parse() {
        // flux_program = FLUX IDENTIFIER LBRACE declaration* RBRACE
        if (!this.check('FLUX')) {
            return this.reject('SYNTAX', this.peek(),
                "A flux program begins with 'flux'.");
        }
        this.advance(); // FLUX

        const nameTok = this.peek();
        if (!this.check('IDENTIFIER')) {
            return this.reject('SYNTAX', nameTok,
                "A program name is expected after 'flux'.");
        }
        const name = this.advance().value;

        if (!this.check('LBRACE')) {
            return this.reject('SYNTAX', this.peek(),
                "'{' is expected after the flux name.");
        }
        this.advance(); // LBRACE

        const declarations = [];
        while (!this.check('RBRACE') && !this.atEnd()) {
            const d = this.parseDeclaration();
            if (!d.ok) return d;          // pass the syntactic violation upwards
            declarations.push(d.node);
        }

        if (!this.check('RBRACE')) {
            return this.reject('SYNTAX', this.peek(),
                "The flux block must be closed with '}'.");
        }
        this.advance(); // RBRACE

        if (!this.atEnd()) {
            return this.reject('SYNTAX', this.peek(),
                "A flux program consists of exactly one flux block.");
        }

        return { ok: true, ast: { type: 'FluxProgram', name: name, declarations: declarations } };
    }

    parseDeclaration() {
        // root_decl
        if (this.check('ROOT')) return this.parseRootDecl();

        // arises_decl  OR  inherent anti-pattern
        if (this.check('IDENTIFIER')) {
            const next = this.peekAt(1);
            const idTok = this.peek();

            // inherent self-existent value: identifier (':' | '=') ...
            if (next && (next.type === 'COLON' || next.type === 'ASSIGN')) {
                return this.reject('SVABHAVA_INHERENT', idTok,
                    "'" + idTok.value + "' is given an inherent value ('" +
                    next.value + "'). In flux nothing possesses svabhava (inherent existence): " +
                    "every node arises from declared sources ('arises_from') or receives its " +
                    "value at runtime from the world ('given_from world').");
            }

            if (next && next.type === 'ARISES_FROM') return this.parseArisesDecl();

            return this.reject('SYNTAX', this.peek(),
                "'arises_from' is expected after '" + idTok.value + "'.");
        }

        return this.reject('SYNTAX', this.peek(),
            "Declaration expected: 'root <name> given_from world;' or '<name> arises_from { ... }'.");
    }

    parseRootDecl() {
        this.advance(); // ROOT
        const idTok = this.peek();
        if (!this.check('IDENTIFIER')) {
            return this.reject('SYNTAX', idTok, "A name is expected after 'root'.");
        }
        const id = this.advance().value;

        // A root without 'given_from world' would be self-caused (svabhava).
        if (!this.check('GIVEN_FROM')) {
            return this.reject('SVABHAVA_SELF_CAUSED', idTok,
                "Root '" + id + "' without 'given_from world'. A root that does not receive its " +
                "value from the world would be self-caused. Roots only receive values at " +
                "runtime, via setRoot().");
        }
        this.advance(); // GIVEN_FROM

        // 'given_from' anything other than 'world' is equally ungrounded.
        if (!this.check('WORLD')) {
            return this.reject('SVABHAVA_SELF_CAUSED', idTok,
                "Root '" + id + "' is 'given_from' something other than 'world'. Only " +
                "'given_from world' (runtime injection) grounds a root without svabhava.");
        }
        this.advance(); // WORLD

        if (!this.check('SEMICOLON')) {
            return this.reject('SYNTAX', this.peek(), "';' is expected after the root declaration.");
        }
        this.advance(); // SEMICOLON

        return { ok: true, node: { type: 'RootDecl', id: id, line: idTok.line } };
    }

    parseArisesDecl() {
        const idTok = this.advance(); // IDENTIFIER (the dependent node)
        const id = idTok.value;

        if (!this.check('ARISES_FROM')) {
            return this.reject('SYNTAX', this.peek(), "'arises_from' is expected after '" + id + "'.");
        }
        this.advance(); // ARISES_FROM

        if (!this.check('LBRACE')) {
            return this.reject('SYNTAX', this.peek(), "'{' is expected after 'arises_from'.");
        }
        this.advance(); // LBRACE

        // Empty source: nothing arises from nothing.
        if (this.check('RBRACE')) {
            return this.reject('EMPTY_SOURCE', idTok,
                "'" + id + "' arises from an empty set. In dependent arising there is no first " +
                "thing out of nothing; at least one source is required.");
        }

        // id_list = identifier ("," identifier)*
        const sources = [];
        if (!this.check('IDENTIFIER')) {
            return this.reject('SYNTAX', this.peek(),
                "A source name is expected in '" + id + " arises_from { ... }'.");
        }
        sources.push(this.advance().value);

        while (this.check('COMMA')) {
            this.advance(); // COMMA
            if (!this.check('IDENTIFIER')) {
                return this.reject('SYNTAX', this.peek(), "A source name is expected after ','.");
            }
            sources.push(this.advance().value);
        }

        if (!this.check('RBRACE')) {
            return this.reject('SYNTAX', this.peek(), "'}' is expected after the source list.");
        }
        this.advance(); // RBRACE

        // Optional combiner (applied by the interpreter, on fully living sources only).
        let combiner = null;
        if (this.check('VIA')) {
            this.advance(); // VIA
            if (!this.check('IDENTIFIER')) {
                return this.reject('SYNTAX', this.peek(), "A combiner is expected after 'via'.");
            }
            const combTok = this.advance();
            // Grammar: combiner = "identity" | "sum" | "mirror"  (enforced here, not merely declared)
            if (!['identity', 'sum', 'mirror'].includes(combTok.value)) {
                return this.reject('SYNTAX', combTok,
                    "Unknown combiner '" + combTok.value + "'. Allowed: identity | sum | mirror.");
            }
            // identity = pass through exactly ONE source; several sources would be silently dropped.
            if (combTok.value === 'identity' && sources.length !== 1) {
                return this.reject('SYNTAX', combTok,
                    "'via identity' requires exactly one source; '" + id + "' has " +
                    sources.length + ". For several sources: sum | mirror.");
            }
            combiner = combTok.value;
        }

        if (!this.check('SEMICOLON')) {
            return this.reject('SYNTAX', this.peek(), "';' is expected after the declaration of '" + id + "'.");
        }
        this.advance(); // SEMICOLON

        return {
            ok: true,
            node: { type: 'ArisesDecl', id: id, sources: sources, combiner: combiner, line: idTok.line }
        };
    }

    // ===== Helpers =====
    peek() { return this.tokens[this.pos] || null; }
    peekAt(n) { return this.tokens[this.pos + n] || null; }
    check(type) { const t = this.peek(); return !!t && t.type === type; }
    advance() { const t = this.tokens[this.pos]; if (t) this.pos++; return t; }
    atEnd() { const t = this.peek(); return !t || t.type === 'EOF'; }

    reject(code, node, message) {
        return { ok: false, code: code, node: node, message: message };
    }
}

// Export for the browser (global class) and Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { FluxParser: FluxParser };
}
