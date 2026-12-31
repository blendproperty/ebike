const assert=require('node:assert/strict');
const run=new Function('$execution','$getWorkflowStaticData','$json','Date',require('node:fs').readFileSync(__dirname+'/incident.js','utf8'));
let s={}, now=Date.parse('2026-12-31T10:00:00Z');
function check(delta,health,attempt=false){
 now+=delta*1000;
 const input=health?{body:{health,attempt,event:now,at:now}}:{};
 return run({mode:"production"},()=>s,input,class extends Date{static now(){return now}}).map(i=>i.json.title);
}
assert.deepEqual(check(0,'ok'),[]);
assert.deepEqual(check(30,'1883',true),['[eBike] Recovery attempted','[eBike] Service alert']);
assert.deepEqual(check(299),[]);
assert.deepEqual(check(1),['[eBike] Escalation after 5 min']);
assert.deepEqual(check(1,'ok'),['[eBike] Service restored']);
assert.deepEqual(check(106),['[eBike] Service alert']);
assert.deepEqual(check(30,'ok'),['[eBike] Service restored']);
assert.equal(check(30,'ok',true).length,2);
now=Date.parse('2027-01-04T06:00:00Z');
assert.deepEqual(check(0,'ok'),['[eBike] Monday health report']);
assert.deepEqual(check(30,'ok'),[]);
console.log('Incident timing, suppression, recovery, silence and weekly summary passed');
