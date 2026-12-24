// Two-phone play: WebRTC through PeerJS. Room maker is side 0, joiner is side 1.
function akeemNet(game,h){const N={on:false,side:0};let peer,conn;
const box=document.createElement('details');box.style.cssText='text-align:left;margin:8px auto;max-width:420px';
box.innerHTML='<summary>Play on two phones</summary><p><button>Create game</button></p><p><input inputmode="numeric" maxlength="5" placeholder="5-digit code" size="10"> <button>Join</button></p><p aria-live="polite">Both phones need internet.</p>';
document.querySelector('details').before(box);
const[make,join]=box.querySelectorAll('button'),code=box.querySelector('input'),say=t=>box.lastChild.textContent=t;
function drop(t){if(N.on){N.on=false;h.leave()}if(peer)peer.destroy();peer=conn=null;say(t)}
function wire(c,side){conn=c;c.on('open',()=>{N.on=true;N.side=side;say('Connected. You are '+h.names[side]+'.');h.join(side)});
c.on('data',h.data);c.on('close',()=>drop('The other phone left.'));c.on('error',()=>drop('Connection lost.'))}
function open(id,ready){if(!window.Peer)return say('No internet. Reconnect, then reload the page.');drop('Connecting...');
peer=id?new Peer(id):new Peer();peer.on('open',ready);peer.on('error',e=>drop(e.type=='peer-unavailable'?'No game with that code.':'Could not connect ('+e.type+'). Try again.'))}
make.onclick=()=>{const n=String(10000+Math.random()*90000|0);open('akeemgame-'+game+'-'+n,()=>say('Your code is '+n+'. Waiting for the other phone...'));
if(peer)peer.on('connection',c=>{if(conn)return c.close();wire(c,0)})};
join.onclick=()=>{const n=code.value.trim();open(null,()=>wire(peer.connect('akeemgame-'+game+'-'+n,{reliable:true}),1))};
addEventListener('pagehide',()=>{if(conn)conn.close()});
N.send=d=>{if(N.on)conn.send(d)};return N}
