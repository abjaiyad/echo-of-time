// Presentation and run accounting. No input or game clock is advanced by the film.
const mint='#73ffc0',touchMode=()=>matchMedia('(any-pointer:coarse),(max-width:750px)').matches;
const rewLength=()=>save.reduce?.22:.62;
let finale=null,run;
function beginRun(){
 run={levels:0,stars:0,memories:0,echoes:0,timelines:0,retry:0}
}
beginRun();
function bankAttempt(l){
 run.echoes+=l.created;run.timelines+=l.timelines;run.retry+=l.ticks
}
function award(l,n){
 bankAttempt(l);total+=run.retry;run.retry=0;
 run.levels++;run.stars+=n;run.memories+=Number(l.collected)
}
function cleanSave(defaults,obj){
 if(!obj||typeof obj!=='object')return defaults;
 const good=n=>Number.isSafeInteger(n)&&n>=0;
 for(const field of ['music','fx'])if(Number.isFinite(obj[field]))defaults[field]=Math.max(0,Math.min(1,obj[field]));
 for(const field of ['reduce','contrast','daily','muted'])if(typeof obj[field]==='boolean')defaults[field]=obj[field];
 if(good(obj.race))defaults.race=obj.race;
 for(let i=0;i<8;i++){
  const b=obj.best?.[i];
  if(b&&good(b.time)&&good(b.echo)&&good(b.stars)&&b.stars<=3)defaults.best[i]={time:b.time,echo:b.echo,stars:b.stars};
  if(obj.mem?.[i]===true)defaults.mem[i]=true
 }
 for(const key of Object.keys(obj))if(/^d:[a-z0-9-]{1,24}$/i.test(key)&&good(obj[key]))defaults[key]=obj[key];
 return defaults
}
function stopCues(){for(const a of [...cues,click,reverse,allySound])a.pause()}
function newAlly(){
 const l=lab;l.previous=0;l.hit=[];l.spawn=l.ticks;l.allyUntil=0;wasOpen=false;
 if(l.created===1){
  play(allySound);l.allyUntil=l.ticks+180;
 }
}
function spawnLight(l,k){
 const age=l.ticks-l.spawn;
 if(!l.index&&!l.echoes.length&&!l.p.mask&&!rew){
  let y=111;
  for(let j=0;j<3;j++){
   let v=y+62+j*22-(save.reduce?0:(l.t%60)/4);
   if(v<l.p.y-30)txt(135,v,'⌃',ice,22)
  }
 }
 if(!l.echoes.length||rew||age>88||age<0)return;
 const e=l.echoes.at(-1),v=l.sample(e,k);
 if(!v)return;
 c.save();
 c.globalAlpha=Math.max(0,1-age/88);
 if(!save.reduce){
  ring(v.x,v.y,22+age*.62,violet,3);
  for(let j=0;j<18;j++){
   const a=j*2.4,r=20+age*(.6+j%3*.45);
   box(v.x+r*Math.cos(a),v.y+r*Math.sin(a),3,3,violet)
  }
 }
 // Highlight the recorded route even while both selves share the spawn point.
 c.lineWidth=3;c.strokeStyle=violet;c.setLineDash([5,7]);c.beginPath();
 for(let i=0;i<e.samples.length;i+=4)c.lineTo(e.samples[i].x,e.samples[i].y);
 c.stroke();c.setLineDash([]);
 if(Math.hypot(v.x-l.p.x,v.y-l.p.y)<38)txt(v.x+45,v.y+8,'◆'+l.echoes.length,violet,17);
 c.restore()
}
function reverseLight(l,k){
 const p=l.track[k]||l.p,f=rew/rewLength();
 c.save();c.globalAlpha=Math.sin(Math.PI*f)*.85;
 for(let i=0;i<35;i++){
  const a=i*2.399+f*.55,r=f*(96+i%7*28);
  box(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r,3+f*9,2,i%2?ice:violet)
 }
 ring(p.x,p.y,24+f*190,ice,3);
 for(let i=-3;i<=3;i++){
  const y=Math.round(p.y+i*14),scale=c.canvas.width/960;
  if(y>0&&y<534)c.drawImage(c.canvas,0,y*scale,c.canvas.width,5*scale,Math.sin(f*13+i)*10,y,960,5)
 }
 c.restore()
}
function connection(from,to,t,col){
 const [x,y]=from,[a,b]=to;
 c.save();c.strokeStyle=col;c.lineWidth=2;c.globalAlpha=.68;c.setLineDash([5,7]);c.lineDashOffset=-t*35;
 c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();c.restore()
}
function film(now){
 const l=lab,s=save.reduce?1:Math.min(1,(now-finale.start)/3150);
 render(save.reduce?0:s*1.4);
 c.save();
 // A single light travels from each actual Echo to the reactor, including the anchor.
 const [x,y]=l.map.pads[2];
 for(const e of l.echoes){
  const v=l.sample(e);if(!v)continue;
  connection([v.x,v.y],[x,y],s*4,violet);
  const k=Math.min(1,s*1.9);
  glow(v.x+(x-v.x)*k,v.y+(y-v.y)*k,46,'#bc8effdd')
 }
 const a=Math.max(0,(s-.42)/.58);
 c.globalAlpha=a;
 box(0,0,960,540,'#04202870');glow(x,y,330,'#61ffc2aa');
 for(const [u,v] of l.map.pads)ring(u,v,38,mint,3);
 for(const [u,v,w,h] of l.map.zones)box(u,v,w,h,'#16484ac9');
 ring(x,y,70,mint,4);ring(x,y,83,mint,2);
 if(!save.reduce){c.globalAlpha=Math.sin(a*Math.PI)*.7;ring(x,y,80+720*a,mint,4)}
 c.globalAlpha=1;box(270,420,420,48,'#031723ef');txt(480,451,s<.55?'SYNCHRONIZING ECHOES':'✓  CHRONOS LABS   /   STABLE',s<.55?violet:mint,19);
 c.restore();
 if(s===1&&now-finale.start>=(save.reduce?600:3150))closeFilm()
}
function closeFilm(){
 if(!finale)return;
 const show=finale.show;finale=null;$('skip').hidden=true;$('game').classList.remove('restoring');show()
}
$('skip').onclick=closeFilm;
function metric(label,value){return '<div><b>'+value+'</b><small>'+label+'</small></div>'}
function results(l,n,previous,oldRace){
 const i=l.index,end=i===7,improved=!previous||l.ticks<previous.time;
 const label=seed?'SEED / '+seed:racing?'SPEEDRUN · '+secs(total):'CHAMBER 0'+(i+1)+' / CLEAR';
 const summary='Echo of Time · '+(seed?'Seed '+seed:racing?'Speedrun':'Campaign')+' · '+(seed?l.map.name:run.levels+'/8 chambers')+' · '+run.stars+' stars · '+run.echoes+' Echoes · '+secs(total)+' · '+location.origin+location.pathname+(seed?'?seed='+encodeURIComponent(seed):'');
 const efforts=[l.ticks>l.map.par*60?'Finish in '+l.map.par+'s':'',l.created>l.map.budget?'Use at most '+l.map.budget+' Echo'+(l.map.budget===1?'':'es'):'',!l.collected?'Find ◇':''].filter(Boolean);
 let content=end?'<blockquote>Time was never your enemy. You just needed yourself.</blockquote><small>THIS RUN</small><div class="metrics">'+
  metric('Timelines',run.timelines)+metric('Echoes used',run.echoes)+metric('Levels',run.levels+'/8')+metric('Stars',run.stars+'/'+run.levels*3)+metric('Memories',run.memories+'/'+run.levels)+metric('Active time',secs(total))+'</div>'+
  (racing?'<div class="record">'+(!oldRace||total<oldRace?'New speedrun best':'Best run · '+secs(save.race))+'</div>':''):
  '<div class="rating">'+stars(n)+'</div><div class="metrics">'+metric('Active time',secs(l.ticks))+metric('Echoes',l.created)+metric('Memory',l.collected?'✓':'—')+'</div>'+
  '<div class="record">'+(improved?'New best time':'Best time · '+secs(previous.time))+'</div>'+
  (efforts.length?'<div class="sub">'+efforts.join(' · ')+'</div>':'')+
  (seed?'':'<hr><small>NEXT / '+levels[i+1].name+'</small><div>'+lines[i+1]+'</div>');
 content+='<div class="pair"><button id="again">Retry level</button><button id="copyRun">Copy result</button></div>';
 if(end)content+='<div class="pair"><button id="runNow">Speedrun</button><button id="shiftNow">Daily</button></div>';
 if(!local)content+='<p class="sub">Browser storage unavailable. This result is temporary.</p>';
 modal(label,end?'Reactor restored':l.map.name,content,end?'Choose a chamber':seed?'Retry challenge':'Next chamber',()=>{
  if(end){home();records()}else if(seed)launch(i,false,seed);else start(i+1)
 });
 $('panel').className='results';
 $('again').hidden=racing&&!end||!!seed;
 $('again').onclick=()=>launch(i,false,seed);
 $('copyRun').onclick=async function(){
  try{await navigator.clipboard.writeText(summary);this.textContent='Copied'}
  catch{const el=document.createElement('textarea');el.readOnly=true;el.value=summary;this.replaceWith(el);el.select()}
 };
 if(end){$('runNow').onclick=()=>launch(0,true);$('shiftNow').onclick=()=>{home();challenge(day())}}
}
