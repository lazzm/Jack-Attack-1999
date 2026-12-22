// CHRISTMAS 1999 (js/season.js, js/season-christmas.js, mods/season.js) on a throwaway server, driven with the owner's 1999
// clock and real key presses. Registers the owner account "Jack" (admin endpoint), so use disposable localhost data only:
//   cd app && PORT=18197 DATA_DIR=/tmp/jhp-xm ADMIN_TOKEN=testtoken node server.js
//   cd tests && node events-christmas.mjs http://localhost:18197
// Checks: off on 30 Nov; tree, stockings, advent door (never early), list; the tree keeps its decorations over a refresh;
// Father Christmas's snack; presents (the wish decides the big one); crackers; tidying up; every reward paid once; off in January.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {roomFixture} from './room-fixture.mjs';
import {bonfireLogin} from './bonfire-login.mjs';
const base=process.argv[2]||'http://localhost:18197';assert(['127.0.0.1','localhost'].includes(new URL(base).hostname),'Throwaway localhost server only');
const shots=new URL('./shots/christmas/',import.meta.url).pathname;await mkdir(shots,{recursive:true});
const password='Throwaway-1999',GY=353,EID='christmas99',t0=Date.now(),log=(...a)=>console.log(((Date.now()-t0)/1000).toFixed(1).padStart(6)+'s',...a);
const reg=await fetch(base+'/admin/register',{method:'POST',headers:{'X-Admin-Token':'testtoken','Content-Type':'application/json'},body:JSON.stringify({name:'Jack',pass:password})});assert([200,201,400,409].includes(reg.status),'admin register '+reg.status);
const open=async()=>roomFixture(base,{account:'Jack',password,signup:false,hour:null,resume:true,opening:true,storageState:await bonfireLogin(base,password,'Jack',{pv:10,x:40,y:-70,z:155,rx:0,ry:0,lvl:'U',seat:0})});
let f=await open(),{page,until,view,errors}=f,EYE,rid=0;
const ready=async()=>{await until(()=>window.OwnerTools?.allowed);EYE=await page.evaluate(()=>House.STAND||128);await page.evaluate(()=>{window.__own={};Net.on('ownerResult',m=>window.__own[m.rid]=m);window.__steps=[];Net.on('seStep',m=>window.__steps.push(m))});};
async function owner(action,args={}){const id='x'+(++rid)+'-'+Date.now();await page.evaluate(([id,action,args])=>Net.send({t:'ownerAction',rid:id,action,...args}),[id,action,args]);await until(`!!window.__own['${id}']`);const r=await page.evaluate(id=>window.__own[id],id);assert(r.ok,'owner '+action+': '+r.msg);await page.waitForTimeout(300);}
async function clock(date,hour){await owner('clock',{date,hour});await until(`OwnerTools.clock?.date==='${date}'&&OwnerTools.clock.hour===${hour}`);await page.waitForTimeout(800);}
const st=()=>page.evaluate(id=>JSON.parse(JSON.stringify(Season.st(id)||{})),EID);
async function aim(eye,target){await view(eye,target,{level:'G'});await page.evaluate(t=>{House.hush();House._.setMode('walk');const P=House.P,W=House.W;W.eye=House.ROOMS[House.here]?.eye||House.STAND;W.eyeNow=W.eye;P.y=W.fy-W.eye;P.rx=Math.atan2(-(t[1]-P.y),Math.hypot(t[0]-P.x,t[2]-P.z))*180/Math.PI;P.ry=Math.atan2(t[0]-P.x,-(t[2]-P.z))*180/Math.PI;House.dirty()},target);await page.waitForTimeout(450);
 // (furniture may have nudged us to one side: look again from where we really stand)
 await page.evaluate(t=>{const P=House.P;P.rx=Math.atan2(-(t[1]-P.y),Math.hypot(t[0]-P.x,t[2]-P.z))*180/Math.PI;P.ry=Math.atan2(t[0]-P.x,-(t[2]-P.z))*180/Math.PI;House.dirty()},target);await page.waitForTimeout(250);}
const centre=id=>page.evaluate(id=>{const t=House.THINGS[id];if(t)return[t.at.x,t.at.y-3,t.at.z];const o=(House.THINGS[id]||House.SPOTS[id]).obj,b=new House.T.Box3().setFromObject(o);return[(b.min.x+b.max.x)/2,-(b.min.y+b.max.y)/2,(b.min.z+b.max.z)/2]},id);
const picked=()=>page.evaluate(()=>House.pick(innerWidth/2,innerHeight/2)?.spot||null);
async function press(k,id,eye,at){const t=at||await centre(id);await aim(eye,t);const p=await picked();assert.equal(p,id,`looking at ${id} from ${eye} finds ${p}`);await page.keyboard.press(k);await page.waitForTimeout(350);}
async function carry(id,from,to,target,o,s){await press('e',id,from);await until(`House.held()==='${id}'`);await aim(to,target);await page.keyboard.press('e');await until(`!!(Season.st('${EID}').obj['${o}']||Season.st('${EID}').steps['${o}']?.['${s}'])`);await page.waitForTimeout(700);assert.equal(await page.evaluate(()=>House.held()||null),null,id+' left the hand');}
const paid=async(o,n)=>{await until(`!!Season.st('${EID}').obj['${o}']`);assert.equal((await st()).paid[o],n,o+' pays '+n);log(o,'done, paid',n);};
const shot=async n=>{await page.evaluate(()=>House.hush());await page.waitForTimeout(400);await page.screenshot({path:shots+n+'.png'});};
let failed=null;
try{
 await ready();
 await clock('1999-11-30',14);assert(!await page.evaluate(()=>window.Christmas?.on),'nothing on 30 November');
 assert.equal(await page.evaluate(()=>House.ROOMS.lounge.plant?.position.z??660),660,'the rubber plant is in its usual corner');
 await clock('1999-12-05',15);await until(()=>window.Christmas?.on&&Christmas.phase==='lead'&&Season.st('christmas99')?.open);await until(()=>!!House.THINGS['xm.piece.star']);
 for(const r of ['hall','kitchen','lounge','drive','garden','landing'])await page.evaluate(r=>House.buildRoom(House.ROOMS[r]),r);await page.waitForTimeout(600);
 const dec=await page.evaluate(()=>Object.fromEntries(Object.entries(Christmas.DEC).map(([k,d])=>{let n=0;for(const p in d.parts)if(p==='all')d.parts[p].traverse(o=>{if(o.isMesh)n++});return[k,n]})));log('batched decorations',JSON.stringify(dec));
 for(const r of ['hall','kitchen','lounge','drive','garden','landing','bedroom'])assert(dec[r]>0&&dec[r]<=48,'decorations in '+r+': '+dec[r]);
 assert.deepEqual(await page.evaluate(()=>Season.objectives().map(o=>o.o.id)),['xm-tree','xm-stockings','xm-advent','xm-list']);

 // a brand-new player (chapter 1): the house is dressed, but nothing can be picked up and lost
 const gated=await page.evaluate(()=>{const s=Season.st('christmas99');s.open=false;Christmas._.sync();const r=[House.THINGS['xm.piece.star'].obj.visible,Christmas.DEC.lounge.parts.box.visible,Christmas.DEC.lounge.group.visible];s.open=true;Christmas._.sync();return[...r,House.THINGS['xm.piece.star'].obj.visible,Christmas.DEC.lounge.parts.box.visible]});assert.deepEqual(gated,[false,false,true,true,true]);
 // a refused step (here: too soon after another one) gives the lights back instead of losing them
 await press('e','xm.piece.lights',[-190,GY-EYE,524]);await until(()=>House.held()==='xm.piece.lights');await aim([-190,GY-EYE,524],[-226,GY-92,632]);
 await page.evaluate(()=>{const n=House.SNAPS['xm.s.lights'],f=n.onSnap;n.onSnap=t=>{n.onSnap=f;Net.send({t:'seStep',e:'christmas99',o:'xm-tree',s:'candy'});f(t)}});await page.keyboard.press('e');
 await until(()=>window.__steps.some(m=>m.s==='lights'&&!m.ok));await page.waitForTimeout(900);
 assert.deepEqual(await page.evaluate(()=>{const t=House.THINGS['xm.piece.lights'];return[t.obj.visible,t.st,Math.round(t.at.x-t.home.x)]}),[true,'rest',0],'the lights are back in the box');

 // the tree and the stockings, out of the box
 const BY=[-190,GY-EYE,524];
 for(const id of ['lights','tinsel','red','gold','star']){await carry('xm.piece.'+id,BY,BY,[-226,id==='star'?GY-158:GY-92,632],'xm-tree',id);assert(await page.evaluate(id=>Christmas.DEC.lounge.parts['tree.'+id].visible,id),id+' shows on the tree');}
 await paid('xm-tree',20);
 for(const [id,z]of [['mine',538],['sister',557]])await carry('xm.sock.'+id,BY,[-185,GY-EYE,530],[-227,GY-96,z],'xm-stockings',id);await paid('xm-stockings',10);
 await aim([-120,GY-EYE,510],[-225,GY-95,620]);await shot('01-tree-done');
 // the tree is a switch now
 await press('f','xm.tree',[-150,GY-EYE,530],[-232,GY-110,640]);

 // the advent calendar: today's door, then the ones missed, and never tomorrow's
 const CAL=[91,GY-EYE,215];await press('f','xm.advent',CAL);await paid('xm-advent',5);assert.deepEqual(Object.keys((await st()).advent),['5']);
 for(let i=0;i<4;i++)await press('f','xm.advent',CAL);await until(()=>Object.keys(Season.st('christmas99').advent).length===5);
 await press('f','xm.advent',CAL);assert.equal(Object.keys((await st()).advent).length,5,'no sixth door on the 5th');
 for(const x of [6,24,0,'1','__proto__',null])await page.evaluate(x=>Net.send({t:'seStep',e:'christmas99',o:'xm-advent',s:'open',x}),x);await page.waitForTimeout(500);assert.equal(Object.keys((await st()).advent).length,5,'the server refuses early doors');
 // the list: two presses = the second thing on it
 const LIST=[130,GY-EYE,220];await press('f','xm.list',LIST);await paid('xm-list',5);await page.waitForTimeout(400);await press('f','xm.list',LIST);await until(()=>Season.st('christmas99').wish==='board');
 await page.evaluate(()=>Net.send({t:'seStep',e:'christmas99',o:'xm-list',s:'wish',x:'pony'}));await page.waitForTimeout(400);assert.equal((await st()).wish,'board','only what is on the list');
 await shot('02-calendar');

 // a refresh changes nothing
 const before=await st();await page.reload({waitUntil:'domcontentloaded'});await until(()=>window.AccountGate?.allowed&&window.House?.live&&window.HouseRooms?.ready&&window.Christmas?.on&&!document.querySelector('.hs-loading,#houseEntry'));await ready();await page.waitForTimeout(1500);
 const after=await st();for(const k of ['obj','paid','steps','advent','wish'])assert.deepEqual(after[k],before[k],k+' survives a refresh');
 await page.evaluate(()=>House.buildRoom(House.ROOMS.lounge));await until(()=>Christmas.DEC.lounge?.parts['tree.star']?.visible&&Christmas.DEC.lounge.parts['sock.mine'].visible);assert(await page.evaluate(()=>House.THINGS['xm.piece.star'].at.hide),'the star is not in the box as well');log('refresh: ok');

 // Christmas Eve
 await clock('1999-12-24',18);await until(()=>Christmas.phase==='eve');
 for(const [id,x]of [['pie',-76],['milk',-61],['carrot',-45]])await carry('xm.snack.'+id,[-5,GY-EYE,185],[-150,GY-EYE,470],[-203,GY-27,452],'xm-plate',id);await paid('xm-plate',10);
 await aim([-140,GY-EYE,470],[-203,GY-28,452]);await shot('03-snack');

 // Christmas morning
 await clock('1999-12-25',8);await until(()=>Christmas.phase==='day');assert(!await page.evaluate(()=>Christmas.DEC.lounge.parts.box.visible),'the box has gone back in the loft');
 await aim([-120,GY-EYE,530],[-205,GY-20,615]);await shot('04-presents');
 for(const id of ['p1','p2','p3'])await press('f','xm.'+id,[-165,GY-EYE,515]);await press('f','xm.sockgift',[-150,GY-EYE,538]);await paid('xm-presents',20);await page.waitForTimeout(1500);
 assert.equal(await page.evaluate(()=>House.SPOTS['xm.p1'].label()),'A skateboard!','the ticked wish came true');
 await aim([-120,GY-EYE,530],[-205,GY-20,615]);await shot('05-unwrapped');
 for(const [id,eye]of [['c1',[-5,GY-EYE,35]],['c2',[-5,GY-EYE,185]],['c3',[-150,GY-EYE,150]],['c4',[40,GY-EYE,150]]]){await press('f','xm.'+id,eye);await page.waitForTimeout(700);if(id==='c1')await page.screenshot({path:shots+'06-cracker.png'});}await paid('xm-crackers',10);
 await until(()=>{const h=Christmas._.HATS;return Object.values(h).some(x=>x.kind.startsWith('crown'))});

 // Boxing Day
 await clock('1999-12-26',11);await until(()=>Christmas.phase==='tail');const W={w1:[-150,GY-EYE,490],w2:[-150,GY-EYE,500],w3:[80,GY-EYE,500],w4:[30,GY-EYE,420],w5:[120,GY-EYE,520]};
 for(const id in W)await carry('xm.paper.'+id,W[id],[110,GY-EYE,30],[170,GY-60,20],'xm-tidy',id);await paid('xm-tidy',5);
 assert.equal(Object.values((await st()).paid).reduce((a,b)=>a+b,0),85,'the whole of Christmas pays 85');
 // everything sent again pays nothing
 await page.evaluate(()=>{for(const o of SeasonCat.byId.christmas99.objectives)for(const s of o.steps)Net.send({t:'seStep',e:'christmas99',o:o.id,s,x:1})});await page.waitForTimeout(900);assert.equal(Object.values((await st()).paid).reduce((a,b)=>a+b,0),85,'nothing pays twice');

 // and then it's over
 await clock('1999-01-02',12);await until(()=>!Christmas.on);assert(await page.evaluate(()=>Object.values(Christmas.DEC).every(d=>!d.group.visible)&&!Object.keys(House.THINGS).some(k=>k.startsWith('xm.'))&&!Object.keys(House.SPOTS).some(k=>k.startsWith('xm.'))&&!Object.keys(House.SNAPS).some(k=>k.startsWith('xm.'))),'all put away');
 assert.deepEqual(await page.evaluate(()=>[House.ROOMS.lounge.plant.position.z,House.ROOMS.kitchen.tableProps.visible]),[660,true],'plant and table back to normal');
 await clock('1999-12-27',12);await until(()=>window.Christmas.on&&!!House.SPOTS['xm.tree']);assert(await page.evaluate(()=>Christmas.DEC.lounge.parts['tree.star'].visible),'and it comes back');
 assert.deepEqual(errors,[]);log('events-christmas: PASS');
}catch(e){failed=e;try{await page.screenshot({path:shots+'FAIL.png'})}catch{}log('state',JSON.stringify(await st().catch(()=>0)))}finally{await f.browser.close()}
if(failed)throw failed;
