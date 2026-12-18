'use strict';
const assert = require('node:assert/strict');
const record = require('./collect');
const rows = [];
const report = (i, a=27, b=70) => Buffer.from(JSON.stringify({i,a,b,c:1,g:'discard'}));
for (const bad of [Buffer.from('bad'), report('bike'), report('#'), report('A/B'),
  report('id\nuser test'), report('X',19), report('X',27,101), report(123)])
  assert.equal(record(rows, bad, 1), false);
for(let i=0; i<40; i++) {
  const msg = report('TEST'+i);
  assert(record(rows, msg, 1000));
  assert(!record(rows, msg, 1001));
  assert(record(rows, msg, 4000));
}
assert.equal(rows.length, 40);
assert.deepEqual(rows[0], {id:'TEST0',first:1000,last:4000,count:2});
console.log('PASS 40 candidates, repeats, malformed reports, unsafe IDs and minimal storage');
