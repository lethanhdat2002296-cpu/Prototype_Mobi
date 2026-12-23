const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(require.resolve('../index.html'),'utf8');
const start=html.indexOf('const Communication =');
const end=html.indexOf('const preferenceKey=',start);
const policy=vm.runInNewContext(html.slice(start,end)+'\nCommunication',{crypto:require('node:crypto')});
const name='Small Wonder Tampines', country='Singapore', day='2026-12-22';
test('Parent post actions inherit the Web default until a country or centre declares its own setting',()=>{
  const db={communicationDefaults:{download:{value:false},reactions:{value:true,enabledOn:day},expiry:{value:2,unit:'hours'}}};
  assert.equal(policy.canUse(db,name,'download',day,country),false);
  assert.equal(policy.canUse(db,name,'reactions','2026-12-21',country),false);
  assert.equal(policy.record(db,name,'expiry',country).value,2);
  db.communication={[name]:{download:{value:true}}};
  assert.equal(policy.canUse(db,name,'download',day,country),true);
  db.countryCommunication={[country]:{reactions:{value:false}}};
  assert.equal(policy.canUse(db,name,'reactions',day,country),false);
});
test('Centre overrides Country for parent post actions',()=>{
  const db={countryCommunication:{Singapore:{download:{value:false},reactions:{value:true,enabledOn:day}}},communication:{[name]:{download:{value:true,enabledOn:day}}}};
  assert.equal(policy.canUse(db,name,'download',day,country),true);
  assert.equal(policy.canUse(db,name,'reactions','2026-12-21',country),false);
  delete db.communication[name].download;
  assert.equal(policy.canUse(db,name,'download',day,country),false);
  // FRS-S6-08 §8.1: with no country, centre or Web default record, downloads are not allowed.
  assert.equal(policy.canUse(db,'Small Wonder Kuala Lumpur','download',day,'Malaysia'),false);
  delete db.countryCommunication.Singapore;
  // Neither record remains, so the centre falls back to the not-allowed system default.
  assert.equal(policy.canUse(db,name,'download',day,country),false);
});
test('Changing inherited duration only affects new posts',()=>{
  const db={countryCommunication:{Singapore:{expiry:{value:3,unit:'hours'}}}};
  const share=()=>policy.share(db,name,'Post','HQ','Parent','2026-12-22T01:00:00Z',country);
  const first=share();
  db.communication={[name]:{expiry:{value:2,unit:'days'}}};
  assert.equal(share().downloadUntil,'2026-12-24T01:00:00.000Z');
  delete db.countryCommunication.Singapore.expiry;
  assert.equal(share().downloadUntil,'2026-12-24T01:00:00.000Z');
  assert.equal(first.downloadUntil,'2026-12-22T04:00:00.000Z');
});
test('Standalone mobile prototype matches the deployed entry',()=>{
  assert.ok(html===fs.readFileSync(require.resolve('../BBA_Mobile_148_151_Prototype.html'),'utf8'));
});
test('Old text settings do not add text to parent downloads',()=>{
  const db={communicationDefaults:{watermark:{value:true,text:'Default stamp'}}};
  const photo=()=>decodeURIComponent(policy.downloadArtwork(db,name,country));
  assert.equal(photo(),decodeURIComponent(policy.artwork()));
  db.countryCommunication={[country]:{watermark:{value:true,text:'Singapore stamp'}}};
  assert.equal(photo(),decodeURIComponent(policy.artwork()));
  delete db.countryCommunication[country];
  db.communication={[name]:{watermark:{value:false}}};
  assert.equal(photo(),decodeURIComponent(policy.artwork()));
});
test('Parent downloads render inherited PNGs and respect centre-specific images and disabled settings',()=>{
  const image={name:'school.png',src:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII='};
  const db={communicationDefaults:{watermark:{value:true,image}}};
  const photo=()=>policy.downloadArtwork(db,name,country);
  assert.ok(decodeURIComponent(photo()).includes(image.src));
  db.communication={[name]:{watermark:{value:false}}};
  assert.equal(photo(),policy.artwork());
  db.communication[name].watermark={value:true,image};
  db.communicationDefaults.watermark={value:true,text:'Other schools'};
  assert.equal(photo(),policy.artwork(image));
  assert.doesNotMatch(decodeURIComponent(photo()),/Other schools/);
});

test('Parents follow All, centre fallback and country reapplication',()=>{
  const db={history:[]},centre={name,country},sg={country,level:'country',centres:[name]},at=day+'T03:00:00Z';
  const download=()=>policy.canUse(db,name,'download',day,country);
  policy.change(db,[sg],'download',true,null,null,'HQ',at,false,null,true);
  assert.equal(download(),true);
  policy.change(db,[centre],'download',false,null,null,'HQ',at);
  assert.equal(download(),false);
  policy.withdraw(db,[centre],'download','HQ',at,false);
  assert.equal(download(),true);
  policy.withdraw(db,[centre],'download','HQ',at,true);
  assert.equal(download(),false);
  policy.change(db,[sg],'download',true,null,null,'HQ',at);
  assert.equal(download(),true);
});

test('Parent email comes from the Contact and quiet hours stay within one day',()=>{
  const stored={app:true,email:true,emailAddress:'old@example.com',quiet:true,ranges:[{from:'09:00',to:'10:00'}]};
  const context={AP_PARENT:'Rachel Tan',localStorage:{getItem:()=>JSON.stringify(stored)}};
  const methods=vm.runInNewContext(html.slice(end,html.indexOf('function logPreference(',end))+'\n({deliveries,rangeError})',context);
  assert.equal(methods.deliveries('09:00').email,'held');
  assert.equal(methods.deliveries('10:00').address,'rachel.tan@example.com');
  context.AP_PARENT='Joanne Lim';
  assert.equal(methods.deliveries('10:00').email,'missing');
  assert.equal(methods.deliveries('10:00').app,'sent');
  assert.ok(methods.rangeError([{from:'22:00',to:'07:00'}]));
  assert.ok(methods.rangeError([...stored.ranges,{from:'09:30',to:'12:00'}]));
  assert.equal(methods.rangeError([...stored.ranges,{from:'10:00',to:'11:00'}]),'');
});
