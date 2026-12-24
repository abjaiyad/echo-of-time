const $=id=>document.getElementById(id),c=$('world').getContext('2d'),d=$('dust').getContext('2d');
const ice='#57f8ff',violet='#bd83ff',colors=['#c49aff','#edb0ff','#a89aff','#ed8efc','#9581ff'],tau=2*Math.PI;
let lab,playing=false,keys={},joy=[0,0],rew=0,acc=0,last=0,enabled=true,ptr;
function clip(src){const a=new Audio();a.preload='none';a.src=src;return a}
const music=clip('30s.mp3'),click=clip('0.6s.mp3'),reverse=clip('1.1s.mp3'),allySound=clip('ally.mp3');
music.loop=true;music.volume=.35;click.volume=.48;
function play(a){if(enabled){a.volume=a===music?save.music*.78:save.fx*(a===allySound?.72:1);if(a!==music)a.currentTime=0;a.play().catch(()=>{})}}
function clear(){keys={};joy=[0,0];ptr=null;$('stick').firstChild.style.transform=''}
function start(i){
 if(enabled)for(const a of [click,reverse,allySound,...cues])if(a.preload==='none')a.preload='auto';
 lab=new Lab(i,seed?daily(seed).map:levels[i]);setup();$('home').hidden=true;$('game').hidden=$('pause').hidden=false;
 $('level').textContent=(seed?'Daily':('0'+(i+1)+' / 08'))+' · '+lab.map.name;rew=acc=0;clear();playing=true;play(music);play(click)
}
function modal(label,title,copy,button,fn,back=true){
 playing=false;clear();music.pause();$('confirm').disabled=false;$('panel').scrollTop=0;$('panel').className='';$('label').textContent=label;$('heading').textContent=title;$('copy').innerHTML=copy;$('confirm').textContent=button;$('back').hidden=!back;
 $('confirm').onclick=()=>{$('panel').close();fn()};$('panel').showModal()
}
$('panel').oncancel=e=>{e.preventDefault();if(lab?.win)$('back').click();else if(lab){$('panel').close();resume()}else $('panel').close()};

$('help').onclick=()=>modal('CHRONOS LABS','How to play','Move with <b>WASD</b>, arrow keys or the touch stick. Stand on a glowing plate and <b>rewind (R)</b>. Your Echo repeats your path, then holds its last position.<br><br>Each loop lasts 30 seconds. The sixth Echo replaces the oldest. <b>Z</b> removes the latest Echo. <b>T</b> restarts the chamber. <b>Esc</b> pauses.<br><br><b>E</b> uses an anchor or freeze terminal. <b>Q</b> cycles Echoes. <b>H</b> opens hints. Tap the time bar to inspect paths. Collect ◇ for a star.','Got it',()=>{},false);
$('back').onclick=()=>{$('panel').close();$('game').hidden=$('pause').hidden=true;$('home').hidden=false;music.pause();lab=null};
$('pause').onclick=()=>{if(playing)inspect()};
$('sound').onclick=()=>{enabled=!enabled;for(let a of [music,click,reverse])a.muted=!enabled;$('waves').setAttribute('d',enabled?'M15 8Q19 12 15 16M18 5Q25 12 18 19':'M16 9L22 15M16 15L22 9');if(enabled&&playing)play(music)};
if(!document.fullscreenEnabled)$('full').hidden=true;
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('full').hidden=true}};
function rewind(){if(!playing||rew||!lab.t)return;rew=rewLength();play(reverse);clear()}
$('reset').onclick=rewind;
$('undo').onclick=()=>{if(playing&&!rew){lab.undo();lab.spawn=-100;lab.allyUntil=0;lab.hit=[];expiry=0;acc=0;clear();play(click)}};
$('restart').onclick=()=>{if(playing){bankAttempt(lab);start(lab.index)}};
onkeydown=e=>{
 if($('panel').open)return;
 if(finale){if(['Enter','Escape',' '].includes(e.key)){e.preventDefault();closeFilm()}return}
 let key=e.key.toLowerCase();
 if(key.startsWith('arrow')||key==='escape')e.preventDefault();
 if(e.repeat)return;advance(performance.now());keys[key]=true;
 if(!playing){if(!lab&&key==='enter'&&document.activeElement===document.body)launch(0);return}
 const id={e:'use',q:'pick',h:'assist',r:'reset',z:'undo',t:'restart',escape:'pause'}[key];if(id&&!$(id).hidden){if(id==='use'&&playing)$('use').onclick();else $(id).click()}
};
onkeyup=e=>{advance(performance.now());delete keys[e.key.toLowerCase()]};
onblur=()=>{clear();if(playing)$('pause').click();if(finale)closeFilm()};
document.onvisibilitychange=()=>{if(document.hidden){if(playing)$('pause').click();if(finale)closeFilm();stopCues()}};
const stick=$('stick');
stick.onpointerdown=e=>{advance(performance.now());ptr=e.pointerId;stick.setPointerCapture(ptr);stick.onpointermove(e)};
stick.onpointermove=e=>{
 if(ptr!==e.pointerId)return;advance(performance.now());
 let b=stick.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,n=Math.max(27,Math.hypot(x,y));joy=[x/n,y/n];stick.firstChild.style.transform='translate('+x/n*27+'px,'+y/n*27+'px)'
};
stick.onlostpointercapture=stick.onpointercancel=()=>{advance(performance.now());clear()};
function tick(){
 const down=(a,b)=>+(!!keys[a]||!!keys[b]),m=lab.mask;
 lab.step(down('d','arrowright')-down('a','arrowleft')+joy[0],down('s','arrowdown')-down('w','arrowup')+joy[1]);
 if(lab.mask&~m)play(click);
 signals();
 if(lab.win)finish();
 else if(lab.dead||lab.t===1800)rewind()
}
function hint(){
 let L=lab;
 const message=guide(L);if(message)return message;
 if(!L.index){
  if(L.p.mask&&!L.echoes.some(e=>e.samples.at(-1).mask))return 'Rewind now '+(touchMode()?'':'[R] ')+'to leave an Echo on A.';
  if(L.echoes.some(e=>e.samples.at(-1).mask))return L.open?'Your ally holds A. Pass the reactor to reach EXIT →':'Your Echo is retracing your steps. Head right →';
  if(L.p.y<74)return 'Move down a little onto the ring marked A.';
  return (touchMode()?'Drag the stick':'Use WASD or arrows')+' to reach A. Hold it to open EXIT.';
 }
 if(L.p.mask&&L.p.mask!==4)return 'Rewind to leave an Echo on this plate.';
 if(L.p.mask===4)return 'Hold C until A and B are active.';
 return L.index===2?'Cross when red beams fade. Power A, B and C together.':'Power all three plates at once. Rewind to leave an ally.';
}
function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function ring(x,y,r,col,w=2,a=0,b=tau){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,a,b);c.stroke()}
function glow(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');box(x-r,y-r,2*r,2*r,g)}
function txt(x,y,str,col,size=16){c.font='bold '+size+'px monospace';c.fillStyle=col;c.textAlign='center';c.fillText(str,x,y)}
function wall([x,y,w,h],t){
 box(x-4,y-3,w+8,h+14,'#020613bf');box(x,y,w,h,'#344860');box(x+2,y+2,w-4,h-6,'#101929');
 let horizontal=w>h;c.save();c.translate(x,y);if(!horizontal){c.translate(w,0);c.rotate(Math.PI/2);[w,h]=[h,w]}
 for(let j=6;j<w-10;j+=48){
  let r=Math.min(44,w-j-4);box(j,5,r,h-13,'#23334c');box(j,7,r,h-17,'#18253a');
  for(let k=5;k<r-4;k+=6)box(j+k,13,3,h-28,'#0b1527');
  if(j%96===6)box(j,1,r,2,ice)
 }
 for(let j=8;j<w-10;j+=8)box(j,h-7,4,2,(j+t*50)%80<22?ice:'#33526b');
 c.restore();
 if(!horizontal)[w,h]=[h,w]; if(Math.min(w,h)>60){
 let a=x+w/2,b=y+h/2;glow(a,b,52,'#914aff77');ring(a,b,24,'#08101e',9);
 for(let u=0;u<6;u++)ring(a,b,22,violet,4,t+u*1.047,t+u*1.047+.72);
 ring(a,b,12,'#9c88ef');ring(a,b,4,'#eeeaff',5)
 }
}
function actor(p,col,tag,track,k){
 if(!p)return;
 c.save();c.fillStyle='#000817a6';c.beginPath();c.ellipse(p.x+2,p.y+10,17,12,0,0,tau);c.fill();
 for(let j=22;j>0;j-=2){
 let v=track[k-j];if(v){c.globalAlpha=(24-j)/95;ring(v.x,v.y,9,col,5)}
 }
 c.globalAlpha=tag==='YOU'?1:.75;glow(p.x,p.y,44,col+'88');c.save();c.translate(p.x,p.y);c.rotate(p.a);
 const shell=tag==='YOU'?'#ecfaff':col;
 for(let s of [-1,1]){
 box(-10+s*Math.sin(p.stride/6)*6,s*6-4,15,8,'#060d1e');box(-11,s*13-5,18,10,'#081321');box(-9,s*13-4,13,8,shell);box(3,s*13-4,3,8,col)
 }
 box(-16,-10,10,20,'#53637d');box(-15,-7,3,14,col);ring(0,0,8,'#081123',9);ring(0,0,10,shell,4);ring(0,0,8,col,4,-1.1,1.1);box(6,-4,2,8,'white');c.restore();
 c.globalAlpha=1;let w=tag==='YOU'?38:33;box(p.x-w/2,p.y-40,w,18,'#020913');txt(p.x,p.y-26,tag,col,14);c.restore()
}
function render(t){
 if(save.reduce)t=0;
 let L=lab,m=L.map,k=rew?Math.floor((L.t-1)*(rew/rewLength())**2):L.t-1;
 const scale=c.canvas.width/960;
 c.setTransform(scale,0,0,scale,0,0);
 if(!L.floor||L.floor.width!==c.canvas.width){
 box(0,0,960,540,'#050b16');
 for(let x=0;x<960;x+=60)for(let y=0;y<540;y+=60){
 box(x+1,y+1,58,58,'#132136');box(x+2,y+3,56,56,'#101c30');box(x+5,y+5,2,2,'#35435c');box(x+53,y+53,2,2,'#35435c')
 }
 glow(100,260,350,'#0077a74d');glow(710,420,400,'#7833de36');txt(484,295,'0'+(L.index+1),'#719bc421',76);
 for(let x=186;x<810;x+=44)txt(x,277,'›','#547891',26);
 L.floor=document.createElement('canvas');L.floor.width=c.canvas.width;L.floor.height=c.canvas.height;
 L.floor.getContext('2d').drawImage(c.canvas,0,0);
 }else c.drawImage(L.floor,0,0,960,540);
 equipment(L,t,k);
 for(let r of [[0,0,960,36],[0,504,960,36],[0,36,36,468],[924,36,36,468],[810,36,46,176],[810,328,46,176],...m.walls])wall(r,t);
 m.pads.forEach(([x,y],i)=>{
 let on=L.mask&1<<i,col=on?mint:'#a6b6d9';glow(x,y,85,col+'65');ring(x,y,32,'#060c1a',12);ring(x,y,36,col,3);ring(x,y,27,col,2,t,t+4.3);txt(x,y+8,String.fromCharCode(65+i),col,24);
 if(on){txt(x+35,y-23,'✓',mint,20);const age=L.t-(L.hit?.[i]??-90);if(age<30&&age>=0&&!save.reduce){c.save();c.globalAlpha=1-age/30;ring(x,y,38+age,mint,3);c.restore()}}
 if(!on)ring(x,y,41+4*Math.sin(t*4),col+'77')
 });
 for(let l of m.lasers){
 let [x,y,b,s]=l,f=(L.t+s)%240,on=f<120,col=on?'#ff3358':f>202?'#ffba61':ice;
 box(x-1,y,2,b-y,col+'44');if(on){c.shadowBlur=18;c.shadowColor=col;box(x-4,y,8,b-y,col);box(x-1,y,2,b-y,'#fff');c.shadowBlur=0}
 for(let a of [y,b]){box(x-14,a-5,28,10,col);glow(x,a,42,col+'99')}
 txt(x+26,y+20,((120-f%120)/60).toFixed(1),col,14)
 }
 let col=L.open?mint:'#ff647f';glow(866,270,103,col+'55');
 if(!L.open&&L.index!==7){box(810,212,46,116,'#202339');for(let y=216;y<326;y+=9)box(812,y,42,3,'#111526');box(830,212,5,116,col);box(818,255,30,30,'#0b1020');txt(833,277,'×',col,26)}
 if(L.open&&L.index!==7){
 const h=save.reduce?0:Math.max(0,58-4*(L.t-(L.unlocked||0)));box(810,212,46,h,'#204657');box(810,328-h,46,h,'#204657');box(810,212+h,46,4,mint);box(810,324-h,46,4,mint)
 }
 if(L.index!==7){txt(889,252,'EXIT',col,17);txt(889,288,'»',col,34)}
 else{txt(875,252,'SYNC',gold,16);txt(875,282,'01.00',gold,17)}
 L.echoes.forEach((e,i)=>{
 const v=L.sample(e,k);actor(v,colors[i],symbols[i]+(i+1),e.samples,L.cursor(e,k));
 if(v&&L.cold(e,k)){ring(v.x,v.y,25,'#aefaff',3);txt(v.x,v.y+43,'❄ '+(L.cold(e,k)/60).toFixed(1),'white',17)}
 });
 spawnLight(L,k);
 actor(L.track[k]||L.p,ice,'YOU',L.track,k);
 for(let i=0;i<38;i++)box((i*157+t*6)%960,(9999+i*83-t*12%540)%540,2,2,i%2?'#c498ff88':'#5aefff88');
 if(rew&&!save.reduce)reverseLight(L,k);
 $('clock').textContent=((1799-k)/60).toFixed(2)+'s';$('clock').style.color=k>1499?'#ff788c':ice;
 $('undo').disabled=!L.echoes.length||!!rew;put('hint',hint());
 updateUI(L,k);$('flash').hidden=!rew;if(rew)$('flash').textContent=L.dead?L.reason.toUpperCase():'◀◀ REWIND'
}
function resizeCanvas(){
 const w=innerWidth<800||innerHeight<540?960:1440;
 if(c.canvas.width!==w){c.canvas.width=w;c.canvas.height=w*9/16;if(lab&&!playing)render(0)}
}
addEventListener('resize',resizeCanvas);resizeCanvas();
// Integrate elapsed time with the old input before any key or pointer edge.
function advance(now){
 if(!playing||now<=last)return;
 const dt=(now-last)/1000;last=now;
 if(rew){rew=Math.max(0,rew-dt);if(!rew){lab.rewind();expiry=0;acc=0;newAlly()}}
 else{acc+=dt;while(acc>=1/60&&!rew&&playing){acc-=1/60;tick()}}
}
function frame(now){
 if(save.reduce)now=0;
 if(finale){film(performance.now());requestAnimationFrame(frame);return}
 if(!lab){
 if(d.canvas.width!==innerWidth||d.canvas.height!==innerHeight){d.canvas.width=innerWidth;d.canvas.height=innerHeight}
 d.clearRect(0,0,innerWidth,innerHeight);
 for(let i=0;i<74;i++){let x=(i*257.43+now*.006)%innerWidth,y=innerHeight-(i*83+now*(.01+i%4*.005))%innerHeight;d.globalAlpha=.35+.32*Math.sin(i+now*.002);d.fillStyle=i%3?ice:violet;d.fillRect(x,y,i%3+1,i%3+1)}
 }else if(playing){
 advance(performance.now());
 if(!finale)render(now/1000)
 }
 requestAnimationFrame(frame)
}
