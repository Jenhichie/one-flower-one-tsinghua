// 清华学堂：漂在星空里的灰砖楼，彩虹光线顺着砖缝流动
window.WORLDS=window.WORLDS||{};
WORLDS.qhxt={need:['hallkit','qhxt-hall'],async build(T){
 const K=KIT(T,77),{scene,U,R,rnd,C,V,M,ss,lerp,clamp,pick,PI,TAU,box,boxG,merge,inst,add}=K;
 const sky=K.sky({hor:'#121230',mid:'#05060f',top:'#010205',k1:.10,k2:.5,sun:[0,1,0],stars:.05,frag:`{float b=exp(-abs(n.y)*20.);c+=vec3(.14,.11,.34)*b*.42;float a=atan(n.x,-n.z);float nb=fbm(vec2(a*2.2,n.y*5.)+3.)*fbm(vec2(a*5.,n.y*9.));c+=vec3(.20,.12,.42)*nb*.16*smoothstep(0.,.3,h);}`});
 scene.fog=new T.Fog('#0b0c22',60,420);K.env([[0,'#0a0c22'],[.4,'#2a2a66'],[.5,'#8a7bd0'],[.56,'#2a2050'],[1,'#05060f']],.5);K.light('#4a55a0','#1c1436',.5,'#d3d6ff',.5,[-26,48,52],46);
 // 楼身上的光：正中暖黄、粉、白，往两边变成蓝、紫、青
 const GL=`vec3 glow_(vec3 p,float t){float fr=smoothstep(-6.,-.5,p.z);float cen=exp(-pow(abs(p.x)/5.2,2.))*fr;float a=f3(p*.23+vec3(0.,0.,t*.03)),b=f3(p*.31+19.),d=f3(p*.17+41.);vec3 w=mix(vec3(.10,.20,.95),vec3(.52,.16,1.),smoothstep(.36,.62,a));w=mix(w,vec3(.05,.72,.78),smoothstep(.50,.66,b)*.85);w=mix(w,vec3(.95,.28,.62),smoothstep(.58,.72,d)*.8);w=mix(w,vec3(1.,.62,.18),smoothstep(.62,.74,a)*.75);
  vec3 c=mix(vec3(1.,.62,.16),vec3(1.,.42,.44),smoothstep(4.5,10.,p.y+abs(p.x)*.8));c=mix(c,vec3(.92,.70,.86),smoothstep(8.5,12.5,p.y));vec3 o=mix(w,c,cen);float l=dot(o,vec3(.30,.55,.15));return mix(vec3(l)*vec3(1.,1.,1.02),o,mix(.64,.80,cen))*mix(.80,1.,cen);}`;
 const LN=()=>`{vec3 q=wp;vec3 g=glow_(q,uT);col*=.35;col+=diffuseColor.rgb*g*(.55+.5*fbm(wp.xz*.4+wp.y));vec2 u=vec2(wp.x+wp.z*.8,wp.y*1.6);float r=rg(u*.32+uT*.02,.03);col+=g*pow(r,2.)*.9;}`;
 const HN=`float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(ns(i.xy+f.xy+i.z*vec2(37.,17.)),ns(i.xy+f.xy+(i.z+1.)*vec2(37.,17.)),f.z);}float f3(vec3 p){return n3(p)*.62+n3(p*2.1+7.)*.38;}float rg(vec2 p,float w){float a=ns(p)*.60+ns(p*2.07+vec2(3.1,8.7))*.28+ns(p*4.3+1.7)*.12;return clamp(1.-abs(a-.5)/w,0.,1.);}`+GL;
 const inj2=(m,f)=>{K.inj(m,f);const o=m.onBeforeCompile;m.onBeforeCompile=(a,b)=>{o(a,b);a.fragmentShader=a.fragmentShader.replace('void main() {',HN+'void main() {')};return m};
 const mE=inj2(new T.MeshBasicMaterial({color:'#fff'}),`col=glow_(wp,uT)*1.3;`);
 const tR=K.cv(256,256,(g,w,h)=>{g.fillStyle='#4a1c34';g.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=-1;i<8;i++){const x=i*32+(j%2)*16,y=j*32,q=g.createLinearGradient(x,0,x+32,0);q.addColorStop(0,'#5c2440');q.addColorStop(.5,pick(['#a8455c','#94405e','#b8545a']));q.addColorStop(1,'#5c2440');g.fillStyle=q;g.beginPath();g.moveTo(x+1,y);g.lineTo(x+31,y);g.lineTo(x+31,y+22);g.quadraticCurveTo(x+16,y+38,x+1,y+22);g.fill()}},1,1),mR=inj2(M({map:tR,roughness:.5,side:T.DoubleSide}),`col*=.8;col+=diffuseColor.rgb*glow_(wp,uT)*1.5;{float q=wp.x*.16+wp.z*.19;float l=pow(.50001+.5*sin(q*2.+wp.y*1.2+uT*.25),7.);col+=bow(q*.16+uT*.03)*l*.42;col+=vec3(.95,.35,.45)*.10;}`);
 const Bk=[],St=[],Ed=[],Rf=[],FL=[3.1,7.3],bands=[[.5,1.0,.16],[1.1,.16,.24],[5.2,.3,.14],[9.55,.3,.18],[10,.36,.42],[10.3,.22,.62]];
 const w=o=>K.wing({d:9,h:10.2,floors:FL,bands:[],back:true,...o},[],[]),WG=[w({p:[-27,-11],q:[-4.4,-.8],n:8}),w({p:[4.4,-.8],q:[25,-11],n:7}),w({p:[-29.5,-46],q:[-29.5,-12.5],n:11}),w({p:[27.5,-12.5],q:[27.5,-46],n:11})];
 // 一间间窗沿着楼排开，正面靠门楼的地方各有一座带斜角的小亭
 const UW=QHXT.UW,PL_={main:[new T.Matrix4().makeTranslation(0,0,1.25)],unit:[],par:[],pav:[]},WN=[];const mat=(q,s0,off,back)=>{const a=back?-1:1,m=new T.Matrix4().makeBasis(V(q.tx*a,0,q.tz*a),V(0,1,0),V(q.nx*a,0,q.nz*a));m.setPosition(q.p0[0]+q.tx*s0+q.nx*off,0,q.p0[1]+q.tz*s0+q.nz*off);return m};
 WG.forEach((q,i)=>{const front=i<2;let a=0,n=Math.floor(q.L/UW);if(i===0){n=9;PL_.pav.push(mat(q,n*UW,0))}if(i===1){n=8;a=q.L-n*UW;PL_.pav.push(mat(q,a-3.8,0))}if(!front)a=(q.L-n*UW)/2;for(let k=0;k<n;k++){const m=mat(q,a+k*UW,0);PL_.unit.push(m);WN.push([m,front?.03:.12]);if(front)PL_.par.push(m)}const nb=Math.floor(q.L/UW),ab=(q.L-nb*UW)/2;for(let k=0;k<nb;k++){const m=mat(q,q.L-ab-k*UW,-9,true);PL_.unit.push(m);WN.push([m,.12])}const g=boxG(q.L+(front?0:.3),10.2,8.1,q.L/2,5.1,-4.5,3);g.applyMatrix4(mat(q,0,0));Bk.push(g)});
 const HB=`vec3 g=glow_(p,t);float cen=exp(-pow(abs(p.x)/5.2,2.))*smoothstep(-6.,-.5,p.z);float ao=pow(va+.001,.8);vec2 uv=abs(N.x)>.6?vec2(p.z,p.y):vec2(p.x+p.z*.4,p.y);vec3 c;float I=.5,em=.0,sh=.35;
  #if KIND==0
  c=mix(vec3(.34,.37,.50),vec3(.62,.58,.62),cen);I=mix(.95,.72,cen);
  #elif KIND==1
  c=vec3(.17,.18,.27);I=1.05;{vec2 b=uv/vec2(.52,.20);b.x+=.5*mod(floor(b.y),2.);vec2 f=fract(b);float v=h21(floor(b));c*=.75+.5*v;vec2 e=min(f,1.-f)*vec2(.52,.20);float px=max(fwidth(uv.x),fwidth(uv.y));c*=mix(1.,.62,(1.-smoothstep(.006,.014+px,min(e.x,e.y)))*clamp(.02/px,0.,1.));}
  #elif KIND==2
  c=vec3(.66,.58,.58);I=.72;
  #elif KIND==3
  c=vec3(.10,.035,.025);I=.7;sh=.8;
  #elif KIND==4
  c=vec3(.012,.016,.04);I=.6;sh=1.;
  #elif KIND==5
  c=vec3(.07,.06,.10);I=.8;
  #elif KIND==6
  {vec2 b=vec2(p.x+p.z,p.y*1.6)/vec2(.42,.40);b.x+=.5*mod(floor(b.y),2.);vec2 f=fract(b);c=mix(vec3(.42,.06,.10),vec3(.80,.20,.20),f.y*(1.-pow(abs(f.x-.5)*2.,3.)));}I=1.;em=.10;
  #elif KIND==7
  c=vec3(1.,.95,.98);I=1.1;
  #else
  c=vec3(1.,.72,.34);I=.2;em=2.6;
  #endif
  float n1=f3(p*.5+7.);vec3 lamp=vec3(1.,.60,.20)*(exp(-length(p-vec3(0.,2.6,3.2))*.42)*1.25+exp(-length(p-vec3(-1.98,3.6,1.7))*1.5)*.5+exp(-length(p-vec3(1.98,3.6,1.7))*1.5)*.5);
  col=c*(vec3(.10,.12,.22)*ao+g*I*(.30+.95*smoothstep(.30,.72,n1))*(.25+.75*ao)+lamp*(.2+.8*ao)+vec3(.75,.62,.80)*cen*.10*ao);
  vec3 R=reflect(-E,N);col+=g*sh*pow(1.-nv,3.)*.5+mix(g,vec3(.7,.8,1.),.4)*sh*pow(clamp(f3(R*2.2+3.)*1.7-.55,0.,1.),2.)*.28*(.3+.7*ao);
  vec2 u=vec2(uv.x,uv.y*1.25);u=mat2(.86,.5,-.5,.86)*u;u.x*=.45;u+=vec2(ns(u*.35+t*.03),ns(u*.35+9.))*.7;float r1=rg(u*.30+t*.012,.022),r2=rg(u*.75+7.-t*.01,.030);float pt=smoothstep(.34,.62,f3(p*.21+60.));vec3 hu=mix(g,bow(uv.x*.05+uv.y*.09+t*.02),.28);
  #if KIND<=2
  col+=hu*(pow(r1,1.5)*.95+pow(r2,2.)*.55)*pt*(.35+.65*ao);
  #endif
  col+=c*em;`;
 HALLKIT(K,T,QHXT,{vars:GL,body:HB,place:PL_,kinds:{stone:0,brick:1,ash:2,door:3,win:4,iron:5,tile:6,pearl:7,lamp:8},line:`vec3 g=glow_(p,t);float cen=exp(-pow(abs(p.x)/5.2,2.))*smoothstep(-6.,-.5,p.z);float s=smoothstep(.34,.66,f3(p*.45+vec3(0.,t*.06,0.)));col=mix(g,vec3(1.,.93,.90),.22+.2*cen)*(.20+.95*s)*clamp(30./D,.12,1.)*mix(.62,.55,cen);`});
 // 有几扇窗亮着灯
 {const L=[];WN.forEach(([m,pr])=>{for(const y of[3.15,7.35])if(rnd()<pr)L.push(m.clone().multiply(new T.Matrix4().makeTranslation(1.1,y,-.385)))});const g=new T.PlaneGeometry(1.06,2.34),mL=new T.ShaderMaterial({vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){float d=length((u-vec2(.5,.35))*vec2(.9,1.));gl_FragColor=vec4(mix(vec3(1.9,.95,.32),vec3(.75,.20,.05),smoothstep(0.,.75,d)),1.);}'}),o=new T.InstancedMesh(g,mL,L.length);L.forEach((m,i)=>{o.setMatrixAt(i,m);const p=V().setFromMatrixPosition(m);if(i%2)K.glow(p.x,p.y,p.z,3.2,'#ff9040',.22)});o.frustumCulled=false;scene.add(o)}
 // 发光的边线、转角石
 const line=(a,b,r=.035)=>{const d=b.clone().sub(a),l=d.length(),g=new T.CylinderGeometry(r,r,l,6);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(K.up,d.normalize()));g.translate(...a.clone().add(b).multiplyScalar(.5));Ed.push(g)};
 for(const q of WG){const P=(s,o,y)=>V(q.p0[0]+q.tx*s+q.nx*o,y,q.p0[1]+q.tz*s+q.nz*o);
  // 坡屋顶
  const e=.75,y0=10.42,y1=13,L0=-e,L1=q.L+e,md=-4.5,r0=L0+(q.hipA?4.8:0),r1=L1-(q.hipB?4.8:0),A=P(L0,e,y0),B=P(L1,e,y0),C1=P(L1,-9-e,y0),D=P(L0,-9-e,y0),E=P(r0,md,y1),F=P(r1,md,y1);const face=(...v)=>{const g=new T.BufferGeometry(),p=[],u=[],t=v[1].clone().sub(v[0]).normalize(),n=v[1].clone().sub(v[0]).cross(v[v.length-1].clone().sub(v[0])).normalize(),b=n.clone().cross(t);const ix=v.length===4?[0,1,2,0,2,3]:[0,1,2];for(const i of ix){p.push(...v[i]);const d=v[i].clone().sub(v[0]);u.push(d.dot(t)/2.4,d.dot(b)/2.4)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.computeVertexNormals();Rf.push(g)};face(A,B,F,E);face(C1,D,E,F);face(B,C1,F);face(D,A,E);line(E,F,.06);for(const[a,b]of[[A,E],[D,E],[B,F],[C1,F]])line(a,b,.045)}
 // ---------- 正中的门楼 ----------
 K.wall(-4.9,4.9,-8.7,1.55);K.wall(-1.5,1.5,-9.2,-8);K.obb(-6.3,-1.2,3.6,3.2,-.42);K.obb(6.3,-1.2,3.6,3.2,.42);
 const tSign=await K.text('堂學華清',235,{c:'#1d1420',px:150,w:1024,h:200});add(new T.PlaneGeometry(4.9,.96),new T.MeshBasicMaterial({map:tSign,transparent:true}),0,10.22,1.31,false);
 for(const s of[-1,1])K.glow(s*1.98,3.6,1.75,3.4,'#ffb060',.55);K.glow(0,2.6,3.0,9,'#ffb050',.20);
 merge(Bk,inj2(M({color:'#2a2e42'}),LN()));merge(Ed,mE,false);merge(Rf,mR);
 // ---------- 黑色镜面 ----------
 const fl=K.mirror(700,700,0,`vec2 g=vec2(ns(p*vec2(.5,1.6)+t*.05)-.5,ns(p*vec2(.4,2.)-t*.04+7.)-.5)*.35+rp.xy*1.4;vec3 r=blurY(g,.008,.040);c=vec3(.002,.003,.010)+r*(.16+.36*fr);c+=bow(length(rp.xy)*.5+t*.05+p.x*.05)*rp.z*.9;c+=vec3(.10,.08,.24)*smoothstep(80.,300.,dist)*.8;`);
 // ---------- 行星（位置来自 scene.json） ----------
 const NB=`float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(ns(i.xy+f.xy+i.z*vec2(37.,17.)),ns(i.xy+f.xy+(i.z+1.)*vec2(37.,17.)),f.z);}float f8(vec3 p){float a=.5,s=0.;for(int i=0;i<8;i++){s+=a*n3(p);p=p*2.03+vec3(3.1,5.7,1.3);a*=.5;}return s;}float rd(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){float n=1.-abs(n3(p)*2.-1.);s+=a*n*n;p=p*2.1+vec3(7.1,2.7,4.3);a*=.5;}return s;}
  vec3 h33(vec3 p){return vec3(h21(p.xy+p.z*7.3),h21(p.yz+p.x*5.1+3.),h21(p.zx+p.y*9.7+8.));}
  float crater(vec3 P,float s,float dn){vec3 q=P*s,i=floor(q);float h=0.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=i+vec3(x,y,z),r=h33(g);if(r.x>dn)continue;vec3 c=g+.2+.6*h33(g+11.);float R=.16+.26*r.y,d=length(q-c)/R;h+=(-.9*smoothstep(1.,.35,d)+.75*exp(-pow((d-1.05)*5.,2.)))*R/s;}return h;}`;
 const ren=W3.ren,bake=(hgt,colr,bump)=>{const rt=new T.WebGLRenderTarget(2048,1024,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,wrapS:T.RepeatWrapping,anisotropy:8}),m=new T.ShaderMaterial({depthTest:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:K.NOISE+NB+`varying vec2 u;float H(vec3 P){${hgt}}void main(){float lo=u.x*6.28318,la=(1.-u.y)*3.14159;vec3 P=vec3(-cos(lo)*sin(la),cos(la),sin(lo)*sin(la));float h=H(P);vec3 t1=normalize(cross(P,vec3(.13,.97,.21))),t2=cross(P,t1);float e=.0028;vec3 N=normalize(P-(t1*(H(P+t1*e)-h)+t2*(H(P+t2*e)-h))/e*${bump.toFixed(2)});float l=dot(N,normalize(P+vec3(.55,.75,.35)*1.1))-dot(P,normalize(P+vec3(.55,.75,.35)*1.1));vec3 c;{${colr}}c*=1.+l*1.6;gl_FragColor=vec4(sqrt(clamp(c,0.,1.)),1.);}`}),s=new T.Scene(),q=new T.Mesh(new T.PlaneGeometry(2,2),m);q.frustumCulled=false;s.add(q);const o=ren.getRenderTarget();ren.setRenderTarget(rt);ren.render(s,new T.Camera());ren.setRenderTarget(o);m.dispose();return rt.texture};
 const PV='varying vec2 u;varying vec3 N;varying vec3 W;void main(){u=uv;N=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);W=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
 const planet=(x,y,z,r,rim,lit,dark,tex,spin,ro=0)=>{const m=new T.Mesh(new T.SphereGeometry(r,128,80),new T.ShaderMaterial({uniforms:{t:U.t,m:{value:tex}},vertexShader:PV,fragmentShader:`varying vec2 u;varying vec3 N;varying vec3 W;uniform sampler2D m;void main(){vec3 L=normalize(vec3(.62,.70,-.18)),E=normalize(cameraPosition-W),n=normalize(N);vec3 c=texture2D(m,u).rgb;c*=c;float d=dot(n,L);float k=smoothstep(-.12,.80,d);c*=mix(${dark},${lit},k);float f=1.-clamp(dot(n,E),0.,1.);c+=${rim}*(pow(f,9.)*2.6+pow(f,3.2)*.34)*smoothstep(-.35,.55,d);c+=${rim}*pow(f,5.)*.10;gl_FragColor=vec4(c,1.);}`}));m.position.set(3+x,1.6+y,27+z);m.rotation.set(.2,ro,.25);m.userData.s=spin;m.userData.r=ro;scene.add(m);return m};
 const PL=[planet(-142,123,-155,119,'vec3(.42,.78,1.)','.85','.16',bake('return f8(P*3.2+f8(P*2.)*1.3)*.05;',`vec3 q=P*2.0;float a=f8(q+f8(q*1.3)*1.2);c=mix(vec3(.004,.022,.085),vec3(.012,.085,.20),smoothstep(.35,.65,a));float w=f8(P*2.2+4.);vec3 r=P*vec3(3.4,4.6,3.4)+vec3(w*2.6,w*1.2,-w*2.);float cl=smoothstep(.46,.66,f8(r))*smoothstep(.40,.60,f8(P*1.6+9.));float ci=smoothstep(.50,.78,f8(P*vec3(3.,14.,3.)+w*3.))*.35;c=mix(c,vec3(.40,.50,.62),clamp(cl*.95+ci*.6,0.,.92));`,0.),.0012,1.2),
  planet(106,78,-152,54,'vec3(1.,.36,.13)','1.0','.34',bake('float h=rd(P*2.6+f8(P*2.)*1.4)*.035+f8(P*8.)*.018+crater(P,2.6,.07)*.45+crater(P,8.,.10)*.45;float cy=abs(P.x*.75-P.z*.45+(f8(P*2.6)-.5)*.85+.12);h-=smoothstep(.055,.012,cy)*.045*smoothstep(.75,.35,abs(P.y));return h;',`float a=f8(P*2.4+f8(P*3.)*.9),b=f8(P*9.);c=mix(vec3(.21,.078,.048),vec3(.50,.190,.110),smoothstep(.32,.66,a));c=mix(c,vec3(.11,.045,.034),smoothstep(.54,.70,f8(P*1.7+13.))*.65);c*=.72+.56*b;float cy=abs(P.x*.75-P.z*.45+(f8(P*2.6)-.5)*.85+.12);c*=mix(1.,.38,smoothstep(.05,.014,cy)*smoothstep(.75,.35,abs(P.y)));`,1.15),.0016,-.9),
  planet(250,100,-128,118,'vec3(.72,.42,1.)','1.0','.40',bake('return f8(P*vec3(2.,6.,2.)+f8(P*2.)*2.)*.03;',`float w=f8(P*vec3(1.4,2.4,1.4))*2.2;float w2=f8(P*vec3(2.,5.,2.)+w*1.6);float b=f8(vec3(P.y*5.+w2*2.6,w*1.4,P.x*.6));c=mix(vec3(.17,.12,.25),vec3(.50,.40,.60),smoothstep(.30,.68,b));c=mix(c,vec3(.62,.45,.50),smoothstep(.55,.72,w2)*.45);c=mix(c,vec3(.62,.62,.78),smoothstep(.58,.78,f8(vec3(P.y*11.+w2*4.,w,P.z)))*.35);`,.5),.0010,.4),
  planet(-9,53,-93,7.4,'vec3(.70,.70,.82)','1.15','.36',bake('return f8(P*3.)*.05+crater(P,2.4,.16)*.5+crater(P,5.5,.18)*.5+crater(P,12.,.22)*.45+f8(P*14.)*.012;',`float a=f8(P*2.6);c=vec3(.30,.29,.34)*(.55+.9*a);c*=.8+.4*f8(P*12.);`,1.3),.004,.3)];
 // ---------- 彩虹光带 ----------
 const bandM=k=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:U.t},vertexShader:`uniform float t;varying vec2 u;void main(){u=uv;vec3 p=position;float x=uv.x;float e=sin(x*3.1416);p.y+=sin(x*7.+t*.22+${k.toFixed(1)})*5.5*e+uv.y*(4.5*sin(x*4.5+t*.13+${k.toFixed(1)})*e+.4);p.z+=sin(x*5.+uv.y*1.6+t*.17+${k.toFixed(1)})*7.*e;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,fragmentShader:K.NOISE+`varying vec2 u;uniform float t;void main(){vec2 u=clamp(u,0.,1.);float l=pow(.50001+.5*cos(u.y*6.2832*17.),9.);float e=smoothstep(0.,.18,u.x)*smoothstep(1.,.82,u.x);float ed=exp(-u.y*9.)+exp(-(1.-u.y)*9.);vec3 c=mix(vec3(.55),bow(u.y*.75+u.x*.7+t*.02),.62);gl_FragColor=vec4(c*(l*.26+ed*.60+.015)*e,1.);}`});
 for(const[x,y,z,ry,k,sc]of[[-46,5,-6,.25,0,1],[48,7,-14,-.3,2.1,1.1],[0,26,-70,0,4,1.6],[-20,4,26,.9,5.3,.7],[34,3,22,-1.1,1.2,.7],[0,7,-34,.1,3.3,.55]]){const o=new T.Mesh(new T.PlaneGeometry(74,.01,140,1),bandM(k));o.position.set(x,y,z);o.rotation.y=ry;o.scale.setScalar(sc);o.frustumCulled=false;o.renderOrder=3;scene.add(o)}
 const motes=K.drift(new T.SphereGeometry(.022,6,5),new T.MeshBasicMaterial({color:'#cfd0ff'}),170,[26,14],0,[-.10,.10]);let sp=3;
 const height=(x,z)=>Math.hypot(x,z+12)>72||K.hit(x,z)?null:0;
 return K.wrap({sky,height,mirrors:[fl],amb:'space',bloom:[.34,.6,.66],spawn:[1.2,28,.03,.17],tint:'#d9d6f5',foot:()=>'mirror',wet:()=>true,step(dt,t,S,cam){motes(dt,t,S);PL.forEach(m=>m.rotation.y=m.userData.r+t*m.userData.s);SND.place(0,0,t);sp-=dt;if(sp<0){sp=R(4,9);SND.spark()}}})
}};
