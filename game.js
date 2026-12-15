(()=>{
const $=id=>document.getElementById(id),canvas=$('world'),ctx=canvas.getContext('2d');
const TILE=32,COLS=25,ROWS=16,DATA=window.QUESTIONS,STORE='logicquest-revised-v2';
const colors=[['#244b42','#326652','#426f58'],['#51405f','#71577b','#9a7c9e'],['#344c62','#456985','#6b88a0'],['#4e3d36','#725143','#a47a54'],['#3b4b36','#596a42','#81915a'],['#3a3d59','#565b83','#8189b2']];
let state={xp:0,coins:0,hp:5,realm:0,cleared:[],items:[],challenge:0,gender:'male',savedAt:null};
try{const s=JSON.parse(localStorage.getItem(STORE)||'null');if(s)state={...state,...s};}catch(e){}
if(state.realm>=DATA.length){state={xp:0,coins:0,hp:5,realm:0,cleared:[],items:[],challenge:0,gender:'male',savedAt:null};}
state.gender=state.gender==='female'?'female':'male';
state.cleared=state.cleared.filter(i=>i<DATA.length);
let player={x:2.5,y:8.5},keys={},touch=null,frame=0,modalOpen=false,toastTimer=null,lastHit=0,guard={x:3.5,y:3.5,mode:'patrol',alert:0,waypoint:0};
const patrolRoutes=[[[3.5,3.5],[21.5,3.5],[21.5,12.5],[3.5,12.5]],[[3.5,12.5],[3.5,3.5],[21.5,3.5],[21.5,12.5]],[[21.5,3.5],[21.5,12.5],[3.5,12.5],[3.5,3.5]],[[21.5,12.5],[3.5,12.5],[3.5,3.5],[21.5,3.5]],[[3.5,3.5],[3.5,12.5],[21.5,12.5],[21.5,3.5]],[[21.5,12.5],[21.5,3.5],[3.5,3.5],[3.5,12.5]]];

let dashUntil=0,dashCooldownUntil=0,dashVector=[1,0],lastMove=[1,0];
let guardPath=[],guardPathIndex=0,guardPathTick=0,guardLastX=guard.x,guardLastY=guard.y,guardStuck=0;

function dash(){
 const now=Date.now();
 if(modalOpen||now<dashCooldownUntil)return;
 let dx=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
 let dy=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);
 if(!dx&&!dy&&touch){dx=touch[0];dy=touch[1];}
 if(!dx&&!dy){dx=lastMove[0];dy=lastMove[1];}
 const len=Math.hypot(dx,dy)||1;dashVector=[dx/len,dy/len];
 dashUntil=now+175;dashCooldownUntil=now+900;
}

function findPath(sx,sy,tx,ty){
 const start=[Math.floor(sx),Math.floor(sy)],goal=[Math.floor(tx),Math.floor(ty)];
 const key=(x,y)=>x+','+y, q=[start], prev=new Map([[key(...start),null]]);
 let found=false;
 for(let i=0;i<q.length&&i<900;i++){
  const [x,y]=q[i];
  if(x===goal[0]&&y===goal[1]){found=true;break;}
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const nx=x+dx,ny=y+dy,k=key(nx,ny);
   if(!blocked(nx,ny)&&!prev.has(k)){prev.set(k,key(x,y));q.push([nx,ny]);}
  }
 }
 if(!found)return [];
 const path=[];let cur=key(...goal);
 while(cur){const [x,y]=cur.split(',').map(Number);path.push([x+.5,y+.5]);cur=prev.get(cur);}
 path.reverse();return path;
}

function patrolMove(target,speed){
 if(!guardPath.length||guardPathTick===0||guardPathIndex>=guardPath.length){
  guardPath=findPath(guard.x,guard.y,target[0],target[1]);
  guardPathIndex=guardPath.length>1?1:0;
  guardPathTick=frame+999999;
 }
 if(Math.hypot(guard.x-guardLastX,guard.y-guardLastY)<.003)guardStuck++;
 else guardStuck=0;
 guardLastX=guard.x;guardLastY=guard.y;
 if(guardStuck>24){guardPathTick=0;guardStuck=0;}
 if(!guardPath.length)return false;
 const waypoint=guardPath[Math.min(guardPathIndex,guardPath.length-1)];
 const dx=waypoint[0]-guard.x,dy=waypoint[1]-guard.y,len=Math.hypot(dx,dy);
 if(len<.10){guardPathIndex++;return true;}
 const step=Math.min(speed,len),gx=guard.x+dx/len*step,gy=guard.y+dy/len*step;
 if(walkable(gx,guard.y))guard.x=gx;
 if(walkable(guard.x,gy))guard.y=gy;
 return true;
}

const npc=[{x:20.5,y:3.5},{x:20.5,y:11.5},{x:20.5,y:3.5},{x:20.5,y:11.5},{x:20.5,y:3.5},{x:20.5,y:11.5}];
const gate={x:22.5,y:7.5};
const obstacleSets=[
 [[6,3,1,3],[8,7,3,1],[12,3,2,2],[15,7,1,3],[9,11,3,1],[17,10,2,2]],
 [[6,3,3,1],[10,4,1,3],[13,3,3,1],[7,8,1,3],[10,9,3,1],[15,7,1,3],[17,10,2,2]],
 [[6,3,2,2],[10,3,3,1],[15,3,2,2],[7,7,3,1],[12,6,1,3],[15,8,3,1],[9,11,2,2],[17,11,1,2]],
 [[6,3,1,5],[7,3,4,1],[11,5,1,3],[12,7,4,1],[16,3,1,4],[7,10,1,3],[8,12,4,1],[15,10,2,3]],
 [[6,3,2,2],[9,3,1,4],[12,3,3,1],[16,4,2,2],[6,8,3,1],[11,8,2,3],[15,8,1,3],[8,12,2,1],[14,12,3,1]],
 [[6,3,4,1],[11,3,2,2],[15,3,3,1],[7,5,1,4],[9,6,3,1],[13,7,1,4],[16,6,2,1],[6,10,3,1],[10,11,2,2],[15,11,3,1]]
];

function realm(){return DATA[state.realm];}
function blocked(tx,ty){
 if(tx<0||ty<0||tx>=COLS||ty>=ROWS||tx===0||ty===0||tx===COLS-1||ty===ROWS-1)return true;
 return obstacleSets[state.realm].some(([x,y,w,h])=>tx>=x&&tx<x+w&&ty>=y&&ty<y+h);
}
function walkable(x,y){return !blocked(Math.floor(x),Math.floor(y));}
function save(){state.savedAt=new Date().toISOString();localStorage.setItem(STORE,JSON.stringify(state));}
function hasSave(){try{const v=JSON.parse(localStorage.getItem(STORE)||'null');return !!v&&(v.xp>0||v.realm>0||v.challenge>0||v.cleared?.length>0);}catch(e){return false;}}
function manualSave(){save();notify('Game tersimpan! XP: '+state.xp);renderUI();}
function notify(t){let el=$('toast');el.textContent=t;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),1900);}

function resetPlayer(){
 player={x:2.5,y:8.5};
 const p=patrolRoutes[state.realm][0];
 guard={x:p[0],y:p[1],mode:'patrol',alert:0,waypoint:0};
 lastHit=0;guardPath=[];guardPathIndex=0;guardPathTick=0;guardLastX=guard.x;guardLastY=guard.y;guardStuck=0;
}

function renderUI(){
 $('xp').textContent=state.xp;$('hp').textContent=state.hp;$('coins').textContent=state.coins;$('progress').textContent=state.cleared.length+'/'+DATA.length;
 $('realmNo').textContent='REALM '+String(state.realm+1).padStart(2,'0');$('realmName').textContent=realm().realm;
 $('objective').textContent=state.challenge<realm().challenges.length?'Temui '+realm().npc+' · Tantangan '+(state.challenge+1)+'/'+realm().challenges.length:'Semua tantangan selesai. Cari portal di sisi kanan.';
 $('questList').innerHTML=DATA.map((r,i)=>`<div class="quest ${state.cleared.includes(i)?'done':''}"><span class="qicon">${state.cleared.includes(i)?'✓':i===state.realm?'✦':'◇'}</span><span>${r.realm}</span></div>`).join('');
 $('inventory').innerHTML=state.items.length?state.items.map(x=>`<span class="item">${x}</span>`).join(''):'Belum ada artefak.';
 const ranks=['NOVICE THINKER','LOGIC APPRENTICE','PATTERN SEEKER','CIPHER ADEPT','BOOLEAN ARCHITECT','MASTER OF DISCRETE'];let ri=Math.min(5,Math.floor(state.xp/180));$('rank').textContent=ranks[ri];$('meter').style.width=(state.xp%180)/180*100+'%';$('rankHint').textContent=(180-state.xp%180)+' XP menuju rank berikutnya.';
 $('mapList').innerHTML=DATA.map((r,i)=>`<div class="maprow ${i===state.realm?'active':''} ${state.cleared.includes(i)?'done':''}"><span>${r.icon} ${r.realm}</span><span>${state.cleared.includes(i)?'✓':i>state.realm?'🔒':'•'}</span></div>`).join('');
}
function hash2(x,y){let n=(x*374761393+y*668265263+state.realm*1442695041)|0;n=(n^(n>>>13))*1274126177;return (n^(n>>>16))>>>0;}

function drawTree(cx,cy,variant){
 const x=cx*TILE+16,y=cy*TILE+19,sc=variant===0?1:variant===1?.82:1.12;
 ctx.fillStyle='#0006';ctx.beginPath();ctx.ellipse(x+3,y+9,13*sc,6*sc,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#65472f';ctx.fillRect(x-3*sc,y-5*sc,6*sc,15*sc);
 ctx.fillStyle='#254b38';ctx.beginPath();ctx.arc(x,y-8*sc,12*sc,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#397052';ctx.beginPath();ctx.arc(x-5*sc,y-11*sc,7*sc,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#5c8b58';ctx.beginPath();ctx.arc(x+4*sc,y-14*sc,5*sc,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#ffffff20';ctx.beginPath();ctx.arc(x-4*sc,y-13*sc,3*sc,0,Math.PI*2);ctx.fill();
}

function drawRock(cx,cy,variant){
 const x=cx*TILE+16,y=cy*TILE+19,sc=variant===0?.8:1;
 ctx.fillStyle='#0005';ctx.beginPath();ctx.ellipse(x+2,y+5,12*sc,5*sc,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#68737a';ctx.beginPath();ctx.moveTo(x-12*sc,y+3*sc);ctx.lineTo(x-8*sc,y-8*sc);ctx.lineTo(x+1*sc,y-13*sc);ctx.lineTo(x+11*sc,y-6*sc);ctx.lineTo(x+13*sc,y+4*sc);ctx.closePath();ctx.fill();
 ctx.fillStyle='#9aa4a5';ctx.beginPath();ctx.moveTo(x-8*sc,y-7*sc);ctx.lineTo(x+1*sc,y-13*sc);ctx.lineTo(x+5*sc,y-5*sc);ctx.lineTo(x-2*sc,y-2*sc);ctx.closePath();ctx.fill();
 ctx.fillStyle='#414c54';ctx.fillRect(x+4*sc,y,5*sc,3*sc);
}

function drawWallTile(x,y){
 const px=x*TILE,py=y*TILE;
 ctx.fillStyle='#0006';ctx.fillRect(px+3,py+6,27,25);
 ctx.fillStyle='#62666a';ctx.fillRect(px+2,py+2,28,25);
 ctx.fillStyle='#92918a';ctx.fillRect(px+2,py+2,28,5);
 ctx.fillStyle='#454b50';ctx.fillRect(px+2,py+23,28,5);
 ctx.strokeStyle='#343b40';ctx.lineWidth=1;ctx.strokeRect(px+2,py+2,28,26);
 ctx.beginPath();ctx.moveTo(px+15,py+7);ctx.lineTo(px+15,py+15);ctx.moveTo(px+2,py+17);ctx.lineTo(px+14,py+17);ctx.stroke();
}

function drawGuard(){
 const x=guard.x*TILE,y=guard.y*TILE;
 ctx.fillStyle='#0008';ctx.beginPath();ctx.ellipse(x,y+11,13,6,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=guard.mode==='chase'?'#24151d':'#171a25';
 ctx.beginPath();ctx.moveTo(x-10,y-3);ctx.lineTo(x-13,y+12);ctx.lineTo(x-8,y+17);ctx.lineTo(x+9,y+17);ctx.lineTo(x+13,y+11);ctx.lineTo(x+9,y-4);ctx.closePath();ctx.fill();
 ctx.fillStyle='#30212d';ctx.beginPath();ctx.arc(x,y-7,11,Math.PI,0);ctx.lineTo(x+8,y+1);ctx.lineTo(x-8,y+1);ctx.closePath();ctx.fill();
 ctx.fillStyle='#090b12';ctx.beginPath();ctx.ellipse(x,y-4,7,8,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=guard.mode==='chase'?'#ff4b48':'#d7a35c';
 ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=guard.mode==='chase'?12:5;
 ctx.fillRect(x-5,y-5,3,2);ctx.fillRect(x+2,y-5,3,2);ctx.shadowBlur=0;
 ctx.strokeStyle='#0b0d13';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x-8,y+14);ctx.lineTo(x-11,y+20);ctx.moveTo(x+8,y+14);ctx.lineTo(x+11,y+20);ctx.stroke();
 if(guard.mode==='chase'){ctx.fillStyle='#ff625c';ctx.font='bold 14px monospace';ctx.textAlign='center';ctx.fillText('!',x,y-23);}
}

function drawQuestNPC(n){
 const x=n.x*TILE,y=n.y*TILE;
 const robes=['#8b6738','#76518d','#3d718c','#936044','#587244','#625b9b'];
 ctx.fillStyle='#0007';ctx.beginPath();ctx.ellipse(x,y+12,12,5,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#292833';ctx.fillRect(x-7,y+6,5,8);ctx.fillRect(x+2,y+6,5,8);
 ctx.fillStyle='#594536';ctx.fillRect(x-8,y+12,6,3);ctx.fillRect(x+2,y+12,6,3);
 ctx.fillStyle=robes[state.realm];ctx.beginPath();ctx.moveTo(x-9,y-5);ctx.lineTo(x-11,y+9);ctx.lineTo(x-7,y+12);ctx.lineTo(x+7,y+12);ctx.lineTo(x+11,y+9);ctx.lineTo(x+9,y-5);ctx.closePath();ctx.fill();
 ctx.fillStyle='#d5bd8a';ctx.fillRect(x-8,y+2,16,2);ctx.fillRect(x-2,y+2,4,4);
 ctx.fillStyle='#b68b63';ctx.fillRect(x-12,y-3,4,10);ctx.fillRect(x+8,y-3,4,10);
 ctx.fillStyle='#d4b27c';ctx.fillRect(x-11,y+5,3,3);ctx.fillRect(x+8,y+5,3,3);
 ctx.fillStyle='#d5a27c';ctx.beginPath();ctx.arc(x,y-10,7,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=state.realm===3?'#d8d0c0':'#44332d';ctx.beginPath();ctx.arc(x,y-13,8,Math.PI,Math.PI*2);ctx.lineTo(x+7,y-8);ctx.lineTo(x+4,y-11);ctx.lineTo(x-7,y-8);ctx.closePath();ctx.fill();
 ctx.fillStyle='#28232a';ctx.fillRect(x-4,y-10,2,2);ctx.fillRect(x+3,y-10,2,2);
 ctx.fillStyle='#f1dfc2';ctx.fillRect(x-2,y-6,4,1);
 ctx.fillStyle='#d6bd83';ctx.fillRect(x-10,y-4,4,3);ctx.fillRect(x+6,y-4,4,3);
 ctx.fillStyle='#76543a';ctx.fillRect(x+8,y-1,4,7);
 ctx.fillStyle='#fff';ctx.font='10px monospace';ctx.textAlign='center';ctx.fillText(realm().npc,x,y-25);
}

function drawPlayer(){
 const x=player.x*TILE,y=player.y*TILE;
 ctx.fillStyle='#0006';ctx.beginPath();ctx.ellipse(x,y+12,11,5,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#272d38';ctx.fillRect(x-8,y+5,6,9);ctx.fillRect(x+2,y+5,6,9);
 ctx.fillStyle='#57463c';ctx.fillRect(x-9,y+11,7,4);ctx.fillRect(x+2,y+11,7,4);
 ctx.fillStyle=state.gender==='female'?'#76517d':'#31546a';
 if(state.gender==='female'){
  ctx.beginPath();ctx.moveTo(x-8,y-5);ctx.lineTo(x-10,y+8);ctx.lineTo(x-7,y+12);ctx.lineTo(x+7,y+12);ctx.lineTo(x+10,y+8);ctx.lineTo(x+8,y-5);ctx.closePath();ctx.fill();
 }else{ctx.fillRect(x-9,y-5,18,13);}
 ctx.fillStyle='#527b88';ctx.fillRect(x-10,y-4,4,8);ctx.fillRect(x+6,y-4,4,8);
 ctx.fillStyle='#c5a66d';ctx.fillRect(x-8,y+3,16,2);
 ctx.fillStyle='#d7b878';ctx.fillRect(x-2,y+3,4,3);
 ctx.fillStyle='#d6a47d';ctx.beginPath();ctx.arc(x,y-10,7,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=state.gender==='female'?'#3b2428':'#382a28';ctx.beginPath();
 if(state.gender==='female'){
  ctx.arc(x,y-12,9,Math.PI,Math.PI*2);ctx.lineTo(x+9,y+1);ctx.lineTo(x+6,y+4);ctx.lineTo(x+6,y-8);ctx.lineTo(x-7,y-8);ctx.lineTo(x-8,y+3);ctx.lineTo(x-10,y-2);ctx.closePath();
 }else{
  ctx.arc(x,y-13,8,Math.PI,Math.PI*2);ctx.lineTo(x+7,y-9);ctx.lineTo(x+4,y-12);ctx.lineTo(x-7,y-8);ctx.closePath();
 }
 ctx.fill();
 ctx.fillStyle='#28232a';ctx.fillRect(x-4,y-10,2,2);ctx.fillRect(x+3,y-10,2,2);
 ctx.fillStyle='#e9d6b4';ctx.fillRect(x-3,y-6,6,1);
 ctx.fillStyle='#8c6844';ctx.fillRect(x+8,y-3,4,9);
 ctx.fillStyle='#c39a5d';ctx.fillRect(x+9,y-2,2,2);
 if(Date.now()<dashUntil){
  ctx.globalAlpha=.24;ctx.fillStyle='#a9d9ed';ctx.beginPath();
  ctx.ellipse(x-dashVector[0]*18,y-dashVector[1]*18,12,6,Math.atan2(dashVector[1],dashVector[0]),0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
 }
}

function draw(){
 frame++;let pal=colors[state.realm];ctx.clearRect(0,0,canvas.width,canvas.height);
 for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){
  let wall=blocked(x,y);ctx.fillStyle=wall?'#26313a':pal[(x*7+y*3+state.realm)%3];ctx.fillRect(x*TILE,y*TILE,TILE,TILE);
  ctx.fillStyle=wall?'#ffffff12':'#ffffff0b';ctx.fillRect(x*TILE,y*TILE,TILE,2);ctx.fillRect(x*TILE,y*TILE,2,TILE);
  if(!wall){
   const h=hash2(x,y);
   if(h%19===0 && Math.hypot(npc[state.realm].x-x,npc[state.realm].y-y)>1.8 && Math.hypot(gate.x-x,gate.y-y)>1.8){
    if(state.realm===0)drawTree(x,y,(h>>4)%3);
    else if(state.realm===2||state.realm===4)drawRock(x,y,(h>>5)%2);
    else if(state.realm===1||state.realm===3||state.realm===5){
     ctx.fillStyle='#777b7a';ctx.fillRect(x*TILE+7,y*TILE+19,18,5);
     ctx.fillStyle='#a0a09a';ctx.fillRect(x*TILE+9,y*TILE+17,13,3);
    }
   }else if(h%13===0){
    ctx.fillStyle='#ffffff18';ctx.fillRect(x*TILE+7,y*TILE+8,2,2);ctx.fillRect(x*TILE+21,y*TILE+22,2,2);
   }
  }else drawWallTile(x,y);
 }

 // Penjaga berpatroli saat pemain jauh, dan hanya mengejar ketika pemain masuk radius deteksi.
 const n=npc[state.realm];
 const distanceToPlayer=Math.hypot(player.x-guard.x,player.y-guard.y);
 const detectionRange=4.5;

 if(distanceToPlayer<=detectionRange){
  if(guard.mode!=='chase'){guardPath=[];guardPathIndex=0;guardPathTick=0;}
  guard.mode='chase';
  guard.alert=Math.min(1,guard.alert+.12);
  const chaseSpeed=[.075,.080,.085,.090,.095,.100][state.realm]||.08;
  if(frame>=guardPathTick){
   guardPath=findPath(guard.x,guard.y,player.x,player.y);
   guardPathIndex=guardPath.length>1?1:0;
   guardPathTick=frame+8;
  }
  if(guardPath.length){
   const waypoint=guardPath[Math.min(guardPathIndex,guardPath.length-1)];
   const dx=waypoint[0]-guard.x,dy=waypoint[1]-guard.y,len=Math.hypot(dx,dy);
   if(len<.10)guardPathIndex++;
   else{
    const step=Math.min(chaseSpeed,len),gx=guard.x+dx/len*step,gy=guard.y+dy/len*step;
    if(walkable(gx,guard.y))guard.x=gx;
    if(walkable(guard.x,gy))guard.y=gy;
   }
  }
 }else{
  if(guard.mode==='chase'){guardPath=[];guardPathIndex=0;guardPathTick=0;guardStuck=0;}
  guard.mode='patrol';
  guard.alert=Math.max(0,guard.alert-.06);
  const patrolTarget=patrolRoutes[state.realm][guard.waypoint];
  if(Math.hypot(guard.x-patrolTarget[0],guard.y-patrolTarget[1])<.18){
   guard.waypoint=(guard.waypoint+1)%patrolRoutes[state.realm].length;
   guardPath=[];guardPathIndex=0;guardPathTick=0;
  }
  patrolMove(patrolRoutes[state.realm][guard.waypoint],.034);
 }

 drawGuard();
 drawQuestNPC(n);

 ctx.fillStyle=state.challenge>=realm().challenges.length?'#e7b96c':'#485463';
 ctx.beginPath();ctx.ellipse(gate.x*TILE,gate.y*TILE,13,19,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#101923';ctx.beginPath();ctx.ellipse(gate.x*TILE,gate.y*TILE,8,14,0,0,Math.PI*2);ctx.fill();

 drawPlayer();
 if(Math.hypot(player.x-n.x,player.y-n.y)<1.8){
  ctx.fillStyle='#fff';ctx.font='bold 12px monospace';ctx.fillText('E  INTERACT',n.x*TILE,n.y*TILE+28);
 }
 if(state.challenge>=realm().challenges.length&&Math.hypot(player.x-gate.x,player.y-gate.y)<2){
  ctx.fillStyle='#fff';ctx.fillText('E  ENTER PORTAL',gate.x*TILE,gate.y*TILE+34);
 }
 requestAnimationFrame(draw);
}

function hitGuard(){
 const d=Math.hypot(player.x-guard.x,player.y-guard.y);
 if(d<.62&&Date.now()-lastHit>1400){
  lastHit=Date.now();state.hp--;player.x=2.5;player.y=8.5;
  guard.mode='chase';
  let p=patrolRoutes[state.realm][guard.waypoint];guard.x=p[0];guard.y=p[1];
  guardPath=[];guardPathIndex=0;guardPathTick=0;
  if(state.hp<=0){state.hp=5;state.xp=Math.max(0,state.xp-20);notify('Checkpoint! Nyawa dipulihkan, XP -20.');}
  else notify('Tertangkap penjaga! Kembali ke checkpoint.');
  save();renderUI();
 }
}

function move(dx,dy){
 if(modalOpen)return;
 if(dx||dy){const len=Math.hypot(dx,dy)||1;lastMove=[dx/len,dy/len];}
 const dashing=Date.now()<dashUntil,amount=dashing?.34:.13;
 let nx=player.x+dx*amount,ny=player.y+dy*amount;
 if(walkable(nx,player.y))player.x=nx;
 if(walkable(player.x,ny))player.y=ny;
 hitGuard();
}

function interact(){
 if(modalOpen)return;
 let n=npc[state.realm];
 if(Math.hypot(player.x-n.x,player.y-n.y)<2){openChallenge();return;}
 if(state.challenge>=realm().challenges.length&&Math.hypot(player.x-gate.x,player.y-gate.y)<2){nextRealm();return;}
 notify('Dekati penjaga misi atau portal.');
}

function openChallenge(){
 let r=realm(),c=r.challenges[state.challenge];if(!c)return;
 modalOpen=true;let body=$('modalContent');
 body.innerHTML=`<div class="tag">${r.icon} ${r.topic.toUpperCase()} · SOAL ${state.challenge+1}/${r.challenges.length}</div><h2>${c.title}</h2><p>${r.intro}</p><div class="question"><div class="tag">CHALLENGE</div><h3>${c.q}</h3>${c.type==='mcq'?'<div class="answers">'+c.opts.map((o,i)=>`<button class="answer" data-answer="${i}">${String.fromCharCode(65+i)}. ${o}</button>`).join('')+'</div>':'<input class="short" id="shortAnswer" placeholder="Ketik jawaban..." autocomplete="off">'}</div><div id="hintBox" class="feedback hidden"></div><div id="result"></div><div class="modal-actions"><button id="hintBtn" class="ghost">PETUNJUK</button><button id="submitAnswer">KIRIM JAWABAN</button><button id="nextChallenge" class="hidden">LANJUTKAN →</button></div>`;
 let selected=-1,locked=false;
 body.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{if(locked)return;selected=+b.dataset.answer;body.querySelectorAll('.answer').forEach(x=>x.classList.toggle('selected',x===b));});
 $('hintBtn').onclick=()=>{$('hintBox').textContent='PETUNJUK: '+c.hint;$('hintBox').classList.toggle('hidden');};
 $('submitAnswer').onclick=()=>{
  if(locked)return;
  let ok=c.type==='mcq'?selected===c.a:$('shortAnswer').value.trim().toLowerCase().replace(/\s+/g,'')===String(c.answer).toLowerCase().replace(/\s+/g,'');
  if(!ok){$('result').innerHTML='<div class="feedback bad">Jawaban belum tepat. Coba lagi atau gunakan petunjuk.</div>';return;}
  locked=true;state.xp+=40;state.coins+=8;state.challenge++;
  if(state.challenge>=r.challenges.length&&!state.cleared.includes(state.realm)){state.cleared.push(state.realm);state.items.push(r.artifact);state.xp+=60;}
  save();renderUI();
  $('result').innerHTML=`<div class="feedback">✓ BENAR! +40 XP, +8 koin.<br>${c.explain||c.ex}</div>`;
  $('submitAnswer').classList.add('hidden');$('hintBtn').classList.add('hidden');$('nextChallenge').classList.remove('hidden');
 };
 $('nextChallenge').onclick=()=>{closeModal();if(state.challenge>=r.challenges.length)notify('Realm selesai! Portal sudah terbuka.');else openChallenge();};
 $('modal').classList.remove('hidden');
}

function closeModal(){modalOpen=false;$('modal').classList.add('hidden');}

function nextRealm(){
 if(state.realm<DATA.length-1){state.realm++;state.challenge=0;resetPlayer();save();renderUI();notify('Memasuki '+realm().realm+'!');}
 else finish();
}

function finish(){
 $('game').classList.add('hidden');$('ending').classList.remove('hidden');
 $('finalText').textContent=`Kamu menaklukkan ${DATA.length} realm dengan ${state.xp} XP dan mengumpulkan ${state.items.length} artefak.`;
}

function start(reset=false){
 if(reset){state={xp:0,coins:0,hp:5,realm:0,cleared:[],items:[],challenge:0,gender:selectedGender,savedAt:null};save();}
 else{state.gender=state.gender||selectedGender;}
 $('intro').classList.add('hidden');$('ending').classList.add('hidden');$('game').classList.remove('hidden');
 renderUI();resetPlayer();
}

function resetAll(){if(confirm('Hapus seluruh progres LogicQuest?')){start(true);notify('Progres direset.');}}

let selectedGender=state.gender||'male';
function chooseGender(g){
 selectedGender=g;
 document.querySelectorAll('[data-gender]').forEach(b=>b.classList.toggle('chosen',b.dataset.gender===g));
}

document.addEventListener('keydown',e=>{
 let k=e.key.toLowerCase();
 if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();
 keys[k]=true;
 if(k===' '&&!e.repeat)dash();
 if(k==='e')interact();
 if(k==='escape')closeModal();
});
document.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);

function movementLoop(){
 if(Date.now()<dashUntil){move(dashVector[0],dashVector[1]);}
 else{
  if(keys.w||keys.arrowup)move(0,-1);
  if(keys.s||keys.arrowdown)move(0,1);
  if(keys.a||keys.arrowleft)move(-1,0);
  if(keys.d||keys.arrowright)move(1,0);
  if(touch)move(touch[0],touch[1]);
 }
 requestAnimationFrame(movementLoop);
}

document.querySelectorAll('[data-dir]').forEach(b=>{
 let vec={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[b.dataset.dir];
 b.addEventListener('pointerdown',e=>{e.preventDefault();touch=vec;});
 ['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>touch=null));
});

$('mobileInteract').onclick=interact;
const saveBtn=$('saveGame');if(saveBtn)saveBtn.onclick=manualSave;
const dashBtn=$('mobileDash');
if(dashBtn){dashBtn.addEventListener('pointerdown',e=>{e.preventDefault();dash();});}
document.querySelectorAll('[data-gender]').forEach(b=>b.addEventListener('click',()=>chooseGender(b.dataset.gender)));
chooseGender(selectedGender);
$('continue').disabled=!hasSave();
$('play').onclick=()=>start(true);
$('continue').onclick=()=>start(false);
$('close').onclick=closeModal;
$('modal').addEventListener('click',e=>{if(e.target===$('modal'))closeModal();});
$('reset').onclick=resetAll;

$('journalBtn').onclick=()=>{
 modalOpen=true;
 $('modalContent').innerHTML='<div class="tag">EXPLORER JOURNAL</div><h2>Catatan Petualangan</h2>'+DATA.map((r,i)=>`<p>${state.cleared.includes(i)?'✓':'◇'} <b>${r.realm}</b><br><small>${r.topic} · ${r.challenges.length} soal</small></p>`).join('');
 $('modal').classList.remove('hidden');
};

$('replay').onclick=()=>start(true);
renderUI();requestAnimationFrame(draw);requestAnimationFrame(movementLoop);
})();