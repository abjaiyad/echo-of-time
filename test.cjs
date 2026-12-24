const Lab=require('./dist/engine.js'),assert=require('node:assert/strict');
let l;
function move(x,y,n){for(let i=0;i<n;i++)l.step(x,y)}
const wait=n=>move(0,0,n),right=n=>move(1,0,n);
for(let i=0;i<3;i++){
 l=new Lab(i);
 if(!i){move(0,-1,54);l.rewind();right(90);assert(l.open);move(0,-1,46);right(100);move(0,1,46);right(100)}
 else{
 for(let s of [-1,1]){
 move(0,s,55);if(i===2&&s>0)wait(130);right(i===1?87:140);
 assert.equal(l.p.mask,s<0?1:2);assert(!l.open);l.rewind()
 }
 if(i===1)right(193);
 else{move(0,1,55);wait(130);right(140);right(53);move(0,-1,55)}
 console.log(i,l.p,l.t,l.dead);assert(l.open);right(80)
 }
 assert(l.win);console.log(l.map.name,'won',l.t)
}
l=new Lab(2);move(0,1,55);right(100);assert(l.dead);let n=l.t;l.rewind();assert(l.sample(l.echoes[0],n-1));assert(!l.sample(l.echoes[0],n));
l=new Lab();right(300);assert.equal(l.p.x,493);wait(1500);assert.equal(l.t,1800);l.rewind();assert.equal(l.echoes[0].samples.length,1800);
for(let i=1;i<=6;i++){right(i);l.rewind()}
assert.equal(l.echoes.length,5);assert.equal(l.echoes[0].samples.length,2);l.undo();assert.equal(l.echoes.length,4);
console.log('collision, timeout, destruction, cap and undo passed')
