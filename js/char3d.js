// 真 3D 主角：用三视图的正面、侧面、背面轮廓“吹”出立体的头、身体、腿和鞋，再把三面的图案投上去
// 单位和衣柜一样：x 0~300（中心 150），y 从头顶往下，脚底在 600；做好后缩放成 1.5 米高
window.CHAR3D=(()=>{
 const T=THREE,W=400,H=612,K=1.5/586;
 const px=c=>c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,800,1224).data;
 // 轮廓：每个格子有没有东西
 const mask=c=>{const d=px(c),m=new Float32Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++)m[y*W+x]=d[4*(1600*y+2*x)+3]/255;return m};
 const smooth=(a,s)=>{const n=a.length,o=new Float32Array(n),r=Math.ceil(s*2.5);for(let i=0;i<n;i++){let v=0,w=0;for(let k=-r;k<=r;k++){const j=Math.min(n-1,Math.max(0,i+k)),g=Math.exp(-k*k/(2*s*s));v+=a[j]*g;w+=g}o[i]=v/w}return o};
 // 图案往外多涂一圈，转到侧面时不会露出空白
 const bleed=c=>{const o=document.createElement('canvas');o.width=800;o.height=1224;const g=o.getContext('2d');g.drawImage(c,0,0);g.globalCompositeOperation='destination-over';for(const r of[2,4,8,16,32,64]){const q=document.createElement('canvas');q.width=800;q.height=1224;q.getContext('2d').drawImage(o,0,0);for(let a=0;a<8;a++)g.drawImage(q,Math.cos(a*.785)*r,Math.sin(a*.785)*r)}return o};
 const atlas=P=>{const c=document.createElement('canvas');c.width=2400;c.height=1224;const g=c.getContext('2d');['front','side','back'].forEach((k,i)=>g.drawImage(bleed(P[k]),i*800,0));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.flipY=false;return t};
 // 走路：腿前后迈、手臂反方向摆、脚抬起来；飞：手臂张开。wk = (步子的相位, 幅度, 飞行, 腿的幅度)
 const mat=(map,tint,o={})=>{const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{map:{value:map},tint:tint,ao:{value:new T.Vector4(...(o.ao||[0,0,0,0]))},zm:{value:o.zm||-999},fc:{value:o.face?1:0},wk:o.wk||{value:new T.Vector4()}},
  defines:Object.assign({},o.arm?{ARM:1}:{},o.leg?{LEG:1}:{}),vertexShader:`varying vec3 p,n,v;uniform vec4 wk;
#ifdef ARM
attribute float arm,am;varying float ar,fl;varying vec3 mv;
#endif
void main(){
 vec3 g=position;float sd=g.x>0.?1.:-1.,L=sin(wk.x)*sd,C=cos(wk.x)*sd,k=clamp((g.y-436.)/164.,0.,1.);
#ifdef ARM
ar=arm;float a=am*clamp((g.y-262.)/190.,0.,1.);g.z-=L*wk.y*a*46.;g.y-=abs(L)*wk.y*a*7.;g.x+=sd*wk.z*a*22.;g.y-=wk.z*a*12.;mv=g-position;fl=wk.z;
#endif
#ifdef LEG
g.z+=L*wk.y*wk.w*k*52.-wk.z*k*30.;g.y-=max(0.,C)*wk.y*wk.w*k*20.;
#endif
p=position;n=normal;v=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(g,1.);}`,
  fragmentShader:`varying vec3 p,n,v;uniform sampler2D map;uniform vec3 tint;uniform vec4 ao;uniform float zm,fc;
#ifdef ARM
varying float ar,fl;varying vec3 mv;
#endif
  void main(){
#ifdef ARM
   if(fl>.05&&length(fwidth(mv))>.9*length(fwidth(p)))discard; // 飞的时候，手和裙子之间被拉长的那一小片不画
#endif
   vec3 N=normalize(n);float y=p.y/612.;float X=clamp(p.x+200.,1.,399.),Z=clamp(max(200.-p.z,zm),1.,399.);
   vec4 a=texture2D(map,vec2(X/1200.,y)),s=texture2D(map,vec2((Z+400.)/1200.,y)),b=texture2D(map,vec2((400.-X+800.)/1200.,y));
   vec2 h=N.xz/max(length(N.xz),.02);float f=pow(max(h.y,0.),6.),k=pow(max(-h.y,0.),6.),q=pow(abs(h.x),${(o.side||6).toFixed(1)})*1.05;
#ifdef ARM
   q*=ar*(p.y<470.?1.-smoothstep(10.,26.,p.z):1.);
#endif
   if(fc>.5){q*=1.-smoothstep(16.,44.,p.z);float e=smoothstep(136.,150.,p.y);f*=1.-e*smoothstep(70.,82.,abs(p.x));q+=e*.02*smoothstep(70.,82.,abs(p.x));}f=max(f,.0005);f*=step(.4,a.a)+.001;k*=step(.4,b.a)+.001;q*=step(.4,s.a)+.001;
   vec3 c=(a.rgb*f+b.rgb*k+s.rgb*q)/(f+k+q);
   vec3 V=normalize(v)*(gl_FrontFacing?1.:-1.);float l=dot(V,normalize(vec3(-.42,.62,.66)))*.5+.5;
   c*=mix(vec3(.66,.60,.72),vec3(1.10,1.07,1.04),smoothstep(.12,.92,l));c+=vec3(1.,.93,.96)*pow(1.-max(V.z,0.),3.)*.10;
   c*=1.-ao.z*(1.-smoothstep(ao.x,ao.y,p.y));gl_FragColor=vec4(c*tint,1.);
#include <colorspace_fragment>
}`});return m};
 // 一层一层的椭圆叠起来（头、腿、鞋、帽子）
 function loft(R,n=2.1,seg=56){const p=[],ix=[],L=R.length;const ring=(r,k)=>{const cx=(r.x0+r.x1)/2,w=(r.x1-r.x0)/2*k,cz=(r.z0+r.z1)/2,d=(r.z1-r.z0)/2*k;for(let i=0;i<seg;i++){const a=i/seg*Math.PI*2,c=Math.cos(a),s=Math.sin(a);p.push(cx+w*Math.sign(c)*Math.pow(Math.abs(c),2/n),r.y,cz+d*Math.sign(s)*Math.pow(Math.abs(s),2/n))}};
  const E=[];const cap=(r,s)=>[[.0,1],[.45,.9],[.75,.66],[.93,.36]].map(([k,h])=>[{...r,y:r.y+s*h*2.2},k||.001]);for(const e of cap(R[0],-1))E.push(e);R.forEach(r=>E.push([r,1]));for(const e of cap(R[L-1],1).reverse())E.push(e);E.forEach(e=>ring(...e));
  for(let j=0;j<E.length-1;j++)for(let i=0;i<seg;i++){const a=j*seg+i,b=j*seg+(i+1)%seg;ix.push(a,a+seg,b,b,a+seg,b+seg)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g}
 // 每一行的左右边界
 function spans(m,y0,y1,xa=0,xb=W){const a=[],b=[];for(let y=y0;y<=y1;y++){let l=-1,r=-1;for(let x=xa;x<xb;x++)if(m[y*W+x]>.5){if(l<0)l=x;r=x+1}a.push(l);b.push(r)}return[a,b]}
 function rows(f,s,y0,y1,o={}){const[a,b]=spans(f,y0,y1,o.xa,o.xb),[c,d]=spans(s,y0,y1);const hold=q=>{let v=q.find(k=>k>=0);for(let i=0;i<q.length;i++){if(q[i]>=0)v=q[i];else q[i]=v}return q};[a,b,c,d].forEach(hold);if(o.fix)o.fix(a,b,c,d);const s0=o.s||1.6,A=smooth(a,s0),B=smooth(b,s0),C=smooth(c,s0),D=smooth(d,s0),R=[];for(let i=0;i<A.length;i+=o.step||2)R.push({y:y0+i,x0:A[i]-200,x1:B[i]-200,z1:200-C[i],z0:200-D[i]});return R}
 const ext=m=>{let a=H,b=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(m[y*W+x]>.5){a=Math.min(a,y);b=Math.max(b,y)}return[a,b]};
 // 身体：像给气球充气，轮廓窄的地方薄（手臂），宽的地方厚（肚子）；厚度按侧面图来
 // 补洞：领口、衣摆里的小空隙填实
 function solid(F){for(let y=205;y<264;y++){let a=-1,b=-1;for(let x=0;x<W;x++)if(F[y*W+x]>.5){if(a<0)a=x;b=x}if(y<250&&(a<0||a>172||b<228)){a=a<0?172:Math.min(a,172);b=Math.max(b,228)}for(let x=a;x>=0&&x<=b;x++)F[y*W+x]=1}
  const seen=new Int32Array(W*H);let id=0;for(let s0=0;s0<W*H;s0++){if(seen[s0]||F[s0]>.5)continue;id++;const q=[s0],c=[];seen[s0]=id;let edge=false,ym=0;while(q.length){const k=q.pop(),x=k%W,y=(k-x)/W;c.push(k);ym+=y;if(!x||!y||x===W-1||y===H-1){edge=true}for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(X<0||Y<0||X>=W||Y>=H)continue;const n=Y*W+X;if(!seen[n]&&F[n]<=.5){seen[n]=id;q.push(n)}}}if(!edge&&(c.length<260||ym/c.length<330||ym/c.length>490))for(const k of c)F[k]=1}return F}
 // 找出手臂和身体的分界，贴在一起的地方切开一条缝，这样手才能自己摆
 function arms(F){return[-1,1].map(sd=>{const at=(y,d)=>{const x=sd<0?200-d:199+d;return x>=0&&x<W&&F[y*W+x]>.5};let y0=0,y1=0;const xi=new Float32Array(H),out=new Float32Array(H);
  for(let y=225;y<520;y++){let o=0;for(let d=199;d>0;d--)if(at(y,d)){o=d;break}out[y]=o;if(y<268||!o)continue;let d=o;while(d>0&&at(y,d))d--;const e=d;while(d>0&&!at(y,d))d--;if(d>24&&e-d>=2&&e-d<60){if(!y0)y0=y;y1=y;xi[y]=(e+d)/2}}
  let yb=0;if(y0){let c=xi[y1];for(let y=y1;y<Math.min(519,y1+48)&&out[y]>c+4;y++){yb=y;if(y>330&&out[y-7]-out[y]>7){yb=y-3;break}}if(!yb)yb=y1}
  else{for(let y=330;y<470;y++)if(out[y]-out[y+8]>11){yb=y+5;break}if(!yb)return null;y0=y1=yb-46;xi[y0]=out[yb+6]+3}
  let v=xi[y0];for(let y=y0;y>=0;y--)xi[y]=v;for(let y=y0;y<H;y++){if(xi[y])v=xi[y];else xi[y]=v}
  for(let y=y1-2;y<=yb+2;y++)for(let k=-2;k<=2;k++){const d=Math.round(xi[y])+k,x=sd<0?200-d:199+d;F[y*W+x]=0}
  return{xi,yb}})}
 // 补袖子：外侧的白条纹抠图时被抠掉过，留下缺口和小刺；按袖子外沿的直线补满，再把白条纹画回去
 function heal(c){const g=c.getContext('2d'),w=c.width,h=c.height,im=g.getImageData(0,0,w,h),D=im.data;let hit=0;for(const sd of[-1,1]){const at=(y,d)=>4*(y*w+(sd<0?w/2-1-d:w/2+d)),out=new Float32Array(h),run=new Float32Array(h),Y0=506,Y1=806;
   for(let y=Y0;y<Y1;y++){let o=0;for(let d=w/2-1;d>0;d--)if(D[at(y,d)+3]>128){o=d;break}out[y]=o;let n=0,d=o;for(;d>0&&n<26;d--)n=D[at(y,d)+3]>128?n+1:0;run[y]=d+n}
   let bad=0;for(let y=Y0;y<Y1;y++)if(out[y]-run[y]>3||Math.abs(out[y]-out[y-1])>9&&y>Y0)bad++;hit=1;
   let ye=Y1-1;for(let y=Y1-1;y>Y0;y--){const k=at(y,Math.max(1,run[y]-8));if(D[k]-D[k+2]<20){ye=y;break}}   // 袖口底边：再往下是手
   const hull=[];for(let y=Y0;y<=ye;y++){const p=[y,out[y]];while(hull.length>1){const a=hull[hull.length-2],b=hull[hull.length-1];if((b[1]-a[1])*(p[0]-a[0])<=(p[1]-a[1])*(b[0]-a[0]))hull.pop();else break}hull.push(p)}
   const env=new Float32Array(h);for(let i=0;i<hull.length-1;i++){const[a,b]=[hull[i],hull[i+1]];for(let y=a[0];y<=b[0];y++)env[y]=a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0])}
   const col=[0,0,0];let n=0;for(let y=Y0+20;y<ye-20;y++){const k=at(y,Math.max(1,run[y]-22));if(Math.min(D[k],D[k+1])>95)continue;col[0]+=D[k];col[1]+=D[k+1];col[2]+=D[k+2];n++}for(let i=0;i<3;i++)col[i]/=n;
   for(let y=Y0;y<=ye;y++){const e=env[y];for(let d=Math.round(e);d>Math.max(1,Math.min(run[y],e)-16);d--){const k=at(y,d),q=e-d,st=0,t=Math.min(1,Math.max(0,(d-Math.min(run[y],e)+16)/10)),L=1-.22*Math.max(0,1-q/14);if(D[k+3]<=128||t>0)for(let i=0;i<3;i++){const v=(col[i]*(1-st)+[238,238,244][i]*st)*L;D[k+i]=D[k+3]>128?D[k+i]*(1-t)+v*t:v}D[k+3]=255}
    for(let d=Math.round(e);d>e-46&&d>1;d--){const k=at(y,d);if(Math.min(D[k],D[k+1])>70)for(let i=0;i<3;i++)D[k+i]=col[i]*(1-.22*Math.max(0,1-(e-d)/14))}
    for(let d=Math.round(e)+1;d<w/2;d++)D[at(y,d)+3]=0}}
  if(hit)g.putImageData(im,0,0);return c}
 // 手的底边：看肤色
 function hand(c,sd){const D=c.getContext('2d').getImageData(0,0,c.width,c.height).data,k=c.width/W;let b=0;for(let y=330;y<480;y++){let n=0;for(let d=48;d<150;d++){const i=(Math.round(y*k)*c.width+Math.round((sd<0?200-d:199+d)*k))*4,R=D[i],G=D[i+1],B=D[i+2];if(D[i+3]>200&&R>195&&R-B>38&&G-B>8&&R-G>14)n++}if(n>3)b=y}return b}
 function puff(F,S,pants,img){solid(F);const AR=arms(F);AR.forEach((r,i)=>{if(!r)return;const h=hand(img,i?1:-1);if(h>340)r.yb=Math.min(r.yb,h)});if(AR[0]&&AR[1]&&Math.abs(AR[0].yb-AR[1].yb)<60)AR[0].yb=AR[1].yb=Math.min(AR[0].yb,AR[1].yb);const st=2.5,nx=Math.floor(W/st),[y0,y1]=ext(F),ya=y0-6,ny=Math.ceil((y1-ya+14)/st)+16,ins=new Uint8Array(nx*ny),u=new Float32Array(nx*ny);
  const f2=(x,y)=>{if(y>=H||y<0)return 0;let v=0;for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)v+=F[Math.min(H-1,Math.max(0,Math.round(y)+b))*W+Math.min(W-1,Math.max(0,Math.round(x)+a))];return v/9};
  const low=new Float32Array(nx),lo0=new Float32Array(nx);let bot=0;for(let i=0;i<nx;i++){low[i]=0;for(let y=y1;y>=y0;y--)if(f2(i*st,y)>.5){low[i]=y;break}bot=Math.max(bot,low[i])}
  if(!pants){let a=-1,b=-1;for(let i=0;i<nx;i++)if(low[i]>bot-16){if(a<0)a=i;b=i}for(let i=a;i<=b;i++)low[i]=Math.max(low[i],bot-3)}
  for(let i=0;i<nx;i++){lo0[i]=0;for(let y=y1;y>=y0;y--)if(f2(i*st,y)>.5){lo0[i]=y;break}}
  const hem=i=>low[i]>bot-16;                              // 衣摆、裤脚是平的，不能收口
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const y=ya+j*st;ins[j*nx+i]=(f2(i*st,y)>.5||(hem(i)&&y>=(lo0[i]||low[i])-2))?1:0}
  for(let it=0;it<420;it++){const w=1.88;for(let c=0;c<2;c++)for(let j=1;j<ny-1;j++)for(let i=1+(j+c)%2;i<nx-1;i+=2){const k=j*nx+i;if(!ins[k])continue;const v=(u[k-1]+u[k+1]+u[k-nx]+u[k+nx]+2*st*st)/4;u[k]+=w*(v-u[k])}}
  // 侧面厚度
  const[zc,zd]=spans(S,0,H-1),zf=[],zb=[],um=[];let lf=26,lb=26;for(let j=0;j<ny;j++){const y=Math.min(H-1,Math.round(ya+j*st));if(zc[y]>=0){lf=Math.max(10,200-zc[y]);lb=Math.max(10,zd[y]-200)}zf.push(lf);zb.push(lb);let m=60;for(let i=0;i<nx;i++)m=Math.max(m,u[j*nx+i]);um.push(Math.sqrt(m))}
  const Zf=smooth(zf,2.2),Zb=smooth(zb,2.2),Um=smooth(um,2.2);
  // 外面用负数，表面才平滑
  for(let p=0;p<3;p++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const k=j*nx+i;if(ins[k]||u[k]<0)continue;const m=Math.max(u[k-1],u[k+1],u[k-nx],u[k+nx]);if(p===0&&m>0)u[k]=-m*.8-4}
  for(let k=0;k<nx*ny;k++)if(!ins[k]&&u[k]>=0)u[k]=-260;
  const sz=2.5,zm=122,nz=Math.ceil(zm*2/sz),V=new Float32Array(nx*ny*nz);
  for(let q=0;q<nz;q++){const z=-zm+q*sz;for(let j=0;j<ny;j++){const s=(z>0?Zf[j]:Zb[j])/Um[j],e=(z/s)*(z/s),y=ya+j*st;for(let i=0;i<nx;i++){let v=u[j*nx+i]-e;if(hem(i))v=Math.min(v,(low[i]+1-y)*40);V[(q*ny+j)*nx+i]=v}}}
  const g=nets(V,nx,ny,nz,(i,j,q)=>[i*st-200,ya+j*st,-zm+q*sz]);
  // 手臂挡住的腰侧，不用侧面图（不然会印上一只手）
  const P=g.attributes.position,A=new Float32Array(P.count),M=new Float32Array(P.count);for(let i=0;i<P.count;i++){const x=P.getX(i),y=Math.min(H-1,Math.max(0,Math.round(P.getY(i)))),r=AR[x<0?0:1];if(!r||y>r.yb+3||y<240){A[i]=r&&y>r.yb?Math.min(1,Math.max(0,(y-r.yb-(pants?30:62))/10)):1;continue}const d=Math.abs(x)-r.xi[y],kk=Math.min(1,Math.max(0,(y-300)/60)),q=y<262?1:Math.min(1,Math.max(0,(d+7-7*kk)/(7-4*kk)));A[i]=q;M[i]=y<250?0:Math.min(1,Math.max(0,(d+16-13*kk)/(22-17*kk)))}
  g.setAttribute('arm',new T.BufferAttribute(A,1));g.setAttribute('am',new T.BufferAttribute(M,1));return g}
 function nets(V,nx,ny,nz,at){const id=new Int32Array(nx*ny*nz).fill(-1),p=[],ix=[],sx=nx,sy=nx*ny,C=[0,1,sx,sx+1,sy,sy+1,sy+sx,sy+sx+1],ED=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];let n=0;
  for(let q=0;q<nz-1;q++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const k=q*sy+j*sx+i;let m=0;for(let c=0;c<8;c++)if(V[k+C[c]]>0)m|=1<<c;if(m===0||m===255)continue;let X=0,Y=0,Z=0,e=0;for(const[a,b]of ED){const A=m>>a&1,B=m>>b&1;if(A===B)continue;const va=V[k+C[a]],vb=V[k+C[b]],t=va/(va-vb);X+=(a&1)+t*((b&1)-(a&1));Y+=(a>>1&1)+t*((b>>1&1)-(a>>1&1));Z+=(a>>2)+t*((b>>2)-(a>>2));e++}id[k]=n++;p.push(...at(i+X/e,j+Y/e,q+Z/e))}
  const quad=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;f?ix.push(a,b,c,a,c,d):ix.push(a,c,b,a,d,c)};
  for(let q=1;q<nz-1;q++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const k=q*sy+j*sx+i,v=V[k]>0;if(v!==V[k+1]>0)quad(id[k-sx-sy],id[k-sy],id[k],id[k-sx],v);if(v!==V[k+sx]>0)quad(id[k-1-sy],id[k-sy],id[k],id[k-1],!v);if(v!==V[k+sy]>0)quad(id[k-1-sx],id[k-sx],id[k],id[k-1],v)}
  // 磨平一下再算法线
  const N=n,adj=Array.from({length:N},()=>[]);for(let i=0;i<ix.length;i+=3){const[a,b,c]=[ix[i],ix[i+1],ix[i+2]];adj[a].push(b,c);adj[b].push(a,c);adj[c].push(a,b)}
  let P=Float32Array.from(p);for(let r=0;r<4;r++){const o=new Float32Array(P.length);for(let i=0;i<N;i++){const A=adj[i];for(let d=0;d<3;d++){let s=0;for(const b of A)s+=P[b*3+d];o[i*3+d]=P[i*3+d]*.45+.55*s/(A.length||1)}}P=o}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setIndex(ix);g.computeVertexNormals();return g}
 function build(L){
  if(L.item===10||L.item===1){heal(L.body.front);heal(L.body.back)}
  const G=new T.Group(),body=new T.Group(),head=new T.Group(),tint={value:new T.Color('#fff')},wk={value:new T.Vector4(0,0,0,1)},add=(g,m,to)=>{const o=new T.Mesh(g,m);to.add(o);return o};G.add(body,head);
  // 头
  const hf=mask(L.head.front),hs=mask(L.head.side),y0=Math.max(ext(hf)[0],ext(hs)[0]),y1=L.boy?229:314;
  const chin=(c,d,both)=>{for(let i=196-y0;i<c.length;i++){const t=Math.min(1,(y0+i-196)/34),k=.5+.5*Math.sqrt(1-t*t);if(y0+i<=229){c[i]=215-(215-c[i])*k;if(both)d[i]=215+(d[i]-215)*k}}};   // 下巴收圆
  const hr=rows(hf,hs,y0,229,{s:3.2,fix:(a,b,c,d)=>{
    if(L.boy){const i0=140-y0,i1=214-y0;for(const q of[a,b]){const v0=q[i0],v1=q[i1];for(let i=i0;i<=i1;i++){const t=(i-i0)/(i1-i0);q[i]=v0+(v1-v0)*t+(q===a?-1:1)*Math.sin(t*Math.PI)*7}}}
    else for(let i=0;i<a.length;i++){const y=y0+i,t=Math.min(1,Math.max(0,(y-104)/34)),u=Math.max(0,(y-150)/79),w=92*Math.sqrt(Math.max(.05,1-u*u*.62));a[i]=a[i]*(1-t)+(200-w)*t;b[i]=b[i]*(1-t)+(200+w)*t}
    const cs=smooth(c,8);for(let i=0;i<c.length;i++){const t=Math.min(1,Math.max(0,(172-(y0+i))/14))*Math.min(1,i/16);c[i]=c[i]*(1-t)+cs[i]*t}chin(c,d,true)}});
  const hm=mat(atlas(L.head),tint,{face:1});add(loft(hr,2.15,72),hm,head);
  if(!L.boy){const q=rows(hf,hs,y0,314,{s:3,fix:(a,b,c,d)=>{for(let i=0;i<a.length;i++){const y=y0+i,t=Math.min(1,Math.max(0,(y-92)/36)),e=Math.max(0,(y-292)/22),k=1-e*e*.35;c[i]=c[i]*(1-t)+(y>229?196:202)*t+(1-t)*2;d[i]=Math.max(d[i],c[i]+44);a[i]=200-(200-a[i])*k+(1-t)*2;b[i]=200+(b[i]-200)*k-(1-t)*2;d[i]=245+(d[i]-245)*k}}});
   add(loft(q,2.3,72),mat(hm.uniforms.map.value,tint,{zm:240}),head)}
  const at=y=>hr.reduce((p,r)=>Math.abs(r.y-y)<Math.abs(p.y-y)?r:p);
  for(const s of[-1,1]){const r=at(180),g=new T.SphereGeometry(1,24,18),m=new T.ShaderMaterial({uniforms:{tint},vertexShader:'varying vec3 v,q;void main(){q=position;v=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v,q;uniform vec3 tint;void main(){float l=dot(normalize(v),normalize(vec3(-.42,.62,.66)))*.5+.5;vec3 c=mix(vec3(.74,.42,.27),vec3(.96,.72,.53),smoothstep(.1,.9,l));c=mix(c,vec3(.72,.38,.26),smoothstep(.62,.2,length(q.yz*vec2(.9,1.)))*.35);gl_FragColor=vec4(c*tint,1.);\n#include <colorspace_fragment>\n}'}),e=add(g,m,head);e.scale.set(L.boy?12:11,L.boy?25:22,22);e.position.set(s*((r.x1-r.x0)/2+3),180,-20);e.rotation.y=s*-.35}
  // 身体、腿、鞋
  const hemY=ext(mask(L.body.front))[1];
  add(puff(mask(L.body.front),mask(L.body.side),L.pants,L.body.front),mat(atlas(L.body),tint,{ao:[224,262,.34],arm:1,leg:L.pants||hemY<470,wk}),body);
  const lf=mask(L.legs.front),ls=mask(L.legs.side),lm=mat(atlas(L.legs),tint,{ao:[455,500,.25],leg:1,wk}),[l0,l1]=[Math.max(L.pants?548:L.gown?562:470,ext(lf)[0]),Math.min(600,ext(lf)[1])];
  for(const[xa,xb]of[[0,200],[200,400]]){const r=rows(lf,ls,l0,l1,{xa,xb,s:1.4,step:2});const t=r[0];r.unshift({...t,y:t.y-26},{...t,y:t.y-12});for(const q of r){const k=1-.42*Math.min(1,Math.max(0,(hemY+8-q.y)/9)),cx=(q.x0+q.x1)/2,cz=q.y<hemY+8?(q.z0+q.z1)/2*k:(q.z0+q.z1)/2,w=(q.x1-q.x0)/2*k,d=(q.z1-q.z0)/2*k;Object.assign(q,{x0:cx-w,x1:cx+w,z0:cz-d,z1:cz+d})}   // 被衣服盖住的部分缩进去
   add(loft(r,2.5,40),lm,body)}
  wk.value.w=L.pants?.9:hemY>540?.42:hemY>500?.62:1;                // 长裙、长袍步子小一点
  // 帽子
  if(L.cap){const cf=mask(L.cap.front),cs=mask(L.cap.side),[a0,b]=ext(cf),a=Math.max(a0,ext(cs)[0]),r=rows(cf,cs,a,b,{s:2.6}).map(q=>({...q,y:q.y-80,x0:q.x0-2,x1:q.x1+2}));const m=r[13],hz=(m.z1-m.z0)/2,cz=(m.z1+m.z0)/2,hx=m.x1-m.x0;for(let i=0;i<13;i++){const k=Math.min(1,(r[i].x1-r[i].x0)/hx);r[i].z0=cz-hz*k;r[i].z1=cz+hz*k}const g=loft(r,2.1,64);g.translate(0,80,0);const o=add(g,mat(atlas(L.cap),tint,{}),head);o.position.y=-80}
  const flat=(c,g)=>new T.Mesh(g,new T.ShaderMaterial({uniforms:{tint,c:{value:new T.Color(c)}},side:T.DoubleSide,vertexShader:'varying vec3 v;void main(){v=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;uniform vec3 c,tint;void main(){vec3 V=normalize(v)*(gl_FrontFacing?1.:-1.);float l=dot(V,normalize(vec3(-.42,.62,.66)))*.5+.5;gl_FragColor=vec4(c*tint*mix(.55,1.25,smoothstep(.1,.95,l))+pow(1.-max(V.z,0.),3.)*.06,1.);\n#include <colorspace_fragment>\n}'}));
  if(L.hat===23){const hat=new T.Group(),sk=[];for(let y=0;y<=92;y+=3){const t=y/92,k=.80+.20*Math.sqrt(t);sk.push({y,x0:-119*k,x1:119*k,z0:-15-122*k,z1:-15+122*k})}hat.add(flat('#22222a',loft(sk,2.1,60)));const b=flat('#282831',new T.BoxGeometry(226,7,226));b.rotation.y=Math.PI/4;b.position.set(0,-4,-15);hat.add(b);const bt=flat('#1a1a20',new T.SphereGeometry(8,16,10));bt.scale.y=.6;bt.position.set(0,-10,-15);hat.add(bt);
   const cu=new T.CatmullRomCurve3([[0,-12,-15],[60,-12,8],[118,-9,26],[131,4,31],[133,40,32]].map(a=>new T.Vector3(...a)));hat.add(flat('#e2a326',new T.TubeGeometry(cu,30,2.6,8)));const ts=flat('#f0b63a',new T.CylinderGeometry(9,4.5,40,14));ts.rotation.x=Math.PI;ts.position.set(133,64,32);hat.add(ts);const tk=flat('#d8951c',new T.SphereGeometry(6.5,14,10));tk.position.set(133,42,32);hat.add(tk);hat.position.y=6;hat.rotation.x=.07;head.add(hat)}
  if(L.glass){const y=(L.boy?135:131)+40.5,r=at(y),t=new T.CanvasTexture(L.glass);t.colorSpace=T.SRGBColorSpace;t.flipY=false;const g=new T.PlaneGeometry(196,81,24,1),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,r.z1+5-Math.pow(Math.abs(x)/98,2.2)*30);u.setY(i,1-u.getY(i));p.setY(i,-p.getY(i))}for(let i=0;i<p.count;i++)u.setY(i,(p.getY(i)+40.5)/81);
   const m=new T.Mesh(g,new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.25,side:T.DoubleSide}));m.position.y=y;head.add(m);const w=(r.x1-r.x0)/2;for(const s of[-1,1]){const cu=new T.CatmullRomCurve3([[s*97,y-14,r.z1-26],[s*(w+3),y-13,r.z1-62],[s*(w+5),y-11,0],[s*(w+4),y,-18]].map(a=>new T.Vector3(...a)));head.add(flat(L.eye===25?'#1c1c20':'#b9b9c2',new T.TubeGeometry(cu,24,L.eye===25?3.4:1.5,8)))}}
  // 站到地面上：y 朝上、1.5 米高
  const O=new T.Group();G.scale.set(K,-K,K);G.position.y=600*K;O.add(G);O.traverse(o=>{o.frustumCulled=false;o.renderOrder=0});
  return{obj:O,tint,free(){O.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){for(const k in o.material.uniforms||{}){const v=o.material.uniforms[k].value;if(v&&v.isTexture)v.dispose()}if(o.material.map)o.material.map.dispose();o.material.dispose()}})},
   // 站着时轻轻呼吸、歪歪头
   idle(t){body.scale.set(1+Math.sin(t*1.9)*.006,1,1+Math.sin(t*1.9)*.012);head.position.y=Math.sin(t*1.9)*1.2;head.rotation.z=Math.sin(t*.8)*.018;head.rotation.y=Math.sin(t*.55)*.07},
   walk(ph,amp,air){const w=wk.value;w.x=ph;w.y=amp;w.z=air;const b=Math.abs(Math.cos(ph))*amp;G.position.y=600*K-(1-Math.abs(Math.cos(ph)))*amp*.03*w.w;body.rotation.y=Math.sin(ph)*amp*.10;head.position.y-=b*2;head.rotation.y=head.rotation.y*(1-amp)-Math.sin(ph)*amp*.04;head.rotation.z+=Math.sin(ph)*amp*.025}}}
 return{build}})();
