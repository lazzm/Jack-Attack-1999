// Christmas art review: photographs the dressed house on a throwaway localhost server with the owner's 1999 clock.
//   node xmas-art.mjs http://localhost:PORT [--date=1999-12-22] [--hour=17] [--out=dir] [--only=lounge,hall] [--done] [--phone]
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {roomFixture} from './room-fixture.mjs';
import {bonfireLogin} from './bonfire-login.mjs';
const base=process.argv[2]||'http://localhost:18095',arg=(k,d)=>{const a=process.argv.find(x=>x.startsWith('--'+k+'='));return a?a.slice(k.length+3):d};
const date=arg('date','1999-12-22'),hour=+arg('hour','17'),only=arg('only',''),done=process.argv.includes('--done'),phone=process.argv.includes('--phone'),password='Throwaway-1999';
const out=arg('out',new URL('./shots/xmas/',import.meta.url).pathname).replace(/\/?$/,'/');await mkdir(out,{recursive:true});
await fetch(base+'/admin/register',{method:'POST',headers:{'X-Admin-Token':'testtoken','Content-Type':'application/json'},body:JSON.stringify({name:'Jack',pass:password})});
const f=await roomFixture(base,{account:'Jack',password,signup:false,hour:null,tier:'high',resume:true,opening:true,touch:phone,width:phone?390:1366,height:phone?844:860,storageState:await bonfireLogin(base,password)});
const {page,until,view,errors}=f,GY=353,EY=GY-150;
const VIEWS={
 lounge:[[150,EY,330],[-200,GY-90,640],'G'], lounge2:[[-250,EY,330],[120,GY-90,670],'G'], fireplace:[[-90,EY,500],[-280,GY-100,500],'G'], window:[[-60,EY,340],[-60,GY-110,700],'G'],loungeback:[[-60,EY,660],[-60,GY-110,307],'G'],
 tree:[[-40,EY+10,520],[-210,GY-100,650],'G'],
 hall:[[300,EY,560],[300,GY-90,700],'G'], hallback:[[300,EY,660],[230,GY-110,70],'G'], stairs:[[260,EY,600],[390,GY-150,300],'G'],
 kitchen:[[150,EY,260],[-100,GY-100,-100],'G'], kitchen2:[[-240,EY,-60],[120,GY-90,260],'G'],
 front:[[250,EY,1250],[150,GY-190,700],'G'], door:[[300,EY,900],[300,GY-110,700],'G'],
 advent:[[100,GY-150,215],[112,GY-150,294],'G'],calendar:[[91,GY-150,258],[91,GY-151,294],'G'],treeclose:[[-165,GY-120,590],[-236,GY-95,642],'G'],treetop:[[-150,GY-150,560],[-236,GY-150,642],'G'],stockings:[[-165,GY-120,547],[-232,GY-95,547],'G'],garden:[[-60,EY,-230],[-329,GY-150,-640],'G'],dinner:[[60,EY,190],[-60,GY-78,110],'G'],crackers:[[-10,GY-130,175],[-55,GY-80,115],'G'],worktop:[[-120,EY,-40],[-150,GY-95,-130],'G'],worktop2:[[60,EY,-30],[60,GY-95,-130],'G'],box:[[-150,EY+20,530],[-190,GY-8,575],'G'],dadhat:[[60,GY-115,455],[136,GY-105,405],'G'],gifts:[[-110,EY,560],[-200,GY-8,620],'G'],stool:[[-140,GY-110,452],[-203,GY-26,452],'G'],bedwin:[[60,-50,130],[20,-150,-53],'U'],bedsill:[[172,-40,20],[172,-30,-52],'U'],landing:[[290,-70,660],[300,0,140],'U'], bedroom:[[40,-70,155],[-60,0,-50],'U'],bedroom2:[[-40,-70,-10],[80,0,230],'U'],
};
try{
 await until(()=>!!window.OwnerTools?.allowed);
 await page.evaluate(()=>{window.__r={};Net.on('ownerResult',m=>__r[m.rid]=m)});
 await page.evaluate(([date,hour])=>Net.send({t:'ownerAction',rid:'c1',action:'clock',date,hour}),[date,hour]);await until(()=>!!window.__r.c1);assert(await page.evaluate(()=>__r.c1.ok));
 for(const r of ['hall','lounge','kitchen','drive','landing'])await page.evaluate(r=>House.buildRoom(House.ROOMS[r]),r);
 await page.evaluate(()=>{House.Q.pinned=true;House.Q.adapt=0;window.Christmas?._?.sync()}); // (software rendering starts on the lowest rung: show what a real graphics card shows)
 // Let the house live for a moment first: a family member who has never ticked has no pose yet.
 await page.evaluate(()=>{House.setWalkFrom({x:20,y:203,z:400,lvl:'G',seat:0});House._.setMode('walk');House.dirty()});await page.waitForTimeout(6000);
 if(done)await page.evaluate(()=>{const e=SeasonCat.byId.christmas99,s=e&&Season.st(e.id);if(!s)return;Season.step=()=>{};for(const o of e.objectives){s.steps[o.id]=Object.fromEntries((o.steps||[]).map(k=>[k,1]));s.obj[o.id]={t:1}}Season.emit('state');window.Christmas?._?.sync()});
 for(const [n,[eye,target,level]]of Object.entries(VIEWS)){if(only&&!only.split(',').includes(n))continue;
  await view(eye,target,{level});await page.evaluate(()=>{window.HousePause?.close?.();House.hush()});await page.waitForTimeout(900);await page.screenshot({path:out+n+'.png'});
  console.log(n,await page.evaluate(()=>House.ren.info.render.calls+' draws '+House.ren.info.render.triangles+' tris'));}
 console.log('errors',JSON.stringify(errors));
}finally{await f.browser.close()}
