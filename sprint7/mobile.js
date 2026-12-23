window.S7Mobile=(()=>{
const P=ClassPosts,$=id=>document.getElementById(id),esc=x=>String(x??'').replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';');
const b=(t,k,v='',cls='')=>'<button type="button" data-v7="'+k+'" data-val="'+esc(v)+'" class="'+cls+'">'+esc(t)+'</button>',hot=(t,k,v='')=>b(t,k,v,'hot7 wide7'),box=s=>'<div class="box7">'+s+'</div>',line=s=>'<div class="line7">'+s+'</div>',small=t=>'<small>'+esc(t)+'</small>',row=(a,c)=>'<div class="row7">'+a+c+'</div>',badge=t=>'<span class="pill7 '+(/back|Failed|Rejected/.test(t)?'bad7':/Waiting|Pending|Overdue/.test(t)?'warn7':'')+'">'+esc(t)+'</span>';
const select=(k,values,v,label)=>'<select data-key="'+k+'" aria-label="'+esc(label||k)+'">'+values.map(x=>'<option '+(x===v?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select>';
const check=(t,k,v,on,disabled=false)=>'<label><input type="checkbox" data-key="'+k+'" value="'+esc(v)+'" '+(on?'checked ':'')+(disabled&&!on?'disabled':'')+'> '+esc(t)+(disabled?small('No active media consent'):'')+'</label>';
const input=(k,t,v='',extra='')=>'<label>'+esc(t)+'<input data-text="'+k+'" value="'+esc(v)+'" '+extra+'></label>';
const unique=a=>[...new Set(a)],domains=['Discovery','Language','Motor skills','Numeracy','Creative expression'];
let doc,screen='list',author=P.teacher,draft,idx=-1,filter='All statuses',cls='All classes',selected,offline=false,err='',extra=[],parent='Emma Tan',album='Feed',busy=false;
const assigned=()=>author===P.teacher?P.fans:[P.fans[0]],target=()=>idx<0?draft:draft.assets[idx];
const fresh=()=>({author,cls:assigned().length===1?assigned()[0]:'',assets:[],caption:'',children:[],tags:[],notes:{},audience:'Whole class',album:'',log:[]});
const forbidden=(d,n)=>d.denied.includes(n)||d.removed.includes(n);
const listFor=(d,x)=>d.posts.filter(p=>p.cls===x);
// 'at' is dd/mm/yyyy, HH:MM with optional :SS, so it is turned into a sortable value first.
const stamp=x=>{const m=String(x).match(/^(\d\d)\/(\d\d)\/(\d{4}),? ?(.*)$/);return m?m[3]+m[2]+m[1]+' '+(m[4]+':00').slice(0,8):String(x)},newest=(a,b)=>stamp(b.at).localeCompare(stamp(a.at));
// Written by the Web app and shared with its billing notices: read only here.
const noticeKey='bba-s7-notices-v1';
function notices(d){
 let all=[];try{all=JSON.parse(localStorage.getItem(noticeKey))||[]}catch{}
 const me=author===P.teacher?'priya':'mei',seen=new Set();
 return all.filter(n=>n.page==='moderation'&&n.to?.includes(me)&&d.posts.some(p=>p.id===n.target&&p.status==='Sent back'&&p.author===author)).sort(newest).filter(n=>!seen.has(n.target)&&seen.add(n.target))
}
const comment=p=>{const l=p.status==='Sent back'&&p.log.find(l=>l.action==='Sent back');return l?'<div class="alert7 warn7"><b>Sent back</b><p>'+esc(l.info)+'</p>'+small(l.by+' · '+l.at)+'</div>':''};
function side(d){
 return '<h3>Teacher App · BBA-235</h3><label>Tài khoản'+select('account',[P.teacher,P.co],author)+'</label>'+small(author===P.teacher?'Giáo viên · 2 lớp':'Giáo viên chính · 1 lớp')+
 check('Duyệt bài trước khi đăng','review','',d.review)+check('Giả lập mất kết nối','offline','',offline)+'<details><summary>Quyền sử dụng hình ảnh</summary>'+P.fans.flatMap(c=>P.classes[c]).map(n=>check(n,'consent',n,!forbidden(d,n),d.removed.includes(n))).join('')+'</details>'+
 '<a target="_blank" rel="noopener" href="'+(location.pathname==='/parents.html'&&location.hostname.includes('prototypeweb')?'/index.html?sprint=7&tab=moderation':'/s7-web/index.html?screen=moderation')+'">Mở Web duyệt bài ↗</a>'+small('Dùng liên kết này để hai màn hình dùng chung dữ liệu trên trình duyệt. Chỉ dùng tệp mẫu khi thử nghiệm.')+'<hr>'+b('Xem với vai trò phụ huynh','parents')+small('Kiểm tra bảng tin, album và lời nhắn riêng của trẻ.')
}
function teacherList(d){
 const rows=d.posts.filter(p=>assigned().includes(p.cls)&&(filter==='All statuses'||p.status===filter)&&(cls==='All classes'||p.cls===cls)).sort(newest);
 return notices(d).map(n=>'<div class="alert7 warn7" role="status"><b>'+esc(n.title)+'</b><p>'+esc(n.text)+'</p>'+row(small(n.at),b('View','view',n.target))+'</div>').join('')+row(select('classFilter',['All classes',...assigned()],cls),select('statusFilter',['All statuses','Waiting for review','Sent back','Posted'],filter))+
 '<div style="height:12px"></div>'+(rows.map(p=>box(P.media(P.live(p)[0])+row('<b>'+esc(p.cls)+'</b>',badge(p.status))+small(p.author+' · '+p.at)+'<p>'+esc(p.caption)+'</p>'+b('View update','view',p.id,'wide7'))).join('')||small('No matching updates.'))
}
function preview(p){
 return comment(p)+box(row('<b>'+esc(p.cls)+'</b>',badge(p.status||'Preview'))+small(p.author+' · '+(p.at||'Now'))+'<p>'+esc(p.caption)+'</p>'+P.live(p).map(x=>line(P.media(x)+small(P.kids(p,x).join(', '))+small(P.tags(p,x).join(' · ')))).join('')+
 line('<b>'+esc(p.audience)+'</b>'+small(P.all(p).length+' tagged · Albums: '+unique([p.cls,p.album,...P.all(p),...P.live(p).flatMap(x=>P.tags(p,x))].filter(Boolean)).join(', ')))+
 P.all(p).filter(n=>p.notes[n]).map(n=>line('<b>Private · '+esc(n)+'</b><p>'+esc(p.notes[n])+'</p>')).join(''))+
 (p.log.length?box('<h3>History</h3>'+p.log.map(l=>line(badge(l.action)+small(l.by+' · '+l.at)+String(l.info||'').split(' / ').map(esc).join('<br>'))).join('')):'')
}
function compose(d){
 const t=target(),kids=t.children??draft.children,tags=t.tags??draft.tags,items=P.classes[draft.cls]||[],prev=listFor(d,draft.cls),used=prev.flatMap(p=>P.live(p).flatMap(x=>P.tags(p,x)));
 const activities=unique([...used,...extra,...tags,'Nature','Painting','Story time','Movement']).filter(x=>!domains.includes(x)).sort((a,b)=>used.filter(x=>x===b).length-used.filter(x=>x===a).length);
 const fields=box('<h3>Tag children</h3>'+(items.map(n=>check(n,'children',n,kids.includes(n),forbidden(d,n))).join('')||small('Choose a class first.')))+box('<details><summary>Learning domain</summary>'+domains.map(n=>check(n,'tags',n,tags.includes(n))).join('')+'</details><details open><summary>Activity</summary>'+activities.map(n=>check(n,'tags',n,tags.includes(n))).join('')+row('<input id="newActivity" placeholder="New activity">',b('Add','addTag'))+'</details>');
 if(idx>=0)return box(P.media(t)+small('Changes apply to this item only.'))+fields+hot('Done','done');
 return comment(draft)+box('<label>Class *'+select('cls',assigned().length===1?assigned():['Choose class',...assigned()],draft.cls||'Choose class')+'</label><h4>Photos and videos *</h4>'+small('Video up to 2 minutes')+'<div class="strip7">'+draft.assets.map((x,i)=>'<div>'+P.media(x)+row(b('Edit','one',i),b('Remove','remove',i,'plain7'))+'</div>').join('')+'</div>'+
 row('<label class="file7">Take photo<input hidden data-key="file" type="file" capture="environment" accept="image/*"></label>','<label class="file7">Pick from library<input hidden multiple data-key="file" type="file" accept="image/*,video/*"></label>')+(busy?small('Reading files…'):b('＋ Sample photo','sample','','plain7'))+
 '<label>Caption<textarea data-text="caption" placeholder="What happened today?">'+esc(draft.caption)+'</textarea></label>')+fields+
 box(P.all(draft).map(n=>input('note:'+n,'Private line · '+n,draft.notes[n])).join('')+'<label>Audience'+select('audience',['Whole class','Tagged children only'],draft.audience)+'</label>'+
 input('album','Class album',draft.album,'list="albums7" placeholder="Select or create"')+'<datalist id="albums7">'+unique(prev.map(p=>p.album).filter(Boolean)).map(a=>'<option value="'+esc(a)+'">').join('')+'</datalist>')+hot('Next','next')
}
function parents(d){
 const feed=d.posts.slice().sort(newest).map(p=>[p,P.visible(d,p,parent)]).filter(([,x])=>x.length);
 const labels=(p,x)=>[p.cls,p.album,...P.tags(p,x),...(P.kids(p,x).includes(parent)?[parent]:[])].filter(Boolean);
 const albums=unique(['Feed',...feed.flatMap(([p,a])=>a.flatMap(x=>labels(p,x)))]);if(!albums.includes(album))album='Feed';
 return box(select('parent',P.fans.flatMap(k=>P.classes[k]),parent)+select('albumFilter',albums,album)+small(feed.length+' class notifications'))+(feed.map(([p,a])=>{
 const visible=a.filter(x=>album==='Feed'||labels(p,x).includes(album));if(!visible.length)return '';
 return box('<b>'+esc(p.author)+'</b>'+small(p.cls+' · '+p.at)+visible.map(x=>P.media(x)).join('')+esc(p.caption)+(p.notes[parent]&&P.all(p).includes(parent)?line('Private · '+esc(p.notes[parent])):''))
 }).join('')||small('No updates yet.'))
}
function teacher(d){
 const p=d.posts.find(p=>p.id===selected);
 if(screen==='view'&&p)return preview(p)+(p.author===author&&p.status==='Sent back'?hot('Edit and resubmit','edit'):'');
 if(screen==='parents')return parents(d);
 if(screen==='compose')return compose(d);
 if(screen==='preview')return preview(draft)+(d.review?small('Reviewer · Centre Director or assigned reviewer'):'')+hot(d.review?(draft.id?'Resubmit':'Send for review'):'Post','send');
 return teacherList(d)
}
// Same labels and separators as the Web change log: 'Caption · old → new / Children · old → new'.
function changes(a,z){
 const tags=p=>unique(P.live(p).flatMap(x=>P.tags(p,x))).join(', '),kids=P.all(z),rows=[['Class',a.cls,z.cls],['Caption',a.caption,z.caption]].filter(([,x,y])=>x!==y);
 if(JSON.stringify(P.live(a))!==JSON.stringify(P.live(z)))rows.push(['Media',P.live(a).length,P.live(z).length]);
 rows.push(...[['Children',P.all(a).join(', '),kids.join(', ')],['Tags',tags(a),tags(z)],...kids.map(n=>['Private line · '+n,a.notes[n]||'',z.notes[n]||'']),['Audience',a.audience,z.audience],['Album',a.album||'',z.album||'']].filter(([,x,y])=>x!==y));
 return rows.map(([k,x,y])=>k+' · '+(x===''?'—':x)+' → '+(y===''?'—':y)).join(' / ')
}
function validate(d){
 if(busy)return 'Wait for uploads to finish.';
 if(!assigned().includes(draft.cls))return 'Choose a class.';
 if(!draft.assets.length)return 'Add at least one photo or video.';
 const kids=P.all(draft);
 if(!kids.length&&draft.audience!=='Whole class')return 'Tag at least one child.';
 const bad=kids.find(n=>forbidden(d,n)||!P.classes[draft.cls].includes(n));
 if(bad)return bad+' no longer has media consent. Remove this child to send.';
}
function teacherAction(k,v,d){
 const p=d.posts.find(p=>p.id===selected);
 if(k==='list'){idx=-1;screen='list'}
 if(k==='new'){draft=fresh();screen='compose';idx=-1}
 if(k==='parents')screen='parents';
 if(k==='view'){screen='view';selected=v}
 if(k==='edit'&&p?.author===author&&p.status==='Sent back'){draft=structuredClone(p);idx=-1;screen='compose'}
 if(k==='back'){if(idx>=0)idx=-1;else screen=screen==='preview'?'compose':'list'}
 if(k==='one')idx=+v;
 if(k==='done')idx=-1;
 if(k==='sample')draft.assets.push(P.sample(draft.assets.length));
 if(k==='remove')draft.assets.splice(+v,1);
 if(k==='addTag'){const val=$('newActivity').value.trim();if(val&&!domains.includes(val)){extra.push(val);target().tags=unique([...(target().tags??draft.tags),val])}}
 if(k==='next'||k==='send'){
  err=validate(d);if(err)return;
  if(k==='next'){screen='preview';return}
  if(offline||!navigator.onLine){err='Could not send. Please try again.';return}
  if(draft.id&&(!p||p.status!=='Sent back'||p.author!==author||p.at!==draft.at)){err='Already processed.';return}
  const status=d.review?'Waiting for review':'Posted',at=P.when(),id=draft.id||crypto.randomUUID();
  const notes=Object.fromEntries(Object.entries(draft.notes).filter(([k,v])=>v&&P.all(draft).includes(k)));
  d.posts=[{...draft,id,status,at,notes,log:[{action:draft.id&&d.review?'Resubmitted':status,by:author,at,info:draft.id?changes(p,{...draft,notes}):''},...(draft.id?draft.log:[{action:'Created',by:author,at,info:''}])]},...d.posts.filter(x=>x.id!==id)];P.write(d);screen='view';selected=id;filter='All statuses';cls='All classes'
 }
}
const family=['Emma Tan · Singapore','Ethan Tan · Singapore','Adam Rahman · Malaysia'],states=['Active','Replaced by a new mandate','Not set up','Pending with parent','Pending with bank','Rejected','No longer active'];
const scenarios=['Failed','Part paid','No bank reason','Multiple failures','Retry sent','Transfer pending','Paid','Cancelled','Overdue','Due soon','No collection','Load error'];
let child=family[0],invoice='',simulate='',statusByChild={[family[1]]:'Not set up'},cases={};
const sg=()=>child!==family[2],scenario=()=>cases[child]|| (child===family[0]?'Failed':'No collection'),money=n=>(sg()?'S$':'RM ')+n.toFixed(2);
function bankSide(){
 return '<h3>Parents App · BBA-233</h3>'+small('Đổi trẻ trên điện thoại để xem dữ liệu từng cơ sở. “Replaced by a new mandate”: mandate DBS cũ đã Terminated nên bị ẩn, chỉ hiện mandate OCBC mới.')+(sg()?'<label>Trạng thái GIRO'+select('mandate',states,statusByChild[child]||'Active')+'</label><label>Tình huống hóa đơn'+select('scenario',scenarios,scenario())+'</label><label>Thay đổi ngay lúc bấm Pay now'+select('race',['—','Paid','Cancelled','Retry sent','Transfer pending'],simulate)+'</label>'+small('Ngày mô phỏng 23/12/2026. PayNow chỉ mở màn hình minh họa, không chuyển tiền.'):'<p>GIRO chỉ áp dụng cho Singapore.</p>')
}
function bills(){
 const s=scenario(),id=child===family[0]?'ET1':child===family[1]?'ET2':'AR1';
 const make=(i,title,due,amount,type,sent='',charged=amount)=>({id:id+'0'+i,title,due,amount,type,sent,charged,tried:'22 Dec',failed:['Failed','Retry sent','Transfer pending'].includes(type),pay:type==='Failed'&&amount>0});
 if(!sg())return [make(1,'Tuition','27 Dec',500,'Due soon')];
 const a=make(1,'Tuition','21 Dec',s==='Paid'?0:s==='Part paid'?550:850,['Multiple failures','Part paid','No bank reason'].includes(s)?'Failed':s,s==='Retry sent'?'24 Dec':'',850);
 if(s==='No collection')return [];
 if(s==='Due soon')a.due='25 Dec';
 return [a,make(2,'Enrichment · November 2026','27 Dec',270,s==='Multiple failures'?'Failed':'In progress',s==='Multiple failures'?'':'27 Dec'),make(3,'Materials','27 Dec',35,'In progress','27 Dec')]
}
function reminder(rows){
 const failed=rows.filter(i=>i.failed&&!i.sent),n=failed.length,i=failed[0]||rows.find(i=>i.type==='Overdue')||rows.find(i=>i.type==='Due soon');
 if(!i)return '';
 return '<div class="alert7 warn7"><b>'+ (n?'GIRO deduction failed':i.type)+'</b><p>'+(n>1?n+' invoices':i.title+' · '+money(i.amount)+' · '+i.due)+'</p>'+row(b(n>1?'View fees':'View invoice',n>1?'fees':'bill',i.id),n===1&&i.pay?b('Pay now','pay',i.id,'hot7'):'')+'</div>'
}
const billLine=i=>line(row('<b>'+i.title+'</b>',money(i.amount))+small(i.id+' · Due '+i.due)+row(badge(i.sent?'Being collected by GIRO':i.type),b('View','bill',i.id,'plain7'))+(i.sent?small('Deduction · '+i.sent):''));
const mandateInfo={'Active':'Used for fee collection.','Not set up':'GIRO has not been set up.','Pending with parent':'Complete registration with your bank.','Pending with bank':'Your bank is processing this application.','Rejected':'Bank rejected: Signature differs.','No longer active':'Please contact your centre.'};
function mandateList(){
 const s=statusByChild[child]||'Active',cda={type:'CDA',bank:'OCBC',last:'0937',status:'Pending with bank'};
 if(s==='Not set up')return [];
 if(s==='Replaced by a new mandate')return [{type:'GIRO',bank:'DBS',last:'2154',status:'Terminated',replacedBy:'3391'},{type:'GIRO',bank:'OCBC',last:'3391',status:'Active'},cda];
 return [{type:'GIRO',bank:'DBS',last:'2154',status:s},cda]
}
function mandates(){
 // A mandate that has been replaced is hidden, so the parent only sees the new one.
 const rows=mandateList().filter(m=>!m.replacedBy);
 return box('<h3>GIRO</h3>'+(rows.map((m,i)=>{const t=row('<b>'+m.type+'</b>',badge(m.status))+small(m.bank+' · •••• '+m.last+' · '+mandateInfo[m.status]);return i?line(t):t}).join('')||row('<b>GIRO</b>',badge('Not set up'))+small(mandateInfo['Not set up'])))
}
function giro(){
 const rows=bills(),i=rows.find(x=>x.id===invoice),day=rows.map(i=>i.sent).filter(Boolean).sort()[0],next=rows.filter(i=>i.sent&&i.sent===day);
 if(sg()&&scenario()==='Load error')return box('<p>Could not load GIRO information.</p>'+hot('Retry','retry'));
 if(screen==='pay'&&i?.pay)return box('<h3>PayNow</h3><div class="big7">'+money(i.amount)+'</div>'+small(i.id+' · '+i.title)+line('Preview only. No payment will be made.')+hot('Back to invoice','bill',i.id));
 if(screen==='bill'&&i)return box('<h3>'+i.title+'</h3>'+small(i.id+' · Due '+i.due)+'<div class="big7">'+money(i.amount)+'</div>'+badge(i.sent?'Being collected by GIRO':i.type)+(i.failed?line('<b>GIRO deduction failed</b>'+small('Deduction · '+i.tried+' · '+money(i.charged))+small(scenario()==='No bank reason'?'The bank did not give a reason.':'Bank reason · Insufficient funds')+(i.amount<i.charged?small('Paid · '+money(i.charged-i.amount)+' · Outstanding '+money(i.amount)):'')+(i.sent?'Retry on '+i.sent:'No retry scheduled.')):i.sent?line('Deduction · '+i.sent):'')+(i.type==='Transfer pending'?small('Transfer is awaiting verification.'):'')+(i.pay?hot('Pay now','pay',i.id):''));
 if(screen==='home')return '<h3>Welcome back</h3>'+reminder(rows)+box(row('<b>Fees</b>',b('View fees','fees')));
 return reminder(rows)+(sg()?mandates()+box('<h3>Next deduction</h3>'+(day?row('<b>'+day+' 2026</b>','<strong>'+money(next.reduce((a,i)=>a+i.amount,0))+'</strong>')+next.map(billLine).join(''):small('No deductions scheduled.'))):'')+box('<h3>Invoices</h3>'+(rows.map(billLine).join('')||small('No outstanding invoices.')))
}
function feeAction(k,v){
 if(['home','fees'].includes(k))screen=k;
 if(k==='retry'){cases[child]='Failed';screen='fees'}
 if(k==='bill'){invoice=v;screen='bill'}
 if(k==='pay'){if(simulate&&simulate!=='—'){cases[child]=simulate;simulate=''}
 invoice=v;if(!bills().find(i=>i.id===v)?.pay){screen='bill';err='This invoice has just been updated.'}else screen='pay'}
}
const isTeacher=()=>doc==='mobi-235',active=()=>!!document.querySelector('#app .v7');
function paint(keep=false){
 const app=$('app'),scroll=keep?app.querySelector('.body7')?.scrollTop:0,d=P.read(),t=isTeacher();
 app.dataset.role=t?'teacher':'parent';
 const labels={list:'Class updates',compose:idx<0?'Post a moment':'Edit media',view:'Class update',preview:'Review before posting',parents:'Parent view',home:'Home',fees:'Fees',bill:'Invoice',pay:'PayNow'};
 const nav=t?(['compose','preview'].includes(screen)?'':b('Class updates','list','','plain7')+b('＋ Post a moment','new','','hot7')):b('Home','home','',screen==='home'?'hot7':'plain7')+b('Fees','fees','',screen!=='home'?'hot7':'plain7');
 app.innerHTML='<div class="v7 '+(t&&screen!=='parents'?'':'parent7')+'"><div class="top7">'+row('<strong>9:41</strong>','▮▮▮　▰')+'<p>'+(t?esc(screen==='parents'?parent:author)+' · Small Wonder':select('child',family,child))+'</p>'+row('<b>'+labels[screen]+'</b>',!['list','home','fees'].includes(screen)?b('‹ Back',t?'back':'fees','','plain7'):'')+'</div><div class="body7">'+(err?'<div class="alert7 bad7" role="alert">'+esc(err)+'</div>':'')+(t?teacher(d):giro())+'</div>'+(nav?'<div class="nav7">'+nav+'</div>':'')+'</div>';
 $('guide').innerHTML='<section class="v7side">'+(t?side(d):bankSide())+'</section>';
 if(scroll)app.querySelector('.body7').scrollTop=scroll;P.hydrate()
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-v7]');if(!el||!active()||e.defaultPrevented)return;
 const k=el.dataset.v7,v=el.dataset.val;err='';
 try{isTeacher()?teacherAction(k,v,P.read()):feeAction(k,v)}catch(e){err=e.message}
 paint(['remove','sample','addTag'].includes(k)&&!err)
});
document.addEventListener('input',e=>{
 const k=e.target.dataset.text;if(!k||!active()||!draft)return;
 if(k.startsWith('note:'))draft.notes[k.slice(5)]=e.target.value;else draft[k]=e.target.value
});
document.addEventListener('change',async e=>{
 const el=e.target,k=el.dataset.key,v=el.value,on=el.checked;if(!active()||!k||!el.closest('.v7,.v7side'))return;
 const d=P.read();err='';
 if(k==='file'){
  const files=Array.from(el.files),current=draft;busy=true;paint(true);
  for(const file of files)try{current.assets.push(await P.upload(file))}catch(e){err=e.message}
  busy=false;if(!active()||draft!==current||!isTeacher())return
 }
 if(k==='review'){d.review=on;P.write(d)}
 if(k==='offline')offline=on;
 if(k==='consent'){d.denied=on?d.denied.filter(n=>n!==v):unique([...d.denied,v]);P.write(d)}
 if(k==='account'){author=v;cls='All classes';screen='list';idx=-1}
 if(k==='statusFilter')filter=v;
 if(k==='classFilter')cls=v;
 if(k==='cls'){
  if(!draft.children.length&&!P.all(draft).length||confirm('Change class and clear tagged children and private notes?')){
   draft.cls=v==='Choose class'?'':v;draft.album='';draft.children=[];draft.notes={};for(const x of draft.assets)delete x.children
  }
 }
 if(k==='tags'||k==='children'){
  const t=target(),list=t[k]??draft[k];t[k]=on?unique([...list,v]):list.filter(x=>x!==v)
 }
 if(k==='audience')draft.audience=v;
 if(k==='parent'){parent=v;album='Feed'}
 if(k==='albumFilter')album=v;
 if(k==='child'){child=v;screen='fees';simulate=''}
 if(k==='mandate')statusByChild[child]=v;
 if(k==='scenario'){cases[child]=v;screen=screen==='home'?'home':'fees'}
 if(k==='race')simulate=v;
 paint(!err&&!['account','scenario','child'].includes(k))
});
window.addEventListener('storage',e=>{if([P.key,noticeKey].includes(e.key)&&active()&&isTeacher())paint(true)});
return {mount(id){if(doc!==id){doc=id;screen=isTeacher()?'list':'fees';err='';idx=-1}paint(true)}}
})();
