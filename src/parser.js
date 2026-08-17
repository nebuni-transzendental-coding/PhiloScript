// PhiloScript Parser - Transformiert Tokens zu Abstract Syntax Tree
// Fokus: ubuntu_entity Konstrukte als erster Schritt

class PhiloScriptParser {
    constructor(tokens) {
        this.tokens = tokens;
        this.pos = 0;
        this.errors = [];
    }
    
    // Hauptparser-Methode
    parse() {
        console.log('🌳 PhiloScript Parser startet AST-Generierung...');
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
        
        // Parse alle Top-Level Statements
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
        console.log(`🎯 AST generiert: ${ast.body.length} Statements`);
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
    
    // Ubuntu Entity Parser - Das Herzstück!
    parseUbuntuEntity() {
        console.log('🔮 Parsing Ubuntu Entity...');
        
        // Erwarte 'ubuntu_entity'
        this.expectToken('UBUNTU_ENTITY');
        
        // Erwarte Identifier (Name der Entity)
        const nameToken = this.expectToken('IDENTIFIER');
        const entityName = nameToken.value;
        
        console.log(`   📝 Entity Name: ${entityName}`);
        
        // Erwarte '{'
        this.expectToken('LBRACE');
        
        // Parse Properties
        const properties = [];
        
        while (!this.checkToken('RBRACE') && !this.isAtEnd()) {
            try {
                // Wächter (2026-08-17): FLUX/TRANSFORM sind nur auf Top-Level
                // verdrahtet (parseStatement()). Ohne diese Prüfung landet ein
                // verschachtelter flux-/transform-Block in parseProperty(), das
                // ein IDENTIFIER erwartet - der Fehlschlag sieht dann aus wie ein
                // gewöhnlicher Tippfehler ("Unexpected token: SEMICOLON"), nicht
                // wie eine philosophische Ablehnung. Siehe
                // REVIEW_Einbettung_von_OPUS5.md, Befund 2.
                const current = this.getCurrentToken();
                if (current && (current.type === 'FLUX' || current.type === 'TRANSFORM')) {
                    const lang = current.type === 'FLUX' ? 'flux' : 'transform';
                    const err = new Error(
                        `${lang}-Ablehnung [NESTED_SUBLANG] bei Zeile ${current.line}: ` +
                        `${lang}-Blöcke sind nur als Top-Level-Statement erlaubt, nicht verschachtelt in ${entityName}.`
                    );
                    err.philoRejection = { lang: lang, code: 'NESTED_SUBLANG', message: err.message };
                    throw err;
                }

                const property = this.parseProperty();
                properties.push(property);
                console.log(`   🏷️  Property: ${property.key} = ${property.value.type}`);
            } catch (error) {
                console.error(`   ❌ Property parse error: ${error.message}`);
                this.errors.push(error);
                this.skipToNextProperty();
            }
        }
        
        // Erwarte '}'
        this.expectToken('RBRACE');
        
        const ubuntuEntityNode = {
            type: 'UbuntuEntity',
            name: entityName,
            properties: properties,
            philosophical: {
                principle: 'ubuntu',
                meaning: 'ich bin, weil wir sind',
                collectiveDependency: true
            },
            location: {
                line: nameToken.line,
                column: nameToken.column
            }
        };
        
        console.log(`✨ Ubuntu Entity "${entityName}" erfolgreich geparst mit ${properties.length} Eigenschaften`);
        
        return ubuntuEntityNode;
    }
    
    // Will-to-Transform Parser - Nietzscheanische Entscheidungslogik!
    parseWillToTransform() {
        console.log('🔥 Parsing Will-to-Transform...');
        
        // Erwarte 'will_to_transform'
        const willToken = this.expectToken('WILL_TO_TRANSFORM');
        
        // Erwarte '(' für Condition
        this.expectToken('LPAREN');
        
        // Parse Condition (kann Expression oder Identifier sein)
        const condition = this.parseCondition();
        console.log(`   🎯 Condition: ${JSON.stringify(condition)}`);
        
        // Erwarte ')'
        this.expectToken('RPAREN');
        
        // Erwarte '{'
        this.expectToken('LBRACE');
        
        // Parse die drei philosophischen Branches
        const branches = {};
        const expectedBranches = ['overcome', 'remain', 'transcend'];
        
        while (!this.checkToken('RBRACE') && !this.isAtEnd()) {
            const branchToken = this.getCurrentToken();
            
            if (!['OVERCOME', 'REMAIN', 'TRANSCEND'].includes(branchToken.type)) {
                throw new Error(`Expected overcome, remain, or transcend but got ${branchToken.type} at line ${branchToken.line}`);
            }
            
            const branchName = branchToken.value;
            console.log(`   🌟 Parsing ${branchName} branch...`);
            
            this.advance(); // consume branch keyword
            this.expectToken('COLON');
            
            // Parse Branch Body (kann Block oder einzelnes Statement sein)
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
        
        // Erwarte '}'
        this.expectToken('RBRACE');
        
        // Validiere dass alle drei Branches vorhanden sind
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
                meaning: 'Nietzscheanische Überwindung binärer Logik',
                completeness: Object.keys(branches).length === 3 ? 'complete' : 'incomplete'
            },
            location: {
                line: willToken.line,
                column: willToken.column
            }
        };
        
        console.log(`✨ Will-to-Transform erfolgreich geparst (${Object.keys(branches).length}/3 branches)`);
        
        return willToTransformNode;
    }
    
    // ===== NATIVE SUB-SPRACHEN (Phase 5) =====
    // flux (Nagarjuna) und transform (Nietzsche) sind ab hier keine "adjacent"
    // Werkzeuge mehr, sondern Top-Level-Statements im Host-Parser-Dispatch. Der Host
    // fungiert nur als Verteiler: er schneidet die Tokens des Blocks heraus und
    // übergibt sie WÖRTLICH an den erzwingenden Sub-Parser + Checker. Level-3-
    // Enforcement passiert unverändert INNERHALB der Sub-Sprache; der Host bleibt
    // konstruktiv Level 1 (die eingestandene Erdungs-Caveat, siehe METHOD.md).
    //
    // Wichtig: die Sub-Parser erwarten den Block als vollständiges Programm (sie
    // prüfen atEnd()). Deshalb bekommt der Sub-Parser genau die Block-Tokens plus
    // ein synthetisches EOF - der Slice IST für ihn ein ganzes Sub-Programm. Die
    // Sub-Parser/Checker bleiben dadurch unberührt (Standalone-Nutzung + alle
    // bestehenden Suiten unverändert gültig).

    // Schneidet die Tokens von der aktuellen Position (FLUX/TRANSFORM) bis zur
    // schließenden '}' des Blocks heraus (Brace-Tiefe zählend), hängt ein EOF an
    // und bewegt this.pos hinter den Block. Wirft bei fehlender schließender Klammer.
    sliceBlockTokens(kindLabel) {
        const startTok = this.getCurrentToken();
        const start = this.pos;

        // Bis zur ersten '{' vorlaufen (der Sub-Parser prüft Name/Struktur selbst,
        // aber wir müssen die passende '}' über die Brace-Tiefe finden).
        let i = this.pos;
        while (i < this.tokens.length &&
               this.tokens[i].type !== 'LBRACE' &&
               this.tokens[i].type !== 'EOF') {
            i++;
        }
        if (i >= this.tokens.length || this.tokens[i].type !== 'LBRACE') {
            throw new Error(`${kindLabel}-Block bei Zeile ${startTok.line}: '{' nicht gefunden.`);
        }

        // Ab der öffnenden '{' die Tiefe zählen, bis sie wieder 0 erreicht.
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
            throw new Error(`${kindLabel}-Block bei Zeile ${startTok.line}: schließende '}' nicht gefunden.`);
        }

        // Slice = [start .. end] inklusive der schließenden '}', plus synthetisches EOF.
        const slice = this.tokens.slice(start, end + 1);
        slice.push({ type: 'EOF', value: '', line: this.tokens[end].line, column: 0 });

        // this.pos hinter den Block bewegen.
        this.pos = end + 1;

        return slice;
    }

    // Löst eine Sub-Sprachen-Abhängigkeit auf: bevorzugt ein Browser-Global (die
    // <script>-Klassen), fällt in Node auf require() zurück. Gleiches Idiom wie
    // checkFlux/checkTransform. globalName = Klassen-/Funktionsname, modPath =
    // Pfad relativ zu diesem src/-Verzeichnis, exportKey = Feld im module.exports.
    resolveDep(globalName, modPath, exportKey) {
        if (typeof globalThis !== 'undefined' && globalThis[globalName]) {
            return globalThis[globalName];
        }
        if (typeof module !== 'undefined' && module.exports) {
            // Node: relativ zu src/ auflösen.
            const mod = require(modPath);
            return exportKey ? mod[exportKey] : mod;
        }
        throw new Error(`Sub-Sprachen-Abhängigkeit '${globalName}' nicht verfügbar.`);
    }

    parseFluxProgram() {
        console.log('🌊 Parsing native flux-Block (Nagarjuna / Level-3)...');
        const startTok = this.getCurrentToken();
        const slice = this.sliceBlockTokens('flux');

        const FluxParser = this.resolveDep('FluxParser', '../nagarjuna/src/flux_parser.js', 'FluxParser');
        const SvabhavaChecker = this.resolveDep('SvabhavaChecker', '../nagarjuna/src/svabhava_checker.js', 'SvabhavaChecker');

        // Erst syntaktisch (Parser), dann semantisch (Checker) - genau wie checkFlux.
        const parsed = new FluxParser(slice).parse();
        const result = parsed.ok ? new SvabhavaChecker().check(parsed.ast) : parsed;

        if (!result.ok) {
            // Harte Ablehnung: der typisierte Code ist der Beweis, keine Warnung.
            // Er wird als Parse-Fehler nach oben gereicht (parse() sammelt ihn in
            // metadata.parseErrors); transpile() wirft bei nichtleeren parseErrors
            // (Wächter seit 2026-08-17, siehe transpiler.js) und produziert dann
            // kein JS.
            const err = new Error(
                `flux-Ablehnung [${result.code}] bei Zeile ${startTok.line}: ${result.message}`
            );
            err.philoRejection = { lang: 'flux', code: result.code, message: result.message };
            throw err;
        }

        console.log(`✨ flux-Programm "${result.ast.name}" nativ akzeptiert (Level-3 erzwungen).`);
        return {
            type: 'FluxProgram',
            name: result.ast.name,
            sub: result.ast,               // eingebetteter Sub-AST
            philosophical: {
                principle: 'nagarjuna',
                dimension: 'Datengraph',
                meaning: 'svabhāva (inhärente Existenz) ist grammatikalisch unausdrückbar',
                level: 3
            },
            location: { line: startTok.line, column: startTok.column }
        };
    }

    parseTransformProgram() {
        console.log('🔥 Parsing native transform-Block (Nietzsche / Level-3)...');
        const startTok = this.getCurrentToken();
        const slice = this.sliceBlockTokens('transform');

        const TransformParser = this.resolveDep('TransformParser', '../nietzsche/src/transform_parser.js', 'TransformParser');
        const DichotomyChecker = this.resolveDep('DichotomyChecker', '../nietzsche/src/dichotomy_checker.js', 'DichotomyChecker');

        const parsed = new TransformParser(slice).parse();
        const result = parsed.ok ? new DichotomyChecker().check(parsed.ast) : parsed;

        if (!result.ok) {
            const err = new Error(
                `transform-Ablehnung [${result.code}] bei Zeile ${startTok.line}: ${result.message}`
            );
            err.philoRejection = { lang: 'transform', code: result.code, message: result.message };
            throw err;
        }

        console.log(`✨ transform-Programm "${result.ast.name}" nativ akzeptiert (Level-3 erzwungen).`);
        return {
            type: 'TransformProgram',
            name: result.ast.name,
            sub: result.ast,
            philosophical: {
                principle: 'nietzsche',
                dimension: 'Kontrollfluss',
                meaning: 'binäres Entscheiden (die Dichotomie) ist grammatikalisch unausdrückbar',
                level: 3
            },
            location: { line: startTok.line, column: startTok.column }
        };
    }

    // Parse Condition für Will-to-Transform
    parseCondition() {
        // Für jetzt: einfache Expressions, kann später erweitert werden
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
            // Für komplexere Conditions später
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
        const current = this.getCurrentToken();
        
        if (!current || ['OVERCOME', 'REMAIN', 'TRANSCEND', 'RBRACE'].includes(current.type)) {
            return null;
        }
        
        if (current.type === 'IDENTIFIER') {
            // Funktionsaufruf oder Assignment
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
    
    // Nietzscheanische Bedeutungen der Branches
    getNietzscheanMeaning(branchName) {
        const meanings = {
            'overcome': 'Überwindung - Transzendiere die gegenwärtige Situation durch kreativen Willen',
            'remain': 'Verweilen - Akzeptiere die Spannung und nutze sie als kreative Kraft', 
            'transcend': 'Selbstüberwindung - Erschaffe eine völlig neue Dimension jenseits der Dichotomie'
        };
        return meanings[branchName] || 'Unbekannte Nietzscheanische Bewegung';
    }
    
    // Property Parser (key: value;)
    parseProperty() {
        // Erwarte Property Name
        const keyToken = this.expectToken('IDENTIFIER');
        const key = keyToken.value;
        
        // Erwarte ':'
        this.expectToken('COLON');
        
        // Parse Value (kann verschiedene Typen sein)
        const value = this.parseValue();
        
        // Erwarte ';'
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
            meaning: 'Ubuntu-Prinzip: Existenz durch Abhängigkeit'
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
            
            // Sync auf nächstes Statement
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
                break; // Nächste Property gefunden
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
            
            // Print alle Branches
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
            console.log(`${spaces}✨ EmergesFrom (Emergenz):`);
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