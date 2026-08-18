// PhiloScript lexer - the first real building block of a philosophical language
// Transforms PhiloScript code into tokens for further processing

class PhiloScriptLexer {
    constructor(options = {}) {
        // Per-token debug output only on request (verbose: true) - too noisy when embedded
        this.verbose = options.verbose === true;

        // Definition aller PhiloScript Token-Typen
        this.tokenTypes = {
            // Philosophical keywords
            UBUNTU_ENTITY: 'UBUNTU_ENTITY',
            WILL_TO_TRANSFORM: 'WILL_TO_TRANSFORM', 
            OVERCOME: 'OVERCOME',
            REMAIN: 'REMAIN',
            TRANSCEND: 'TRANSCEND',
            COSMIC_SYNC: 'COSMIC_SYNC',
            WHEN: 'WHEN',
            ETERNAL_RECURRENCE: 'ETERNAL_RECURRENCE',
            SYMBIOTIC_CONSCIOUSNESS: 'SYMBIOTIC_CONSCIOUSNESS',
            TRANSIENT: 'TRANSIENT',
            DEPENDS_ON: 'DEPENDS_ON',
            EMERGES_FROM: 'EMERGES_FROM',

            // Flux / Nagarjuna sub-language (Level 3 within flux)
            FLUX: 'FLUX',
            ROOT: 'ROOT',
            ARISES_FROM: 'ARISES_FROM',
            GIVEN_FROM: 'GIVEN_FROM',
            VIA: 'VIA',
            WORLD: 'WORLD',

            // Transform / Nietzsche sub-language (Level 3 within transform)
            // overcome/remain/transcend existieren bereits oben als Host-Keywords.
            TRANSFORM: 'TRANSFORM',
            FACING: 'FACING',
            AGAINST: 'AGAINST',
            AFFIRM_ETERNAL: 'AFFIRM_ETERNAL',

            // Standard Programmier-Tokens
            IDENTIFIER: 'IDENTIFIER',
            NUMBER: 'NUMBER',
            STRING: 'STRING',
            BOOLEAN: 'BOOLEAN',
            
            // Operators and delimiters
            LBRACE: 'LBRACE',         // {
            RBRACE: 'RBRACE',         // }
            LPAREN: 'LPAREN',         // (
            RPAREN: 'RPAREN',         // )
            SEMICOLON: 'SEMICOLON',   // ;
            COLON: 'COLON',           // :
            COMMA: 'COMMA',           // ,
            DOT: 'DOT',               // .
            ASSIGN: 'ASSIGN',         // =
            GT: 'GT',                 // >
            LT: 'LT',                 // <
            EQ: 'EQ',                 // ==
            
            // Spezielle Tokens
            NEWLINE: 'NEWLINE',
            WHITESPACE: 'WHITESPACE',
            COMMENT: 'COMMENT',
            EOF: 'EOF',
            UNKNOWN: 'UNKNOWN'
        };
        
        // PhiloScript keywords
        this.keywords = {
            'ubuntu_entity': this.tokenTypes.UBUNTU_ENTITY,
            'will_to_transform': this.tokenTypes.WILL_TO_TRANSFORM,
            'overcome': this.tokenTypes.OVERCOME,
            'remain': this.tokenTypes.REMAIN,
            'transcend': this.tokenTypes.TRANSCEND,
            'cosmic_sync': this.tokenTypes.COSMIC_SYNC,
            'when': this.tokenTypes.WHEN,
            'eternal_recurrence': this.tokenTypes.ETERNAL_RECURRENCE,
            'symbiotic_consciousness': this.tokenTypes.SYMBIOTIC_CONSCIOUSNESS,
            'transient': this.tokenTypes.TRANSIENT,
            'depends_on': this.tokenTypes.DEPENDS_ON,
            'emerges_from': this.tokenTypes.EMERGES_FROM,
            // Flux / Nagarjuna sub-language
            'flux': this.tokenTypes.FLUX,
            'root': this.tokenTypes.ROOT,
            'arises_from': this.tokenTypes.ARISES_FROM,
            'given_from': this.tokenTypes.GIVEN_FROM,
            'via': this.tokenTypes.VIA,
            'world': this.tokenTypes.WORLD,
            // Transform / Nietzsche sub-language
            'transform': this.tokenTypes.TRANSFORM,
            'facing': this.tokenTypes.FACING,
            'against': this.tokenTypes.AGAINST,
            'affirm_eternal': this.tokenTypes.AFFIRM_ETERNAL,
            'true': this.tokenTypes.BOOLEAN,
            'false': this.tokenTypes.BOOLEAN
        };
        
        this.reset();
    }
    
    reset() {
        this.input = '';
        this.pos = 0;
        this.line = 1;
        this.column = 1;
        this.tokens = [];
    }
    
    // Main method: turns PhiloScript source into tokens
    tokenize(input) {
        if (this.verbose) {
            console.log('🔍 PhiloScript lexer starting...');
            console.log('Input:', input);
            console.log('─'.repeat(50));
        }

        this.reset();
        this.input = input;
        
        while (this.pos < this.input.length) {
            this.skipWhitespace();
            
            if (this.pos >= this.input.length) break;
            
            const char = this.getCurrentChar();
            
            // Comments (line and block)
            if (char === '/' && this.peekChar() === '/') {
                this.readLineComment();
            }
            else if (char === '/' && this.peekChar() === '*') {
                this.readBlockComment();
            }
            // Strings
            else if (char === '"' || char === "'") {
                this.readString(char);
            }
            // Numbers
            else if (this.isDigit(char)) {
                this.readNumber();
            }
            // Identifiers and keywords
            else if (this.isAlpha(char) || char === '_') {
                this.readIdentifierOrKeyword();
            }
            // Zwei-Zeichen Operatoren
            else if (char === '=' && this.peekChar() === '=') {
                this.addToken(this.tokenTypes.EQ, '==');
                this.advance(2);
            }
            // Single-character operators and delimiters
            else {
                this.readSingleCharToken(char);
            }
        }
        
        this.addToken(this.tokenTypes.EOF, '');
        
        if (this.verbose) {
            console.log('✅ Tokenization complete!');
            console.log(`📊 ${this.tokens.length} tokens generated`);
        }

        return this.tokens;
    }
    
    // Helpers for tokenization
    getCurrentChar() {
        return this.pos < this.input.length ? this.input[this.pos] : '\0';
    }
    
    peekChar(offset = 1) {
        const peekPos = this.pos + offset;
        return peekPos < this.input.length ? this.input[peekPos] : '\0';
    }
    
    advance(count = 1) {
        for (let i = 0; i < count; i++) {
            if (this.pos < this.input.length) {
                if (this.input[this.pos] === '\n') {
                    this.line++;
                    this.column = 1;
                } else {
                    this.column++;
                }
                this.pos++;
            }
        }
    }
    
    addToken(type, value, metadata = {}) {
        const token = {
            type: type,
            value: value,
            line: this.line,
            column: this.column - value.length,
            ...metadata
        };
        
        this.tokens.push(token);
        
        // Debug output (verbose only)
        if (this.verbose) {
            const philosophical = ['UBUNTU_ENTITY', 'WILL_TO_TRANSFORM', 'OVERCOME', 'REMAIN', 'TRANSCEND'].includes(type);
            const icon = philosophical ? '🔮' : type === 'IDENTIFIER' ? '🏷️' : type === 'NUMBER' ? '🔢' : '⚙️';
            console.log(`${icon} Token: ${type.padEnd(20)} | "${value}" | L${this.line}:C${this.column - value.length}`);
        }

        return token;
    }
    
    skipWhitespace() {
        while (this.pos < this.input.length && this.isWhitespace(this.getCurrentChar())) {
            this.advance();
        }
    }
    
    readString(quote) {
        let value = '';
        this.advance(); // Skip opening quote
        
        while (this.pos < this.input.length && this.getCurrentChar() !== quote) {
            if (this.getCurrentChar() === '\\') {
                this.advance(); // Skip escape character
                if (this.pos < this.input.length) {
                    // Handle escape sequences
                    const escaped = this.getCurrentChar();
                    switch (escaped) {
                        case 'n': value += '\n'; break;
                        case 't': value += '\t'; break;
                        case 'r': value += '\r'; break;
                        case '\\': value += '\\'; break;
                        case '"': value += '"'; break;
                        case "'": value += "'"; break;
                        default: value += escaped; break;
                    }
                    this.advance();
                }
            } else {
                value += this.getCurrentChar();
                this.advance();
            }
        }
        
        if (this.getCurrentChar() === quote) {
            this.advance(); // Skip closing quote
        }
        
        this.addToken(this.tokenTypes.STRING, value);
    }
    
    readNumber() {
        let value = '';
        let hasDot = false;
        
        while (this.pos < this.input.length && 
               (this.isDigit(this.getCurrentChar()) || 
                (this.getCurrentChar() === '.' && !hasDot))) {
            
            if (this.getCurrentChar() === '.') {
                hasDot = true;
            }
            
            value += this.getCurrentChar();
            this.advance();
        }
        
        this.addToken(this.tokenTypes.NUMBER, value, { 
            numericValue: parseFloat(value),
            isFloat: hasDot 
        });
    }
    
    readIdentifierOrKeyword() {
        let value = '';
        
        while (this.pos < this.input.length && 
               (this.isAlpha(this.getCurrentChar()) || 
                this.isDigit(this.getCurrentChar()) || 
                this.getCurrentChar() === '_')) {
            value += this.getCurrentChar();
            this.advance();
        }
        
        // Check whether it is a keyword
        const tokenType = this.keywords[value] || this.tokenTypes.IDENTIFIER;
        
        this.addToken(tokenType, value, {
            isKeyword: tokenType !== this.tokenTypes.IDENTIFIER
        });
    }
    
    readLineComment() {
        let value = '';
        this.advance(2); // Skip //
        
        while (this.pos < this.input.length && this.getCurrentChar() !== '\n') {
            value += this.getCurrentChar();
            this.advance();
        }
        
        this.addToken(this.tokenTypes.COMMENT, value.trim(), { commentType: 'line' });
    }
    
    readBlockComment() {
        let value = '';
        this.advance(2); // Skip /*
        
        while (this.pos < this.input.length - 1) {
            if (this.getCurrentChar() === '*' && this.peekChar() === '/') {
                this.advance(2); // Skip */
                break;
            }
            value += this.getCurrentChar();
            this.advance();
        }
        
        this.addToken(this.tokenTypes.COMMENT, value.trim(), { commentType: 'block' });
    }
    
    readSingleCharToken(char) {
        const tokenMap = {
            '{': this.tokenTypes.LBRACE,
            '}': this.tokenTypes.RBRACE,
            '(': this.tokenTypes.LPAREN,
            ')': this.tokenTypes.RPAREN,
            ';': this.tokenTypes.SEMICOLON,
            ':': this.tokenTypes.COLON,
            ',': this.tokenTypes.COMMA,
            '.': this.tokenTypes.DOT,
            '=': this.tokenTypes.ASSIGN,
            '>': this.tokenTypes.GT,
            '<': this.tokenTypes.LT
        };
        
        const tokenType = tokenMap[char] || this.tokenTypes.UNKNOWN;
        this.addToken(tokenType, char);
        this.advance();
    }
    
    // Utility-Methoden
    isWhitespace(char) {
        return /\s/.test(char);
    }
    
    isDigit(char) {
        return /\d/.test(char);
    }
    
    isAlpha(char) {
        return /[a-zA-Z]/.test(char);
    }
    
    // Pretty-print for tokens
    printTokens() {
        console.log('\n📋 TOKEN ANALYSIS:');
        console.log('═'.repeat(80));
        
        const philosophical = this.tokens.filter(t => 
            ['UBUNTU_ENTITY', 'WILL_TO_TRANSFORM', 'OVERCOME', 'REMAIN', 'TRANSCEND', 'COSMIC_SYNC'].includes(t.type)
        );
        
        const identifiers = this.tokens.filter(t => t.type === 'IDENTIFIER');
        const literals = this.tokens.filter(t => ['NUMBER', 'STRING', 'BOOLEAN'].includes(t.type));
        
        console.log(`🔮 Philosophical constructs: ${philosophical.length}`);
        philosophical.forEach(t => console.log(`   ${t.type}: "${t.value}"`));
        
        console.log(`🏷️  Identifiers: ${identifiers.length}`);
        identifiers.forEach(t => console.log(`   ${t.value}`));
        
        console.log(`📊 Literals: ${literals.length}`);
        literals.forEach(t => console.log(`   ${t.type}: ${t.value}`));
        
        console.log('═'.repeat(80));
        
        return this.tokens;
    }
    
    // Exportiere Tokens als JSON
    exportTokens() {
        return {
            metadata: {
                totalTokens: this.tokens.length,
                philosophicalConstructs: this.tokens.filter(t => 
                    ['UBUNTU_ENTITY', 'WILL_TO_TRANSFORM', 'OVERCOME', 'REMAIN', 'TRANSCEND'].includes(t.type)
                ).length,
                lines: this.line,
                timestamp: new Date().toISOString()
            },
            tokens: this.tokens
        };
    }
}

// Export for the browser and Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PhiloScriptLexer;
}