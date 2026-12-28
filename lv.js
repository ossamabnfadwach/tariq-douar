let level=1;try{level=+localStorage.getItem('lvl')||1}catch(e){}
const need=Math.min(60+level*25,200);
let fuel=Math.max(110,230-level*15),time=Math.max(50,130-level*10);
let lx=px,lz=pz,tm=performance.now(),over=false;
let seed=level*97;
const rnd=()=>(seed=(seed*9301+49297)%233280)/233280;
function spot(){
  const side=rnd()<.5?-1:1;
  return [side*(10+rnd()*17),rnd()*24-12];
}
const rocks=[],mud=[],cans=[];
for(let i=0;i<Math.min(6+level*3,30);i++){
  const [x,z]=spot();
  rocks.push(part(new THREE.DodecahedronGeometry(1),0x6f6d68,x,1.5,z,scene));
}
for(let i=0;i<Math.min(3+level,10);i++){
  const [x,z]=spot();
  mud.push(part(new THREE.CylinderGeometry(2.2,2.2,.1,12),0x3b2a1c,x,1.08,z,scene));
}
for(let i=0;i<3;i++){
  const [x,z]=spot(),y=Math.max(1,H[idx(x,z)])+.8;
  cans.push(part(new THREE.CylinderGeometry(.5,.5,1.1,10),0xd9261c,x,y,z,scene));
}
const near=(o,r)=>Math.hypot(px-o.position.x,pz-o.position.z)<r;

const oldBridge=btn.onclick;
btn.onclick=()=>{
  if(stones<need){note='خاصك '+need+' ديال الحجر';noteT=2;return}
  stones-=need-NEED;oldBridge();
};
function end(title,label,next){
  over=true;
  document.body.insertAdjacentHTML('beforeend',
  '<div style="position:fixed;inset:0;z-index:8;background:#23343bee;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;font-size:26px">'+title+
  '<span id="go" style="background:#f2b21b;color:#23343b;padding:14px 30px;border-radius:30px">'+label+'</span></div>');
  document.getElementById('go').onclick=()=>{
    try{localStorage.setItem('lvl',next)}catch(e){}
    location.reload();
  };
}
const draw2=ren.render;
ren.render=(s,c)=>{
  const now=performance.now(),dt=Math.min(.1,(now-tm)/1000);tm=now;
  if(!over){
    if(rocks.some(r=>near(r,1.9))){px=lx;pz=lz;note='صخرة! دور عليها';noteT=1}
    if(mud.some(m=>near(m,2.2))){px=lx+(px-lx)*.35;pz=lz+(pz-lz)*.35}
    fuel-=Math.hypot(px-lx,pz-lz);time-=dt;
    cans.forEach(k=>{if(k.visible&&near(k,2)){k.visible=false;fuel+=50}});
    lx=px;lz=pz;
    if(won){
      const stars=time>45?3:time>20?2:1;
      end('ربحتي المرحلة '+level+' '+'⭐'.repeat(stars),'المرحلة الجاية',level+1);
    }else if(time<=0||fuel<=0){
      end(time<=0?'سالا الوقت':'سالا المازوط','عاود',level);
    }
  }else{px=lx;pz=lz}
  msg.textContent=noteT>0?note:'مرحلة '+level+' | ⏱ '+Math.ceil(time)+' | ⛽ '+Math.max(0,Math.ceil(fuel))+' | حجر '+Math.floor(stones)+(bridge?'':'/'+need);
  draw2(s,c);
};
