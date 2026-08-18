// falsify_dispatch.js - a falsifier suite for the EMBEDDING, not for the language.
//
// Origin: METHOD.md names the thinnest point of the proof itself -
//   "the flux/transform suites check source texts. They do *not* check whether the
//    host dispatch actually always hands a sub-block to the checker."
// And the 2026-08-09 addendum draws the general lesson from ANANKE:
//   "A contradiction test that only checks the language proves only the language."
//
// This file is the corresponding test. It does NOT attack the grammar (that is
// covered by 57/57), but the wiring: does every sub-block reach the checker, and
// does a rejection survive the path all the way to the consumer?
//
// Construction taken from KARENZ: for each
// case the EXPECTATION is fixed before the measurement; the report shows expected
// against observed. Two negative controls make sure the suite can turn red at all -
// a green suite that cannot go red proves nothing.
//
// Run: node tests/falsify_dispatch.js
// Exit code: 0 if every prediction held, otherwise 1.
//
// As of 2026-08-17: two findings from the first run have been repaired (see
// REVIEW_embedding.md) - E1/E2/E5 now deliberately measure the REPAIRED state
// rather than the gap: transpile() now throws on non-empty parseErrors instead of
// producing JS without complaint. E3/E4 check the second fix: a nested sub-block is
// now rejected with a typed code (NESTED_SUBLANG) instead of a generic syntax error -
// the dispatch deliberately stays top-level only, which is no longer an open gap.
// E6/E7 (2026-08-18) extend that to the second host container: the repair had been
// written into parseUbuntuEntity only, so a nested block inside will_to_transform
// still failed generically. Same lesson one level down - a suite that checks one
// container proves one container.
// This file adds NOTHING to the existing suite (tests/run_node.js) and changes
// nothing in it.

'use strict';

const path = require('path');

const PhiloScriptLexer = require(path.join(__dirname, '..', 'src', 'lexer.js'));
const PhiloScriptParser = require(path.join(__dirname, '..', 'src', 'parser.js'));
const PhiloScriptTranspiler = require(path.join(__dirname, '..', 'src', 'transpiler.js'));
const { FluxParser } = require(path.join(__dirname, '..', 'nagarjuna', 'src', 'flux_parser.js'));
const { checkFlux } = require(path.join(__dirname, '..', 'nagarjuna', 'src', 'svabhava_checker.js'));

const _log = console.log;
const _err = console.error;
function quiet(fn) {
    console.log = function () {};
    console.error = function () {};
    try { return fn(); } finally { console.log = _log; console.error = _err; }
}

// ===== Pipeline helpers ==================================================

// The "naive consumer": tokenize -> parse -> transpile. Exactly what an integrator
// writes who reads the README and does not know about metadata.parseErrors.
// Since the guard in transpile() (2026-08-17) this call throws on non-empty
// parseErrors - that is now the intended, measured state.
function pipeline(src) {
    return quiet(function () {
        const tokens = new PhiloScriptLexer().tokenize(src);
        const ast = new PhiloScriptParser(tokens).parse();
        const errs = (ast.metadata && ast.metadata.parseErrors) || [];
        let js = null, transpileError = null, guardThrew = false;
        try {
            js = new PhiloScriptTranspiler().transpile(ast);
        } catch (e) {
            transpileError = e.message;
            guardThrew = Array.isArray(e.parseErrors);
        }
        return {
            errorCount: errs.length,
            codes: errs.map(function (e) {
                return (e.philoRejection && e.philoRejection.code) || 'NO_CODE';
            }),
            bodyTypes: ast.body.map(function (n) { return n.type; }),
            js: js,
            transpileError: transpileError,
            guardThrew: guardThrew
        };
    });
}

function isSyntacticallyValidJS(code) {
    if (code === null) return false;
    try { new Function(code); return true; } catch (e) { return false; }
}

function containsRejectionHint(code) {
    if (!code) return false;
    return /SVABHAVA|BINARY_BRANCH|rejection|philoRejection|REJECT/i.test(code);
}

// ===== Report ============================================================

let held = 0, missed = 0;

function predict(nr, name, attackPoint, expected, observed, reading) {
    const ok = JSON.stringify(expected) === JSON.stringify(observed);
    _log(nr + '  ' + name);
    _log('      attacks    : ' + attackPoint);
    _log('      expected   : ' + JSON.stringify(expected));
    _log('      observed   : ' + JSON.stringify(observed));
    _log('      ' + (ok ? 'PREDICTION HELD' : 'PREDICTION MISSED'));
    _log('      ' + reading);
    _log('');
    if (ok) held++; else missed++;
    return ok;
}

// ===== Source texts ======================================================

const CYCLE = 'flux loop {\n    a arises_from { b };\n    b arises_from { a };\n}';
const DICHOTOMY = 'transform crisis {\n    facing dilemma against comfort {\n        overcome: act();\n        remain: wait();\n    }\n}';
const LEGAL_FLUX = 'flux river {\n    root source given_from world;\n    stream arises_from { source } via identity;\n}';
const LEGAL_TRANSFORM = 'transform crisis {\n    facing dilemma against comfort {\n        overcome: act();\n        remain: wait();\n        transcend: create_value() affirm_eternal;\n    }\n}';
const UBUNTU = 'ubuntu_entity Sys { wisdom: 0.7; }';

_log('=== PhiloScript - falsifier of the embedding ===');
_log('Attacks the wiring, not the grammar. See METHOD.md, addendum 2026-08-09.');
_log('');

// --- E1: does a rejection reach through the transpiler? --------------------
// As of 2026-08-17 (repaired): transpile() now checks BEFORE any output whether
// ast.metadata.parseErrors is non-empty, and throws instead of silently producing
// JS (src/transpiler.js, guard). This check measures the repaired state: no JS,
// no success without errors.
{
    const r = pipeline(CYCLE);
    predict('E1', 'transpiler reach-through (flux cycle)',
        'a consumer calling parse -> transpile',
        { rejected: true, jsProduced: false, guardEngaged: true },
        { rejected: r.errorCount >= 1 && r.codes.indexOf('SVABHAVA_CYCLIC') >= 0,
          jsProduced: r.js !== null,
          guardEngaged: r.guardThrew },
        'transpile() now throws on non-empty parseErrors instead of producing JS without complaint.');
}

// --- E2: mixed program ------------------------------------------------------
// As of 2026-08-17 (repaired): the guard engages on the first error in the AST,
// regardless of whether other parts would be legal. No more partial success that
// lets a rejected block disappear without a trace.
{
    const r = pipeline(UBUNTU + '\n' + CYCLE);
    predict('E2', 'mixed program: legal + illegal',
        'plausibility of the output',
        { jsProduced: false, guardEngaged: true },
        { jsProduced: r.js !== null,
          guardEngaged: r.guardThrew },
        'No more partial JS: one rejected block prevents the entire output, not just its own part.');
}

// --- E3: nesting - is it dispatched at all? --------------------------------
// The thinnest point METHOD.md names. The dispatch on FLUX/TRANSFORM deliberately
// stays top-level only (a design decision, not a bug) - that is NOT repaired and
// is not meant to be. What was repaired (2026-08-17) is the KIND of failure:
// instead of a generic syntax error ("Unexpected token: SEMICOLON", indistinguishable
// from a typo) there is now a typed code (NESTED_SUBLANG) first in parseErrors.
{
    const src = 'ubuntu_entity Sys {\n    wisdom: 0.7;\n    ' + CYCLE.split('\n').join('\n    ') + '\n}';
    const r = pipeline(src);
    const flux_codes = r.codes.filter(function (c) { return /SVABHAVA/.test(c); });
    const nested_codes = r.codes.filter(function (c) { return c === 'NESTED_SUBLANG'; });
    predict('E3', 'flux block inside an ubuntu_entity body',
        'host dispatch does not reach the checker (deliberately) - but is the failure typed now?',
        { reachesTheChecker: false, firstErrorTyped: true },
        { reachesTheChecker: flux_codes.length > 0,
          firstErrorTyped: r.codes[0] === 'NESTED_SUBLANG' },
        'Dispatch stays top-level only (design decision). The failure is now NESTED_SUBLANG rather than a generic syntax error.');
}

// --- E4: content under the wrong block header ------------------------------
{
    const src = 'transform loop {\n    a arises_from { b };\n    b arises_from { a };\n}';
    const r = pipeline(src);
    predict('E4', 'flux content under a transform header',
        'mapping of block -> checker',
        { rejected: true },
        { rejected: r.errorCount >= 1 },
        'A block is checked by the checker its header names - not by the one that fits its content.');
}

// --- E5: what synchronize() does after a rejection --------------------------
// As of 2026-08-17 (repaired): the body still contains the legal following block
// (synchronize() is unchanged - correctly so, error localisation should continue),
// but the guard NOW prevents any JS from being produced out of it.
{
    const r = pipeline(CYCLE + '\n' + LEGAL_TRANSFORM);
    predict('E5', 'legal block after a rejected one',
        'the host error handling',
        { followingBlockSurvivesInAST: true, inJS: false },
        { followingBlockSurvivesInAST: r.bodyTypes.indexOf('TransformProgram') >= 0,
          inJS: /transform_crisis/.test(r.js || '') },
        'synchronize() keeps collecting (right for error localisation); the guard prevents any JS output for the whole run.');
}

// --- E6/E7: the OTHER host container -------------------------------------
// E3 measured one container, ubuntu_entity, and the 2026-08-17 repair was written
// into that one function. will_to_transform is a second container that can hold
// further host code, and it went unmeasured: a nested block there still failed
// with "Expected overcome, remain, or transcend but got IDENTIFIER" - a generic
// syntax error, exactly the defect E3 was supposed to have closed.
//
// The lesson repeats the one from METHOD.md, one level down: a suite that checks
// one container proves one container. "Repaired" is a claim about every place the
// defect can occur, not about the place that happened to be tested.
{
    const src = 'will_to_transform(dilemma) {\n' +
                '    overcome: ' + CYCLE.split('\n').join('\n    ') + '\n' +
                '    remain: endure();\n' +
                '    transcend: create();\n' +
                '}';
    const r = pipeline(src);
    predict('E6', 'flux block as a will_to_transform branch body',
        'whether the NESTED_SUBLANG repair covers every container or only the tested one',
        { firstErrorTyped: true, inJS: false },
        { firstErrorTyped: r.codes[0] === 'NESTED_SUBLANG',
          inJS: /flux_/.test(r.js || '') },
        'parseBranchStatement is the single funnel for both branch-body forms, so one guard there covers block and single-statement form.');
}
{
    const src = 'will_to_transform(dilemma) {\n' +
                '    ' + CYCLE.split('\n').join('\n    ') + '\n' +
                '}';
    const r = pipeline(src);
    predict('E7', 'flux block at branch position in will_to_transform',
        'the same container, one position further out',
        { firstErrorTyped: true, inJS: false },
        { firstErrorTyped: r.codes[0] === 'NESTED_SUBLANG',
          inJS: /flux_/.test(r.js || '') },
        'The branch loop reads statements too, so it needs the guard as well - the funnel below it is never reached.');
}

// --- N1: negative control - legal programs must pass cleanly ---------------
{
    const r = pipeline(UBUNTU + '\n' + LEGAL_FLUX + '\n' + LEGAL_TRANSFORM);
    predict('N1', 'negative control: legal mixed program',
        '(nothing - checks the suite itself)',
        { errorCount: 0, jsValid: true, bothBlocks: true },
        { errorCount: r.errorCount,
          jsValid: isSyntacticallyValidJS(r.js),
          bothBlocks: /flux_river/.test(r.js || '') && /transform_crisis/.test(r.js || '') },
        'If this one fails, the suite is measuring something other than it claims.');
}

// --- N2: negative control - the checker itself is sound --------------------
{
    const r = quiet(function () { return checkFlux(CYCLE, PhiloScriptLexer, FluxParser); });
    predict('N2', 'negative control: checker called directly',
        '(nothing - separates language from wiring)',
        { ok: false, code: 'SVABHAVA_CYCLIC' },
        { ok: !!r.ok, code: r.code },
        'The grammar level is intact. Everything E1-E3 show sits in the embedding.');
}

// ===== Summary ===========================================================

_log('=== Summary ===');
_log(held + ' predictions held, ' + missed + ' missed.');
_log('');
_log('This suite proves no thesis. It checks whether the proven thesis survives the');
_log('path from the checker to the consumer. Red cases here are not bugs in');
_log('flux/transform, but statements about the reach of the proof.');
_log('As of 2026-08-17: E1/E2/E5 check the repaired guard in transpile();');
_log('E3/E4 check the typed NESTED_SUBLANG rejection in ubuntu_entity, E6/E7');
_log('(2026-08-18) the same rejection in will_to_transform. The top-level-only dispatch');
_log('itself is a design decision and remains unchanged.');

process.exit(missed === 0 ? 0 : 1);
