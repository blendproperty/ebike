'use strict';

const { timingSafeEqual } = require('node:crypto');
const fs = require('node:fs');
const https = require('node:https');
const mqtt = require('mqtt');
const { fixtureId, parseReport } = require('./fitcoo');
const { precinctView } = require('./precinct');

const validId = /^[A-Za-z0-9_-]{1,32}$/;

function startFleetLink(state, save) {
  const configPath = process.env.EBIKE_FLEET_LINK_CONFIG;
  if (!configPath) return null;
  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  const pilotBikes = state.pilotBikes ??= {};
  const units = new Map(Object.entries(config.units));
  if (new URL(config.brokerUrl).protocol !== 'mqtts:' || !config.brokerUsername ||
      !config.brokerPassword || !/^[a-f0-9]{64}$/.test(config.token) ||
      [...units].some(([id, unit]) => !validId.test(id) || id === fixtureId ||
        id in Object.prototype || typeof unit.name !== 'string' || typeof unit.simulated !== 'boolean')) {
    throw Error('Invalid fleet link configuration');
  }
  const expected = Buffer.from('Bearer ' + config.token);
  const server = https.createServer({
    cert: fs.readFileSync(config.cert),
    key: fs.readFileSync(config.key),
    minVersion: 'TLSv1.2',
  }, (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json');
    const received = Buffer.from(req.headers.authorization || '');
    if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
      res.writeHead(401);
      return res.end('{}');
    }
    if (req.method === "GET" && req.url === "/precinct") {
      return res.end(JSON.stringify(precinctView(state)));
    }
    const match = /^\/units\/([A-Za-z0-9_-]{1,32})$/.exec(req.url);
    const bike = req.method === 'GET' && match && units.has(match[1]) && pilotBikes[match[1]];
    if (!bike) {
      res.writeHead(404);
      return res.end('{}');
    }
    const gps = bike.gps;
    res.end(JSON.stringify({
      id: bike.id,
      battery: bike.battery,
      lastSeenAt: bike.updatedAt,
      gps: gps && gps.latitude !== null && gps.longitude !== null && gps.locationType !== '1'
        ? { latitude: gps.latitude, longitude: gps.longitude, reportedAt: new Date(gps.reportedAt * 1000).toISOString() }
        : null,
      simulated: bike.simulated,
    }));
  });
  server.listen(config.port || 3186, process.env.EBIKE_FLEET_LINK_HOST || '127.0.0.1');

  const client = mqtt.connect(config.brokerUrl, {
    username: config.brokerUsername,
    password: config.brokerPassword,
    clientId: 'ebike-fleet-ingestion',
    protocolVersion: 4,
    rejectUnauthorized: true,
  });
  const topic = config.brokerTopic || 'bike';
  let subscribed = false;
  client.on('connect', () => {
    client.subscribe(topic, { qos: 1 }, (error, grants) => {
      subscribed = !error && grants?.[0]?.qos === 1;
      if (!subscribed) console.error('Fleet MQTT subscription failed');
    });
  });
  client.on('close', () => { subscribed = false; });
  client.on('error', error => console.error('Fleet MQTT:', error.message));
  client.on('message', (receivedTopic, payload, packet) => {
    if (receivedTopic !== topic || packet.retain || payload.length > 4096) return;
    try {
      const { i: id } = JSON.parse(payload.toString('utf8')) || {};
      const unit = units.get(id);
      if (!unit) return;
      const bike = parseReport(payload, pilotBikes[id], { id, name: unit.name, simulated: unit.simulated });
      if (!bike) return;
      const observed = new Date().toISOString();
      pilotBikes[id] = { ...bike, updatedAt: observed };
      save();
    } catch (error) {
      console.error('Fleet MQTT report ignored:', error.message);
    }
  });
  return {
    get connected() { return client.connected && subscribed; },
    close() { client.end(true); server.close(); },
  };
}

module.exports = { startFleetLink };
