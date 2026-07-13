// TransformParser - Recursive-Descent-Parser für die transform-Sub-Sprache (Nietzsche / Level-3)
// Baut auf den Tokens des gemeinsamen PhiloScript-Lexers auf. Erzeugt einen AST
// oder lehnt syntaktisch ab. Die Ablehnung ist philosophisch, nicht willkürlich:
// wer binäres Entscheiden (die Dichotomie) ausdrücken will, kann es in transform gar
// nicht erst formulieren - die Grammatik selbst ist die Bedingung. Wo flux im
// Datengraphen erzwingt, erzwingt transform im Kontrollfluss.
//
// Vertrag (shared mit dichotomy_checker.js):
//   Erfolg:    { ok: true,  ast: TransformProgram }
//   Ablehnung: { ok: false, code, node, message }
//   code (syntaktisch, diese Datei): BINARY_BRANCH, DOGMATIC_BRANCH, EMPTY_DECISION,
//                                    UNAFFIRMED_TRANSCEND, SYNTAX (Struktur-Fallback)
//   code (semantisch, dichotomy_checker.js): WRONG_BRANCHES, DUPLICATE_DECISION
//
// Grammar (EBNF, siehe grammar.md):
//   transform_program = "transform" identifier "{" decision* "}"
//   decision          = "facing" identifier "against" identifier "{" three_branches "}"
//   three_branches    = overcome_branch remain_branch transcend_branch  (* genau drei, feste Rollen *)
//   overcome_branch   = "overcome"  ":" action ";"
//   remain_branch     = "remain"    ":" action ";"
//   transcend_branch  = "transcend" ":" action "affirm_eternal" ";"  (* der dritte Weg trägt die Bedingung *)
//   action            = identifier "(" ")"
//   (* KEINE Produktion für 2 Zweige => BINARY_BRANCH; 1 Zweig => DOGMATIC_BRANCH *)

class TransformParser {
    constructor(tokens) {
        // Signifikante Tokens behalten; COMMENT/WHITESPACE/NEWLINE sind trivia.
        this.tokens = (tokens || []).filter(function (t) {
            return t && t.type && !['COMMENT', 'WHITESPACE', 'NEWLINE'].includes(t.type);
        });
        this.pos = 0;
    }

    parse() {
        // transform_program = TRANSFORM IDENTIFIER LBRACE decision* RBRACE
        if (!this.check('TRANSFORM')) {
            return this.reject('SYNTAX', this.peek(),
                "Ein transform-Programm beginnt mit 'transform'.");
        }
        this.advance(); // TRANSFORM

        const nameTok = this.peek();
        if (!this.check('IDENTIFIER')) {
            return this.reject('SYNTAX', nameTok,
                "Nach 'transform' wird ein Programmname erwartet.");
        }
        const name = this.advance().value;

        if (!this.check('LBRACE')) {
            return this.reject('SYNTAX', this.peek(),
                "Nach dem transform-Namen wird '{' erwartet.");
        }
        this.advance(); // LBRACE

        const decisions = [];
        while (!this.check('RBRACE') && !this.atEnd()) {
            const d = this.parseDecision();
            if (!d.ok) return d;          // syntaktische Verletzung nach oben reichen
            decisions.push(d.node);
        }

        if (!this.check('RBRACE')) {
            return this.reject('SYNTAX', this.peek(),
                "Der transform-Block muss mit '}' geschlossen werden.");
        }
        this.advance(); // RBRACE

        if (!this.atEnd()) {
            return this.reject('SYNTAX', this.peek(),
                "Ein transform-Programm besteht aus genau einem transform-Block.");
        }

        return { ok: true, ast: { type: 'TransformProgram', name: name, decisions: decisions } };
    }

    parseDecision() {
        // decision = FACING IDENTIFIER AGAINST IDENTIFIER LBRACE three_branches RBRACE
        if (!this.check('FACING')) {
            return this.reject('SYNTAX', this.peek(),
                "Eine Entscheidung beginnt mit 'facing <name> against <gegenpol>'.");
        }
        const facingTok = this.advance(); // FACING

        if (!this.check('IDENTIFIER')) {
            return this.reject('SYNTAX', this.peek(), "Nach 'facing' wird ein Entscheidungs-Name erwartet.");
        }
        const decisionId = this.advance().value;

        // 'against' benennt den Gegenpol - die Spannung, der begegnet wird (Decision B).
        if (!this.check('AGAINST')) {
            return this.reject('SYNTAX', this.peek(),
                "Nach dem Entscheidungs-Namen wird 'against <gegenpol>' erwartet. Eine Entscheidung " +
                "in transform begegnet immer einer benannten Spannung.");
        }
        this.advance(); // AGAINST

        if (!this.check('IDENTIFIER')) {
            return this.reject('SYNTAX', this.peek(), "Nach 'against' wird der Name des Gegenpols erwartet.");
        }
        const against = this.advance().value;

        if (!this.check('LBRACE')) {
            return this.reject('SYNTAX', this.peek(), "Nach 'facing … against …' wird '{' erwartet.");
        }
        this.advance(); // LBRACE

        // Zweige sammeln. Die Grammatik verlangt genau drei; hier zählen wir und lehnen
        // die Dichotomie (2) bzw. das Dogma (1) bzw. die leere Entscheidung (0) ab.
        const branches = [];
        while (!this.check('RBRACE') && !this.atEnd()) {
            const b = this.parseBranch(decisionId);
            if (!b.ok) return b;
            branches.push(b.node);
        }

        if (!this.check('RBRACE')) {
            return this.reject('SYNTAX', this.peek(),
                "Der Entscheidungs-Block '" + decisionId + "' muss mit '}' geschlossen werden.");
        }

        // Zahl-basierte Ablehnungen: die Dichotomie ist grammatikalisch keine vollständige Entscheidung.
        if (branches.length === 0) {
            return this.reject('EMPTY_DECISION', facingTok,
                "'" + decisionId + "' entscheidet nichts (kein Zweig). Eine Entscheidung, die nichts " +
                "entscheidet, ist keine.");
        }
        if (branches.length === 1) {
            return this.reject('DOGMATIC_BRANCH', facingTok,
                "'" + decisionId + "' hat nur einen Zweig ('" + branches[0].role + "'). Eine Entscheidung " +
                "ohne Alternative wäre Dogma / Alternativlosigkeit.");
        }
        if (branches.length === 2) {
            return this.reject('BINARY_BRANCH', facingTok,
                "'" + decisionId + "' hat genau zwei Zweige ('" + branches[0].role + "', '" +
                branches[1].role + "'). Die klassische Dichotomie ist in transform unausdrückbar: " +
                "jede Entscheidung braucht den dritten, wertsetzenden Weg (transcend).");
        }
        if (branches.length > 3) {
            return this.reject('SYNTAX', facingTok,
                "'" + decisionId + "' hat mehr als drei Zweige. Eine transform-Entscheidung hat genau " +
                "die drei Rollen overcome/remain/transcend.");
        }

        this.advance(); // RBRACE

        return {
            ok: true,
            node: {
                type: 'Decision', id: decisionId, against: against,
                branches: branches, line: facingTok.line
            }
        };
    }

    parseBranch(decisionId) {
        // branch = (OVERCOME | REMAIN | TRANSCEND) COLON action [AFFIRM_ETERNAL bei transcend] SEMICOLON
        const roleTok = this.peek();
        let role = null;
        if (this.check('OVERCOME')) role = 'overcome';
        else if (this.check('REMAIN')) role = 'remain';
        else if (this.check('TRANSCEND')) role = 'transcend';
        else {
            return this.reject('SYNTAX', roleTok,
                "In '" + decisionId + "' wird ein Zweig erwartet: overcome | remain | transcend.");
        }
        this.advance(); // Rolle

        if (!this.check('COLON')) {
            return this.reject('SYNTAX', this.peek(), "Nach '" + role + "' wird ':' erwartet.");
        }
        this.advance(); // COLON

        // action = IDENTIFIER LPAREN RPAREN
        if (!this.check('IDENTIFIER')) {
            return this.reject('SYNTAX', this.peek(),
                "Nach '" + role + ":' wird eine benannte Handlung erwartet (z. B. create_value()).");
        }
        const action = this.advance().value;

        if (!this.check('LPAREN')) {
            return this.reject('SYNTAX', this.peek(), "Nach der Handlung '" + action + "' wird '(' erwartet.");
        }
        this.advance(); // LPAREN
        if (!this.check('RPAREN')) {
            return this.reject('SYNTAX', this.peek(), "Nach '(' wird ')' erwartet.");
        }
        this.advance(); // RPAREN

        // Der transcend-Zweig trägt verpflichtend 'affirm_eternal' (Decision C):
        // der dritte Weg ist nur gültig, wenn er als ewig wiederholbar affirmiert ist.
        let affirmed = false;
        if (role === 'transcend') {
            if (!this.check('AFFIRM_ETERNAL')) {
                return this.reject('UNAFFIRMED_TRANSCEND', roleTok,
                    "Der transcend-Zweig von '" + decisionId + "' ist nicht 'affirm_eternal'. Der dritte " +
                    "Weg ist nicht gratis: er muss als das markiert sein, was man ewig wiederholen wollte " +
                    "(Ewige Wiederkunft als Akzeptanzkriterium). Ohne diese Last wäre transcend nur ein " +
                    "behaupteter Ausweg.");
            }
            this.advance(); // AFFIRM_ETERNAL
            affirmed = true;
        }

        if (!this.check('SEMICOLON')) {
            return this.reject('SYNTAX', this.peek(), "Nach dem Zweig '" + role + "' wird ';' erwartet.");
        }
        this.advance(); // SEMICOLON

        return { ok: true, node: { type: 'Branch', role: role, action: action, affirmed: affirmed, line: roleTok.line } };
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
    module.exports = { TransformParser: TransformParser };
}
