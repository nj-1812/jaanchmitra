// Runs the SAME tested JaanchMitra engine (prototype/js/lib) on a case produced by the Python parser + linker.
// Usage: node engine_runner.js case.json  -> prints results JSON
const fs = require('fs');
const path = require('path');
const lib = p => require(path.join(__dirname, '..', 'prototype', 'js', 'lib', p));
const { buildTrail } = lib('trace.js');
const { allocate } = lib('allocation.js');
const { evaluateAll } = lib('rules.js');

const data = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const t0 = process.hrtime.bigint();
const trail = buildTrail(data);
const fifo = allocate(data, trail, 'FIFO');
const lifo = allocate(data, trail, 'LIFO');
const rules = evaluateAll(data, trail);
const ms = Number(process.hrtime.bigint() - t0) / 1e6;

process.stdout.write(JSON.stringify({
  edges: trail.edges.map(e => ({ from: e.txn.from, to: e.txn.to, amount: e.txn.amount, rrn: e.txn.senderRow && e.txn.senderRow.rrn, cls: e.link.cls })),
  levels: trail.levels,
  rules: rules.map(r => ({ account: r.account, score: r.score, band: r.band, suspected: r.suspected, hits: r.hits.map(h => h.rule) })),
  totals: { FIFO: fifo.totals, LIFO: lifo.totals },
  engineMs: ms
}));
