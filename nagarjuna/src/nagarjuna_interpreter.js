// NagarjunaInterpreter - DAG evaluation for the flux sub-language (Phase 2)
// Expects a VALID AST accepted by the SvabhavaChecker (no cycles, all sources defined).
// Computes dependent arising (pratītyasamutpāda) and performs nirodha (cessation):
// śūnya is absorbing.
//
// Decisions (see nagarjuna/README.md):
//   B  Roots receive values ONLY at runtime via setRoot() - never as a literal.
//   C  śūnya is absorbing: if even one source is śūnya, the node is śūnya.
//      The combiner runs ONLY on a complete, fully living set of sources.
//   D  śūnya is a single frozen sentinel (NOT null/undefined).
//
// Combiners (defined for numeric roots):
//   identity : pass through the (single) source - the node IS its source.
//   sum      : Σ of the sources.
//   mirror   : Π of the sources (product) - the causes mirror/produce each other.
//   (no via) : neutral Σ.

// śūnya - the one frozen sentinel. Compared by identity (===), never null/undefined.
const SUNYA = Object.freeze({
    __sunya: true,
    toString: function () { return 'śūnya'; },
    toJSON: function () { return 'śūnya'; }
});

class NagarjunaInterpreter {
    constructor(ast) {
        if (!ast || ast.type !== 'FluxProgram') {
            throw new Error('NagarjunaInterpreter requires a FluxProgram AST.');
        }
        this.name = ast.name;
        this.nodes = {};     // id -> { kind:'root'|'arises', sources:[], combiner }
        this.values = {};    // id -> value | SUNYA
        this.order = [];     // insertion order (for stable iteration/demo)

        for (const d of ast.declarations) {
            if (d.type === 'RootDecl') {
                this.nodes[d.id] = { kind: 'root', sources: [], combiner: null };
            } else if (d.type === 'ArisesDecl') {
                this.nodes[d.id] = { kind: 'arises', sources: d.sources.slice(), combiner: d.combiner };
            } else {
                continue;
            }
            this.values[d.id] = SUNYA;   // everything begins in śūnya until it arises
            this.order.push(d.id);
        }

        this._eval();
    }

    // Roots receive values only at runtime (Decision B).
    setRoot(id, value) {
        const node = this.nodes[id];
        if (!node || node.kind !== 'root') {
            throw new Error("setRoot: '" + id + "' is not a declared root.");
        }
        this.values[id] = value;
        this._eval();
        return this.values[id];
    }

    // Nirodha / cessation: a ROOT becomes śūnya. Since śūnya is absorbing (Decision C),
    // all transitively dependent nodes become śūnya as well.
    // Only roots can be withdrawn: a dependent node cannot cease while its conditions
    // persist - the fixpoint evaluation would immediately let it arise again. Cessation
    // of a dependent phenomenon happens through its conditions.
    withdraw(id) {
        const node = this.nodes[id];
        if (!node) {
            throw new Error("withdraw: '" + id + "' is not declared.");
        }
        if (node.kind !== 'root') {
            throw new Error("withdraw: '" + id + "' is a dependent node. A dependent " +
                "phenomenon cannot cease while its conditions persist - " +
                "withdraw its sources instead (" + node.sources.join(', ') + ").");
        }
        this.values[id] = SUNYA;
        this._eval();
        return this.values[id];
    }

    get(id) {
        if (!this.nodes[id]) throw new Error("get: '" + id + "' is not declared.");
        return this.values[id];
    }

    // All node values (insertion order), śūnya as the marker.
    snapshot() {
        const out = [];
        for (const id of this.order) {
            out.push({ id: id, value: this.values[id], sunya: this.values[id] === SUNYA });
        }
        return out;
    }

    isSunya(idOrValue) {
        // accepts a value OR a node id.
        const v = (this.nodes[idOrValue] !== undefined) ? this.values[idOrValue] : idOrValue;
        return v === SUNYA;
    }

    // ===== DAG fixpoint iteration =====
    // śūnya is absorbing: one śūnya source => the node is śūnya.
    // The combiner runs only on a complete, fully living set of sources.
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
        // Absorbing: any śūnya source => śūnya.
        if (vals.some(v => v === SUNYA)) return SUNYA;
        return this._combine(node.combiner, vals);
    }

    _combine(combiner, vals) {
        switch (combiner) {
            case 'sum':      return vals.reduce((a, b) => a + b, 0);
            case 'mirror':   return vals.reduce((a, b) => a * b, 1);   // product
            case 'identity': return vals[0];
            default:         return vals.reduce((a, b) => a + b, 0);   // no 'via': neutral Σ
        }
    }
}

// Export for the browser (global class + SUNYA) and Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { NagarjunaInterpreter: NagarjunaInterpreter, SUNYA: SUNYA };
}
