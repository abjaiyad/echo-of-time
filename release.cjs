// Deterministic integration checks. Stub only browser surfaces, never Lab, controls or scoring.
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const files=['engine','game','edition','phase'].map(s=>fs.readFileSync('dist/'+s+'.js','utf8')).join('\n');
function sandbox(input,deny=false){
 const noop=()=>{},el={},clips=[];
 const get=id=>el[id]??={id,hidden:false,style:{},firstChild:{style:{}},classList:{add:noop,remove:noop,toggle:noop},
 setPointerCapture:noop,getBoundingClientRect:()=>({left:0,top:0,width:100,height:100}),getContext:()=>({canvas:{width:1440}}),setAttribute:noop,
 animate:noop,addEventListener:noop,showModal(){this.open=true},close(){this.open=false},click(){if(!this.disabled)this.onclick?.()}};
 class Audio{constructor(){this.played=0;clips.push(this)}play(){this.played++;return Promise.resolve()}pause(){}}
 const env={Audio,clips,assert,document:{body:get('body'),getElementById:get},location:{origin:'https://example.invalid',pathname:'/',search:''},URLSearchParams,
 localStorage:{getItem(){if(deny)throw Error();return input},setItem(k,v){if(deny)throw Error();input=v}},
 performance:{now:()=>0},innerWidth:1300,innerHeight:900,addEventListener:noop,requestAnimationFrame:noop,matchMedia:()=>({matches:false})};
 vm.createContext(env);vm.runInContext(files,env);
 return s=>vm.runInContext(s,env)
}
const legacy=JSON.stringify({best:{0:{stars:2,time:499,echo:1}},music:.24,fx:.35,mem:{1:true},daily:true,race:8500,'d:2187':600});
let check=sandbox(legacy);
check(`
assert.equal(save.best[0].time,499);assert(save.mem[1]&&save.daily);assert.equal(save.race,8500);assert.equal(save['d:2187'],600);
assert(clips.every(a=>!a.played));launch(0);assert.equal(music.played,1);assert.equal(music.volume,.24*.78);
$('sound').click();assert(clips.every(a=>a.muted));$('sound').click();assert(clips.every(a=>!a.muted));
const down={pointerId:1,pointerType:'touch',clientX:50,clientY:19};
stick.onpointerdown(down);advance(905);stick.onlostpointercapture();assert.equal(lab.p.mask,1);
$('reset').click();advance(1580);assert.equal(lab.echoes.length,1);assert.equal(allySound.played,1);
advance(2570);assert(lab.open);assert.equal(lab.p.y,270);$('undo').click();assert.equal(lab.echoes.length,0);
assert.equal(lab.timelines,3);$('restart').click();assert.equal(lab.created,0);assert.equal(run.timelines,3);
advance(30025);assert.equal(lab.t,1800);assert(rew);advance(31000);assert.equal(lab.echoes.length,1);
assert.equal(lab.echoes[0].samples.length,1800);
`);
for(const t of [30,60,90,120,144]){
 let r=sandbox(null);
 r(`launch(1);keys.d=true;for(let j=1;j<=${t}*2;j++)advance(j*1000/${t}+.01);assert.equal(lab.t,120);assert.equal(lab.p.x,495)`)
}
sandbox('{"music":999,"best":null,"mem":"bad","fx":-1}')('assert.equal(save.music,1);assert.equal(save.fx,0);assert(!save.best[1]);launch(2)');
sandbox('{invalid')('launch(0);assert.equal(lab.index,0)');
sandbox(null,true)('assert(!local);launch(7);persist();assert(!local)');
const route=fs.readFileSync('challenge.cjs','utf8').split('function solve')[1].split('for(let i=1;i<8')[0].replace("return [map.name,l.created,l.ticks/60]","return l");
sandbox(null)(`const ok=assert;function solve${route}
launch(7);lab=solve(7);finish();assert(finale);closeFilm();assert.equal(run.levels,1);assert.equal(run.timelines,4);assert.equal(run.echoes,3);assert($('copy').innerHTML.includes("1/8"));assert($('copy').innerHTML.includes('Time was never your enemy. You just needed yourself.'));
$('runNow').click();assert(racing&&lab.index===0);assert.equal(run.levels,0);
`);
console.log('Legacy records, blocked storage, corrupt saves, audio dispatch, simulated touch, undo, timeout, frame rates, final skip and direct-entry results passed')
