// TransformParser - recursive-descent parser for the transform sub-language (Nietzsche / Level 3)
// Built on the tokens of the shared PhiloScript lexer. Produces an AST or rejects on
// syntax. The rejection is philosophical, not arbitrary: a two-armed decision cannot even
// be formulated in transform - the grammar itself is the constraint. Where flux enforces
// in the data graph, transform enforces in control flow.
// Limit (2026-11-05): the form is enforced, not the content. A yes/no decision written in
// three arms (the third repeating the second) parses - see the "Boundary" case.
//
// Contract (shared with dichotomy_checker.js):
//   Success:   { ok: true,  ast: TransformProgram }
//   Rejection: { ok: false, code, node, message }
//   code (syntactic, this file): BINARY_BRANCH, DOGMATIC_BRANCH, EMPTY_DECISION,
//                                UNAFFIRMED_TRANSCEND, SYNTAX (structural fallback)
//   code (semantic, dichotomy_checker.js): WRONG_BRANCHES, DUPLICATE_DECISION
//
// Grammar (EBNF, see grammar.md):
//   transform_program = "transform" identifier "{" decision* "}"
//   decision          = "facing" identifier "against" identifier "{" three_branches "}"
//   three_branches    = overcome_branch remain_branch transcend_branch  (* exactly three, fixed roles *)
//   overcome_branch   = "overcome"  ":" action ";"
//   remain_branch     = "remain"    ":" action ";"
//   transcend_branch  = "transcend" ":" action "affirm_eternal" ";"  (* the third way carries the condition *)
//   action            = identifier "(" ")"
//   (* NO production for 2 branches => BINARY_BRANCH; 1 branch => DOGMATIC_BRANCH *)

class TransformParser {
    constructor(tokens) {
        // Keep significant tokens; COMMENT/WHITESPACE/NEWLINE are trivia.
        this.tokens = (tokens || []).filter(function (t) {
            return t && t.type && !['COMMENT', 'WHITESPACE', 'NEWLINE'].includes(t.type);
        });
        this.pos = 0;
    }

    parse() {
        // transform_program = TRANSFORM IDENTIFIER LBRACE decision* RBRACE
        if (!this.check('TRANSFORM')) {
            return this.reject('SYNTAX', this.peek(),
                "A transform program begins with 'transform'.");
        }
        this.advance(); // TRANSFORM

        const nameTok = this.peek();
        if (!this.check('IDENTIFIER')) {
            return this.reject('SYNTAX', nameTok,
                "A program name is expected after 'transform'.");
        }
        const name = this.advance().value;

        if (!this.check('LBRACE')) {
            return this.reject('SYNTAX', this.peek(),
                "'{' is expected after the transform name.");
        }
        this.advance(); // LBRACE

        const decisions = [];
        while (!this.check('RBRACE') && !this.atEnd()) {
            const d = this.parseDecision();
            if (!d.ok) return d;          // pass the syntactic violation upwards
            decisions.push(d.node);
        }

        if (!this.check('RBRACE')) {
            return this.reject('SYNTAX', this.peek(),
                "The transform block must be closed with '}'.");
        }
        this.advance(); // RBRACE

        if (!this.atEnd()) {
            return this.reject('SYNTAX', this.peek(),
                "A transform program consists of exactly one transform block.");
        }

        return { ok: true, ast: { type: 'TransformProgram', name: name, decisions: decisions } };
    }

    parseDecision() {
        // decision = FACING IDENTIFIER AGAINST IDENTIFIER LBRACE three_branches RBRACE
        if (!this.check('FACING')) {
            return this.reject('SYNTAX', this.peek(),
                "A decision begins with 'facing <name> against <counterpole>'.");
        }
        const facingTok = this.advance(); // FACING

        if (!this.check('IDENTIFIER')) {
            return this.reject('SYNTAX', this.peek(), "A decision name is expected after 'facing'.");
        }
        const decisionId = this.advance().value;

        // 'against' names the counterpole - the tension being faced (Decision B).
        if (!this.check('AGAINST')) {
            return this.reject('SYNTAX', this.peek(),
                "'against <counterpole>' is expected after the decision name. A decision in " +
                "transform always faces a named tension.");
        }
        this.advance(); // AGAINST

        if (!this.check('IDENTIFIER')) {
            return this.reject('SYNTAX', this.peek(), "The name of the counterpole is expected after 'against'.");
        }
        const against = this.advance().value;

        if (!this.check('LBRACE')) {
            return this.reject('SYNTAX', this.peek(), "'{' is expected after 'facing … against …'.");
        }
        this.advance(); // LBRACE

        // Collect branches. The grammar demands exactly three; here we count and reject
        // the dichotomy (2), the dogma (1) and the empty decision (0).
        const branches = [];
        while (!this.check('RBRACE') && !this.atEnd()) {
            const b = this.parseBranch(decisionId);
            if (!b.ok) return b;
            branches.push(b.node);
        }

        if (!this.check('RBRACE')) {
            return this.reject('SYNTAX', this.peek(),
                "The decision block '" + decisionId + "' must be closed with '}'.");
        }

        // Count-based rejections: grammatically, the dichotomy is not a complete decision.
        if (branches.length === 0) {
            return this.reject('EMPTY_DECISION', facingTok,
                "'" + decisionId + "' decides nothing (no branch). A decision that decides " +
                "nothing is not one.");
        }
        if (branches.length === 1) {
            return this.reject('DOGMATIC_BRANCH', facingTok,
                "'" + decisionId + "' has only one branch ('" + branches[0].role + "'). A decision " +
                "without an alternative would be dogma / the absence of alternatives.");
        }
        if (branches.length === 2) {
            return this.reject('BINARY_BRANCH', facingTok,
                "'" + decisionId + "' has exactly two branches ('" + branches[0].role + "', '" +
                branches[1].role + "'). A two-armed decision is not expressible in transform: " +
                "every decision needs the third, value-creating way (transcend).");
        }
        if (branches.length > 3) {
            return this.reject('SYNTAX', facingTok,
                "'" + decisionId + "' has more than three branches. A transform decision has exactly " +
                "the three roles overcome/remain/transcend.");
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
        // branch = (OVERCOME | REMAIN | TRANSCEND) COLON action [AFFIRM_ETERNAL for transcend] SEMICOLON
        const roleTok = this.peek();
        let role = null;
        if (this.check('OVERCOME')) role = 'overcome';
        else if (this.check('REMAIN')) role = 'remain';
        else if (this.check('TRANSCEND')) role = 'transcend';
        else {
            return this.reject('SYNTAX', roleTok,
                "A branch is expected in '" + decisionId + "': overcome | remain | transcend.");
        }
        this.advance(); // role

        if (!this.check('COLON')) {
            return this.reject('SYNTAX', this.peek(), "':' is expected after '" + role + "'.");
        }
        this.advance(); // COLON

        // action = IDENTIFIER LPAREN RPAREN
        if (!this.check('IDENTIFIER')) {
            return this.reject('SYNTAX', this.peek(),
                "A named action is expected after '" + role + ":' (e.g. create_value()).");
        }
        const action = this.advance().value;

        if (!this.check('LPAREN')) {
            return this.reject('SYNTAX', this.peek(), "'(' is expected after the action '" + action + "'.");
        }
        this.advance(); // LPAREN
        if (!this.check('RPAREN')) {
            return this.reject('SYNTAX', this.peek(), "')' is expected after '('.");
        }
        this.advance(); // RPAREN

        // The transcend branch obligatorily carries 'affirm_eternal' (Decision C):
        // the third way is valid only if affirmed as eternally repeatable.
        let affirmed = false;
        if (role === 'transcend') {
            if (!this.check('AFFIRM_ETERNAL')) {
                return this.reject('UNAFFIRMED_TRANSCEND', roleTok,
                    "The transcend branch of '" + decisionId + "' is not 'affirm_eternal'. The third " +
                    "way is not free: it must be marked as something one would repeat eternally " +
                    "(eternal recurrence as the acceptance criterion). Without that burden, transcend " +
                    "would be merely an asserted way out.");
            }
            this.advance(); // AFFIRM_ETERNAL
            affirmed = true;
        }

        if (!this.check('SEMICOLON')) {
            return this.reject('SYNTAX', this.peek(), "';' is expected after the branch '" + role + "'.");
        }
        this.advance(); // SEMICOLON

        return { ok: true, node: { type: 'Branch', role: role, action: action, affirmed: affirmed, line: roleTok.line } };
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
    module.exports = { TransformParser: TransformParser };
}
