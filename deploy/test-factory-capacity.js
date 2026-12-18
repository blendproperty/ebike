'use strict';
// Disposable loopback listener only. No live credentials or physical commands.
const mqtt = require('mqtt');
const assert = require('node:assert/strict');
const {setTimeout: wait} = require('node:timers/promises');
const port = Number(process.env.LOCAL_MQTT_PORT);
assert(Number.isInteger(port) && port > 1024 && port <= 65535);
const clients = [];
async function open(username, clientId) {
  const client = await mqtt.connectAsync('mqtt://127.0.0.1:' + port, {
    username, clientId, password: 'localtest', protocolVersion: 4,
    reconnectPeriod: 0, connectTimeout: 4000
  });
  clients.push(client);
  return client;
}
async function main() {
  const ids = Array.from({length: 40}, (_, i) => 'bench-' + i);
  const reports = [];
  for (const username of ['fitcoo-factory-test', 'fitcoo-1883-observer']) {
    const client = await open(username, username);
    const seen = new Set();
    reports.push(seen);
    client.on('message', (_, data) => seen.add(data.toString()));
    await client.subscribeAsync('bike', {qos: 1});
  }
  const devices = await Promise.all(ids.map(id => open('fitcoo-1883', id)));
  await Promise.all(devices.map((device, i) => device.publishAsync('bike', ids[i], {qos: 1})));
  for (let i = 0; i < 50 && reports.some(s => s.size < 40); i++) await wait(50);
  assert.equal(clients.filter(c => c.connected).length, 42);
  for (const seen of reports) assert.deepEqual(seen, new Set(ids));
  console.log('PASS 40 MQTT 3.1.1 devices + tester + observer, 40 unique reports each');
}
main().catch(e => { console.error(e); process.exitCode = 1; })
  .finally(() => clients.forEach(c => c.end(true)));
