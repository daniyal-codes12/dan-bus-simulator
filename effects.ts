import * as T from 'three'
export const time={value:0},hd={value:1}
export const volume=new T.Data3DTexture(new Uint8Array(32**3).map(()=>Math.floor(Math.random()*256)),32,32,32)
volume.format=T.RedFormat;volume.minFilter=volume.magFilter=T.LinearFilter;volume.wrapS=volume.wrapT=volume.wrapR=T.RepeatWrapping;volume.needsUpdate=true
export const skyFragment=`
precision highp sampler3D;
varying vec3 dir;uniform float evening,tm,quality;uniform sampler3D field;
float cloud(vec3 p){return texture(field,p).r*.62+texture(field,p*2.17).r*.26+texture(field,p*4.82).r*.12;}
void main(){
 vec3 d=normalize(dir);float h=max(0.,d.y);
 vec3 lightDir=normalize(vec3(.21,.18,1.));float s=distance(d,lightDir);
 vec3 base=mix(vec3(.82,.90,.97),vec3(1.,.718,.52),evening);
 vec3 col=mix(base,mix(vec3(.055,.39,.75),vec3(.15,.27,.51),evening),smoothstep(.0,.47,pow(h,.78)));
 col+=vec3(1.,.76,.44)*(.78*exp(-s*8.)+1.-smoothstep(.028,.031,s));
 if(h>.025){
 float tr=1.;vec3 acc=vec3(0.);
 for(int i=0;i<10;i++){
 if(quality<.5&&i>3)break;
 float a=(float(i)+.5)/(quality>.5?10.:4.);
 vec3 p=(d*vec3(.12,.35,.12))*(.76+a*.45)/(h+.05)+vec3(.00072*tm,0.,0.);
 float den=smoothstep(.476,.75,cloud(p))*sin(a*3.14159)*smoothstep(.03,.22,h);
 vec3 lit=mix(vec3(.53,.578,.67),mix(vec3(.98),vec3(1.,.844,.69),evening),a*.9+.2);
 float opa=den*(quality>.5?.43:.78);acc+=lit*tr*opa;tr*=1.-opa;
 }
 col=col*tr+acc;
 }
 gl_FragColor=vec4(col,1.);
}`
export function vapor(){
 return new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{field:{value:volume},tm:time,life:{value:1},quality:hd},
 vertexShader:`varying vec3 v;varying vec3 eye;void main(){v=position;eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`precision highp sampler3D;uniform sampler3D field;uniform float tm,life,quality;varying vec3 v,eye;void main(){
 vec3 ray=normalize(v-eye);float thick=max(0.,-2.*dot(v,ray));float sum=0.;float light=0.;
 for(int i=0;i<8;i++){
 if(i>=4&&quality<.5)break;
 vec3 p=v+ray*thick*(float(i)+.5)/(quality>.5?8.:4.);
 float n=texture(field,p*.088+vec3(0.,-tm*.053,0.)).r;
 float a=max(0.,1.-dot(p,p))*smoothstep(.14,.83,n);sum+=a;light+=a*(.58+.32*p.y+.22*n);
 }
 gl_FragColor=vec4(mix(vec3(.39,.415,.5),vec3(1.,.969,.915),light/max(sum,.001)),life*(1.-exp(-sum*thick*(quality>.5?.15:.3))));
 }`})
}
export function pipeline(r:T.WebGLRenderer,scene:T.Scene,cam:T.PerspectiveCamera){
 const rt=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),samples:0})
 const ocean=new T.Mesh(new T.PlaneGeometry(1850,1850,180,180),new T.ShaderMaterial({
 uniforms:{tm:time,quality:hd},
 vertexShader:`varying vec3 norm;uniform float tm;void main(){vec3 a=position;vec2 g=vec2(0.);vec3 wp=(modelMatrix*vec4(a,1.)).xyz;
 for(int k=0;k<30;k++){float f=float(k),w=.18*pow(1.108,f);vec2 d=vec2(cos(f*2.4),sin(f*2.4));float phase=dot(wp.xz,d)*w+tm*sqrt(w*9.81);float amp=.072/(1.+f*.38);a.z+=sin(phase)*amp;g+=cos(phase)*amp*d*w;}
 norm=normalize(vec3(-g.x,1.,-g.y));gl_Position=projectionMatrix*modelViewMatrix*vec4(a,1.);}`,
 fragmentShader:`varying vec3 norm;void main(){gl_FragColor=vec4(.028,.31+norm.x*.25,.42+norm.z*.23,1.);}`
 }))
 ocean.rotation.x=-Math.PI/2;ocean.position.y=-.62;scene.add(ocean)
 const fullscreen=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const uni={tm:time,quality:hd,tex:{value:rt.texture},depthTex:{value:rt.depthTexture},inv:{value:new T.Matrix4()},vp:{value:new T.Matrix4()},eye:{value:cam.position},sun:{value:new T.Vector3()},flow:{value:0},engine:{value:0},delta:{value:Array.from({length:5},()=>new T.Vector4())}}
 const mat=new T.ShaderMaterial({uniforms:uni,depthTest:false,depthWrite:false,vertexShader:`varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 varying vec2 p;uniform sampler2D tex,depthTex;uniform mat4 inv,vp;uniform vec3 eye,sun;uniform float tm,quality,flow,engine;uniform vec4 delta[5];
 vec3 world(vec2 uv){vec4 h=inv*vec4(uv*2.-1.,texture2D(depthTex,uv).r*2.-1.,1.);return h.xyz/h.w;}
 void main(){
 vec2 uv=p;
 float haze=engine*exp(-90.*pow(abs(uv.x-.5),2.)-180.*pow(abs(uv.y-.256),2.));
 uv.x+=haze*.003*sin(uv.y*182.+tm*28.)*cos(uv.x*117.-tm*20.);
 vec3 pos=world(uv),dir=normalize(pos-eye);
 float dist=distance(eye,pos);
 vec3 col=texture2D(tex,uv).rgb;
 if(quality>1.5){
 vec2 px=1./vec2(textureSize(tex,0));
 vec3 a=texture2D(tex,uv+vec2(px.x,0.)).rgb;
 vec3 b=texture2D(tex,uv-vec2(px.x,0.)).rgb;
 vec3 c=texture2D(tex,uv+vec2(0.,px.y)).rgb;
 vec3 e=texture2D(tex,uv-vec2(0.,px.y)).rgb;
 vec3 luma=vec3(.2126,.7152,.0722);
 vec2 slope=vec2(dot(a-b,luma),dot(c-e,luma));
 float edge=length(slope);
 if(edge>.075){
 vec2 tang=normalize(vec2(-slope.y,slope.x))*px*.59;
 col=mix(col,(texture2D(tex,uv+tang).rgb+texture2D(tex,uv-tang).rgb)*.5,.66);
 }else col+=clamp((col-(a+b+c+e)*.25)*.22,vec3(-.009),vec3(.018));
 if(dist<43.&&dist>1.8){
 float ao=0.;
 for(int k=0;k<6;k++){
 float theta=1.047198*float(k);
 vec2 off=vec2(cos(theta),sin(theta))*px*clamp(48./dist,2.,10.);
 float gap=dist-distance(world(uv+off),eye);
 ao+=smoothstep(.042,.32,gap)*(1.-smoothstep(.4,1.25,gap));
 }
 col*=1.-.049*ao;
 }
 vec3 bloom=vec3(0.);
 for(int k=0;k<6;k++){
 vec2 v=vec2(cos(float(k)*1.0472),sin(float(k)*1.0472))*px*4.;
 vec3 q=texture2D(tex,uv+v).rgb;
 bloom+=q*smoothstep(.82,1.,dot(q,luma));
 }
 col+=bloom*.014;
 }
 if(pos.y<-.24&&dist<650.){
 float damp=clamp(32./dist,.0,1.);
 vec2 g=vec2(sin(pos.x*.27+tm)+sin(pos.z*1.35+tm)*damp,cos(pos.z*.46+tm)+cos(pos.x*1.15+tm)*damp)*.018;
 col=mix(vec3(.018,.194,.253),vec3(.13,.412,.494),clamp(.42+.26*cos(pos.z*.47+tm)+7.*g.y,.1,.96));
 vec3 refl=reflect(dir,normalize(vec3(g.x,1.,g.y)));vec3 mir=mix(vec3(.61,.74,.85),vec3(1.,.69,.42),pow(max(0.,dot(refl,normalize(vec3(.21,.18,1.)))),6.));
 if(quality>.5&&dist<92.)for(int i=1;i<=18;i++){
 vec3 test=pos+refl*(float(i*i)*.53);vec4 hit=vp*vec4(test,1.);vec2 u=hit.xy/hit.w*.5+.5;
 if(hit.w<0.||any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.))))break;
 vec3 b=world(u);float gap=distance(eye,test)-distance(eye,b);
 if(gap>0.&&gap<16.&&b.y>0.){mir=mix(mir,texture2D(tex,u).rgb,.57*(1.-smoothstep(18.,92.,dist)));break;}
 }
 col=mix(col,mir,.15+.39*pow(1.-abs(dir.y),3.));
 float chop=sin(pos.x*2.46+tm*1.8+sin(pos.z*.72))+cos(pos.z*.67+tm*.97);
 float shine=pow(max(0.,dot(refl,normalize(vec3(.21,.18,1.)))),24.);
 col+=vec3(1.,.84,.61)*shine*smoothstep(1.17,1.96,chop)*.67;
 }
 if(quality>.5){
 vec2 blur=(p-.5)*flow*smoothstep(7.,22.,dist);
 for(int i=0;i<5;i++){vec4 obj=delta[i];if(obj.z>0.&&distance(p,obj.xy)<obj.z&&abs(dist-obj.w)<3.7)blur=vec2(obj.z*.19,0.);}
 if(length(blur)>.0006){for(int i=1;i<=4;i++)col+=texture2D(tex,p+blur*(float(i)*.25-.5)).rgb;col*=.2;}
 }
 if(sun.z>0.&&distance(sun.xy,p)<.82){
 float rays=0.;for(int i=0;i<10;i++){vec2 q=mix(p,sun.xy,float(i)*.096);rays+=smoothstep(.75,.98,texture2D(tex,q).r)*smoothstep(.9995,.99998,texture2D(depthTex,q).r);}
 col+=vec3(1.,.75,.42)*.027*rays*exp(-distance(sun.xy,p)*3.);
 }
 col=mix(vec3(dot(col,vec3(.2126,.7152,.0722))),col,1.068);
 col=max(vec3(.001),col*vec3(1.014,1.,.998));
 col*=1.-.26*dot(p-.5,p-.5);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`})
 fullscreen.add(new T.Mesh(new T.PlaneGeometry(2,2),mat))
 return (t:number,v:number,motor:boolean,objects:{b:{x:number,z:number},speed:number,axis:number}[])=>{
 time.value=t
 const size=r.getDrawingBufferSize(new T.Vector2());rt.setSize(size.x,size.y)
 cam.updateMatrixWorld();uni.vp.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);uni.inv.value.copy(uni.vp.value).invert()
 const l=uni.sun.value.set(.21,.18,1).normalize().multiplyScalar(500).add(cam.position).project(cam)
 l.set(l.x*.5+.5,l.y*.5+.5,l.z<1?1:-1)
 uni.flow.value=Math.min(.051,v*.0013);uni.engine.value=motor?Math.min(1,.16+v*.035):0
 let n=0
 for(const d of uni.delta.value)d.z=0
 for(const a of objects){
 if(n>=5)break
 if(!a.axis||a.speed<4)continue
 const pt=new T.Vector3(a.b.x,1,a.b.z),dist=pt.distanceTo(cam.position)
 if(dist>45||dist<4)continue
 pt.project(cam);if(pt.z>=1||Math.abs(pt.x)>1)continue
 uni.delta.value[n++].set(.5+pt.x*.5,.5+pt.y*.5,1.1/dist,dist)
 }
 ocean.position.x=Math.round(cam.position.x/10)*10;ocean.position.z=Math.round(cam.position.z/10)*10
 r.setRenderTarget(rt);r.render(scene,cam);r.setRenderTarget(null);r.render(fullscreen,camera)
 }
}
