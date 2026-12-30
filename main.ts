
import {CSM} from 'three/examples/jsm/csm/CSM.js'
import {pipeline,hd,volume,skyFragment,time,vapor} from './effects'
import blobRock from './assets/rock_07.bin'
import rockColor from './assets/rock_07_diff_1k.jpg'
import diffMap from './assets/diff.jpg'
import normalMap from './assets/nor_gl.jpg'
import dispMap from './assets/disp.jpg'
import * as THREE from 'three';
const $ = (id: string) => document.getElementById(id)!;
const width=()=>Math.max(innerWidth,innerHeight),height=()=>Math.min(innerWidth,innerHeight)
const R = new THREE.WebGLRenderer({ antialias:false });
R.setPixelRatio(Math.min(devicePixelRatio*1.05,[800,1280,1920][hd.value]/width())); R.shadowMap.enabled = true; R.toneMapping = THREE.NoToneMapping;
document.body.prepend(R.domElement);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(65, 1, 0.05, 850);
const fit = () => { R.setPixelRatio(Math.min(devicePixelRatio*1.05,[800,1280,1920][hd.value]/width()));R.setSize(width(),height()); cam.aspect = width()/height(); cam.updateProjectionMatrix(); };
addEventListener('resize', fit); fit();
const sun = new THREE.DirectionalLight(), hemi = new THREE.HemisphereLight(0xbcd0ff, 0x32402a, 1);
sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536);
Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, far: 300 });
scene.add(sun, sun.target, hemi);
let refresh=false,dusk = true;
const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{field:{value:volume},tm:time,quality:hd,evening:{value:1}},vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:skyFragment})
const sky=new THREE.Mesh(new THREE.SphereGeometry(750,40,20),skyMat);scene.add(sky)
function light(){
 skyMat.uniforms.evening.value=+dusk
 scene.fog=new THREE.FogExp2(dusk?0xe1b7a0:0xa6c9e6,.004)
 sun.color.set(dusk?0xffdebf:0xfff7ef);sun.intensity=dusk?2.1:2.5
 hemi.color.set(dusk?0xffede5:0xffffff);hemi.groundColor.set(0x77829e);hemi.intensity=1.65
}
light()
const mat = (color: number, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, ...o });
function texture(w:number,h:number,draw:(c:CanvasRenderingContext2D)=>void){
 const a=document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d')!)
 const m=new THREE.CanvasTexture(a);m.colorSpace=THREE.SRGBColorSpace;m.anisotropy=4;m.wrapS=m.wrapT=THREE.RepeatWrapping;return m
}
const grain=texture(1024,512,c=>{
 c.fillStyle='#424450';c.fillRect(0,0,1024,512)
 for(let i=0;i<75000;i++){c.fillStyle=Math.random()<.5?'#ffffff16':'#0002';c.fillRect(Math.random()*1024,Math.random()*512,2,3)}
 for(let x of [130,250,450,570,770,890])for(let i=0;i<60;i++){c.fillStyle='#05071405';c.fillRect(x+Math.random()*55-28,0,8,512)}
})
grain.repeat.y=.5
const add = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, to: THREE.Object3D = scene) => {
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; to.add(o); return o;
};
const box=new THREE.BoxGeometry(), cyl=new THREE.CylinderGeometry(.6,1,1,8)
const unlit=(color:number)=>new THREE.MeshBasicMaterial({color})
const batches=new Map<THREE.Material,{g:THREE.BufferGeometry,ms:THREE.Matrix4[]}>()
function put(m:THREE.Material,x:number,y:number,z:number,w:number,h:number,l:number,ry=0,rx=0,rz=0,g:THREE.BufferGeometry=box){
 if(!batches.has(m))batches.set(m,{g,ms:[]})
 batches.get(m)!.ms.push(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),new THREE.Vector3(w,h,l)))
}
const windows=texture(512,1024,c=>{
 c.fillStyle='#283950';c.fillRect(0,0,512,1024)
 for(let i=0;i<16;i++)for(let j=0;j<32;j++){c.fillStyle=Math.random()<.16?'#ffd292':['#59718d','#374764','#283853'][Math.random()*3|0];c.fillRect(i*32+1,j*32+1,30,28)
 c.fillStyle='#0e1a3045';c.fillRect(i*32+2,j*32+3,6,25);c.fillRect(i*32+19,j*32+14,9,12)
 c.fillStyle='#0a18389a';c.fillRect(i*32+1,j*32+23,29,5);c.fillRect(i*32+15,j*32,1,29)
 if(Math.random()<.26){c.fillStyle='#ffecaa';c.fillRect(i*32+9,j*32+5,12,2)}}
})
const tower=new THREE.MeshBasicMaterial({map:windows}),pole=mat(0x293347),wall=mat(0x9095a1),neon=unlit(0x48edff),warm=unlit(0xfff4cc),bark=mat(0x493634),palm=mat(0x124033,{side:THREE.DoubleSide})
const frond=new THREE.BufferGeometry(),v:number[]=[]
for(let i=0;i<8;i++){
 const x=i/8,y=(a:number)=>a*1.4-a*a*1.65,u=x+.122,w=.105*Math.sin(Math.PI*u)
 for(const s of [-1,1])v.push(x,y(x),0,u,y(u),0,u+.1,y(u)-.1,w*s,x,y(x),0,u+.1,y(u)-.1,w*s,x+.05,y(x)-.07,w*s)
}
frond.setAttribute('position',new THREE.Float32BufferAttribute(v,3));frond.computeVertexNormals()
R.shadowMap.type=THREE.PCFSoftShadowMap;sun.shadow.normalBias=.024;sun.shadow.bias=-.00034;sun.shadow.camera.updateProjectionMatrix()
const V=THREE.Vector3,pi=Math.PI,rand=Math.random
let seed=890
const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
function plank(m:THREE.Material,x:number,y:number,z:number,w:number,h:number,l:number,group:THREE.Object3D=scene){
 const o=add(box,m,x,y,z,group);o.scale.set(w,h,l);o.receiveShadow=true;return o
}
function label(txt:string,bg:string,ink:string,x:number,y:number,z:number,w:number,h:number,yaw=0,to:THREE.Object3D=scene){
 const tex=texture(1024,192,c=>{c.fillStyle=bg;c.fillRect(0,0,1024,192);c.fillStyle=ink;c.font='italic 900 132px Arial';c.textAlign='center';c.fillText(txt,512,144,970)})
 const p=add(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,transparent:true}),x,y,z,to);p.rotation.y=yaw;p.castShadow=false;return p
}
const asphalt=mat(0xffffff,{map:grain,roughness:.72}),gold=mat(0xffb235),white=mat(0xebe9db),grass=mat(0x688156),sand=mat(0xc9b593),blue=mat(0x124764),rust=mat(0xd64b27),dark=mat(0x142338),slate=mat(0x364756)
grain.repeat.set(1,144)
const texLoad=new THREE.TextureLoader()
const loadRoad=(url:string)=>{
 const t=texLoad.load(url)
 t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3.3,226);t.anisotropy=4
 return t
}
const depth=loadRoad(dispMap)
asphalt.map=loadRoad(diffMap);asphalt.map.colorSpace=THREE.SRGBColorSpace
asphalt.normalMap=loadRoad(normalMap);asphalt.normalScale.set(.48,.48);asphalt.color.setHex(0x9aa7bb)
asphalt.onBeforeCompile=shader=>{
 shader.uniforms.heights={value:depth};shader.uniforms.quality=hd
 shader.fragmentShader='uniform sampler2D heights;uniform float quality;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
 vec2 offset=vec2(0.);
 if(quality>.5 && length(vViewPosition)<36.){
 vec3 dpdx=dFdx(-vViewPosition),dpdy=dFdy(-vViewPosition);
 vec2 du=dFdx(vMapUv),dv=dFdy(vMapUv);
 vec3 tx=normalize(dpdx*dv.y-dpdy*du.y),ty=normalize(dpdy*du.x-dpdx*dv.x);
 vec3 view=normalize(vViewPosition);
 vec2 stepUV=vec2(dot(view,tx),dot(view,ty))*.00034/max(.19,abs(dot(view,normalize(vNormal))));
 float layer=0.;float next=1.-texture2D(heights,vMapUv).r;
 for(int i=0;i<8;i++){
 if(layer>=next)break;
 float before=next-layer;offset-=stepUV;layer+=.125;next=1.-texture2D(heights,vMapUv+offset).r;
 if(layer>=next)offset+=stepUV*(layer-next)/(before+layer-next+.0001);
 }}
 diffuseColor*=texture2D(map,vMapUv+offset);`)
}
const rockData=Uint8Array.from(atob(blobRock.split(',')[1]),c=>c.charCodeAt(0)).buffer
const rockGeo=new THREE.BufferGeometry()
for(const [n,off,s] of [['position',126624,3],['normal',221592,3],['uv',316560,2]] as const)rockGeo.setAttribute(n,new THREE.BufferAttribute(new Float32Array(rockData,off,7914*s),s))
rockGeo.setIndex(new THREE.BufferAttribute(new Uint16Array(rockData,379872,44532),1))
const rockTex=texLoad.load(rockColor);rockTex.flipY=false;rockTex.colorSpace=THREE.SRGBColorSpace
const rockMat=mat(0xffffff,{map:rockTex})
const env=new THREE.WebGLCubeRenderTarget(128),probe=new THREE.CubeCamera(.5,2000,env);scene.add(probe)
const carbon=mat(0x151927),glass=new THREE.MeshStandardMaterial({color:0x304353,transparent:true,opacity:.62,metalness:.67,roughness:.14,envMap:env.texture}),steel=mat(0xb7c3cd,{metalness:.54,roughness:.23,envMap:env.texture}),red=unlit(0xff1641)
function flake(m:THREE.MeshPhysicalMaterial){
 m.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 flakes;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nflakes=position;')
 s.fragmentShader='varying vec3 flakes;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 float fleck=fract(sin(dot(floor(flakes*248.),vec3(37.,17.,73.)))*1738.);
 roughnessFactor+=.09*(fleck-.5);diffuseColor.rgb+=vec3(.092)*smoothstep(.963,1.,fleck)*clamp(1.-length(vViewPosition)*.08,0.,1.);`)
 }
}
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const cities=['Karachi','Sukkur','Multan','Lahore','Islamabad'],stops=[0,680,1400,2120,2880]
const road=(z:number)=>18*(1-Math.cos(z/103))+4*(1-Math.cos(z/49))
const angle=(z:number)=>Math.atan((road(z+1)-road(z-1))*.5)
const lime=mat(0x506135),tree=new THREE.IcosahedronGeometry(1,1),hills=new THREE.IcosahedronGeometry(1,2)
const mountain=mat(0x756457,{flatShading:true}), green=mat(0x006852), cream=mat(0xfbdabe)
const strip=(a,b,y,m,start=-100)=>{
 const g=new THREE.PlaneGeometry(b-a,3540-start,1,910);g.rotateX(-pi/2);g.translate((a+b)/2,y,(3540+start)/2)
 let p=g.attributes.position
 for(let j=0;j<p.count;j++)p.setX(j,p.getX(j)+road(p.getZ(j)))
 let obj=add(g,m);obj.castShadow=false;obj.receiveShadow=true
}
for(const t of [depth,asphalt.map,asphalt.normalMap])t.repeat.set(3,648)
strip(-9,9,0,asphalt);strip(-11,11,-.06,sand);strip(-12,380,-.19,grass);strip(-380,-12,-.19,grass,250)
for(let x of [-8,8])strip(x-.09,x+.09,.024,white)
for(let x of [-.22,.22])strip(x-.07,x+.07,.02,gold)
for(let z=-95;z<250;z+=5){
 put(steel,road(z)-9,.78,z,.16,.32,5.2,angle(z));put(wall,road(z)-9,.4,z,.16,.8,.19)
}
for(let z=-90;z<3300;z+=10){
 let x=road(z),a=angle(z),city=stops.some(s=>Math.abs(s-z)<100)
 for(let d of [-1,1]){
 put(white,x+4*d,.022,z,.14,.02,4,a)
 if(z%30===0){
 put(pole,x+d*9.6,4,z,.14,8,.14);put(pole,x+d*8.5,8,z,2.3,.12,.16)
 put(warm,x+d*7.65,7.9,z,1,.11,.32)}
 if(d<0&&z<250)continue
 if(city){
 let h=6+rnd()**2*46
 put(tower,x+d*(26+rnd()*23),h/2,z,13,h,9)
 put(wall,x+d*20,2,z,4,4,9)
 if(z%20===0)put(blue,x+d*18,3,z,.2,.8,9)
 }
 if(d===1&&stops.some(s=>Math.abs(s-z)<22))continue
 let X=x+d*(12+rnd()*4),h=4+4*rnd()
 put(bark,X,h*.49,z,.18,h,.18,0,0,.04,cyl)
 if(z<770||city)for(let k=0;k<10;k++)put(palm,X-.04*h,h,z,3.3,2.9,3,k*.63,0,0,frond)
 else put(lime,X,h,z,2.1,h*.55,2.3,z,0,0,tree)
 if(!city&&z%30===0){
 put(mountain,x+d*(100+rnd()*90),-6,z,68,15+rnd()*(z>2040?103:36),61,z,0,0,hills)
 if(d===1||z>2020)put(rockMat,x+d*(17+rnd()*12),0,z,14,10,14,z,0,0,rockGeo)
 }
 }
}
grass.color.set(0x907852)
const groups=[]
for(const [m,{g,ms}] of batches){
 for(let i=0;i<ms.length;i+=70){
 const list=ms.slice(i,i+70),o=new THREE.InstancedMesh(g,m,list.length)
 list.forEach((v,j)=>o.setMatrixAt(j,v));o.castShadow=![warm,white,rockMat,mountain].includes(m);o.receiveShadow=true;scene.add(o)
 groups.push([o,list[0].elements[14],list.at(-1).elements[14]])
 }}
const stations=stops.map((z,i)=>{
 let g=new THREE.Group();scene.add(g);g.position.set(road(z),0,z);g.rotation.y=angle(z)
 plank(wall,11,.1,0,5,.2,23,g);plank(green,11,4,0,5,.32,20,g)
 for(let k=-9;k<=9;k+=6)plank(steel,12,2,k,.25,4,.25,g)
 plank(blue,13,1.9,0,.3,3.8,19,g)
 label(cities[i].toUpperCase(),'#00604b','white',11,4,-10.1,6,1.3,pi,g)
 label(cities[i].toUpperCase()+'   /   0'+(i+1),'#093649','#ffca56',8.48,3.6,0,12,1,-pi/2,g)
 for(let j of [-1,1])plank(gold,4,.04,j*14,8,.025,.25,g)
 const crowd=new THREE.Group();g.add(crowd)
 for(let n=0;n<9&&i<4;n++){
 let p=new THREE.Group();crowd.add(p);p.position.set(9.2+rnd()*1.4,.2,n*1.25-4)
 const shirt=[cream,rust,blue,white,green][n%5]
 plank(shirt,0,.97,0,.44,.88,.35,p);plank(mat(0xad714c),0,1.59,0,.25,.32,.26,p);plank(carbon,0,1.76,0,.27,.1,.28,p)
 for(let d of [-1,1]){plank(dark,0,.3,d*.105,.18,.59,.15,p);plank(shirt,0,1,d*.23,.14,.62,.13,p)}
 plank(rust,0,.24,.44,.27,.46,.3,p)
 }
 return {g,crowd}
})
const bus=new THREE.Group();scene.add(bus)
const paint=new THREE.MeshPhysicalMaterial({color:0x007e78,metalness:.4,roughness:.21,clearcoat:1,clearcoatRoughness:.09,envMap:env.texture,envMapIntensity:1.25})
flake(paint)
glass.transparent=false;glass.color.set(0x172d40)
const B=(m,x,y,z,w,h,l)=>plank(m,x,y,z,w,h,l,bus)
const rounded=(m,x,y,z,w,h,l,r)=>add(new RoundedBoxGeometry(w,h,l,3,r),m,x,y,z,bus)
rounded(paint,0,1.99,0,2.62,3.32,11.9,.28)
rounded(glass,0,2.61,0,2.66,1.61,11.99,.22)
rounded(cream,0,3.57,0,2.5,.22,11.55,.1)
rounded(white,0,3.76,-1,1.87,.29,4.6,.14)
for(let i=0;i<10;i++)B(slate,0,3.91,-3+i*.22,1.56,.025,.09)
const tire=mat(0x111521),tyres=[],brakelight=unlit(0xf02922)
for(let d of [-1,1]){
 for(let j=-5;j<=5;j++)B(carbon,d*1.335,2.6,j,.035,1.55,.065)
 for(let j=-4;j<=3;j+=2)B(dark,d*1.312,.84,j,.025,.85,.025)
 B(gold,d*1.32,1.66,0,.03,.12,11.38)
 B(cream,d*1.32,1.52,0,.03,.09,11.38)
 for(let j=0;j<3;j++)B(gold,d*1.334,1.03,-4.95+j*.38,.03,1.03,.16).rotation.x=-.52
 label('DAN   EXPRESS','#005750','#ffce75',d*1.345,1.12,0,4.35,.69,d*pi/2,bus)
 B(steel,d*1.48,3.08,5.6,.53,.08,.1);rounded(carbon,d*1.73,2.89,5.69,.2,.58,.26,.07)
 for(let z of [-3.95,-2.67,3.97]){
 const wheel=new THREE.Group();bus.add(wheel);wheel.position.set(d*1.22,.545,z);tyres.push(wheel)
 for(let [r,w,x,m] of [[.58,.34,0,tire],[.38,.35,.01,steel],[.26,.36,.025,carbon],[.15,.4,.04,steel]] as any){
 let o=add(new THREE.CylinderGeometry(r,r,w,28),m,d*x,0,0,wheel);o.rotation.z=pi/2}
 for(let i=0;i<8;i++)plank(steel,d*.216,.21*Math.sin(i*pi/4),.21*Math.cos(i*pi/4),.03,.055,.055,wheel)
 }
 for(let j=0;j<3;j++)rounded(brakelight,d*1.09,.85+j*.29,-5.956,.18,.23,.045,.02)
 B(warm,d*.94,1.02,5.96,.48,.17,.05)
}
for(let j=0;j<6;j++)B(carbon,0,1.05+j*.092,-5.958,1.73,.05,.03)
B(gold,0,1.69,-5.96,2.34,.075,.04);B(steel,0,.57,-5.94,2.27,.09,.14)
label('ISLAMABAD','#101721','#ffb436',0,3.15,-6.01,1.99,.33,pi,bus)
label('DAN','#102536','#fff4d7',0,2.48,-6.01,1.73,.73,pi,bus)
label('KHI   786','#e5a82b','#151622',0,.79,-5.98,.66,.18,pi,bus)
const door=B(carbon,1.35,1.65,4.96,.07,2.62,1.1)
const traffic=Array.from({length:26},(_,i)=>{
 const g=new THREE.Group();scene.add(g)
 const m=[cream,rust,white,blue,steel][i%5],truck=i%4===0
 const P=(m,x,y,z,w,h,l)=>plank(m,x,y,z,w,h,l,g)
 P(m,0,.73,0,2,.88,4.5);P(glass,0,1.34,0,1.8,.63,2.72);P(m,0,1.69,0,1.83,.1,2.58)
 if(truck){P(rust,0,1.8,-1.1,2.26,2.4,3.68);for(let n=0;n<6;n++)P(n%2?green:gold,0,1+n*.32,-2.95,2.2,.12,.06)}
 for(let d of [-1,1]){P(red,.7*d,.78,-2.26,.43,.19,.04);P(warm,.7*d,.78,2.26,.42,.16,.04)
 for(let s of [-1,1])add(new THREE.CylinderGeometry(.36,.36,.24,12),tire,d,.37,s*1.42,g).rotation.z=pi/2}
 return {g,b:g.position,axis:i%3===0?1:-1,lane:[2,-2,-6][i%3],speed:12+i%8,z:50+i*38}
})
const haze=Array.from({length:10},()=>{let o=add(new THREE.SphereGeometry(1,10,8),vapor());o.castShadow=o.visible=false;return {o,t:3}})
const csm=new CSM({camera:cam,parent:scene,cascades:2,maxFar:115,mode:'practical',shadowMapSize:768,shadowBias:-.00028,lightDirection:new V(-.33,-.63,-.89).normalize(),lightIntensity:2.2})
scene.remove(sun)
for(const l of csm.lights)l.shadow.normalBias=.026
const done=new Set<THREE.Material>()
function setup(o:THREE.Object3D){
 o.traverse(obj=>{
 if(!(obj instanceof THREE.Mesh))return
 const m=obj.material
 if(!m.isMeshStandardMaterial||done.has(m))return
 done.add(m)
 const custom=m.onBeforeCompile
 csm.setupMaterial(m)
 const shadowFn=m.onBeforeCompile
 m.customProgramCacheKey=()=>custom.toString()
 m.onBeforeCompile=(s:any,r:any)=>{shadowFn.call(m,s,r);custom.call(m,s,r)}
 })
}
setup(scene);setup(cam)
const draw=pipeline(R,scene,cam),keys=new Set<string>()
let z=0,x=6,speed=0,steer=0,next=0,people=0,money=0,damage=0,elapsed=0,mode=0,boarding=0,active=false,started=false,finish=false,clock=0,last=0,frame=0,cool=0,notice='',until=0
let audio,rev,gain,reflection=-99,wait=0
const clamp=(v,l,h)=>Math.min(h,Math.max(l,v))
function sound(){
 if(!audio){audio=new AudioContext();rev=audio.createOscillator();gain=audio.createGain();gain.gain.value=0;rev.type='triangle';rev.connect(gain).connect(audio.destination);rev.start()}
 audio.resume()
}
function horn(){
 sound();for(let f of [238,302]){let o=audio.createOscillator(),g=audio.createGain();o.type='sawtooth';o.frequency.value=f;o.connect(g).connect(audio.destination);g.gain.value=.048;g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.45);o.start();o.stop(audio.currentTime+.5)}
}
function show(t){notice=t;until=clock+1.8}
function local(key,value?){try{if(value!=null)localStorage.setItem('danbus1'+key,String(value));return localStorage.getItem('danbus1'+key)}catch{return null}}
const online=location.protocol.startsWith('http')
let id=local('driver')||Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')
local('driver',id)
let best=Number(local('best')),total=Number(local('total')),trips=Number(local('trips'))
function record(){ $('record').textContent=trips?'Trips '+trips+'   •   PKR '+total+'   •   Best '+best+' pts':'2.88 km   /   5 terminals   /   40 seats'}
record()
async function sync(data?){
 if(!online)return
 try{let r=await fetch('/api/trips/'+id,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{})
 if(!r.ok)return
 let v=await r.json();if(Number.isInteger(v.best)&&v.trips>=trips){best=Math.max(best,v.best);total=v.total;trips=v.trips;if(!started)record()}}catch{}
}
sync()
function pause(){active=false;keys.clear();if(gain)gain.gain.value=0;$('hud').hidden=true;$('panel').hidden=false;$('play').textContent=finish?'NEW TRIP ▶':'RESUME ▶'}
function end(){
 let seconds=Math.round(elapsed),score=Math.max(0,money+3000-seconds*5-damage*500)
 best=Math.max(score,best);total+=money;trips++
 local('best',best);local('total',total);local('trips',trips)
 finish=true;pause();$('record').textContent='Arrived • PKR '+money+' • '+seconds+'s • '+score+' pts • Best '+best
 sync({seconds,damage,run:Date.now()})
}
function board(){
 if(boarding||finish||!active)return
 if(Math.abs(z-stops[next])>14||x<.8)return show('Stop in the left lanes at '+cities[next])
 if(speed>.18)return show('Brake to a full stop')
 boarding=2.4;speed=0
}
function recover(){
 if(boarding)return
 if(z>stops[next]+14)z=stops[next]
 x=6;speed=steer=0;damage++;cool=2;show('Back in lane • −500 pts')
}
$('play').onclick=()=>{
 if(finish){location.reload();return}
 active=started=true;$('panel').hidden=true;$('hud').hidden=false
 try{sound()}catch{}
}
$('quality').onclick=()=>{hd.value=(hd.value+1)%3;$('quality').textContent=['ECO','HD','ULTRA'][hd.value];fit();reflection=-99}
$('sun').onclick=()=>{dusk=!dusk;light();reflection=-99;$('sun').textContent=dusk?'DUSK':'DAY'}
$('pause').onclick=pause;$('horn').onclick=horn;$('doors').onclick=board;$('recover').onclick=recover
$('cam').onclick=()=>{mode=(mode+1)%3;$('hud').classList.toggle('cab',mode===1)}
for(const [name,k] of Object.entries({left:'KeyA',right:'KeyD',gas:'KeyW',brake:'KeyS'})){
 const el=$(name)
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);keys.add(k)}
 el.onlostpointercapture=()=>keys.delete(k)
}
const key=k=>({ArrowUp:'KeyW',ArrowDown:'KeyS',ArrowLeft:'KeyA',ArrowRight:'KeyD'}[k]||k)
onkeydown=e=>{
 if(e.repeat)return
 if(e.code==='Space')e.preventDefault()
 if(e.code==='KeyP'||e.code==='Escape'){active?pause():$('play').click();return}
 if(!active)return
 keys.add(key(e.code))
 let cmd={KeyE:'doors',KeyR:'recover',KeyC:'cam',Space:'horn'}[e.code]
 if(cmd)$(cmd).click()
}
onkeyup=e=>keys.delete(key(e.code))
onblur=()=>{if(active)pause()}
function simulate(dt){
 elapsed+=dt;cool-=dt
 let d=stops[next]-z,brake=keys.has('KeyS'),gas=keys.has('KeyW')
 let turn=+keys.has('KeyA')-+keys.has('KeyD')
 steer+=(turn-steer)*(1-Math.exp(-5*dt))
 if(boarding>0){
 boarding=Math.max(0,boarding-dt)
 const group=stations[next].crowd
 group.children.forEach((p,i)=>{p.visible=boarding>i*.24;p.position.x=9.6-(9.6-x-1.2)*clamp((2.4-boarding-i*.18)*1.2,0,1);p.position.z+=(4.8-p.position.z)*dt*2})
 if(!boarding){
 if(next)money+=people*120
 people=[18,29,36,32,0][next]
 if(next===4){end();return}
 next++;show('Doors closed • Hold GAS')
 }
 }else{
 speed=clamp(speed+dt*(brake?-7.4:gas?4.1-.0034*speed*speed:-.54-.001*speed*speed),0,33)
 if(d<85&&d>=-10&&x>.8)speed=Math.min(speed,Math.sqrt(Math.max(0,14*(d+5))))
 if(d<=-4.98&&d>=-10&&x>.8)speed=0
 x+=steer*dt*Math.min(5.1,speed*.34)
 if(Math.abs(x)>7.45){x=clamp(x,-7.45,7.45);speed*=.72;if(cool<=0){damage++;cool=2;show('Shoulder impact • −500 pts')}}
 z=Math.min(z+speed*dt,stops[next]+35)
 if(z>=stops[next]+34.99)speed=0
 }
 brakelight.color.set(brake||speed<.5?0xff2610:0xa41712)
 if(brake&&speed>13&&frame%3===0){let h=haze.find(a=>a.t>1.3);if(h){h.t=0;h.o.position.set(road(z)+x+(rnd()-.5)*2,.3,z-5)}}
 if(gain){gain.gain.setTargetAtTime(.105,audio.currentTime,.06);rev.frequency.setTargetAtTime(47+speed*1.2+speed%7*6+(gas?13:0),audio.currentTime,.06)}
 for(let tyre of tyres)tyre.rotation.x+=speed*dt/.56
 $('wheel').style.transform='rotate('+(-steer*105)+'deg)'
 $('speed').textContent=String(Math.round(speed*3.6));$('people').textContent=people+'/40'
 $('to').textContent=cities[next]+'  •  '+Math.max(0,Math.ceil(stops[next]-z))+' m  /  Rs '+money
 $('progress').style.width=z/28.8+'%'
 const here=Math.abs(stops[next]-z)<=14&&x>.8
 $('doors').hidden=!here;$('recover').hidden=z<=stops[next]+14&&x>0
 $('status').textContent=boarding?(next===4?'Passengers exiting…':'Boarding passengers…'):clock<until?notice:here?(speed>.18?'Brake to stop':'Open DOORS  •  E'):z>stops[next]+14?'Missed stop • Reset to lane':x<.8?'Oncoming traffic • Keep left':d<85?'Terminal ahead • Brake assist':speed===0?'Hold GAS or W':''
 for(let [id,k] of Object.entries({left:'KeyA',right:'KeyD',gas:'KeyW',brake:'KeyS'}))$(id).classList.toggle('on',keys.has(k))
}
function render(ms){
 let dt=Math.min(.08,(ms-last)/1000);last=ms;frame++;clock+=dt
 if(active)simulate(dt)
 const a=angle(z),X=road(z)+x
 bus.position.set(X,.006*Math.sin(z*2),z);bus.rotation.set(0,a+steer*.078,-steer*.027,'YXZ')
 door.position.z=4.96-(boarding?1:0)
 for(let [o,min,max] of groups)o.visible=min<z+445&&max>z-105
 stations.forEach(({g},i)=>g.visible=Math.abs(stops[i]-z)<250)
 for(let h of haze){h.t+=dt;h.o.visible=h.t<1.3;if(h.o.visible){h.o.position.y+=dt*.58;h.o.scale.setScalar(.32+h.t);h.o.material.uniforms.life.value=.44*(1-h.t/1.3)}}
 for(let t of traffic){
 if(active){
 let ahead=t.z-z
 if(!(t.axis===1&&ahead<0&&ahead>-24&&x<4.7&&x>-.5&&speed<t.speed))t.z+=t.speed*t.axis*dt
 if(t.z<z-50)t.z+=960
 if(t.z>z+980)t.z-=960
 if(Math.abs(t.z-z)<8.2&&Math.abs(x-t.lane)<2.28&&cool<=0){damage++;cool=1.2;speed*=.3;x=t.lane+(x<t.lane?-2.48:2.48);x=clamp(x,-7.4,7.4);show('Collision • −500 pts')}
 }
 t.g.visible=t.z-z<340&&t.z-z>-30;t.b.set(road(t.z)+t.lane,0,t.z);t.g.rotation.y=angle(t.z)+(t.axis<0?pi:0)
 }
 const cab=active&&mode===1;bus.visible=!cab
 const place=(dx,y,dz)=>new V(X+Math.cos(a)*dx+Math.sin(a)*dz,y,z+Math.cos(a)*dz-Math.sin(a)*dx)
 cam.fov=active?62+speed*.21:47
 if(!active){cam.position.copy(place(-9.4+.45*Math.sin(clock*.24),3.35,-12.7));cam.lookAt(place(5.5,1.88,0))}
 else if(cab){cam.position.copy(place(-.65,2.53,5.42));cam.lookAt(place(-.65,2.06,26))}
 else{cam.position.copy(place(mode===2?5.1:0,mode===2?4.1:5.7,-14.4));cam.lookAt(place(0,1.65,6))}
 cam.updateProjectionMatrix();cam.updateMatrixWorld();sky.position.copy(cam.position)
 if(frame%25===1)csm.updateFrustums()
 for(let l of csm.lights){l.intensity=sun.intensity;l.color.copy(sun.color)}
 csm.update()
 if(reflection<0||hd.value&&Math.abs(z-reflection)>55){
 reflection=z;bus.visible=false;probe.position.set(X,2,z);R.shadowMap.autoUpdate=false;probe.update(R,scene);R.shadowMap.autoUpdate=true;bus.visible=!cab
 }
 draw(clock,active?speed:0,active&&!cab,traffic)
 $('load').hidden=true
}
R.domElement.addEventListener('webglcontextlost',()=>{pause();window.failed('Graphics memory exhausted. Reload and select ECO.')})
R.setAnimationLoop(render)
