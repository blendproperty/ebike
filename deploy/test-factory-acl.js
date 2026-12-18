'use strict';
// Only for a disposable loopback broker with synthetic credentials.
const mqtt = require('mqtt');
const assert = require('node:assert/strict');
const {setTimeout: delay} = require('node:timers/promises');
const shared = process.env.SHARED_BENCH === '1';
const port = Number(process.env.LOCAL_MQTT_PORT);
assert(Number.isInteger(port) && port > 1024 && port <= 65535);
const url = 'mqtt://127.0.0.1:' + port;
const connect = (username, password = 'localtest') =>
  mqtt.connectAsync(url, {username, password, protocolVersion: 5,
                          reconnectPeriod: 0, connectTimeout: 3000});

async function main() {
  await assert.rejects(connect('fitcoo-factory-test', 'incorrect'), {code: 135});
  const device = await connect('fitcoo-1883');
  const tester = await connect('fitcoo-factory-test');
  const observer = await connect('fitcoo-1883-observer');
  const received = [[], [], []];
  const clients = [device, tester, observer];
  for (const [i, client] of clients.entries()) {
    client.on('message', topic => received[i].push(topic));
    await client.subscribeAsync('#');
  }
  const send = (client, topic) => client.publishAsync(topic, 'local-only', {qos: 1});
  await send(device, 'bike');
  const roster = ['MS','ME'].flatMap(prefix =>
    Array.from({length: 20}, (_, i) => prefix + String(i + 1).padStart(3, '0')));
  for (const topic of roster) {
    await send(shared ? device : tester, topic);
    if (!shared) await assert.rejects(send(device, topic), {code: 135});
    await assert.rejects(send(observer, topic), {code: 135});
  }
  for (const topic of ['bike', 'OTHER', 'MV0006', 'ME001/extra', 'MS000', 'MS021', 'ME000', 'ME021']) {
    if (topic !== 'bike') await assert.rejects(send(device, topic), {code: 135});
    await assert.rejects(send(tester, topic), {code: 135});
  }
  await delay(300);
  assert.deepEqual(received, [shared ? ['bike', ...roster] : roster, ['bike'], ['bike']]);
  await Promise.all(clients.map(c => c.endAsync()));
  console.log('PASS factory telemetry, commands, role isolation, unrelated topics and wrong password');
}
main().catch(e => { console.error(e); process.exit(1); });
