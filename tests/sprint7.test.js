const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=f=>fs.readFileSync(__dirname+'/../sprint7/'+f+'.js','utf8');
function run(code){
 const ctx={window:{},document:{addEventListener(){}},addEventListener(){},assert,crypto,structuredClone,navigator:{onLine:true},localStorage:{setItem:(k,v)=>ctx.saved=v,getItem:()=>ctx.saved}};ctx.window=ctx;
 vm.runInNewContext(read('media')+'\n'+read('mobile').replace('return {mount(id)',()=>code+'\nreturn {mount(id)'),ctx)
}
test('Deduction totals ignore failed invoices, restrain duplicate payments and exclude Malaysia',()=>run(
"screen='fees';assert.match(giro(),/115.00/);assert.match(giro(),/Pay now/);simulate='Retry sent';feeAction('pay',bills()[0].id);assert.equal(screen,'bill');assert.match(giro(),/Retry on 24 Dec/);assert.doesNotMatch(giro(),/Pay now/);screen='fees';child=family[2];assert.doesNotMatch(giro(),/GIRO/)"));
test('Only one reminder for multiple failures and no payment during transfer verification',()=>run(
"cases[child]='Multiple failures';assert.match(reminder(bills()),/2 invoices/);cases[child]='Transfer pending';assert.doesNotMatch(giro(),/Pay now/);cases[child]='Paid';assert.equal(reminder(bills()),'')"));
test('Teacher validation, global tags, send-time consent and review setting',()=>run(
"const d=P.seed();draft=fresh();draft.cls=P.fans[0];assert.ok(validate(d));draft.assets.push(P.sample());draft.audience='Tagged children only';assert.ok(validate(d));draft.children=['Emma Tan'];assert.equal(validate(d),undefined);d.denied.push('Emma Tan');teacherAction('send','',d);assert.match(err,/consent/);assert.equal(d.posts.length,3);d.denied=[];teacherAction('send','',d);assert.equal(d.posts[0].status,'Waiting for review');d.review=false;teacherAction('send','',d);assert.equal(d.posts[0].status,'Posted')"));
test('Post history keeps creation and the content before and after a resubmission',()=>run(
"const d=P.seed();d.review=false;draft=fresh();draft.cls=P.fans[0];draft.assets.push(P.sample());teacherAction('send','',d);assert.equal(d.posts[0].log.map(l=>l.action).join(),'Posted,Created');d.review=true;selected='s2';teacherAction('edit','',d);draft.caption='New caption';teacherAction('send','',d);const p=d.posts.find(p=>p.id==='s2');assert.match(p.log[0].info,/Growing our first flowers → New caption/);assert.doesNotMatch(p.log[0].info,/Tags|Album/);assert.equal(p.log[1].action,'Sent back')"));
test('A failed deduction shows its date and amount, the outstanding balance and a missing bank reason',()=>run(
"screen='bill';invoice='ET101';assert.match(giro(),/22 Dec · S\\$640.00/);cases[child]='Part paid';assert.match(giro(),/Outstanding S\\$440.00/);feeAction('pay','ET101');assert.equal(screen,'pay');assert.match(giro(),/440.00/);cases[child]='No bank reason';screen='bill';assert.match(giro(),/did not give a reason/)"));
test('Teacher and GIRO requirements have separate stories and source documents',()=>{
 const w={};for(const file of ['teacher7-frs','giro7-frs'])vm.runInNewContext(read(file),{window:w});
 const {teacher7,giro7}=w.sprint7Docs;assert.notEqual(teacher7.url,giro7.url);assert.equal(teacher7.stories.length,3);assert.equal(giro7.stories.length,2)
});
