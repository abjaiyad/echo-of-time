// Run the real result and persistence functions against solved level states.
// This checks record accounting independently of rendering and browser input.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict'),Lab=require('./dist/engine.js');
const store={},el={},noop=()=>{};
let ui={performance,clip:()=>({pause:noop,play:async()=>{}}),clear:noop,music:{pause:noop},Lab,levels:Lab.levels,matchMedia:()=>({matches:false}),document:{body:{classList:{toggle:noop}}},location:{search:''},URLSearchParams,
 Audio:class{pause(){}play(){return Promise.resolve()}},enabled:true,frame:noop,requestAnimationFrame:noop,modal:noop,$:id=>el[id]??={classList:{add:noop,remove:noop},addEventListener:noop},
 localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v},assert,ok:assert};
vm.createContext(ui);
const code=fs.readFileSync('dist/edition.js','utf8')+'\n'+fs.readFileSync('dist/phase.js','utf8'),routes=fs.readFileSync('challenge.cjs','utf8');
const solve=routes.slice(routes.indexOf('function solve'),routes.indexOf('for(let i=1;i<8')).replace('return [map.name,l.created,l.ticks/60]','return l');
vm.runInContext(code+'\n'+solve+`
let lab=new Lab(),playing=true;
for(const [x,y,n] of [[0,-1,54],[1,0,90],[0,-1,46],[1,0,100],[0,1,46],[1,0,100]]){
 for(let j=0;j<n;j++)lab.step(x,y);
 if(n===54)lab.rewind();
}
assert(lab.win);racing=true;finish();
for(let i=1;i<8;i++){lab=solve(i);finish()}
assert.equal(Object.keys(save.best).length,8);assert.equal(total,save.race);
const prev=save.race;total=0;racing=false;seed='TEST';lab=solve(1);finish();
assert(save.daily);assert.equal(save['d:TEST'],lab.ticks);assert.equal(prev,save.race);
save.reduce=true;save.fx=.23;persist()
`,ui);
let s=JSON.parse(Object.values(store)[0]);
assert(s.reduce&&s.fx===.23&&s.best[7].echo===3);console.log('Speedrun subtotal, 8 results, settings and daily saves passed',s.race/60);
