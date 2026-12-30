window.S7Mobile=(()=>{
const P=ClassPosts,$=id=>document.getElementById(id),esc=x=>String(x??'').replace(/[<>&"']/g,c=>'&#'+c.charCodeAt(0)+';');
const b=(t,k,v='',cls='')=>'<button type="button" data-v7="'+k+'" data-val="'+esc(v)+'" class="'+cls+'">'+esc(t)+'</button>',hot=(t,k,v='')=>b(t,k,v,'hot7 wide7'),box=s=>'<div class="box7">'+s+'</div>',line=s=>'<div class="line7">'+s+'</div>',small=t=>'<small>'+esc(t)+'</small>',row=(a,c)=>'<div class="row7">'+a+c+'</div>',badge=t=>'<span class="pill7 '+(/back|[Ff]ailed|Rejected/.test(t)?'bad7':/Waiting|[Pp]ending|Overdue/.test(t)?'warn7':'')+'">'+esc(t)+'</span>';
const select=(k,values,v,label)=>'<select data-key="'+k+'" aria-label="'+esc(label||k)+'">'+values.map(x=>'<option '+(x===v?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select>';
const check=(t,k,v,on,disabled=false)=>'<label><input type="checkbox" data-key="'+k+'" value="'+esc(v)+'" '+(on?'checked ':'')+(disabled&&!on?'disabled':'')+'> '+esc(t)+(disabled?small('No active media consent'):'')+'</label>';
const input=(k,t,v='',extra='')=>'<label>'+esc(t)+'<input data-text="'+k+'" value="'+esc(v)+'" '+extra+'></label>';
const unique=a=>[...new Set(a)],oldDomains=['Discovery','Language','Motor skills','Numeracy','Creative expression'];
let doc,screen='list',author=P.teacher,draft,idx=-1,filter='All statuses',room=P.fans[0],selected,offline=false,err='',parent='Emma Tan',album='Feed',busy=false;
const assigned=()=>author===P.teacher?P.fans:[P.fans[0]],target=()=>idx<0?draft:draft.assets[idx];
// A class update belongs to one class. An event update goes to several classes; 'cls' keeps the first one so the Web still reads it.
const roomsOf=p=>p.type==='Event'?p.classes||[]:p.cls?[p.cls]:[],roomKids=p=>roomsOf(p).flatMap(c=>P.classes[c]||[]);
const fresh=()=>({author,type:'Class',cls:room,classes:[room],assets:[],caption:'',content:'',children:[],tags:[],notes:{},audience:'Whole class',album:'',log:[]});
const forbidden=(d,n)=>d.denied.includes(n)||d.removed.includes(n);
const listFor=(d,x)=>d.posts.filter(p=>roomsOf(p).includes(x));
const renamed={'K2 · Daisies':'K2 · Blossoms'};
function load(){const d=P.read();for(const p of d.posts)if(renamed[p.cls])p.cls=renamed[p.cls];return d}
// A parent sees an event through the class of their own child.
const seen=(d,p,child)=>{const c=roomsOf(p).find(c=>P.classes[c]?.includes(child));return c?P.visible(d,{...p,cls:c},child):[]};
const audienceName=p=>p.type==='Event'&&p.audience==='Whole class'?'All selected classes':p.audience;
// Upload limits are a brand setting (proposal, FRS OQ-004 and OQ-005 are still open).
const limits={seconds:120,video:200,photo:20},limitText=()=>'Video up to '+limits.seconds/60+' minutes and '+limits.video+' MB · Photo up to '+limits.photo+' MB';
// Activities and albums added on the phone belong to the class, not to the teacher.
const bookKey='bba-s7-app-class-v1',book=()=>{try{return JSON.parse(localStorage.getItem(bookKey))||{}}catch{return {}}};
const bookOf=(rooms,kind)=>{const all=book();return unique(rooms.flatMap(c=>all[c]?.[kind]||[]))};
function addToBook(rooms,kind,value){const all=book();for(const c of rooms){all[c]??={};all[c][kind]=unique([...(all[c][kind]||[]),value])}localStorage.setItem(bookKey,JSON.stringify(all))}
// Learning domains come from the published Checklist Templates of the class level. These are the Web's own samples, used when none are saved in this browser.
const sampleDomains={N2:{English:['Literacy','Numeracy','Motor Skills','Social-Emotional'],Chinese:['Chinese Language']},K1:{English:['Literacy','Numeracy','Motor Skills','Social-Emotional'],Chinese:['Listening and Speaking','Reading','Culture']},K2:{English:['Literacy','Numeracy','Discovery of the World','Motor Skills','Social-Emotional'],Chinese:['Listening and Speaking','Reading','Culture']}};
function domainsOf(rooms){
 let saved=[];try{saved=JSON.parse(localStorage.getItem('bba114-checklists-v03-demo'))?.templates||[]}catch{}
 const day=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Singapore'}).format(new Date()),from=t=>t.publication?.effective||t.publication?.day?.split('/').reverse().join('-')||'';
 return unique(rooms.flatMap(c=>{
  const level=c.split(' · ')[0],langs={...sampleDomains[level]};
  const ok=saved.filter(t=>t.brand==='Small Wonder'&&t.level===level&&t.status!=='Draft'&&from(t)&&from(t)<=day&&+t.year<=+day.slice(0,4)&&(!t.centreScope||t.centreScope.all||t.centreScope.selected?.includes('Small Wonder Tampines')));
  ok.sort((a,b)=>a.year-b.year||from(a).localeCompare(from(b))||a.version-b.version);
  for(const t of ok)langs[t.language]=t.domains?.map(x=>x[0])||unique((t.goals||[]).map(g=>g[0]));
  return Object.values(langs).flat()
 }))
}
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
 return '<h3>Teacher App · BBA-235</h3><label>Tài khoản'+select('account',[P.teacher,P.co],author)+'</label>'+small('Giáo viên · '+assigned().length+' lớp')+
 check('Duyệt bài trước khi đăng','review','',d.review)+check('Giả lập mất kết nối','offline','',offline)+'<label>Dung lượng video tối đa theo Brand (MB)'+select('videoLimit',['100','200','300'],String(limits.video))+'</label>'+'<details><summary>Quyền sử dụng hình ảnh</summary>'+P.fans.flatMap(c=>P.classes[c]).map(n=>check(n,'consent',n,!forbidden(d,n),d.removed.includes(n))).join('')+'</details>'+
 '<a target="_blank" rel="noopener" href="'+(location.pathname==='/parents.html'&&location.hostname.includes('prototypeweb')?'/index.html?sprint=7&tab=moderation':'/s7-web/index.html?screen=moderation')+'">Mở Web duyệt bài ↗</a>'+small('Dùng liên kết này để hai màn hình dùng chung dữ liệu trên trình duyệt. Chỉ dùng tệp mẫu khi thử nghiệm.')+'<hr>'+b('Xem với vai trò phụ huynh','parents')+small('Kiểm tra bảng tin, album và lời nhắn riêng của trẻ.')
}
function teacherList(d){
 const rows=d.posts.filter(p=>roomsOf(p).includes(room)&&(filter==='All statuses'||p.status===filter)).sort(newest);
 return notices(d).map(n=>'<div class="alert7 warn7" role="status"><b>'+esc(n.title)+'</b><p>'+esc(n.text)+'</p>'+row(small(n.at),b('View','view',n.target))+'</div>').join('')+select('statusFilter',['All statuses','Waiting for review','Sent back','Posted'],filter)+
 '<div style="height:12px"></div>'+(rows.map(p=>box(P.media(P.live(p)[0])+row('<b>'+esc(roomsOf(p).join(', '))+'</b>',badge(p.status))+small((p.type==='Event'?'Event · ':'')+p.author+' · '+p.at)+'<p><b>'+esc(p.caption)+'</b></p>'+(p.content?'<p>'+esc(p.content)+'</p>':'')+b('View update','view',p.id,'wide7'))).join('')||small('No matching updates.'))
}
// Every album the photos go to once the update is posted (FRS BR-011). A photo with its own tags is filed by its own tags.
function filing(p){
 const live=P.live(p),items=live.length?live:[{}],all=[],add=(kind,name,x)=>{let a=all.find(a=>a.kind===kind&&a.name===name);if(!a)all.push(a={kind,name,items:[]});if(x.kind)a.items.push(x)};
 for(const x of items)for(const c of roomsOf(p))add('Class',c,x);
 if(p.album)for(const x of items)add('Album',p.album,x);
 for(const x of items)for(const n of P.kids(p,x))add('Child',n,x);
 for(const kind of ['Learning domain','Activity'])for(const x of items)for(const t of P.tags(p,x))if(allDomains().includes(t)===(kind==='Learning domain'))add(kind,t,x);
 return all
}
const mediaCount=a=>[['photo','image'],['video','video']].map(([t,k])=>[a.filter(x=>x.kind===k).length,t]).filter(([n])=>n).map(([n,t])=>n+' '+t+(n>1?'s':'')).join(' · ');
function filingBox(p){
 const all=filing(p),names={Class:'Class album',Child:'Child albums','Learning domain':'Learning domain albums',Activity:'Event and activity albums',Album:'Named albums'};
 return box('<h3>'+(p.status==='Posted'?'Photos are in ':'Photos will go to ')+all.length+' album'+(all.length===1?'':'s')+'</h3>'+
  small(p.status==='Posted'?'Filed automatically when the update was posted.':P.read().review?'Filed automatically once the update is approved.':'Filed automatically when you post.')+
  Object.keys(names).map(k=>[k,all.filter(a=>a.kind===k)]).map(([k,a])=>line('<b>'+names[k]+(a.length>1?' · '+a.length:'')+'</b>'+(a.map(x=>row('<span>'+esc(x.name)+'</span>',small(mediaCount(x.items)))).join('')||small('None')))).join('')+
  line(small(p.audience==='Whole class'?'Every parent of the class sees the class album, even when their child is not tagged.':'Only parents of the tagged children see these photos, in every album.')))
}
function preview(p){
 return comment(p)+box(row('<b>'+esc(roomsOf(p).join(', '))+'</b>',badge(p.status||'Preview'))+small((p.type||'Class')+' update · '+p.author+' · '+(p.at||'Now'))+'<p><b>'+esc(p.caption)+'</b></p>'+(p.content?'<p>'+esc(p.content)+'</p>':'')+P.live(p).map(x=>line(P.media(x)+small(P.kids(p,x).join(', '))+small(P.tags(p,x).join(' · ')))).join('')+
 line('<b>'+esc(audienceName(p))+'</b>'+small(P.all(p).length+' tagged'))+
 P.all(p).filter(n=>p.notes[n]).map(n=>line('<b>Note · '+esc(n)+'</b><p>'+esc(p.notes[n])+'</p>')).join(''))+filingBox(p)+
 (p.log.length?box('<h3>History</h3>'+p.log.map(l=>line(badge(l.action)+small(l.by+' · '+l.at)+String(l.info||'').split(' / ').map(esc).join('<br>'))).join('')):'')
}
function compose(d){
 const t=target(),rooms=roomsOf(draft),kids=t.children??draft.children,tags=t.tags??draft.tags,event=draft.type==='Event';
 const prev=d.posts.filter(p=>roomsOf(p).some(c=>rooms.includes(c))),used=prev.flatMap(p=>P.live(p).flatMap(x=>P.tags(p,x)));
 const domains=unique([...domainsOf(rooms),...tags.filter(x=>oldDomains.includes(x))]);
 const activities=unique([...used,...bookOf(rooms,'activities'),...tags,'Nature','Painting','Story time','Movement']).filter(x=>!domains.includes(x)&&!oldDomains.includes(x)&&!allDomains().includes(x)).sort((a,b)=>used.filter(x=>x===b).length-used.filter(x=>x===a).length);
 const tagBox=box('<h3>Tag children</h3>'+(rooms.map(c=>(event?'<h4>'+esc(c)+'</h4>':'')+P.classes[c].map(n=>check(n,'children',n,kids.includes(n),forbidden(d,n))).join('')).join('')||small('Choose a class first.')))+
  box('<details open><summary>Learning domain</summary>'+small('From the Checklist Template of '+(rooms.map(c=>c.split(' · ')[0]).join(', ')||'the class'))+domains.map(n=>check(n,'tags',n,tags.includes(n))).join('')+'</details><details open><summary>Activity</summary>'+small('Shown only in '+(rooms.join(', ')||'the class'))+activities.map(n=>check(n,'tags',n,tags.includes(n))).join('')+row('<input id="newActivity" aria-label="New activity or event" placeholder="New activity or event">',b('Add','addTag'))+'</details>');
 if(idx>=0)return box(P.media(t)+small('Changes apply to this item only.'))+tagBox+hot('Done','done');
 const tagged=P.live(draft).length?P.all(draft):draft.children,albums=unique([...prev.map(p=>p.album),...bookOf(rooms,'albums'),draft.album].filter(Boolean));
 return comment(draft)+box('<h4>Type *</h4><div class="seg7">'+['Class','Event'].map(x=>b(x,'type',x,x===draft.type?'hot7':'')).join('')+'</div>'+
  (event?'<h4>Classes *</h4>'+small('An event goes to every class you choose.')+assigned().map(c=>check(c,'rooms',c,rooms.includes(c))).join(''):'<label>Class *'+select('cls',assigned(),draft.cls)+'</label>'))+
 box('<h4>Photos and videos *</h4>'+small(limitText())+'<div class="strip7">'+draft.assets.map((x,i)=>'<div>'+P.media(x)+row(b('Edit','one',i),b('Remove','remove',i,'plain7'))+'</div>').join('')+'</div>'+
  (busy?small('Reading files…'):row(b('Take photo or video','camera'),'<label class="file7">Pick from library<input hidden multiple data-key="file" type="file" accept="image/*,video/*"></label>'))+
  '<label>Caption<input data-text="caption" value="'+esc(draft.caption)+'" placeholder="Give this update a title"></label><label>Post content<textarea data-text="content" placeholder="What happened today?">'+esc(draft.content)+'</textarea></label>')+tagBox+
 box('<h3>Note for each tagged child (optional)</h3>'+(tagged.length?small('Only the parents of that child read this note.')+tagged.map(n=>'<label>'+esc(n)+'<textarea data-text="note:'+esc(n)+'" placeholder="What did '+esc(n.split(' ')[0])+' do or learn?">'+esc(draft.notes[n]||'')+'</textarea></label>').join(''):small('Tag a child to write a note for their parents.')))+
 box('<label>Audience<select data-key="audience" aria-label="Audience">'+['Whole class','Tagged children only'].map(x=>'<option value="'+x+'"'+(x===draft.audience?' selected':'')+'>'+audienceName({type:draft.type,audience:x})+'</option>').join('')+'</select></label>'+small(draft.audience==='Whole class'?'Every parent of '+(rooms.join(', ')||'the class')+' sees this update.':'Only parents of the tagged children see this update.')+
  '<label>Class album'+select('album',['No album',...albums],draft.album||'No album')+'</label>'+row('<input id="newAlbum" aria-label="New album" placeholder="New album">',b('Add','addAlbum'))+small('A new album belongs to '+(rooms.join(', ')||'the class')+'.'))+filingBox(draft)+hot('Next','next')
}
function parents(d){
 const feed=d.posts.slice().sort(newest).map(p=>[p,seen(d,p,parent)]).filter(([,x])=>x.length);
 const own=p=>roomsOf(p).filter(c=>P.classes[c]?.includes(parent)),labels=(p,x)=>[...own(p),p.album,...P.tags(p,x),...(P.kids(p,x).includes(parent)?[parent]:[])].filter(Boolean);
 const albums=unique(['Feed',...feed.flatMap(([p,a])=>a.flatMap(x=>labels(p,x)))]);if(!albums.includes(album))album='Feed';
 return box(select('parent',P.fans.flatMap(k=>P.classes[k]),parent)+select('albumFilter',albums,album)+small(feed.length+' class notifications'))+(feed.map(([p,a])=>{
 const visible=a.filter(x=>album==='Feed'||labels(p,x).includes(album));if(!visible.length)return '';
 return box('<b>'+esc(p.author)+'</b>'+small((p.type==='Event'?'Event · ':'')+own(p).join(', ')+' · '+p.at)+visible.map(x=>P.media(x)).join('')+'<b>'+esc(p.caption)+'</b>'+(p.content?'<p>'+esc(p.content)+'</p>':'')+(p.notes[parent]&&P.all(p).includes(parent)?line('<b>Note for '+esc(parent)+'</b><p>'+esc(p.notes[parent])+'</p>'):''))
 }).join('')||small('No updates yet.'))
}
function teacher(d){
 const p=d.posts.find(p=>p.id===selected);
 if(screen==='view'&&p)return preview(p)+(p.author===author&&p.status==='Sent back'?hot('Edit and resubmit','edit'):'');
 if(screen==='parents')return parents(d);
 if(screen==='camera')return cameraPage();
 if(screen==='compose')return compose(d);
 if(screen==='preview')return preview(draft)+(d.review?small('Reviewer · Centre Director or assigned reviewer'):'')+hot(d.review?(draft.id?'Resubmit':'Send for review'):'Post','send');
 return teacherList(d)
}
// Same labels and separators as the Web change log: 'Caption · old → new / Children · old → new'.
function changes(a,z){
 const tags=p=>unique(P.live(p).flatMap(x=>P.tags(p,x))).join(', '),kids=P.all(z),rows=[['Type',a.type||'Class',z.type||'Class'],['Class',roomsOf(a).join(', '),roomsOf(z).join(', ')],['Post content',a.content||'',z.content||''],['Caption',a.caption,z.caption]].filter(([,x,y])=>x!==y);
 if(JSON.stringify(P.live(a))!==JSON.stringify(P.live(z)))rows.push(['Media',P.live(a).length,P.live(z).length]);
 rows.push(...[['Children',P.all(a).join(', '),kids.join(', ')],['Tags',tags(a),tags(z)],...kids.map(n=>['Private line · '+n,a.notes[n]||'',z.notes[n]||'']),['Audience',a.audience,z.audience],['Album',a.album||'',z.album||'']].filter(([,x,y])=>x!==y));
 return rows.map(([k,x,y])=>k+' · '+(x===''?'—':x)+' → '+(y===''?'—':y)).join(' / ')
}
function validate(d){
 if(busy)return 'Wait for uploads to finish.';
 const rooms=roomsOf(draft);
 if(!rooms.length||!rooms.every(c=>assigned().includes(c)))return 'Choose a class.';
 if(!draft.assets.length)return 'Add at least one photo or video.';
 const kids=P.all(draft);
 if(!kids.length&&draft.audience!=='Whole class')return 'Tag at least one child.';
 const bad=kids.find(n=>forbidden(d,n)||!roomKids(draft).includes(n));
 if(bad)return bad+' no longer has media consent. Remove this child to send.';
}
const allDomains=()=>unique([...oldDomains,...domainsOf(P.fans)]);
// Children, learning domains and activities of a class that is no longer chosen cannot stay on the update.
function keepKids(){
 const rooms=roomsOf(draft),here=[...domainsOf(rooms),...oldDomains,...bookOf(rooms,'activities')],elsewhere=[...allDomains(),...bookOf(P.fans,'activities')],own=a=>a.filter(x=>here.includes(x)||!elsewhere.includes(x));
 draft.tags=own(draft.tags);for(const x of draft.assets)if(x.tags)x.tags=own(x.tags);
 const ok=roomKids(draft),only=a=>a.filter(n=>ok.includes(n));draft.children=only(draft.children);
 for(const x of draft.assets)if(x.children)x.children=only(x.children);
 for(const n of Object.keys(draft.notes))if(!ok.includes(n))delete draft.notes[n]
}
// ---- Camera: the phone camera inside the app, for photos and videos ----
let cam=null;
function cameraPage(){
 const shots=draft.assets.length,native=(t,accept)=>'<label class="file7">'+t+'<input hidden data-key="file" type="file" capture="environment" accept="'+accept+'"></label>';
 if(cam?.failed)return box('<h3>Camera is not available</h3>'+small('Allow camera access, or use the camera of your phone.')+row(native('Take photo','image/*'),native('Record video','video/*')))+hot('Done','back');
 return '<div class="cam7"><video id="cam7" autoplay playsinline muted></video><b id="camTime" role="timer"></b></div>'+box(row(b('Take photo','shoot','','hot7'),b('Record video','record','','rec7'))+small(limitText())+small(shots+' in this update'))+hot('Done','back')
}
function stopCam(){if(cam?.rec?.state==='recording'){cam.rec.onstop=null;cam.rec.stop()}clearInterval(cam?.timer);clearInterval(cam?.watch);cam?.stream?.getTracks().forEach(t=>t.stop());cam=null}
async function openCam(){
 if(cam){if(cam.stream&&$('cam7'))$('cam7').srcObject=cam.stream;return}
 const mine=cam={},ask=audio=>navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio});
 try{mine.stream=await ask(true).catch(()=>ask(false))}catch{mine.failed=true}
 if(cam!==mine||screen!=='camera'){mine.stream?.getTracks().forEach(t=>t.stop());if(cam===mine)cam=null;return}
 if(mine.failed)return paint(true);
 $('cam7').srcObject=mine.stream;
 // Another sprint or document can replace the screen without telling this module: release the camera then.
 mine.watch=setInterval(()=>{if(cam===mine&&!$('cam7'))stopCam()},1000)
}
// A recorded clip has no length in its header, so it is stored directly instead of going through P.upload.
function saveClip(ref,blob){
 return new Promise((ok,no)=>{const q=indexedDB.open('bba-s7-media',1);q.onupgradeneeded=()=>q.result.createObjectStore('files');q.onerror=()=>no(q.error);q.onsuccess=()=>{const tx=q.result.transaction('files','readwrite');tx.objectStore('files').put(blob,ref);tx.oncomplete=()=>{q.result.close();ok()};tx.onabort=()=>no(tx.error)}})
}
async function shoot(){
 const v=$('cam7'),to=draft;if(!cam?.stream||!v.videoWidth)return;
 const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0);
 try{to.assets.push(await P.upload(new File([await new Promise(ok=>c.toBlob(ok,'image/jpeg',.9))],'photo.jpg',{type:'image/jpeg'})))}catch(e){err=e.message}
 if(draft===to&&active())paint(true)
}
function record(){
 if(!cam?.stream)return;
 if(cam.rec?.state==='recording')return cam.rec.stop();
 const to=draft,parts=[],mine=cam,rec=mine.rec=new MediaRecorder(mine.stream,{videoBitsPerSecond:2500000}),start=Date.now();
 rec.ondataavailable=e=>parts.push(e.data);
 rec.onstop=async()=>{
  clearInterval(mine.timer);const blob=new Blob(parts,{type:(rec.mimeType||'video/webm').split(';')[0]}),ref=crypto.randomUUID();
  if(blob.size>limits.video*1048576)err='Maximum video size is '+limits.video+' MB.';
  else try{await saveClip(ref,blob);to.assets.push({kind:'video',ref})}catch(e){err=e.message}
  if(draft===to&&active())paint(true)
 };
 const tick=()=>{const n=Math.floor((Date.now()-start)/1000);if($('camTime'))$('camTime').textContent='● '+Math.floor(n/60)+':'+String(n%60).padStart(2,'0');if(n>=limits.seconds&&rec.state==='recording')rec.stop()};
 rec.start();mine.timer=setInterval(tick,250);tick();const stop=document.querySelector('[data-v7=record]');if(stop)stop.textContent='Stop recording'
}
function teacherAction(k,v,d){
 const p=d.posts.find(p=>p.id===selected);
 if(k==='list'){idx=-1;screen='list'}
 if(k==='new'){draft=fresh();screen='compose';idx=-1}
 if(k==='parents')screen='parents';
 if(k==='view'){screen='view';selected=v;const p=d.posts.find(p=>p.id===v);if(p&&!roomsOf(p).includes(room))room=roomsOf(p).find(c=>assigned().includes(c))||room}
 if(k==='edit'&&p?.author===author&&p.status==='Sent back'){draft={type:'Class',content:'',...structuredClone(p)};draft.classes??=[draft.cls];keepKids();idx=-1;screen='compose'}
 if(k==='back'){if(idx>=0)idx=-1;else screen=['preview','camera'].includes(screen)?'compose':'list'}
 if(k==='one')idx=+v;
 if(k==='done')idx=-1;
 if(k==='type'&&v!==draft.type){
  const keep=draft.classes.includes(room)?room:draft.classes[0]||draft.cls,lost=v==='Class'&&P.all(draft).some(n=>!P.classes[keep].includes(n));
  if(!lost||confirm('Keep only '+keep+' and clear children from other classes?')){draft.type=v;if(v==='Class'){draft.cls=keep;draft.classes=[keep]}else draft.classes=[draft.cls];keepKids()}
 }
 if(k==='camera')screen='camera';
 if(k==='addAlbum'){const val=$('newAlbum').value.trim();if(val){addToBook(roomsOf(draft),'albums',val);draft.album=val}}
 if(k==='remove')draft.assets.splice(+v,1);
 if(k==='addTag'){const val=$('newActivity').value.trim();if(val&&!allDomains().includes(val)){addToBook(roomsOf(draft),'activities',val);target().tags=unique([...(target().tags??draft.tags),val])}}
 if(k==='next'||k==='send'){
  err=validate(d);if(err)return;
  if(k==='next'){screen='preview';return}
  if(offline||!navigator.onLine){err='Could not send. Please try again.';return}
  if(draft.id&&(!p||p.status!=='Sent back'||p.author!==author||p.at!==draft.at)){err='Already processed.';return}
  const status=d.review?'Waiting for review':'Posted',at=P.when(),id=draft.id||crypto.randomUUID();
  const notes=Object.fromEntries(Object.entries(draft.notes).filter(([k,v])=>v?.trim()&&P.all(draft).includes(k)));
  const {classes:rooms,...rest}=draft,scope=draft.type==='Event'?{cls:rooms[0],classes:rooms}:{};
  d.posts=[{...rest,...scope,id,status,at,notes,log:[{action:draft.id&&d.review?'Resubmitted':status,by:author,at,info:draft.id?changes(p,{...draft,notes}):''},...(draft.id?draft.log:[{action:'Created',by:author,at,info:''}])]},...d.posts.filter(x=>x.id!==id)];P.write(d);screen='view';selected=id;filter='All statuses';if(!roomsOf(d.posts[0]).includes(room))room=roomsOf(d.posts[0])[0]
 }
}
const family=['Emma Tan · Singapore','Ethan Tan · Singapore','Mia Wong · Singapore','Adam Rahman · Malaysia'],states=['Active','Replaced by a new mandate','Not set up','Pending with parent','Pending with bank','Rejected','No longer active'];
const DAY='05/01/2027',RETRY='20/01/2027',FAILED='AC-010 · Thất bại, đã thông báo',NONE='Không có khoản phí',LOADING='AC-009 · Lỗi tải dữ liệu';
let child=family[0],invoice='',simulate='',statusByChild={[family[2]]:'Not set up'},cases={},raced={};
const sg=()=>child!==family[3],money=n=>(sg()?'S$':'RM ')+n.toFixed(2),sum=a=>a.reduce((x,y)=>x+y,0),sortDay=x=>x.split('/').reverse().join('');
// A Payment holds one or more invoices. The bank collects by instruction: one account, one amount, one or more invoices.
const bill7=(id,title,due,amount,more={})=>({id,title,due,amount,paid:0,...more});
const order7=(account,lines,more={})=>({account,date:DAY,lines,batch:'Submitted',result:'Pending',reason:'',code:'',notified:false,...more});
const pay7=(id,title,invoices,orders=[],more={})=>({id,title,invoices,orders,...more});
const rejected=(more={})=>({result:'Rejected',reason:'Insufficient funds',notified:true,...more});
const tuition=(more={})=>bill7('ET101','Tuition · January 2027','07/01/2027',850,more),enrich=(more={})=>bill7('ET102','Enrichment · November 2026','31/12/2026',270,more),materials=()=>bill7('ET103','Materials · January 2027','07/01/2027',35);
const one=(orders,more)=>[pay7('PAY-1','January 2027',[tuition(more)],orders)],T={ET101:850},care=()=>bill7('ET201','Tuition · January 2027','07/01/2027',560);
const emmaCases={
 [FAILED]:()=>one([order7('GIRO',T,rejected())]),
 'AC-005 · Đang trích GIRO':()=>one([order7('GIRO',T)]),
 'AC-007 · Đang trích, có hóa đơn quá hạn':()=>[pay7('PAY-1','January 2027',[tuition(),enrich({flag:'Overdue'})],[order7('GIRO',T)])],
 'AC-008 · Đợt thu còn Draft':()=>one([order7('GIRO',T,{batch:'Draft'})]),
 'AC-011 · Thất bại, chưa thông báo':()=>one([order7('GIRO',T,rejected({notified:false}))]),
 'AC-013 · Một lệnh, hai hóa đơn':()=>[pay7('PAY-1','January 2027',[tuition(),enrich()],[order7('GIRO',{ET101:850,ET102:270},rejected())])],
 'AC-014 · Thất bại và quá hạn':()=>[...one([order7('GIRO',T,rejected())]),pay7('PAY-2','November 2026',[enrich({flag:'Overdue'})])],
 'AC-015 · Hai lệnh thất bại':()=>[...one([order7('GIRO',T,rejected())]),pay7('PAY-2','November 2026',[enrich()],[order7('GIRO',{ET102:270},rejected())])],
 'AC-016 · Có lý do, chỉ có mã, không có':()=>[...one([order7('GIRO',T,rejected())]),pay7('PAY-2','November 2026',[enrich()],[order7('GIRO',{ET102:270},rejected({reason:'',code:'R05'}))]),pay7('PAY-3','Materials',[materials()],[order7('GIRO',{ET103:35},rejected({reason:''}))])],
 'AC-019 · Đang thu lại (2nd DD)':()=>one([order7('GIRO',T,rejected()),order7('GIRO',T,{date:RETRY})]),
 'AC-020 · Thu lại thất bại, chưa thông báo':()=>one([order7('GIRO',T,rejected()),order7('GIRO',T,rejected({date:RETRY,notified:false}))]),
 'AC-020 · Thu lại thất bại, đã thông báo':()=>one([order7('GIRO',T,rejected()),order7('GIRO',T,rejected({date:RETRY}))]),
 'AC-021 · Đã trả một phần':()=>one([order7('GIRO',T,rejected())],{paid:300}),
 'AC-022 · Chờ xác minh chuyển khoản':()=>[{...one([order7('GIRO',T,rejected())])[0],transfer:true}],
 'AC-023 · Đã trả đủ':()=>one([order7('GIRO',T,rejected())],{paid:850}),
 'Đã hủy':()=>one([order7('GIRO',T,rejected())],{cancelled:true}),
 'Quá hạn':()=>[pay7('PAY-2','November 2026',[enrich({flag:'Overdue'})])],
 'Sắp đến hạn':()=>one([],{flag:'Due soon'}),
 [NONE]:()=>[],[LOADING]:()=>[]
};
const split=(cda,giro)=>()=>[pay7('PAY-1','January 2027',[care()],[order7('CDA',{ET201:460},cda),order7('GIRO',{ET201:100},giro)])];
const ethanCases={'AC-006 · Đang trích CDA và GIRO':split({},{}),'AC-012 · CDA thành công, GIRO thất bại':split({result:'Paid'},rejected()),'AC-017 · GIRO thất bại, CDA chờ kết quả':split({},rejected()),[NONE]:()=>[],[LOADING]:()=>[]};
const casesOf=()=>child===family[0]?emmaCases:child===family[1]?ethanCases:{[NONE]:()=>[],[LOADING]:()=>[]};
const scenario=()=>cases[child]||Object.keys(casesOf())[0];
const race7={
 'Paid':p=>{for(const i of p.invoices)i.paid+=left(p,i)},
 'Cancelled':p=>{for(const i of p.invoices)i.cancelled=true},
 'Retry sent':p=>p.orders.push(order7('GIRO',Object.fromEntries(p.invoices.filter(i=>left(p,i)>0).map(i=>[i.id,left(p,i)])),{date:RETRY})),
 'Transfer pending':p=>{p.transfer=true}
};
function payments(){
 if(!sg())return [pay7('PAY-1','January 2027',[bill7('AR101','Tuition · January 2027','07/01/2027',500,{flag:'Due soon'})])];
 const rows=casesOf()[scenario()]();for(const p of rows)race7[raced[child+p.id]]?.(p);return rows
}
const left=(p,i)=>i.cancelled?0:Math.max(0,i.amount-i.paid-sum(p.orders.filter(o=>o.result==='Paid').map(o=>o.lines[i.id]||0)));
const due=p=>sum(p.invoices.map(i=>left(p,i))),total=o=>sum(Object.values(o.lines)),names=(p,o)=>p.invoices.filter(i=>o.lines[i.id]).map(i=>i.title).join(', ');
// Draft batches are never shown to parents (BR-003).
const waiting=p=>p.orders.filter(o=>o.batch==='Submitted'&&o.result==='Pending');
const payable=p=>sg()&&due(p)>0&&!waiting(p).length&&!p.transfer;
// Shown as failed only when the bank rejected it, Finance has sent the notice and an invoice is still unpaid (BR-005).
const failures=p=>p.orders.filter(o=>o.result==='Rejected'&&o.notified&&p.invoices.some(i=>o.lines[i.id]&&left(p,i)>0));
const later=(p,o,id)=>p.orders.slice(p.orders.indexOf(o)+1).find(x=>x.batch==='Submitted'&&x.lines[id]);
const onBanner=(p,o)=>p.invoices.some(i=>o.lines[i.id]&&left(p,i)>0&&!later(p,o,i.id));
const retryOf=(p,o)=>p.orders.slice(p.orders.indexOf(o)+1).find(x=>x.batch==='Submitted'&&Object.keys(o.lines).some(id=>x.lines[id]));
const reasonOf=o=>o.reason?'Bank reason · '+o.reason:o.code?'Bank reason code: '+o.code+'.':'The bank did not give a reason.';
const stateOf=(p,i)=>i.cancelled?'Cancelled':!left(p,i)?'Paid':waiting(p).some(o=>o.lines[i.id])?'Being collected by GIRO':i.flag||(left(p,i)<i.amount?'Part paid':'To pay');
const payState=p=>waiting(p).length?'Being collected by GIRO':p.invoices.every(i=>i.cancelled)?'Cancelled':!due(p)?'Paid':p.transfer?'Transfer pending':failures(p).length?'Deduction failed':p.invoices.find(i=>i.flag&&left(p,i)>0)?.flag||(due(p)<sum(p.invoices.map(i=>i.amount))?'Part paid':'To pay');
function bankSide(){
 return '<h3>Parents App · BBA-233</h3>'+small('Đổi trẻ trên điện thoại: Emma có các tình huống GIRO, Ethan trích từ CDA và GIRO, Mia chưa có mandate, Adam ở Malaysia.')+(sg()?'<label>Trạng thái mandate GIRO'+select('mandate',states,statusByChild[child]||'Active')+'</label><label>Tình huống'+select('scenario',Object.keys(casesOf()),scenario())+'</label><label>Thay đổi ngay lúc bấm Pay now'+select('race',['—',...Object.keys(race7)],simulate)+'</label>'+small('Mã AC theo FRS BBA-233. Ngày trích mẫu '+DAY+', thu lại '+RETRY+'. PayNow chỉ mở màn hình minh họa, không chuyển tiền.'):'<p>GIRO chỉ áp dụng cho Singapore.</p>')
}
function reminder(rows){
 const failed=rows.flatMap(p=>failures(p).filter(o=>onBanner(p,o)).map(o=>({p,o})));
 const alert=(title,text,view,p)=>'<div class="alert7 warn7"><b>'+title+'</b><p>'+esc(text)+'</p>'+row(view,p&&payable(p)?b('Pay now','pay',p.id,'hot7'):'')+'</div>';
 if(failed.length>1)return alert(unique(failed.map(x=>x.o.account)).join(' / ')+' deduction failed',failed.length+' failed deductions',b('View fees','fees'));
 if(failed.length){const {p,o}=failed[0];return alert(o.account+' deduction failed',money(total(o))+' · '+names(p,o),b('View','bill',p.id),p)}
 for(const flag of ['Overdue','Due soon'])for(const p of rows){const i=p.invoices.find(i=>i.flag===flag&&left(p,i)>0);if(i)return alert(flag,i.title+' · '+money(left(p,i))+' · '+i.due,b('View','bill',p.id),p)}
 return ''
}
const mandateInfo={'Active':'Used for fee collection.','Not set up':'GIRO has not been set up.','Pending with parent':'Complete registration with your bank.','Pending with bank':'Your bank is processing this application.','Rejected':'Bank rejected: Signature mismatch.','No longer active':'GIRO is no longer active. Please contact your centre.'};
function mandateList(){
 const s=statusByChild[child]||'Active',cda=child===family[1]?[{type:'CDA',bank:'OCBC',last:'0937',status:'Active'}]:[];
 if(s==='Not set up')return [];
 if(s==='Replaced by a new mandate')return [...cda,{type:'GIRO',bank:'DBS',last:'2154',status:'Terminated',replacedBy:'3391'},{type:'GIRO',bank:'DBS',last:'3391',status:'Active'}];
 return [...cda,{type:'GIRO',bank:'DBS',last:'3391',status:s}]
}
function mandates(){
 // A mandate that has been replaced is hidden, so the parent only sees the new one.
 const rows=mandateList().filter(m=>!m.replacedBy);
 return box('<h3>GIRO</h3>'+(rows.map((m,i)=>{const t=row('<b>'+m.type+'</b>',badge(m.status))+small(m.bank+' · •••• '+m.last+' · '+mandateInfo[m.status]);return i?line(t):t}).join('')||row('<b>GIRO</b>',badge('Not set up'))+small(mandateInfo['Not set up'])))
}
function nextDeduction(rows){
 const all=rows.flatMap(p=>waiting(p).map(o=>({p,o}))),day=all.map(x=>x.o.date).sort((a,b)=>sortDay(a).localeCompare(sortDay(b)))[0];
 return box('<h3>Next deduction</h3>'+(day?'<b>'+day+'</b>'+all.filter(x=>x.o.date===day).map(({p,o})=>line(row('<b>'+o.account+'</b>','<strong>'+money(total(o))+'</strong>')+p.invoices.filter(i=>o.lines[i.id]).map(i=>row(small(i.title),b('View','bill',p.id,'plain7'))).join(''))).join(''):small('No deductions scheduled.')))
}
function paymentPage(p){
 const lock=waiting(p).length,bad=failures(p);
 return box('<h3>Payment · '+esc(p.title)+'</h3>'+small('Outstanding')+'<div class="big7">'+money(due(p))+'</div>'+badge(payState(p))+(lock?'<div class="alert7 warn7 lock7">Being collected by GIRO. Please wait for the remaining bank result before paying.</div>':'')+(p.transfer&&due(p)?'<p>'+small('Your bank transfer is awaiting verification.')+'</p>':''))+
 (bad.length?box('<h3>Failed deductions</h3>'+bad.map(o=>{const again=retryOf(p,o);return line(row('<b>'+o.account+' · '+o.date+'</b>','<strong>'+money(total(o))+'</strong>')+small(names(p,o))+small(reasonOf(o))+(again?'Retry · '+again.date+' · '+money(total(again)):'No retry scheduled.'))}).join('')):'')+
 box('<h3>Invoices</h3>'+p.invoices.map(i=>{const o=waiting(p).filter(o=>o.lines[i.id]);return line(row('<b>'+esc(i.title)+'</b>',money(i.amount))+small(i.id+' · Due '+i.due)+badge(stateOf(p,i))+(left(p,i)&&left(p,i)<i.amount?small('Outstanding · '+money(left(p,i))):'')+o.map(o=>small('Deduction · '+o.date+' · '+o.account+' '+money(o.lines[i.id]))).join(''))}).join(''))+
 (payable(p)?hot('Pay now · '+money(due(p)),'pay',p.id):'')
}
function giro(){
 if(sg()&&scenario()===LOADING)return box('<p>Could not load GIRO information.</p>'+hot('Retry','retry'));
 const rows=payments(),p=rows.find(x=>x.id===invoice);
 if(screen==='pay'&&p&&payable(p))return box('<h3>PayNow</h3><div class="big7">'+money(due(p))+'</div>'+small('Payment · '+p.title)+line('Preview only. No payment will be made.')+hot('Back to payment','bill',p.id));
 if(['bill','pay'].includes(screen)&&p)return paymentPage(p);
 if(screen==='home')return '<h3>Welcome back</h3>'+reminder(rows)+box(row('<b>Fees</b>',b('View fees','fees')));
 return reminder(rows)+(sg()?mandates()+nextDeduction(rows):'')+box('<h3>Payments</h3>'+(rows.map(p=>line(row('<b>'+esc(p.title)+'</b>',money(due(p)))+small(p.invoices.map(i=>i.title).join(', '))+row(badge(payState(p)),b('View','bill',p.id,'plain7')))).join('')||small('No outstanding payments.')))
}
function feeAction(k,v){
 if(['home','fees'].includes(k))screen=k;
 if(k==='retry'){cases[child]=Object.keys(casesOf())[0];screen='fees'}
 if(k==='bill'){invoice=v;screen='bill'}
 if(k==='pay'){
  if(simulate&&simulate!=='—'){raced[child+v]=simulate;simulate=''}
  invoice=v;const p=payments().find(p=>p.id===v);
  if(p&&payable(p))screen='pay';else{screen='bill';err='This payment has just been updated.'}
 }
}
const isTeacher=()=>doc==='mobi-235',active=()=>!!document.querySelector('#app .v7');
function paint(keep=false){
 const app=$('app'),scroll=keep?app.querySelector('.body7')?.scrollTop:0,d=load(),t=isTeacher();
 app.dataset.role=t?'teacher':'parent';
 const labels={list:'Class updates',compose:idx<0?'Post a moment':'Edit media',view:'Class update',preview:'Review before posting',camera:'Camera',parents:'Parent view',home:'Home',fees:'Fees',bill:'Payment',pay:'PayNow'};
 const nav=t?(['compose','preview','camera'].includes(screen)?'':b('Class updates','list','','plain7')+b('＋ Post a moment','new','','hot7')):b('Home','home','',screen==='home'?'hot7':'plain7')+b('Fees','fees','',screen!=='home'?'hot7':'plain7');
 app.innerHTML='<div class="v7 '+(t&&screen!=='parents'?'':'parent7')+'"><div class="top7">'+row('<strong>9:41</strong>','▮▮▮　▰')+'<p>'+(!t?select('child',family,child):['list','view'].includes(screen)&&assigned().length>1?select('room',assigned(),room,'Class'):'<b class="room7">'+esc(screen==='parents'?parent:roomsOf(['list','view'].includes(screen)?{cls:room}:draft).join(', ')||'Choose a class')+'</b>')+(t&&screen!=='parents'?'<small>'+esc(author)+' · Small Wonder</small>':'')+'</p>'+row('<b>'+labels[screen]+'</b>',!['list','home','fees'].includes(screen)?b('‹ Back',t?'back':'fees','','plain7'):'')+'</div><div class="body7">'+(err?'<div class="alert7 bad7" role="alert">'+esc(err)+'</div>':'')+(t?teacher(d):giro())+'</div>'+(nav?'<div class="nav7">'+nav+'</div>':'')+'</div>';
 $('guide').innerHTML='<section class="v7side">'+(t?side(d):bankSide())+'</section>';
 if(scroll)app.querySelector('.body7').scrollTop=scroll;P.hydrate();
 if(t&&screen==='camera')openCam();else if(cam)stopCam()
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-v7]');if(!el||!active()||e.defaultPrevented)return;
 const k=el.dataset.v7,v=el.dataset.val;err='';
 if(k==='shoot')return void shoot();
 if(k==='record')return record();
 try{isTeacher()?teacherAction(k,v,load()):feeAction(k,v)}catch(e){err=e.message}
 paint(['remove','addTag','addAlbum','type'].includes(k)&&!err)
});
document.addEventListener('input',e=>{
 const k=e.target.dataset.text;if(!k||!active()||!draft)return;
 if(k.startsWith('note:'))draft.notes[k.slice(5)]=e.target.value;else draft[k]=e.target.value
});
document.addEventListener('change',async e=>{
 const el=e.target,k=el.dataset.key,v=el.value,on=el.checked;if(!active()||!k||!el.closest('.v7,.v7side'))return;
 const d=load();err='';
 if(k==='file'){
  const files=Array.from(el.files),current=draft;busy=true;paint(true);
  for(const file of files)try{const max=file.type.startsWith('video/')?limits.video:limits.photo;if(file.size>max*1048576)throw Error('Maximum '+(max===limits.photo?'photo':'video')+' size is '+max+' MB.');current.assets.push(await P.upload(file))}catch(e){err=e.message}
  busy=false;if(!active()||draft!==current||!isTeacher())return
 }
 if(k==='review'){d.review=on;P.write(d)}
 if(k==='offline')offline=on;
 if(k==='consent'){d.denied=on?d.denied.filter(n=>n!==v):unique([...d.denied,v]);P.write(d)}
 if(k==='account'){author=v;room=assigned()[0];screen='list';idx=-1}
 if(k==='room'){room=v;screen='list'}
 if(k==='videoLimit')limits.video=+v;
 if(k==='album')draft.album=v==='No album'?'':v;
 if(k==='statusFilter')filter=v;
 if(k==='cls'||k==='rooms'){
  const next=k==='cls'?[v]:P.fans.filter(c=>c===v?on:draft.classes.includes(c)),stay=next.flatMap(c=>P.classes[c]);
  if(!P.all(draft).concat(draft.children).some(n=>!stay.includes(n))||confirm('Change class and clear tagged children and private notes?')){
   draft.classes=next;draft.cls=next[0]||'';draft.album='';keepKids()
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
 if(k==='scenario'){cases[child]=v;for(const id in raced)if(id.startsWith(child))delete raced[id];screen=screen==='home'?'home':'fees'}
 if(k==='race')simulate=v;
 paint(!err&&!['account','scenario','child'].includes(k))
});
window.addEventListener('storage',e=>{if([P.key,noticeKey].includes(e.key)&&active()&&isTeacher())paint(true)});
return {mount(id){if(doc!==id){doc=id;screen=isTeacher()?'list':'fees';err='';idx=-1}paint(true)}}
})();
