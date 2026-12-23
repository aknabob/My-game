// original tunes: digits are notes, - is a rest
const AKEEM_TUNES={'Market Marimba':['024-32454-23120-',131,0],'Highlife Morning':['4-542-4-5-754-2-4-542-12-320-0--',131,1],'Talking Drum':['0-0-3-2-0-0-5-3-',98,2],'Moonlight Calm':['0---2---4---3---1---3---2---0---',110,3],'Festival Day':['5754245-7875457-4542124-5457875-',131,1],'Village Flute':['2--34--56--43--21--23--42--10---',147,3],'River Walk':['0243546-5324132-',123,0]};
const NOTES=[262,294,330,392,440,523,587,659,784];
let pick=localStorage.getItem('akeem-tune')||'Play all';
function akeemStep(beat,tone,v){const names=Object.keys(AKEEM_TUNES);
const name=AKEEM_TUNES[pick]?pick:names[(beat/96|0)%names.length];const[m,bass,style]=AKEEM_TUNES[name];const k=beat%m.length,n=m[k];
if(n!='-')tone(NOTES[+n],style==3?1.3:.5,v);
if(style==1&&n!='-')setTimeout(()=>tone(NOTES[+n]*2,.12,v/3),165);
if(k%4==0){tone(style==3?bass*1.5:bass,.9,v);if(style!=3)tone(70,.25,v*2)}
if(style==2){tone(k%3?150:105,.15,v*1.5);setTimeout(()=>tone(190,.1,v),165)}
if(style==1&&k%4==2)tone(bass*1.5,.2,v)}
addEventListener('DOMContentLoaded',()=>{const bar=document.createElement('div');bar.style.cssText='display:flex;justify-content:space-between;gap:8px;max-width:760px;margin:0 auto 6px';
bar.innerHTML='<a href="index.html" style="color:#f4c46a;padding:6px">‹ Akeem’s Game</a><select aria-label="Music tune" style="padding:6px;border-radius:8px"></select>';
const s=bar.lastChild;['Play all',...Object.keys(AKEEM_TUNES)].forEach(n=>s.add(new Option('♪ '+n,n)));s.value=pick;s.onchange=()=>{pick=s.value;localStorage.setItem('akeem-tune',pick)};document.body.prepend(bar)});
