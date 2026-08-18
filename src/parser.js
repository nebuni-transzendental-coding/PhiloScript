// PhiloScript Parser - Transformiert Tokens zu Abstract Syntax Tree
// Focus: ubuntu_entity constructs as the first step

class PhiloScriptParser {
    constructor(tokens) {
        this.tokens = tokens;
        this.pos = 0;
        this.errors = [];
    }
    
    // Main parser method
    parse() {
        console.log('🌳 PhiloScript parser starting AST generation...');
        console.log(`📥 Input: ${this.tokens.length} Tokens`);
        console.log('─'.repeat(60));
        
        const ast = {
            type: 'Program',
            body: [],
            metadata: {
                timestamp: new Date().toISOString(),
                tokenCount: this.tokens.length,
                parseErrors: []
            }
        };
        
        // Parse all top-level statements
        while (!this.isAtEnd()) {
            try {
                const statement = this.parseStatement();
                if (statement) {
                    ast.body.push(statement);
                    console.log(`✅ Statement parsed: ${statement.type}`);
                }
            } catch (error) {
                console.error(`❌ Parse Error: ${error.message}`);
                this.errors.push(error);
                this.synchronize(); // Error recovery
            }
        }
        
        ast.metadata.parseErrors = this.errors;
        
        console.log('─'.repeat(60));
        console.log(`🎯 AST generated: ${ast.body.length} Statements`);
        console.log(`⚠️  Parsing Errors: ${this.errors.length}`);
        
        return ast;
    }
    
    // Parse verschiedene Statement-Typen
    parseStatement() {
        const current = this.getCurrentToken();
        
        if (!current) return null;
        
        switch (current.type) {
            case 'UBUNTU_ENTITY':
                return this.parseUbuntuEntity();
            case 'WILL_TO_TRANSFORM':
                return this.parseWillToTransform();
            case 'FLUX':
                return this.parseFluxProgram();
            case 'TRANSFORM':
                return this.parseTransformProgram();
            case 'COMMENT':
                return this.parseComment();
            default:
                throw new Error(`Unexpected token: ${current.type} "${current.value}" at line ${current.line}`);
        }
    }
    
    // Ubuntu entity parser - the centrepiece.
    parseUbuntuEntity() {
        console.log('🔮 Parsing Ubuntu Entity...');
        
        // Expect 'ubuntu_entity'
        this.expectToken('UBUNTU_ENTITY');
        
        // Expect an identifier (the entity name)
        const nameToken = this.expectToken('IDENTIFIER');
        const entityName = nameToken.value;
        
        console.log(`   📝 Entity Name: ${entityName}`);
        
        // Expect '{'
        this.expectToken('LBRACE');
        
        // Parse Properties
        const properties = [];
        
        while (!this.checkToken('RBRACE') && !this.isAtEnd()) {
            try {
                this.guardNestedSubLanguage(entityName);

                const property = this.parseProperty();
                properties.push(property);
                console.log(`   🏷️  Property: ${property.key} = ${property.value.type}`);
            } catch (error) {
                console.error(`   ❌ Property parse error: ${error.message}`);
                this.errors.push(error);
                this.skipToNextProperty();
            }
        }
        
        // Expect '}'
        this.expectToken('RBRACE');
        
        const ubuntuEntityNode = {
            type: 'UbuntuEntity',
            name: entityName,
            properties: properties,
            philosophical: {
                principle: 'ubuntu',
                meaning: 'I am because we are',
                collectiveDependency: true
            },
            location: {
                line: nameToken.line,
                column: nameToken.column
            }
        };
        
        console.log(`✨ Ubuntu Entity "${entityName}" parsed successfully with ${properties.length} properties`);
        
        return ubuntuEntityNode;
    }
    
    // FLUX/TRANSFORM are wired up at the top level only (parseStatement()). Anywhere
    // else the tokens fall into a parser that expects something quite different, and
    // the failure reads as an ordinary typo ("Unexpected token: SEMICOLON",
    // "Expected overcome, remain, or transcend") rather than as a philosophical
    // rejection. A reader cannot tell a rejected program from a mistyped one.
    //
    // The top-level-only dispatch itself is a design decision and stays. What this
    // guard fixes is the kind of failure, and it has to sit at every point where
    // host code can contain further statements - one place per container, or the
    // repair only holds for the container that happened to be checked.
    // See REVIEW_embedding.md, finding 2.
    guardNestedSubLanguage(containerLabel) {
        const current = this.getCurrentToken();
        if (!current || (current.type !== 'FLUX' && current.type !== 'TRANSFORM')) return;

        const lang = current.type === 'FLUX' ? 'flux' : 'transform';
        const err = new Error(
            `${lang} rejection [NESTED_SUBLANG] at line ${current.line}: ` +
            `${lang} blocks are only allowed as a top-level statement, not nested inside ${containerLabel}.`
        );
        err.philoRejection = { lang: lang, code: 'NESTED_SUBLANG', message: err.message };
        throw err;
    }

    // Will-to-Transform parser - Nietzschean decision logic.
    parseWillToTransform() {
        console.log('🔥 Parsing Will-to-Transform...');
        
        // Expect 'will_to_transform'
        const willToken = this.expectToken('WILL_TO_TRANSFORM');
        
        // Expect '(' for the condition
        this.expectToken('LPAREN');
        
        // Parse the condition (may be an expression or an identifier)
        const condition = this.parseCondition();
        console.log(`   🎯 Condition: ${JSON.stringify(condition)}`);
        
        // Expect ')'
        this.expectToken('RPAREN');
        
        // Expect '{'
        this.expectToken('LBRACE');
        
        // Parse the three philosophical branches
        const branches = {};
        const expectedBranches = ['overcome', 'remain', 'transcend'];
        
        while (!this.checkToken('RBRACE') && !this.isAtEnd()) {
            this.guardNestedSubLanguage('will_to_transform');

            const branchToken = this.getCurrentToken();
            
            if (!['OVERCOME', 'REMAIN', 'TRANSCEND'].includes(branchToken.type)) {
                throw new Error(`Expected overcome, remain, or transcend but got ${branchToken.type} at line ${branchToken.line}`);
            }
            
            const branchName = branchToken.value;
            console.log(`   🌟 Parsing ${branchName} branch...`);
            
            this.advance(); // consume branch keyword
            this.expectToken('COLON');
            
            // Parse the branch body (may be a block or a single statement)
            const branchBody = this.parseBranchBody();
            
            branches[branchName] = {
                type: `${branchName.charAt(0).toUpperCase() + branchName.slice(1)}Branch`,
                philosophical: {
                    meaning: this.getNietzscheanMeaning(branchName),
                    principle: 'will-to-power'
                },
                body: branchBody,
                location: {
                    line: branchToken.line,
                    column: branchToken.column
                }
            };
            
            console.log(`   ✅ ${branchName} branch parsed with ${branchBody.length} statements`);
        }
        
        // Expect '}'
        this.expectToken('RBRACE');
        
        // Validate that all three branches are present
        for (const expectedBranch of expectedBranches) {
            if (!branches[expectedBranch]) {
                console.warn(`⚠️  Missing ${expectedBranch} branch - Nietzschean logic incomplete!`);
            }
        }
        
        const willToTransformNode = {
            type: 'WillToTransform',
            condition: condition,
            branches: branches,
            philosophical: {
                principle: 'will-to-power',
                meaning: 'Nietzschean overcoming of binary logic',
                completeness: Object.keys(branches).length === 3 ? 'complete' : 'incomplete'
            },
            location: {
                line: willToken.line,
                column: willToken.column
            }
        };
        
        console.log(`✨ Will-to-Transform parsed successfully (${Object.keys(branches).length}/3 branches)`);
        
        return willToTransformNode;
    }
    
    // ===== NATIVE SUB-LANGUAGES (Phase 5) =====
    // From here on, flux (Nagarjuna) and transform (Nietzsche) are no longer
    // "adjacent" tools but top-level statements in the host parser dispatch. The
    // host acts only as a router: it slices out the block's tokens and hands them
    // VERBATIM to the enforcing sub-parser + checker. Level 3 enforcement happens
    // unchanged INSIDE the sub-language; the host stays constructively Level 1
    // (the admitted grounding caveat, see METHOD.md).
    //
    // Important: the sub-parsers expect the block to be a complete program (they
    // check atEnd()). The sub-parser therefore receives exactly the block's tokens
    // plus a synthetic EOF - to it, the slice IS a whole sub-program. This leaves
    // the sub-parsers and checkers untouched (standalone use and all existing
    // suites remain valid unchanged).

    // Slices the tokens from the current position (FLUX/TRANSFORM) to the block's
    // closing '}' (counting brace depth), appends an EOF, and moves this.pos past
    // the block. Throws when the closing brace is missing.
    sliceBlockTokens(kindLabel) {
        const startTok = this.getCurrentToken();
        const start = this.pos;

        // Advance to the first '{' (the sub-parser checks name and structure itself,
        // but we need to find the matching '}' via brace depth).
        let i = this.pos;
        while (i < this.tokens.length &&
               this.tokens[i].type !== 'LBRACE' &&
               this.tokens[i].type !== 'EOF') {
            i++;
        }
        if (i >= this.tokens.length || this.tokens[i].type !== 'LBRACE') {
            throw new Error(`${kindLabel}block at line ${startTok.line}: '{' not found.`);
        }

        // From the opening '{', count depth until it returns to 0.
        let depth = 0;
        let end = -1;
        for (let j = i; j < this.tokens.length; j++) {
            const t = this.tokens[j];
            if (t.type === 'LBRACE') depth++;
            else if (t.type === 'RBRACE') {
                depth--;
                if (depth === 0) { end = j; break; }
            } else if (t.type === 'EOF') {
                break;
            }
        }
        if (end === -1) {
            throw new Error(`${kindLabel}block at line ${startTok.line}: closing '}' not found.`);
        }

        // Slice = [start .. end] including the closing '}', plus a synthetic EOF.
        const slice = this.tokens.slice(start, end + 1);
        slice.push({ type: 'EOF', value: '', line: this.tokens[end].line, column: 0 });

        // Move this.pos past the block.
        this.pos = end + 1;

        return slice;
    }

    // Resolves a sub-language dependency: prefers a browser global (the
    // <script> classes), falls back to require() in Node. Same idiom as
    // checkFlux/checkTransform. globalName = class/function name, modPath =
    // path relative to this src/ directory, exportKey = field in module.exports.
    resolveDep(globalName, modPath, exportKey) {
        if (typeof globalThis !== 'undefined' && globalThis[globalName]) {
            return globalThis[globalName];
        }
        if (typeof module !== 'undefined' && module.exports) {
            // Node: resolve relative to src/.
            const mod = require(modPath);
            return exportKey ? mod[exportKey] : mod;
        }
        throw new Error(`Sub-language dependency '${globalName}' not available.`);
    }

    parseFluxProgram() {
        console.log('🌊 parsing native flux block (Nagarjuna / Level 3)...');
        const startTok = this.getCurrentToken();
        const slice = this.sliceBlockTokens('flux');

        const FluxParser = this.resolveDep('FluxParser', '../nagarjuna/src/flux_parser.js', 'FluxParser');
        const SvabhavaChecker = this.resolveDep('SvabhavaChecker', '../nagarjuna/src/svabhava_checker.js', 'SvabhavaChecker');

        // Syntax first (parser), then semantics (checker) - exactly like checkFlux.
        const parsed = new FluxParser(slice).parse();
        const result = parsed.ok ? new SvabhavaChecker().check(parsed.ast) : parsed;

        if (!result.ok) {
            // Hard rejection: the typed code is the proof, not a warning.
            // It is passed upwards as a parse error (parse() collects it in
            // metadata.parseErrors); transpile() throws on non-empty parseErrors
            // (guard since 2026-08-17, see transpiler.js) and then produces
            // no JS at all.
            const err = new Error(
                `fluxrejection [${result.code}] at line ${startTok.line}: ${result.message}`
            );
            err.philoRejection = { lang: 'flux', code: result.code, message: result.message };
            throw err;
        }

        console.log(`✨ flux-Programm "${result.ast.name}" accepted natively (Level 3 enforced).`);
        return {
            type: 'FluxProgram',
            name: result.ast.name,
            sub: result.ast,               // eingebetteter Sub-AST
            philosophical: {
                principle: 'nagarjuna',
                dimension: 'Datengraph',
                meaning: 'svabhāva (inherent existence) is not expressible in this grammar',
                level: 3
            },
            location: { line: startTok.line, column: startTok.column }
        };
    }

    parseTransformProgram() {
        console.log('🔥 parsing native transform block (Nietzsche / Level 3)...');
        const startTok = this.getCurrentToken();
        const slice = this.sliceBlockTokens('transform');

        const TransformParser = this.resolveDep('TransformParser', '../nietzsche/src/transform_parser.js', 'TransformParser');
        const DichotomyChecker = this.resolveDep('DichotomyChecker', '../nietzsche/src/dichotomy_checker.js', 'DichotomyChecker');

        const parsed = new TransformParser(slice).parse();
        const result = parsed.ok ? new DichotomyChecker().check(parsed.ast) : parsed;

        if (!result.ok) {
            const err = new Error(
                `transformrejection [${result.code}] at line ${startTok.line}: ${result.message}`
            );
            err.philoRejection = { lang: 'transform', code: result.code, message: result.message };
            throw err;
        }

        console.log(`✨ transform-Programm "${result.ast.name}" accepted natively (Level 3 enforced).`);
        return {
            type: 'TransformProgram',
            name: result.ast.name,
            sub: result.ast,
            philosophical: {
                principle: 'nietzsche',
                dimension: 'Kontrollfluss',
                meaning: 'binary deciding (the dichotomy) is not expressible in this grammar',
                level: 3
            },
            location: { line: startTok.line, column: startTok.column }
        };
    }

    // Parse the condition for Will-to-Transform
    parseCondition() {
        // For now: simple expressions; can be extended later
        const current = this.getCurrentToken();
        
        if (current.type === 'IDENTIFIER') {
            this.advance();
            return {
                type: 'Identifier',
                name: current.value
            };
        } else if (current.type === 'STRING') {
            this.advance();
            return {
                type: 'StringLiteral',
                value: current.value
            };
        } else {
            // For more complex conditions later
            return this.parseValue();
        }
    }
    
    // Parse Branch Body (Statements innerhalb overcome/remain/transcend)
    parseBranchBody() {
        const statements = [];
        
        // Block-Syntax: { statements }
        if (this.checkToken('LBRACE')) {
            this.expectToken('LBRACE');
            
            while (!this.checkToken('RBRACE') && !this.isAtEnd()) {
                const stmt = this.parseBranchStatement();
                if (stmt) {
                    statements.push(stmt);
                }
            }
            
            this.expectToken('RBRACE');
        }
        // Einzelnes Statement mit Semicolon
        else {
            const stmt = this.parseBranchStatement();
            if (stmt) {
                statements.push(stmt);
            }
        }
        
        return statements;
    }
    
    // Parse einzelne Statements innerhalb von Branches
    parseBranchStatement() {
        // Both branch-body forms funnel through here, so one guard covers the block
        // form and the single-statement form. Without it the fallback at the bottom
        // ("skip unknown tokens") swallows a nested flux/transform block silently.
        this.guardNestedSubLanguage('a will_to_transform branch');

        const current = this.getCurrentToken();
        
        if (!current || ['OVERCOME', 'REMAIN', 'TRANSCEND', 'RBRACE'].includes(current.type)) {
            return null;
        }
        
        if (current.type === 'IDENTIFIER') {
            // Function call or assignment
            const name = current.value;
            this.advance();
            
            if (this.checkToken('LPAREN')) {
                // Funktionsaufruf
                this.expectToken('LPAREN');
                
                // Parse Arguments (vereinfacht)
                const args = [];
                while (!this.checkToken('RPAREN') && !this.isAtEnd()) {
                    args.push(this.parseValue());
                    if (this.checkToken('COMMA')) {
                        this.advance();
                    }
                }
                
                this.expectToken('RPAREN');
                this.expectToken('SEMICOLON');
                
                return {
                    type: 'FunctionCall',
                    name: name,
                    arguments: args
                };
            }
        }
        
        // Fallback: Skip unknown tokens
        this.advance();
        return null;
    }
    
    // Nietzschean meanings of the branches
    getNietzscheanMeaning(branchName) {
        const meanings = {
            'overcome': 'Overcoming - transcend the present situation through creative will',
            'remain': 'Remaining - accept the tension and use it as a creative force', 
            'transcend': 'Self-overcoming - create an entirely new dimension beyond the dichotomy'
        };
        return meanings[branchName] || 'Unbekannte Nietzscheanische Bewegung';
    }
    
    // Property Parser (key: value;)
    parseProperty() {
        // Expect a property name
        const keyToken = this.expectToken('IDENTIFIER');
        const key = keyToken.value;
        
        // Expect ':'
        this.expectToken('COLON');
        
        // Parse the value (may be one of several types)
        const value = this.parseValue();
        
        // Expect ';'
        this.expectToken('SEMICOLON');
        
        return {
            type: 'Property',
            key: key,
            value: value,
            location: {
                line: keyToken.line,
                column: keyToken.column
            }
        };
    }
    
    // Value Parser - Verschiedene Datentypen
    parseValue() {
        const current = this.getCurrentToken();
        
        if (!current) {
            throw new Error('Expected value but reached end of input');
        }
        
        switch (current.type) {
            case 'NUMBER':
                this.advance();
                return {
                    type: 'NumberLiteral',
                    value: parseFloat(current.value),
                    raw: current.value
                };
                
            case 'STRING':
                this.advance();
                return {
                    type: 'StringLiteral',
                    value: current.value,
                    raw: `"${current.value}"`
                };
                
            case 'BOOLEAN':
                this.advance();
                return {
                    type: 'BooleanLiteral',
                    value: current.value === 'true',
                    raw: current.value
                };
                
            case 'IDENTIFIER':
                this.advance();
                return {
                    type: 'Identifier',
                    name: current.value
                };
                
            case 'DEPENDS_ON':
                return this.parseDependsOnExpression();
                
            case 'EMERGES_FROM':
                return this.parseEmergesFromExpression();
                
            default:
                throw new Error(`Unexpected value type: ${current.type} "${current.value}"`);
        }
    }
    
    // Philosophische Expressions
    parseDependsOnExpression() {
        this.expectToken('DEPENDS_ON');
        this.expectToken('LPAREN');
        
        const dependency = this.parseValue();
        
        this.expectToken('RPAREN');
        
        return {
            type: 'DependsOnExpression',
            philosophical: true,
            dependency: dependency,
            meaning: 'Ubuntu principle: existence through dependence'
        };
    }
    
    parseEmergesFromExpression() {
        this.expectToken('EMERGES_FROM');
        this.expectToken('LPAREN');
        
        const source = this.parseValue();
        
        this.expectToken('RPAREN');
        
        return {
            type: 'EmergesFromExpression',
            philosophical: true,
            source: source,
            meaning: 'Emergenz-Prinzip: Entstehung aus komplexeren Systemen'
        };
    }
    
    // Kommentar Parser
    parseComment() {
        const token = this.getCurrentToken();
        this.advance();
        
        return {
            type: 'Comment',
            content: token.value,
            commentType: token.commentType || 'line'
        };
    }
    
    // ===== PARSER UTILITIES =====
    
    getCurrentToken() {
        return this.pos < this.tokens.length ? this.tokens[this.pos] : null;
    }
    
    advance() {
        if (!this.isAtEnd()) {
            this.pos++;
        }
        return this.tokens[this.pos - 1];
    }
    
    isAtEnd() {
        const current = this.getCurrentToken();
        return !current || current.type === 'EOF';
    }
    
    checkToken(expectedType) {
        const current = this.getCurrentToken();
        return current && current.type === expectedType;
    }
    
    expectToken(expectedType) {
        const current = this.getCurrentToken();
        
        if (!current) {
            throw new Error(`Expected ${expectedType} but reached end of input`);
        }
        
        if (current.type !== expectedType) {
            throw new Error(`Expected ${expectedType} but got ${current.type} "${current.value}" at line ${current.line}`);
        }
        
        return this.advance();
    }
    
    // Error Recovery
    synchronize() {
        while (!this.isAtEnd()) {
            const current = this.getCurrentToken();
            
            // Sync to the next statement
            if (['UBUNTU_ENTITY', 'WILL_TO_TRANSFORM', 'FLUX', 'TRANSFORM', 'COSMIC_SYNC'].includes(current.type)) {
                break;
            }
            
            this.advance();
        }
    }
    
    skipToNextProperty() {
        while (!this.isAtEnd() && !this.checkToken('RBRACE')) {
            if (this.checkToken('IDENTIFIER') && 
                this.pos + 1 < this.tokens.length && 
                this.tokens[this.pos + 1].type === 'COLON') {
                break; // next property found
            }
            this.advance();
        }
    }
    
    // AST Pretty Print
    printAST(ast, indent = 0) {
        const spaces = '  '.repeat(indent);
        
        if (ast.type === 'Program') {
            console.log(`${spaces}📋 Program:`);
            ast.body.forEach(stmt => this.printAST(stmt, indent + 1));
        }
        else if (ast.type === 'UbuntuEntity') {
            console.log(`${spaces}🔮 UbuntuEntity "${ast.name}":`);
            console.log(`${spaces}  💭 Philosophical: ${ast.philosophical.meaning}`);
            ast.properties.forEach(prop => this.printAST(prop, indent + 1));
        }
        else if (ast.type === 'WillToTransform') {
            console.log(`${spaces}🔥 WillToTransform:`);
            console.log(`${spaces}  🎯 Condition:`);
            this.printAST(ast.condition, indent + 2);
            console.log(`${spaces}  💭 Philosophical: ${ast.philosophical.meaning}`);
            console.log(`${spaces}  📊 Completeness: ${ast.philosophical.completeness}`);
            
            // Print all branches
            Object.entries(ast.branches).forEach(([branchName, branch]) => {
                console.log(`${spaces}  🌟 ${branchName.toUpperCase()} Branch:`);
                console.log(`${spaces}    💡 ${branch.philosophical.meaning}`);
                branch.body.forEach(stmt => this.printAST(stmt, indent + 2));
            });
        }
        else if (ast.type === 'FunctionCall') {
            console.log(`${spaces}📞 FunctionCall "${ast.name}":`);
            ast.arguments.forEach(arg => this.printAST(arg, indent + 1));
        }
        else if (ast.type === 'Property') {
            console.log(`${spaces}🏷️  Property "${ast.key}":`);
            this.printAST(ast.value, indent + 1);
        }
        else if (ast.type === 'NumberLiteral') {
            console.log(`${spaces}🔢 Number: ${ast.value}`);
        }
        else if (ast.type === 'StringLiteral') {
            console.log(`${spaces}📝 String: "${ast.value}"`);
        }
        else if (ast.type === 'DependsOnExpression') {
            console.log(`${spaces}🤝 DependsOn (Ubuntu):`);
            this.printAST(ast.dependency, indent + 1);
        }
        else if (ast.type === 'EmergesFromExpression') {
            console.log(`${spaces}✨ EmergesFrom (emergence):`);
            this.printAST(ast.source, indent + 1);
        }
        else {
            console.log(`${spaces}${ast.type}: ${JSON.stringify(ast)}`);
        }
    }
}

// Export
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PhiloScriptParser;
}