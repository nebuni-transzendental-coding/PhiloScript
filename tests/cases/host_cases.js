// HOST_CASES - eine Quelle der Wahrheit für die vier Host-Suiten (Lexer, Parser,
// Transpiler, Integration). Wird sowohl von den Browser-Harnesses in tests/
// als auch vom Regression-Guardrail (nagarjuna/tests/regression.test.html) und
// von einem Node-Runner konsumiert (<script>-Global im Browser, module.exports in Node).
//
// Die Prüf-Logik ist WÖRTLICH aus den bisherigen HTML-Harnesses portiert -
// verschoben, nicht neu erfunden. Nichts hinzugefügt, nichts weggelassen:
//   Lexer 8 · Parser 5 · Transpiler 4 · Integration 3.
//
// Fall-Vertrag: { name, description, run() } wobei run() { passed, detail } liefert.
// detail = der Ergebnis-/Fehlertext, den die HTML-Seite heute anzeigt
// (Token-Listen, generierter JS-Code etc. als String).
//
// env = { PhiloScriptLexer, PhiloScriptParser, PhiloScriptTranspiler } - die
// tatsächlichen globalen Klassennamen aus src/lexer.js, src/parser.js,
// src/transpiler.js (alle exportieren die Klasse direkt via module.exports).
function makeHostCases(env) {
    const PhiloScriptLexer = env.PhiloScriptLexer;
    const PhiloScriptParser = env.PhiloScriptParser;
    const PhiloScriptTranspiler = env.PhiloScriptTranspiler;

    // Lexer ohne Argumente konstruieren -> still (verbose default false).
    function tokenize(code) {
        return new PhiloScriptLexer().tokenize(code);
    }

    // ===== LEXER (8) — Prüfung wörtlich aus tests/lexer.test.html runTest() =====
    // Vergleicht die Token-Typ-Sequenz gegen expectedTokens (JSON.stringify-Gleichheit).
    const lexerRaw = [
        {
            name: "Simple ubuntu_entity",
            code: `ubuntu_entity MySys { wisdom: 0.7; }`,
            expectedTokens: ['UBUNTU_ENTITY', 'IDENTIFIER', 'LBRACE', 'IDENTIFIER', 'COLON', 'NUMBER', 'SEMICOLON', 'RBRACE', 'EOF'],
            description: "Test basic ubuntu_entity declaration with identifier and number"
        },
        {
            name: "Ubuntu Entity with String",
            code: `ubuntu_entity MySystem {
    wisdom: 0.7;
    consciousness: "emergent";
}`,
            expectedTokens: ['UBUNTU_ENTITY', 'IDENTIFIER', 'LBRACE', 'IDENTIFIER', 'COLON', 'NUMBER', 'SEMICOLON', 'IDENTIFIER', 'COLON', 'STRING', 'SEMICOLON', 'RBRACE', 'EOF'],
            description: "Test ubuntu_entity with properties and string values"
        },
        {
            name: "Will-to-Transform",
            code: `will_to_transform(dilemma) {
    overcome: transcend_binary();
    remain: embrace_paradox();
    transcend: emerge_synthesis();
}`,
            expectedTokens: ['WILL_TO_TRANSFORM', 'LPAREN', 'IDENTIFIER', 'RPAREN', 'LBRACE', 'OVERCOME', 'COLON', 'IDENTIFIER', 'LPAREN', 'RPAREN', 'SEMICOLON', 'REMAIN', 'COLON', 'IDENTIFIER', 'LPAREN', 'RPAREN', 'SEMICOLON', 'TRANSCEND', 'COLON', 'IDENTIFIER', 'LPAREN', 'RPAREN', 'SEMICOLON', 'RBRACE', 'EOF'],
            description: "Test three-way decision construct"
        },
        {
            name: "Cosmic Sync",
            code: `cosmic_sync lunar_ai {
    moon_phase: "waxing_gibbous";
    solar_activity: 847.3;
}`,
            expectedTokens: ['COSMIC_SYNC', 'IDENTIFIER', 'LBRACE', 'IDENTIFIER', 'COLON', 'STRING', 'SEMICOLON', 'IDENTIFIER', 'COLON', 'NUMBER', 'SEMICOLON', 'RBRACE', 'EOF'],
            description: "Test cosmic synchronization with moon phases"
        },
        {
            name: "Depends On & Emerges From",
            code: `ubuntu_entity mind {
    exists: depends_on(community);
    wisdom: emerges_from(interaction);
}`,
            expectedTokens: ['UBUNTU_ENTITY', 'IDENTIFIER', 'LBRACE', 'IDENTIFIER', 'COLON', 'DEPENDS_ON', 'LPAREN', 'IDENTIFIER', 'RPAREN', 'SEMICOLON', 'IDENTIFIER', 'COLON', 'EMERGES_FROM', 'LPAREN', 'IDENTIFIER', 'RPAREN', 'SEMICOLON', 'RBRACE', 'EOF'],
            description: "Test philosophical relationship operators"
        },
        {
            name: "Comments & Whitespace",
            code: `// This is a comment
ubuntu_entity /* inline */ system {
    /* Block comment */
    value: 42;
}`,
            expectedTokens: ['COMMENT', 'UBUNTU_ENTITY', 'COMMENT', 'IDENTIFIER', 'LBRACE', 'COMMENT', 'IDENTIFIER', 'COLON', 'NUMBER', 'SEMICOLON', 'RBRACE', 'EOF'],
            description: "Test line comments, block comments, and whitespace handling"
        },
        {
            name: "Keywords Test",
            code: `when eternal_recurrence { symbiotic_consciousness: transient; }`,
            expectedTokens: ['WHEN', 'ETERNAL_RECURRENCE', 'LBRACE', 'SYMBIOTIC_CONSCIOUSNESS', 'COLON', 'TRANSIENT', 'SEMICOLON', 'RBRACE', 'EOF'],
            description: "Test all philosophical keywords"
        },
        {
            name: "Numbers & Booleans",
            code: `ubuntu_entity vals { a: 42; b: 3.14; c: true; d: false; }`,
            expectedTokens: ['UBUNTU_ENTITY', 'IDENTIFIER', 'LBRACE', 'IDENTIFIER', 'COLON', 'NUMBER', 'SEMICOLON', 'IDENTIFIER', 'COLON', 'NUMBER', 'SEMICOLON', 'IDENTIFIER', 'COLON', 'BOOLEAN', 'SEMICOLON', 'IDENTIFIER', 'COLON', 'BOOLEAN', 'SEMICOLON', 'RBRACE', 'EOF'],
            description: "Test number parsing (integers, floats) and booleans"
        }
    ];

    const lexer = lexerRaw.map(function (tc) {
        return {
            name: tc.name,
            description: tc.description,
            code: tc.code,
            expectedTokens: tc.expectedTokens,
            run: function () {
                try {
                    const tokens = tokenize(tc.code);
                    const actualTypes = tokens.map(function (t) { return t.type; });
                    const passed = JSON.stringify(actualTypes) === JSON.stringify(tc.expectedTokens);

                    // Zusatzinfos, die die HTML-Seite anzeigt: Token-Zahl + philosophische Konstrukte.
                    const tokenCount = tokens.length;
                    const philosophicalCount = tokens.filter(function (t) {
                        return ['UBUNTU_ENTITY', 'WILL_TO_TRANSFORM', 'OVERCOME', 'REMAIN', 'TRANSCEND', 'COSMIC_SYNC'].indexOf(t.type) !== -1;
                    }).length;

                    let detail;
                    if (passed) {
                        detail = 'Tokens Generated: ' + tokenCount + ' | Philosophical Constructs: ' + philosophicalCount;
                    } else {
                        detail = 'Expected: ' + tc.expectedTokens.join(' → ') +
                            ' | Got: ' + actualTypes.join(' → ');
                    }
                    return { passed: passed, detail: detail };
                } catch (error) {
                    return { passed: false, detail: 'Error: ' + error.message };
                }
            }
        };
    });

    // ===== PARSER (5) — Prüfung wörtlich aus tests/parser.test.html runTest() =====
    // Prüft node.type, ggf. properties.length bzw. Object.keys(branches).length.
    const parserRaw = [
        {
            name: "Simple Ubuntu Entity",
            code: `ubuntu_entity MySys { wisdom: 0.7; }`,
            expectedNodeType: 'UbuntuEntity',
            expectedProperties: 1,
            description: "Test basic ubuntu_entity with one property"
        },
        {
            name: "Ubuntu Entity Multiple Properties",
            code: `ubuntu_entity MySystem {
    wisdom: 0.7;
    consciousness: "emergent";
}`,
            expectedNodeType: 'UbuntuEntity',
            expectedProperties: 2,
            description: "Test ubuntu_entity with multiple properties"
        },
        {
            name: "Will-to-Transform Basic",
            code: `will_to_transform(choice) {
    overcome: advance();
    remain: hold();
    transcend: synthesize();
}`,
            expectedNodeType: 'WillToTransform',
            expectedBranches: 3,
            description: "Test three-way decision construct"
        },
        {
            name: "Depends On Expression",
            code: `ubuntu_entity mind {
    exists: depends_on(community);
}`,
            expectedNodeType: 'UbuntuEntity',
            expectedProperties: 1,
            description: "Test philosophical dependency operator"
        },
        {
            name: "Emerges From Expression",
            code: `ubuntu_entity wisdom {
    knowledge: emerges_from(experience);
}`,
            expectedNodeType: 'UbuntuEntity',
            expectedProperties: 1,
            description: "Test emergence operator"
        }
    ];

    const parser = parserRaw.map(function (tc) {
        return {
            name: tc.name,
            description: tc.description,
            code: tc.code,
            run: function () {
                try {
                    const tokens = tokenize(tc.code);
                    const ast = new PhiloScriptParser(tokens).parse();

                    if (!ast || !ast.body || ast.body.length === 0) {
                        return { passed: false, detail: 'No statements generated' };
                    }

                    const firstNode = ast.body[0];

                    // Validierung exakt wie im Original-Harness.
                    let passed = true;
                    if (firstNode.type !== tc.expectedNodeType) {
                        passed = false;
                    }
                    if (tc.expectedProperties !== undefined) {
                        if (firstNode.properties && firstNode.properties.length !== tc.expectedProperties) {
                            passed = false;
                        }
                    }
                    if (tc.expectedBranches !== undefined) {
                        if (!firstNode.branches || Object.keys(firstNode.branches).length !== tc.expectedBranches) {
                            passed = false;
                        }
                    }

                    // detail spiegelt die AST-Zusammenfassung der HTML-Seite wider.
                    let detail = 'AST Generated: Type=' + firstNode.type;
                    if (firstNode.name) {
                        detail += ' Name=' + firstNode.name;
                    }
                    if (firstNode.properties && firstNode.properties.length > 0) {
                        detail += ' Properties=' + firstNode.properties.length;
                    }
                    if (firstNode.branches) {
                        detail += ' Branches=' + Object.keys(firstNode.branches).length + '/3';
                    }
                    detail += ' Tokens=' + tokens.length;
                    return { passed: passed, detail: detail };
                } catch (error) {
                    return { passed: false, detail: 'Parse Error: ' + error.message };
                }
            }
        };
    });

    // ===== TRANSPILER (4) — Prüfung wörtlich aus tests/transpiler.test.html runTest() =====
    // output.includes(str) für alle shouldContain; bei shouldExecute zusätzlich new Function(output).
    const transpilerRaw = [
        {
            name: "Simple Ubuntu Entity",
            code: `ubuntu_entity MySys { wisdom: 0.7; }`,
            shouldContain: ['UbuntuCollective', 'MySys', 'wisdom'],
            shouldExecute: true,
            description: "Test basic ubuntu_entity compilation"
        },
        {
            name: "Ubuntu with Multiple Properties",
            code: `ubuntu_entity System { wisdom: 0.7; consciousness: "emergent"; }`,
            shouldContain: ['System', 'wisdom', 'consciousness', 'emergent'],
            shouldExecute: true,
            description: "Test multi-property entity"
        },
        {
            name: "Will-to-Transform",
            code: `will_to_transform(x) { overcome: f1(); remain: f2(); transcend: f3(); }`,
            shouldContain: ['overcome', 'remain', 'transcend'],
            shouldExecute: true,
            description: "Test three-way decision logic"
        },
        {
            name: "Depends On Expression",
            code: `ubuntu_entity mind { exists: depends_on(community); }`,
            shouldContain: ['mind', 'dependsOn'],
            shouldExecute: true,
            description: "Test philosophical dependency"
        }
    ];

    const transpiler = transpilerRaw.map(function (tc) {
        return {
            name: tc.name,
            description: tc.description,
            code: tc.code,
            run: function () {
                try {
                    const tokens = tokenize(tc.code);
                    const ast = new PhiloScriptParser(tokens).parse();
                    const output = new PhiloScriptTranspiler().transpile(ast);

                    // Alle Pflicht-Strings enthalten?
                    let containsAll = tc.shouldContain.every(function (str) { return output.includes(str); });

                    // Ausführbarkeit prüfen (nur Kompilation via new Function, kein Aufruf) - wie im Original.
                    let executionError = null;
                    if (tc.shouldExecute) {
                        try {
                            new Function(output);
                        } catch (e) {
                            executionError = e.message;
                            containsAll = false;
                        }
                    }

                    let detail;
                    if (executionError) {
                        detail = 'Error: ' + executionError;
                    } else if (containsAll) {
                        detail = 'Generated JavaScript (' + output.split('\n').length + ' lines) | Tokens: ' +
                            tokens.length + ' | AST Nodes: ' + ast.body.length;
                    } else {
                        detail = 'output enthielt nicht alle: ' + tc.shouldContain.join(', ');
                    }
                    return { passed: containsAll, detail: detail };
                } catch (error) {
                    return { passed: false, detail: 'Error: ' + error.message };
                }
            }
        };
    });

    // ===== INTEGRATION (3) — Full-Pipeline wörtlich aus tests/integration.test.html =====
    // tokenize → parse → transpile → new Function(jsCode)() (echte Ausführung).
    // Kein DOM-Zugriff in run(): die updateStage()-Aufrufe der HTML-Seite sind reines
    // UI und wurden weggelassen; die eigentliche Pipeline-Logik bleibt identisch.
    const integrationRaw = [
        {
            name: "Minimal Working Example (MWE)",
            code: `ubuntu_entity TestSystem { value: 42; }`,
            description: "Simplest possible PhiloScript program"
        },
        {
            name: "Complete Ubuntu Entity",
            code: `ubuntu_entity CompleteSystem {
    name: "PhiloScript";
    version: 1.0;
    active: true;
}`,
            description: "Multi-property entity with various types"
        },
        {
            name: "Philosophical Operators",
            code: `ubuntu_entity Mind {
    thought: depends_on(consciousness);
}`,
            description: "Using philosophical dependency operator"
        }
    ];

    const integration = integrationRaw.map(function (tc) {
        return {
            name: tc.name,
            description: tc.description,
            code: tc.code,
            run: function () {
                const stages = {};
                try {
                    // Stage 1: Lexer
                    const tokens = tokenize(tc.code);
                    stages.lexer = {
                        tokenCount: tokens.length,
                        keywords: tokens.filter(function (t) { return t.type.indexOf('_') !== -1; }).length,
                        success: tokens.length > 0
                    };

                    // Stage 2: Parser
                    const ast = new PhiloScriptParser(tokens).parse();
                    stages.parser = {
                        nodeCount: ast.body.length,
                        hasErrors: ast.metadata.parseErrors.length > 0,
                        success: ast.body.length > 0
                    };

                    // Stage 3: Transpiler
                    const jsCode = new PhiloScriptTranspiler().transpile(ast);
                    stages.transpiler = {
                        lineCount: jsCode.split('\n').length,
                        hasUbuntuClass: jsCode.includes('UbuntuCollective'),
                        success: jsCode.length > 0
                    };

                    // Stage 4: Execute — echte Ausführung des generierten JS (wie im Original).
                    let executeOk = false;
                    let executeError = null;
                    try {
                        new Function(jsCode)();
                        stages.execute = { success: true, executable: true };
                        executeOk = true;
                    } catch (e) {
                        stages.execute = { success: false, executable: false, error: e.message };
                        executeError = e.message;
                    }

                    // result.success war im Original genau dann true, wenn Execute erfolgreich war.
                    const passed = executeOk;
                    let detail = 'Lexer Tokens: ' + stages.lexer.tokenCount +
                        ' | Parser Nodes: ' + stages.parser.nodeCount +
                        ' | Transpiler JS Lines: ' + stages.transpiler.lineCount +
                        ' | Execute: ' + (stages.execute.executable ? 'Valid JS' : 'No');
                    if (executeError) {
                        detail += ' | Execute Error: ' + executeError;
                    }
                    return { passed: passed, detail: detail };
                } catch (error) {
                    return { passed: false, detail: 'Fatal Error: ' + error.message };
                }
            }
        };
    });

    return { lexer: lexer, parser: parser, transpiler: transpiler, integration: integration };
}

// Export für Browser (globale Funktion) und Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { makeHostCases: makeHostCases };
}
