const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=f=>fs.readFileSync(__dirname+'/../sprint7/'+f+'.js','utf8');
function run(code){
 const ctx={window:{},document:{addEventListener(){}},addEventListener(){},assert,crypto,structuredClone,navigator:{onLine:true},localStorage:{setItem:(k,v)=>ctx.saved=v,getItem:()=>ctx.saved}};ctx.window=ctx;
 vm.runInNewContext(read('media')+'\n'+read('mobile').replace('return {mount(id)',()=>code+'\nreturn {mount(id)'),ctx)
}
test('Deduction totals ignore failed invoices, restrain duplicate payments and exclude Malaysia',()=>run(
"screen='fees';assert.match(giro(),/305.00/);assert.match(giro(),/Pay now/);simulate='Retry sent';feeAction('pay',bills()[0].id);assert.equal(screen,'bill');assert.match(giro(),/Retry on 24 Dec/);assert.doesNotMatch(giro(),/Pay now/);screen='fees';child=family[2];assert.doesNotMatch(giro(),/GIRO/)"));
test('Only one reminder for multiple failures and no payment during transfer verification',()=>run(
"cases[child]='Multiple failures';assert.match(reminder(bills()),/2 invoices/);cases[child]='Transfer pending';assert.doesNotMatch(giro(),/Pay now/);cases[child]='Paid';assert.equal(reminder(bills()),'')"));
test('Teacher validation, global tags, send-time consent and review setting',()=>run(
"const d=P.seed();draft=fresh();draft.cls=P.fans[0];assert.ok(validate(d));draft.assets.push(P.sample());draft.audience='Tagged children only';assert.ok(validate(d));draft.children=['Emma Tan'];assert.equal(validate(d),undefined);d.denied.push('Emma Tan');teacherAction('send','',d);assert.match(err,/consent/);assert.equal(d.posts.length,5);d.denied=[];teacherAction('send','',d);assert.equal(d.posts[0].status,'Waiting for review');d.review=false;teacherAction('send','',d);assert.equal(d.posts[0].status,'Posted')"));
test('Post history keeps creation and the content before and after a resubmission',()=>run(
"const d=P.seed();d.review=false;draft=fresh();draft.cls=P.fans[0];draft.assets.push(P.sample());teacherAction('send','',d);assert.equal(d.posts[0].log.map(l=>l.action).join(),'Posted,Created');d.review=true;selected='s2';teacherAction('edit','',d);draft.caption='New caption';teacherAction('send','',d);const p=d.posts.find(p=>p.id==='s2');assert.equal(p.log[0].action,'Resubmitted');assert.equal(p.log[0].info,'Caption · Growing our first flowers → New caption');assert.equal(p.log[1].action,'Sent back')"));
test('A failed deduction shows its date and amount, the outstanding balance and a missing bank reason',()=>run(
"screen='bill';invoice='ET101';assert.match(giro(),/22 Dec · S\\$850.00/);cases[child]='Part paid';assert.match(giro(),/Outstanding S\\$550.00/);feeAction('pay','ET101');assert.equal(screen,'pay');assert.match(giro(),/550.00/);cases[child]='No bank reason';screen='bill';assert.match(giro(),/did not give a reason/)"));
test('Updates are listed newest first by time, not by saved order',()=>run(
"assert.deepEqual([{at:'12/06/2026, 11:01:00'},{at:'22/12/2026, 11:02'},{at:'22/12/2026, 11:02:30'},{at:'03/01/2027, 08:00'}].sort(newest).map(x=>x.at).join('|'),'03/01/2027, 08:00|22/12/2026, 11:02:30|22/12/2026, 11:02|12/06/2026, 11:01:00');const h=teacherList(P.seed());const at=['s3','s2','s4','s5','s1'].map(id=>h.indexOf('data-val=\\\"'+id+'\\\"'));assert.ok(at.every((x,i)=>x>0&&(!i||x>at[i-1])),at.join())"));
test('Sent-back notices from the Web reach only the teacher who posted, and stop after resubmission',()=>run(
"const d=P.seed(),n=(id,page,to,target)=>({id,page,to,target,at:'23/12/2026, 10:00:00',title:'Update sent back',text:'t'});localStorage.getItem=()=>JSON.stringify([n('a','moderation',['priya'],'s2'),n('b','charges',['priya'],'s2'),n('c','moderation',['cd'],'s3')]);assert.equal(notices(d).map(x=>x.id).join(),'a');author=P.co;assert.equal(notices(d).length,0);author=P.teacher;d.posts.find(p=>p.id==='s2').status='Waiting for review';assert.equal(notices(d).length,0)"));
test('A replaced mandate is hidden and only the new one is shown',()=>run(
"statusByChild[child]='Replaced by a new mandate';assert.match(mandates(),/3391/);assert.doesNotMatch(mandates(),/2154|Terminated/)"));
test('Teacher and GIRO requirements have separate stories and source documents',()=>{
 const w={};for(const file of ['teacher7-frs','giro7-frs'])vm.runInNewContext(read(file),{window:w});
 const {teacher7,giro7}=w.sprint7Docs;assert.notEqual(teacher7.url,giro7.url);assert.equal(teacher7.stories.length,3);assert.equal(giro7.stories.length,2)
});
