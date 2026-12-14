// 数字门 · 宣传片配乐 + 音效（离线渲染）
// 1) 录画面时记下的游戏音效（sfx_log.json）：每一个都单独离线渲染一遍，再按时间叠回去，和画面严丝合缝
// 2) 自己写的配乐：120 BPM —— 开场低鸣 →「真正的数字门游戏」重拍 → 推进 → 慢动作抽空 → 首领战 → 叠罗汉爬升 → 快切鼓滚 → 片名
// 3) 片名后：奶蛙笑声 + 安迪
// 用法：node audio.cjs → trailer.wav
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const LOG=JSON.parse(fs.readFileSync(path.join(__dirname,'sfx_log.json'),'utf8'));
(async()=>{const b=await chromium.launch();const p=await b.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
 await p.goto('http://localhost:8791/index.html');await p.waitForTimeout(2500);
 await p.addScriptTag({url:'http://localhost:8796/voice.js'});
 const b64=await p.evaluate(async LOG=>{const DUR=26,SR=44100,N=DUR*SR;
  /* ---------- 样本解码一次，所有离线上下文共用 ---------- */
  const tmp=new OfflineAudioContext(2,SR,SR);const dec=async b64=>{const bin=atob(b64);const a=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);return await tmp.decodeAudioData(a.buffer)};
  const BUF={};for(const k in (window.__NP_SX||{})){try{BUF[k]=await dec(__NP_SX[k])}catch(e){}}
  let ANDI=null;try{ANDI=await dec(window.__NWT_SX.vAndi)}catch(e){}
  const mixL=new Float32Array(N),mixR=new Float32Array(N);const add=(buf,t,g)=>{const o=Math.round(t*SR),L=buf.getChannelData(0),R=buf.numberOfChannels>1?buf.getChannelData(1):L;for(let i=0;i<L.length&&o+i<N;i++){if(o+i<0)continue;mixL[o+i]+=L[i]*g;mixR[o+i]+=R[i]*g}};
  /* ---------- 1. 游戏音效：逐个离线渲染 ---------- */
  const last={};let nSfx=0;
  for(const[k,t,args]of LOG){if(t>19.05||typeof SFX[k]!=="function"||["split","merge","cheer"].includes(k))continue;if(last[k]!=null&&t-last[k]<(k==="hit"?.12:.05))continue;last[k]=t;
   const c=new OfflineAudioContext(2,Math.round(SR*2.2),SR);AU.ctx=c;AU.on=true;AU.buf=BUF;AU.nb=null;AU.out=c.createGain();AU.out.gain.value=.8;AU.out.connect(c.destination);AU.fx=c.createGain();AU.fx.gain.value=1;AU.fx.connect(AU.out);
   try{SFX[k](...args.map(a=>a===null?undefined:a))}catch(e){continue}
   const r=await c.startRendering();add(r,t,.55);nSfx++}
  /* ---------- 2. 配乐 ---------- */
  const c=new OfflineAudioContext(2,N,SR);const out=c.createDynamicsCompressor();out.threshold.value=-12;out.ratio.value=3.5;out.attack.value=.004;out.release.value=.18;out.connect(c.destination);
  const mus=c.createGain();mus.gain.value=.62;mus.connect(out);
  const len=SR*2.2,ir=c.createBuffer(2,len,SR);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3)}
  const rev=c.createConvolver();rev.buffer=ir;const revIn=c.createGain();revIn.gain.value=.5;revIn.connect(rev);rev.connect(mus);
  const nb=c.createBuffer(1,SR,SR),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
  const T=(f,t,o={})=>{const os=c.createOscillator(),g=c.createGain();os.type=o.type||"sine";os.frequency.setValueAtTime(f,t);if(o.glide)os.frequency.exponentialRampToValueAtTime(o.glide,t+(o.gd||o.d||.3));const a=o.a||.005,d=o.d||.3,v=o.g||.2;
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0005,t+a+d);os.connect(g);g.connect(o.to||mus);if(o.wet)g.connect(revIn);os.start(t);os.stop(t+a+d+.05)};
  const Nz=(t,o={})=>{const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=nb;s.loop=true;f.type=o.type||"highpass";f.frequency.setValueAtTime(o.f||3000,t);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,t+(o.d||.2));f.Q.value=o.q||.7;const a=o.a||.002,d=o.d||.2,v=o.g||.2;
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0005,t+a+d);s.connect(f);f.connect(g);g.connect(mus);if(o.wet)g.connect(revIn);s.start(t);s.stop(t+a+d+.05)};
  const kick=(t,g=1)=>{T(160,t,{d:.32,g:.95*g,glide:40,gd:.12});Nz(t,{d:.02,g:.22*g,f:3500})};
  const snare=(t,g=1)=>{Nz(t,{type:"bandpass",f:1900,q:.6,d:.18,g:.5*g,wet:1});T(200,t,{type:"triangle",d:.1,g:.25*g,glide:150})};
  const hat=(t,g=1)=>Nz(t,{f:8500,d:.035,g:.14*g});
  const crash=(t,g=1)=>Nz(t,{f:4500,q:.4,d:1.8,g:.38*g,wet:1});
  const boom=(t,g=1)=>{kick(t,1.3*g);crash(t,g);T(38,t,{d:1.6,g:.75*g,glide:26,gd:1.4});Nz(t,{type:"lowpass",f:400,d:.9,g:.35*g})};
  const riser=(t0,t1,g=1)=>{Nz(t0,{type:"bandpass",f:300,f2:7000,q:1.2,a:(t1-t0)*.9,d:(t1-t0)*.15,g:.28*g});T(110,t0,{type:"sawtooth",a:(t1-t0)*.9,d:(t1-t0)*.12,g:.05*g,glide:880,gd:t1-t0})};
  const BPM=120,bt=60/BPM;const A1=55;const PROG=[1,1,1.2,1.2,.8909,.8909,1.0595,1.0595];   // A A C C F F G G（小调）
  const groove=(t0,t1,o={})=>{let i=0;for(let t=t0;t<t1-1e-3;t+=bt/2,i++){const on=i%2===0,bi=Math.floor(i/2);
    if(on){kick(t,o.k||1);if(bi%2===1)snare(t,.9);const r=A1*PROG[bi%8];T(r,t,{type:"sawtooth",d:bt*.85,g:.16});T(r*2,t,{type:"square",d:bt*.4,g:.05})}
    hat(t,on?.5:1);if(o.arp){const st=[0,7,12,15,19,15,12,7][i%8];T(220*PROG[bi%8]*Math.pow(2,st/12)*(o.arp>1?2:1),t,{type:"triangle",d:.16,g:.05*o.arp,wet:1})}}};
  const stab=(t,root,g=1)=>[0,3,7,12].forEach(s=>T(root*Math.pow(2,s/12),t,{type:"sawtooth",d:.45,g:.05*g,wet:1}));
  /* 0–2.6 开场 */
  T(55,0,{d:2.8,g:.2,a:1});T(82.4,.4,{d:2.4,g:.1,a:.8});for(let t=.45;t<2.5;t+=bt)T(1760,t,{type:"triangle",d:.04,g:.03});
  kick(.45,.8);T(880,.45,{d:1.6,g:.03,wet:1});riser(1.3,2.6,.9);
  /* 2.6「真正的数字门游戏」重拍 → 推进 */
  boom(2.6,1.2);stab(2.6,220,1.4);groove(2.6+bt,8.7,{arp:1});
  [3.25,3.9,4.55].forEach(t=>{Nz(t,{type:"bandpass",f:900,f2:5000,d:.25,g:.18})});
  boom(5.3,.7);riser(7.7,8.7,1);
  /* 8.7 慢动作：抽空，只剩低频心跳 */
  boom(8.7,1);T(41,8.7,{d:1.9,g:.4,a:.3});[8.9,9.4,9.9,10.3].forEach(t=>{T(60,t,{d:.25,g:.5,glide:40});T(60,t+.18,{d:.2,g:.3,glide:40})});riser(9.7,10.6,1.2);
  /* 10.6 首领战 */
  boom(10.6,1.3);groove(10.6,15.0,{arp:2,k:1.1});for(let t=10.6;t<15;t+=bt*2)stab(t,A1*4,.7);
  boom(14.35,.9);
  /* 15.0 叠罗汉：越爬越高 */
  boom(15.0,.8);for(let i=0;i<20;i++){const t=15.0+i*.13;T(220*Math.pow(2,i/12),t,{type:"triangle",d:.15,g:.06,wet:1});if(i%2===0)kick(t,.55)}
  groove(15.0,17.6,{arp:1,k:.8});
  /* 17.6 快切：鼓滚加速 + 起 */
  {let t=17.6,gap=.12;while(t<19.05){snare(t,.6+(t-17.6)*.4);t+=gap;gap=Math.max(.035,gap*.9)}}riser(17.6,19.1,1.4);
  /* 19.1 片名 */
  boom(19.1,1.6);[0,3,7,12,15].forEach(s=>{T(110*Math.pow(2,s/12),19.1,{type:"sawtooth",a:.03,d:3.4,g:.06,wet:1});T(220*Math.pow(2,s/12),19.2,{d:3,g:.035,wet:1})});
  [0,.14,.28,.42].forEach((d,k)=>T(880*Math.pow(2,[0,3,7,12][k]/12),20.1+d,{d:1.1,g:.05,wet:1}));
  T(55,19.1,{d:5.5,g:.22,a:.2});
  const r=await c.startRendering();add(r,0,1);
  /* 3. 奶蛙笑声 + 安迪 */
  const vox=(buf,t,g,rate)=>{if(!buf)return;const cc=new OfflineAudioContext(2,Math.round(buf.duration/(rate||1)*SR)+SR,SR);const s=cc.createBufferSource();s.buffer=buf;s.playbackRate.value=rate||1;s.connect(cc.destination);s.start(0);return cc.startRendering().then(x=>add(x,t,g))};
  await vox(BUF.laugh2||BUF.laugh1,21.0,.9,1);await vox(ANDI,23.1,1,1);
  /* 收尾淡出 + 限幅 */
  let pk=0;for(let i=0;i<N;i++){const t=i/SR;const g=t>25.1?Math.max(0,1-(t-25.1)/.9):1;mixL[i]*=g;mixR[i]*=g;pk=Math.max(pk,Math.abs(mixL[i]),Math.abs(mixR[i]))}
  const k=pk>.97?.97/pk:1;const dv=new DataView(new ArrayBuffer(44+N*4));const ws=(o,s)=>{for(let i=0;i<s.length;i++)dv.setUint8(o+i,s.charCodeAt(i))};
  ws(0,"RIFF");dv.setUint32(4,36+N*4,true);ws(8,"WAVE");ws(12,"fmt ");dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,2,true);dv.setUint32(24,SR,true);dv.setUint32(28,SR*4,true);dv.setUint16(32,4,true);dv.setUint16(34,16,true);ws(36,"data");dv.setUint32(40,N*4,true);
  for(let i=0;i<N;i++){dv.setInt16(44+i*4,Math.max(-1,Math.min(1,mixL[i]*k))*32767,true);dv.setInt16(46+i*4,Math.max(-1,Math.min(1,mixR[i]*k))*32767,true)}
  const u=new Uint8Array(dv.buffer);let s="";for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return [btoa(s),nSfx,pk]},LOG);
 fs.writeFileSync(path.join(__dirname,'trailer.wav'),Buffer.from(b64[0],'base64'));console.log('wav ok, sfx',b64[1],'peak',b64[2].toFixed(2),er.slice(0,3));await b.close()})();
