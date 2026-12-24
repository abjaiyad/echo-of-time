const Lab=require('./dist/engine.js'),ok=require('node:assert/strict');
function solve(i,map=Lab.levels[i]){
 const l=new Lab(i,map),step=(dx=0,dy=0)=>{l.step(dx,dy);ok(!l.dead&&l.t<1800,[map.name,l.t,l.reason,l.p.x,l.p.y].join(' '))};
 function until(t){while(l.t<t&&!l.win)step()}
 function to(x,y){
  for(let a of ['x','y']){
   let v=a==='x'?x:y;
   while(Math.abs(l.p[a]-v)>1.5&&!l.win){
    const before=l.p[a],d=Math.sign(v-before);step(a==='x'?d:0,a==='y'?d:0);ok(l.p[a]!==before,[map.name,a,v,l.p.x,l.p.y])
   }
  }
 }
 function lane(y,x){
  to(135,y);
  for(const [a,b,h,s] of map.lasers.filter(r=>y>=r[1]&&y<=r[2]&&r[0]<x)){
   to(a-30,y);while((l.t+s)%240<120||(l.t+s)%240>215)step()
  }
  to(x,y)
 }
 let P=map.pads;
 if(map.anchors){to(135,105);to(222,105);ok.equal(l.act(),'anchor');ok.equal(l.anchor,-1);l.rewind();ok.equal(l.anchor,0)}
 if(i===3){lane(105,699);to(699,270)}
 if([1,2,6].includes(i)){
  for(const [x,y] of P.slice(0,-1)){lane(y,x);ok(!l.open);l.rewind()}
  if(i===2){lane(P[0][1],715);to(715,270)}else to(...P.at(-1));
  if(i===6)until(600)
 }
 if(i===4){
  lane(P[0][1],342);l.rewind();to(342,270);until(150);ok.equal(l.act(),'freeze');
  to(537,270);to(537,P[1][1]);to(...P[1]);to(711,270)
 }
 if(i===5||i===7){
  lane(105,P[0][0]);l.rewind();until(100);lane(105,P[0][0]);to(...P[1]);
  if(i===7){
   l.rewind();until(210);lane(105,534);to(534,270);until(1440);
   l.selected=1;ok.equal(l.act(),'freeze');to(720,270);until(1739);ok(!l.win);step()
  }else to(681,270)
 }
 ok(l.open);if(i!==7)to(888,270);ok(l.win);ok(l.created<=map.budget);ok(l.ticks<=map.par*60);
 return [map.name,l.created,l.ticks/60]
}
for(let i=1;i<8;i++)console.log(...solve(i));
const variants=new Set();
for(let i=0;i<366;i++){
 const s='2187-'+i,a=Lab.daily(s);ok.deepEqual(a,Lab.daily(s));let key=JSON.stringify(a);
 if(!variants.has(key)){solve(a.index,a.map);variants.add(key)}
}
console.log(variants.size,'verified daily layouts');
let f=new Lab(4);for(let i=0;i<120;i++)f.step(1,0);f.rewind();for(let i=0;i<69;i++)f.step(1,0);
let e=f.echoes[0],pos=f.sample(e);ok.equal(f.act(),'freeze');for(let i=0;i<480;i++){f.step(0,0);ok.equal(f.sample(e),pos)}
f.step(0,0);ok.equal(f.sample(e).x,pos.x+3);ok(!f.cold(e));
f.reset();for(let i=0;i<69;i++)f.step(1,0);f.act();f.step(0,0);ok.equal(f.act(),'release');f.step(0,0);ok(!f.cold(e));
let l=new Lab(5);function pass(n){for(let j=0;j<55;j++)l.step(0,-1);for(let j=0;j<n;j++)l.step(1,0)}
pass(29);l.act();l.rewind();pass(150);l.rewind();pass(90);ok(l.danger&&!l.dead);for(let j=0;j<50;j++)l.step(1,0);ok(l.dead&&l.reason==='Paradox');l.rewind();ok(!l.dead&&!l.danger);l.undo();ok.equal(l.anchor,0);
console.log('freeze, resume, paradox, warning, persistent anchor OK')
for(let i=0;i<32;i++){
 const s=String.fromCharCode(65+i);
 const a=Lab.daily(s);ok(variants.has(JSON.stringify(a)))
}
const alt=new Lab(3);
for(let i=0;i<55;i++)alt.step(0,1);
for(let i=0;i<29;i++)alt.step(1,0);
ok.equal(alt.act(),'anchor');alt.rewind();ok.equal(alt.anchor,1);ok.equal(alt.blocks[0][1],36);
const first=new Lab(0);for(let i=0;i<54;i++)first.step(0,-1);first.rewind();
for(let k=0;k<1800;k++){first.step(0,0);ok.equal(first.sample(first.echoes[0]),first.echoes[0].samples[Math.min(k,53)])}
ok(first.open);
console.log('All 32 daily selectors, lower gate, replay and hold verified')
