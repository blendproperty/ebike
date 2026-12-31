if (['test','manual'].includes($execution.mode) && $json.body?.deliveryTest===true) return [{json:{title:'[TEST] eBike incident delivery EB-1249', detail:'Hi Brett,\n\nThis is a test of the live eBike incident workflow. The two MQTT services are being monitored. No action is required.\n\nTest reference EB-1249.',critical:true}}];
const s=$getWorkflowStaticData('global');
const now=Date.now(), b=$json.body;
const local=new Date(now+7200000).toISOString();
const stamp=local.slice(0,16).replace('T',' ')+' SAST';
const out=[];
function note(title,detail,critical=true){
 out.push({json:{title:'[eBike] '+title,detail:'Hi Brett,\n\n'+detail+'\n\n'+stamp+'\nRideLink • eBike MQTT monitoring',critical}});
}
s.start??=now;
s.count??=0;s.incidents??=0;s.attempts??=0;
if(b!==undefined){
 if(!b || !Number.isInteger(b.at) || Math.abs(now-b.at)>90000 || b.at<=(s.last||0) ||
 !['ok','1883','8883','both','guard'].includes(b.health) || typeof b.attempt!=='boolean')return [];
 s.last=b.at;s.health=b.health;s.count++;
 if(b.attempt && b.event && Number.isSafeInteger(b.event) && b.event>(s.event||0)){
   s.event=b.event;s.attempts++;
   note('Recovery attempted','The local watchdog attempted to start or restart an MQTT broker. '+(b.health==='ok'?'Both listeners passed the subsequent check.':'A service check still needs attention.'),false);
   if(b.health==='ok'&&!s.down)note('Service restored','The watchdog recovered the MQTT service. Ports 1883 and 8883 are responding.');
 }
}
const missing=now-(s.last||s.start)>105000;
const reason=missing?'The VPS has stopped reporting. The host, network or monitoring service may be offline.':s.health==='guard'?'The local watchdog has stopped returning fresh results.':s.health&&s.health!=='ok'?'MQTT check failed on '+(s.health==='both'?'ports 1883 and 8883':'port '+s.health)+'.':'';
if(reason){
 if(!s.down){s.down=now;s.incidents++;s.remind=now+300000;note('Service alert',reason+' Check the eBike VPS and broker logs.');}
 else if(now>=s.remind){note('Escalation after '+Math.floor((now-s.down)/60000)+' min',reason+' The issue is still unresolved. Please investigate.');s.remind=now+1800000;}
}else if(s.down&&s.last){
 note('Service restored','Fresh reports confirm both MQTT listeners are responding. Observed incident duration was about '+Math.ceil((now-s.down)/60000)+' min.');delete s.down;delete s.remind;
}
if(new Date(local).getUTCDay()===1&&local.slice(11,16)>='08:00'&&s.week!==local.slice(0,10)){
 note('Monday health report','Since '+new Date(s.start+7200000).toISOString().slice(0,16).replace('T',' ')+' SAST, n8n received '+s.count+' health reports, recorded '+s.incidents+' incidents and saw '+s.attempts+' recovery reports. '+(reason||'Both MQTT listeners are responding.'),false);
 s.week=local.slice(0,10);s.start=now;s.count=s.incidents=s.attempts=0;
}
return out;
