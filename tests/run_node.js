// run_node.js - reiner Node.js-Testrunner für PhiloScript.
// Lädt dieselben Fall-Dateien (tests/cases/*.js), die auch die Browser-Harnesses
// konsumieren, und führt sie ohne DOM / ohne Framework aus. Kein Hinzufügen,
// kein Weglassen von Fällen - nur Ausführung + Report.
//
// Aufruf: node tests/run_node.js  (bzw. npm test)
// Exit-Code: 0 wenn alles grün, sonst 1.

'use strict';

const path = require('path');

// ===== Module laden (Pfade relativ zu __dirname, laufen aus jedem CWD) =====
const PhiloScriptLexer = require(path.join(__dirname, '..', 'src', 'lexer.js'));
const PhiloScriptParser = require(path.join(__dirname, '..', 'src', 'parser.js'));
const PhiloScriptTranspiler = require(path.join(__dirname, '..', 'src', 'transpiler.js'));

const { FluxParser } = require(path.join(__dirname, '..', 'nagarjuna', 'src', 'flux_parser.js'));
const { SvabhavaChecker, checkFlux } = require(path.join(__dirname, '..', 'nagarjuna', 'src', 'svabhava_checker.js'));
const { NagarjunaInterpreter, SUNYA } = require(path.join(__dirname, '..', 'nagarjuna', 'src', 'nagarjuna_interpreter.js'));

const { TransformParser } = require(path.join(__dirname, '..', 'nietzsche', 'src', 'transform_parser.js'));
const { checkTransform } = require(path.join(__dirname, '..', 'nietzsche', 'src', 'dichotomy_checker.js'));

const { makeHostCases } = require(path.join(__dirname, 'cases', 'host_cases.js'));
const { SVABHAVA_CASES } = require(path.join(__dirname, 'cases', 'svabhava_cases.js'));
const { makeInterpreterCases } = require(path.join(__dirname, 'cases', 'interpreter_cases.js'));
const { DICHOTOMY_CASES } = require(path.join(__dirname, 'cases', 'dichotomy_cases.js'));

// ===== Report-Hilfsmittel =====
let totalPassed = 0;
let totalFailed = 0;
const suiteSummaries = [];

// parser.js/transpiler.js loggen beim Lauf Debug-Ausgaben. Während der
// Fall-Ausführung wird console.log gedämpft - genau wie in den Browser-
// Harnesses (regression.test.html); der Report selbst nutzt das Original.
const _origLog = console.log;
function quiet(fn) {
    console.log = function () {};
    try { return fn(); } finally { console.log = _origLog; }
}

function reportCase(passed, group, name, detail) {
    const status = passed ? 'PASS' : 'FAIL';
    let line = status + '  [' + group + '] ' + name;
    if (!passed && detail) {
        line += '\n       ' + String(detail).split('\n').join('\n       ');
    }
    console.log(line);
    if (passed) totalPassed++; else totalFailed++;
}

function finishSuite(suiteName, passed, failed) {
    const total = passed + failed;
    suiteSummaries.push(suiteName + ': ' + passed + '/' + total + ' passed');
    console.log('-- ' + suiteName + ': ' + passed + '/' + total + ' passed --\n');
}

// ===== Suite 1: Host (Lexer 8 · Parser 5 · Transpiler 4 · Integration 3 · Native 3) =====
function runHostSuite() {
    console.log('=== Suite: Host ===');
    let passed = 0, failed = 0;

    const groups = makeHostCases({
        PhiloScriptLexer: PhiloScriptLexer,
        PhiloScriptParser: PhiloScriptParser,
        PhiloScriptTranspiler: PhiloScriptTranspiler
    });

    // Reihenfolge: lexer, parser, transpiler, integration, native.
    // 'native' = flux/transform als Top-Level-Statements im Host-Dispatch (Phase 5);
    // der Host-Parser löst die Sub-Parser/Checker via require selbst auf.
    ['lexer', 'parser', 'transpiler', 'integration', 'native'].forEach(function (groupKey) {
        const cases = groups[groupKey];
        cases.forEach(function (tc) {
            let result;
            try {
                result = quiet(function () { return tc.run(); });
            } catch (e) {
                result = { passed: false, detail: 'Uncaught: ' + e.message };
            }
            reportCase(result.passed, groupKey, tc.name, result.detail);
            if (result.passed) passed++; else failed++;
        });
    });

    finishSuite('Host', passed, failed);
    return { passed: passed, failed: failed };
}

// ===== Suite 2: flux · svabhāva (13 Fälle) =====
function runSvabhavaSuite() {
    console.log('=== Suite: flux · svabhāva ===');
    let passed = 0, failed = 0;

    SVABHAVA_CASES.forEach(function (tc) {
        let ok, detail;
        try {
            const r = quiet(function () { return checkFlux(tc.source, PhiloScriptLexer, FluxParser); });
            if (tc.expectOk) {
                ok = !!r.ok;
                detail = ok ? undefined : 'Erwartet ok:true, erhalten: ' + JSON.stringify(r);
            } else {
                ok = !r.ok && r.code === tc.expectedCode;
                detail = ok ? undefined : 'Erwartet code=' + tc.expectedCode + ', erhalten: ' + JSON.stringify(r);
            }
        } catch (e) {
            ok = false;
            detail = 'Uncaught: ' + e.message;
        }
        reportCase(ok, 'svabhāva', tc.name, detail);
        if (ok) passed++; else failed++;
    });

    finishSuite('flux · svabhāva', passed, failed);
    return { passed: passed, failed: failed };
}

// ===== Suite 3: flux · interpreter (7 Suiten) =====
function runInterpreterSuite() {
    console.log('=== Suite: flux · interpreter ===');
    let passed = 0, failed = 0;

    function makeInterp(src) {
        const toks = new PhiloScriptLexer().tokenize(src);
        const p = new FluxParser(toks).parse();
        if (!p.ok) throw new Error('parse: ' + p.code);
        const c = new SvabhavaChecker().check(p.ast);
        if (!c.ok) throw new Error('check: ' + c.code);
        return new NagarjunaInterpreter(p.ast);
    }
    const approx = function (a, b) { return Math.abs(a - b) < 1e-9; };

    const suites = makeInterpreterCases({ makeInterp: makeInterp, approx: approx, SUNYA: SUNYA });

    suites.forEach(function (s) {
        let ok, detail;
        try {
            const I = quiet(function () { return s.build(); });
            ok = !!quiet(function () { return s.check(I); });
            detail = ok ? undefined : (s.desc || 'check() lieferte false');
        } catch (e) {
            ok = false;
            detail = 'Uncaught: ' + e.message;
        }
        reportCase(ok, 'interpreter', s.name, detail);
        if (ok) passed++; else failed++;
    });

    finishSuite('flux · interpreter', passed, failed);
    return { passed: passed, failed: failed };
}

// ===== Suite 4: transform · dichotomy (12 Fälle) =====
function runDichotomySuite() {
    console.log('=== Suite: transform · dichotomy ===');
    let passed = 0, failed = 0;

    DICHOTOMY_CASES.forEach(function (tc) {
        let ok, detail;
        try {
            const r = quiet(function () { return checkTransform(tc.source, PhiloScriptLexer, TransformParser); });
            if (tc.expectOk) {
                ok = !!r.ok;
                detail = ok ? undefined : 'Erwartet ok:true, erhalten: ' + JSON.stringify(r);
            } else {
                ok = !r.ok && r.code === tc.expectedCode;
                detail = ok ? undefined : 'Erwartet code=' + tc.expectedCode + ', erhalten: ' + JSON.stringify(r);
            }
        } catch (e) {
            ok = false;
            detail = 'Uncaught: ' + e.message;
        }
        reportCase(ok, 'dichotomy', tc.name, detail);
        if (ok) passed++; else failed++;
    });

    finishSuite('transform · dichotomy', passed, failed);
    return { passed: passed, failed: failed };
}

// ===== Alles ausführen =====
const host = runHostSuite();
const svabhava = runSvabhavaSuite();
const interpreter = runInterpreterSuite();
const dichotomy = runDichotomySuite();

console.log('=== Zusammenfassung ===');
suiteSummaries.forEach(function (line) { console.log(line); });
console.log(totalPassed + ' passed, ' + totalFailed + ' failed, ' + (totalPassed + totalFailed) + ' total');

process.exit(totalFailed === 0 ? 0 : 1);
