(function(){
var ac=null,master=null,on=false,muted=false,timer=null,bar=0,nextT=0,started=false;
function fq(n){var m=/^([A-G])(b|#)?(\d)$/.exec(n);var off={C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0);return 440*Math.pow(2,((12*(+m[3]+1)+off)-69)/12);}
var CHORD={C:['C3','G3','E4'],G:['G2','D3','B3'],F:['F2','C3','A3']};
/* traditional public-domain carols, lengths in eighth notes */
var SONGS=[
{e:.34,len:6,ch:'CCCCGGCCFCCCFCCCGGCCCGCC'.split(''),bars:[
 [['G4',3],['A4',1],['G4',2]],[['E4',6]],[['G4',3],['A4',1],['G4',2]],[['E4',6]],
 [['D5',4],['D5',2]],[['B4',6]],[['C5',4],['C5',2]],[['G4',6]],
 [['A4',4],['A4',2]],[['C5',3],['B4',1],['A4',2]],[['G4',3],['A4',1],['G4',2]],[['E4',6]],
 [['A4',4],['A4',2]],[['C5',3],['B4',1],['A4',2]],[['G4',3],['A4',1],['G4',2]],[['E4',6]],
 [['D5',4],['D5',2]],[['F5',3],['D5',1],['B4',2]],[['C5',6]],[['E5',6]],
 [['C5',3],['G4',2],['E4',1]],[['G4',3],['F4',2],['D4',1]],[['C4',6]],[['C4',6]]]},
{e:.21,len:8,ch:'CCCCFCGGCCCCFCGC'.split(''),bars:[
 [['E4',2],['E4',2],['E4',4]],[['E4',2],['E4',2],['E4',4]],[['E4',2],['G4',2],['C4',3],['D4',1]],[['E4',8]],
 [['F4',2],['F4',2],['F4',3],['F4',1]],[['F4',2],['E4',2],['E4',2],['E4',1],['E4',1]],[['E4',2],['D4',2],['D4',2],['E4',2]],[['D4',4],['G4',4]],
 [['E4',2],['E4',2],['E4',4]],[['E4',2],['E4',2],['E4',4]],[['E4',2],['G4',2],['C4',3],['D4',1]],[['E4',8]],
 [['F4',2],['F4',2],['F4',3],['F4',1]],[['F4',2],['E4',2],['E4',2],['E4',1],['E4',1]],[['G4',2],['G4',2],['F4',2],['D4',2]],[['C4',8]]]},
{e:.3,len:6,ch:'CCFGGCFGC'.split(''),bars:[
 [['R',4],['G4',2]],
 [['C5',2],['C5',1],['D5',1],['C5',1],['B4',1]],[['A4',2],['A4',2],['A4',2]],
 [['D5',2],['D5',1],['E5',1],['D5',1],['C5',1]],[['B4',2],['G4',2],['G4',2]],
 [['E5',2],['E5',1],['F5',1],['E5',1],['D5',1]],[['C5',2],['A4',2],['G4',1],['G4',1]],
 [['A4',2],['D5',2],['B4',2]],[['C5',6]]]}
];
var si=0;
function ensure(){
  if(ac)return;
  try{
    ac=new (window.AudioContext||window.webkitAudioContext)();
    master=ac.createGain();master.gain.value=.5;
    var d=ac.createDelay(1);d.delayTime.value=.33;var fb=ac.createGain();fb.gain.value=.32;var wet=ac.createGain();wet.gain.value=.35;
    master.connect(ac.destination);master.connect(d);d.connect(fb);fb.connect(d);d.connect(wet);wet.connect(ac.destination);
  }catch(e){ac=null;}
}
function note(f,t,len,vol){
  var o=ac.createOscillator(),o2=ac.createOscillator(),g=ac.createGain();
  o.type='sine';o.frequency.value=f;o2.type='triangle';o2.frequency.value=f*2;
  var g2=ac.createGain();g2.gain.value=.18;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+Math.min(2.2,.5+len));
  o.connect(g);o2.connect(g2);g2.connect(g);g.connect(master);
  o.start(t);o2.start(t);o.stop(t+2.4);o2.stop(t+2.4);
}
function playBar(){
  var S=SONGS[si],E=S.e,m=S.bars[bar],t=nextT,e=0,i,c=CHORD[S.ch[bar]];
  for(i=0;i<m.length;i++){if(m[i][0]!=='R')note(fq(m[i][0]),t+e*E,m[i][1]*E,.2);e+=m[i][1];}
  if(S.len===6){
    note(fq(c[0]),t,E*3,.17);note(fq(c[1]),t+E*1.5,E*2,.08);note(fq(c[2]),t+E*2.5,E*2,.07);
    note(fq(c[0]),t+E*3,E*3,.12);note(fq(c[2]),t+E*4.5,E*2,.06);
  }else{
    note(fq(c[0]),t,E*3,.17);note(fq(c[1]),t+E*2,E*2,.08);note(fq(c[2]),t+E*4,E*2,.07);note(fq(c[1]),t+E*6,E*2,.07);
  }
  nextT+=S.len*E;bar++;
  if(bar>=S.bars.length){bar=0;si=(si+1)%SONGS.length;nextT+=.9;}
}
function tick(){
  if(!on||!ac)return;
  while(nextT<ac.currentTime+1.2)playBar();
}
function start(){
  ensure();if(!ac)return;
  try{ac.resume();}catch(e){}
  if(on)return;
  on=true;nextT=ac.currentTime+.15;bar=0;
  tick();timer=setInterval(tick,300);
}
function stop(){on=false;if(timer){clearInterval(timer);timer=null;}if(master){try{master.gain.cancelScheduledValues(0);}catch(e){}}}
var btn=document.createElement('button');
btn.setAttribute('aria-label','Music on/off');
btn.style.cssText='position:fixed;top:calc(env(safe-area-inset-top,0px) + 46px);right:16px;width:42px;height:42px;border-radius:50%;border:2px dashed rgba(255,250,240,.85);background:rgba(90,60,120,.45);color:#fffaf0;font:22px/38px "Gochi Hand","Chalkboard SE",cursive;text-align:center;padding:0;z-index:5;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation';
function paint(){btn.textContent=(on&&!muted)?'\u266B':'\u266A';btn.style.opacity=(on&&!muted)?'1':'.6';btn.style.textDecoration=(on&&!muted)?'none':'line-through';}
btn.addEventListener('click',function(e){
  e.stopPropagation();
  if(!started){started=true;muted=false;start();}
  else if(on){muted=true;stop();if(master)master.gain.value=0;}
  else{muted=false;if(master)master.gain.value=.5;start();}
  paint();
});
btn.addEventListener('pointerdown',function(e){e.stopPropagation();});
document.body.appendChild(btn);paint();
function first(e){
  if(started||(e&&e.target===btn))return;started=true;start();paint();
  window.removeEventListener('pointerdown',first,true);window.removeEventListener('touchend',first,true);
}
window.addEventListener('pointerdown',first,true);
window.addEventListener('touchend',first,true);
})();
