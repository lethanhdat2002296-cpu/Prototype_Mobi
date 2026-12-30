window.ClassPosts=(()=>{
const key='bba-s7-posts-v1',classes={'K1 · Sunflowers':['Emma Tan','Liam Ng','Mia Wong','Noah Lee'],'K2 · Blossoms':['Ava Ong','Leo Lim'],'N2 · Sunbeams':['Ethan Tan','Ava Koh']},fans=Object.keys(classes),teacher='Priya Nair',co='Mei Chen';
const when=()=>new Date().toLocaleString('en-GB',{timeZone:'Asia/Singapore'});
function sample(i=0){
 const sun=['#ffd657','#fff7bc','#ffc8bb'][i%3],sky=['#bde6ff','#e0d9ff','#fff1c2'][i%3];
 return {src:'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 280"><rect width="480" height="280" fill="'+sky+'"/><circle cx="'+(380-i%3*125)+'" cy="64" r="35" fill="'+sun+'"/><path fill="#76ab91" d="M0 170Q95 107 220 176T480 145V280H0"/><path fill="#428875" d="M0 202Q80 233 220 198T480 220V280H0"/>'+[75,152,248,345,410].map((x,j)=>'<g transform="translate('+x+' '+(145+(j+i)%3*27)+')"><path stroke="#236350" stroke-width="6" d="M0 0V78"/>'+Array.from({length:6},(_,n)=>'<ellipse cy="-18" rx="10" ry="17" fill="'+['#fc7758','#fff','#ffca47'][(j+i)%3]+'" transform="rotate('+n*60+')"/>').join('')+'<circle r="11" fill="#824d2e"/></g>').join('')+'</svg>'),kind:'image'}
}
function seed(){
 const make=(id,status,caption,author,children,i)=>({id,status,caption,content:({
  s1:'The children mixed colours and painted the shapes they found outside.',
  s2:'We planted seeds together. The children will check the soil each morning and draw the first leaves.',
  s3:'Today we looked for leaves with different shapes. Each child chose a leaf and described it to the group.',
  s4:'We read a story outside and took turns guessing what would happen next.',
  s5:'We shared our favourite memories and said goodbye to our friends.'
 })[id],author,cls:fans[0],children,album:'Our garden',audience:'Whole class',tags:['Nature','Discovery'],notes:{},assets:[sample(i),{...sample(i+1),children:['Emma Tan','Liam Ng']}],at:'22/12/2026, 11:0'+i,log:[{action:status,by:status==='Sent back'?'Centre Director':author,info:status==='Sent back'?'Please check the tags on the second photo.':'',at:'22/12/2026, 11:0'+i}]});
 // Two photos of a child who has graduated: one shows only Leo, the other shows Leo and Ava.
 const leo={...make('s5','Posted','Our last week together',teacher,['Leo Lim'],0),cls:fans[1],album:'Graduation',at:'16/12/2026, 15:20:00'};
 leo.assets=[sample(2),{...sample(0),children:['Ava Ong','Leo Lim']}];leo.log=[{action:'Posted',by:'Centre Director',info:'',at:leo.at},{action:'Waiting for review',by:teacher,info:'',at:'16/12/2026, 14:05:00'}];
 // Noah's media consent was withdrawn after this update was sent.
 const noah={...make('s4','Waiting for review','Story time under the tree',teacher,['Noah Lee'],0),audience:'Tagged children only',tags:['Language','Story time'],album:'',notes:{'Noah Lee':'Noah chose the book today.'},at:'22/12/2026, 09:15:00'};
 noah.log[0].at=noah.at;
 const art=make('s1','Posted','Painting outdoors',teacher,['Mia Wong'],1);art.at=art.log[0].at='12/06/2026, 11:01:00';
 return {review:true,denied:['Noah Lee'],removed:['Leo Lim'],history:[{at:'19/12/2026, 00:05:00',child:'Leo Lim',reason:'Graduated',leave:'2026-12-18',cut:'2026-12-19',months:0,tags:1,hidden:1,result:'Completed'}],
  posts:[make('s3','Waiting for review','A walk in the garden',co,['Liam Ng'],3),make('s2','Sent back','Growing our first flowers',teacher,['Emma Tan'],2),art,noah,leo]}
}
function read(){
 const d=JSON.parse(localStorage.getItem(key));
 if(!d)return seed();
 const examples=seed().posts;
 for(const p of d.posts){
  const sample=examples.find(x=>x.id===p.id&&x.caption===p.caption);
  if(sample&&p.content===undefined)p.content=sample.content
 }
 return d
}
function write(d){localStorage.setItem(key,JSON.stringify(d))}
const live=p=>p.assets.filter(x=>!x.removed),kids=(p,x)=>x.children??p.children,tags=(p,x)=>x.tags??p.tags,all=p=>[...new Set(live(p).flatMap(x=>kids(p,x)))];
function visible(d,p,child){
 if(p.status!=='Posted'||!classes[p.cls].includes(child)||d.removed.includes(child))return [];
 return live(p).filter(x=>{const k=kids(p,x);return (!k.length||k.some(c=>!d.removed.includes(c)))&&(p.audience==='Whole class'||k.includes(child))})
}
function removalDate(leave,months){
 const d=new Date(leave+'T00:00Z'),n=d.getUTCDate();d.setUTCDate(1);d.setUTCMonth(d.getUTCMonth()+months+1);d.setUTCDate(0);d.setUTCDate(Math.min(n,d.getUTCDate())+1);return d.toISOString().slice(0,10)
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
return {read,write,seed,classes,fans,teacher,co,when,sample,live,kids,tags,all,visible,removalDate,upload,media,hydrate,key}
})();
