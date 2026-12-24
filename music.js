(function(){
var ac=null,master=null,on=false,muted=false,timer=null,bar=0,nextT=0,started=false;
var EIGHTH=.34;
var F={C3:130.81,D3:146.83,E3:164.81,F3:174.61,G3:196,A3:220,B3:246.94,C4:261.63,D4:293.66,E4:329.63,F4:349.23,G4:392,A4:440,B4:493.88,C5:523.25,D5:587.33,E5:659.25,F5:698.46,G5:783.99,G2:98,F2:87.31,C2:65.41};
/* Silent Night (traditional, public domain), 6/8, lengths in eighth notes */
var M=[
 [['G4',3],['A4',1],['G4',2]],[['E4',6]],[['G4',3],['A4',1],['G4',2]],[['E4',6]],
 [['D5',4],['D5',2]],[['B4',6]],[['C5',4],['C5',2]],[['G4',6]],
 [['A4',4],['A4',2]],[['C5',3],['B4',1],['A4',2]],[['G4',3],['A4',1],['G4',2]],[['E4',6]],
 [['A4',4],['A4',2]],[['C5',3],['B4',1],['A4',2]],[['G4',3],['A4',1],['G4',2]],[['E4',6]],
 [['D5',4],['D5',2]],[['F5',3],['D5',1],['B4',2]],[['C5',6]],[['E5',6]],
 [['C5',3],['G4',2],['E4',1]],[['G4',3],['F4',2],['D4',1]],[['C4',6]],[['C4',6]]
];
var CH=['C','C','C','C','G','G','C','C','F','C','C','C','F','C','C','C','G','G','C','C','C','G','C','C'];
var CHORD={C:['C3','G3','E4'],G:['G2','D3','B3'],F:['F2','C3','A3']};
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
  var m=M[bar%M.length],t=nextT,e=0,i;
  for(i=0;i<m.length;i++){note(F[m[i][0]],t+e*EIGHTH,m[i][1]*EIGHTH,.2);e+=m[i][1];}
  var c=CHORD[CH[bar%CH.length]];
  note(F[c[0]],t,EIGHTH*3,.17);note(F[c[1]],t+EIGHTH*1.5,EIGHTH*2,.08);note(F[c[2]],t+EIGHTH*2.5,EIGHTH*2,.07);
  note(F[c[0]],t+EIGHTH*3,EIGHTH*3,.12);note(F[c[2]],t+EIGHTH*4.5,EIGHTH*2,.06);
  nextT+=6*EIGHTH;bar++;
  if(bar%M.length===0)nextT+=EIGHTH*6;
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
