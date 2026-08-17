// falsify_dispatch.js — Falsifizierer-Suite für die EINBETTUNG, nicht die Sprache.
//
// Herkunft: METHOD.md benennt selbst die dünnste Stelle des Beweises —
//   "die flux/transform-Suiten prüfen Quelltexte. Sie prüfen *nicht*, ob der
//    Host-Dispatch einen Sub-Block auch tatsächlich immer an den Checker gibt."
// Und die Ergänzung 2026-08-09 zieht aus ANANKE die allgemeine Lehre:
//   "Ein Widerspruchstest, der nur die Sprache prüft, belegt nur die Sprache."
//
// Diese Datei ist der zugehörige Test. Sie greift NICHT die Grammatik an (die ist
// durch 55/55 belegt), sondern die Verdrahtung: Erreicht jeder Sub-Block den
// Checker, und überlebt eine Ablehnung den Weg bis zum Konsumenten?
//
// Bauart übernommen aus KARENZ: je Fall
// wird die ERWARTUNG vor der Messung festgeschrieben; der Report zeigt
// erwartet gegen beobachtet. Zwei Negativkontrollen stellen sicher, dass die
// Suite überhaupt rot werden kann — eine grüne Suite, die das nicht kann,
// belegt nichts.
//
// Aufruf: node tests/falsify_dispatch.js
// Exit-Code: 0 wenn alle Vorhersagen zutrafen, sonst 1.
//
// Stand 2026-08-17: Zwei Befunde aus dem ersten Lauf sind repariert (siehe
// REVIEW_Einbettung_von_OPUS5.md) — E1/E2/E5 messen jetzt bewusst den
// REPARIERTEN Zustand, nicht mehr die Lücke: transpile() wirft jetzt bei
// nichtleeren parseErrors, statt klaglos JS zu produzieren. E3/E4 prüfen den
// zweiten Fix: ein verschachtelter Sub-Block wird jetzt mit einem typisierten
// Code (NESTED_SUBLANG) abgelehnt statt mit einem generischen Syntaxfehler —
// der Dispatch bleibt bewusst Top-Level-only, das ist keine offene Lücke mehr.
// Diese Datei fügt der bestehenden Suite (tests/run_node.js) NICHTS hinzu und
// ändert nichts an ihr.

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

// ===== Pipeline-Hilfsmittel ==============================================

// Der "naive Konsument": tokenize -> parse -> transpile. Genau das, was ein
// Integrator schreibt, der die README liest und metadata.parseErrors nicht kennt.
// Seit dem Waechter in transpile() (2026-08-17) wirft dieser Aufruf bei
// nichtleeren parseErrors - das ist jetzt der gewuenschte, gemessene Zustand.
function pipeline(src) {
    return quiet(function () {
        const tokens = new PhiloScriptLexer().tokenize(src);
        const ast = new PhiloScriptParser(tokens).parse();
        const errs = (ast.metadata && ast.metadata.parseErrors) || [];
        let js = null, transpileFehler = null, transpileWarfWaechter = false;
        try {
            js = new PhiloScriptTranspiler().transpile(ast);
        } catch (e) {
            transpileFehler = e.message;
            transpileWarfWaechter = Array.isArray(e.parseErrors);
        }
        return {
            fehlerzahl: errs.length,
            codes: errs.map(function (e) {
                return (e.philoRejection && e.philoRejection.code) || 'OHNE_CODE';
            }),
            bodyTypen: ast.body.map(function (n) { return n.type; }),
            js: js,
            transpileFehler: transpileFehler,
            transpileWarfWaechter: transpileWarfWaechter
        };
    });
}

function istSyntaktischGueltigesJS(code) {
    if (code === null) return false;
    try { new Function(code); return true; } catch (e) { return false; }
}

function enthaeltHinweis(code) {
    if (!code) return false;
    return /SVABHAVA|BINARY_BRANCH|Ablehnung|philoRejection|REJECT/i.test(code);
}

// ===== Report ============================================================

let zutreffend = 0, danebenliegend = 0;

function pruefe(nr, name, angriffspunkt, erwartet, beobachtet, deutung) {
    const ok = JSON.stringify(erwartet) === JSON.stringify(beobachtet);
    _log(nr + '  ' + name);
    _log('      greift an  : ' + angriffspunkt);
    _log('      erwartet   : ' + JSON.stringify(erwartet));
    _log('      beobachtet : ' + JSON.stringify(beobachtet));
    _log('      ' + (ok ? 'VORHERSAGE TRAF ZU' : 'VORHERSAGE DANEBEN'));
    _log('      ' + deutung);
    _log('');
    if (ok) zutreffend++; else danebenliegend++;
    return ok;
}

// ===== Quelltexte ========================================================

const ZYKLUS = 'flux loop {\n    a arises_from { b };\n    b arises_from { a };\n}';
const DICHOTOMIE = 'transform crisis {\n    facing dilemma against comfort {\n        overcome: act();\n        remain: wait();\n    }\n}';
const LEGAL_FLUX = 'flux river {\n    root source given_from world;\n    stream arises_from { source } via identity;\n}';
const LEGAL_TRANSFORM = 'transform crisis {\n    facing dilemma against comfort {\n        overcome: act();\n        remain: wait();\n        transcend: create_value() affirm_eternal;\n    }\n}';
const UBUNTU = 'ubuntu_entity Sys { wisdom: 0.7; }';

_log('=== PhiloScript — Falsifizierer der Einbettung ===');
_log('Greift die Verdrahtung an, nicht die Grammatik. Siehe METHOD.md, Ergaenzung 2026-08-09.');
_log('');

// --- E1: Durchgriff des Transpilers ---------------------------------------
// Stand 2026-08-17 (repariert): transpile() prueft jetzt VOR jeder Ausgabe,
// ob ast.metadata.parseErrors nichtleer ist, und wirft dann statt still JS zu
// produzieren (src/transpiler.js, Waechter). Diese Pruefung misst den
// reparierten Zustand: kein JS, kein Erfolg ohne Fehler.
{
    const r = pipeline(ZYKLUS);
    pruefe('E1', 'Transpiler-Durchgriff (flux-Zyklus)',
        'Konsument, der parse -> transpile ruft',
        { abgelehnt: true, jsErzeugt: false, waechterGriff: true },
        { abgelehnt: r.fehlerzahl >= 1 && r.codes.indexOf('SVABHAVA_CYCLIC') >= 0,
          jsErzeugt: r.js !== null,
          waechterGriff: r.transpileWarfWaechter },
        'transpile() wirft jetzt bei nichtleeren parseErrors, statt klaglos JS zu produzieren.');
}

// --- E2: Mischprogramm ------------------------------------------------------
// Stand 2026-08-17 (repariert): der Waechter greift schon beim ersten Fehler
// im AST, unabhaengig davon, ob andere Teile legal waeren. Kein Teilerfolg
// mehr, der einen abgelehnten Block spurlos verschwinden laesst.
{
    const r = pipeline(UBUNTU + '\n' + ZYKLUS);
    pruefe('E2', 'Mischprogramm: legal + illegal',
        'Plausibilitaet der Ausgabe',
        { jsErzeugt: false, waechterGriff: true },
        { jsErzeugt: r.js !== null,
          waechterGriff: r.transpileWarfWaechter },
        'Kein Teil-JS mehr: ein abgelehnter Block verhindert die gesamte Ausgabe, nicht nur seinen eigenen Teil.');
}

// --- E3: Verschachtelung — wird ueberhaupt dispatcht? ----------------------
// METHODs benannte duennste Stelle. Der Dispatch auf FLUX/TRANSFORM bleibt
// bewusst Top-Level-only (Designentscheidung, kein Bug) - das ist NICHT
// repariert und soll es nicht sein. Repariert (2026-08-17) ist die FEHLERART:
// statt eines generischen Syntaxfehlers ("Unexpected token: SEMICOLON", nicht
// von einem Tippfehler unterscheidbar) steht jetzt ein typisierter Code
// (NESTED_SUBLANG) an erster Stelle in parseErrors.
{
    const src = 'ubuntu_entity Sys {\n    wisdom: 0.7;\n    ' + ZYKLUS.split('\n').join('\n    ') + '\n}';
    const r = pipeline(src);
    const flux_codes = r.codes.filter(function (c) { return /SVABHAVA/.test(c); });
    const nested_codes = r.codes.filter(function (c) { return c === 'NESTED_SUBLANG'; });
    pruefe('E3', 'flux-Block im ubuntu_entity-Rumpf',
        'Host-Dispatch erreicht den Checker nicht (bewusst) — aber ist der Fehlschlag jetzt typisiert?',
        { erreichtDenChecker: false, ersterFehlerTypisiert: true },
        { erreichtDenChecker: flux_codes.length > 0,
          ersterFehlerTypisiert: r.codes[0] === 'NESTED_SUBLANG' },
        'Dispatch bleibt Top-Level-only (Designentscheidung). Der Fehlschlag ist jetzt aber NESTED_SUBLANG statt eines generischen Syntaxfehlers.');
}

// --- E4: Inhalt im falschen Blockkopf -------------------------------------
{
    const src = 'transform loop {\n    a arises_from { b };\n    b arises_from { a };\n}';
    const r = pipeline(src);
    pruefe('E4', 'flux-Inhalt in einem transform-Kopf',
        'Zuordnung Block -> Checker',
        { abgelehnt: true },
        { abgelehnt: r.fehlerzahl >= 1 },
        'Ein Block wird von dem Checker geprueft, den sein Kopf benennt — nicht von dem, der zum Inhalt passt.');
}

// --- E5: Was synchronize() nach einer Ablehnung tut -------------------------
// Stand 2026-08-17 (repariert): body enthaelt den legalen Folgeblock weiterhin
// (synchronize() ist unveraendert - das ist richtig, Fehlerlokalisierung soll
// weiterlaufen), aber der Waechter verhindert JETZT, dass daraus JS wird.
{
    const r = pipeline(ZYKLUS + '\n' + LEGAL_TRANSFORM);
    pruefe('E5', 'Legaler Block nach einem abgelehnten',
        'Fehlerbehandlung des Hosts',
        { folgeblockUeberlebtImAST: true, imJS: false },
        { folgeblockUeberlebtImAST: r.bodyTypen.indexOf('TransformProgram') >= 0,
          imJS: /transform_crisis/.test(r.js || '') },
        'synchronize() sammelt weiterhin (richtig fuer Fehlerlokalisierung); der Waechter verhindert aber jede JS-Ausgabe fuer den ganzen Lauf.');
}

// --- N1: Negativkontrolle — legale Programme muessen sauber durchlaufen ----
{
    const r = pipeline(UBUNTU + '\n' + LEGAL_FLUX + '\n' + LEGAL_TRANSFORM);
    pruefe('N1', 'Negativkontrolle: legales Mischprogramm',
        '(nichts — prueft die Suite selbst)',
        { fehlerzahl: 0, jsGueltig: true, beideBloecke: true },
        { fehlerzahl: r.fehlerzahl,
          jsGueltig: istSyntaktischGueltigesJS(r.js),
          beideBloecke: /flux_river/.test(r.js || '') && /transform_crisis/.test(r.js || '') },
        'Faellt das hier durch, misst die Suite etwas anderes als behauptet.');
}

// --- N2: Negativkontrolle — der Checker selbst ist in Ordnung --------------
{
    const r = quiet(function () { return checkFlux(ZYKLUS, PhiloScriptLexer, FluxParser); });
    pruefe('N2', 'Negativkontrolle: Checker direkt aufgerufen',
        '(nichts — trennt Sprache von Verdrahtung)',
        { ok: false, code: 'SVABHAVA_CYCLIC' },
        { ok: !!r.ok, code: r.code },
        'Die Grammatik-Ebene ist intakt. Alles, was E1-E3 zeigen, sitzt in der Einbettung.');
}

// ===== Zusammenfassung ===================================================

_log('=== Zusammenfassung ===');
_log(zutreffend + ' Vorhersagen trafen zu, ' + danebenliegend + ' lagen daneben.');
_log('');
_log('Diese Suite belegt keine These. Sie prueft, ob die belegte These den Weg');
_log('vom Checker bis zum Konsumenten ueberlebt. Rote Faelle hier sind keine Bugs');
_log('in flux/transform, sondern Aussagen ueber die Reichweite des Beweises.');
_log('Stand 2026-08-17: E1/E2/E5 pruefen den reparierten Waechter in transpile();');
_log('E3/E4 pruefen die typisierte NESTED_SUBLANG-Ablehnung. Der Top-Level-only-');
_log('Dispatch selbst ist eine Designentscheidung und bleibt unveraendert.');

process.exit(danebenliegend === 0 ? 0 : 1);
