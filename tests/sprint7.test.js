const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=f=>fs.readFileSync(__dirname+'/../sprint7/'+f+'.js','utf8');
function run(code){
 const ctx={window:{},document:{addEventListener(){}},addEventListener(){},assert,crypto,structuredClone,navigator:{onLine:true},store:{},confirm:()=>true,localStorage:{setItem:(k,v)=>ctx.store[k]=v,getItem:k=>ctx.store[k]??null}};ctx.window=ctx;
 vm.runInNewContext(read('media')+'\n'+read('mobile').replace('return {mount(id)',()=>code+'\nreturn {mount(id)'),ctx)
}
// GIRO cases follow the AC numbers of FRS BBA-233. go(ac) picks the scenario whose label starts with that AC.
const giroCase=body=>run("const go=(ac,who=0)=>{child=family[who];const k=Object.keys(casesOf()).filter(x=>x.startsWith(ac));assert.ok(k.length,ac);cases[child]=k[k.length-1];raced={};err=''},page=(x='PAY-1')=>{invoice=x;screen='bill';return giro()},at=x=>{screen=x;return giro()},no=(t,r)=>assert.doesNotMatch(t,r),yes=(t,r)=>assert.match(t,r);\n("+body+")()");
test('GIRO mandates: last four digits, siblings, replaced mandate and Malaysia (AC-001, 002, 004)',()=>giroCase(()=>{
 go('AC-010');yes(mandates(),/DBS · •••• 3391/);
 statusByChild[child]='Replaced by a new mandate';yes(mandates(),/3391/);no(mandates(),/2154|Terminated/);
 child=family[1];yes(mandates(),/CDA[\s\S]*Active/);child=family[2];yes(mandates(),/Not set up/);
 child=family[3];no(at('fees'),/GIRO/);no(page(),/Pay now/);
}));
test('Next deduction lists each submitted instruction and never a draft batch (AC-005, 006, 008)',()=>giroCase(()=>{
 go('AC-005');yes(nextDeduction(payments()),/05\/01\/2027[\s\S]*GIRO[\s\S]*850\.00/);yes(page(),/Being collected by GIRO[\s\S]*wait for the remaining bank result/);no(page(),/Pay now/);
 go('AC-006',1);yes(nextDeduction(payments()),/CDA[\s\S]*460\.00[\s\S]*GIRO[\s\S]*100\.00/);
 go('AC-008');yes(nextDeduction(payments()),/No deductions scheduled/);
}));
test('A payment stays locked until every instruction has a result (AC-007, 012, 017, 019)',()=>giroCase(()=>{
 go('AC-007');yes(page(),/Overdue/);no(page()+at('home'),/Pay now/);
 go('AC-017',1);yes(page(),/GIRO · 05\/01\/2027[\s\S]*100\.00/);yes(page(),/wait for the remaining/);no(page()+at('home'),/Pay now/);yes(at('home'),/GIRO deduction failed/);
 go('AC-012',1);yes(page(),/Pay now · S\$100\.00/);no(page(),/CDA · 05|460/);
 go('AC-019');no(at('home'),/deduction failed/);yes(page(),/Retry · 20\/01\/2027 · S\$850\.00/);no(page(),/Pay now/);
}));
test('Failures appear only after Finance sends the notice, once per instruction (AC-010, 011, 013, 020)',()=>giroCase(()=>{
 go('AC-010');yes(at('home'),/GIRO deduction failed[\s\S]*Pay now/);yes(page(),/05\/01\/2027[\s\S]*850\.00[\s\S]*Insufficient funds[\s\S]*No retry scheduled/);
 go('AC-011');no(at('home'),/deduction failed/);yes(page(),/Pay now · S\$850\.00/);no(page(),/Insufficient|Failed deductions/);
 go('AC-013');assert.equal(failures(payments()[0]).length,1);yes(page(),/1120\.00[\s\S]*Tuition · January 2027, Enrichment · November 2026/);
 cases[child]='AC-020 · Thu lại thất bại, chưa thông báo';no(at('home'),/deduction failed/);
 cases[child]='AC-020 · Thu lại thất bại, đã thông báo';yes(at('home'),/GIRO deduction failed/);assert.equal(payments().flatMap(p=>failures(p).filter(o=>onBanner(p,o))).map(o=>o.date).join(),'20/01/2027');
}));
test('One reminder in priority order, and the bank reason as sent (AC-014, 015, 016)',()=>giroCase(()=>{
 go('AC-014');yes(at('home'),/deduction failed/);no(at('home'),/Overdue/);
 go('AC-015');yes(at('home'),/2 failed deductions[\s\S]*data-v7="fees"/);assert.equal(at('home').split('alert7').length,2);
 go('AC-016');yes(page('PAY-1'),/Insufficient funds/);yes(page('PAY-2'),/Bank reason code: R05\./);yes(page('PAY-3'),/did not give a reason/);
}));
test('PayNow uses the outstanding balance and is refused after any change (AC-021 to 024)',()=>giroCase(()=>{
 go('AC-021');page();feeAction('pay','PAY-1');assert.equal(screen,'pay');yes(giro(),/550\.00/);
 go('AC-022');no(page()+at('home'),/Pay now/);go('AC-023');no(at('home'),/deduction failed/);yes(page(),/Paid/);
 for(const k of Object.keys(race7)){go('AC-010');simulate=k;page();feeAction('pay','PAY-1');assert.equal(screen,'bill',k);yes(err,/payment has just been updated/);no(giro(),/Pay now/)}
}));
test('Teacher validation, global tags, send-time consent and review setting',()=>run(
"const d=P.seed();draft=fresh();draft.cls=P.fans[0];assert.ok(validate(d));draft.assets.push(P.sample());draft.album='Art';draft.audience='Tagged children only';assert.ok(validate(d));draft.children=['Emma Tan'];assert.equal(validate(d),undefined);d.denied.push('Emma Tan');teacherAction('send','',d);assert.match(err,/consent/);assert.equal(d.posts.length,5);d.denied=[];assert.equal(d.review,false);d.review=true;teacherAction('send','',d);assert.equal(d.posts[0].status,'Waiting for review');d.review=false;teacherAction('send','',d);assert.equal(d.posts[0].status,'Posted')"));
test('Post history keeps creation and the content before and after a resubmission',()=>run(
"const d=P.seed();d.review=false;draft=fresh();draft.cls=P.fans[0];draft.assets.push(P.sample());draft.album='Art';teacherAction('send','',d);assert.equal(d.posts[0].log.map(l=>l.action).join(),'Posted,Created');d.review=true;selected='s2';teacherAction('edit','',d);draft.album='Art';draft.caption='New caption';for(const n of P.all(draft))draft.notes[n]='Note';teacherAction('send','',d);const p=d.posts.find(p=>p.id==='s2');assert.equal(p.log[0].action,'Resubmitted');assert.match(p.log[0].info,/^Caption · Growing our first flowers → New caption \\/ Private line · Emma Tan · — → Note/);assert.equal(p.log[1].action,'Sent back')"));
test('Updates are listed newest first by time, not by saved order',()=>run(
"assert.deepEqual([{at:'12/06/2026, 11:01:00'},{at:'22/12/2026, 11:02'},{at:'22/12/2026, 11:02:30'},{at:'03/01/2027, 08:00'}].sort(newest).map(x=>x.at).join('|'),'03/01/2027, 08:00|22/12/2026, 11:02:30|22/12/2026, 11:02|12/06/2026, 11:01:00');const h=teacherList(P.seed());const at=['s3','s2','s4','s1'].map(id=>h.indexOf('data-val=\\\"'+id+'\\\"'));assert.ok(at.every((x,i)=>x>0&&(!i||x>at[i-1])),at.join())"));
test('Sent-back notices from the Web reach only the teacher who posted, and stop after resubmission',()=>run(
"const d=P.seed(),n=(id,page,to,target)=>({id,page,to,target,at:'23/12/2026, 10:00:00',title:'Update sent back',text:'t'});localStorage.getItem=()=>JSON.stringify([n('a','moderation',['priya'],'s2'),n('b','charges',['priya'],'s2'),n('c','moderation',['cd'],'s3')]);assert.equal(notices(d).map(x=>x.id).join(),'a');author=P.co;assert.equal(notices(d).length,0);author=P.teacher;d.posts.find(p=>p.id==='s2').status='Waiting for review';assert.equal(notices(d).length,0)"));
// BBA-235: decisions pinned on the prototype on 30/12/2026.
const teacherCase=body=>run("const d=P.seed(),kids=()=>(compose(d).match(/data-key=\"children\" value=\"[^\"]+/g)||[]).map(x=>x.split('\"')[3]),yes=(t,r)=>assert.match(t,r),no=(t,r)=>assert.doesNotMatch(t,r),start=(x=P.fans[0])=>{room=x;teacherAction('new','',d)};\n("+body+")()");
test('An update starts in the class the teacher is in, and the list follows that class',()=>teacherCase(()=>{
 start('K2 · Blossoms');assert.equal(draft.type,'Class');assert.equal(roomsOf(draft).join(),'K2 · Blossoms');assert.equal(kids().join(),'Ava Ong,Leo Lim');
 room='K2 · Blossoms';yes(teacherList(d),/Our last week together/);no(teacherList(d),/A walk in the garden/);
 author=P.co;assert.equal(assigned().join(),'K1 · Sunflowers');
}));
test('An event goes to several classes and each parent sees it through their own class',()=>teacherCase(()=>{
 d.review=false;start();teacherAction('type','Event',d);draft.classes=['K1 · Sunflowers','N2 · Sunbeams'];assert.equal(kids().join(),'Emma Tan,Liam Ng,Mia Wong,Noah Lee,Sofia Ng,Grace Ho,Ella Lim,Oliver Ong,Sophia Chen,Ari Tan,Kay Ng,Ethan Tan,Ava Koh');
 draft.assets.push(P.sample());draft.album='Art';draft.children=['Emma Tan','Ethan Tan'];draft.notes={'Emma Tan':'Ran fast','Ethan Tan':'Jumped far'};draft.caption='Sports day';teacherAction('send','',d);assert.ok(!err,err);
 const p=d.posts[0];assert.equal(p.type,'Event');assert.equal(p.cls,'K1 · Sunflowers');assert.equal(p.classes.length,2);
 assert.equal(seen(d,p,'Ava Koh').length,1);assert.equal(seen(d,p,'Ava Ong').length,0);
 album='Feed';parent='Ethan Tan';yes(parents(d),/Sports day[\s\S]*Jumped far/);no(parents(d),/Ran fast|K1 · Sunflowers/);
 room='N2 · Sunbeams';yes(teacherList(d),/Sports day/);
}));
test('Going back to one class drops children of the other classes',()=>teacherCase(()=>{
 start();teacherAction('type','Event',d);draft.classes=P.fans.slice();draft.assets.push({...P.sample(),children:['Emma Tan','Ava Ong']});draft.children=['Ethan Tan'];draft.notes={'Ava Ong':'x','Emma Tan':'y'};
 teacherAction('type','Class',d);assert.equal(roomsOf(draft).join(),'K1 · Sunflowers');assert.equal(P.all(draft).join(),'');assert.equal(Object.keys(draft.notes).join(),'');
}));
test('Learning domains follow the published Checklist Template of the class level',()=>teacherCase(()=>{
 assert.ok(domainsOf(['K2 · Blossoms']).includes('Discovery of the World'));assert.ok(!domainsOf(['K1 · Sunflowers']).includes('Discovery of the World'));assert.ok(domainsOf(['N2 · Sunbeams']).includes('Chinese Language'));
 const t=(version,status,effective,name,more={})=>({brand:'Small Wonder',level:'K1',language:'English',year:Number(P.localDay().slice(0,4)),version,status,publication:{effective},domains:[[name,[]]],...more});
 localStorage.setItem('bba114-checklists-v03-demo',JSON.stringify({templates:[t(1,'Published','2026-01-06','Old'),t(2,'Published','2026-02-06','Science'),t(3,'Draft','2026-03-06','Draft'),t(4,'Published','2999-01-01','Future'),t(5,'Published','2026-04-06','Elsewhere',{centreScope:{all:false,selected:['Other']}})]}));
 const x=domainsOf(['K1 · Sunflowers']);assert.ok(x.includes('Science'));for(const n of ['Old','Draft','Future','Elsewhere','Literacy'])assert.ok(!x.includes(n),n);
}));
test('Activities follow HQ settings while albums stay with their class',()=>teacherCase(()=>{
 addToBook(['K1 · Sunflowers'],'activities','Water play');addToBook(['K1 · Sunflowers'],'albums','Water week');
 start();no(compose(d),/Cooking/);yes(compose(d),/Water play/);yes(compose(d),/New activity/);yes(compose(d),/Music and dance/);yes(compose(d),/Water week/);start('K2 · Blossoms');no(compose(d),/Water play|Water week/);
 start();draft.tags=['Water play','Nature','Culture'];draft.cls='N2 · Sunbeams';draft.classes=[draft.cls];keepKids();assert.equal(draft.tags.join(),'Nature');
}));
test('The form explains the audience, offers an optional note per tagged child and has no sample photo',()=>teacherCase(()=>{
 start();no(compose(d),/Sample photo/);yes(compose(d),/Every parent of K1 · Sunflowers sees this update/);yes(compose(d),/Tag a child to write a note/);
 draft.children=['Mia Wong'];draft.audience='Tagged children only';yes(compose(d),/note:Mia Wong/);yes(compose(d),/\(optional\)/);draft.assets.push(P.sample());draft.album='Art';assert.equal(validate(d),undefined);yes(compose(d),/Only parents of the tagged children/);yes(compose(d),/2 minutes and 200 MB/);
}));
test('Updates saved with the earlier class name still open',()=>teacherCase(()=>{
 d.posts[4].cls='K2 · Daisies';P.write(d);assert.equal(load().posts[4].cls,'K2 · Blossoms');
}));
test('Teacher and GIRO requirements have separate stories and source documents',()=>{
 const w={};for(const file of ['teacher7-frs','giro7-frs'])vm.runInNewContext(read(file),{window:w});
 const {teacher7,giro7}=w.sprint7Docs;assert.notEqual(teacher7.url,giro7.url);assert.equal(teacher7.stories.length,3);assert.equal(giro7.stories.length,2);assert.match(giro7.url,/1X1mQhJM6EJP7IXloOoHq3MzrRObGeK-u/);assert.equal(giro7.stories.flatMap(s=>s.AC.filter(x=>/^AC-/.test(x))).length,24)
});

test('Pin 13 preview and Web event round trip',()=>teacherCase(()=>{
 const d0=P.seed(),room0=P.fans[0],names=P.classes[room0].filter(n=>!d0.denied.includes(n)).slice(0,10),domains=P.domainsFor([room0]).slice(0,5);
 assert.equal(names.length,10);assert.equal(domains.length,5);
 const post={...d0.posts[0],cls:room0,classes:[room0],type:'Class update',children:names,tags:[...domains,'Activity only'],album:'Art',assets:Array.from({length:5},(_,i)=>({...P.sample(i),children:null,tags:null})),status:'Waiting for review'};
 P.snapshotDomains(post);assert.equal(P.collections([post]).length,0);
 post.status='Posted';const groups=P.collections([post]);assert.equal(groups.length,17);
 assert.ok(groups.every(g=>g.items.length===5&&g.items[0].x===post.assets[0]));
 post.assets[0].children=[names[0]];post.assets[0].tags=[domains[0]];
 post.assets[1].removed=true;
 assert.equal(P.collections([post]).find(g=>g.kind==='Child'&&g.name===names[1]).items.length,3);
 assert.equal(P.collections([post]).find(g=>g.kind==='Domain'&&g.name===domains[1]).items.length,3);
 assert.equal(P.destinations(post,post.assets[2],names[0]).filter(g=>g.kind==='Child').length,1);
 start();Object.assign(draft,post,{status:'Draft',type:'Event',classes:P.fans.slice(0,2),audience:'Whole class'});
 yes(compose(d),/Albums after posting/);
 d.posts=[{...draft,status:'Posted'}];P.write(d);
 assert.equal(P.read().posts[0].type,'Event update');
 const event=load().posts[0];assert.equal(event.type,'Event');
 assert.equal(P.visible(d,event,'Ava Ong').length,4);
 assert.equal(P.visible(d,event,'Ethan Tan').length,0);
}));

test('Album is mandatory and type switches clear overrides',()=>teacherCase(()=>{
 start();draft.assets=[{...P.sample(),tags:['Nature']}];assert.equal(validate(d),'Choose an album.');draft.album='Art';teacherAction('type','Event',d);assert.equal(draft.album,'');assert.equal(draft.assets[0].tags,undefined)
}));

test('Text-only updates follow approval and audience, including resubmission when approval switches off',()=>run(`
 const d=P.seed();draft=fresh();draft.cls=P.fans[0];draft.content='Text only';d.review=true;
 teacherAction('send','',d);const p=d.posts[0];assert.equal(p.status,'Waiting for review');assert.ok(!P.showPost(d,p,'Emma Tan'));
 p.status='Sent back';d.review=false;selected=p.id;teacherAction('edit','',d);draft.content='Corrected';teacherAction('send','',d);
 assert.equal(d.posts[0].status,'Waiting for review');
 draft=fresh();draft.cls=P.fans[0];draft.caption='New';draft.audience='Tagged children only';draft.children=['Emma Tan'];
 teacherAction('send','',d);assert.equal(d.posts[0].status,'Posted');assert.ok(P.showPost(d,d.posts[0],'Emma Tan'));assert.ok(!P.showPost(d,d.posts[0],'Grace Ho'));assert.match(teacherList(d),/New/);
`));
