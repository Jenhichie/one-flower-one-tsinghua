// 音效：全部由浏览器现场合成，没有音频文件
window.SND=(()=>{
 let mus=null,mg=null,mOn=true,song=null,now=null,want=null;try{mOn=localStorage.getItem('yihua-music')!=='0'}catch(e){}
 let played=false,ac,out,noise,on=true,amb=null,walk=null;
 const start=()=>{ if(ac){if(ac.state==='suspended')ac.resume();return}
  const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();
  out=ac.createGain();out.gain.value=on?.55:0;const c=ac.createDynamicsCompressor();out.connect(c);c.connect(ac.destination);
  noise=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;};
 document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});      // 切到别的页面就安静
 // 换曲子：旧的慢慢淡出，新的慢慢进来
 const play=()=>{if(!ac||!window.MUSIC||want===song)return;if(!mus){mg=ac.createGain();mg.gain.value=mOn?.85:0;mg.connect(ac.destination);mus=MUSIC.make(ac,mg)}
  if(now){const o=now;clearInterval(o.i);for(const g of[o.b.d,o.b.w]){g.gain.setValueAtTime(g.gain.value,ac.currentTime);g.gain.linearRampToValueAtTime(0,ac.currentTime+2.2)}setTimeout(()=>{o.b.d.disconnect();o.b.w.disconnect()},9000);now=null}
  song=want;if(!song)return;const first=!played;played=true;const b=mus.bus(),n={b,n:0,t:ac.currentTime+(first?.12:.9)};const run=()=>{if(n.t<ac.currentTime)n.t=ac.currentTime+.1;while(n.t<ac.currentTime+2.6)n.t+=mus.bar(b,song,n.n++,n.t)};n.i=setInterval(run,450);now=n;run()};
 const env=(g,a,p,d,t=ac.currentTime)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(p,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
 const hiss=(f,q,a,p,d,type='bandpass',f2)=>{const s=ac.createBufferSource();s.buffer=noise;const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;if(f2)b.frequency.exponentialRampToValueAtTime(f2,ac.currentTime+a+d);const g=ac.createGain();env(g,a,p,d);s.connect(b);b.connect(g);g.connect(out);s.start(0,Math.random()*2);s.stop(ac.currentTime+a+d+.1)};
 const tone=(f,p,d,type='sine',when=0,a=.006)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;env(g,a,p,d,ac.currentTime+when);o.connect(g);g.connect(out);o.start(ac.currentTime+when);o.stop(ac.currentTime+when+a+d+.1)};
 const ok=f=>(...a)=>{if(ac&&on)f(...a)};
 const P=[523.25,587.33,659.25,783.99,880,1046.5,1174.66];           // 五声音阶，每朵花一个音
 return{start(){start();play()},get live(){return!!ac&&ac.state==='running'},
  music(id){want=id;play()},get musicOn(){return mOn},
  toggleMusic(){mOn=!mOn;try{localStorage.setItem('yihua-music',mOn?'1':'0')}catch(e){}if(mg)mg.gain.setTargetAtTime(mOn?.85:0,ac.currentTime,.25);return mOn},
  toggle(){on=!on;if(ac)out.gain.setTargetAtTime(on?.55:0,ac.currentTime,.08);return on},
  flower:ok(i=>{tone(P[i%7]/2,.10,1.5,'triangle');tone(P[i%7],.045,1.1)}),
  petals:ok(()=>{hiss(420,.7,.75,.20,1.1,'bandpass',1900);hiss(3600,.8,.6,.035,1.2)}),
  chime:ok(()=>[0,2,4,6].forEach((n,k)=>{tone(P[n],.07,2.6,'sine',k*.13);tone(P[n]*2.76,.014,1.2,'sine',k*.13)})),
  step:ok((k,v=1)=>{walk=walk||STEPS.make(ac,noise);walk(out,k,v)}),                 // 脚步声在 steps.js
  shutter:ok(()=>{hiss(3200,1.2,.002,.3,.035);setTimeout(()=>hiss(2300,1.2,.002,.26,.05),95)}),
  drop:ok(()=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(620,ac.currentTime);o.frequency.exponentialRampToValueAtTime(1350,ac.currentTime+.09);env(g,.005,.05,.16);o.connect(g);g.connect(out);o.start();o.stop(ac.currentTime+.3)}),
  bird:ok(()=>{const n=2+Math.floor(Math.random()*3),f=2400+Math.random()*900;for(let k=0;k<n;k++){const t=ac.currentTime+k*.17,o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.28,t+.05);o.frequency.exponentialRampToValueAtTime(f*.9,t+.12);env(g,.02,.018,.11,t);o.connect(g);g.connect(out);o.start(t);o.stop(t+.2)}}),
  whale:ok(()=>{const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(250,t+1.3);o.frequency.exponentialRampToValueAtTime(110,t+3.2);env(g,.9,.06,2.6,t);o.connect(g);g.connect(out);o.start(t);o.stop(t+3.8)}),
  bubble:ok(()=>{const n=3+Math.floor(Math.random()*4);for(let k=0;k<n;k++){const t=ac.currentTime+k*.09,o=ac.createOscillator(),g=ac.createGain(),f=380+Math.random()*500;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.9,t+.07);env(g,.004,.03,.08,t);o.connect(g);g.connect(out);o.start(t);o.stop(t+.15)}}),
  spark:ok(()=>{const n=Math.floor(Math.random()*7);tone(P[n]*2,.022,2.2);tone(P[(n+2)%7]*2,.014,2.4,'sine',.16)}),
  cricket:ok(()=>{for(let k=0;k<5;k++)tone(4200+Math.random()*60,.006,.05,'sine',k*.075,.01)}),
  // 环境声：每个世界一套，main 会随距离变大变小、分左右
  ambience(k='garden'){if(!ac||amb)return;const mk=(type,f,q)=>{const s=ac.createBufferSource();s.buffer=noise;s.loop=true;const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const g=ac.createGain();g.gain.value=0;const p=ac.createStereoPanner?ac.createStereoPanner():ac.createGain();s.connect(b);b.connect(g);g.connect(p);p.connect(out);s.start();return{s,g,p,b}};
   const pad=(fs,v)=>fs.map(f=>{const s=ac.createOscillator(),g=ac.createGain();s.type='sine';s.frequency.value=f;g.gain.value=0;g.gain.setTargetAtTime(v,ac.currentTime,2);s.connect(g);g.connect(out);s.start();return{s,g}});
   const A={garden:['lowpass',1500,.3,'bandpass',340,.8,.022],meadow:['lowpass',500,.3,'bandpass',620,.5,.045],under:['lowpass',300,.4,'lowpass',210,.7,.16],night:['lowpass',2600,.3,'bandpass',260,.6,.016],space:['lowpass',200,.4,'bandpass',900,2.5,.010],wool:['lowpass',500,.3,'bandpass',480,.5,.034],crystal:['lowpass',500,.3,'bandpass',1300,1.2,.012]}[k];
   amb={fall:mk(A[0],A[1],A[2]),lap:mk(A[3],A[4],A[5]),base:A[6],pads:k==='space'?pad([65.4,98,130.8,196.4],.028):k==='under'?pad([73.4,110.2],.022):k==='crystal'?pad([261.6,392.4],.006):[]}},
  place(vol,pan,t){if(!amb)return;amb.fall.g.gain.setTargetAtTime(vol*.34,ac.currentTime,.2);if(amb.fall.p.pan)amb.fall.p.pan.setTargetAtTime(pan*.7,ac.currentTime,.15);amb.lap.g.gain.setTargetAtTime(amb.base*(1+.7*Math.sin(t*.9)*Math.sin(t*.37)),ac.currentTime,.3)},
  quiet(){if(amb){amb.fall.s.stop();amb.lap.s.stop();amb.pads.forEach(p=>p.s.stop());amb=null}}
 }})();
