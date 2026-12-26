// 脚步声：踩在什么上面，就是什么声音。全部现场合成，每一步都有一点点不同
window.STEPS={make(ac,noise){
 const R=(a,b)=>a+(b-a)*Math.random(),AIR=2.4;let foot=1;
 const SOFT={water:1500,glass:2300,pearl:1900,grass:2600,wetstone:1700,mirror:1500,dirt:2000};
 const VOL={water:0.61,pearl:0.61,stone:0.34,wetstone:0.51,grass:0.53,dirt:0.38,wool:0.53,felt:0.52,mirror:0.52,glass:0.6};              // 让每种地面听起来一样响
 return(out,kind='stone',v=1,t=ac.currentTime+.005)=>{foot=-foot;
  const bus=ac.createGain();bus.gain.value=v*(VOL[kind]||1)*R(.88,1.08);const soft=ac.createBiquadFilter();soft.type='lowpass';soft.frequency.value=SOFT[kind]||1700;soft.Q.value=.3;bus.connect(soft);let last=soft;if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=foot*.10;soft.connect(p);last=p}last.connect(out);
  const pit=foot>0?1:.94;                                              // 左右脚音高差一点
  const env=(g,t0,a,p,d)=>{g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(Math.max(p,.0002),t0+a);g.gain.exponentialRampToValueAtTime(.0001,t0+a+d)};
  // 一口气声：f 到 f2 的滤波噪声
  const air=(at,type,f,f2,q,a,p,d,to=bus)=>{a=Math.max(a,.012);const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain(),t0=t+at;s.buffer=noise;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f,t0);b.frequency.exponentialRampToValueAtTime(f2,t0+a+d);env(g,t0,a,p*AIR,d);s.connect(b);b.connect(g);g.connect(to);s.start(t0,Math.random()*2);s.stop(t0+a+d+.05)};
  // 一个音：f 滑到 f2
  const ton=(at,f,f2,a,p,d,type='sine',to=bus)=>{a=Math.max(a,.007);const o=ac.createOscillator(),g=ac.createGain(),t0=t+at;o.type=type;o.frequency.setValueAtTime(f,t0);o.frequency.exponentialRampToValueAtTime(f2,t0+a+d*.6);env(g,t0,a,f<230?p*.62:p,d);o.connect(g);g.connect(to);o.start(t0);o.stop(t0+a+d+.05)};
  const grains=(at,n,len,f0,f1,p,d,q=1.6)=>{for(let i=0;i<n;i++){const k=Math.random();air(at+k*len,'bandpass',R(f0,f1),R(f0,f1)*.8,q,.0015,p*R(.35,1)*(1-k*.6),d*R(.6,1.4))}};
  const K={
   // 踩在水上：轻轻一声水响，水慢慢推开，再冒几颗小水泡
   water(){air(0,'lowpass',340,170,.5,.03,.30,.16);air(.03,'bandpass',R(620,760)*pit,330,.6,.07,.22,.30);air(.12,'bandpass',R(900,1100),620,.6,.10,.08,.28);
    for(let i=0,n=2+Math.floor(R(0,2.5));i<n;i++){const f=R(260,520)*pit;ton(.04+Math.random()*.26,f,f*R(1.35,1.7),.012,R(.05,.10),R(.06,.11))}if(Math.random()<.45){const f=R(620,860);ton(R(.30,.42),f,f*1.35,.010,.030,.09)}},
   // 珍珠石台阶：鞋跟轻轻一叩，石头里有一点点空灵的回响
   pearl(){ton(0,190*pit,120,.002,.34,.08);air(0,'bandpass',2300*pit,1500,1.2,.001,.40,.035);air(.055,'bandpass',1500,900,1,.004,.15,.05);for(const[m,p,d]of[[1,.035,.42],[2.41,.016,.26]])ton(.002,R(930,985)*m*pit,928*m*pit,.002,p,d)},
   // 干石板：结实的“嗒”，脚掌再擦一下
   stone(){ton(0,165*pit,88,.002,.55,.09);air(0,'bandpass',1750*pit,1000,1.1,.001,.95,.045);air(0,'lowpass',420,200,.7,.002,.42,.07);air(.075,'bandpass',2300,1500,.8,.012,.10,.07)},
   // 雨后的石板广场：先是石头的“嗒”，再带一层薄薄的水
   wetstone(){ton(0,160*pit,85,.002,.48,.085);air(0,'bandpass',1600*pit,900,1,.001,.42,.04);air(.008,'bandpass',R(2300,2900),1100,.7,.006,.26,.13);air(.02,'highpass',4200,6000,.4,.01,.06,.15);air(.13,'bandpass',R(1700,2200),3000,1.2,.025,.10,.09);for(let i=0;i<2;i++){const f=R(700,1300);ton(R(.06,.22),f,f*1.7,.003,R(.025,.05),.045)}},
   // 花草地：草叶一片片擦过鞋边，底下是软土
   grass(){ton(0,105*pit,62,.008,.34,.09);air(0,'lowpass',300,150,.6,.01,.30,.10);air(0,'bandpass',R(2600,3400),4300,.6,.035,.15,.15);grains(.005,16,.20,2200,6200,.32,.020,1.4);air(.15,'bandpass',4600,3000,.7,.03,.06,.11)},
   // 粉色的细沙土路：一小把沙子被压实
   dirt(){ton(0,118*pit,66,.004,.44,.085);air(0,'lowpass',520,220,.6,.004,.36,.09);grains(.004,24,.14,900,3300,.55,.014,1.8);air(.09,'bandpass',1500,1000,.7,.02,.13,.09)},
   // 羊毛草坪：又厚又软，几乎只有“噗”的一下
   wool(){ton(0,84*pit,50,.014,.66,.13);air(0,'lowpass',330,130,.5,.018,.80,.14);air(.004,'bandpass',480,300,.6,.02,.42,.13);air(.05,'bandpass',900,650,.7,.05,.10,.12)},
   // 毛毡小路：比草坪实一点，有布料摩擦声
   felt(){ton(0,108*pit,62,.007,.62,.10);air(0,'lowpass',520,200,.6,.008,.62,.10);air(.002,'bandpass',760,420,.7,.008,.40,.09);air(.035,'bandpass',R(1300,1700),950,.8,.03,.20,.09)},
   // 太空里的星光镜面：低低的一声，然后荡开一圈泛音
   mirror(){ton(0,96*pit,55,.004,.50,.22);air(0,'lowpass',700,180,.8,.003,.26,.08);const f=R(0,1)<.5?392:523.25;ton(.01,f,f,.02,.060,1.1);ton(.05,f*1.5,f*1.5,.03,.030,1.3);ton(.11,f*2.01,f*2,.04,.018,1.5);air(.02,'bandpass',2800,5600,2.2,.10,.030,.5)},
   // 玉石玻璃地：脆脆的“叮嗒”
   glass(){air(0,'bandpass',3200*pit,2500,1.6,.001,.42,.026);ton(0,240*pit,170,.002,.26,.05);const f=R(1480,1620)*pit;for(const[m,p,d]of[[1,.085,.20],[1.58,.045,.15],[2.76,.024,.10]])ton(.001,f*m*.5,f*m*.5,.006,p*.6,d*1.5);air(.06,'bandpass',2600,1900,1.2,.004,.11,.03)}
  };(K[kind]||K.stone)();setTimeout(()=>{try{last.disconnect()}catch(e){}},2600)}}};
