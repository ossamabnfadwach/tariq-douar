ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
scene.fog=new THREE.Fog(0xbcd3de,30,75);
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-25,right:25,top:25,bottom:-25,far:90});
scene.add(sun.target);
scene.children.forEach(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true}});
const ground=scene.children.find(m=>m.geometry===geo);
ground.castShadow=false;
ground.material.flatShading=true;
scene.children.forEach(m=>{if(m.isMesh&&m.geometry.parameters.width===10){
  m.material.transparent=true;m.material.opacity=.8}});

function part(g,c,x,y,z,p){
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:c,roughness:.7,flatShading:true}));
  m.position.set(x,y,z);m.castShadow=true;p.add(m);return m;
}
// trees and rocks
const deco={};
for(let i=0;i<W*D;i++){
  if(road[i]||H[i]<1||Math.abs(i%W-OX)<8||Math.random()>.07)continue;
  const g=new THREE.Group();g.position.set(i%W-OX,H[i],Math.floor(i/W)-OZ);scene.add(g);deco[i]=g;
  if(Math.random()<.7){
    part(new THREE.CylinderGeometry(.12,.18,.8,6),0x5b3d26,0,.4,0,g);
    part(new THREE.ConeGeometry(.8,1.4,7),0x2f5d34,0,1.3,0,g);
    part(new THREE.ConeGeometry(.6,1.1,7),0x3b7040,0,2,0,g);
  }else part(new THREE.DodecahedronGeometry(.45),0x8b8984,0,.25,0,g);
}
const oldPaint=paint;
paint=i=>{
  oldPaint(i);
  const a=geo.attributes.color,n=.82+((i*7919)%37)/100;
  a.setXYZ(i,a.getX(i)*n,a.getY(i)*n,a.getZ(i)*n);
  if(road[i]&&deco[i])deco[i].visible=false;
};
for(let i=0;i<W*D;i++)paint(i);refresh();

// bulldozer details
for(const z of[-.7,.7])for(const x of[-.9,-.3,.3,.9])
  part(new THREE.CylinderGeometry(.24,.24,.56,10),0x555555,x,.28,z,dz).rotation.x=Math.PI/2;
part(new THREE.BoxGeometry(.7,.55,.94),0x9fd0ea,-.38,1.6,0,dz);
part(new THREE.BoxGeometry(1.1,.12,1.1),0x14756b,-.4,2,0,dz);
part(new THREE.CylinderGeometry(.08,.08,.8,8),0x222222,.6,1.4,.25,dz);
for(const z of[-.6,.6])part(new THREE.BoxGeometry(1,.12,.12),0xbbbbbb,1.05,.6,z,dz);

// chase camera
const draw=ren.render.bind(ren),target=new THREE.Vector3(),eye=cam.position.clone();
ren.render=(s,c)=>{
  target.set(px-Math.cos(ang)*9,7,pz+Math.sin(ang)*9);
  eye.lerp(target,.08);c.position.copy(eye);
  c.lookAt(px+Math.cos(ang)*3,1,pz-Math.sin(ang)*3);
  sun.position.set(px+10,30,pz+15);sun.target.position.set(px,0,pz);
  draw(s,c);
};

// landscape controls
document.head.insertAdjacentHTML('beforeend',`<style>
button{opacity:.85;width:76px;height:76px;border-radius:50%}
#left{left:24px;bottom:24px}#right{left:120px;bottom:24px}
#up{left:auto;right:24px;bottom:112px}#down{left:auto;right:24px;bottom:24px}
#bridge{right:auto;left:calc(50% - 65px);bottom:16px;width:130px;height:52px;border-radius:26px}
#rot{display:none;position:fixed;inset:0;background:#23343b;color:#fff;z-index:9;align-items:center;justify-content:center;font-size:22px}
@media (orientation:portrait){#rot{display:flex}}
</style>`);
document.body.insertAdjacentHTML('beforeend','<div id="rot">دور التيليفون بالعرض 🔄</div>');
oncontextmenu=e=>e.preventDefault();
addEventListener('pointerup',()=>{
  const e=document.documentElement;
  if(!document.fullscreenElement&&e.requestFullscreen)e.requestFullscreen().catch(()=>{});
});
