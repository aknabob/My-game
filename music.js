// Original tunes, played live. Melody digits are pentatonic notes, '-' is a rest. Drum lines are one bar of 16.
(()=>{
const AKEEM_TUNES={
'Highlife Sunshine':{key:262,lead:'guitar',chords:[0,5,7,5],mel:'4-54-2-4-5-7-54-2-42-1-2-0---2-4-7-78-7-5-4-54-2-4-5-42-1-0---',kick:'x.....x.x.......',shake:'x.xxx.xxx.xxx.xx',clave:'x..x..x...x.x...'},
'Afrobeat Groove':{key:220,lead:'marimba',chords:[0,0,5,7],mel:'0-02--3-4--32-0-2-23--4-5--42---5-54--3-4--32-0-7-75--4-2--31---',kick:'x..x..x...x..x..',shake:'xxxxxxxxxxxxxxxx',clave:'....x.......x..x',drum:'..x...x...x.x.x.'},
'Talking Drum Party':{key:247,lead:'marimba',chords:[0,7,5,7],mel:'5---4-2-5-7-5---4-2-4-5-2-------7---5-4-7-8-7---5-4-2-4-0-------',kick:'x...x...x...x...',shake:'..x...x...x...x.',drum:'x.xx.x..x.x..xx.',clave:'x.....x.....x...'},
'Palm Wine Evening':{key:196,lead:'guitar',chords:[0,5,0,7],mel:'2-4-5-4-2---1-0-1-2-4-2-1-------4-5-7-5-4---2-4-5-4-2-1-0-------',shake:'..x...x...x...x.',clave:'x..x..x.........'},
'Village Flute':{key:294,lead:'flute',chords:[0,7,5,0],mel:'4---5-4-2-------4---5-7-5-------7---8-7-5---4---2---4-2-0-------',kick:'x.......x.......',shake:'....x.......x...'},
'Lagos Nights':{key:233,lead:'bell',chords:[0,9,5,7],mel:'7--5--4-7--5--2-4--2--1-4---2---8--7--5-8--7--4-5--4--2-1---0---',kick:'x......x..x.....',shake:'x.x.x.x.x.x.x.xx',clave:'....x.......x...'},
'Moonlight Calm':{key:220,lead:'flute',chords:[0,9,5,7],mel:'2-------4-------3-------1-------4-------5-------2-------0-------'}};
let pick=localStorage.getItem('akeem-tune')||'Play all';
let mc,bus,out,noise,next=0;
const PENTA=[0,2,4,7,9,12,14,16,19,21],hz=(key,semi)=>key*2**(semi/12);
function setup(){const C=window.AudioContext||window.webkitAudioContext;mc=new C();out=mc.createGain();bus=mc.createDynamicsCompressor();bus.connect(out);out.connect(mc.destination);
const echo=mc.createDelay(),back=mc.createGain();echo.delayTime.value=.33;back.gain.value=.22;bus.echo=echo;echo.connect(back);back.connect(echo);back.connect(out);
noise=mc.createBuffer(1,mc.sampleRate/5,mc.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
function voice(f,t,dur,vol,type,attack=.008,glide,wet){const o=mc.createOscillator(),g=mc.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(glide)o.frequency.exponentialRampToValueAtTime(glide,t+dur*.6);
g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(bus);if(wet)g.connect(bus.echo);o.start(t);o.stop(t+dur+.02);return o}
function hiss(t,vol){const s=mc.createBufferSource(),h=mc.createBiquadFilter(),g=mc.createGain();s.buffer=noise;h.type='highpass';h.frequency.value=6000;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.07);s.connect(h);h.connect(g);g.connect(bus);s.start(t)}
function lead(kind,f,t){if(kind=='marimba'){voice(f,t,.45,.8,'sine',.005,0,1);voice(f*4,t,.08,.2,'sine')}
else if(kind=='guitar'){voice(f,t,.5,.55,'triangle',.005,0,1);voice(f*2,t,.18,.15,'sawtooth')}
else if(kind=='bell'){voice(f*2,t,.9,.35,'sine',.005,0,1);voice(f*5.4,t,.25,.08,'sine')}
else{const o=voice(f,t,.75,.6,'sine',.09,0,1),l=mc.createOscillator(),a=mc.createGain();l.frequency.value=5;a.gain.value=f*.012;l.connect(a);a.connect(o.frequency);l.start(t);l.stop(t+.8)}}
// the games call this about every third of a second; each call plays two sixteenth notes
function akeemStep(beat,tone,v){if(window.frameElement&&frameElement.hidden)return;if(!mc)setup();if(mc.state=='suspended')mc.resume();const names=Object.keys(AKEEM_TUNES);
const x=AKEEM_TUNES[pick]||AKEEM_TUNES[names[(beat/96|0)%names.length]];out.gain.setValueAtTime(Math.min(v*2.2,.45),mc.currentTime);
if(next<mc.currentTime||next>mc.currentTime+.6)next=mc.currentTime+.05;
for(let h=0;h<2;h++){const n=beat*2+h,t=next+h*.165,s=n%16,root=x.chords[(n/16|0)%x.chords.length],m=x.mel[n%x.mel.length],on=p=>p&&p[s]=='x';
if(m!='-')lead(x.lead,hz(x.key,PENTA[+m]),t);
if(s==0)[0,4,7].forEach(i=>voice(hz(x.key,root+i),t,2.4,.12,'triangle',.25));
if(s==0||s==6||s==8||s==14)voice(hz(x.key/4,root+(s==6?7:s==14?12:0)),t,.4,.7,'triangle',.01);
if(on(x.kick))voice(130,t,.18,1,'sine',.003,45);
if(on(x.shake))hiss(t,s%4?.14:.25);
if(on(x.clave))voice(1900,t,.05,.18,'square',.002);
if(on(x.drum))voice(s%3?170:240,t,.16,.6,'sine',.004,s%3?260:150)}
next+=.33}
addEventListener('DOMContentLoaded',()=>{const bar=document.createElement('div');bar.style.cssText='display:flex;justify-content:space-between;gap:8px;max-width:760px;margin:0 auto 6px';
bar.innerHTML='<a href="index.html" style="color:#f4c46a;padding:6px">\u2039 Akeem\u2019s Game</a><select aria-label="Music tune" style="padding:6px;border-radius:8px"></select>';
if(window.frameElement)bar.firstChild.onclick=e=>{e.preventDefault();parent.history.back()};
const s=bar.lastChild;['Play all',...Object.keys(AKEEM_TUNES)].forEach(n=>s.add(new Option('\u266a '+n,n)));s.value=AKEEM_TUNES[pick]?pick:'Play all';s.onchange=()=>{pick=s.value;localStorage.setItem('akeem-tune',pick)};document.body.prepend(bar)});
window.AKEEM_TUNES=AKEEM_TUNES;window.akeemStep=akeemStep;window.akeemTest=name=>{mc=null;next=0;pick=name};
})();
// keep the screen on while another phone is connected (a sleeping phone drops the link)
(()=>{const Native=window.RTCPeerConnection;if(!Native)return;const all=new Set();let lock=null,busy=false,note;
window.RTCPeerConnection=class extends Native{constructor(...a){super(...a);all.add(this);this.addEventListener('connectionstatechange',check)}};
async function check(){const live=[...all].some(p=>p.connectionState=='connected'||p.connectionState=='disconnected');
if(!note&&live){note=document.createElement('p');note.style.cssText='font-size:12px;margin:6px;color:#ffd76a;text-align:center';document.body.appendChild(note)}
if(live&&!lock&&!busy&&!document.hidden){busy=true;try{lock=await navigator.wakeLock.request('screen');lock.addEventListener('release',()=>lock=null)}catch(e){}busy=false}
if(!live&&lock){lock.release();lock=null}
if(note)note.textContent=!live?'':lock?'Screen stays on while connected.':'Keep this screen on, or the link may drop.'}
document.addEventListener('visibilitychange',check);setInterval(check,3000)})();
// player names, shared by all the games and remembered on this phone
window.akeemNames=[];
window.akeemClean=t=>String(t||'').replace(/[<>&{}]/g,'').trim().slice(0,12);
window.akeemMyName=()=>{try{return akeemClean(localStorage.getItem('akeem-name'))}catch(e){return''}};
window.akeemNameBox=box=>{const p=document.createElement('p'),i=document.createElement('input');i.placeholder='Your name';i.maxLength=12;i.value=akeemMyName();i.setAttribute('aria-label','Your name');i.style.cssText='font:inherit;padding:8px;border-radius:8px;border:0';
i.onchange=()=>{try{localStorage.setItem('akeem-name',i.value)}catch(e){}if(window.akeemRename)akeemRename()};p.appendChild(i);box.insertBefore(p,box.children[1]||null)};
addEventListener('DOMContentLoaded',()=>{const b=document.getElementById('phones');if(b)akeemNameBox(b)});
// guard the two-phone link against accidental drops, and rejoin by code after a drop
(()=>{const st=document.createElement('style');st.textContent='html,body{overscroll-behavior:none}';document.head.appendChild(st);
const Native=window.RTCPeerConnection;if(!Native)return;const all=new Set();
window.RTCPeerConnection=class extends Native{constructor(...a){super(...a);all.add(this)}};
const live=()=>[...all].some(p=>p.connectionState=='connected');
let join=null,was=false,tries=0,wait=0;
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button');if(!b||!e.isTrusted)return;const t=b.textContent.trim();if(t=='Join'){join=b;tries=0;was=false}else if(/^(Create|Make QR|Add a phone|Scan)/.test(t))join=null},true);
setInterval(()=>{if(live()){was=true;tries=0;wait=0}else if(was&&join&&tries<24&&!document.hidden&&++wait>=3){wait=0;tries++;join.click()}},2000);
addEventListener('beforeunload',e=>{if(live()){e.preventDefault();e.returnValue=''}});
addEventListener('DOMContentLoaded',()=>{const P=window.Peer;if(P)window.Peer=class extends P{constructor(...a){super(...a);this.on('disconnected',()=>setTimeout(()=>{if(!this.destroyed)this.reconnect()},1500))}}})})();
