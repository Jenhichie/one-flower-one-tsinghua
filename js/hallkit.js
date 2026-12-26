// 把 Blender 里做的精细模型放进世界：顶点、法线、柔和阴影、边线；KIND 是材质编号
window.HALLKIT=(K,T,D,{vars='',body,line,place,kinds,lines=true,parent})=>{
 const b64=(s,Ty)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Ty(u.buffer)};
 const unq=q=>{const v=b64(q.v,Uint16Array),p=new Float32Array(v.length);for(let i=0;i<v.length;i++){const k=i%3;p[i]=q.lo[k]+v[i]/65535*(q.hi[k]-q.lo[k])}return p};
 const VS=`attribute vec4 nao;varying vec3 vP,vN;varying float vA;void main(){vec4 q=vec4(position,1.);vec3 n=nao.xyz;
  #ifdef USE_INSTANCING
  q=instanceMatrix*q;n=mat3(instanceMatrix)*n;
  #endif
  vec4 w=modelMatrix*q;vP=w.xyz;vN=mat3(modelMatrix)*n;vA=nao.w;gl_Position=projectionMatrix*viewMatrix*w;}`;
 const N3=`float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(ns(i.xy+f.xy+i.z*vec2(37.,17.)),ns(i.xy+f.xy+(i.z+1.)*vec2(37.,17.)),f.z);}
  float f3(vec3 p){return n3(p)*.62+n3(p*2.1+7.)*.38;}
  float rg(vec2 p,float w){float a=ns(p)*.60+ns(p*2.07+vec2(3.1,8.7))*.28+ns(p*4.3+1.7)*.12;return clamp(1.-abs(a-.5)/w,0.,1.);}`;
 const FS=K.NOISE+N3+vars+`varying vec3 vP,vN;varying float vA;uniform float t;void main(){vec3 E=normalize(cameraPosition-vP),N=normalize(vN);if(dot(N,E)<0.)N=-N;float va=clamp(vA,0.,1.),nv=clamp(dot(N,E),0.,1.);vec3 p=vP,col=vec3(0.);${body}gl_FragColor=vec4(max(col,vec3(0.)),1.);}`;
 const mats={},mk=k=>mats[k]||(mats[k]=new T.ShaderMaterial({vertexShader:VS,fragmentShader:FS,defines:{KIND:kinds[k]??0},uniforms:{t:K.U.t},side:T.DoubleSide})),root=parent||K.scene,out=[];
 for(const k in D.p){const[pt,mt]=k.split('|'),q=D.p[k],g=new T.BufferGeometry();if(!place[pt])continue;g.setAttribute('position',new T.BufferAttribute(unq(q),3));g.setAttribute('nao',new T.BufferAttribute(b64(q.n,Int8Array),4,true));g.setIndex(new T.BufferAttribute(b64(q.i,q.w===2?Uint16Array:Uint32Array),1));
  const L=place[pt],o=new T.InstancedMesh(g,mk(mt),L.length);L.forEach((m,i)=>o.setMatrixAt(i,m));o.frustumCulled=false;root.add(o);out.push(o)}
 if(lines&&line){const mL=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:K.U.t},vertexShader:`varying vec3 vP;void main(){vec4 q=vec4(position,1.);vec4 w=modelMatrix*q;vP=w.xyz;vec4 v=viewMatrix*w;v.xyz*=.9986;gl_Position=projectionMatrix*v;}`,fragmentShader:K.NOISE+N3+vars+`varying vec3 vP;uniform float t;void main(){vec3 p=vP;float D=length(cameraPosition-vP);vec3 col;${line}gl_FragColor=vec4(col,1.);}`});
  for(const k in D.l){if(!place[k])continue;const p=unq(D.l[k]),q=new Float32Array(p.length*place[k].length),v=new T.Vector3();let j=0;for(const m of place[k])for(let i=0;i<p.length;i+=3){v.set(p[i],p[i+1],p[i+2]).applyMatrix4(m);q[j++]=v.x;q[j++]=v.y;q[j++]=v.z}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(q,3));const o=new T.LineSegments(g,mL);o.frustumCulled=false;root.add(o);K.tiny.push(o)}}
 return out};
