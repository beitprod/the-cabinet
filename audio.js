// Every effect is built here from the way real materials ring: struck glass, brushed steel, moulded plastic, velvet.
// Music: After Hours was written for this box, the other two come from Al Quoz Run.
let ac=null,out=null,room=null,nbuf=null,bufs={},cur=null,bedOn=false,bed=null;
export let muted=false;
const LEVEL=.5,FX=3,buzz=n=>{try{navigator.vibrate&&!muted&&navigator.vibrate(n)}catch(e){}};
export function setup(ctx,dest){ac=ctx;out=ac.createGain();out.gain.value=muted?0:LEVEL;const c=ac.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=3;c.attack.value=.004;c.release.value=.18;out.connect(c);c.connect(dest||ac.destination);
  const n=ac.sampleRate*2;nbuf=ac.createBuffer(1,n,ac.sampleRate);const d=nbuf.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  // a small panelled room
  const L=ac.sampleRate*1.7|0,ir=ac.createBuffer(2,L,ac.sampleRate);for(let ch=0;ch<2;ch++){const q=ir.getChannelData(ch);let y=0;for(let i=0;i<L;i++){const t=i/ac.sampleRate,k=.55*Math.exp(-t*1.6)+.08;y+=k*((Math.random()*2-1)-y);q[i]=y*Math.exp(-t*3.6)*(t<.012?t/.012:1);}for(const[t,a]of[[.011,.5],[.019,.36],[.031,.28],[.043,.2]])q[(t+ch*.0023)*ac.sampleRate|0]+=a;}
  const v=ac.createConvolver();v.buffer=ir;room=ac.createGain();room.gain.value=.55;room.connect(v);v.connect(out);}
// iPhone: page audio obeys the silent switch unless an ordinary sound file is playing too, so a hushed one runs beside it
let hush=null;function speak(){if(!hush){hush=new Audio('a/hush.mp3');hush.loop=true;hush.setAttribute('playsinline','');}if(hush.paused&&!muted&&!document.hidden)hush.play().catch(()=>{});}
export const live=()=>!!ac&&ac.state==='running';let onlive=()=>{};export const whenLive=f=>{onlive=f;};
// an iPhone can leave the sound waiting after the first touch: ask again a few times, and start afresh if it never wakes
let asks=0,again=0;function wakeUp(){if(!ac||ac.state==='running')return;try{const b=ac.createBufferSource();b.buffer=ac.createBuffer(1,1,22050);b.connect(ac.destination);b.start(0);}catch(e){}const p=ac.resume();p&&p.then(()=>onlive()).catch(()=>{});}
function make(){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{if(navigator.audioSession)navigator.audioSession.type='playback';}catch(e){}const c=new C();setup(c);c.onstatechange=()=>onlive();}
export function unlock(real){speak();if(!ac)make();if(!ac)return;if(ac.state==='running'){asks=0;return;}if(real&&++asks>3){asks=0;const o=ac;bed=null;cur=null;music.track=-1;make();o.onstatechange=null;o.close().catch(()=>{});ambience(bedOn);}
  wakeUp();if(real){clearInterval(again);let n=0;again=setInterval(()=>{wakeUp();onlive();if(++n>8||live())clearInterval(again);},220);}}
export function setMuted(m){muted=m;if(hush){if(m)hush.pause();else speak();}if(out)out.gain.setTargetAtTime(m?0:LEVEL,ac.currentTime,.04);}
export function suspend(s){if(hush){if(s)hush.pause();else speak();}if(ac)(s?ac.suspend():ac.resume()).catch(()=>{});}
function bus(g,wet,pan=0){let n=g;if(pan&&ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan;g.connect(p);n=p;}n.connect(out);if(wet>0){const w=ac.createGain();w.gain.value=wet;n.connect(w);w.connect(room);}}
export function tone(f,{t='sine',d=.2,v=.2,at=0,to=0,a=.004,wet=.12}={}){if(!ac)return;const T=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=t;o.frequency.setValueAtTime(f,T);if(to)o.frequency.exponentialRampToValueAtTime(to,T+d);g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(v*1.5,T+a);g.gain.exponentialRampToValueAtTime(.0001,T+d);
  let e=o;if(t==='square'||t==='sawtooth'){const l=ac.createBiquadFilter();l.type='lowpass';l.frequency.value=2600;o.connect(l);e=l;}e.connect(g);bus(g,wet);o.start(T);o.stop(T+d+.05);}
export function noise({d=.1,v=.2,f=2000,q=1,t='bandpass',at=0,to=0,a=.003,wet=.12}={}){if(!ac)return;const T=ac.currentTime+at,s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nbuf;s.loop=true;b.type=t;b.frequency.setValueAtTime(f,T);if(to)b.frequency.exponentialRampToValueAtTime(to,T+d);b.Q.value=q;
  g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(v*FX*.8,T+Math.min(a,d*.5));g.gain.exponentialRampToValueAtTime(.0001,T+d);s.connect(b);b.connect(g);bus(g,wet);s.start(T,Math.random()*1.5);s.stop(T+d+.05);}
// a struck object: partials that ring out at their own speeds, and the touch that started them
function strike(fs,{v=.2,d=.3,at=0,wet=.2,hit=.4,hf=4000,p=1,pan=0,soft=0}={}){if(!ac)return;const T=ac.currentTime+at,g=ac.createGain();g.gain.value=v*FX;bus(g,wet,pan);fs.forEach(([f,a,k=1],i)=>{const o=ac.createOscillator(),e=ac.createGain();o.frequency.value=f*p*(1+(Math.random()-.5)*.004);const D=d*k;e.gain.setValueAtTime(0,T);e.gain.linearRampToValueAtTime(a,T+.0012+soft);e.gain.exponentialRampToValueAtTime(.0001,T+D+soft);o.connect(e);e.connect(g);o.start(T);o.stop(T+D+soft+.03);});
  if(hit)noise({d:.012+soft,v:v*hit*1.1,f:hf*p,q:.8,at,wet:wet*.5});}
const PLASTIC=[[286,1,.7],[611,.5,.5],[1130,.28,.35],[1980,.14,.2]],STEEL=[[1180,.5],[1930,.42,.9],[3110,.3,.7],[4620,.18,.5],[6400,.08,.35]],GLASS=[[1870,.6],[3040,.34,.8],[4770,.2,.6],[6980,.1,.4]],WOOD=[[94,1],[151,.55,.7],[238,.3,.45],[402,.14,.3]],CHROME=[[640,.4],[1015,.3,.9],[1690,.26,.8],[2790,.16,.6],[4150,.08,.4]];
export const click=(p=1)=>{buzz(5);strike([[1500,.5],[2480,.3,.7],[4100,.16,.5]],{v:.2,d:.028,p,hit:1.3,hf:5200,wet:.1});strike([[1240,.4],[2080,.2,.6]],{v:.1,d:.022,p,at:.034,hit:1.1,hf:4300,wet:.1});};
export const tap=()=>{strike([[520,.6],[1040,.2,.5]],{v:.09,d:.06,hit:.7,hf:3000,wet:.2});};
// a lamp: the soft double tick of a real switch, then a warm note as the light comes up. nothing buzzes
const soft=(f,{v=.05,d=1.6,a=.10,at=0}={})=>{if(!ac)return;const T=ac.currentTime+at,g=ac.createGain();g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(v,T+a);g.gain.exponentialRampToValueAtTime(.0001,T+a+d);bus(g,.45);[[1,1],[2,.16],[3,.04]].forEach(([k,q])=>{const o=ac.createOscillator(),e=ac.createGain();o.frequency.value=f*k;e.gain.value=q;o.connect(e);e.connect(g);o.start(T);o.stop(T+a+d+.05);});};
export const lamp=on=>{buzz(6);strike([[310,.7],[640,.3,.6],[1180,.12,.4]],{v:.085,d:.05,hit:.5,hf:1900,wet:.2});strike([[250,.6],[520,.25,.6]],{v:.06,d:.045,at:.045,hit:.4,hf:1500,wet:.2});if(on)[[174.6,.07],[261.6,.05],[349.2,.035],[440,.022]].forEach(([f,v],i)=>soft(f,{v,at:.05+i*.05,d:1.9,a:.14}));else soft(174.6,{v:.035,at:.04,d:.5,a:.03});};
// turning it up walks up a warm scale, turning it down walks back
const WARM=[174.6,196,220,261.6,293.7,349.2,392,440,523.3];export const bright=k=>{buzz(3);soft(WARM[Math.max(0,Math.min(8,Math.round(k*8)))],{v:.05,d:.9,a:.02});};
export const clunk=()=>{buzz(12);strike(WOOD,{v:.42,d:.2,hit:.5,hf:900,wet:.22});strike(CHROME,{v:.05,d:.12,at:.012,hit:.6,hf:2600});};
export const glassy=(p=1,v=.14)=>strike(GLASS,{v:v*1.1,d:.95,p,hit:.5,hf:6500,wet:.45,pan:(Math.random()-.5)*.5});
const SCALE=[261.6,329.6,392,440,523.3,587.3,659.3,784,880];
export const chime=(n=0)=>{const f=SCALE[n%9]*(1+(n/9|0));strike([[f,1],[f*2.01,.12,.7],[f*3.98,.26,.4],[f*9.9,.05,.12]],{v:.2,d:2,hit:.12,hf:2400,wet:.6,soft:.002});};
export const bell=(at=0)=>{for(let i=0;i<17;i++)strike(i%2?[[1410,.5],[3420,.3,.6],[5210,.12,.4]]:[[1190,.5],[2890,.3,.6],[4630,.12,.4]],{v:.07,d:.24,at:at+i*.05,hit:.25,wet:.35});};
export const ice=(p=1)=>{for(let i=0;i<3+Math.random()*2;i++)strike([[2350,.5],[3920,.3,.7],[6100,.18,.5]],{v:.15/(1+i*.7),d:.4,p:p*(.86+Math.random()*.34),at:i*i*.028+i*.03,hit:.9,hf:6800,wet:.4,pan:(Math.random()-.5)*.4});};
export const hoof=a=>strike([[a?300:252,.9],[a?610:520,.3,.5]],{v:.10,d:.06,hit:.3,hf:900,wet:.2});
export const thud=(v=1)=>{noise({d:.14,v:1.1*v,f:230,q:.6,t:'lowpass',wet:.1});tone(82,{d:.12,v:.16*v,to:48,wet:.05});noise({d:.09,v:.05*v,f:1500,q:.4,wet:.1});};
// what each thing is made of, and how it answers a knock. [pitch, loudness, how long it rings]. all of it sits where a phone can play it
const MAT={
  plastic:{f:[[430,.45,.9],[930,1,.7],[1490,.75,.5],[2360,.45,.36],[3650,.2,.24]],d:.085,v:.20,hit:.8,hf:2700},
  shades:{f:[[1240,.6],[1980,.8,.7],[3160,.5,.5],[4900,.2,.35]],d:.045,v:.19,hit:.9,hf:4200},
  metal:{f:[[640,.35],[1015,.5,.9],[1690,.6,.8],[2790,.4,.6],[4150,.2,.4]],d:.34,v:.10,hit:.6,hf:3800},
  alu:{f:[[1180,.6],[1930,.7,.8],[3110,.4,.6],[4620,.2,.4]],d:.15,v:.135,hit:.7,hf:4600},
  glass:{f:[[1420,.7],[2310,.5,.8],[3620,.3,.6],[5300,.14,.4]],d:.5,v:.075,hit:.4,hf:6000},
  china:{f:[[980,.8],[2130,.6,.7],[3480,.35,.5],[5200,.15,.35]],d:.15,v:.125,hit:.7,hf:3600},
  leather:{f:[[380,.8],[690,.7,.7],[1250,.4,.5]],d:.06,v:.26,hit:1,hf:1300},
  tray:{f:[[250,.8],[540,1,.7],[1010,.6,.5],[1720,.3,.36]],d:.10,v:.15,hit:.6,hf:1500}};
const TRAYS={m:'tray',p:1};
const CAST={};function cast(id){const c=CAST[id];if(c&&c.sampleRate===ac.sampleRate)return c;const m=MAT[id]||MAT.plastic,r=ac.sampleRate,n=Math.ceil((m.d+.03)*r),b=ac.createBuffer(1,n,r),y=b.getChannelData(0);
  for(const[f,a,k=1]of m.f){const D=m.d*k,w=2*Math.PI*f/r;for(let i=0;i<n;i++){const t=i/r;if(t>D)break;y[i]+=a*Math.min(1,t/.0012)*Math.exp(-9.2*t/D)*Math.sin(w*i);}}
  // the touch itself: a grain of noise with the material's own brightness
  const w=2*Math.PI*m.hf/r,al=Math.sin(w)/1.6,a0=1+al;let x1=0,x2=0,y1=0,y2=0;for(let i=0,N=.013*r|0;i<N;i++){const x=Math.random()*2-1,q=(al*x-al*x2+2*Math.cos(w)*y1-(1-al)*y2)/a0;x2=x1;x1=x;y2=y1;y1=q;y[i]+=q*m.hit*.88*Math.min(1,i/r/.002)*Math.exp(-9.2*i/N);}
  return CAST[id]=b;}
function ring(o,k,pan,at=0){const m=MAT[o.m]||MAT.plastic,T=ac.currentTime+at,s=ac.createBufferSource(),g=ac.createGain();s.buffer=cast(MAT[o.m]?o.m:'plastic');s.playbackRate.value=(o.p||1)*(.97+Math.random()*.06);g.gain.value=m.v*FX*k;s.connect(g);bus(g,k>.35?.22:0,pan);s.start(T);}
// two things meet and both of them are heard. b empty: the wall or the floor of the tray
let kt=-1;export const heard=[];export function hit(a,b,k,pan=0){if(heard.on)heard.push([a.m,b?b.m:'tray',+k.toFixed(2)]);if(!ac||muted)return;const n=ac.currentTime;if(n-kt<.022)return;kt=n;k=Math.max(.16,Math.min(1,k));ring(a,k,pan);ring(b||TRAYS,k*(b?.8:.75),pan,.003);if(k>.55)noise({d:.09,v:.22*k,f:260,q:.6,t:'lowpass',wet:.08});buzz(k>.5?8:3);}
export const lift=o=>{buzz(8);noise({d:.3,v:.075,f:900,to:2600,q:.5,a:.1,wet:.3});if(ac)ring(o,.5,0);};
// the workbench: a small driver, screws on a hard surface, a case that lets go and one that closes, a battery against its spring
export const unscrew=(p=1)=>{for(let i=0;i<11;i++)noise({d:.018,v:.075*(1-i*.03),f:(2300+i*70)*p,q:2.2,at:i*.052,wet:.12});strike(STEEL,{v:.03,d:.12,at:.58,hit:.5,hf:5200,wet:.2});};
export const pin=i=>{buzz(4);[0,.09,.15].forEach((q,k)=>strike([[2650,.6],[4180,.4,.7],[6300,.2,.5]],{v:.085/(1+k*1.3),d:.12,p:1+i*.05+k*.03,at:q,hit:.5,hf:6400,wet:.3}));};
export const crack=()=>{buzz(14);strike(MAT.plastic.f,{v:.24,d:.09,at:.16,hit:1,hf:2400,wet:.25});strike(MAT.plastic.f,{v:.15,d:.07,p:1.2,at:.21,hit:.9,hf:2900,wet:.25});noise({d:.25,v:.04,f:1300,to:700,q:.7,at:.24,wet:.2});};
export const snap=()=>{buzz(14);strike(MAT.plastic.f,{v:.27,d:.07,p:1.12,hit:1.1,hf:3000,wet:.22});strike(MAT.plastic.f,{v:.16,d:.06,p:.86,at:.028,hit:.6,hf:2000,wet:.22});};
export const cell=i=>{buzz(9);strike(CHROME,{v:.075,d:.16,p:1.25+i*.05,hit:.7,hf:3600,wet:.22});strike(MAT.plastic.f,{v:.17,d:.06,p:.95,at:.012,hit:.6,hf:2100,wet:.2});for(let k=0;k<4;k++)strike([[1450+k*90,.4],[2900,.2,.6]],{v:.02/(1+k),d:.05,at:.05+k*.035,hit:0,wet:.3});};
export const toggle=()=>{buzz(9);strike(MAT.plastic.f,{v:.20,d:.045,p:1.5,hit:1.1,hf:3800,wet:.18});strike(MAT.plastic.f,{v:.12,d:.04,p:1.2,at:.03,hit:.7,hf:2800,wet:.18});};
// a drawer on good runners, with a soft close
export const drawer=o=>{const d=o?.62:.42;noise({d,v:.15,f:o?240:420,to:o?520:200,q:.7,a:d*.45,wet:.25});noise({d,v:.03,f:2400,to:o?3400:1700,q:1.2,a:d*.4,wet:.3});for(let i=0;i<9;i++)noise({d:.012,v:.022,f:1900+i*60,q:3,at:.05+i*d/11});strike(WOOD,{v:o?.10:.14,d:.24,at:d*.92,hit:.35,hf:700,wet:.3});if(!o)strike(STEEL,{v:.022,d:.35,at:d*.95,hit:.2,wet:.4});setTimeout(()=>buzz(14),d*900);};
export function held({t='sine',f=440,noisy=false,q=1,lp=0,wet=.15}={}){if(!ac)return{set(){},stop(){}};const g=ac.createGain();g.gain.value=0;bus(g,wet);let src,flt;
  if(noisy){src=ac.createBufferSource();src.buffer=nbuf;src.loop=true;flt=ac.createBiquadFilter();flt.type='bandpass';flt.frequency.value=f;flt.Q.value=q;src.connect(flt);flt.connect(g);}else{src=ac.createOscillator();src.type=t;src.frequency.value=f;if(lp){const l=ac.createBiquadFilter();l.type='lowpass';l.frequency.value=lp;src.connect(l);l.connect(g);}else src.connect(g);}src.start();
  return{set(v,fr){const n=ac.currentTime;g.gain.setTargetAtTime(v,n,.05);if(fr)(flt||src).frequency.setTargetAtTime(fr,n,.04);},stop(){g.gain.setTargetAtTime(0,ac.currentTime,.06);setTimeout(()=>{try{src.stop()}catch(e){}g.disconnect();},500);}};}
// someone speaking on the far end of an old line: vowels only
export function voice(n){if(!ac)return;const T=ac.currentTime,o=ac.createOscillator(),b1=ac.createBiquadFilter(),b2=ac.createBiquadFilter(),hp=ac.createBiquadFilter(),g=ac.createGain(),m=ac.createGain();o.type='sawtooth';b1.type=b2.type='bandpass';b1.Q.value=7;b2.Q.value=9;hp.type='highpass';hp.frequency.value=340;o.connect(b1);o.connect(b2);const g2=ac.createGain();g2.gain.value=.5;b2.connect(g2);b1.connect(m);g2.connect(m);m.connect(hp);hp.connect(g);g.gain.value=0;bus(g,.12);
  const V=[[700,1150],[430,1900],[320,2200],[500,900],[600,1600],[380,1000]];let t=T+.05;for(let i=0;i<n;i++){const d=.085+Math.random()*.09,q=V[Math.random()*V.length|0],f=(126-i*.7+Math.sin(i*1.1)*13)*(i>n-3?.86:1);o.frequency.setTargetAtTime(f,t,.03);b1.frequency.setTargetAtTime(q[0],t,.025);b2.frequency.setTargetAtTime(q[1],t,.025);g.gain.setTargetAtTime(.62,t,.018);g.gain.setTargetAtTime(.10,t+d*.72,.02);t+=d+(Math.random()<.17?.11:0);}g.gain.setTargetAtTime(0,t,.04);o.start(T);o.stop(t+.4);noise({d:t-T+.4,v:.02,f:1800,q:.4,a:.05});}
// the evening's own record, turned low while you browse
const BED=.20;export function ambience(on){bedOn=on;if(!ac)return;if(!bed){const g=ac.createGain(),l=ac.createBiquadFilter();g.gain.value=0;l.type='lowpass';l.frequency.value=5200;l.connect(g);bus(g,.18);bed=g;buf(0).then(b=>{const s=ac.createBufferSource();s.buffer=b;turn(s,b,0);s.connect(l);s.start(0,.2);}).catch(()=>{bed=null;});}
  bed.gain.setTargetAtTime(bedOn&&!cur?BED:0,ac.currentTime,bedOn?.9:.35);}
export const TRACKS=['After Hours','Studio 91 Disco','Al Quoz Streets'];
// After Hours carries a little of itself at both ends, so it turns over without a seam
const turn=(s,b,i)=>{s.loop=true;if(i===0){s.loopStart=.2;s.loopEnd=.2+16*4*60/74;}};
async function buf(i){if(!bufs[i])bufs[i]=fetch(`a/t${i}.mp3`).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>new Promise((y,n)=>ac.decodeAudioData(b,y,n))).catch(e=>{delete bufs[i];throw e;});return bufs[i];}
export const music={track:-1,want:-1,vol:.4,
  async play(i,vol=.4){if(!ac)return;if(this.track===i&&cur){this.level(vol);return;}this.want=i;let b;try{b=await buf(i)}catch(e){return}if(this.want!==i)return;this.kill();const s=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter();s.buffer=b;turn(s,b,i);f.type='lowpass';f.frequency.value=16000;s.connect(f);f.connect(g);bus(g,.12);g.gain.value=0;s.start(0,i===0?.2:0);cur={s,g,f};this.track=i;this.vol=vol;g.gain.setTargetAtTime(vol,ac.currentTime,.12);ambience(bedOn);},
  rate(r){if(cur)cur.s.playbackRate.setTargetAtTime(Math.max(.02,Math.min(3,Math.abs(r))),ac.currentTime,.03);},level(v){this.vol=v;if(cur)cur.g.gain.setTargetAtTime(v,ac.currentTime,.06);},tint(hz){if(cur)cur.f.frequency.setTargetAtTime(hz,ac.currentTime,.05);},
  kill(){if(cur){const c=cur;cur=null;c.g.gain.setTargetAtTime(0,ac.currentTime,.08);setTimeout(()=>{try{c.s.stop()}catch(e){}},500);}this.track=-1;},stop(){this.want=-1;this.kill();ambience(bedOn);},get on(){return!!cur;}};
