# Transcendental Coding — die Methode

**Wie man eine philosophische These *erzwingbar* macht, statt sie nur zu beschreiben.**

Dieses Dokument destilliert das Muster, das PhiloScript in zwei Sub-Sprachen belegt hat
(`flux` und `transform`). Es ist die Antwort auf die Frage, die jedes „philosophische"
Softwareprojekt beantworten muss und fast keines beantwortet: *Woran erkennt man, dass
die Philosophie im Code wirklich etwas tut — und nicht bloß in den Namen steckt?*

---

## Der eine Satz

> **„Make illegal states unrepresentable"** — die etablierte Maxime aus funktionaler
> Programmierung und Typtheorie — kann **metaphysischen Gehalt** tragen.

In der FP/Typtheorie heißt die Maxime: Konstruiere deine Typen so, dass ein ungültiger
Zustand gar nicht erst als Wert existieren kann (statt ihn zur Laufzeit zu prüfen). Ein
klassisches Beispiel: keine `null`-Referenz, sondern ein `Option`-Typ — der „fehlende
Wert" ist dann kein Fehler, den man vergessen kann, sondern eine Form, die der Compiler
erzwingt.

Transcendental Coding wendet genau diese Maxime auf **philosophische** Gegenthesen an.
Die „illegal states" sind dann nicht Programmierfehler, sondern philosophische Positionen,
die die These verneinen:

- `flux` (Nagarjuna): der illegal state ist **svabhāva** — inhärente, bedingungslose Existenz.
- `transform` (Nietzsche): der illegal state ist die **Dichotomie** — das binäre Entweder-Oder.

Das macht das Projekt anschlussfähig an den Mainstream-CS-Diskurs: Ein Informatiker
versteht „make illegal states unrepresentable" sofort. Die Pointe ist, dass „illegal"
hier eine *philosophische* Bedeutung annimmt — und dass sie sich mit denselben Mitteln
(Grammatik, Typen, Ablehnung) durchsetzen lässt wie ein technischer Constraint.

---

## Das Rezept (6 Schritte)

Jede Instanz von Transcendental Coding folgt demselben Ablauf. Wer eine neue Philosophie
erzwingen will, arbeitet diese sechs Schritte ab.

1. **These wählen.** Eine philosophische Aussage, die eine *Struktur* impliziert — nicht
   nur eine Haltung. (Nagarjuna: „nichts existiert aus sich selbst." Nietzsche: „jede
   Entscheidung braucht den dritten, wertsetzenden Weg.")

2. **Gegenthese als illegal state identifizieren.** Was genau verneint die These? Das ist
   der Zustand, der unrepräsentierbar werden muss. (svabhāva; die Zwei-Wege-Entscheidung.)
   Dieser Schritt ist der schwierigste — die Gegenthese muss *präzise* und *strukturell*
   fassbar sein, nicht nur „schlechtes Verhalten".

3. **Grammatik ohne Produktion für die Gegenthese.** Die Sprache wird so entworfen, dass
   es *keine syntaktische Regel* gibt, mit der man die Gegenthese hinschreiben könnte. Die
   Grammatik selbst ist die Bedingung — nicht eine nachgelagerte Prüfung. (In `flux` gibt es
   keine Produktion für `identifier : literal`; in `transform` keine für eine Entscheidung
   mit zwei Zweigen und kein `if/else`.)

4. **Typisierte Ablehnung.** Wo die Gegenthese sich dennoch einschleicht (auf semantischer
   Ebene, z. B. über einen Graphen-Zyklus oder getarnte Rollen), lehnt ein Checker mit einem
   *exakten, benannten Code* ab — nicht mit einer generischen Fehlermeldung. Der Code sagt
   *welche* philosophische Verletzung vorliegt. Vertrag: `{ ok, code, node, message }`.

5. **MUST-REJECT-Suite als Beweis.** Der Nachweis, dass Level 3 erreicht ist, ist eine
   Testsuite, die für *jede* Verletzungsart zeigt: sie wird mit genau dem erwarteten Code
   abgelehnt — *und* gültige Programme werden angenommen. Erst wenn alle roten Fälle rot und
   alle grünen grün sind, ist die These erzwungen. Der Widerspruchstest, nicht das Feature,
   ist das Artefakt.

   > **Ergänzung 2026-08-09 — die Suite muss die *Einbettung* mitprüfen, nicht nur die Sprache.**
   > Erfahrung aus einem Nachfolgeprojekt (ANANKE): dort war die MUST-REJECT-Suite vollständig
   > grün, während die tragende These **falsch** war. Der Grund: die Suite prüfte ausschließlich
   > *Programme* gegen den Instruktionssatz. Die These fiel aber über die **Konfiguration** —
   > eine Verdrahtung der Maschine, die kein Testfall je herstellte, und die den Schutz
   > aushebelte, ohne eine einzige Regel zu verletzen.
   >
   > Die Lehre ist allgemein: *Ein Widerspruchstest, der nur die Sprache prüft, belegt nur die
   > Sprache.* Jede These hängt zusätzlich an Annahmen über ihren Kontext — wie der Checker
   > aufgerufen wird, was der Host vorher tut, welche Parameter erlaubt sind. Diese Annahmen
   > gehören in die Suite, sonst ist grün kein Beweis.
   >
   > Für PhiloScript konkret: die flux/transform-Suiten prüfen Quelltexte. Sie prüfen *nicht*,
   > ob der Host-Dispatch einen Sub-Block auch tatsächlich immer an den Checker gibt (Phase 5)
   > — das tut nur die `native`-Gruppe, mit drei Fällen. Das ist die dünnste Stelle des
   > Beweises und hier ehrlich benannt.
   >
   > **Nachtrag 2026-08-17 — geprüft und zwei Lücken behoben.** Eine eigenständige
   > Zusatzsuite (`tests/falsify_dispatch.js`, 7 Fälle + 2 Negativkontrollen, unabhängig von
   > `tests/run_node.js`) hat genau diese Stelle geprüft und zwei Lücken gefunden:
   > (1) `transpile()` prüfte `ast.metadata.parseErrors` nie — ein Programm mit einer
   > abgelehnten svabhāva-/Dichotomie-Verletzung erzeugte klagloses, lauffähiges JavaScript,
   > der abgelehnte Teil fehlte spurlos. (2) ein `flux`-/`transform`-Block, der nicht auf
   > Top-Level steht, scheiterte mit einem generischen Syntaxfehler statt einem typisierten
   > Code — von einem Tippfehler nicht unterscheidbar. Beide sind behoben: `transpile()` wirft
   > jetzt bei nichtleeren `parseErrors` (Wächter in `src/transpiler.js`), und ein
   > verschachtelter Sub-Block wird mit dem typisierten Code `NESTED_SUBLANG` abgelehnt
   > (`src/parser.js`, `parseUbuntuEntity`). Der Top-Level-only-Dispatch selbst bleibt
   > unverändert — das ist eine Designentscheidung, keine Lücke. Details:
   > `REVIEW_Einbettung_von_OPUS5.md`. `tests/run_node.js` blieb dabei unverändert und läuft
   > weiterhin 55/55 — die Reparatur betraf ausschließlich die Verdrahtung.

6. **Hard claim boundary.** Man behauptet *präzise, was erzwungen ist, und nichts darüber
   hinaus.* Enforcement geschieht *innerhalb* der Sub-Sprache; der Host (der JS-Interpreter,
   der sie ausführt) bleibt konstruktiv die vertrauenswürdige Grundlage (Level 1). Das ist
   die eingestandene Erdungs-Caveat, kein Bug. Und: syntaktisches Enforcement garantiert die
   *Form*, nicht den *Gehalt* — ein Programmierer kann triviale Handlungen in gültige Formen
   füllen. Diese Grenze wird wörtlich in jedes Artefakt geschrieben.

Die Reihenfolge ist keine Empfehlung, sondern Disziplin: Schritt 5 kommt *vor* dem
Ausbau. Erst wenn der Widerspruchstest steht, wird an Interpreter, Demo oder Integration
gearbeitet.

---

## Die zwei Belege

Was das Muster von einem Einzelfall unterscheidet: Es ist in **zwei verschiedenen
Enforcement-Dimensionen** durchgezogen. Eine Instanz könnte ein Spezialfall sein — etwa
dass sich zufällig *ein* philosophischer Gedanke als Dependency-Graph modellieren lässt.
Zwei Instanzen in zwei Dimensionen zeigen, dass die *Methode* generalisiert, nicht der
Zufall.

| | `flux` (Nagarjuna) | `transform` (Nietzsche) |
|---|---|---|
| **These** | Nichts existiert aus sich selbst; alles entsteht aus Bedingungen (*pratītyasamutpāda*). | Jede Entscheidung braucht den dritten, wertsetzenden Weg; das reaktive Entweder-Oder ist unzureichend. |
| **Illegal state** | svabhāva — inhärente Existenz (`x: 42`, self-caused root, Zyklus). | die Dichotomie — Zwei-Wege-Entscheidung, `if/else`. |
| **Enforcement-Dimension** | **Datengraph** (was entsteht woraus). | **Kontrollfluss** (wie entschieden wird). |
| **Grammatik-Verbot** | keine Produktion für `id : literal`; roots nur `given_from world`. | keine Produktion für 2 Zweige; kein `if/else`; drei feste Rollen. |
| **Typisierte Codes** | `SVABHAVA_INHERENT`, `SVABHAVA_SELF_CAUSED`, `SVABHAVA_CYCLIC`, `EMPTY_SOURCE`, `UNDEFINED_SOURCE`, `DUPLICATE_ROOT`. | `BINARY_BRANCH`, `DOGMATIC_BRANCH`, `EMPTY_DECISION`, `UNAFFIRMED_TRANSCEND`, `WRONG_BRANCHES`, `DUPLICATE_DECISION`. |
| **Besondere Last** | śūnya ist *absorbierend*: eine fehlende Quelle macht den Knoten leer (Cessation ist transitiv). | `transcend` trägt verpflichtend `affirm_eternal` (Ewige Wiederkunft als Akzeptanzkriterium) — der dritte Weg ist nicht gratis. |
| **Beweis-Suite** | `nagarjuna/tests/svabhava.test.html` (13 Fälle). | `nietzsche/tests/dichotomy.test.html` (12 Fälle). |
| **Ehrliche Grenze** | Kombinator-Semantik ist simpel; Enforcement betrifft die Ausdrückbarkeit, nicht die Tiefe der Kausalität. | Enforcement garantiert Form + Bedingung, nicht die Weisheit der Handlung. |

Alle Fälle laufen headless über `npm test` (aktuell **52/52**: Host 20 + flux 20 +
transform 12) und visuell in den Browser-Harnesses.

---

## Was diese Methode NICHT ist

Die Glaubwürdigkeit des Ansatzes hängt daran, dass die Grenzen genauso klar benannt sind
wie die Erfolge.

- **Kein Alignment-Verfahren.** Transcendental Coding löst nicht das Problem, KI-Systeme an
  menschliche Werte zu binden. Es zeigt etwas viel Kleineres und Präziseres: dass
  philosophische Struktur *im Kleinen erzwingbar* ist. Der Sprung von „im Kleinen erzwingbar"
  zu „in einem echten System garantiert" ist nicht gemacht und wird nicht behauptet.
- **Kein Level-3-Compiler-Stack.** Der Host (Lexer, Checker, Interpreter) ist gewöhnliches
  JavaScript und bleibt Level 1. Die erzwungene Ebene ist ausschließlich die Sub-Sprache.
- **Keine Garantie des Gehalts.** Die Grammatik verhindert die *Form* der Gegenthese. Sie
  kann nicht verhindern, dass jemand die gültige Form mit trivialem oder unehrlichem Inhalt
  füllt. Erzwungen ist die Struktur, nicht die Weisheit.
- **Keine Gebrauchssprache.** Niemand wird produktiv in `flux` oder `transform` programmieren.
  Der Wert liegt im Beleg, nicht in der Nutzung — als Lehrmaterial, als zitierbares Artefakt,
  als konkretes Beispiel für die Behauptung, Philosophie könne exekutierbar werden.

---

## Verortung im größeren Argument

Für ein unveroeffentlichtes Manuskript ist dieses Dokument der
konkrete Beleg für die zentrale These *Philosophy → Math → Code → Reality*:

- **Kapitel 4 („The Secret Layer"):** Die Behauptung, zwischen Philosophie und Code liege
  eine übersetzbare Struktur, ist hier nicht mehr abstrakt. `flux` und `transform` *sind*
  diese Schicht — die philosophische These wird zur Grammatik, die Grammatik zur Ablehnung,
  die Ablehnung zum bestandenen Widerspruchstest.
- **Kapitel 7 („First Practical Implementation"):** Die zwei Sub-Sprachen sind zwei
  vorführbare Implementierungen — vollständig, getestet, in zwei Dimensionen. Nicht als
  „Revolution" verkauft, sondern als *scoped, demonstrated claim*. Genau diese Bescheidenheit
  macht sie im Buch belastbar.

Der nächste Schritt, der das Argument stärkt, ist **nicht** eine dritte Philosophie (das
verzögert nur), sondern die Publikation: die Suiten als CI-Badge nachprüfbar machen, das
Repo öffentlich, und dieses METHOD.md als Einstieg für Außenstehende (siehe `ROADMAP.md`
Phase 5–6).

---

## Kandidaten für weitere Instanzen (Ausblick, kein Versprechen)

Wenn das Muster nach der Publikation fortgeführt wird, wäre die Leitfrage jeweils: *welche
neue Enforcement-Dimension?* — denn nur eine neue Dimension trägt bei, nicht eine neue
Philosophie in einer schon belegten Dimension.

- **Ubuntu** („Existenz braucht Gemeinschaft"): läge nahe am Datengraphen und liefe damit
  Gefahr, ein Re-Skin von `flux` zu werden. Nur lohnend, wenn eine eigene Dimension gefunden
  wird — etwa *Sichtbarkeit/Zugehörigkeit* als erzwungene Eigenschaft (ein Knoten, der von
  keinem anderen anerkannt wird, ist unrepräsentierbar).
- **Wu Wei** („Handeln durch Nicht-Erzwingen"): könnte eine *temporale* oder
  *Ressourcen*-Dimension erschließen — etwa: kein Konstrukt darf einen Zustand gegen seinen
  natürlichen Verlauf forcieren. Das wäre eine dritte, genuin neue Dimension.

Beide sind Ausblick. Die Methode steht mit zwei Instanzen; alles Weitere ist optional.

---

**Version:** 1.0 (nach Phase 3a) · **Stand:** 2026-07-13
*Zwei erzwungene Instanzen, zwei Dimensionen. Die Methode ist belegt.*
