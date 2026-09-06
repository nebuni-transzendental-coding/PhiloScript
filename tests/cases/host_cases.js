// HOST_CASES - the one source of truth for the five host suites (lexer, parser,
// transpiler, integration, native). Consumed by the browser harnesses in tests/, by the
// regression guardrail (nagarjuna/tests/regression.test.html) and by the
// by a Node runner (<script> global in the browser, module.exports in Node).
//
// The checking logic is ported VERBATIM from the previous HTML harnesses -
// moved, not reinvented. Nothing added, nothing left out:
//   Lexer 8 · Parser 5 · Transpiler 6 · Integration 3 · Native 3 = 25.
// Native (3) was added in Phase 5; see the NATIVE section further down.
//
// Case contract: { name, description, run() }, where run() returns { passed, detail }.
// detail = the result/error text the HTML page shows today
// (token lists, generated JS code etc. as a string).
//
// env = { PhiloScriptLexer, PhiloScriptParser, PhiloScriptTranspiler } - the
// actual global class names from src/lexer.js, src/parser.js,
// src/transpiler.js (each exports its class directly via module.exports).
function makeHostCases(env) {
    const PhiloScriptLexer = env.PhiloScriptLexer;
    const PhiloScriptParser = env.PhiloScriptParser;
    const PhiloScriptTranspiler = env.PhiloScriptTranspiler;

    // Construct the lexer without arguments -> quiet (verbose defaults to false).
    function tokenize(code) {
        return new PhiloScriptLexer().tokenize(code);
    }

    // ===== LEXER (8) - check taken verbatim from tests/lexer.test.html runTest() =====
    // Compares the token type sequence against expectedTokens (JSON.stringify equality).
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

                    // Extra information the HTML page shows: token count + philosophical constructs.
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

    // ===== PARSER (5) - check taken verbatim from tests/parser.test.html runTest() =====
    // Checks node.type, and where applicable properties.length or Object.keys(branches).length.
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

                    // Validation exactly as in the original harness.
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

                    // detail mirrors the AST summary shown by the HTML page.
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

    // ===== TRANSPILER (6) - check taken verbatim from tests/transpiler.test.html runTest() =====
    // output.includes(str) for every shouldContain; with shouldExecute, also new Function(output).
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
        },
        {
            name: "String literal containing a quote",
            code: `ubuntu_entity Quoting { note: "he said \\"we are\\" and left"; }`,
            shouldContain: ['Quoting', 'note'],
            shouldExecute: true,
            description: "A quote inside a string closed the generated JS literal early and pushed the rest of the source into the output as code. shouldExecute is the real assertion here: the generated JavaScript has to compile."
        },
        {
            name: "Block comment spanning several lines",
            code: `/* first line\nsecond line */\nubuntu_entity Commented { v: 1; }`,
            shouldContain: ['Commented'],
            shouldExecute: true,
            description: "A multi-line comment emitted verbatim behind '//' left every line after the first outside the comment, as code."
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

                    // Are all required strings present?
                    let containsAll = tc.shouldContain.every(function (str) { return output.includes(str); });

                    // Check executability (compilation via new Function only, no call) - as in the original.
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
                        detail = 'output did not contain all of: ' + tc.shouldContain.join(', ');
                    }
                    return { passed: containsAll, detail: detail };
                } catch (error) {
                    return { passed: false, detail: 'Error: ' + error.message };
                }
            }
        };
    });

    // ===== INTEGRATION (3) - full pipeline, taken verbatim from tests/integration.test.html =====
    // tokenize -> parse -> transpile -> new Function(jsCode)() (real execution).
    // No DOM access in run(): the HTML page's updateStage() calls are pure UI and
    // were left out; the pipeline logic itself is identical.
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

                    // Stage 4: execute - real execution of the generated JS (as in the original).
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

                    // result.success was true in the original exactly when execution succeeded.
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

    // ===== NATIVE (3) — flux/transform as top-level statements in the host dispatch (Phase 5) =====
    // Checks that the two enforced sub-languages run natively through the SAME pipeline
    // (no longer merely "adjacent"): a mixed program is accepted and transpiled, and an
    // illegal sub-structure (dichotomy / cycle) is hard-rejected by the HOST pipeline -
    // the typed Level 3 code survives as parseError.philoRejection.code.
    //
    // Precondition: the host parser resolves FluxParser/SvabhavaChecker/TransformParser/
    // DichotomyChecker itself (globalThis in the browser, require in Node — resolveDep).
    // In the browser the sub-scripts must therefore be loaded via <script> (see
    // tests/native.test.html); the Node runner finds them via require.
    const nativeRaw = [
        {
            name: "Mixed native program (ubuntu + flux + transform)",
            code: `ubuntu_entity Sys { wisdom: 0.7; }
flux river {
    root source given_from world;
    stream arises_from { source } via identity;
}
transform crisis {
    facing dilemma against comfort {
        overcome: act();
        remain: wait();
        transcend: create_value() affirm_eternal;
    }
}`,
            expectAccept: true,
            expectBodyTypes: ['UbuntuEntity', 'FluxProgram', 'TransformProgram'],
            shouldContain: ['flux_river', 'transform_crisis'],
            description: "A .philo program with all three constructs passes through the pipeline (Phase 5 acceptance)"
        },
        {
            name: "Native transform rejects the dichotomy (BINARY_BRANCH)",
            code: `transform crisis {
    facing dilemma against comfort {
        overcome: act();
        remain: wait();
    }
}`,
            expectAccept: false,
            expectedCode: 'BINARY_BRANCH',
            description: "A binary branch in the native transform block stops the host pipeline with a typed code"
        },
        {
            name: "Native flux rejects the cycle (SVABHAVA_CYCLIC)",
            code: `flux loop {
    a arises_from { b };
    b arises_from { a };
}`,
            expectAccept: false,
            expectedCode: 'SVABHAVA_CYCLIC',
            description: "A cycle in the native flux block is rejected by the SvabhavaChecker via the host pipeline"
        }
    ];

    const native = nativeRaw.map(function (tc) {
        return {
            name: tc.name,
            description: tc.description,
            code: tc.code,
            run: function () {
                try {
                    const tokens = tokenize(tc.code);
                    const ast = new PhiloScriptParser(tokens).parse();
                    const errs = (ast.metadata && ast.metadata.parseErrors) || [];

                    if (tc.expectAccept) {
                        if (errs.length !== 0) {
                            return { passed: false, detail: 'Expected 0 parse errors, got ' + errs.length + ': ' + errs.map(function (e) { return e.message; }).join(' | ') };
                        }
                        const bodyTypes = ast.body.map(function (n) { return n.type; });
                        if (JSON.stringify(bodyTypes) !== JSON.stringify(tc.expectBodyTypes)) {
                            return { passed: false, detail: 'Body types: expected ' + JSON.stringify(tc.expectBodyTypes) + ', got ' + JSON.stringify(bodyTypes) };
                        }
                        const output = new PhiloScriptTranspiler().transpile(ast);
                        const containsAll = (tc.shouldContain || []).every(function (s) { return output.includes(s); });
                        if (!containsAll) {
                            return { passed: false, detail: 'Transpiled output did not contain all of: ' + tc.shouldContain.join(', ') };
                        }
                        let execError = null;
                        try { new Function(output); } catch (e) { execError = e.message; }
                        if (execError) {
                            return { passed: false, detail: 'Transpiled output not executable: ' + execError };
                        }
                        return { passed: true, detail: 'Body: ' + bodyTypes.join(' + ') + ' | transpiled output valid (' + output.split('\n').length + ' lines)' };
                    } else {
                        // Expected hard rejection: exactly one typed philoRejection code.
                        const rej = errs.find(function (e) { return e && e.philoRejection; });
                        const code = rej && rej.philoRejection.code;
                        const passed = errs.length >= 1 && code === tc.expectedCode &&
                            !ast.body.some(function (n) { return n.type === 'FluxProgram' || n.type === 'TransformProgram'; });
                        const detail = passed
                            ? 'Hard-rejected with [' + code + '] - no sub-program node produced'
                            : 'Expected rejection [' + tc.expectedCode + '], got code=' + code + ', errs=' + errs.length;
                        return { passed: passed, detail: detail };
                    }
                } catch (error) {
                    return { passed: false, detail: 'Error: ' + error.message };
                }
            }
        };
    });

    return { lexer: lexer, parser: parser, transpiler: transpiler, integration: integration, native: native };
}

// Export for the browser (global function) and Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { makeHostCases: makeHostCases };
}
