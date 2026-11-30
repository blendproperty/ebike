'use strict';
const http=require('http'),fs=require('fs'),path=require('path'),mqtt=require('mqtt');
const { fixtureId, parseReport } = require('./fitcoo');
const { startFleetLink } = require('./fleet-link');
const { normalizeBoundary } = require('./precinct');
const config=JSON.parse(fs.readFileSync(process.env.EBIKE_BROKER_CONFIG,'utf8'));
const file=process.env.EBIKE_STATE_PATH;if(!file)throw Error('EBIKE_STATE_PATH required');
let state={bikes:{},settings:{apn:'',provider:''},messages:0,lastMessage:null};
if(fs.existsSync(file))state=JSON.parse(fs.readFileSync(file,'utf8'));
function save(){const tmp=file+'.tmp';fs.writeFileSync(tmp,JSON.stringify(state),{mode:0o600});fs.renameSync(tmp,file)}
const client=mqtt.connect(process.env.EBIKE_MQTT_URL||'mqtt://127.0.0.1:3184',{username:config.username,password:config.password,clientId:'ebike-dashboard-service'});
client.on('connect',()=>client.subscribe(['test/ebike/+/telemetry', 'bike'],{qos:1}));
const link = startFleetLink(state, save);
client.on('error',e=>console.error('MQTT connection:',e.message));
client.on('message',(topic,payload)=>{
 try {
 if (topic === 'bike') {
  const bike = parseReport(payload, state.bikes[fixtureId]);
  if (!bike) return;
  const received = new Date().toISOString();
  state.bikes[fixtureId] = { ...bike, updatedAt: received };
  state.messages++;
  state.lastMessage = received;
  save();
  return;
 }
 if(payload.length>4096)return;const id=topic.split('/')[2];const d=JSON.parse(payload.toString());
 if(!/^[A-Za-z0-9_-]{1,32}$/.test(id)||d.id!==id||typeof d.battery!=='number'||d.battery<0||d.battery>100||!['Available','On ride','Needs charging'].includes(d.status)||typeof d.name!=='string'||d.name.length>40||typeof d.location!=='string'||d.location.length>80||d.simulated!==true)return;
 state.bikes[id]={id,name:d.name,battery:d.battery,status:d.status,location:d.location,simulated:true,updatedAt:new Date().toISOString()};state.messages++;state.lastMessage=new Date().toISOString();save();
 }catch(e){console.error('Rejected telemetry:',e.message)}
});
const server=http.createServer((req,res)=>{
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method==='GET'&&req.url==='/api/fleet'){res.writeHead(200,{'Content-Type':'application/json'});return res.end(JSON.stringify({bikes:Object.values(state.bikes),settings:state.settings,messages:state.messages,lastMessage:state.lastMessage,connected:client.connected,simulated:true}));}
 if (req.method === 'GET' && req.url === '/api/pilot-units' && link) {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  return res.end(JSON.stringify({ connected: link.connected, bikes: Object.values(state.pilotBikes) }));
 }
 if (req.url === '/api/precinct') {
  const reply = (code, data) => {
   res.writeHead(code, { 'Content-Type': 'application/json' });
   res.end(JSON.stringify(data));
  };
  if (req.method === 'GET') return reply(200, { boundary: state.precinctBoundary ?? null });
  if (req.method !== 'POST') return reply(405, { error: 'Method not allowed.' });
  if (!req.headers.origin || req.headers.origin !== process.env.EBIKE_DASHBOARD_ORIGIN) {
   return reply(403, { error: 'Origin not allowed.' });
  }
  if (req.headers['content-type'] !== 'application/json') return reply(415, { error: 'Expected JSON.' });

  let body = '';
  let tooLarge = false;
  req.setEncoding('utf8');
  req.on('data', chunk => {
   if (tooLarge) return;
   body += chunk;
   if (body.length > 4096) {
    tooLarge = true;
    body = '';
   }
  });
  req.on('end', () => {
   if (tooLarge) return reply(413, { error: 'Boundary is too large.' });
   let boundary;
   try {
    boundary = normalizeBoundary(JSON.parse(body)?.boundary);
   } catch (error) {
    return reply(400, { error: error instanceof SyntaxError ? 'Invalid JSON.' : error.message });
   }
   const prior = state.precinctBoundary;
   state.precinctBoundary = boundary;
   try {
    save();
   } catch (error) {
    state.precinctBoundary = prior;
    console.error('Failed to persist the precinct boundary:', error.message);
    return reply(500, { error: 'Could not save the boundary. Try again.' });
   }
   return reply(200, { boundary });
  });
  return;
 }
 if(req.method==='GET'&&req.url==='/api/settings'){
  res.writeHead(200,{'Content-Type':'application/json'});
  return res.end(JSON.stringify(state.settings));
 }
 if(req.method==='POST'&&req.url==='/api/settings'){
  if(req.headers['content-type']!=='application/json'){
   res.writeHead(415);return res.end('Expected JSON');
  }
  if(req.headers.origin && req.headers.origin !== process.env.EBIKE_DASHBOARD_ORIGIN && !/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(req.headers.origin)){res.writeHead(403);return res.end('Forbidden')}
  let body='';req.on('data',chunk=>{body+=chunk;if(body.length>2048)req.destroy()});req.on('end',()=>{try{const d=JSON.parse(body);if(typeof d.apn!=='string'||d.apn.length>100||!/^[-.a-zA-Z0-9]*$/.test(d.apn)||typeof d.provider!=='string'||d.provider.length>80)throw Error('Invalid settings');state.settings={apn:d.apn,provider:d.provider};save();res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(state.settings))}catch{res.writeHead(400);res.end('Invalid settings')}});return;
 }
 if(req.method==='GET'&&(req.url==='/settings'||req.url==='/settings/')){
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});
  return fs.createReadStream(path.join(__dirname,'settings.html')).pipe(res);
 }
 if(req.method==='GET'&&(req.url==='/'||req.url==='/index.html')){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return fs.createReadStream(path.join(__dirname,'index.html')).pipe(res)}
 res.writeHead(404);res.end('Not found');
});
const socketPath = process.env.EBIKE_DASHBOARD_SOCKET;
if (socketPath) {
 if (fs.existsSync(socketPath)) {
  if (!fs.lstatSync(socketPath).isSocket()) throw Error('Dashboard socket path is already in use');
  fs.unlinkSync(socketPath);
 }
 const edgeServer = http.createServer(server.listeners('request')[0]);
 edgeServer.listen(socketPath, () => fs.chmodSync(socketPath, 0o600));
}
server.listen(Number(process.env.DASHBOARD_PORT||3185),'127.0.0.1',()=>console.log('Fleet dashboard listening on loopback'));
function stop(){link?.close();client.end(true);server.close(()=>process.exit());setTimeout(()=>process.exit(),2000).unref()};process.on('SIGTERM',stop);process.on('SIGINT',stop);
