import {T,clamp,lerp} from './core.js';
// Every piece knows its own outline as the eye sees it: its shape, seen from the camera, laid down on the tray floor.
// If two outlines don't touch, the pieces neither pass through each other nor cover each other.
const V=(x,y,z)=>new T.Vector3(x,y,z);
export function outline(t,st,top){const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(st.rotation.x,0,st.rotation.z,'YXZ')),all=[];let lo=1e9,hi=-1e9;
  st.children.forEach(c=>{const p=c.geometry.attributes.position,k=Math.max(1,p.count/14000|0);for(let i=0;i<p.count;i+=k){const v=V(p.getX(i)+c.position.x,p.getY(i)+c.position.y,p.getZ(i)+c.position.z).applyMatrix4(m);v.y+=st.position.y;all.push(v);lo=Math.min(lo,v.y);hi=Math.max(hi,v.y);}});
  if(top)hi=lo+(hi-lo)*top;const N=16,B=5,pts=[],b=[1e9,-1e9,1e9,-1e9];for(let j=0;j<B;j++){const y0=lo+(hi-lo)*j/B,y1=lo+(hi-lo)*(j+1)/B,best=Array(N).fill(null),d=Array(N).fill(-1e9);
    for(const v of all){if(v.y<y0||v.y>y1+1e-6)continue;if(j===0){b[0]=Math.min(b[0],v.x);b[1]=Math.max(b[1],v.x);b[2]=Math.min(b[2],v.z);b[3]=Math.max(b[3],v.z);}for(let i=0;i<N;i++){const a=i/N*Math.PI*2,q=v.x*Math.cos(a)+v.z*Math.sin(a)+(j===B-1||j===0?0:0);if(q>d[i]){d[i]=q;best[i]=v;}}}
    for(const v of new Set(best))if(v)pts.push(v.x,v.y,v.z);}
  // and its farthest point every other way as well, so slopes and corners count too
  {const M=110,dir=[],bd=Array(M).fill(-1e9),bv=[];for(let i=0;i<M;i++){const y=1-1.25*(i+.5)/M,r=Math.sqrt(1-y*y),a=i*2.39996;dir.push([Math.cos(a)*r,y,Math.sin(a)*r]);}for(const v of all)for(let i=0;i<M;i++){const q=dir[i],e=v.x*q[0]+v.y*q[1]+v.z*q[2];if(e>bd[i]){bd[i]=e;bv[i]=v;}}for(const v of new Set(bv))pts.push(v.x,v.y,v.z);}
  t.pts=new Float32Array(pts);t.off=[st.position.x,st.position.z];t.low=b;}
function hull(P){P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),h=[];for(const p of P){while(h.length>1&&cr(h[h.length-2],h[h.length-1],p)<=0)h.pop();h.push(p);}const n=h.length+1;for(let i=P.length-2;i>=0;i--){const p=P[i];while(h.length>=n&&cr(h[h.length-2],h[h.length-1],p)<=0)h.pop();h.push(p);}h.pop();return h;}
const eye={y:60,z:38};let G=null;
// the tray itself: inner walls, round corners, the post, and the line below which its front wall hides things
export function tray(bw,bd,TH,TF,cam){eye.y=cam.y;eye.z=cam.z;const land=bw>bd,W=bw+.75,L=bd+.75,s=land?L:W,l=land?W:L,top=TH-TF;const px=land?.4475*W:-.42*W,pz=land?-.42*L:-.4475*L;const C=[];for(let i=0;i<20;i++){const a=i/20*6.2832;for(const y of[0,top])C.push(see(px+Math.cos(a)*.1*s,y,pz+Math.sin(a)*.1*s));}
  const hx=.5*W-.055*s,hz=.5*L-.055*s;G={hx,hz,r:.115*s,post:hull(C),front:see(0,top,hz+.03*s)[1]-.12};return G;}
const see=(x,y,z)=>{const k=eye.y/(eye.y-y);return[x*k,eye.z+(z-eye.z)*k];};
export function shape(t,x,z,a,s,y=0){const p=t.pts,c=Math.cos(a),q=Math.sin(a),P=[],R=[];for(let i=0;i<p.length;i+=3){const X=x+s*(t.off[0]+p[i]*c+p[i+2]*q),Z=z+s*(t.off[1]-p[i]*q+p[i+2]*c),Y=Math.max(0,p[i+1]*s)+y;P.push(see(X,Y,Z));if(y>0)P.push(see(X,Y-y,Z));if(Y<2.3+y)R.push([X,Z]);}return{h:hull(P),r:hull(R)};}
const box=h=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of h){a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);d=Math.max(d,p[1]);}return[a,b,c,d];};
// how far, and which way, to part two outlines
function part(A,B,ax,az,bx,bz,gap){let best=1e9,nx=0,nz=0;for(const[P,ox,oz]of[[A,ax,az],[B,bx,bz]])for(let i=0,n=P.length;i<n;i++){const p=P[i],q=P[(i+1)%n];let ux=q[1]-p[1],uz=p[0]-q[0];const l=Math.hypot(ux,uz);if(l<1e-5)continue;ux/=l;uz/=l;let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const v of A){const d=(v[0]+ax)*ux+(v[1]+az)*uz;if(d<a0)a0=d;if(d>a1)a1=d;}for(const v of B){const d=(v[0]+bx)*ux+(v[1]+bz)*uz;if(d<b0)b0=d;if(d>b1)b1=d;}
    const o1=a1-b0+gap,o2=b1-a0+gap;if(o1<=0||o2<=0)return null;if(o1<best){best=o1;nx=ux;nz=uz;}if(o2<best){best=o2;nx=-ux;nz=-uz;}}return[best,nx,nz];}
// L: [{t,b,s}] ; moves b.x b.z until nothing touches. returns what is left over
export function settle(L,{n=14,gap=.10,pull=0,hold=null,hits=null}={}){const S=L.map(({t,b,s})=>{const q=shape(t,b.x,b.z,b.a,s,b.y>0?Math.min(b.y,1):0);return{b,h:q.h,r:q.r,B:box(q.h),dx:0,dz:0,w:1,x0:b.x,z0:b.z};});let rest=0;
  for(let it=0;it<n;it++){rest=0;const last=it>n*.6;
    if(pull)for(const q of S){q.dx+=(q.b.gx-q.b.x-q.dx)*pull*(1-it/n);q.dz+=(q.b.gz-q.b.z-q.dz)*pull*(1-it/n);}
    for(let i=0;i<S.length;i++)for(let j=i+1;j<S.length;j++){const a=S[i],b=S[j];if(a.B[0]+a.dx>b.B[1]+b.dx+gap||b.B[0]+b.dx>a.B[1]+a.dx+gap||a.B[2]+a.dz>b.B[3]+b.dz+gap||b.B[2]+b.dz>a.B[3]+a.dz+gap)continue;const m=part(a.h,b.h,a.dx,a.dz,b.dx,b.dz,gap);if(!m)continue;rest=Math.max(rest,m[0]);if(hits&&it<2)hits.push([i,j,m[1],m[2]]);let wa=.5;if(hold&&!last){if(a.b===hold)wa=.12;else if(b.b===hold)wa=.88;}const k=m[0]*1.02;a.dx-=m[1]*k*wa;a.dz-=m[2]*k*wa;b.dx+=m[1]*k*(1-wa);b.dz+=m[2]*k*(1-wa);}
    for(const q of S){const u0=q.dx,w0=q.dz;const m=part(q.h,G.post,q.dx,q.dz,0,0,.06);if(m){rest=Math.max(rest,m[0]);q.dx-=m[1]*m[0];q.dz-=m[2]*m[0];}
      let ox=0,oz=0;for(const p of q.r){let x=p[0]+q.dx,z=p[1]+q.dz;const cx=G.hx-G.r,cz=G.hz-G.r;if(Math.abs(x)>cx&&Math.abs(z)>cz){const ux=Math.abs(x)-cx,uz=Math.abs(z)-cz,d=Math.hypot(ux,uz);if(d>G.r){const e=(d-G.r)/d,ex=-Math.sign(x)*ux*e,ez=-Math.sign(z)*uz*e;if(Math.abs(ex)>Math.abs(ox))ox=ex;if(Math.abs(ez)>Math.abs(oz))oz=ez;}}else{if(Math.abs(x)>G.hx){const e=-Math.sign(x)*(Math.abs(x)-G.hx);if(Math.abs(e)>Math.abs(ox))ox=e;}if(Math.abs(z)>G.hz){const e=-Math.sign(z)*(Math.abs(z)-G.hz);if(Math.abs(e)>Math.abs(oz))oz=e;}}}
      q.dx+=ox;q.dz+=oz;{const lx=G.hx+.55,l=q.B[0]+q.dx+lx,r=q.B[1]+q.dx-lx;let e=l<0&&r>0?0:l<0?-l:r>0?-r:0;q.dx+=e;if(Math.abs(e)>Math.abs(ox))ox=e;}const f=q.B[3]+q.dz-G.front;if(f>0){q.dz-=f;oz-=f;}rest=Math.max(rest,Math.abs(ox)*.7,Math.abs(oz)*.7);if(hits&&it===0){const a=q.dx-u0,c=q.dz-w0,l=Math.hypot(a,c);if(l>.004)hits.push([S.indexOf(q),-1,-a/l,-c/l]);}}
    if(rest<.004&&!pull)break;}
  for(const q of S){q.b.x+=q.dx;q.b.z+=q.dz;}return rest;}
// is anything touching, right now, as drawn?
export function touching(L,eps=.02){const S=L.map(({t,b,s})=>{const h=shape(t,b.x,b.z,b.a,s,b.y>0?Math.min(b.y,1):0).h;return[h,box(h)];});let m=0;for(let i=0;i<S.length;i++){const p=part(S[i][0],G.post,0,0,0,0,0);if(p)m=Math.max(m,p[0]*.5);for(let j=i+1;j<S.length;j++){const A=S[i][1],B=S[j][1];if(A[0]>B[1]||B[0]>A[1]||A[2]>B[3]||B[2]>A[3])continue;const q=part(S[i][0],S[j][0],0,0,0,0,0);if(q)m=Math.max(m,q[0]);}}return m>eps?m:0;}
export function inside(h,x,z){let s=0;for(let i=0;i<h.length;i++){const p=h[i],q=h[(i+1)%h.length],c=(q[0]-p[0])*(z-p[1])-(q[1]-p[1])*(x-p[0]);if(c!==0){if(s&&Math.sign(c)!==s)return false;s=Math.sign(c);}}return true;}
// everything on the tray as large as it can be without touching, at sizes that make sense next to each other
export function arrange(L,p,grid,cap=1.3){let c=cap;const M=L.map(o=>Math.max(1,o.m)),mid=Math.exp(M.reduce((a,m)=>a+Math.log(m),0)/M.length);for(let k=0;k<34;k++,c*=.965){L.forEach((o,i)=>{o.ks=c*Math.pow(M[i]/mid,p);o.s=o.base*o.ks;o.b.x=o.b.gx=grid[i][0];o.b.z=o.b.gz=grid[i][1];o.b.y=0;});settle(L,{n:70,gap:.52,pull:.10});let r=1;for(let q=0;q<4&&r>.02;q++)r=settle(L,{n:60,gap:.46});if(r<.02)return c;}return 0;}
