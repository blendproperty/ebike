'use strict';
// Only for a disposable loopback broker with synthetic credentials.
const mqtt = require('mqtt');
const assert = require('node:assert/strict');
const {setTimeout: delay} = require('node:timers/promises');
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
  for (const topic of ['ME001', 'MV0006']) {
    await send(tester, topic);
    await assert.rejects(send(device, topic), {code: 135});
    await assert.rejects(send(observer, topic), {code: 135});
  }
  for (const topic of ['bike', 'OTHER', 'ME001/extra']) {
    await assert.rejects(send(tester, topic), {code: 135});
  }
  await delay(300);
  assert.deepEqual(received, [['ME001', 'MV0006'], ['bike'], ['bike']]);
  await Promise.all(clients.map(c => c.endAsync()));
  console.log('PASS factory telemetry, commands, role isolation, unrelated topics and wrong password');
}
main().catch(e => { console.error(e); process.exit(1); });
