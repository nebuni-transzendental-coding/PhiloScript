// NagarjunaInterpreter - DAG-Auswertung für die flux-Sub-Sprache (Phase 2)
// Erwartet einen GÜLTIGEN, vom SvabhavaChecker akzeptierten AST (keine Zyklen,
// alle Quellen definiert). Berechnet abhängiges Entstehen (pratītyasamutpāda)
// und vollzieht Nirodha (Cessation): śūnya ist absorbierend.
//
// Entscheidungen (siehe nagarjuna/README.md):
//   B  Roots erhalten Werte NUR zur Laufzeit via setRoot() - nie als Literal.
//   C  śūnya ist absorbierend: ist auch nur eine Quelle śūnya, ist der Knoten śūnya.
//      Der Kombinator läuft NUR auf einer vollständigen, vollständig lebendigen Quellmenge.
//   D  śūnya ist ein einzelner, eingefrorener Sentinel (NICHT null/undefined).
//
// Kombinatoren (definiert für numerische Roots):
//   identity : Durchreichung des (einzelnen) Quelle - der Knoten IST seine Quelle.
//   sum      : Σ der Quellen.
//   mirror   : Π der Quellen (Produkt) - die Ursachen spiegeln/erzeugen einander.
//   (kein via): neutral Σ.

// śūnya - der eine eingefrorene Sentinel. Identitätsvergleich (===), nie null/undefined.
const SUNYA = Object.freeze({
    __sunya: true,
    toString: function () { return 'śūnya'; },
    toJSON: function () { return 'śūnya'; }
});

class NagarjunaInterpreter {
    constructor(ast) {
        if (!ast || ast.type !== 'FluxProgram') {
            throw new Error('NagarjunaInterpreter benötigt ein FluxProgram-AST.');
        }
        this.name = ast.name;
        this.nodes = {};     // id -> { kind:'root'|'arises', sources:[], combiner }
        this.values = {};    // id -> Wert | SUNYA
        this.order = [];     // Einfügereihenfolge (für stabile Iteration/Demo)

        for (const d of ast.declarations) {
            if (d.type === 'RootDecl') {
                this.nodes[d.id] = { kind: 'root', sources: [], combiner: null };
            } else if (d.type === 'ArisesDecl') {
                this.nodes[d.id] = { kind: 'arises', sources: d.sources.slice(), combiner: d.combiner };
            } else {
                continue;
            }
            this.values[d.id] = SUNYA;   // alles beginnt in śūnya, bis es entsteht
            this.order.push(d.id);
        }

        this._eval();
    }

    // Roots empfangen Werte erst zur Laufzeit (Decision B).
    setRoot(id, value) {
        const node = this.nodes[id];
        if (!node || node.kind !== 'root') {
            throw new Error("setRoot: '" + id + "' ist keine deklarierte root.");
        }
        this.values[id] = value;
        this._eval();
        return this.values[id];
    }

    // Nirodha / Cessation: ein Knoten wird śūnya. Da śūnya absorbierend ist (Decision C),
    // werden alle transitiv abhängigen Knoten ebenfalls śūnya.
    withdraw(id) {
        if (!this.nodes[id]) {
            throw new Error("withdraw: '" + id + "' ist nicht deklariert.");
        }
        this.values[id] = SUNYA;
        this._eval();
        return this.values[id];
    }

    // Einen Knoten wieder lebendig machen (nur sinnvoll für Roots; abhängige Knoten
    // entstehen ohnehin neu, sobald ihre Quellen lebendig sind).
    revive(id, value) {
        const node = this.nodes[id];
        if (!node) throw new Error("revive: '" + id + "' ist nicht deklariert.");
        if (node.kind === 'root') {
            this.values[id] = value;
        } else {
            // abhängige Knoten werden durch _eval neu berechnet; śūnya hier erzwingen ist nicht nötig
            delete this.values[id];
            this.values[id] = SUNYA;
        }
        this._eval();
        return this.values[id];
    }

    get(id) {
        if (!this.nodes[id]) throw new Error("get: '" + id + "' ist nicht deklariert.");
        return this.values[id];
    }

    // Alle Knotenwerte (Einfügereihenfolge), śūnya als Marker.
    snapshot() {
        const out = [];
        for (const id of this.order) {
            out.push({ id: id, value: this.values[id], sunya: this.values[id] === SUNYA });
        }
        return out;
    }

    isSunya(idOrValue) {
        // akzeptiert einen Wert ODER eine Knoten-ID.
        const v = (this.nodes[idOrValue] !== undefined) ? this.values[idOrValue] : idOrValue;
        return v === SUNYA;
    }

    // ===== DAG-Festpunkt-Iteration =====
    // śūnya ist absorbierend: eine śūnya-Quelle => Knoten śūnya.
    // Kombinator läuft nur auf einer vollständigen, vollständig lebendigen Quellmenge.
    _eval() {
        let changed = true;
        let guard = 0;
        while (changed && guard++ < 10000) {
            changed = false;
            for (const id of this.order) {
                const node = this.nodes[id];
                if (node.kind !== 'arises') continue;
                const next = this._compute(node);
                if (next !== this.values[id]) {
                    this.values[id] = next;
                    changed = true;
                }
            }
        }
    }

    _compute(node) {
        const vals = node.sources.map(s => this.values[s]);
        // Absorbierend: jede śūnya-Quelle => śūnya.
        if (vals.some(v => v === SUNYA)) return SUNYA;
        return this._combine(node.combiner, vals);
    }

    _combine(combiner, vals) {
        switch (combiner) {
            case 'sum':      return vals.reduce((a, b) => a + b, 0);
            case 'mirror':   return vals.reduce((a, b) => a * b, 1);   // Produkt
            case 'identity': return vals[0];
            default:         return vals.reduce((a, b) => a + b, 0);   // kein 'via': neutral Σ
        }
    }
}

// Export für Browser (globale Klasse + SUNYA) und Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { NagarjunaInterpreter: NagarjunaInterpreter, SUNYA: SUNYA };
}
