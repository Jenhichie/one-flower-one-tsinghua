// 各个世界共用的工具：天空、镜面地、花、树、光点……
window.KIT=(T,seed=1)=>{
 const scene=new T.Scene(),U={t:{value:0}};let sd=seed;
 const rnd=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const R=(a,b)=>a+(b-a)*rnd(),lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},C=c=>new T.Color(c),V=(x,y,z)=>new T.Vector3(x,y,z),pick=a=>a[Math.floor(rnd()*a.length)],PI=Math.PI,TAU=PI*2;
 const NOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
  float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=p*2.03+vec2(7.1,3.3);a*=.5;}return s;}
  float web(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=vec2(h21(i+g),h21(i+g+17.3));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
  float caus(vec2 p,float t){p+=vec2(ns(p*.8+t*.3),ns(p*.8-t*.26+5.))*1.1;float w=web(p*.55+vec2(t*.07,t*.05));return pow(max(1.-smoothstep(0.,.20,w),0.),2.6);}
  vec3 bow(float x){return .55+.45*cos(6.2832*(x+vec3(0.,.33,.67)));}`;
 const cv=(w,h,f,rx=1,ry=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;t.colorSpace=T.SRGBColorSpace;return t};
 const blot=(g,w,h,n,cols,r0,r1,al)=>{for(let i=0;i<n;i++){const x0=R(0,w),y0=R(0,h),r=R(r0,r1),c=pick(cols);for(const ox of[-w,0,w])for(const oy of[-h,0,h]){const x=x0+ox,y=y0+oy;if(x<-r||x>w+r||y<-r||y>h+r)continue;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c+'00');g.globalAlpha=al;g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}}g.globalAlpha=1};
 const brick=(cols,mortar,n=12,m=6)=>cv(512,512,(g,w,h)=>{g.fillStyle=mortar;g.fillRect(0,0,w,h);const bw=w/m,bh=h/n;for(let r=0;r<n;r++)for(let c=-1;c<m;c++){const x=c*bw+(r%2)*bw/2,k=pick(cols);g.fillStyle=k;for(const o of[0,w]){g.fillRect(x+o+1.5,r*bh+1.5,bw-3,bh-3)}g.fillStyle='rgba(255,255,255,.13)';g.fillRect(x+1.5,r*bh+1.5,bw-3,3)}});
 const stone=(base,cols,al=.5)=>{const t=cv(512,512,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);blot(g,w,h,60,cols,30,140,al);g.globalAlpha=.10;for(let i=0;i<2600;i++){g.fillStyle=rnd()<.5?'#fff':'#5a4a60';g.fillRect(R(0,w),R(0,h),R(1,2.4),R(1,2.4))}g.globalAlpha=1});return t};
 const tGlow=cv(128,128,g=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.25,'rgba(255,255,255,.5)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128)});
 // 材质注入：wp 世界坐标，N 法线，E 视线，col 最终颜色
 const inj=(m,frag,opt={})=>{const old=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{old&&old.call(m,s,r);s.uniforms.uT=U.t;
   s.vertexShader='varying vec3 vWP;varying vec3 vWN;uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nvec3 ip=instanceMatrix[3].xyz;float ph=ip.x*.35+ip.z*.4;\n#endif\n'+(opt.vert||'')).replace('#include <project_vertex>',`vec4 q0=vec4(transformed,1.);vec3 n0=vec3(normal);
   #ifdef USE_INSTANCING
   q0=instanceMatrix*q0;n0=mat3(instanceMatrix)*n0;
   #endif
   vWP=(modelMatrix*q0).xyz;vWN=normalize(mat3(modelMatrix)*n0);
   #include <project_vertex>`);
   s.fragmentShader='varying vec3 vWP;varying vec3 vWN;uniform float uT;\n'+(s.fragmentShader.includes('float h21')?'':NOISE+'\n')+s.fragmentShader.replace('#include <opaque_fragment>',`{vec3 wp=vWP;vec3 WN=normalize(vWN);vec3 E=normalize(cameraPosition-vWP);float fr=clamp(1.-abs(dot(WN,E)),0.,1.);vec3 col=max(outgoingLight,vec3(0.));float al=diffuseColor.a;${frag}
    outgoingLight=clamp(col,vec3(0.),vec3(12.));diffuseColor.a=al;}
    #include <opaque_fragment>`)};m.customProgramCacheKey=()=>frag+(opt.vert||'');return m};
 const M=o=>new T.MeshStandardMaterial({roughness:.7,...o});
 const glass=({lo=.16,hi=.8,pw=2,...o}={},frag='')=>inj(new T.MeshPhysicalMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,roughness:.12,iridescence:.8,iridescenceIOR:1.5,...o}),`al=clamp(${lo.toFixed(3)}+pow(fr,${pw.toFixed(2)})*${hi.toFixed(3)},0.,1.);`+frag);
 const add=(g,m,x=0,y=0,z=0,sh=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;scene.add(o);return o};
 const uvBox=(g,x,y,z,uv)=>{const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;for(let i=0;i<p.count;i++){const X=p.getX(i)+x,Y=p.getY(i)+y,Z=p.getZ(i)+z,ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i));u.setXY(i,(ax>.5?Z:X)/uv,(ay>.5?Z:Y)/uv)}return g};
 const box=(w,h,d,m,x,y,z,uv)=>add(uv?uvBox(new T.BoxGeometry(w,h,d),x,y,z,uv):new T.BoxGeometry(w,h,d),m,x,y,z);
 const boxG=(w,h,d,x,y,z,uv,ry=0,o=[0,0])=>{const g=new T.BoxGeometry(w,h,d);uvBox(g,x,y,z,uv||1);g.translate(x,y,z);if(ry)g.rotateY(ry);g.translate(o[0],0,o[1]);return g};
 const merge=(L,m,sh=true)=>{const g=T.mergeGeometries(L.map(q=>{const k=q.index?q.toNonIndexed():q;for(const a of Object.keys(k.attributes))if(!['position','normal','uv'].includes(a))k.deleteAttribute(a);return k}));return add(g,m,0,0,0,sh)};
 const inst=(g,m,list,cast=false)=>{const o=new T.InstancedMesh(g,m,Math.max(1,list.length)),d=new T.Object3D();list.forEach((l,i)=>{d.position.copy(l.p);if(l.q)d.quaternion.copy(l.q);else d.rotation.set(l.rx||0,l.ry||0,l.rz||0);if(l.s&&l.s.isVector3)d.scale.copy(l.s);else d.scale.setScalar(l.s||1);d.updateMatrix();o.setMatrixAt(i,d.matrix);if(l.c)o.setColorAt(i,l.c)});if(!list.length)o.count=0;o.castShadow=cast;o.receiveShadow=true;o.frustumCulled=false;scene.add(o);return o};
 // 天空
 const sky=o=>{const f=v=>`vec3(${v.map(x=>x.toFixed(3)).join(',')})`,h=c=>{const k=C(c);return f([k.r,k.g,k.b])},s=V(...(o.sun||[0,1,0])).normalize();
  const m=new T.Mesh(new T.SphereGeometry(500,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{t:U.t},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:NOISE+`varying vec3 d;uniform float t;void main(){vec3 n=normalize(d);float h=clamp(n.y,-.2,1.);vec3 c=mix(${h(o.hor)},${h(o.mid)},smoothstep(-.02,${(o.k1||.22).toFixed(2)},h));c=mix(c,${h(o.top)},smoothstep(.12,${(o.k2||.75).toFixed(2)},h));
    vec3 s=${f([s.x,s.y,s.z])};float sd=max(dot(n,s),0.);c+=${h(o.glow||'#000')}*(pow(sd,5.)*.4+pow(sd,40.)*.35);
    ${o.stars?`vec2 sp=vec2(atan(n.z,n.x)*60.,n.y*70.);vec2 si=floor(sp);float sv=h21(si);vec2 so=fract(sp)-.5-(vec2(h21(si+3.),h21(si+9.))-.5)*.7;c+=step(${(1-o.stars).toFixed(3)},sv)*smoothstep(.14,.0,length(so*vec2(max(.25,sqrt(1.-n.y*n.y)),1.)))*(.5+.5*sin(t*(1.+sv*3.)+sv*90.))*smoothstep(-.02,.15,h);`:''}
    ${o.cloud?`vec2 q=n.xz/(max(h,.0)+.22);q=q*vec2(${(o.cs||[1.5,2.1]).map(x=>x.toFixed(2)).join(',')})+vec2(t*.005,0.);float a=fbm(q)+.22*fbm(q*3.1)-.10,b=fbm(q+s.xz*.22)+.22*fbm(q*3.1+s.xz*.4)-.10;float m=smoothstep(${(o.c0||.485).toFixed(3)},${((o.c0||.485)+.115).toFixed(3)},a)*smoothstep(.0,.13,h);c=mix(c,mix(${h(o.cloud[1])},${h(o.cloud[0])},clamp((a-b)*4.5+.62,0.,1.)),m*${(o.ca||.85).toFixed(2)});`:''}
    ${o.frag||''}gl_FragColor=vec4(c,1.);}`}));m.renderOrder=-10;scene.add(m);return m};
 const env=(stops,i=.4)=>{const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d'),q=g.createLinearGradient(0,0,0,128);stops.forEach(a=>q.addColorStop(a[0],a[1]));g.fillStyle=q;g.fillRect(0,0,256,128);for(let k=0;k<7;k++){const x=20+k*37,y=24+(k*17)%30,s=g.createRadialGradient(x,y,0,x,y,18);s.addColorStop(0,'rgba(255,255,255,.75)');s.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=s;g.fillRect(0,0,256,128)}const t=new T.CanvasTexture(c);t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.SRGBColorSpace;scene.environment=t;scene.environmentIntensity=i};
 const light=(sky_,gnd,hi,sc,si,pos,r=50)=>{scene.add(new T.HemisphereLight(sky_,gnd,hi));const s=new T.DirectionalLight(sc,si);s.position.set(...pos);s.castShadow=true;Object.assign(s.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:5,far:220});s.shadow.mapSize.set(2048,2048);s.shadow.bias=-.0006;s.shadow.normalBias=.06;s.shadow.intensity=.6;scene.add(s);return s};
 const glow=(x,y,z,s,c,o=1)=>{const m=new T.Sprite(new T.SpriteMaterial({map:tGlow,color:c,transparent:true,opacity:o,depthWrite:false,blending:T.AdditiveBlending,fog:false}));m.position.set(x,y,z);m.scale.set(s,s,1);scene.add(m);return m};
 const moon=(dir,size,col,o=1)=>{const t=cv(256,256,g=>{g.clearRect(0,0,256,256);g.save();g.beginPath();g.arc(128,128,124,0,7);g.clip();g.fillStyle='#fffdf6';g.fillRect(0,0,256,256);blot(g,256,256,26,['#c9c4d2','#b9b5c8','#dcd6de'],10,46,.55);g.restore()});const p=V(...dir).normalize().multiplyScalar(420),m=new T.Mesh(new T.CircleGeometry(size,48),new T.MeshBasicMaterial({map:t,color:col,transparent:true,opacity:o,fog:false,depthWrite:false}));m.position.copy(p);m.lookAt(0,0,0);m.renderOrder=-9;scene.add(m);const g=glow(p.x,p.y,p.z,size*6,col,.35*o);g.renderOrder=-9;return[m,g,p]};
 // 会倒影的地面；rip 是脚步涟漪
 const rip=Array.from({length:6},()=>V(0,0,99));let rk=0;const drop=(x,z)=>{rip[rk].set(x,z,0);rk=(rk+1)%6};const tiny=[];
 const mirror=(w,d,y,frag,o={})=>{const m=new T.Reflector(o.geo||new T.PlaneGeometry(w,d),{textureWidth:o.res||1024,textureHeight:Math.round((o.res||1024)*.62),clipBias:.003,shader:{name:'mir'+y+w,uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},t:{value:0},rip:{value:rip},map:{value:null}},
   vertexShader:'uniform mat4 textureMatrix;varying vec4 vU;varying vec3 w;void main(){vU=textureMatrix*vec4(position,1.);vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
   fragmentShader:NOISE+`uniform sampler2D tDiffuse;uniform sampler2D map;uniform float t;uniform vec3 rip[6];varying vec4 vU;varying vec3 w;
    vec3 refl(vec2 g,float a){vec4 u=vU;u.xy+=g*a*u.w;return texture2DProj(tDiffuse,u).rgb;}
    vec3 blurY(vec2 g,float a,float b){vec3 s=vec3(0.);for(int i=0;i<7;i++){float k=float(i)-3.;vec4 u=vU;u.xy+=(g*a+vec2((h21(floor(w.xz*60.)+k)-.5)*.3,k*.36)*b)*u.w;s+=texture2DProj(tDiffuse,u).rgb;}return s/7.;}
    vec4 ripple(vec2 p){vec2 g=vec2(0.);float r0=0.;for(int i=0;i<6;i++){vec2 d=p-rip[i].xy;float r=length(d),a=rip[i].z;float k=exp(-abs(r-a*1.5)*2.4)*exp(-a*.75)*sin((r-a*1.5)*9.);g+=d/(r+.01)*k*1.6;r0+=max(k,0.);}return vec4(g,r0,0.);}
    void main(){vec2 p=w.xz;vec3 E=normalize(cameraPosition-w);float dist=length(cameraPosition-w);float fr=pow(clamp(1.-E.y,0.,1.),2.2);vec4 rp=ripple(p);vec3 c;${frag} gl_FragColor=vec4(c,1.);}`}});
  m.material.uniforms.rip.value=rip;if(o.map)m.material.uniforms.map.value=o.map;m.rotation.x=-PI/2;m.position.y=y;const ob=m.onBeforeRender;m.onBeforeRender=function(...a){if((m.qs||1)>1&&(m.qc=(m.qc||0)+1)%m.qs!==1)return;const v=tiny.map(q=>q.visible);tiny.forEach(q=>q.visible=false);ob.apply(this,a);tiny.forEach((q,i)=>q.visible=v[i])};scene.add(m);return m};
 // 花瓣几何：n 瓣小花
 const flowerG=(n,hi,cup=.17,wd=.5,inner=[.9,.7,.82])=>{const p=[],c=[];for(let i=0;i<n;i++){const a=i/n*TAU,q=(r,o,y)=>[Math.cos(a+o)*r,y,Math.sin(a+o)*r],k=TAU/n*wd;const pt=hi?[q(.42,-k*.8,cup*.6),q(.82,-k*.82,cup),q(1,-k*.3,cup),q(1,k*.3,cup),q(.82,k*.82,cup),q(.42,k*.8,cup*.6)]:[q(.7,-k*.8,cup*.8),q(1,0,cup),q(.7,k*.8,cup*.8)];for(let j=0;j<pt.length-1;j++){p.push(0,0,0,...pt[j+1],...pt[j]);c.push(...inner,1,1,1,1,1,1)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();const m=g.attributes.normal;for(let i=0;i<m.count;i++)m.setXYZ(i,m.getX(i)*.4,1,m.getZ(i)*.4);g.normalizeNormals();return g};
 const up=V(0,1,0),smooth=g=>{const p=g.attributes.position,n=g.attributes.normal,q=V();for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i).normalize();const m=V(n.getX(i),n.getY(i),n.getZ(i)).multiplyScalar(.3).add(q).normalize();n.setXYZ(i,m.x,m.y,m.z)}return g};
 const puffG=(k=.07,d=3)=>{const g=new T.IcosahedronGeometry(1,d),p=g.attributes.position,q=V();for(let i=0;i<p.count;i++){q.fromBufferAttribute(p,i);const n=1+k*Math.sin(q.x*7)*Math.cos(q.y*6+q.z*5);p.setXYZ(i,q.x*n,q.y*n,q.z*n)}g.computeVertexNormals();return smooth(g)};
 const tube=(a,b,r0,r1,bend=.3,n=8)=>{const m=a.clone().lerp(b,.5).add(V(R(-bend,bend),R(0,bend*.5),R(-bend,bend))),cu=new T.CatmullRomCurve3([a,m,b]),g=new T.TubeGeometry(cu,n,1,7),p=g.attributes.position,q=V();for(let i=0;i<=n;i++){const c=cu.getPointAt(i/n),r=lerp(r0,r1,i/n);for(let j=0;j<=7;j++){const k=i*8+j;q.fromBufferAttribute(p,k).sub(c).multiplyScalar(r).add(c);p.setXYZ(k,q.x,q.y,q.z)}}g.computeVertexNormals();return g};
 const cover=(out,c,r,n,pal,sq,fs)=>{for(let i=0;i<n;i++){const a=R(0,TAU),h=R(-.35,1),s=Math.sqrt(Math.max(0,1-h*h)),d=V(Math.cos(a)*s,h,Math.sin(a)*s);out.push({p:V(c.x+d.x*r*R(.9,1.1),c.y+d.y*r*sq*R(.9,1.1),c.z+d.z*r*R(.9,1.1)),q:new T.Quaternion().setFromUnitVectors(up,d.clone().add(V(R(-.5,.5),.3,R(-.5,.5))).normalize()),s:fs*R(.7,1.35),c:pick(pal)})}};
 // 花树：树干 + 一团团花
 const tree=(o,x,y,z,s,pal,puffCols,dens=34,fs=.26)=>{const b=V(x,y-.2,z),t=V(x+R(-.5,.5)*s,y+2.5*s,z+R(-.5,.5)*s);o.trunk.push(tube(b,t,.26*s,.15*s,.35*s));const n=7;for(let i=0;i<=n;i++){const a=i/n*TAU+rnd(),l=i===n?.3:R(1.3,2.1),e=t.clone().add(V(Math.cos(a)*l*s,(i===n?2.3:R(.5,1.6))*s,Math.sin(a)*l*s));o.trunk.push(tube(t,e,.11*s,.035*s,.35*s));for(let k=0;k<2;k++){const c=e.clone().add(V(R(-.6,.6)*s,R(-.1,.6)*s,R(-.6,.6)*s)),r=R(.7,1.1)*s;if(puffCols)o.puff.push({p:c,s:V(r*.86,r*.7,r*.86),c:pick(puffCols)});cover(o.flower,c,r,Math.round(dens*r*r)+8,pal,.82,fs)}}};
 const wrap=(o)=>{let prev=0;return{scene,...o,drop,U,tick(dt,t,S,cam){U.t.value=t;for(const r of rip)r.z+=dt;scene.traverseVisible;o.sky&&o.sky.position.set(cam.position.x,0,cam.position.z);(o.mirrors||[]).forEach(m=>m.material.uniforms.t.value=t);if(o.wet&&!S.photo&&!S.fly){prev+=Math.hypot(S.vx,S.vz)*dt;if(prev>1.1&&o.wet(S.x,S.z)){prev=0;drop(S.x,S.z)}}o.step&&o.step(dt,t,S,cam)}}};
 // 飘浮的小东西
 const drift=(g,m,n,box_,spin=1,fall=[.25,.6])=>{const o=new T.InstancedMesh(g,m,n),D=Array.from({length:n},()=>[R(-box_[0],box_[0]),R(0,box_[1]),R(-box_[0],box_[0]),R(...fall),R(0,TAU),R(.7,1.4)]),d=new T.Object3D();o.frustumCulled=false;scene.add(o);tiny.push(o);return(dt,t,S)=>{D.forEach((p,i)=>{p[1]-=p[3]*dt;if(p[1]<-.3){p[1]=box_[1];p[0]=S.x+R(-box_[0],box_[0]);p[2]=S.z+R(-box_[0],box_[0])}if(p[1]>box_[1]+.5){p[1]=0;p[0]=S.x+R(-box_[0],box_[0]);p[2]=S.z+R(-box_[0],box_[0])}d.position.set(p[0]+Math.sin(t*.7+p[4])*.9,p[1],p[2]+Math.cos(t*.5+p[4])*.7);d.rotation.set(t*.9*spin+p[4],t*.6*spin+p[4]*2,t*.4*spin);d.scale.setScalar(p[5]);d.updateMatrix();o.setMatrixAt(i,d.matrix)});o.instanceMatrix.needsUpdate=true}};
 const petalG=(w=.13,h=.19)=>{const g=new T.PlaneGeometry(w,h,2,3),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/(h/2);p.setX(i,p.getX(i)*Math.sqrt(Math.max(.02,1-y*y*.92)));p.setZ(i,.03*y*y)}g.computeVertexNormals();return g};
 const text=async(s,sp,o={})=>{try{await document.fonts.load('700 120px "Noto Serif SC"',s)}catch(e){}return cv(o.w||1024,o.h||256,(g,w,h)=>{g.clearRect(0,0,w,h);if(o.bg){g.fillStyle=o.bg;g.fillRect(0,0,w,h)}g.fillStyle=o.c||'#333';if(o.sh){g.shadowColor=o.sh;g.shadowBlur=20}g.font=`700 ${o.px||190}px "Noto Serif TC","Noto Serif SC","Songti SC","STKaiti",serif`;g.textAlign='center';g.textBaseline='middle';[...s].forEach((c,i)=>g.fillText(c,w/2+(i-(s.length-1)/2)*sp,h/2+6))})};
 // 一段楼：从 p 到 q（从外面看是从左到右），带楼层线脚；返回窗户的位置
 const wing=(o,B_,S_)=>{const[px,pz]=o.p,[qx,qz]=o.q,L=Math.hypot(qx-px,qz-pz),tx=(qx-px)/L,tz=(qz-pz)/L,nx=-tz,nz=tx,ry=Math.atan2(-tz,tx),d=o.d,W=[];
  const seg=(Ls,l,h,dp,s0,y,off,uv=3)=>{const g=uvBox(new T.BoxGeometry(l,h,dp),s0,y,0,uv);g.rotateY(ry);g.translate(px+tx*s0+nx*(off-dp/2),y,pz+tz*s0+nz*(off-dp/2));Ls.push(g)};
  seg(B_,L,o.h,d,L/2,o.h/2,0,o.uv||3);const bandY=o.bands||[];for(const[y,h,k]of bandY)seg(S_,L+k*2,h,d+k*2,L/2,y,k,4);
  const side=(flip)=>{const n=o.n,sp=(L-(o.pad||1.2)*2)/n;for(let i=0;i<n;i++)for(const y of o.floors){const s0=(o.pad||1.2)+sp*(i+.5),e=flip?-d-.03:.03;W.push({p:V(px+tx*s0+nx*e,y,pz+tz*s0+nz*e),ry:flip?ry+PI:ry,i,y})}};side(false);if(o.back)side(true);
  if(o.solid!==false)obb((px+qx)/2-nx*d/2,(pz+qz)/2-nz*d/2,L+.4,d+.4,ry);return{W,L,ry,tx,tz,nx,nz,p0:[px,pz]}};
 // 窗套：上下石条
 const sills=(W,w,h,S_)=>{for(const q of W)for(const[y,k,t]of[[-h/2-.09,.24,.2],[h/2+.1,.24,.24]]){const g=new T.BoxGeometry(w+k*2,t,.24);uvBox(g,0,0,0,3);g.rotateY(q.ry);g.translate(q.p.x,q.p.y+y,q.p.z);S_.push(g)}};
 const lotus=(list,mat,core)=>{const A=[[9,1,.18],[8,.86,.62],[7,.66,1.15],[5,.42,1.7]];A.forEach(([n,s,c],k)=>inst(flowerG(n,true,c,.62,[.97,.86,.86]),mat,list.map(l=>({p:l.p,ry:(l.ry||0)+k*.35,s:l.s*s}))));if(core)inst(new T.SphereGeometry(.16,10,8),core,list.map(l=>({p:l.p.clone().setY(l.p.y+l.s*.3),s:l.s})))};
 // 碰撞：方块（可旋转）和圆
 const solid=[];const wall=(x0,x1,z0,z1)=>solid.push(['b',x0,x1,z0,z1]),post=(x,z,r)=>solid.push(['c',x,z,r]),obb=(cx,cz,w,d,ry)=>solid.push(['o',cx,cz,w/2,d/2,Math.cos(ry),Math.sin(ry)]);
 const hit=(x,z,m=.32)=>{for(const b of solid){if(b[0]==='b'){if(x>b[1]-m&&x<b[2]+m&&z>b[3]-m&&z<b[4]+m)return true}else if(b[0]==='c'){if(Math.hypot(x-b[1],z-b[2])<b[3]+m)return true}else{const X=x-b[1],Z=z-b[2],u=X*b[5]-Z*b[6],v=X*b[6]+Z*b[5];if(Math.abs(u)<b[3]+m&&Math.abs(v)<b[4]+m)return true}}return false};
 return{T,scene,U,rnd,R,lerp,clamp,ss,C,V,pick,PI,TAU,NOISE,cv,blot,brick,stone,tGlow,inj,M,glass,add,box,boxG,merge,inst,sky,env,light,glow,moon,mirror,rip,drop,tiny,flowerG,puffG,smooth,tube,cover,tree,wrap,drift,petalG,text,wall,post,obb,hit,up,wing,sills,lotus,uvBox};
};

// 花簇：把光滑的圆球树冠变成一朵朵挤在一起的小花，边缘也是毛茸茸的花瓣
window.BLOSSOM=(m,k=2.5)=>{m.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 bP,bN,bV;\n'+s.vertexShader.replace('#include <project_vertex>',`vec4 bq=vec4(transformed,1.);vec3 bn=vec3(normal);
 #ifdef USE_INSTANCING
 bq=instanceMatrix*bq;bn=mat3(instanceMatrix)*bn;
 #endif
 bP=(modelMatrix*bq).xyz;bN=normalize(mat3(modelMatrix)*bn);bV=normalize(cameraPosition-bP);
 #include <project_vertex>`);
 s.fragmentShader=`varying vec3 bP,bN,bV;float bh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 vec3 blo(vec2 p){vec2 i=floor(p),f=fract(p);vec3 b=vec3(9.,0.,9.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));float h=bh(i+g);vec2 d=g+vec2(h,bh(i+g+17.3))*.8+.1-f;float r=length(d),v=r/(.50+.17*cos(5.*(atan(d.y,d.x)+h*6.28)))+h*.12;if(v<b.x)b=vec3(v,h,r);}return b;}
`+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 {vec3 n=normalize(bN),a=abs(n);vec2 q=(a.y>.62?bP.xz:(a.x>a.z?bP.zy:bP.xy))*${k.toFixed(2)};vec3 f=blo(q);float pe=smoothstep(1.08,.86,f.x);if(pe<.5&&abs(dot(n,normalize(bV)))<.34)discard;
 vec3 c=diffuseColor.rgb;vec3 lit=mix(c,vec3(1.,.95,.97),.12+.50*f.y);lit*=.86+.22*smoothstep(.05,.42,f.z);lit=mix(vec3(1.,.86,.60),lit,smoothstep(.05,.11,f.z));float fd=smoothstep(8.,42.,length(cameraPosition-bP));diffuseColor.rgb=mix(mix(c*vec3(.60,.50,.62),c*vec3(.86,.80,.88),fd),lit,mix(pe,.35+.65*pe,fd));}`)};return m};
