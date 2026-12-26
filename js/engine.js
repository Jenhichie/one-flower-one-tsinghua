// 通用引擎：第一视角走路；按“拍照”才切到第三人称
window.W3=(()=>{
 const T=THREE,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
 let ren,comp,rp,bloom,cam,cur=null,raf=0,host;
 const key={},S={x:0,z:0,y:0,yaw:0,pitch:0,vx:0,vz:0,bob:0,stride:0,photo:false,fly:false,spd:1,lift:null,land:null};
 const WALK=[1.7,3.7,8],FLY=[3.2,8.5,20];      // 三档速度：慢悠悠 / 普通 / 快速（米每秒）
 const look=v=>{S.pitch=clamp(S.pitch+v,-1.5,1.5)};       // 几乎可以看到头顶和脚下
 const PH={yaw:0,pitch:.06,dist:3.4,face:'front',who:'girl',x:0,z:0,y:0};
 let actor,shadow,tex={};
 // 画面感：角落的柔和阴影 + 远近虚实 + 按原图校准的颜色
 let grade;
 function mkGrade(){
  const m=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{tD:{value:null},tZ:{value:null},px:{value:new T.Vector2()},pr:{value:new T.Vector2()},M:{value:new T.Matrix3()},b:{value:new T.Vector3()},k:{value:0},iA:{value:new T.Matrix4()},ac:{value:0},ao:{value:.8},vig:{value:.2},dof:{value:1},foc:{value:0},dr:{value:0},gw:{value:0},hz:{value:new T.Vector4(0,0,0,0)},hc:{value:new T.Vector3()},hs:{value:new T.Vector3()},pm:{value:new T.Vector3()},pc:{value:1},gr:{value:1},qn:{value:12},aa:{value:0}},
   vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`varying vec2 u;uniform sampler2D tD;uniform highp sampler2D tZ;uniform vec2 px,pr;uniform mat3 M;uniform vec3 b;uniform float k,ao,vig,dof,foc,ac,dr,gw,pc,gr;uniform vec4 hz;uniform vec3 hc,hs,pm;uniform mat4 iA;uniform int qn;uniform float aa;
   float Z(vec2 q){float d=textureLod(tZ,q,0.).x*2.-1.;return 2.*.08*700./(700.08-d*(699.92));}
   float h(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
   float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
   // 水彩：柔焦 + 雾 + 褪色 + 纸纹
   vec3 G(vec2 q){return textureLod(tD,q,0.).rgb;}
   // 个别坏点（全黑像素）用旁边的颜色补上
   vec3 fx(vec3 c,vec2 q){float m=max(c.r,max(c.g,c.b));if(!(m>.012)){vec3 a=G(q+vec2(3.,0.)*px),b=G(q-vec2(3.,0.)*px),d=G(q+vec2(0.,3.)*px),e=G(q-vec2(0.,3.)*px);vec3 x=max(max(a,b),max(d,e));vec3 y=min(max(a,b),max(d,e));if(y.r+y.g+y.b>.15)return y;}return c;}
   // 慢电脑关掉了抗锯齿，用这个很省的办法把边缘抹平
   vec3 smo(vec2 q){vec3 L=vec3(.3,.59,.11);vec3 m=G(q);float a=dot(G(q+vec2(-1.,-1.)*px),L),b=dot(G(q+vec2(1.,-1.)*px),L),d=dot(G(q+vec2(-1.,1.)*px),L),e=dot(G(q+vec2(1.,1.)*px),L),o=dot(m,L);float lo=min(o,min(min(a,b),min(d,e))),hi=max(o,max(max(a,b),max(d,e)));if(!(hi-lo>max(.03,hi*.10)))return m;
    vec2 v=vec2(-((a+b)-(d+e)),(a+d)-(b+e));float k=max((a+b+d+e)*.03,.008);v=clamp(v/(min(abs(v.x),abs(v.y))+k),vec2(-8.),vec2(8.))*px;vec3 A=.5*(G(q+v*(1./3.-.5))+G(q+v*(2./3.-.5))),B=A*.5+.25*(G(q-v*.5)+G(q+v*.5));float w=dot(B,L);return w<lo||w>hi?A:B;}
   void main(){float z=Z(u);if(dr>.001){float s=pr.y/720.;vec2 pp=gl_FragCoord.xy/s;vec2 w=(vec2(vn(pp*.11),vn(pp*.11+40.))-.5)*.9*s*px;vec2 v0=u+w;float a0=h(gl_FragCoord.xy)*6.283;
     float nb=0.;for(int i=0;i<6;i++){float a=float(i)*1.047;float zz=Z(u+vec2(cos(a),sin(a))*9.*s*px);nb=max(nb,smoothstep(3.6,1.3,zz));}nb=max(nb,smoothstep(3.6,1.3,z))*(1.-foc)*dof;
     float rad=(.75+.60*gr+nb*11.+smoothstep(26.,120.,z)*1.6)*s;vec3 c=vec3(0.);float n=0.;int N=nb>.05?(qn<8?12:22):(qn<8?7:12);for(int i=0;i<22;i++){if(i>=N)break;float f=(float(i)+.5)/float(N),a=a0*step(.05,nb)+float(i)*2.39996;vec2 q=v0+vec2(cos(a),sin(a))*sqrt(f)*rad*px;vec3 sm=G(q);if(sm.r+sm.g+sm.b>.05){c+=sm;n+=1.;}}c/=max(n,1.);
     c=pow(pow(max(c,0.),vec3(2.2))/(1.+gw),vec3(1./2.2));                    // 大范围柔光（bloom 阈值为 0）除回来
     float m=1.-exp(-max(0.,z-hz.x)/hz.y);float side=smoothstep(.10,.62,abs(u.x-.5));vec3 H=mix(hc,hs,side);c=mix(c,H,m*hz.z*step(z,600.));
     c=pm+(c-pm)*pc;{float l0=dot(c,vec3(.3,.59,.11));c=mix(vec3(l0),c,1.16);}
     float g=vn(pp*.55)*.5+vn(pp*1.3+9.)*.5-.5;float ht=vn(vec2(pp.x*.16+pp.y*.16,(pp.x-pp.y)*1.1))-.5;float l=dot(c,vec3(.3,.59,.11));c+=(g*.050+ht*.030)*gr*smoothstep(1.02,.75,l)+(vn(pp*.02)-.5)*.018;
     gl_FragColor=vec4(c+(h(gl_FragCoord.yx+7.)-.5)/255.,1.);return;}float a0=h(gl_FragCoord.xy)*6.283;vec3 c=fx(aa>.5?smo(u):texture2D(tD,u).rgb,u);
    float co=(smoothstep(55.,190.,z)*1.5+smoothstep(1.6,.5,z)*4.*(1.-foc))*dof;
    float occ=0.,w=0.;float R=clamp(pr.y*.55/z,3.,90.);
    if(z<90.&&qn>0){for(int i=0;i<12;i++){if(i>=qn)break;float f=(float(i)+.5)/float(qn),a=a0+float(i)*2.39996;vec2 o=vec2(cos(a),sin(a))*R*sqrt(f)*px;float dz=z-Z(u+o),dn=z-Z(u-o);float s=dz+dn;float e=.012*z+.02;occ+=smoothstep(e,e+.30,s)*smoothstep(2.2,.6,max(dz,dn));w+=1.;}occ/=w;}
    if(co>.25){vec3 s=c;float n=1.;for(int i=0;i<10;i++){float f=(float(i)+.5)/10.,a=a0+float(i)*2.39996;vec2 q=u+vec2(cos(a),sin(a))*sqrt(f)*co*px;float zz=Z(q);float g=z>30.?step(30.,zz):1.;s+=textureLod(tD,q,0.).rgb*g;n+=g;}c=s/n;}
    float l=dot(c,vec3(.3,.59,.11));vec3 sh=mix(vec3(1.),c*.55+.10,1.);
    {float k0=clamp(occ*ao,0.,1.)*(1.-smoothstep(.8,1.05,l))*(1.-smoothstep(50.,90.,z));vec3 t=c/max(max(c.r,max(c.g,c.b)),.001);c*=mix(vec3(1.),t*t*vec3(.42,.36,.46),k0);}
    float kk=k;if(ac>.5){vec4 q=iA*vec4(u*2.-1.,texture2D(tZ,u).x*2.-1.,1.);q.xyz/=q.w;kk*=1.-.88*smoothstep(.70,.50,length(q.xz))*smoothstep(0.,.035,q.y-mix(.012,.10,smoothstep(.2,.36,length(q.xz))))*step(q.y,1.85);}   // 主角保持原来的肤色
    c=mix(c,clamp(M*c+b,0.,1.),kk);
    vec2 v=u-.5;c*=1.-vig*smoothstep(.12,.62,dot(v,v)*1.6);
    gl_FragColor=vec4(c+(h(gl_FragCoord.yx+7.)-.5)/255.,1.);}`});
  const q=new T.Mesh(new T.PlaneGeometry(2,2),m),sc=new T.Scene(),oc=new T.Camera();q.frustumCulled=false;sc.add(q);
  return{enabled:true,needsSwap:true,clear:false,renderToScreen:false,m,setSize(w,h){m.uniforms.px.value.set(1/w,1/h);m.uniforms.pr.value.set(w,h)},dispose(){},
   render(r,wb,rb){m.uniforms.tD.value=rb.texture;m.uniforms.tZ.value=wb.depthTexture;const on=!!(actor&&actor.visible);m.uniforms.ac.value=on?1:0;if(on){actor.updateMatrixWorld();m.uniforms.iA.value.copy(actor.matrixWorld).invert().multiply(cam.matrixWorld).multiply(cam.projectionMatrixInverse)}r.setRenderTarget(this.renderToScreen?null:wb);r.render(sc,oc)}}}
 function setGrade(w){const g=window.LOOK&&LOOK[w.id]||w.look,q=grade.m.uniforms;q.k.value=g?g.k:0;if(g){q.M.value.set(...g.M);q.b.value.set(...g.b)}q.ao.value=g&&g.ao!==undefined?g.ao:.75;q.vig.value=g&&g.vig!==undefined?g.vig:.18;const D=w.dream;q.dr.value=D?1:0;if(D){q.gw.value=D.gw;q.hz.value.set(...D.hz,0);q.hc.value.set(...D.hc);q.hs.value.set(...D.hs);q.pm.value.set(...D.pm);q.pc.value=D.pc;q.gr.value=D.gr===undefined?1:D.gr}}
 function init(el){
  host=el;ren=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
  {const gl=ren.getContext(),ss=gl.shaderSource;gl.shaderSource=function(o,c){return ss.call(gl,o,c.replace(/^#version 300 es\n/,'$&#define pow(a,b) pow(max(a,1e-6),b)\n'))}}   // 有些 Windows 显卡算 pow(极小的负数) 会得到坏颜色（黑纹），先兜底
  ren.domElement.addEventListener('webglcontextlost',()=>{cancelAnimationFrame(raf);dispatchEvent(new Event('w3lost'))});
  ren.domElement.addEventListener('webglcontextrestored',()=>setTimeout(()=>{dispatchEvent(new Event('w3back'));if(cur){setQ(Math.min(3,Q+1));ren.shadowMap.needsUpdate=true;last=since=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}},60));
  ren.debug.checkShaderErrors=/[?&]dbg/.test(location.search);
  ren.outputColorSpace=T.SRGBColorSpace;ren.toneMapping=T.NoToneMapping;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;
  el.prepend(ren.domElement);cam=new T.PerspectiveCamera(58,1,.08,700);cam.rotation.order='YXZ';
  const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4});comp=new T.EffectComposer(ren,rt);comp.renderTarget2.depthTexture=new T.DepthTexture(4,4);
  rp=new T.RenderPass(new T.Scene(),cam);bloom=new T.UnrealBloomPass(new T.Vector2(4,4),.3,.8,.88);{const m=bloom.materialHighPassFilter;m.fragmentShader=m.fragmentShader.replace(/vec4 texel = texture2D\( tDiffuse, vUv \);/,'vec4 texel = min(max(texture2D( tDiffuse, vUv ),vec4(0.)),vec4(6.));');m.needsUpdate=true}
  {const f=bloom.setSize.bind(bloom);bloom.qs=1;bloom.setSize=(a,b)=>f(Math.max(64,a*bloom.qs),Math.max(64,b*bloom.qs))}
  comp.addPass(rp);comp.addPass(bloom);comp.addPass(new T.OutputPass());grade=mkGrade();comp.addPass(grade);
  let d=null;
  el.addEventListener('pointerdown',e=>{if(!cur||e.target.closest('button,.panel,input')||e.button)return;d={x:e.clientX,y:e.clientY};el.setPointerCapture(e.pointerId);el.classList.add('grab')});
  el.addEventListener('pointermove',e=>{if(!d||!cur)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;d={x:e.clientX,y:e.clientY};
   if(S.photo){PH.yaw-=dx*.006;PH.pitch=clamp(PH.pitch+dy*.004,PH.air?-.9:-.12,1.1)}else{S.yaw-=dx*.0034;look(-dy*.0032)}});
  const end=()=>{d=null;el.classList.remove('grab')};el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
  el.addEventListener('wheel',e=>{if(S.photo){PH.dist=clamp(PH.dist+e.deltaY*.003,1.7,7);cur.onzoom&&cur.onzoom(PH.dist)}},{passive:true});
  el.addEventListener('wheel',e=>{if(cur&&third&&!S.photo&&!W3.pause)far=clamp(far+e.deltaY*.003,1.6,7)},{passive:true});
  const map={KeyW:'f',ArrowUp:'lu',KeyS:'b',ArrowDown:'ld',Space:'up',KeyE:'up',KeyQ:'dn',KeyC:'dn',KeyA:'l',KeyD:'r',ArrowLeft:'tl',ArrowRight:'tr',ShiftLeft:'run',ShiftRight:'run'};
  addEventListener('keydown',e=>{if(!cur||W3.pause||e.metaKey||e.ctrlKey)return;const k=map[e.code];if(k){if(k==='up'&&!S.fly&&!S.photo&&!e.repeat)fly(true);key[k]=1;e.preventDefault()}});
  addEventListener('keyup',e=>{const k=map[e.code];if(k)key[k]=0});addEventListener('blur',()=>{for(const k in key)key[k]=0});
  addEventListener('resize',size);
 }
 let dpr=Math.min(devicePixelRatio||1,1.6);
 // 画质分四档：0 原样；电脑吃力时先省看不出来的（倒影、抗锯齿、光晕），最后才降清晰度
 let Q=0,Qmax=0,sc=1,since=0,sumT=0,nT=0;const QS={};
 const guess=()=>{try{const gl=ren.getContext(),e=gl.getExtension('WEBGL_debug_renderer_info'),n=e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):'';if(/SwiftShader|Basic Render|llvmpipe/i.test(n)){dispatchEvent(new Event('w3soft'));return 3}if(/Apple/i.test(n))return 0;return /Intel|UHD|Iris|Radeon(\(TM\))? (Vega|Graphics)|Mali|Adreno/i.test(n)?2:0}catch(e){return 0}};
 function setQ(q){Q=q;Qmax=Math.max(Qmax,q);if(cur)QS[cur.id]=q;const sm=[4,2,0,0][q];for(const t of[comp.renderTarget1,comp.renderTarget2])if(t.samples!==sm){t.samples=sm;t.dispose()}
  grade.m.uniforms.qn.value=[12,12,6,0][q];grade.m.uniforms.dof.value=q<2?1:0;grade.m.uniforms.aa.value=q<2?0:1;bloom.qs=[1,.6,.5,.4][q];
  for(const m of(cur&&cur.mirrors)||[]){const t=m.getRenderTarget();m.w0=m.w0||[t.width,t.height,t.samples];const k=[1,.75,.55,.4][q],n=q?0:m.w0[2];if(t.samples!==n){t.samples=n;t.dispose()}t.setSize(Math.round(m.w0[0]*k),Math.round(m.w0[1]*k));}
  size();since=performance.now();sumT=nT=0}
 // 每一秒左右看一次流不流畅
 let hz=0,skip=1,nr=0,odd=0,ivs=[];
 const beat=ms=>{skip=clamp(Math.ceil(ms/(hz||16.7)-.2),1,Math.max(1,Math.floor(36/(hz||16.7))));nr=0};
 // 赶不上屏幕刷新时会一快一慢；先降画质，还不行就固定成稳定的节奏，走起来才匀
 function pace(ms,now){if(document.hidden||ms>400||now-since<900){ivs=[];return}ivs.push(ms);sumT+=ms;if(sumT<1500||ivs.length<12)return;
  const v=ivs.sort((x,y)=>x-y),avg=sumT/v.length,p=v[Math.floor(v.length*.85)],R=(hz||16.7)*skip,bad=v.filter(x=>x>R*1.4).length/v.length;ivs=[];sumT=0;if(bad<.1){odd=0;return}if(++odd<2)return;odd=0;
  if(Q<2)return setQ(Q+1);if(Q<3&&avg>34)return setQ(3);
  const k=skip;beat(Math.min(p,avg*1.35));if(skip<=k){skip=k;if(Q<3)setQ(3);else if(avg>40&&sc>.5){sc=Math.max(.5,sc*.8);setQ(3)}}else since=now}
 // 屏幕多久刷新一次
 const screenHz=()=>new Promise(ok=>{const v=[];let l=0,done=0;const end=()=>{if(done)return;done=1;if(v.length>5){v.sort((a,b)=>a-b);hz=clamp(v[v.length>>1],4,17.5)}ok()},f=n=>{if(l)v.push(n-l);l=n;v.length<12?requestAnimationFrame(f):end()};requestAnimationFrame(f);setTimeout(end,500)});
 // 成千上万的花草按格子分开，看不到的格子不画，看到的完全一样
 function split(w){const L=[];w.scene.traverse(o=>{if(o.isInstancedMesh&&!o.frustumCulled&&o.count>=1500&&!o.material.transparent&&!(w.mirrors||[]).includes(o)&&o.instanceMatrix.version<2&&!o.userData.live)L.push(o)});
  const m=new T.Matrix4();for(const o of L){const A=o.instanceMatrix.array;let G,ks,Z=18;do{G={};for(let i=0;i<o.count;i++){const k=Math.floor(A[i*16+12]/Z)+'_'+Math.floor(A[i*16+14]/Z);(G[k]=G[k]||[]).push(i)}ks=Object.keys(G);Z*=1.4}while(ks.length>70);if(ks.length<4)continue;
   const g0=o.geometry,extra=Object.keys(g0.attributes).filter(k=>g0.attributes[k].isInstancedBufferAttribute);
   for(const k of ks){const I=G[k];let g=g0;if(extra.length){g=new T.BufferGeometry();g.index=g0.index;for(const n in g0.attributes){const a=g0.attributes[n];if(!a.isInstancedBufferAttribute){g.setAttribute(n,a);continue}const z=a.itemSize,b=new a.array.constructor(I.length*z);I.forEach((i,j)=>{for(let q=0;q<z;q++)b[j*z+q]=a.array[i*z+q]});g.setAttribute(n,new T.InstancedBufferAttribute(b,z,a.normalized))}}
    const n=new T.InstancedMesh(g,o.material,I.length);I.forEach((i,j)=>{o.getMatrixAt(i,m);n.setMatrixAt(j,m)});if(o.instanceColor){const c=new Float32Array(I.length*3);I.forEach((i,j)=>{for(let q=0;q<3;q++)c[j*3+q]=o.instanceColor.array[i*3+q]});n.instanceColor=new T.InstancedBufferAttribute(c,3)}
    n.castShadow=o.castShadow;n.receiveShadow=o.receiveShadow;n.renderOrder=o.renderOrder;n.customDepthMaterial=o.customDepthMaterial;n.position.copy(o.position);n.quaternion.copy(o.quaternion);n.scale.copy(o.scale);n.computeBoundingSphere();n.boundingSphere.radius+=1;o.parent.add(n)}
   o.parent.remove(o);o.dispose()}}
 function size(){if(!ren)return;const w=innerWidth,h=innerHeight;dpr=Math.min(devicePixelRatio||1,1.6,Math.sqrt([1e9,2.2e6,1.5e6,.95e6][Q]*sc/(w*h)));ren.setPixelRatio(dpr);ren.setSize(w,h);comp.setPixelRatio(dpr);comp.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()}
 // 离开后换到别的世界时，释放上一个世界的显存
 let held=null;const free3=s=>{s.remove(actor,shadow);s.traverse(o=>{if(o.dispose&&!o.isScene)o.dispose();if(o.geometry)o.geometry.dispose();for(const m of[].concat(o.material||[])){for(const k in m)if(m[k]&&m[k].isTexture)m[k].dispose();m.dispose()}});ren.renderLists.dispose()};
 async function open(el,def,opt={}){
  if(!ren)init(el);if(held&&held!==def&&held.cache){free3(held.cache.scene);held.cache=null}held=def;const w=def.cache||(def.cache=await def.build(T));if(!w.cut){w.cut=true;split(w)}cur=w;const bl=w.bloom||[.3,.8,.88];bloom.strength=bl[0];bloom.radius=bl[1];bloom.threshold=bl[2];w.onzoom=opt.onzoom;ui=opt;w.mark=opt.mark;w.id=Object.keys(WORLDS).find(k=>WORLDS[k]===def);setGrade(w);if(!w.top)survey(w);
  Object.assign(S,{x:w.spawn[0],z:w.spawn[1],yaw:w.spawn[2]||0,pitch:w.spawn[3]||0,vx:0,vz:0,photo:false,fly:false,lift:null,land:null});S.y=w.height(S.x,S.z);turn=S.yaw+Math.PI;near3=-1;amp=air=0;PH.air=false;
  rp.scene=w.scene;if(!shadow)await makeActor();w.scene.add(actor,shadow);if(man)man.tint.value.set(w.tint||'#fbeff8');actor.visible=shadow.visible=false;
  skip=1;odd=0;if(!hz)await screenHz();setQ(Math.max(QS[w.id]??0,guess(),Qmax-1));ren.shadowMap.needsUpdate=true;{const t0=ren.getRenderTarget();ren.setRenderTarget(comp.renderTarget1);const c=ren.compileAsync(w.scene,cam);ren.setRenderTarget(t0);await Promise.race([c,new Promise(r=>setTimeout(r,20000))])}step(0,0);await ready();last=since=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
 // 趁花瓣还盖着：把看得到、看不到的东西都先送进显卡，再试画几帧选好画质，走动时就不用再停下来换
 async function ready(){const off=[];cur.scene.traverse(o=>{if(o.frustumCulled){off.push(o);o.frustumCulled=false}});comp.render();off.forEach(o=>o.frustumCulled=true);
  const gl=ren.getContext(),px=new Uint8Array(4),one=()=>{const a=performance.now();comp.render();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);return performance.now()-a};
  for(let k=0;k<4;k++){one();const a=[one(),one(),one()].sort((x,y)=>x-y)[1];await new Promise(r=>setTimeout(r,0));if(!cur)break;if(Q<2?a>hz*.95:Q<3&&a>29){setQ(Math.min(3,Q+(a>60?2:1)));continue}if(a>(hz||16.7)*1.05)beat(a);break}}
 function close(){cancelAnimationFrame(raf);cur=null;for(const k in key)key[k]=0}
 async function makeActor(){
  if(!actor)actor=new T.Group();                                     // 主角是真的 3D 小人，由 char3d.js 做好后放进来
  const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,4,64,64,62);r.addColorStop(0,'rgba(92,60,110,.62)');r.addColorStop(1,'rgba(92,60,110,0)');g.fillStyle=r;g.fillRect(0,0,128,128);
  shadow=new T.Mesh(new T.PlaneGeometry(1.15,.8),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));shadow.rotation.x=-Math.PI/2;
 }
 // 从正上方量一遍每个地方有多高，飞的时候就不会穿进楼里
 let ui={};
 function survey(w){
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let x=-120;x<=120;x+=4)for(let z=-120;z<=120;z+=4)if(w.height(x,z)!==null){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
  const N=256,cx=(x0+x1)/2,cz=(z0+z1)/2,R=Math.max(x1-x0,z1-z0)/2+(w.edge??8),top=new Float32Array(N*N);
  const o=new T.OrthographicCamera(-R,R,R,-R,0,140),rt=new T.WebGLRenderTarget(N,N,{minFilter:T.NearestFilter,magFilter:T.NearestFilter}),b=new Uint8Array(N*N*4),off=[];
  o.position.set(cx,110,cz);o.up.set(0,0,-1);o.lookAt(cx,0,cz);
  w.scene.traverse(m=>{if(m.visible&&(m.isSprite||m.isPoints||m===actor||m===shadow||(m.material&&(m.material.transparent||m.material.side===T.BackSide))||(w.mirrors||[]).includes(m)||m===w.sky)){off.push(m);m.visible=false}});
  const bg=w.scene.background,fog=w.scene.fog;w.scene.background=null;w.scene.fog=null;w.scene.overrideMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});
  const c0=new T.Color();ren.getClearColor(c0);const a0=ren.getClearAlpha();ren.setClearColor(0xffffff,1);ren.setRenderTarget(rt);ren.clear();ren.render(w.scene,o);ren.readRenderTargetPixels(rt,0,0,N,N,b);ren.setRenderTarget(null);ren.setClearColor(c0,a0);
  w.scene.overrideMaterial.dispose();w.scene.overrideMaterial=null;w.scene.background=bg;w.scene.fog=fog;off.forEach(m=>m.visible=true);rt.dispose();
  for(let i=0;i<N*N;i++){const d=b[i*4]/255+b[i*4+1]/65280+b[i*4+2]/16711680;top[i]=d>.995?-1:110-d*140}
  w.top=(x,z)=>{const u=Math.floor((x-cx+R)/(2*R)*N),v=Math.floor((R-(z-cz))/(2*R)*N);let h=-1;for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const X=u+a,Y=v+c;if(X>=0&&Y>=0&&X<N&&Y<N)h=Math.max(h,top[Y*N+X])}return h};
  w.zone={cx,cz,rx:(x1-x0)/2+(w.edge??8),rz:(z1-z0)/2+(w.edge??8),ceil:w.ceil||34};
 }
 // 走路和碰撞：height() 返回地面高度，null 就是不能走
 const free=(x,z)=>{const h=cur.height(x,z);return h!==null&&Math.abs(h-S.y)<.62};
 const floorAt=(x,z)=>{const h=cur.height(x,z);return h!==null?h:Math.max(0,cur.top(x,z))+.35};
 const inZone=(x,z)=>{const q=cur.zone;return Math.hypot((x-q.cx)/q.rx,(z-q.cz)/q.rz)<1.02||cur.height(x,z)!==null};
 function fly(on){
  if(!cur||S.photo||on===S.fly&&!S.land)return;
  if(on){S.fly=true;S.land=null;S.lift=Math.min(cur.zone.ceil,S.y+4.5);SND.petals()}
  else{ // 找脚下最近的空地，慢慢降落
   let best=null;for(let q=0;q<60&&!best;q+=.75)for(let a=0;a<16;a++){const x=S.x+Math.cos(a*.3927)*q,z=S.z+Math.sin(a*.3927)*q,h=cur.height(x,z);if(h!==null){best=[x,h,z];break}}
   if(best){S.land=best;S.lift=null}}
  ui.onfly&&ui.onfly(on)}
 function moveFly(dt){
  if(S.land){const[x,h,z]=S.land,k=1-Math.exp(-dt*2.6);S.x=lerp(S.x,x,k);S.z=lerp(S.z,z,k);S.y=lerp(S.y,h,k*.85);S.y=Math.max(h,S.y-dt*.8);S.vx=S.vz=0;if(S.y-h<.06&&Math.hypot(S.x-x,S.z-z)<.12){S.x=x;S.z=z;S.y=h;S.fly=false;S.land=null;SND.step(cur.foot&&cur.foot(x,z),1.4);cur.drop&&cur.wet&&cur.wet(x,z)&&cur.drop(x,z)}return}
  const f=(key.f||0)-(key.b||0),r=(key.r||0)-(key.l||0),n=Math.hypot(f,r)||1,sp=FLY[S.spd]*(key.run?1.8:1),s=Math.sin(S.yaw),c=Math.cos(S.yaw),cp=Math.cos(S.pitch),k=1-Math.exp(-dt*3.6);
  let up=(key.up||0)-(key.dn||0);if(up)S.lift=null;
  let ty=Math.sin(S.pitch)*f/n*sp+up*sp*.7;if(S.lift!==null){ty=Math.max(ty,(S.lift-S.y)*1.8);if(S.lift-S.y<.25)S.lift=null}
  S.vx=lerp(S.vx,(-s*cp*f+c*r)/n*sp,k);S.vz=lerp(S.vz,(-c*cp*f-s*r)/n*sp,k);S.vy=lerp(S.vy||0,ty,k);
  const q=cur.zone,go=(x,z)=>inZone(x,z)&&S.y>=floorAt(x,z)-.4,nx=S.x+S.vx*dt,nz=S.z+S.vz*dt;
  if(go(nx,nz)){S.x=nx;S.z=nz}else if(inZone(nx,nz)&&floorAt(nx,nz)<q.ceil-1){S.vy=Math.max(S.vy,sp*.6);if(go(nx,S.z))S.x=nx;else if(go(S.x,nz))S.z=nz}   // 前面是楼：自动往上升，越过去
  else if(go(nx,S.z)){S.x=nx;S.vz*=.6}else if(go(S.x,nz)){S.z=nz;S.vx*=.6}else{S.vx*=.5;S.vz*=.5}
  S.y+=S.vy*dt;const g=floorAt(S.x,S.z);if(S.y<g){S.y=g;if((key.dn||S.vy<-.5&&S.pitch<-.2&&f>0)&&cur.height(S.x,S.z)!==null&&S.lift===null){S.fly=false;S.vy=0;SND.step(cur.foot&&cur.foot(S.x,S.z),1.4);ui.onfly&&ui.onfly(false)}S.vy=Math.max(0,S.vy)}
  if(S.y>q.ceil){S.y=q.ceil;S.vy=Math.min(0,S.vy)}
 }
 // 第三视角：镜头跟在主角后面，后面有墙或地面时自动拉近
 let third=false,far=3.4,near3=3.4,nv=0,hold=0,gait=0,amp=0,air=0;
 const clear=(x,y,z)=>{const h=cur.height(x,z);if(h!==null)return y>h+.22;const q=cur.top?cur.top(x,z):-1;return y>Math.max(q,0)+.35};
 function follow(dt,t){
  const cp=Math.cos(S.pitch),dx=Math.sin(S.yaw)*cp,dy=-Math.sin(S.pitch),dz=Math.cos(S.yaw)*cp,x=S.x,y=S.y+1.28,z=S.z;let d=.4;
  while(d<far&&clear(x+dx*(d+.2),y+dy*(d+.2)+.1,z+dz*(d+.2)))d+=.1;d=Math.min(d,far);if(near3<0){near3=d;nv=0}else{if(d<near3-.02)hold=.45;else hold-=dt;const goal=d<near3||hold<=0?d:near3,w=goal<near3?16:4.5,e=near3-goal,q=(nv+w*e)*dt,x=Math.exp(-w*dt);nv=(nv-w*q)*x;near3=goal+(e+q)*x}
  const sh=.62*clamp((near3-1)/2,0,1);cam.position.set(x+dx*near3+Math.cos(S.yaw)*sh,y+dy*near3+.1,z+dz*near3-Math.sin(S.yaw)*sh);cam.rotation.set(S.pitch,S.yaw,0);
  // 主角朝着走的方向转身、迈步
  const v=Math.hypot(S.vx,S.vz),fly=S.fly&&!S.land;if(v>.25){const go=Math.atan2(S.vx,S.vz)-turn;turn+=Math.atan2(Math.sin(go),Math.cos(go))*(1-Math.exp(-dt*9))}
  gait+=fly?dt*2.2:v*dt*Math.min(5.4,2.3+9/(v+1.4));amp=lerp(amp,fly?.22:clamp(v/2.2,0,1)*(1+clamp((v-4)/10,0,.35)),1-Math.exp(-dt*9));air=lerp(air,fly?1:0,1-Math.exp(-dt*4));
  const on=!!man&&near3>.85;actor.visible=on;shadow.visible=on&&!S.fly;actor.rotation.order='YXZ';actor.rotation.y=turn;actor.rotation.x=lerp(actor.rotation.x,fly?clamp(v/14,0,.85):clamp(v/40,0,.16),1-Math.exp(-dt*5));
  if(man){man.idle(t);man.walk(gait,amp,air)}actor.position.set(S.x,S.y+(fly?.25+Math.sin(t*1.6)*.07:0),S.z);shadow.position.set(S.x,S.y+.03,S.z)}
 function view(on){third=on;near3=-1;turn=S.yaw+Math.PI;if(!on&&actor&&!S.photo)actor.visible=shadow.visible=false}
 function step(dt,t){
  if(!S.photo){
   S.yaw+=((key.tl||0)-(key.tr||0))*dt*1.7;look(((key.lu||0)-(key.ld||0))*dt*1.3);
   if(S.fly){moveFly(dt);cam.position.set(S.x,S.y+1.55+Math.sin(t*1.3)*.05,S.z)}
   else{
   const f=(key.f||0)-(key.b||0),r=(key.r||0)-(key.l||0),n=Math.hypot(f,r)||1,sp=WALK[S.spd]*(key.run?1.8:1),s=Math.sin(S.yaw),c=Math.cos(S.yaw);
   const tx=(-s*f+c*r)/n*sp,tz=(-c*f-s*r)/n*sp,k=1-Math.exp(-dt*9);S.vx=lerp(S.vx,tx,k);S.vz=lerp(S.vz,tz,k);
   const parts=Math.max(1,Math.ceil(Math.hypot(S.vx,S.vz)*dt/.15));let mv=0;
   for(let i=0;i<parts;i++){const nx=S.x+S.vx*dt/parts,nz=S.z+S.vz*dt/parts;
    if(free(nx,nz)){mv+=Math.hypot(nx-S.x,nz-S.z);S.x=nx;S.z=nz}else if(free(nx,S.z)){mv+=Math.abs(nx-S.x);S.x=nx;S.vz=0}else if(free(S.x,nz)){mv+=Math.abs(nz-S.z);S.z=nz;S.vx=0}else S.vx=S.vz=0;
    const h=cur.height(S.x,S.z);if(h!==null)S.y=lerp(S.y,h,1-Math.exp(-dt/parts*(14+sp*3)))}
   S.stride+=mv;S.bob+=mv;if(S.stride>(sp>6?1.35:.78)){S.stride=0;SND.step(cur.foot&&cur.foot(S.x,S.z),sp>6?1.15:sp<2?.72:1);if(cur.near&&cur.near(S.x,S.z))SND.drop()}
   cam.position.set(S.x,S.y+1.55+Math.sin(S.bob*(sp>6?4.6:8))*.022,S.z)}
   if(third&&cur.zone)follow(dt,t);else cam.rotation.set(S.pitch,S.yaw,0);
  }else{
   const p=Math.cos(PH.pitch)*PH.dist;let y=PH.y+1.0+Math.sin(PH.pitch)*PH.dist;cam.position.set(PH.x+Math.sin(PH.yaw)*p,y,PH.z+Math.cos(PH.yaw)*p);
   cam.lookAt(PH.x,PH.y+1.12,PH.z);{const go=PH.head-turn;turn+=Math.atan2(Math.sin(go),Math.cos(go))*(1-Math.exp(-dt*7))}actor.rotation.x=0;actor.rotation.y=turn;if(man){man.idle(t);air=lerp(air,PH.air?1:0,1-Math.exp(-dt*4));man.walk(0,0,air*.6)}
   actor.position.set(PH.x,PH.y+(PH.air?Math.sin(t*1.5)*.06:0),PH.z);shadow.position.set(PH.x,PH.y+.025,PH.z);
  }
  cur.tick&&cur.tick(dt,t,S,cam);
 }
 // 换人、换衣服：把旧的小人拿走，放上新的
 let man=null,turn=0;
 function char(m){if(!actor)actor=new T.Group();if(man){actor.remove(man.obj);man.free()}man=m;man.tint.value.set((cur&&cur.tint)||'#fbeff8');actor.add(man.obj)}
 // 正面 / 朝左 / 朝右 / 背影：以现在镜头的方向为准转身
 function face(k){PH.face=k;PH.head=PH.yaw+{front:0,left:-Math.PI/2,right:Math.PI/2,back:Math.PI}[k]}
 const mv=new T.Vector3();
 function mark(){if(!ui.onmark||!cur.mark)return;const m=cur.mark;mv.set(m[0],m[1],m[2]);const d=mv.distanceTo(cam.position);mv.project(cam);ui.onmark((mv.x+1)/2*innerWidth,(1-mv.y)/2*innerHeight,!S.photo&&mv.z<1&&d<75,d)}
 let last=0;
 let sdt=0,sT=0,lag=0;function loop(n){raf=requestAnimationFrame(loop);if(++nr<skip)return;nr=0;const real=n-last;last=n;const rd=Math.min(.05,Math.max(0,real)/1000);
  // 每帧时间忽长忽短时取平均，走起来才匀；差得多了再慢慢追上
  sdt=!sdt||real>250?rd:sdt+(rd-sdt)*.12;lag=real>250?0:clamp(lag+rd-sdt,-.05,.05);const dt=clamp(sdt+lag*.06,.001,.05);sT+=dt;step(dt,sT);mark();comp.render();
  if(!W3.pause)pace(real,n)}
 function photo(on){
  PH.air=on&&S.fly;if(on&&S.fly){S.land=null;const d=3.4,cp=1;Object.assign(PH,{x:S.x-Math.sin(S.yaw)*d,z:S.z-Math.cos(S.yaw)*d,y:S.y+Math.max(-1.2,Math.min(.6,Math.sin(S.pitch)*d*.5)),dist:d,yaw:S.yaw,pitch:clamp(-S.pitch,-.6,.7),face:'front'})}   // 飞着拍：主角也飘在空中
  else if(on&&third){let d=3.3;const y=S.y+1;while(d>1.8&&!clear(S.x+Math.sin(S.yaw)*d,y,S.z+Math.cos(S.yaw)*d))d-=.2;Object.assign(PH,{x:S.x,z:S.z,y:S.y,dist:d,yaw:S.yaw,pitch:.05,face:'front'})}   // 第三视角：就在原地转过来看镜头
  else if(on){ // 主角站到你正前方，朝着你；背后就是你刚才看的风景
   let ok=0;for(const d of [3.2,2.7,2.2,1.8]){const x=S.x-Math.sin(S.yaw)*d,z=S.z-Math.cos(S.yaw)*d,h=cur.height(x,z);if(h!==null){Object.assign(PH,{x,z,y:h,dist:d+.3});ok=1;break}}
   if(!ok)Object.assign(PH,{x:S.x,z:S.z,y:S.y,dist:3.2});
   Object.assign(PH,{yaw:S.yaw,pitch:.05,face:'front'});
  }
  if(on){PH.head=PH.yaw;if(!third||PH.air)turn=PH.yaw}S.photo=on;S.vx=S.vz=0;actor.visible=on;shadow.visible=on&&!PH.air;step(0,sT)}
 function shoot(frame,W=1920,H=1200,win=[38.7,38.7,1842.6,965.3]){
  step(0,sT);comp.render();const s=ren.domElement,[x,y,w,h]=win,a=w/h;let sw=s.width*.8,sh=sw/a;if(sh>s.height*.8){sh=s.height*.8;sw=sh*a}
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.fillStyle='#fcf8f1';g.fillRect(0,0,W,H);
  g.drawImage(s,(s.width-sw)/2,(s.height-sh)/2,sw,sh,x,y,w,h);g.drawImage(frame,0,0,W,H);return c}
 const still=(w,x,z,yaw,pitch,y)=>{cur=w;for(let i=0;i<3;i++)w.tick&&w.tick(.3,3+i*.3,S,cam);Object.assign(S,{x,z,yaw,pitch,vx:0,vz:0,photo:false,fly:y!==undefined,land:null,lift:null,vy:0});S.y=y??w.height(x,z)??0;step(0,performance.now()/1000);comp.render();return ren.domElement.toDataURL('image/jpeg',.88)};
 return{get ren(){return ren},open,close,still,sim:(n,k)=>{Object.assign(key,k);for(let i=0;i<n;i++)step(.016,i*.016);for(const q in key)key[q]=0},top:(x,z)=>cur.top(x,z),photo,shoot,fly,char,face,view,get third(){return third},PH,S,pause:false,get zone(){return cur&&cur.zone},render:()=>{step(.016,performance.now()/1000);comp.render()},get dpr(){return dpr},get q(){return Q},get skip(){return skip},get hz(){return hz},setQ}
})();
