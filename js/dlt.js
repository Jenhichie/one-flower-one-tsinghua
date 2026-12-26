// 大礼堂：水下玻璃世界。建筑是在 Blender 里照 AI 图重做的（dlt-hall.js），鲸鱼和水母的路线来自 动物移动轨迹.blend
window.WORLDS=window.WORLDS||{};
WORLDS.dlt={need:['dlt-animals','dlt-hall'],async build(T){
 const K=KIT(T,33),{scene,U,R,rnd,C,V,M,ss,lerp,clamp,pick,PI,TAU,box,boxG,merge,inst,add}=K;
 const GOLD='vec3(1.,.70,.46)';
 // 噪点、细亮线；RG 是折线状的水光
 const NZ=`float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=mix(ns(i.xy+f.xy+i.z*vec2(37.,17.)),ns(i.xy+f.xy+(i.z+1.)*vec2(37.,17.)),f.z);return a;}
  float f3(vec3 p){return n3(p)*.62+n3(p*2.1+7.)*.38;}
  float rg(vec2 p,float w){float a=ns(p)*.60+ns(p*2.07+vec2(3.1,8.7))*.28+ns(p*4.3+1.7)*.12;return clamp(1.-abs(a-.5)/w,0.,1.);}`;
 // 头顶：从水底往上看到的水面，细碎的蓝、白、粉、金
 const CEIL=`vec3 ceil_(vec3 n,float t,vec3 c){float r=length(n.xz)+1e-4;float e=log(1.+r/max(n.y,.012));vec2 q=n.xz/r*e*3.4;q*=vec2(.55,1.5);q+=vec2(ns(q*2.2+t*.10),ns(q*2.2-t*.08+9.))*.16;float up=smoothstep(.05,.34,n.y);
   float a=rg(q*3.6+t*.04,.12),b=rg(q*9.5-t*.07,.17),d=ns(q*2.2+4.);float pk=smoothstep(.42,.62,ns(q*.75+vec2(11.,t*.02)));float patch_=smoothstep(.30,.62,ns(q*.62+20.));
   c=mix(c,vec3(.0,.17,.60),up*(1.-smoothstep(.36,.62,d))*.55);c+=mix(vec3(.0,.42,.85),vec3(.66,.20,.80),pk)*pow(a,2.)*up*.42*patch_;c+=mix(vec3(.25,.80,1.),vec3(1.,.52,.42),pk)*pow(a,3.)*pow(b,1.5)*up*1.7*patch_;c+=mix(vec3(.1,.5,.9),vec3(.75,.35,.95),pk)*pow(b,3.)*up*.14;return c;}`;
 const sky=K.sky({hor:'#38b0f2',mid:'#0f97ec',top:'#0a6fd4',k1:.10,k2:.7,sun:[.45,.8,-.35],glow:'#3fc4ff',frag:`{c=ceil_(n,t,c);c+=vec3(1.,.70,.86)*exp(-abs(n.y-.002)*150.)*.75;c+=vec3(.35,.28,.55)*exp(-abs(n.y)*22.)*.35;}`});
 sky.material.fragmentShader=sky.material.fragmentShader.replace('varying vec3 d;uniform float t;','varying vec3 d;uniform float t;'+NZ+CEIL);
 scene.fog=new T.Fog('#2f9fe8',70,420);K.env([[0,'#c9f2ff'],[.2,'#62c0ee'],[.45,'#4f86e0'],[.52,'#f0b6d8'],[.6,'#4a6cd0'],[1,'#6a44c0']],.5);
 const sun=K.light('#c4d8ff','#a070d8',1.2,'#ffe6e0',1.7,[30,70,44],46);
 // 所有东西表面都有流动的水光
 const ca=(s=1,g=.55)=>`{vec3 aw=abs(WN);vec2 q=aw.y>.6?wp.xz:(aw.x>aw.z?wp.zy:wp.xy);vec2 dq=mat2(.8,.6,-.6,.8)*q;dq.x*=.42;float k=caus(dq*.95+vec2(0.,uT*.03),uT*${s.toFixed(1)});float k2=smoothstep(.25,.9,ns(q*.21+uT*.06));float gl=clamp(pow(min(k,1.),2.8)*(.12+1.3*k2),0.,1.)*(1.-smoothstep(1.15,1.9,k)*.85);col=min(col,vec3(1.15));col=pow(max(col,vec3(0.)),vec3(1.12))*1.04;col=mix(col,vec3(1.,.74,.50)*1.12,gl*${(g*1.1).toFixed(2)});col+=vec3(1.,.42,.62)*min(k,1.)*k2*.20*${g.toFixed(2)};col+=(bow(fr*1.3+wp.y*.03+q.x*.02)-.45)*.16*(.4+fr);col+=vec3(.55,.75,1.)*pow(fr,3.)*.4;}`;
 // ---------- 大礼堂：Blender 里做的模型 ----------
 const H=HALL,SC=H.sc,OZ=H.cy*SC;                              // 圆顶在正中间，正门朝 +z
 const b64=(s,Ty)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Ty(u.buffer)};
 const unq=q=>{const v=b64(q.v,Uint16Array),p=new Float32Array(v.length);for(let i=0;i<v.length;i++){const k=i%3;p[i]=q.lo[k]+v[i]/65535*(q.hi[k]-q.lo[k])}return p};
 const HV=`attribute vec4 nao;varying vec3 vP,vN,vL;varying float vA;void main(){vec4 q=vec4(position,1.);vec3 n=nao.xyz;
  #ifdef USE_INSTANCING
  q=instanceMatrix*q;
  #endif
  vL=q.xyz;vec4 w=modelMatrix*q;vP=w.xyz;vN=n;vA=nao.w;gl_Position=projectionMatrix*viewMatrix*w;}`;
 // kind: 0 石头 1 砖 2 后墙石 3 门 4 窗 5 铁花 6 瓦 7 珍珠 8 圆顶
 const HF=K.NOISE+NZ+CEIL+`varying vec3 vP,vN,vL;varying float vA;uniform float t;uniform vec3 fogC;
  vec3 envi(vec3 r){vec3 b=mix(vec3(.05,.26,.88),vec3(.01,.27,.90),smoothstep(-.25,.7,r.y));vec3 q=r*vec3(.62,.42,.62);b=mix(b,vec3(.92,.90,1.),smoothstep(.36,.74,n3(q*2.1+3.))*.95);b=mix(b,vec3(1.,.42,.70),smoothstep(.55,.85,n3(q*2.6+17.))*.7);b+=vec3(1.,.50,.18)*smoothstep(.66,.88,n3(q*3.1+31.))*.7;return b;}
  void main(){vec3 E=normalize(cameraPosition-vP),N=normalize(vN);if(dot(N,E)<0.)N=-N;vec3 p=vL;float nv=clamp(dot(N,E),0.,1.),fr=pow(1.-nv,3.);
   float iri=f3(p*.40),ir2=f3(p*.95+5.),sp=smoothstep(.46,.66,f3(p*1.15+9.)),mort=0.,met=.6,em=.05,kc=1.,rough=1.;vec3 c;
   vec2 uv=abs(N.x)>.6?vec2(p.z,p.y):vec2(p.x,p.y);float flat_=step(abs(N.y),.5);
   #if KIND==0
   c=mix(vec3(.40,.58,1.),vec3(.70,.60,1.),smoothstep(.36,.62,iri));c=mix(c,vec3(1.,.86,.80),smoothstep(.50,.72,ir2)*.8);met=.62;em=.10;kc=1.05;
   #elif KIND==1||KIND==2
    #if KIND==1
    vec2 bs=vec2(.46,.25);c=mix(vec3(.27,.16,.66),vec3(.62,.21,.56),smoothstep(.34,.64,iri));c=mix(c,vec3(.90,.33,.46),smoothstep(.50,.74,ir2)*.8);met=.16;em=.30;kc=1.15;
    #else
    vec2 bs=vec2(1.,.46);c=mix(vec3(.30,.44,.84),vec3(.52,.46,.84),smoothstep(.36,.64,iri));met=.4;em=.12;kc=.8;
    #endif
    vec2 g=uv/bs;g.x+=.5*mod(floor(g.y),2.);vec2 id=floor(g),f=fract(g);float v=h21(id);c*=.86+.28*v;vec2 dw=fwidth(g);vec2 e=min(f,1.-f)*bs;float px=max(dw.x*bs.x,dw.y*bs.y);float w=.011+px*.55;mort=(1.-smoothstep(w*.5,w,min(e.x,e.y)))*flat_*clamp(.011/px*1.6,.12,1.);
   #elif KIND==3
   c=mix(vec3(.005,.07,.34),vec3(.006,.17,.72),smoothstep(.3,.7,ir2));met=.32;em=.85;kc=.25;
   #elif KIND==4
   c=mix(vec3(.01,.11,.40),vec3(.02,.38,.86),smoothstep(.4,.65,f3(p*vec3(1.6,1.6,1.6)+vec3(0.,t*.1,0.))));met=.10;em=1.1;kc=.25;
   #elif KIND==5
   c=vec3(.26,.46,.90);met=.6;em=.12;kc=.2;
   #elif KIND==6
   c=mix(vec3(.60,.17,.34),vec3(.95,.36,.28),smoothstep(.4,.65,ir2));met=.14;em=.24;kc=.9;
   #elif KIND==7
   c=vec3(.88,.80,1.);met=.7;em=.18;kc=.4;
   #else
   {float w=rg(p.xz*.55+t*.03,.10);c=mix(vec3(.02,.22,.52),vec3(.08,.56,.66),smoothstep(15.,23.,p.y));c+=vec3(.35,.80,.95)*pow(w,3.)*.45;}met=.30;em=.42;kc=.5;
   #endif
   vec3 L=normalize(vec3(.55,.72,.55));float dl=max(dot(N,L),0.);float va=clamp(vA,0.,1.);float ao=pow(va+.001,1.35);
   vec3 amb=mix(vec3(.26,.24,.78),vec3(.42,.62,1.),N.y*.5+.5);vec3 dif=c*(amb*(.12+.60*ao)+vec3(1.,.86,.78)*dl*.42*smoothstep(.15,.6,va));
   vec3 R=reflect(-E,N);vec3 rf=envi(R)*mix(.38,1.08,ao);vec3 col=mix(dif,rf*mix(vec3(1.),c*1.15+.12,.62),met*.72+fr*.25);col+=rf*fr*.20+c*em*.7;
   // 金粉色水光：斜着的长光带
   vec2 u=abs(N.y)>.6?vec2(p.x,p.z*1.3+p.y):vec2(uv.x+(abs(N.x)>.6?p.x:p.z)*.8,uv.y);u.x+=(ns(u*.35+t*.05)-.5)*.8;vec2 a=mat2(.809,-.588,.588,.809)*u,b=mat2(.88,.47,-.47,.88)*u;float up=N.y*.25+.75;
   #if KIND==1||KIND==2
   float r1=rg(vec2(a.x*.085,a.y*.55)+vec2(t*.012,3.),.085),r2=rg(vec2(b.x*.10,b.y*.50)+vec2(9.,t*.01),.05);
   #else
   float r1=rg(vec2(a.x*.16,a.y*.95)+vec2(t*.015,3.),.085),r2=rg(vec2(b.x*.16,b.y*.85)+vec2(9.,t*.012),.05);
   #endif
   float pt=smoothstep(.28,.62,f3(p*.55+vec3(0.,t*.03,0.)));float k=max(r1*(.40+.75*pt),r2*pt*.85)*(.72+.5*ns(u*3.));k=clamp(k,0.,1.);float halo=pow(k,1.7)*up*kc,core=pow(k,6.)*up*kc;
   col=mix(col,vec3(1.,.26,.30),clamp(halo*.55,0.,.8));col=mix(col,vec3(1.,.52,.20),clamp(core*1.2,0.,.92));col+=vec3(1.,.62,.30)*pow(k,14.)*kc*.55;
   #if KIND==1
   col+=vec3(1.,.42,.36)*mort*(.14+.42*sp+.9*halo);
   #elif KIND==2
   col+=vec3(1.,.72,.66)*mort*(.05+.16*sp+.4*halo);
   #endif
   float D=length(cameraPosition-vP);col=mix(col,fogC,smoothstep(70.,420.,D));gl_FragColor=vec4(col,1.);}`;
 const hm=k=>new T.ShaderMaterial({vertexShader:HV,fragmentShader:HF,defines:{KIND:k},uniforms:{t:U.t,fogC:{value:C('#2f9fe8')}},side:T.DoubleSide}),KIN={stone:0,brick:1,ash:2,door:3,win:4,iron:5,tile:6,pearl:7,dome:8},MK={};
 const PL={main:[0],col:H.XC,bay:[-H.DX,0,H.DX]},hall=new T.Group();hall.scale.setScalar(SC);hall.position.z=OZ;scene.add(hall);
 for(const k in H.p){const[pt,mt]=k.split('|'),q=H.p[k],g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(unq(q),3));g.setAttribute('nao',new T.BufferAttribute(b64(q.n,Int8Array),4,true));g.setIndex(new T.BufferAttribute(b64(q.i,q.w===2?Uint16Array:Uint32Array),1));const m=MK[mt]||(MK[mt]=hm(KIN[mt])),L=PL[pt];let o;if(L.length===1)o=new T.Mesh(g,m);else{o=new T.InstancedMesh(g,m,L.length);const M4=new T.Matrix4();L.forEach((x,i)=>o.setMatrixAt(i,M4.makeTranslation(x,0,0)));o.frustumCulled=false}hall.add(o)}
 // 每条边都有一丝亮光
 const mL=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:U.t},vertexShader:`varying vec3 vP,vL;void main(){vec4 q=vec4(position,1.);vL=position;vec4 w=modelMatrix*q;vP=w.xyz;vec4 v=viewMatrix*w;v.xyz*=.9988;gl_Position=projectionMatrix*v;}`,
  fragmentShader:K.NOISE+NZ+`varying vec3 vP,vL;uniform float t;void main(){float D=length(cameraPosition-vP);float s=smoothstep(.42,.66,f3(vL*1.1+vec3(0.,t*.05,0.)));vec3 c=mix(vec3(.42,.55,1.),vec3(1.,.58,.36),s);gl_FragColor=vec4(c*(.34+.75*s)*clamp(28./D,.12,1.)*1.15,1.);}`});
 for(const k in H.l){const p=unq(H.l[k]);for(const x of PL[k]){const g=new T.BufferGeometry(),q=p.slice();for(let i=0;i<q.length;i+=3)q[i]+=x;g.setAttribute('position',new T.BufferAttribute(q,3));const o=new T.LineSegments(g,mL);hall.add(o);K.tiny.push(o)}}
 for(const s of[-1,1])K.glow(s*(H.lx+.75)*SC,(H.F+.56+2.66)*SC,OZ+(-H.sy+.25)*SC,3.4,'#ffd9c0',.42);
 // 走不进去的地方
 {const w=(a,b,y0,y1)=>K.wall(a*SC,b*SC,OZ-y1*SC,OZ-y0*SC);w(-H.gx-.1,H.gx+.1,H.PW-.02,H.yb+.4);w(-H.ax-.4,H.ax+.4,H.cy-H.ah-.4,H.cy+H.ah+.4);w(-H.WX-.2,-H.XC[3]-.35,.2,9);w(H.XC[3]+.35,H.WX+.2,.2,9);for(const x of H.XC)K.post(x*SC,OZ,.82*SC);for(const s of[-1,1]){const a=s*H.lx,b=s*(H.lx+1.55);w(Math.min(a,b),Math.max(a,b),H.sy-.42*H.ns-.6,3)}w(-H.lx-1.5,-H.WX,-1.2,4);w(H.WX,H.lx+1.5,-1.2,4)}
 // ---------- 水面地板 ----------
 const wf=K.mirror(520,520,0,`float fl=1./(1.+dist*.02);vec2 g=vec2(ns(p*.9+t*.25)-.5,ns(p*1.2-t*.2+7.)-.5)*.55+vec2(ns(p*3.1+t*.5)-.5,ns(p*3.4-t*.4)-.5)*.22+rp.xy;vec3 r=refl(g,.010*fl);
  vec3 deep=mix(vec3(.005,.10,.46),vec3(.02,.24,.66),smoothstep(.3,.7,fbm(p*.045+2.)));float F=.20+.62*fr;c=mix(deep,r*vec3(.86,.95,1.),F);
  float zone=smoothstep(.52,.74,fbm(p*vec2(.055,.045)+vec2(t*.01,3.)));vec2 q=p+vec2(ns(p*.5+t*.2),ns(p*.5-t*.17+4.))*1.4;float da=ns(q*vec2(.8,2.1)+vec2(0.,t*.3))*.55+ns(q*vec2(1.9,4.6)-t*.35)*.45;float dz=zone*smoothstep(.54,.78,da);
  c+=mix(vec3(.62,.22,.92),vec3(1.,.40,.34),smoothstep(.4,.6,ns(p*.05+9.)))*dz*.26;c+=vec3(1.,.56,.30)*pow(dz,4.)*.75;
  float w=pow(caus(p*vec2(.34,.5),t*.7),2.)*smoothstep(.45,.75,ns(p*.07-t*.02));c+=mix(vec3(.10,.70,1.),vec3(.85,.45,1.),smoothstep(.45,.6,ns(p*.04)))*w*.42*fl;
  c+=vec3(1.,.8,.9)*rp.z*.7;c=mix(c,vec3(.05,.42,.82),smoothstep(90.,270.,dist)*.8);c+=vec3(1.,.60,.72)*smoothstep(170.,262.,dist)*.35;`,{res:1536});
 // 光束
 const shafts=[];{const t=K.cv(64,256,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(255,255,255,.9)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-in';const k=g.createLinearGradient(0,0,w,0);k.addColorStop(0,'rgba(0,0,0,0)');k.addColorStop(.5,'#000');k.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=k;g.fillRect(0,0,w,h)});
  for(let i=0;i<20;i++){const m=new T.Mesh(new T.PlaneGeometry(R(3,10),R(75,100)),new T.MeshBasicMaterial({map:t,color:pick(['#4fe6ff','#5fd8ff','#8fe8ff']),transparent:true,opacity:.2,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false}));const a=R(0,TAU),r=R(24,85);m.position.set(Math.cos(a)*r+14,40,Math.sin(a)*r-10);m.rotation.set(0,Math.atan2(-m.position.x,-m.position.z),.42);scene.add(m);m.userData.k=R(0,9);shafts.push(m);K.tiny.push(m)}}
 // 玻璃水珠
 const mBub=K.glass({color:'#dff4ff',lo:.10,hi:.85,pw:2.2,iridescence:1},`col+=(bow(fr*1.6+wp.y*.12)-.3)*fr*.7;col+=${GOLD}*caus(wp.xy*.5+wp.z*.2,uT)*.4;`),bub=[];
 [[20,31,1.3],[-15,33,1.1],[-20,20,2.8],[24,12,1.5],[8,38,.8],[-7,42,1.0],[21,-14,2],[-24,-10,1.6],[11,-34,1.4]].forEach(a=>{const o=add(new T.SphereGeometry(a[2],48,32),mBub,a[0],a[2]*.93,a[1],false);o.userData={r:a[2],k:R(0,6)};bub.push(o);K.post(a[0],a[1],a[2]*.6)});
 // 卷起的玻璃浪
 const mWave=K.glass({color:'#cdb4ff',lo:.30,hi:.65,pw:1.6,iridescence:1,emissive:'#5a4ad0',emissiveIntensity:.25},`float st=ns(vec2(wp.y*1.1+ns(wp.xz*.12)*5.,(wp.x+wp.z)*.05));float s2=ns(vec2(wp.y*3.4+ns(wp.xz*.12)*9.,(wp.x+wp.z)*.09));vec3 sk=mix(vec3(.16,.30,.95),vec3(.72,.34,.95),smoothstep(.3,.7,st));sk=mix(sk,vec3(1.,.72,.95),smoothstep(.56,.80,s2)*.6);col=mix(col,sk,.72);col+=vec3(1.,.55,.30)*smoothstep(.70,.86,s2)*smoothstep(.45,.7,ns(wp.xz*.15+uT*.05))*.8;al*=.9;`);
 for(const[x,z,ry,s]of[[-46,-22,.5,1],[50,-30,3.5,1.1],[-30,-52,1.2,.95]]){const g=new T.PlaneGeometry(1,1,70,40),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)+.5,v=p.getY(i)+.5,w=Math.pow(1-u,.8)*(6+5*Math.sin(u*PI))+.35,a=u*5.2-.2,r=9*(1-u*.78)+.6;const X=Math.pow(u,1.7)*21,Y=Math.sin(Math.min(1,u/.72)*PI/2)*13.5;const q=clamp((u-.72)/.28,0,1),sp=q*q*PI*2.3,rr=2.6*(1-q*.75);p.setXYZ(i,X+(q?Math.sin(sp)*rr:0)-(q*5),Y-(q?(1-Math.cos(sp))*rr:0),(v-.5)*w+Math.sin(v*PI)*1.6*(1-u))}g.computeVertexNormals();const o=add(g,mWave,x,-.4,z,false);o.rotation.y=ry;o.scale.setScalar(s)}
 for(let i=0;i<9;i++){const a=i/9*TAU+.2,g=new T.PlaneGeometry(R(90,130),R(12,24),60,12),p=g.attributes.position,k=R(0,9);for(let j=0;j<p.count;j++){const x=p.getX(j),y=p.getY(j);p.setY(j,(y+12)*(.35+.65*Math.pow(.5+.5*Math.sin(x*.06+k),1.5)));p.setZ(j,Math.sin(x*.1+k+y*.12)*5)}g.computeVertexNormals();const o=add(g,mWave,Math.cos(a)*170,-1,Math.sin(a)*170,false);o.lookAt(0,-1,0)}
 // ---------- 鲸鱼和水母 ----------
 const A=ANIMALS,dec=(s,Ty)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Ty(u.buffer)};
 const geo=m=>{const v=dec(m.v,Uint16Array),f=dec(m.f,Uint16Array),p=new Float32Array(v.length);for(let i=0;i<v.length;i++){const k=i%3;p[i]=m.lo[k]+v[i]/65535*(m.hi[k]-m.lo[k])}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(new T.BufferAttribute(f,1));g.computeVertexNormals();return g};
 const PP=dec(A.p,Int16Array),QQ=dec(A.q,Int16Array),NF=A.n;const qa=new T.Quaternion(),qb=new T.Quaternion(),pt=(i,f,o)=>{f=((f%NF)+NF)%NF;const k=(i*NF+f)*3;return o.set(PP[k]/100,PP[k+1]/100,PP[k+2]/100)},qt=(i,f,o)=>{const k=(i*NF+f%NF)*4;return o.set(QQ[k]/32000,QQ[k+1]/32000,QQ[k+2]/32000,QQ[k+3]/32000).normalize()},P0=V(),P1=V(),P2=V(),P3=V();
 const track=(i,t,pos,quat)=>{t=((t%NF)+NF)%NF;const f=Math.floor(t),u=t-f;pt(i,f-1,P0);pt(i,f,P1);pt(i,f+1,P2);pt(i,f+2,P3);const u2=u*u,u3=u2*u;for(const k of['x','y','z'])pos[k]=.5*(2*P1[k]+(P2[k]-P0[k])*u+(2*P0[k]-5*P1[k]+4*P2[k]-P3[k])*u2+(3*P1[k]-P0[k]-3*P2[k]+P3[k])*u3);qt(i,f,qa);qt(i,f+1,qb);quat.copy(qa).slerp(qb,u)};
 const hd=Math.sign(A.shL[0][3])||1;                          // 头在哪一边
 const pearl=v=>K.inj(new T.MeshPhysicalMaterial({color:'#d9cdf6',roughness:.22,clearcoat:.8,iridescence:1,iridescenceIOR:1.5,emissive:'#5b62c0',emissiveIntensity:.30,side:T.DoubleSide,fog:false}),`{vec2 q=wp.xy*.09+wp.zz*vec2(.07,.05);col+=vec3(1.,.68,.62)*(caus(q,uT*.8)*.75+caus(q*2.3+3.,uT)*.35);col+=(bow(fr*1.2+ns(wp.xz*.05)*1.3)-.4)*.34;col+=vec3(.6,.8,1.)*pow(fr,2.5)*.55;col=mix(col,vec3(.45,.70,.95),.16);}`,{vert:v});
 const whale=new T.Group();whale.scale.setScalar(A.scale[0]);const wave=`{float d=max(0.,${hd>0?'1.8-':''}transformed.x${hd>0?'':'+1.8'});transformed.y+=sin(uT*1.05-d*.55)*d*d*.018;}`;whale.add(new T.Mesh(geo(A.whale),pearl(wave)));
 const fins=['L','R'].map(k=>{const g=new T.Group(),m=new T.Matrix4().set(...A['sh'+k].flat());g.matrix.copy(m);g.matrix.decompose(g.position,g.quaternion,g.scale);const h=new T.Group();h.add(new T.Mesh(geo(A['fin'+k]),pearl('')));g.add(h);whale.add(g);return h});scene.add(whale);whale.traverse(o=>o.frustumCulled=false);
 const jg=geo(A.jelly),jm=K.inj(new T.MeshPhysicalMaterial({color:'#dcd0ff',roughness:.15,iridescence:1,iridescenceIOR:1.4,transparent:true,depthWrite:true,side:T.DoubleSide,emissive:'#7a78f0',emissiveIntensity:.45}),`al=clamp(.38+pow(fr,1.5)*.75,0.,1.);col+=(bow(fr*1.1+wp.y*.10+ph2*.3)-.35)*.4;col+=vec3(.75,.85,1.)*pow(fr,2.)*.5;`.replace('ph2','vWP.x*.02'),{vert:`{float pu=sin(uT*1.9+ph*3.);float bell=smoothstep(-.12,.02,transformed.y);transformed.xz*=1.+pu*.10*bell;transformed.y+=pu*.018*bell;float tr=max(0.,-transformed.y);transformed.x+=sin(uT*1.2+ph*2.+transformed.y*9.)*tr*.10;transformed.z+=cos(uT*1.0+ph+transformed.y*8.)*tr*.08;}`});
 const jel=new T.InstancedMesh(jg,jm,34);jel.frustumCulled=false;scene.add(jel);const jl=[];for(let i=0;i<8;i++)jl.push(K.glow(0,0,0,9,'#b8a8ff',.22));
 const J=new T.Object3D(),wp=V(),wq=new T.Quaternion();
 const up=K.drift(new T.SphereGeometry(.07,12,8),K.glass({color:'#eaffff',lo:.25,hi:.75}),120,[26,14],0,[-1.3,-.5]);
 let ws=9,bs=3;
 const y0=OZ-H.sy*SC,st=.42*SC,wx=H.lx*SC-.3;                    // 台阶从 y0 往前一级级下去
 const onS=(x,z)=>Math.abs(x)<wx&&z>OZ-H.PW*SC-.2&&z<y0+st*H.ns;
 const height=(x,z)=>{if(Math.hypot(x,z)>70)return null;if(K.hit(x,z))return null;if(onS(x,z))return clamp(1-(z-y0)/(st*H.ns),0,1)*H.F*SC;return 0};
 return K.wrap({sky,height,mirrors:[wf],amb:'under',bloom:[.26,.55,.86],spawn:[-9,45,-.20,.13],tint:'#dff0ff',foot:(x,z)=>onS(x,z)?'pearl':'water',wet:(x,z)=>!onS(x,z),
  step(dt,t,S,cam){up(dt,t,S);
   track(0,t,wp,wq);{const r=Math.hypot(wp.x,wp.z)+.01,f=(r+8)/r;whale.position.set(wp.x*f,wp.y,wp.z*f)}whale.quaternion.copy(wq);fins.forEach((f,i)=>f.rotation.x=Math.sin(t*1.05+.6)*.16*(i?-1:1));
   for(let i=0;i<34;i++){track(i+1,t,J.position,J.quaternion);{const p=J.position,r=Math.hypot(p.x,p.z)+.01,f=(r*1.15+13)/r;p.x*=f;p.z*=f;if(p.z>20&&Math.abs(p.x)<24)p.x+=(p.x<0?-1:1)*(24-Math.abs(p.x))*.8}J.scale.setScalar(A.scale[i+1]);J.updateMatrix();jel.setMatrixAt(i,J.matrix);const k=[0,5,8,13,16,21,25,30].indexOf(i);if(k>=0)jl[k].position.copy(J.position)}jel.instanceMatrix.needsUpdate=true;
   shafts.forEach(m=>m.material.opacity=.26+.24*(.5+.5*Math.sin(t*.35+m.userData.k)));bub.forEach(o=>{o.position.y=o.userData.r*.93+Math.sin(t*.7+o.userData.k)*.05;if(Math.random()<dt*.12)K.drop(o.position.x,o.position.z)});
   SND.place(0,0,t);ws-=dt;if(ws<0){ws=R(18,30);SND.whale()}bs-=dt;if(bs<0){bs=R(5,11);SND.bubble()}},A,track})
}};
