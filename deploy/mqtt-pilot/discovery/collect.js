'use strict';
const fs = require('node:fs');
const {parseReport} = require('../../../fitcoo');
const filename = '/state/seen.json';

function record(rows, payload, now) {
  if (payload.length > 4096) return false;
  let msg;
  try { msg = JSON.parse(payload.toString()); } catch { return false; }
  if (msg?.a !== 27 || typeof msg.i !== 'string' ||
      !/^[A-Za-z0-9][A-Za-z0-9_-]{0,47}$/.test(msg.i) ||
      msg.i === 'bike' || !parseReport(payload, {}, {id: msg.i})) return false;
  const row = rows.find(r => r.id === msg.i);
  if (row) {
    if (now - row.last < 1000) return false;
    row.last = now;
    row.count++;
  } else {
    if (rows.length >= 400) throw Error('Candidate limit reached. Review required.');
    rows.push({id: msg.i, first: now, last: now, count: 1});
  }
  return true;
}

if (require.main === module) {
  const rows = fs.existsSync(filename) ? JSON.parse(fs.readFileSync(filename)) : [];
  const client = require('mqtt').connect('mqtt://127.0.0.1:1883', {
    clientId: 'factory-heartbeat-review', username: 'fitcoo-1883-observer',
    password: fs.readFileSync('/observer', 'utf8').trim(),
    protocolVersion: 4, resubscribe: false, reconnectPeriod: 5000
  });
  client.on('error', e => console.error('Observer error', e.code));
  client.on('connect', () => client.subscribe('bike', {qos: 1}, (err, grants) => {
    if (err || grants[0]?.qos > 2) throw Error('Observer could not subscribe');
    console.log('Listening for factory heartbeats');
  }));
  client.on('message', (topic, data, packet) => {
    if (topic !== 'bike' || packet.retain || packet.dup) return;
    if (!record(rows, data, Date.now())) return;
    fs.writeFileSync(filename + '.tmp', JSON.stringify(rows), {mode: 0o600, flush: true});
    fs.renameSync(filename + '.tmp', filename);
  });
}
module.exports = record;
