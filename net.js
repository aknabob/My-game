// Two-phone play: WebRTC through PeerJS. Room maker is side 0, joiner is side 1.
function akeemNet(game,h){const N={on:false,side:0};let peer,conn;
const box=document.createElement('details');box.style.cssText='text-align:left;margin:8px auto;max-width:420px';
box.innerHTML='<summary>Play on two phones</summary><p><button>Create game</button></p><p><input inputmode="numeric" maxlength="5" placeholder="5-digit code" size="10"> <button>Join</button></p><p aria-live="polite">With a code, both phones need internet.</p>';
document.querySelector('details').before(box);if(window.akeemNameBox)akeemNameBox(box);
const[make,join]=box.querySelectorAll('button'),code=box.querySelector('input[maxlength="5"]'),say=t=>box.lastChild.textContent=t;
const mine=()=>window.akeemMyName?akeemMyName():'';
window.akeemRename=()=>{if(N.on){akeemNames[N.side]=mine();conn.send({hello:mine()});h.redraw()}};
function drop(t){window.akeemNames=[];if(N.on){N.on=false;h.leave()}if(peer)peer.destroy();peer=conn=null;say(t)}
function wire(c,side){conn=c;c.on('open',()=>{N.on=true;N.side=side;say('Connected. You are '+h.names[side]+'.');akeemNames[side]=mine();h.join(side);c.send({hello:mine()})});
c.on('data',d=>{if(d&&d.hello!==undefined){akeemNames[1-side]=akeemClean(d.hello);h.redraw()}else h.data(d)});c.on('close',()=>drop('The other phone left.'));c.on('error',()=>drop('Connection lost.'))}
function open(id,ready){if(!window.Peer)return say('No internet. Reconnect, then reload the page.');drop('Connecting...');
peer=id?new Peer(id):new Peer();peer.on('open',ready);peer.on('error',e=>drop(e.type=='peer-unavailable'?'No game with that code.':'Could not connect ('+e.type+'). Try again.'))}
make.onclick=()=>{const n=String(10000+Math.random()*90000|0);open('akeemgame-'+game+'-'+n,()=>say('Your code is '+n+'. Waiting for the other phone...'));
if(peer)peer.on('connection',c=>{if(conn)return c.close();wire(c,0)})};
join.onclick=()=>{const n=code.value.trim();open(null,()=>wire(peer.connect('akeemgame-'+game+'-'+n,{reliable:true}),1))};
// Offline: hotspot + QR codes, no internet or server
const off=document.createElement('div');off.innerHTML='<p><b>Without internet (hotspot)</b></p><button>Make QR</button> <button>Scan to join</button><div></div>';box.appendChild(off);box.appendChild(box.querySelector('p[aria-live]'));
const[host,guest]=off.querySelectorAll('button'),area=off.lastChild;
function setup(){drop('Preparing...');area.innerHTML='';const pc=new RTCPeerConnection({iceServers:[]});peer={destroy(){pc.close();if(area.stop)area.stop();area.innerHTML=''}};return pc}
function channel(c,side){const h={};const w={on:(n,f)=>h[n]=f,send:d=>c.send(JSON.stringify(d)),close:()=>c.close()};wire(w,side);
c.onopen=()=>{area.innerHTML='';h.open()};c.onmessage=e=>h.data(JSON.parse(e.data));c.onclose=()=>{if(conn==w&&h.close)h.close()}}
// camera permission lets Chrome share the real hotspot address
const camera=()=>navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});
async function ready(pc){await pc.setLocalDescription();if(pc.iceGatheringState!='complete')await new Promise(ok=>{pc.onicegatheringstatechange=()=>pc.iceGatheringState=='complete'&&ok();setTimeout(ok,3000)});return JSON.stringify(pc.localDescription)}
function show(text){const q=qrcode(0,'L');q.addData(text);q.make();area.innerHTML='<div style="background:#fff;padding:12px;margin:8px 0">'+q.createSvgTag({scalable:true,margin:0})+'</div>'}
async function scan(){const s=await camera();area.innerHTML='<video playsinline muted style="width:100%"></video>';const v=area.firstChild,c=document.createElement('canvas');v.srcObject=s;await v.play();
return new Promise((ok,no)=>{let live=true;area.stop=()=>{live=false;s.getTracks().forEach(t=>t.stop());area.stop=null};
(function look(){if(!live)return;if(v.videoWidth){c.width=v.videoWidth;c.height=v.videoHeight;const x=c.getContext('2d');x.drawImage(v,0,0);const f=jsQR(x.getImageData(0,0,c.width,c.height).data,c.width,c.height);
if(f&&f.data.includes('"sdp"')){area.stop();return ok(f.data)}}requestAnimationFrame(look)})()})}
const fail=()=>drop('Offline link failed. Allow the camera, check both are on one hotspot, and try again.');
host.onclick=async()=>{try{const pc=setup();(await camera()).getTracks().forEach(t=>t.stop());channel(pc.createDataChannel('game'),0);
show(await ready(pc));say('Let the other phone scan this. Then tap the button below.');
const b=document.createElement('button');b.textContent='Scan their reply';area.appendChild(b);
b.onclick=async()=>{try{await pc.setRemoteDescription(JSON.parse(await scan()));say('Connecting...')}catch(e){fail()}};
pc.onconnectionstatechange=()=>pc.connectionState=='failed'&&fail()}catch(e){fail()}};
guest.onclick=async()=>{try{const pc=setup();say('Point the camera at the other phone’s QR.');pc.ondatachannel=e=>channel(e.channel,1);
await pc.setRemoteDescription(JSON.parse(await scan()));show(await ready(pc));say('Now let the other phone scan this reply.');
pc.onconnectionstatechange=()=>pc.connectionState=='failed'&&fail()}catch(e){fail()}};
addEventListener('pagehide',()=>{if(conn)conn.close()});
N.send=d=>{if(N.on)conn.send(d)};return N}
