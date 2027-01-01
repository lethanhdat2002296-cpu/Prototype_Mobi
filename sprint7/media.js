window.ClassPosts=(()=>{
const key='bba-s7-posts-v1',classes={'K1 · Sunflowers':['Emma Tan','Liam Ng','Mia Wong','Noah Lee','Sofia Ng','Grace Ho','Ella Lim','Oliver Ong','Sophia Chen','Ari Tan','Kay Ng'],'K2 · Blossoms':['Ava Ong','Leo Lim'],'N2 · Sunbeams':['Ethan Tan','Ava Koh']},fans=Object.keys(classes),teacher='Priya Nair',co='Mei Chen';
const when=()=>new Date().toLocaleString('en-GB',{timeZone:'Asia/Singapore'});
function sample(i=0){
 const sun=['#ffd657','#fff7bc','#ffc8bb'][i%3],sky=['#bde6ff','#e0d9ff','#fff1c2'][i%3];
 return {src:'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 280"><rect width="480" height="280" fill="'+sky+'"/><circle cx="'+(380-i%3*125)+'" cy="64" r="35" fill="'+sun+'"/><path fill="#76ab91" d="M0 170Q95 107 220 176T480 145V280H0"/><path fill="#428875" d="M0 202Q80 233 220 198T480 220V280H0"/>'+[75,152,248,345,410].map((x,j)=>'<g transform="translate('+x+' '+(145+(j+i)%3*27)+')"><path stroke="#236350" stroke-width="6" d="M0 0V78"/>'+Array.from({length:6},(_,n)=>'<ellipse cy="-18" rx="10" ry="17" fill="'+['#fc7758','#fff','#ffca47'][(j+i)%3]+'" transform="rotate('+n*60+')"/>').join('')+'<circle r="11" fill="#824d2e"/></g>').join('')+'</svg>'),kind:'image'}
}
function seed(){
 const make=(id,status,caption,author,children,i)=>({id,type:['s3','s5'].includes(id)?'Event update':'Class update',status,caption,content:({
  s1:'The children mixed colours and painted the shapes they found outside.',
  s2:'We planted seeds together. The children will check the soil each morning and draw the first leaves.',
  s3:'Today we looked for leaves with different shapes. Each child chose a leaf and described it to the group.',
  s4:'We read a story outside and took turns guessing what would happen next.',
  s5:'We shared our favourite memories and said goodbye to our friends.'
 })[id],author,cls:fans[0],children,album:'Our garden',audience:'Whole class',tags:['Nature','Social-Emotional'],notes:{},assets:[sample(i),{...sample(i+1),children:['Emma Tan','Liam Ng']}],at:'22/12/2026, 11:0'+i,log:[{action:status,by:status==='Sent back'?'Centre Director':author,info:status==='Sent back'?'Please check the tags on the second photo.':'',at:'22/12/2026, 11:0'+i}]});
 // Two photos of a child who has graduated: one shows only Leo, the other shows Leo and Ava.
 const leo={...make('s5','Posted','Our last week together',teacher,['Leo Lim'],0),cls:fans[1],album:'Graduation',at:'16/12/2026, 15:20:00'};
 leo.assets=[sample(2),{...sample(0),children:['Ava Ong','Leo Lim']}];leo.log=[{action:'Posted',by:'Centre Director',info:'',at:leo.at},{action:'Waiting for review',by:teacher,info:'',at:'16/12/2026, 14:05:00'}];
 // Noah's media consent was withdrawn after this update was sent.
 const noah={...make('s4','Waiting for review','Story time under the tree',teacher,['Noah Lee'],0),audience:'Tagged children only',tags:['Literacy','Story time'],album:'',notes:{'Noah Lee':'Noah chose the book today.'},at:'22/12/2026, 09:15:00'};
 noah.log[0].at=noah.at;
 const art=make('s1','Posted','Painting outdoors',teacher,['Mia Wong'],1);art.at=art.log[0].at='12/06/2026, 11:01:00';
 const back=make('s2','Sent back','Growing our first flowers',teacher,['Emma Tan'],2);back.log.push({action:'Waiting for review',by:teacher,info:'',at:'21/12/2026, 16:20:00'});
 return {review:policy('approval'),activities:activities(),denied:['Noah Lee'],removed:['Leo Lim'],history:[{at:'19/12/2026, 00:05:00',child:'Leo Lim',reason:'Graduated',leave:'2026-12-18',cut:'2026-12-18',months:0,tags:1,hidden:1,result:'Completed'}],
  posts:[make('s3','Waiting for review','A walk in the garden',co,['Liam Ng'],3),back,art,noah,leo]}
}
// Activity tags are kept by HQ in one list for each brand, so every class uses the same words. An empty brand means all brands.
const activities=()=>[['Nature',''],['Painting',''],['Story time',''],['Movement',''],['Music and dance','Small Wonder'],['Cooking','Agape']].map(([name,brand],i)=>({id:'tag-'+(i+1),name,brand,status:'Active',log:[{action:'Created',by:'HQ Curriculum',info:'',at:'0'+(i+1)+'/12/2026, 09:00:00'}]}));
const OLD_DOMAINS={Discovery:'Social-Emotional',Language:'Literacy'};
function read(){
 const d=JSON.parse(localStorage.getItem(key));
 if(!d)return seed();
 d.review=policy('approval');
 const due=(d.queue||[]).filter(r=>r.result==='Scheduled'&&r.cut<=localDay());
 if(due.length){for(const r of due)execute(d,r,localDay());write(d)}
 d.activities??=activities();
 const examples=seed().posts;
 for(const p of d.posts){
  const sample=examples.find(x=>x.id===p.id&&x.caption===p.caption);
  if(sample&&p.content===undefined)p.content=sample.content;
  p.type??=sample?.type;normalize(p);
  // The samples used other words for the learning domains before they came from the checklist templates.
  if(sample)p.tags=[...new Set(p.tags.map(t=>OLD_DOMAINS[t]||t))]
 }
 return d
}
function write(d){localStorage.setItem(key,JSON.stringify({...d,posts:d.posts.map(p=>normalize({...p}))}))}
const live=p=>p.assets.filter(x=>!x.removed),kids=(p,x)=>x.children??p.children,tags=(p,x)=>x.tags??p.tags,all=p=>[...new Set(live(p).length?live(p).flatMap(x=>kids(p,x)):p.children)];
// Every child tagged in the post or in one of its photos, once each.
const tagged=p=>[...new Set([...p.children,...all(p)])].sort((a,b)=>a.localeCompare(b));
// An event update can be for several classes. A class update is for one.
// Media are stored once. The membership index is derived only from live assets.
const metadata=Object.fromEntries(fans.map(name=>[name,{brand:'Small Wonder',centre:'Small Wonder Tampines',level:name.split(' · ')[0]}]));
const unique=values=>[...new Set(values.filter(Boolean))];
const isEvent=p=>['Event','Event update'].includes(p.type)||(p.classes?.length>1);
const rooms=p=>unique(isEvent(p)?(p.classes??[p.cls]):[p.classes?.[0]||p.cls]);
const normalize=p=>{
 const rename=c=>c==='K2 · Daisies'?'K2 · Blossoms':c;
 if(p.classes)p.classes=unique(p.classes.map(rename));
 p.cls=rename(p.cls);
 p.type=isEvent(p)?'Event update':'Class update';
 p.cls=rooms(p)[0]||p.cls;
 return p
};
const samples={N2:{English:['Literacy','Numeracy','Motor Skills','Social-Emotional'],Chinese:['Chinese Language']},K1:{English:['Literacy','Numeracy','Motor Skills','Social-Emotional'],Chinese:['Listening and Speaking','Reading','Culture']},K2:{English:['Literacy','Numeracy','Discovery of the World','Motor Skills','Social-Emotional'],Chinese:['Listening and Speaking','Reading','Culture']}};
function domainsFor(names){
 let db;
 try{db=JSON.parse(localStorage.getItem('bba114-checklists-v03-demo'))}catch{}
 const day=[new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Singapore'}).format(new Date()),db?.demoDate||''].sort().at(-1);
 return unique(names.flatMap(name=>{
  const info=metadata[name];if(!info)return [];
  const {brand,centre,level}=info;
  const best=new Map();
  for(const t of db?.templates||[]){
   const date=t.publication?.effective||t.publication?.day?.split('/').reverse().join('-');
   if(t.brand!==brand||level!==t.level||t.status!=='Published'||!date||date>day||+t.year!==+day.slice(0,4))continue;
   const scope=t.centreScope||db.assignments?.[t.family];
   const selected=scope?.selected||t.publication?.locations;
   if(!scope?.all&&selected&&!selected.some(n=>n===centre||centre==='Agape Little Uni'&&n==='Agape Little Uni · Centre A'))continue;
   const prior=best.get(t.language);
   if(!prior||date>prior.date||date===prior.date&&+t.version>+prior.t.version)best.set(t.language,{date,t});
  }
  if(!db?.templates)return brand==='Small Wonder'&&centre==='Small Wonder Tampines'?Object.values(samples[level]||{}).flat():[];
  return [...best.values()].flatMap(({t})=>(t.domains?.length?t.domains:t.goals||[]).map(g=>g[0]));
 }))
}
function activeTags(d,names){
 return unique((d.activities??activities()).filter(t=>t.status==='Active'&&names.some(c=>metadata[c]&&(!t.brand||metadata[c].brand===t.brand))).map(t=>t.name))
}
function snapshotDomains(p){
 const available=domainsFor(rooms(p));
 p.domainNames=unique([...available,...(p.domainNames||[])]).filter(n=>live(p).some(x=>tags(p,x).includes(n)));
 return p
}
function destinations(p,x,child){
 const result=[],add=(kind,names)=>unique(names).forEach(name=>result.push({kind,name,key:kind+' · '+name}));
 add('Class',rooms(p).filter(c=>!child||classes[c]?.includes(child)));
 add('Album',[p.album]);
 add('Child',kids(p,x).filter(n=>!child||n===child));
 const domains=p.domainNames??domainsFor(rooms(p));
 add('Domain',tags(p,x).filter(n=>domains.includes(n)));
 return result
}
function collections(posts,preview=false){
 const groups=new Map();
 for(const p of posts){
  if(!preview&&p.status!=='Posted')continue;
  for(const x of live(p))for(const dest of destinations(p,x)){
   if(!groups.has(dest.key))groups.set(dest.key,{...dest,items:[]});
   groups.get(dest.key).items.push({p,x})
  }
 }
 return [...groups.values()]
}

function policy(k,site=metadata[fans[0]],db=JSON.parse(localStorage.getItem('s6-comms-settings-v1')||'{}')){
 const {centre,brand,country='Singapore'}=site,skip=db.communicationExceptions?.[centre]?.[k];
 const rec=db.communication?.[centre]?.[k]||(!skip?.centre&&db.allCommunication?.centre?.[k])||
  (!skip?.brand&&(db.brandCommunication?.[brand]?.[k]||db.allCommunication?.brand?.[k]))||
  (!skip?.country&&(db.countryCommunication?.[country]?.[k]||db.allCommunication?.country?.[k]));
 if(rec)return rec.value;
 if(!db.postPolicySeeded&&k==='approval'&&['Malaysia','Singapore'].includes(country))return country==='Malaysia';
 return db.communicationDefaults?.[k]?.value??(k==='removal'?0:false)
}
function inAudience(p,child){
 return p.status==='Posted'&&rooms(p).some(c=>classes[c]?.includes(child))&&(p.audience==='Whole class'||all(p).includes(child))
}
function visible(d,p,child){
 if(!inAudience(p,child))return [];
 return live(p).filter(x=>{
  const k=kids(p,x);
  if(k.length&&(d.removed.includes(child)&&k.includes(child)||k.every(c=>d.removed.includes(c))))return false;
  return p.audience==='Whole class'||k.includes(child)
 })
}
const showPost=(d,p,child)=>inAudience(p,child)&&(!live(p).length||visible(d,p,child).length>0);
const localDay=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Singapore'}).format(new Date());
function impact(d,child){
 let hidden=0,tags=0;const posts=new Set(),albums=new Set(),files=new Set();
 for(const p of d.posts.filter(x=>x.status==='Posted'))for(const x of live(p)){
  const k=kids(p,x);if(!k.includes(child))continue;
  posts.add(p.id);for(const group of destinations(p,x))albums.add(group.key);
  if(files.has(x.ref||x))continue;files.add(x.ref||x);
  if(k.some(n=>n!==child&&!d.removed.includes(n)))tags++;else hidden++
 }
 return {hidden,tags,posts:posts.size,albums:albums.size}
}
function execute(d,r,day,error=false,manual='',by='System'){
 if(r.result==='Completed'||r.result==='Cancelled'||d.removed.includes(r.child))return;
 if(!manual&&day<r.cut)return;
 const stats=impact(d,r.child);
 r.result=error?'Failed':'Completed';
 if(!error){r.stats=stats;d.removed.push(r.child)}
 d.history.unshift({...r,...stats,manual,by,at:when(),run:day})
}
function schedule(d,child,reason,leave,run,returned='',error=false){
 if(!['Graduated','Withdrawn'].includes(reason)||d.removed.includes(child))return;
 const queue=d.queue??=[];
 let r=queue.find(x=>x.child===child&&x.result!=='Cancelled');
 if(!r){
  const months=policy('removal');
  r={id:crypto.randomUUID(),child,reason,leave,months,cut:removalDate(leave,months),result:'Scheduled'};
  queue.unshift(r)
 }
 if(returned&&returned>=r.leave&&returned<r.cut&&returned<=run){
  r.result='Cancelled';d.history.unshift({...r,returned,at:when(),tags:0,hidden:0})
 }else execute(d,r,run,error);
 return r
}
function removalDate(leave,months){
 const d=new Date(leave+'T00:00Z'),n=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+months+1);d.setUTCDate(0);d.setUTCDate(Math.min(n,d.getUTCDate()));return d.toISOString().slice(0,10)
}
function persistAsset(id,file){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('bba-s7-media',1);req.onupgradeneeded=()=>req.result.createObjectStore('files');req.onerror=()=>reject(req.error);
  req.onsuccess=()=>{const db=req.result,tx=db.transaction('files',file?'readwrite':'readonly'),store=tx.objectStore('files'),q=file?store.put(file,id):store.get(id);tx.oncomplete=()=>{resolve(q.result);db.close()};tx.onabort=()=>reject(tx.error)}
 })
}
const urls=new Map();
async function upload(file){
 const kind=file.type.split('/')[0];if(!['image','video'].includes(kind))throw Error('Only photos and videos can be added.');
 const test=document.createElement(kind==='image'?'img':'video'),url=URL.createObjectURL(file);
 try{await new Promise((ok,no)=>{test[kind==='image'?'onload':'onloadedmetadata']=ok;test.onerror=()=>no(Error('Unable to read this file.'));test.src=url});
 if(kind==='video'&&!(test.duration<=120))throw Error('Maximum video length is 2 minutes.');
 const ref=crypto.randomUUID();await persistAsset(ref,file);urls.set(ref,url);return {kind,ref}
 }catch(e){URL.revokeObjectURL(url);throw e}
}
function media(x,cls=''){
 const tag=x.kind==='video'?'video controls playsinline':'img alt="Class activity"';
 return '<'+tag+' class="'+cls+'" '+(x.ref?'data-file="'+x.ref+'"':'src="'+x.src+'"')+'>'+(x.kind==='video'?'</video>':'')
}
function hydrate(){document.querySelectorAll('[data-file]').forEach(async el=>{const id=el.dataset.file;if(!urls.has(id)){const file=await persistAsset(id);if(!file)return;urls.set(id,URL.createObjectURL(file))}el.src=urls.get(id)})}
return {inAudience,showPost,localDay,impact,execute,schedule,policy,domainsFor,activeTags,metadata,collections,destinations,snapshotDomains,isEvent,read,write,seed,classes,fans,teacher,co,when,sample,live,kids,tags,all,tagged,rooms,visible,removalDate,upload,media,hydrate,key}
})();
