// One sample per 1/60 second. A sample stores exact coordinates, pose and contact mask.
const levels=[
 {name:'Awakening',pads:[[135,110]],walls:[[260,36,88,178],[260,326,88,178],[508,202,132,136]],lasers:[]},
 {name:'Synchronization',pads:[[396,110],[396,430],[700,270]],walls:[[230,155,224,64],[230,321,224,64],[550,36,68,156],[550,348,68,156]],lasers:[]},
 {name:'Temporal Paradox',pads:[[556,105],[556,435],[715,270]],walls:[[208,166,415,54],[208,320,415,54],[414,220,70,100]],lasers:[[365,36,166,0],[365,374,504,120],[660,36,504,60]]}
];
const fork={anchors:[[222,105],[222,435]],gates:[[360,36,44,144],[360,360,44,144]],walls:[[360,180,44,180]],lasers:[]};
levels.push(
 {...fork,name:'Quantum Anchor',pads:[[699,270]],walls:[...fork.walls,[525,175,62,190]],lasers:[[495,360,504,0]]},
 {name:'Frozen Memories',freeze:[342,270],pads:[[342,105],[711,435]],walls:[[210,165,270,45],[210,330,270,45],[610,36,52,234]],lasers:[]},
 {...fork,name:'Fractured Reality',zones:[[324,36,160,144],[324,360,160,144]],pads:[[681,105],[681,435]],walls:[...fork.walls,[492,230,142,80]]},
 {name:'Five Timelines',pads:[[135,105],[135,435],[540,105],[540,435],[720,270]],walls:[[240,165,334,46],[240,329,334,46]],lasers:[[378,36,165,0],[378,375,504,120]],pulses:[600,1200,1680]},
 {...fork,name:'The Last Second',zones:[[324,36,160,144],[324,360,160,144]],freeze:[534,270],pads:[[651,105],[651,435],[720,270]],pulses:[1740]}
);
const memories=[[423,435],[690,104],[120,438],[543,106],[104,435],[520,270],[705,105],[125,107]];
memories[5]=[552,387];
levels.forEach((m,i)=>{m.memory=memories[i];m.par=[18,28,43,25,26,37,56,64][i];m.budget=[1,2,2,1,1,2,4,3][i]});
function daily(seed){
 let n=0;for(const a of String(seed))n=(Math.imul(n,31)+a.charCodeAt(0))>>>0;
 let index=[1,2,4,6][n%4],m=levels[index],flip=!!(n&4),shift=((n>>3)&3)*60;
 const point=([x,y])=>[x,flip?540-y:y];
 return {index,map:{...m,freeze:m.freeze&&point(m.freeze),pads:m.pads.map(point),memory:point(m.memory),
 walls:m.walls.map(([x,y,w,h])=>[x,flip?540-y-h:y,w,h]),
 lasers:m.lasers.map(([x,y,b,s])=>[x,flip?540-b:y,flip?540-y:b,(s+shift)%240])}}
}
function near(p,[x,y],r=43){return Math.hypot(p.x-x,p.y-y)<=r}
function beam(t,i){return (t+i[3])%240<120}
class Lab{
 constructor(index=0,map=levels[index]){
  this.index=index;this.map=map;this.echoes=[];this.anchor=-1;this.pending=-1;
  this.timelines=0;this.ticks=0;this.created=0;this.collected=false;this.reset()
 }
 reset(){
  this.timelines++;this.selected=0;this.danger=0;this.events=[];this.reason='';this.used=false;
  for(const e of this.echoes)e.stops=[];
  this.t=0;this.track=[];this.p={x:135,y:270,a:0,stride:0,mask:0};this.mask=0;this.latch=false;this.dead=false;this.win=false
 }
 get blocks(){return (this.map.gates||[]).filter((_,i)=>i!==this.anchor)}
 get socket(){return this.map.anchors?.findIndex(a=>near(this.p,a))??-1}
 get terminal(){return this.map.freeze&&near(this.p,this.map.freeze)}
 act(){
  if(this.dead||this.win||!this.t)return;
  if(this.socket>=0){this.pending=this.socket;return 'anchor'}
  const e=this.echoes[this.selected];
  if(!this.terminal||!e)return;
  if(this.cold(e)){e.stops.at(-1).end=this.t;return 'release'}
  if(this.used||!this.sample(e))return;
  this.used=true;e.stops.push({start:this.t,end:this.t+480});return 'freeze'
 }
 cold(e,k=this.t-1){return e?.stops.find(s=>k>=s.start&&k<s.end)?.end-k||0}
 cursor(e,k){return k-e.stops.reduce((sum,s)=>sum+Math.max(0,Math.min(k+1,s.end)-s.start),0)}
 rewind(){
  if(!this.t)return;
  if(this.pending>=0){this.anchor=this.pending;this.pending=-1}
  this.created++;this.echoes.push({samples:this.track,dead:this.dead});
  if(this.echoes.length>5)this.echoes.shift();
  this.reset()
 }
 undo(){if(this.echoes.length){this.pending=-1;this.echoes.pop();this.reset()}}
 sample(e,k=this.t-1){k=this.cursor(e,k);return k<0?null:e.samples[k]||(!e.dead?e.samples.at(-1):null)}
 step(dx,dy){
  if(this.win||this.dead||this.t>=1800)return;
  const p=this.p,m=this.map,n=Math.hypot(dx,dy),speed=3/Math.max(1,n);
  if(n)p.a=Math.atan2(dy,dx);
  const ox=p.x,oy=p.y;
  for(const axis of ['x','y']){
   let d=(axis==='x'?dx:dy)*speed;
   p[axis]+=d;
   for(const [x,y,w,h] of [...m.walls,...this.blocks,[0,0,960,36],[0,504,960,36],[0,0,36,540],[924,0,36,540],[810,36,46,176],[810,328,46,176],...this.open?[]:[[810,212,46,116]]]){
    if(p.x>x-15&&p.x<x+w+15&&p.y>y-15&&p.y<y+h+15){
     p[axis]=axis==='x'?(d>0?x-15:x+w+15):(d>0?y-15:y+h+15)
    }
   }
  }
  p.stride+=Math.hypot(p.x-ox,p.y-oy);
  this.dead=m.lasers.some(l=>beam(this.t,l)&&Math.abs(p.x-l[0])<=17&&p.y>=l[1]&&p.y<=l[2]);
  p.mask=m.pads.reduce((v,[x,y],i)=>v|(Math.hypot(x-p.x,y-p.y)<=36?1<<i:0),0);
  this.track.push({...p});this.t++;
  this.mask=this.echoes.reduce((v,e)=>v|(this.sample(e)?.mask||0),p.mask);
  this.ticks++;
  if(near(p,m.memory,28))this.collected=true;
  if(this.dead)this.reason='Laser strike';
  const overlap=m.zones?.some(([x,y,w,h])=>{
   const inside=v=>v&&v.x>=x&&v.x<=x+w&&v.y>=y&&v.y<=y+h;
   return inside(p)&&this.echoes.some(e=>inside(this.sample(e)))
  });
  this.danger=overlap?this.danger+1:0;
  if(this.danger>=45){this.dead=true;this.reason='Paradox'}
  if(this.dead)return;
  const all=this.mask===(1<<m.pads.length)-1;
  const iceOK=!m.freeze||this.echoes.some(e=>this.cold(e)&&(this.sample(e)?.mask&1));
  const pulse=!m.pulses||m.pulses.includes(this.t);
  if(this.index===0){if(p.x>=795&&this.open)this.latch=true}
  else if(all&&iceOK&&pulse&&(!m.anchors||this.anchor>=0))this.latch=true;
  this.win=this.index===7?this.latch:p.x>=885

 }
 get open(){return this.latch||(!this.index&&!!this.mask)}
}
Lab.daily=daily;Lab.levels=levels;
if(typeof module!=='undefined')module.exports=Lab
