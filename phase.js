const gold='#ffcd64',symbols=['◆','●','▲','■','✦'],saveKey='chronos2187.v2';
const logs=[
 'I woke to the sound of my own footsteps. The experiment had failed.',
 'Three sets of fingerprints on the controls. Every one was mine.',
 'ORION warned me the containment field would last thirty seconds.',
 'I hid a door in the next thirty seconds, in case I needed a way back.',
 'I asked ORION to keep one moment safe. It chose the moment I hesitated.',
 'The override used my voice. Nobody forced me to say it.',
 'I started the experiment. I wanted one more second to stop the meltdown.',
 'This time, when I reach for the switch, four hands reach back.'
];
const lines=['Wake up. The experiment failed. Move up to A.','Two other selves can help. Record A, then B.','Red beams erase you. Wait for cyan.','One door can remember. Choose a gold socket.','I can hold one memory still. Record A.','Share the door. Never share the striped field.','Five heartbeats. One pulse.','You started the fracture. We can still save them.'];
const tips=[
 ['Stand on A, then rewind.','Go right between the walls. Circle the reactor above or below.'],
 ['Rewind on A, then repeat on B.','Go straight to C. Wait for both Echoes before leaving.'],
 ['Beams alternate every two seconds. Cross just after red fades.','Record A and B in separate loops. Use either outer lane to reach C.'],
 ['Stand in a gold socket, press Anchor, then rewind.','Pass through that door. Go around the barrier to A. The upper route avoids the laser.'],
 ['Rewind on A. Go to the snowflake terminal.','Select the Echo on A with Q and freeze it with E. Reach B in eight seconds.'],
 ['Anchor the upper door. Record A beyond it.','Wait two seconds at spawn. Follow your Echo through the empty field and hold B.'],
 ['Record A, B, C and D separately. Cross red beams only when they fade.','Stand on E when the timer shows 20, 10 or 2 seconds remaining.'],
 ['Anchor a door. Rewind on A, then on B. Delay each departure by two seconds to avoid overlaps.','At the terminal select the Echo on A. Freeze it with 5 seconds left. Hold C at 1.00s.']
];
let save={best:{},mem:{},music:.32,fx:.52,reduce:matchMedia('(prefers-reduced-motion: reduce)').matches,contrast:false},local=true;
try{cleanSave(save,JSON.parse(localStorage.getItem(saveKey)))}catch{local=false}
function persist(){try{localStorage.setItem(saveKey,JSON.stringify(save))}catch{local=false}}
function theme(){document.body.classList.toggle('still',save.reduce);document.body.classList.toggle('contrast',save.contrast)}
theme();
let racing=false,total=0,seed='',depth=0,note='',expiry=0,wasOpen=false,seen=false;
const cues=Array.from({length:6},(_,i)=>clip('cue'+i+'.mp3'));
function cue(i){let a=cues[i];if(!enabled)return;a.volume=i>=4?save.music:save.fx*[1,.23,.7,.52][i];a.currentTime=0;a.play().catch(()=>{})}
const oldMute=$('sound').onclick;
$('sound').onclick=()=>{oldMute();[...cues,allySound].forEach(a=>a.muted=!enabled);save.muted=!enabled;$('sound').setAttribute('aria-pressed',String(!enabled));persist()};
if(save.muted)$('sound').click();
function resume(){clear();playing=true;last=performance.now();play(music)}
function setup(){
 stopCues();lab.hit=[];lab.spawn=-100;lab.allyUntil=0;$('ally').hidden=true;last=performance.now();depth=0;seen=wasOpen=false;expiry=0;
 $('pick').hidden=!lab.map.freeze;$('use').hidden=!(lab.map.freeze||lab.map.anchors);
 $('board').classList.toggle('enter',!save.reduce);
 if(!save.reduce)$('board').animate([{opacity:.35,transform:'scale(.93)'},{opacity:1,transform:'scale(1)'}],{duration:480});
}
function announce(str,n=135){note=str;expiry=lab.ticks+n}
function signals(){
 const changed=lab.mask&~(lab.previous||0);
 if(changed)lab.map.pads.forEach((_,i)=>{if(changed&1<<i)lab.hit[i]=lab.t});
 lab.previous=lab.mask;
 if(lab.collected&&!seen){
  seen=true;play(click);announce('◇ '+logs[lab.index],205);
  if(!seed){save.mem[lab.index]=true;persist()}
 }
 if(lab.danger===1)cue(1);
 if(lab.open&&!wasOpen){
  lab.unlocked=lab.t;
  if(!save.reduce)$('board').animate([{transform:'scale(.989)'},{transform:'scale(1)'}],{duration:350});
  if(lab.index===7)cue(3)
 }
 wasOpen=lab.open
}
$('use').onclick=()=>{
 if(!playing||rew)return;
 const a=lab.act();
 if(a){cue(a==='anchor'?0:2);announce(a==='anchor'?'Door selected. Rewind to anchor it.':a==='freeze'?'Frozen for 8s. Move now.':'Playback resumed.',78)}
 else announce(lab.terminal?(lab.used?'Terminal spent. Rewind to recharge.':'Select a living Echo first.'):'Stand inside a marked device.',95)
};
$('pick').onclick=()=>{if(!playing||!lab.echoes.length)return;lab.selected=(lab.selected+1)%lab.echoes.length;announce('Selected Echo '+(lab.selected+1),50)};
function guide(L){
 const m=L.map,i=L.index,e=L.echoes[L.selected];
 if(L.danger)return '⚠ PARADOX · Leave the striped field! '+((45-L.danger)/60).toFixed(1)+'s';
 if(L.open&&i)return i===7?'Reactor restored':'Exit unlocked  →  Go right.';
 if(L.ticks<expiry&&!(L.p.mask&&i===0))return note;
 if(i===7&&L.t>1740)return 'Reactor pulse missed. Rewind for another attempt.';
 if(!i&&L.ticks>650&&!L.echoes.length&&!L.p.mask)return 'Step on A, then rewind to create an ally.';
 if(i!==0&&L.ticks<145&&!L.p.mask&&L.socket<0)return lines[i];
 if(i<3)return '';
 if(L.pending>=0)return 'Rewind to power the selected door in the next loop.';
 if(m.anchors&&L.anchor<0)return L.socket>=0?'Press Anchor (E), then rewind.':'Move to a gold socket. Only one door can stay open.';
 if(i===3)return 'Use the gold door. Reach A to unlock the exit.';
 if(i===6){
  let next=m.pulses.find(v=>v>L.t);
  if(!next)return 'Pulse missed. Rewind to try again.';
  return L.p.mask&&L.p.mask!==16?'Rewind here. Record A–D separately.':'Hold A–E together in '+((next-L.t)/60).toFixed(1)+'s. Use four Echoes.'
 }
 if(i===7&&L.p.mask===4&&L.echoes.some(v=>L.cold(v)&&(L.sample(v)?.mask&1)))return 'Stay on C for the final pulse at 1.00s.';
 if(L.p.mask===1||i===7&&L.p.mask===2)return 'Rewind to leave an Echo here.';
 if(i===5&&L.p.mask===2)return 'Hold B until your Echo reaches A.';
 if(i===5)return 'Hold A and B together. Cross the striped field alone.';
 const frozen=L.echoes.find(v=>L.cold(v));
 if(frozen)return (L.sample(frozen)?.mask&1)?(i===4?'Reach B now.':'Hold C at 1.00s remaining.')+'  ❄ '+(L.cold(frozen)/60).toFixed(1)+'s':'Wrong Echo frozen. Rewind and select the Echo on A.';
 if(L.used)return 'Freeze spent. Rewind to recharge.';
 if(!L.echoes.some(v=>v.samples.at(-1).mask&1))return 'Rewind on A. You’ll freeze that Echo later.';
 if(i===7&&!L.echoes.some(v=>v.samples.at(-1).mask&2))return 'Wait for a clear field, then rewind on B.';
 if(!L.terminal)return 'Go to ❄. Select the Echo on A '+(touchMode()?'with ↻.':'with Q.');
 if(!(L.sample(e)?.mask&1))return L.echoes.length===1?'Wait for your Echo to reach A.':'Select the Echo on A with Q or ↻.';
 return i===7?'Freeze at 5s left, then hold C at 1.00s.':'Freeze (E), then reach B within 8s.'
}
function settings(){
 modal('CHRONOS / OPTIONS','Settings',['music','fx'].map((k,i)=>'<label>'+(i?'Effects':'Music')+'<input type="range" min="0" max="1" step=".01" id="'+k+'" value="'+save[k]+'"></label>').join('')+
 '<label>Reduced motion<input id="reduce" type="checkbox"></label><label>High contrast<input id="contrast" type="checkbox"></label><p class="sub">Records stay in this browser. '+(local?'':'Storage unavailable. Records last for this visit.')+'</p>','Done',()=>{stopCues();if(lab)inspect()},false);
 for(let k of ['music','fx','reduce','contrast']){
  const el=$(k);if(el.type==='checkbox')el.checked=save[k];
  el.oninput=()=>{save[k]=el.type==='checkbox'?el.checked:Number(el.value);music.volume=save.music*.78;theme();persist()};
  if(k==='fx')el.onchange=()=>play(click);if(k==='music')el.onchange=()=>cue(4)
 }
}
$('prefs').onclick=settings;
const secs=t=>(t/60).toFixed(2)+'s';
function stars(n){return '★'.repeat(n)+'☆'.repeat(3-n)}
function records(){
 const all=Object.values(save.best),badges=[all.length&&'First light',save.best[3]&&'Keeper',save.best[7]&&'Reactor restored',Object.keys(save.mem).length===8&&'Archivist',save.race&&'Speedrunner',save.daily&&'Daily shift',all.some(x=>x.stars===3)&&'Perfect loop'].filter(Boolean);
 modal('CHRONOS / 2187','Chambers','<div class="sub">'+all.length+'/8 cleared · '+all.reduce((a,v)=>a+v.stars,0)+'/24 stars · '+Object.keys(save.mem).length+'/8 memories</div><small>BEST TIME / FEWEST ECHOES ◈</small>'+levels.map((m,i)=>{
  const v=save.best[i];return '<button class="choice" data-level="'+i+'">0'+(i+1)+' · '+m.name+'<span>'+(v?stars(v.stars)+' · '+secs(v.time)+' · '+v.echo+' ◈':'—')+'</span></button>'
 }).join('')+'<button id="race">Speedrun · '+(save.race?secs(save.race):'8 chambers')+'</button><details><summary>Achievements · '+badges.length+'/7</summary>'+['First light','Keeper','Reactor restored','Archivist','Speedrunner','Daily shift','Perfect loop'].map((b,i)=>'<div>'+(badges.includes(b)?'✓ ':'○ ')+b+' · '+['Clear a chamber','Clear 04','Clear 08','Find all memories','Finish a speedrun','Clear a challenge','Earn three stars'][i]+'</div>').join('')+'</details><details><summary>Memories · '+Object.keys(save.mem).length+'/8</summary>'+logs.map((v,i)=>'<div>0'+(i+1)+' · '+(save.mem[i]?v:'Missing')+'</div>').join('')+'</details>','Back',()=>{},false);
 $('panel').className='wide';document.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>launch(+b.dataset.level));
 $('race').onclick=()=>launch(0,true)
}
function launch(i,r=false,s=''){$('panel').close();racing=r;seed=s;total=0;beginRun();start(i)}
$('begin').onclick=()=>launch(0);$('chapters').onclick=records;
const day=()=>new Date().toISOString().slice(0,10),valid=s=>/^[a-z0-9-]{1,24}$/i.test(s);
function challenge(s){
 modal('DAILY / UTC','Daily shift','<div class="sub">The daily seed changes at midnight UTC. Enter a shared seed to replay the same puzzle.</div><label>Seed <input id="seed" maxlength="24" value="'+s+'"></label><div id="preview"></div><button id="share">Copy challenge link</button>','Start challenge',()=>launch(daily($('seed').value).index,false,$('seed').value),true);
 $('back').onclick=home;
 const input=$('seed');
 input.oninput=()=>{const good=valid(input.value);$('confirm').disabled=!good;if($('share'))$('share').disabled=!good;$('preview').textContent=good?daily(input.value).map.name+(save['d:'+input.value]?' · Best '+secs(save['d:'+input.value]):''):'Use letters, numbers or hyphens.'; if($('share'))$('share').textContent='Copy challenge link'};
 input.oninput();
 $('share').onclick=async()=>{const target=$('share');const url=location.origin+location.pathname+'?seed='+encodeURIComponent(input.value);try{await navigator.clipboard.writeText(url);target.textContent='Copied'}catch{const fallback=document.createElement('input');fallback.readOnly=true;fallback.value=url;target.replaceWith(fallback);fallback.select()}}
}
const homeOld=$('back').onclick;
function home(){homeOld();racing=false;seed='';$('confirm').disabled=false;stopCues()}
$('back').onclick=home;$('daily').onclick=()=>challenge(day());
$('panel').addEventListener('close',()=>{if(!$('panel').open)$('confirm').disabled=false});
function finish(){
 const l=lab,i=l.index,oldRace=save.race,v=seed?(save['d:'+seed]?{time:save['d:'+seed]}:null):save.best[i],n=1+Number(l.ticks<=l.map.par*60&&l.created<=l.map.budget)+Number(l.collected);
 if(seed){save.daily=true;save['d:'+seed]=Math.min(save['d:'+seed]||Infinity,l.ticks)}
 else save.best[i]={stars:Math.max(n,v?.stars||0),time:Math.min(l.ticks,v?.time||Infinity),echo:Math.min(l.created,v?.echo??Infinity)};
 award(l,n);
 if(racing&&i===7)save.race=Math.min(total,save.race||Infinity);
 persist();playing=false;clear();music.pause();cue(i===7?5:4);
 const show=()=>results(l,n,v,oldRace);
 if(i===7){finale={start:performance.now(),show};$('game').classList.add('restoring');$('skip').hidden=false}
 else show()
}
function equipment(L,t,k){
 const m=L.map;
 // Light travels from the plate tracks to the exit.
 c.save();c.lineWidth=2;
 m.pads.forEach(([x,y],i)=>{
  c.beginPath();c.moveTo(x,y);c.lineTo(x,y<270?58:482);c.lineTo(774,y<270?58:482);c.lineTo(774,270);c.lineTo(L.index===7?720:835,270);
  c.strokeStyle=L.mask&1<<i?'#78ffbe99':'#819aff20';c.stroke();
  c.setLineDash([8,64]);c.lineDashOffset=-t*54;c.strokeStyle=L.mask&1<<i?mint:'#90caff40';c.stroke();c.setLineDash([])
 });
 c.restore();
 for(const [x,y,w,h] of m.walls){box(x+Math.sin(t)*3,y+9,w,h+5,'#010811b0');box(x+6,y+h+15,w-12,3,'#559fff29')}
 for(const [x,y,w,h] of m.zones||[]){
  box(x,y,w,h,L.danger?'#ff266878':'#761b594f');c.strokeStyle=L.danger?'#ff9da6':'#ff637e';
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.globalAlpha=.26;
  for(let j=-h;j<w;j+=20){c.beginPath();c.moveTo(x+j,y+h);c.lineTo(x+j+h,y);c.stroke()}c.restore();c.lineWidth=2;c.strokeRect(x,y,w,h);
  for(let j=0;j<6;j++)ring(x+w/2,y+h/2,9+(j*11+t*20)%60,'#eb93ff66',2,t+j,t+j+3);
  txt(x+w/2,y+h/2+6,'⚠','#ffeaff',27)
 }
 m.anchors?.forEach(([x,y],i)=>{
  const [a,b,w,h]=m.gates[i],on=L.anchor===i,ready=L.pending===i;
  connection([x+36,y],[a,y],t,gold);glow(x,y,68,'#ffbc4377');ring(x,y,33,gold,3);ring(x,y,39,gold,2,t,t+3);txt(x,y+8,ready?'✓':on?'∞':'⌖',gold,27);txt(x,y+56,ready?'ARMED':on?'LINKED':'ANCHOR',gold,14);
  box(a,b,w,h,on?'#ffc94344':'#2d2632');box(a,b,w,6,gold);box(a,b+h-6,w,6,gold);
  if(!on){for(let j=0;j<5;j++)box(a+j*9,b,3,h,'#ffcf6580');txt(a+w/2,b+h/2+8,'×','white',25)}
  else {glow(a+22,b+70,80,'#ffc04255');txt(a+22,b+30,'∞',gold,21)}
 });
 if(m.freeze){
  let [x,y]=m.freeze;const target=L.echoes[L.selected];
  if(target&&(L.terminal||L.cold(target))){const v=L.sample(target,k);if(v){connection([x,y],[v.x,v.y],t,ice);ring(v.x,v.y,29,ice,2)}}
  glow(x,y,70,'#27dfff66');box(x-30,y-30,60,60,'#051a35');c.strokeStyle=ice;c.strokeRect(x-30,y-30,60,60);
  txt(x,y+9,'❄',L.used?'#9ca8bc':ice,34);txt(x,y+49,L.used?'SPENT':'FREEZE',ice,13)
 }
 if(!L.collected){const [x,y]=m.memory;glow(x,y,34,'#d6fbff77');txt(x,y+7+Math.sin(t*3)*3,'◇','#ffffff',30)}
 if(L.index===7){
  glow(719,270,108,'#eeae4755');for(let i=0;i<5;i++)ring(719,270,48+5*i,gold,3,t+i*2,t+i*2+2.2);
 }
 if(L.danger){c.strokeStyle='#ff6294';c.lineWidth=7;c.strokeRect(4,4,952,532)}

}
function drawBar(L,k){
 const a=$('ribbon').getContext('2d'),compact=innerWidth<920||innerHeight<560,offset=compact?150:90,scale=(1170-offset)/1800,x=t=>offset+t*scale;
 a.fillStyle='#091529';a.fillRect(0,0,1200,56);
 a.fillStyle='#1d4459';a.fillRect(offset,23,1170-offset,10);a.fillStyle=ice;a.fillRect(offset,23,Math.max(0,k)*scale,10);
 a.font=compact?'bold 35px monospace':'bold 22px monospace';a.fillText('Ⅱ MAP',8,compact?40:35);
 a.font='16px monospace';for(let j=1;j<6;j++){a.fillStyle='#b6cde8';if(!compact)a.fillText(j*5+'s',x(j*300),16);a.fillRect(x(j*300),20,compact?3:1,16)}
 for(const t of L.map.pulses||[]){a.fillStyle=gold;a.fillRect(x(t),0,4,56)}
 L.echoes.forEach((e,i)=>{
  if(!e.marks)e.marks=e.samples.flatMap((p,n)=>p.mask&&p.mask!==e.samples[n-1]?.mask?[n]:[]);
  a.fillStyle=colors[i];for(const stop of e.stops)a.fillRect(x(stop.start),i*10,Math.min(1800-stop.start,480,stop.end-stop.start)*scale,5);for(let n of e.marks){for(let s of e.stops)if(n>=s.start)n+=s.end-s.start;a.fillRect(x(n),i*10,9,10)}
 });
 a.fillStyle='white';a.fillRect(x(k),6,4,44)
}
function put(id,value){const el=$(id);if(el.textContent!==value)el.textContent=value}
function updateUI(L,k){
 drawBar(L,k);
 const show=!rew&&L.ticks<L.allyUntil;
 $('ally').hidden=!show;
 if(show&&!$('ally').textContent)$('ally').textContent="That wasn't a failure. That was your first ally.";
 $('reset').classList.toggle('ready',!L.index&&!!L.p.mask&&!L.echoes.length);
 $('reset').disabled=!!rew;

 const e=L.echoes[L.selected],f=L.echoes.find(v=>L.cold(v));
 put('count',(racing?secs(total+run.retry+L.ticks)+' · ':'')+(f?'❄ '+(L.echoes.indexOf(f)+1)+' · '+(L.cold(f)/60).toFixed(1)+'s':'Echoes '+L.echoes.length+'/5'));
 put('use',L.socket>=0||(!L.terminal&&L.map.anchors&&(!L.map.freeze||L.anchor<0))?'Anchor':L.cold(e)?'Release':'Freeze');
 $('use').disabled=rew>0||!(L.socket>=0||L.terminal&&e&&(!L.used||L.cold(e)));
 put('pick',e?symbols[L.selected]+(L.selected+1)+' ↻':'Echo');$('pick').disabled=L.echoes.length<2;
 $('hint').classList.toggle('alarm',!!L.danger);
}
function inspect(showTip=false){
 if(!lab||lab.win)return;
 const L=lab;
 modal('ORION / PAUSED',L.map.name,
 '<div class="sub">Scrub elapsed time to inspect Echo paths.</div><canvas id="plot"  width="960" height="540"></canvas><label><span id="elapsed"></span><input aria-label="Inspect time" type="range" min="0" max="1799" id="scrub" value="'+Math.max(0,L.t-1)+'"></label><div id="tracks"></div><div id="tip"></div><div class="pair"><button id="clue">Hint</button><button id="options">Settings</button></div>','Resume',resume);
 $('panel').className='wide';
 const ctx=$('plot').getContext('2d');
 function paint(){
  const k=+$('scrub').value;
  $('elapsed').textContent=secs(k)+' / 30s';
  ctx.fillStyle='#0e2038';ctx.fillRect(0,0,960,540);ctx.fillStyle='#42536e';
  for(const r of [...L.map.walls,...L.blocks])ctx.fillRect(...r);
  ctx.fillStyle='#972cbe88';for(const r of L.map.zones||[])ctx.fillRect(...r);
  ctx.fillStyle=gold;
  for(const [x,y] of L.map.anchors||[])ctx.fillRect(x-12,y-12,24,24);
  ctx.fillStyle='white';ctx.font='bold 31px monospace';
  L.map.pads.forEach(([x,y],i)=>ctx.fillText(String.fromCharCode(65+i),x-10,y+10));
  const rows=L.echoes.map((e,i)=>{
   const n=L.cursor(e,k),p=L.sample(e,k);ctx.strokeStyle=colors[i];ctx.lineWidth=5;ctx.beginPath();
   e.samples.forEach((v,j)=>{if(!(j%3))ctx.lineTo(v.x,v.y)});ctx.stroke();
   ctx.fillStyle=colors[i];if(p)ctx.fillText(symbols[i]+(i+1),p.x-12,p.y-22);
   const events=e.samples.flatMap((v,j)=>{if(!v.mask||v.mask===e.samples[j-1]?.mask)return [];
    let t=j;for(const s of e.stops)if(j>=s.start)t+=s.end-s.start;
    return t<1800?[String.fromCharCode(65+Math.log2(v.mask))+' '+secs(t)]:[]});
   return '<div style="color:'+colors[i]+'">'+symbols[i]+(i+1)+' · '+(L.cold(e,k)?'❄ '+secs(L.cold(e,k))+' · ':!p?'Lost · ':n>=e.samples.length?'Holding · ':'')+(events.join(' · ')||'No contacts')+'</div>'
  });
  let p=L.track[k];if(p){ctx.fillStyle=ice;ctx.fillText('YOU',p.x,p.y)}
  $('tracks').innerHTML=(rows.join('')||'Rewind to record your first path.')+(L.map.pulses?'<div>Pulse times · '+(L.map.pulses.filter(t=>t>=k).map(secs).join(' / ')||'None')+'</div>':'')+'<div>◇ Memory · '+(L.collected?logs[L.index]:'Find the white diamond')+'</div>'
 }
 $('scrub').oninput=paint;paint();
 $('options').onclick=settings;
 $('clue').onclick=()=>{$('tip').textContent=tips[L.index][depth++%2];$('clue').textContent=depth%2?'Next hint':'Repeat'};
 if(showTip)$('clue').click();$('panel').scrollTop=0
}
$('timeline').onclick=()=>inspect();$('assist').onclick=()=>inspect(true);
const query=new URLSearchParams(location.search).get('seed');
if(query&&valid(query))challenge(query);
requestAnimationFrame(frame)
