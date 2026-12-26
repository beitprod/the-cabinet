import * as T from './three.js';
const {GLTFLoader,mergeGeometries}=T;
export {T};
export const PAL={burgundy:'#8F002E',green:'#417057',cream:'#ede7d8',black:'#090909',blue:'#294892',orange:'#e59122'};
export const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
export const cv=document.getElementById('c');
export const R=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});
R.setPixelRatio(1);R.autoClear=false;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
// a photographer's studio, seen only in reflections: long softboxes, a warm wall, a dark floor
export const ENV=(()=>{const s=new T.Scene();const add=(w,h,x,y,z,c,k)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m);return m;};
  const room=new T.Mesh(new T.SphereGeometry(30,32,20),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){vec3 c=mix(vec3(.10,.085,.08),vec3(.62,.58,.52),smoothstep(-.35,.95,p.y));c+=vec3(.20,.13,.08)*smoothstep(.2,1.,-p.x)*.8;c*=mix(.35,1.,smoothstep(-.6,.1,p.y));gl_FragColor=vec4(c,1.);}'}));s.add(room);
  add(5,15,-13,7,9,'#fff4e4',9);add(3,13,13,6,7,'#eef3ff',7);add(16,5,0,17,2,'#fffaf0',7);add(1.1,14,17,5,-7,'#ffe2c0',10);add(1.1,14,-17,5,-8,'#dfe8ff',9);add(12,1.2,0,3,18,'#fff',2.2);
  const pm=new T.PMREMGenerator(R),t=pm.fromScene(s,.012).texture;pm.dispose();return t;})();
// a darker room with hard-edged light, for chrome and steel
export const CHROME=(()=>{const s=new T.Scene();const add=(w,h,x,y,z,k,c='#fff')=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m);};s.add(new T.Mesh(new T.SphereGeometry(30,32,20),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){float y=p.y;vec3 c=mix(vec3(.05,.048,.05),vec3(.012),smoothstep(-.5,-.02,y));c=mix(c,vec3(.50,.51,.54),smoothstep(-.02,.03,y)*(1.-smoothstep(.1,.75,y)));c+=vec3(.20,.21,.24)*smoothstep(.55,1.,y);gl_FragColor=vec4(c,1.);}'})));add(5,18,-14,6,10,6,'#fff4e6');add(2,18,11,6,13,5,'#eef4ff');add(14,5,0,17,3,4);add(1,18,18,4,-4,6);add(3,20,-3,2,20,.02,'#000');const pm=new T.PMREMGenerator(R),t=pm.fromScene(s,.004).texture;pm.dispose();return t;})();
export const V={w:0,h:0,W:0,H:0,px:1,q:1};
const HF={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter};
export const rt=new T.WebGLRenderTarget(4,4,{...HF,samples:4});const b0=new T.WebGLRenderTarget(4,4,{...HF,depthBuffer:false}),b1=b0.clone(),b2=b0.clone(),b3=b0.clone();
const vs='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fs=(f,un)=>new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:un,vertexShader:vs,fragmentShader:f});
// light that is brighter than the screen spills over, the way it does through a soft lens
const pick_=fs('uniform sampler2D t;varying vec2 u;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.);c+=min(texture2D(t,u+o*p).rgb,vec3(9.));}c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.35,3.2,l),1.);}',{t:{value:null},p:{value:new T.Vector2()}});
const blur=fs('uniform sampler2D t;varying vec2 u;uniform vec2 p;void main(){vec3 c=texture2D(t,u).rgb*.227;c+=(texture2D(t,u+p*1.385).rgb+texture2D(t,u-p*1.385).rgb)*.316;c+=(texture2D(t,u+p*3.231).rgb+texture2D(t,u-p*3.231).rgb)*.0703;gl_FragColor=vec4(c,1.);}',{t:{value:null},p:{value:new T.Vector2()}});
export const post=fs(`uniform sampler2D t,ba,bb;uniform vec2 r;uniform float g,gm,fl,fade,tm,zk;uniform vec2 zc;uniform vec3 fc;varying vec2 u;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec2 z=zc+(u-zc)/zk;vec3 c=texture2D(t,z).rgb+texture2D(ba,z).rgb*.22+texture2D(bb,z).rgb*.34;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=clamp(c,0.,1.);c=pow(c,vec3(1./2.2));
float l=dot(c,vec3(.3,.59,.11));vec2 q=(u-.5)*vec2(1.,r.y/r.x);
if(gm>.001){vec3 a;if(g<1.5)a=mix(vec3(.01,.03,.13),vec3(.55,.76,1.),pow(l,1.5))*.72+c*vec3(.22,.26,.36);
else if(g<2.5)a=mix(vec3(.14,.01,.04),vec3(1.,.70,.34),pow(l,1.3))*.74+c*vec3(.3,.12,.05);
else{float k=smoothstep(.2,.85,l);a=mix(vec3(.03),vec3(.93,.90,.84),k*k)*(1.-smoothstep(.25,.95,length(q)))+vec3(.9,.42,.1)*.3*smoothstep(.05,.0,abs(length(q)-.62));}c=mix(c,a,gm);}
c*=1.-.34*smoothstep(.35,.85,length((u-.5)*vec2(.95,1.)));c=mix(c,vec3(1.,.98,.92),fl);c=mix(c,fc,fade);
c+=(h(gl_FragCoord.xy+floor(tm*24.)*17.)-.5)*.022;gl_FragColor=vec4(c,1.);}`,{t:{value:rt.texture},ba:{value:b0.texture},bb:{value:b2.texture},r:{value:new T.Vector2()},g:{value:0},gm:{value:0},fl:{value:0},fade:{value:0},zk:{value:1},zc:{value:new T.Vector2(.5,.5)},fc:{value:new T.Color(.02,.01,.015)},tm:{value:0}});
const ps=new T.Scene(),pc=new T.OrthographicCamera(),pq=new T.Mesh(new T.PlaneGeometry(2,2),post);pq.frustumCulled=false;ps.add(pq);
const quad=(m,to)=>{pq.material=m;R.setRenderTarget(to);R.render(ps,pc);};
export function resize(){V.w=innerWidth;V.h=innerHeight;const d=Math.min(devicePixelRatio||1,V.w<700?2:1.5)*V.q;V.px=1/d;V.W=Math.round(V.w*d);V.H=Math.round(V.h*d);
  R.setSize(V.W,V.H,false);rt.setSize(V.W,V.H);const a=V.W/V.H;b0.setSize(Math.round(300*a)||2,300);b1.setSize(Math.round(300*a)||2,300);b2.setSize(Math.round(100*a)||2,100);b3.setSize(Math.round(100*a)||2,100);post.uniforms.r.value.set(V.W,V.H);}
export function draw(passes){R.setRenderTarget(rt);R.clear();for(const p of passes){p.before&&p.before();R.render(p.scene,p.cam);}
  pick_.uniforms.t.value=rt.texture;pick_.uniforms.p.value.set(.25/b0.width,.25/b0.height);quad(pick_,b0);
  const bl=(a,b,n)=>{for(let i=0;i<n;i++){blur.uniforms.t.value=a.texture;blur.uniforms.p.value.set(1/a.width,0);quad(blur,b);blur.uniforms.t.value=b.texture;blur.uniforms.p.value.set(0,1/a.height);quad(blur,a);}};
  bl(b0,b1,1);blur.uniforms.t.value=b0.texture;blur.uniforms.p.value.set(.8/b2.width,.8/b2.height);quad(blur,b2);bl(b2,b3,3);quad(post,null);}
// backdrop: two brand colours melting into each other
export function backdrop(){const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{a:{value:new T.Color()},b:{value:new T.Color()},s:{value:0},k:{value:1},h:{value:.42},asp:{value:2},map:{value:null},im:{value:0},cv:{value:new T.Vector4(1,1,0,0)}},
  vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader:`uniform vec3 a,b;uniform float s,k,h,asp,im;uniform sampler2D map;uniform vec4 cv;varying vec2 u;float r(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
  void main(){float y=smoothstep(h-.05,1.05,u.y);vec3 c=mix(b,a,y);c*=.34+.80*exp(-3.4*length((u-vec2(.5,.60))*vec2(1.15,1.)));vec2 z=u*vec2(46.,46.*asp),g=floor(z),f=fract(z)-.5-(vec2(r(g+3.),r(g+7.))-.5)*.7;float st=step(.955,r(g))*smoothstep(.09,.0,length(f))*(.3+.7*r(g+1.))*smoothstep(.42,.7,u.y);if(im>.5){vec3 y=pow(texture2D(map,u*cv.xy+cv.zw).rgb,vec3(2.2)),a_=2.51-2.43*y,b_=.03-.59*y;c=(-b_+sqrt(b_*b_+4.*a_*.14*y))/(2.*a_)*k;}else c=c*k+vec3(.85,.92,1.)*st*s*1.5;gl_FragColor=vec4(c,1.);}`}));
  m.frustumCulled=false;m.renderOrder=-10;return m;}
const L=new GLTFLoader(),cache={};
// pictures inside the models are read as plain images, which every browser allows here
L.register(p=>{p.textureLoader=new T.TextureLoader();return{name:'plain-images'};});
// glass gets clearer face on and brighter at the edge
export function glassy(m,lo,edge='#ffffff'){m.transparent=true;m.depthWrite=false;m.opacity=1;m.userData.glass=1;const e=new T.Color(edge);m.onBeforeCompile=s=>{s.uniforms.glo={value:lo};s.uniforms.ged={value:e};s.fragmentShader='uniform float glo;uniform vec3 ged;\n'+s.fragmentShader.replace('#include <opaque_fragment>','float fr=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.4);float sp=max(totalSpecular.r,max(totalSpecular.g,totalSpecular.b));diffuseColor.a=clamp(glo+fr*.62+sp*.9,0.,1.);outgoingLight+=ged*fr*.05;\n#include <opaque_fragment>');};m.customProgramCacheKey=()=>'g'+lo+edge;return m;}
function plain(m){const c=m.color?m.color.clone():new T.Color(1,1,1),q=T.MeshPhysicalMaterial,met=m.metalness??0,ro=m.roughness??.5;
  const n=new q({color:c,map:m.map||null,normalMap:m.normalMap||null,roughnessMap:m.roughnessMap||null,metalness:met,roughness:met>.5?clamp(ro*.7,.06,.6):clamp(ro*.9,.18,1),envMap:met>.5?CHROME:ENV,envMapIntensity:met>.5?1.25:.5,side:m.side,transparent:m.transparent,opacity:m.opacity,alphaTest:m.alphaTest});
  n.vertexColors=!!m.vertexColors;if(m.normalScale)n.normalScale.copy(m.normalScale);if(met<.4&&ro<.55&&!m.transparent){n.clearcoat=.55;n.clearcoatRoughness=.08;}
  if(m.map)m.map.anisotropy=4;
  if(m.transmission>.1)glassy(n,.10);else if(m.transparent&&m.opacity<.6)glassy(n,m.opacity*.6);
  if(n.transparent)n.depthWrite=false;n.emissive.copy(m.emissive||new T.Color(0));n.emissiveMap=m.emissiveMap||null;n.emissiveIntensity=0;return n;}
export function load(id){return cache[id]||(cache[id]=fetch(`j/${id}.json`).then(r=>{if(!r.ok)throw Error(id);return r.json()}).then(o=>{const s=atob(o.glb),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return L.parseAsync(u.buffer,'');}).then(g=>{const mm=new Map(),o=g.scene;o.traverse(x=>{if(x.isMesh){if(!mm.has(x.material))mm.set(x.material,plain(x.material));x.material=mm.get(x.material);x.castShadow=!x.material.transparent;x.receiveShadow=!x.material.transparent;}});
  o.scale.setScalar(100);o.updateMatrixWorld(true);return o;}).catch(e=>{delete cache[id];throw e;}));}
// one light mesh per material, for the drawer
export function flat(o){o.updateMatrixWorld(true);const inv=o.matrixWorld.clone().invert(),by=new Map();
  o.traverseVisible(x=>{if(!x.isMesh||x.userData.skip)return;let g=x.geometry.index?x.geometry.toNonIndexed():x.geometry.clone();if(!g.attributes.normal)g.computeVertexNormals();const n=g.attributes.position.count;if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2));
    const c=new T.BufferGeometry();for(const k of['position','normal','uv']){const a=g.attributes[k],f=new Float32Array(n*a.itemSize);for(let i=0;i<n;i++)for(let j=0;j<a.itemSize;j++)f[i*a.itemSize+j]=a.getComponent(i,j);c.setAttribute(k,new T.BufferAttribute(f,a.itemSize));}
    {const q=g.attributes.color,f=new Float32Array(n*3).fill(1);if(q)for(let i=0;i<n;i++)for(let j=0;j<3;j++)f[i*3+j]=q.getComponent(i,j);c.setAttribute('color',new T.BufferAttribute(f,3));}
    c.applyMatrix4(inv.clone().multiply(x.matrixWorld));if(!by.has(x.material))by.set(x.material,[]);by.get(x.material).push(c);});
  const r=new T.Group();for(const[m,l]of by){const q=new T.Mesh(mergeGeometries(l),m);q.renderOrder=m.transparent?2:0;q.castShadow=q.receiveShadow=!m.transparent;r.add(q);}return r;}
export const std=(c,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:.45,envMap:o.metalness>.8?CHROME:ENV,envMapIntensity:.8,...o});
export function canvasTex(w,h,fine){const c=document.createElement('canvas');c.width=w;c.height=h;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;t.generateMipmaps=false;t.anisotropy=4;return{c,x:c.getContext('2d'),t};}
export function planar(mesh){mesh.updateWorldMatrix(true,false);const p=mesh.geometry.attributes.position,uv=new Float32Array(p.count*2),b=new T.Box3().setFromBufferAttribute(p),s=b.getSize(new T.Vector3());
  for(let i=0;i<p.count;i++){uv[i*2]=(p.getX(i)-b.min.x)/s.x;uv[i*2+1]=(p.getY(i)-b.min.y)/s.y;}mesh.geometry.setAttribute('uv',new T.BufferAttribute(uv,2));}
// soft round spot, used for shadows and glows
export const spot=(()=>{const{c,x,t}=canvasTex(64,64);const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.58)');g.addColorStop(.5,'rgba(255,255,255,.22)');g.addColorStop(.75,'rgba(255,255,255,.05)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);t.magFilter=T.LinearFilter;return t;})();
export function glow(c,s,o=.8){const m=new T.Sprite(new T.SpriteMaterial({map:spot,color:c,blending:T.AdditiveBlending,transparent:true,opacity:o,depthWrite:false}));m.scale.setScalar(s);m.renderOrder=6;m.userData.skip=true;return m;}
export class Bits{constructor(n=90){this.n=n;this.p=[];this.g=new T.BufferGeometry();this.a=new T.BufferAttribute(new Float32Array(n*3),3);this.c=new T.BufferAttribute(new Float32Array(n*4),4);this.z=new T.BufferAttribute(new Float32Array(n*2),2);
    this.g.setAttribute('position',this.a);this.g.setAttribute('col',this.c);this.g.setAttribute('sz',this.z);
    this.m=new T.Points(this.g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{dp:{value:1}},vertexShader:'uniform float dp;attribute vec4 col;attribute vec2 sz;varying vec4 k;varying float s;void main(){k=col;s=sz.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=sz.x*dp;}',
      fragmentShader:'varying vec4 k;varying float s;void main(){vec2 p=abs(gl_PointCoord-.5)*2.;float a;if(s>.5){a=smoothstep(.05,0.,p.x*p.y)*smoothstep(1.,.1,length(p));a+=smoothstep(.34,0.,length(p));}else a=smoothstep(1.,0.,length(p));gl_FragColor=vec4(k.rgb,k.a*min(a,1.));}'}));this.m.frustumCulled=false;this.m.renderOrder=8;this.m.userData.skip=true;}
  add(x,y,z,o={}){if(this.p.length>=this.n)this.p.shift();this.p.push({x,y,z,vx:0,vy:0,vz:0,g:0,l:1,s:4,star:0,a:1,grow:0,...o,c:new T.Color(o.c||'#fff'),t:0});}
  step(d){this.m.material.uniforms.dp.value=1/V.px;this.p=this.p.filter(q=>(q.t+=d)<q.l);for(let i=0;i<this.n;i++){const q=this.p[i];if(!q){this.z.setX(i,0);this.c.setW(i,0);continue;}q.vy-=q.g*d;q.x+=q.vx*d;q.y+=q.vy*d;q.z+=q.vz*d;const f=q.t/q.l;this.a.setXYZ(i,q.x,q.y,q.z);this.c.setXYZW(i,q.c.r*(q.star?2.6:1.3),q.c.g*(q.star?2.6:1.3),q.c.b*(q.star?2.6:1.3),q.a*(q.star?1:1-f));this.z.setXY(i,q.star?q.s*2.4*Math.sin(f*Math.PI):q.s*2.2*(1+f*q.grow),q.star);}
    this.a.needsUpdate=this.c.needsUpdate=this.z.needsUpdate=true;}}
export const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
let mem={};try{mem=JSON.parse(localStorage.getItem('bp-toybox')||'{}')||{}}catch(e){}
export const save={get:(k,d)=>mem[k]??d,set(k,v){mem[k]=v;try{localStorage.setItem('bp-toybox',JSON.stringify(mem))}catch(e){}}};
