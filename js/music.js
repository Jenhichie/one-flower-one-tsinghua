// 背景音乐：原创的轻音乐，由浏览器现场“弹”出来，没有音频文件，也没有版权问题
// 每首 8 小节一轮：柔和的铺底和弦 + 低音 + 分解和弦 + 一条简单的旋律，每一轮都会有一点点变化
window.MUSIC=(()=>{
 const f=n=>440*Math.pow(2,(n-69)/12);
 // 和弦写成离主音的半音数；第一个数是低音
 const CH={I:[0,4,7,14,16],IV:[5,9,12,16,19],V:[7,12,14,19,21],vi:[-3,0,4,7,12],ii:[2,5,9,12,16],iii:[4,7,11,14,16],im:[0,3,7,10,12],VI:[-4,0,3,7,10],III:[3,7,10,14,17],VII:[-2,2,5,10,12]};
 // 旋律：[第几个半拍, 音高（离主音的半音）, 长度]，只用五声音阶，所以不会刺耳
 const T={
  home:{k:62,bpm:64,ch:['I','vi','IV','V','I','iii','IV','V'],lead:'piano',arp:'piano',mel:[[0,16,2],[2.5,14,1],[3.5,12,2.5],[8,12,1.5],[10,9,1],[11,7,3],[16,9,1.5],[18,12,1],[19,16,3],[24,14,4],[32,19,2],[34.5,16,1],[35.5,14,2.5],[40,16,3],[48,12,1.5],[50,14,1],[51,12,2.5],[56,14,2],[58.5,7,4]]},
  smqh:{k:62,bpm:58,ch:['I','vi','ii','V','I','vi','IV','I'],lead:'pluck',arp:'pluck',mel:[[0,19,2],[2,16,1],[3,14,1],[4,12,3],[9,14,1],[10,16,1],[11,14,1],[12,9,3],[17,12,1],[18,14,1],[19,16,2],[24,14,4],[32,24,1.5],[34,21,1],[35,19,1],[36,16,3],[41,14,1],[42,16,1],[43,19,2],[48,21,1.5],[50,19,1],[51,16,1],[52,14,3],[56,12,5]]},
  qrp:{k:65,bpm:66,ch:['IV','iii','ii','I','IV','V','vi','I'],lead:'kalimba',arp:'kalimba',mel:[[0,16,1],[1.5,19,1],[3,21,2],[8,19,1],[9.5,16,1],[11,14,2],[16,12,1],[17.5,14,1],[19,16,2],[24,12,4],[32,21,1],[33.5,24,1],[35,21,2],[40,19,1],[41.5,16,1],[43,14,2],[48,16,1],[49.5,14,1],[51,12,2],[56,12,4]]},
  exm:{k:67,bpm:62,ch:['I','IV','I','V','vi','IV','ii','V'],lead:'piano',arp:'kalimba',mel:[[0,12,3],[3.5,14,1],[5,16,3],[16,19,2],[18.5,16,1],[20,14,3],[32,16,2],[34.5,19,1],[36,21,3],[41,19,1],[42,16,2],[48,14,2],[50.5,12,1],[52,9,3],[56,7,2],[58.5,14,3]]},
  bg:{k:58,bpm:54,ch:['vi','IV','I','V','vi','ii','IV','V'],lead:'piano',arp:'glass',mel:[[0,16,3],[3.5,14,1],[4.5,12,3],[10,9,1],[11,12,2],[16,19,3],[19.5,16,3],[25,14,3],[32,24,2],[34.5,21,1],[36,19,3],[42,16,1],[43,14,2],[48,12,2],[51,14,1],[52,16,3],[57,14,4]]},
  qhxt:{k:57,bpm:52,ch:['im','VI','III','VII','im','VI','III','VII'],lead:'glass',arp:'rhodes',mel:[[2,15,4],[8,12,3],[12,10,3],[18,14,5],[26,10,4],[34,19,4],[40,15,3],[44,12,3],[50,14,3],[54,10,2],[58,12,4]]},
  dlt:{k:60,bpm:50,ch:['IV','I','ii','vi','IV','I','V','I'],lead:'rhodes',arp:'glass',mel:[[1,16,4],[7,14,2],[10,12,4],[18,9,3],[22,12,3],[26,14,4],[33,21,4],[39,19,2],[42,16,4],[50,14,4],[57,12,5]]},
  xqh:{k:63,bpm:68,ch:['I','iii','IV','V','vi','iii','IV','V'],lead:'rhodes',arp:'glass',mel:[[0,14,1],[1.5,16,2],[4.5,19,1],[6,16,2],[10,14,1],[11.5,11,2],[16,12,1],[17.5,16,2],[20.5,21,1],[22,19,3],[28,14,3],[32,16,1],[33.5,19,2],[36.5,24,1],[38,19,2],[42,16,1],[43.5,14,2],[48,12,1],[49.5,14,2],[52,16,3],[56,14,5]]}};
 // 一件乐器 = 几个泛音 [倍数, 音量, 衰减秒数]
 const IN={piano:{p:[[1,1,3.4],[2.001,.34,2.2],[3.003,.10,1.2],[4.01,.05,.7]],a:.010,g:.20,rev:.45},
  pluck:{p:[[1,1,2.2],[2.002,.42,1.3],[3.004,.24,.8],[4.01,.12,.5],[5.02,.06,.3]],a:.004,g:.15,rev:.55},
  kalimba:{p:[[1,1,1.9],[2.0,.10,1.0],[5.42,.10,.22]],a:.005,g:.20,rev:.50},
  rhodes:{p:[[1,1,3.8],[1.003,.35,3.6],[2,.16,1.4],[6.98,.03,.25]],a:.014,g:.17,rev:.50},
  glass:{p:[[1,1,4.2],[2.76,.09,1.6],[2.0,.16,3.0]],a:.03,g:.13,rev:.80}};
 function make(ac,dest){
  const wet=ac.createGain(),dry=ac.createGain(),L=Math.floor(ac.sampleRate*3.6),ir=ac.createBuffer(2,L,ac.sampleRate);
  for(let c=0;c<2;c++){const d=ir.getChannelData(c);let y=0;for(let i=0;i<L;i++){const t=i/L,k=.10+.45*Math.pow(1-t,3);y+=k*((Math.random()*2-1)-y);d[i]=y*Math.pow(1-t,2.6)*Math.min(1,i/900)}}   // 越往后越柔的大厅回声
  const cv=ac.createConvolver();cv.buffer=ir;wet.connect(cv);cv.connect(dest);dry.connect(dest);wet.gain.value=.9;
  const note=(bus,name,n,t,v,pan)=>{const I=IN[name],F=f(n),g=ac.createGain(),s=ac.createGain(),p=ac.createStereoPanner?ac.createStereoPanner():ac.createGain();if(p.pan)p.pan.value=pan||0;const dk=Math.pow(260/F,.35);
   for(const[m,a,d]of I.p){if(F*m>9000)continue;const o=ac.createOscillator(),e=ac.createGain(),D=d*dk;o.frequency.value=F*m;e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(a*v*I.g,t+I.a);e.gain.setTargetAtTime(0,t+I.a,D/4.2);o.connect(e);e.connect(p);o.start(t);o.stop(t+D*1.7+.1)}
   p.connect(g);g.connect(bus.d);p.connect(s);s.gain.value=I.rev;s.connect(bus.w)};
  const pad=(bus,ns,t,len,v)=>{const lp=ac.createBiquadFilter(),g=ac.createGain(),s=ac.createGain();lp.type='lowpass';lp.Q.value=.4;lp.frequency.setValueAtTime(420,t);lp.frequency.linearRampToValueAtTime(900,t+len*.5);lp.frequency.linearRampToValueAtTime(420,t+len+1.6);
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(1.9,len*.45));g.gain.setValueAtTime(v,t+len*.8);g.gain.linearRampToValueAtTime(0,t+len+1.8);
   ns.forEach((n,i)=>[-3.5,3.5].forEach(c=>{const o=ac.createOscillator();o.type='triangle';o.frequency.value=f(n);o.detune.value=c+i;o.connect(lp);o.start(t);o.stop(t+len+1.9)}));lp.connect(g);g.connect(bus.d);g.connect(s);s.gain.value=.5;s.connect(bus.w)};
  const bass=(bus,n,t,len)=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f(n);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12,t+.05);g.gain.setTargetAtTime(.0,t+.05,len*.45);o.connect(g);g.connect(bus.d);o.start(t);o.stop(t+len*1.9)};
  // 弹一小节：b 是从开头数的第几小节
  function bar(bus,id,b,t0){const S=T[id],q=60/S.bpm,B=b%8,R=Math.floor(b/8),c=CH[S.ch[B]],k=S.k,h=()=>(Math.random()-.5)*.022;
   pad(bus,[c[1],c[2],c[3],c[4]].map(x=>k+x-(x>12?12:0)),t0,q*4,.020);bass(bus,k+c[0]-(c[0]>4?24:12),t0,q*4);
   const pt=R%2?[1,3,2,4,3,2]:[1,2,3,4,3,2];for(let i=0;i<8;i++){if(i===0||(i===7&&B%2)||(R%3===2&&i%2))continue;note(bus,S.arp,k+c[pt[(i-1)%6]],t0+i*q/2+h(),.20+.07*(i%4===0)+Math.random()*.05,((i%4)-1.5)*.22)}
   if(R%4!==3||B>3)for(const[x,n,l]of S.mel){if(Math.floor(x/8)!==B)continue;const t=t0+(x-B*8)*q/2+h();note(bus,S.lead,k+n+(S.k>64?0:0),t,.62+.1*(x%4===0),-.06);if(l>=3&&R%2)note(bus,S.lead,k+n+12,t+q*1.5,.13,.35)}
   return q*4}
  return{bar,bus(){const d=ac.createGain(),w=ac.createGain();d.connect(dry);w.connect(wet);return{d,w}}}}
 return{make,T,CH}})();
