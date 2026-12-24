/* The hardcover as a small 3D object that spins under the finger. new SpinBook(host,{front,back,spine,calm,ready}) */
class SpinBook{
constructor(host,o){Object.assign(this,o);this.host=host;this.rest=-.62;this.a=this.rest;this.v=0;this.tex=[];
 const c=this.cv=document.createElement('canvas');c.setAttribute('aria-hidden','true');c.style.cssText='position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .35s;pointer-events:none;-webkit-mask-image:linear-gradient(#000 84%,transparent);mask-image:linear-gradient(#000 84%,transparent)';host.append(c);
 const a={alpha:true,antialias:true};this.gl=c.getContext('webgl2',a)||c.getContext('webgl',a);if(!this.gl)throw Error('no webgl');this.two=!!self.WebGL2RenderingContext&&this.gl instanceof WebGL2RenderingContext;
 c.addEventListener('webglcontextlost',e=>{e.preventDefault();this.lost=true});c.addEventListener('webglcontextrestored',()=>{this.lost=false;this.init();this.load()});
 this.init();this.size();this.load()}
init(){const g=this.gl,sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));return x},P=g.createProgram();
 g.attachShader(P,sh(g.VERTEX_SHADER,`precision highp float;attribute vec3 p,n;attribute vec3 u;uniform mat4 M;uniform float a,flip;varying vec3 q,N,U,L;
 void main(){float c=cos(a),s=sin(a);vec3 w=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);N=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);L=p;U=u;if(u.z>5.5){w=p;N=n;}q=w;if(flip>.5)w.y=-w.y;gl_Position=M*vec4(w,1.);}`));
 g.attachShader(P,sh(g.FRAGMENT_SHADER,`precision highp float;varying vec3 q,N,U,L;uniform vec3 eye;uniform float a,flip;uniform sampler2D F,B,S,E;const vec3 bg=vec3(.0353);
 void main(){
 if(U.z>5.5){float c=cos(a),s=sin(a);vec2 l=vec2(c*q.x-s*q.z,s*q.x+c*q.z);vec2 d=max(abs(l)-vec2(6.6,.57),0.);float sh=exp(-length(d)*.75);float r=length(q.xz*vec2(1.,.8)-vec2(0.,1.5))/10.5;float k=.055*pow(max(1.-r*r,0.),2.)*(1.-.85*sh);gl_FragColor=vec4(bg+k,1.);return;}
 vec3 n=normalize(N),c;float gloss=.5,ao=1.;
 if(U.z<.5||abs(U.z-1.)<.5){bool f=U.z<.5;c=(f?texture2D(F,U.xy):texture2D(B,U.xy)).rgb;float h=f?U.x:1.-U.x,t=(h-.047)/.0075;ao=1.-.55*exp(-t*t);float nx=(exp(-(t-1.4)*(t-1.4))-exp(-(t+1.4)*(t+1.4)))*.5*(f?1.:-1.);n=normalize(n+vec3(cos(a),0.,-sin(a))*nx);ao*=.86+.14*smoothstep(0.,.012,min(min(U.x,1.-U.x),min(U.y,1.-U.y)));}
 else if(U.z<2.5){c=texture2D(S,U.xy).rgb;gloss=.4;}
 else if(U.z<3.5){c=vec3(.075);gloss=.5;}
 else{c=texture2D(E,vec2(U.x,.5)).rgb*vec3(.86,.865,.855);gloss=0.;float e=min(U.x,1.-U.x);ao=mix(.42,1.,smoothstep(0.,.16,e))*mix(.72,1.,smoothstep(0.,.03,min(U.y,1.-U.y)));}
 vec3 V=normalize(eye-vec3(q.x,flip>.5?-q.y:q.y,q.z)),K=normalize(vec3(-7.,17.,27.)),R=normalize(vec3(26.,11.,9.)),R2=normalize(vec3(-26.,9.,7.));
 float l=.19+.8*max(dot(n,K),0.)+.3*max(dot(n,R),0.)+.2*max(dot(n,R2),0.);vec3 o=c*l*ao;
 /* a tall soft window, mirrored in the laminate as the book turns */
 vec3 r=reflect(-V,n);float az=atan(r.x,r.z),el=r.y;float win=exp(-pow((az+.95)/.24,2.))*smoothstep(-.5,.1,el)*(1.-smoothstep(.55,.95,el))+.55*exp(-pow((az-1.25)/.3,2.));float fr=.35+.65*pow(1.-max(dot(n,V),0.),3.);o+=gloss*win*fr*.42*ao;
 if(flip>.5){float k=.2*exp(-q.y*.42);gl_FragColor=vec4(mix(bg,o,k),1.);return;}gl_FragColor=vec4(o,1.);}`));
 ['p','n','u'].forEach((x,i)=>g.bindAttribLocation(P,i,x));g.linkProgram(P);g.useProgram(P);this.U={};for(const n of['M','a','flip','eye','F','B','S','E'])this.U[n]=g.getUniformLocation(P,n);
 const v=[],W=6.6,H=10,T=.575,b=.14,o=.13,k=.035,tri=(A,B,C,n,ua,ub,uc,m)=>[[A,ua],[B,ub],[C,uc]].forEach(([p,t])=>v.push(...p,...n,t[0],t[1],m)),quad=(p,n,m,uv=[[0,1],[1,1],[1,0],[0,0]])=>{tri(p[0],p[1],p[2],n,uv[0],uv[1],uv[2],m);tri(p[0],p[2],p[3],n,uv[0],uv[2],uv[3],m)};
 const nn=x=>{const l=Math.hypot(...x);return x.map(y=>y/l)};
 /* a board with a small bevel, so its edges catch the light; m = materials for +x -x +y -y +z -z */
 const board=(x0,x1,y0,y1,z0,z1,m)=>{const c=k,X=[x0,x1],Y=[y0,y1],Z=[z0,z1],pt=(i,j,l,ax)=>[ax===0?X[i]:X[i]+(i?-c:c),ax===1?Y[j]:Y[j]+(j?-c:c),ax===2?Z[l]:Z[l]+(l?-c:c)];
  quad([pt(0,0,1,2),pt(1,0,1,2),pt(1,1,1,2),pt(0,1,1,2)],[0,0,1],m[4]);quad([pt(1,0,0,2),pt(0,0,0,2),pt(0,1,0,2),pt(1,1,0,2)],[0,0,-1],m[5]);
  quad([pt(1,0,1,0),pt(1,0,0,0),pt(1,1,0,0),pt(1,1,1,0)],[1,0,0],m[0]);quad([pt(0,0,0,0),pt(0,0,1,0),pt(0,1,1,0),pt(0,1,0,0)],[-1,0,0],m[1]);
  quad([pt(0,1,1,1),pt(1,1,1,1),pt(1,1,0,1),pt(0,1,0,1)],[0,1,0],m[2]);quad([pt(0,0,0,1),pt(1,0,0,1),pt(1,0,1,1),pt(0,0,1,1)],[0,-1,0],m[3]);
  for(const i of[0,1])for(const l of[0,1])quad([pt(i,0,l,0),pt(i,0,l,2),pt(i,1,l,2),pt(i,1,l,0)],nn([i?1:-1,0,l?1:-1]),3);
  for(const j of[0,1])for(const l of[0,1])quad([pt(0,j,l,1),pt(0,j,l,2),pt(1,j,l,2),pt(1,j,l,1)],nn([0,j?1:-1,l?1:-1]),3);
  for(const i of[0,1])for(const j of[0,1])quad([pt(i,j,0,0),pt(i,j,0,1),pt(i,j,1,1),pt(i,j,1,0)],nn([i?1:-1,j?1:-1,0]),3)};
 board(-W,W,0,H,T-b,T,[3,3,3,3,0,3]);board(-W,W,0,H,-T,-T+b,[3,3,3,3,3,1]);board(-W,-W+b,0,H,-T,T,[3,2,3,3,3,3]);
 const x1=W-o,z=T-b,y0=o,y1=H-o,x0=-W+b;quad([[x1,y0,z],[x1,y0,-z],[x1,y1,-z],[x1,y1,z]],[1,0,0],4);
 quad([[x0,y1,z],[x1,y1,z],[x1,y1,-z],[x0,y1,-z]],[0,1,0],4,[[0,.5],[0,.5],[1,.5],[1,.5]]);quad([[x0,y0,-z],[x1,y0,-z],[x1,y0,z],[x0,y0,z]],[0,-1,0],4,[[0,.5],[0,.5],[1,.5],[1,.5]]);
 this.book=v.length/9;quad([[-30,0,30],[30,0,30],[30,0,-30],[-30,0,-30]],[0,1,0],6);
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(v),g.STATIC_DRAW);for(let i=0;i<3;i++){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,3,g.FLOAT,false,36,i*12)}
 g.enable(g.DEPTH_TEST);g.clearColor(.0353,.0353,.0353,1);['F','B','S','E'].forEach((n,i)=>g.uniform1i(this.U[n],i));
 const w=256,e=new Uint8Array(w*4);let r=7;for(let i=0;i<w;i++){r=(r*16807)%2147483647;const q=238-Math.pow(r/2147483647,2)*95;e.set([q,q,q,255],i*4)}this.put(3,w,e)}
put(i,w,px,img){const g=this.gl,t=g.createTexture();g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);if(img)g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,img);else g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,1,0,g.RGBA,g.UNSIGNED_BYTE,px);
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);
 if(this.two||!img){g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);const x=g.getExtension('EXT_texture_filter_anisotropic');if(x)g.texParameterf(g.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,g.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)))}else g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR)}
async load(){const im=await Promise.all([this.front,this.back,this.spine].map(u=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=u})));for(const i of im)await i.decode?.().catch(()=>{});im.forEach((m,i)=>this.put(i,0,0,m));this.on=true;this.draw();this.cv.style.opacity=1;this.ready?.()}
size(){const r=this.host.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2.5);this.w=r.width;this.cv.width=Math.round(r.width*d);this.cv.height=Math.round(r.height*d);this.gl.viewport(0,0,this.cv.width,this.cv.height);
 const E=[0,10.5,37],C=[0,4.05,0],f=1/Math.tan(10.45*Math.PI/180),as=r.width/r.height,n=5,F=120,u=(a,b)=>a.map((x,i)=>x-b[i]),nm=a=>{const l=Math.hypot(...a);return a.map(x=>x/l)},X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],z=nm(u(E,C)),x=nm(X([0,1,0],z)),y=X(z,x);
 const V=[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dt(x,E),-dt(y,E),-dt(z,E),1],P=[f/as,0,0,0,0,f,0,0,0,0,(F+n)/(n-F),-1,0,0,2*F*n/(n-F),0],M=[];for(let c=0;c<4;c++)for(let i=0;i<4;i++){let s=0;for(let k=0;k<4;k++)s+=P[k*4+i]*V[c*4+k];M[c*4+i]=s}
 this.M=new Float32Array(M);this.E=E;if(this.on)this.draw()}
draw(){const g=this.gl,U=this.U;if(this.lost||!this.on)return;g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.uniformMatrix4fv(U.M,false,this.M);g.uniform3fv(U.eye,this.E);g.uniform1f(U.a,this.a);
 g.depthMask(false);g.uniform1f(U.flip,0);g.drawArrays(g.TRIANGLES,this.book,6);g.depthMask(true);
 g.uniform1f(U.flip,1);g.drawArrays(g.TRIANGLES,0,this.book);g.clear(g.DEPTH_BUFFER_BIT);g.uniform1f(U.flip,0);g.drawArrays(g.TRIANGLES,0,this.book)}
ask(){if(!this.raf)this.raf=requestAnimationFrame(t=>this.tick(t))}
tick(t){this.raf=0;const dt=Math.min(.034,(t-(this.last||t-16))/1000)||.016;this.last=t;let go=false;
 if(this.held){const k=1-Math.exp(-dt*38);this.a+=(this.to-this.a)*k;go=Math.abs(this.to-this.a)>.0005}
 else if(this.tw){const w=this.tw;w.t=Math.min(1,w.t+dt/w.d);const e=w.t<.5?4*w.t**3:1-(-2*w.t+2)**3/2;this.a=w.a+(w.b-w.a)*e;go=w.t<1;if(!go)this.tw=null}
 else if(Math.abs(this.v)>.02){this.a+=this.v*dt;this.v*=Math.exp(-dt*2.1);go=true}
 this.draw();if(go)this.ask();else this.last=0}
grab(){this.tw=null;this.held=true;this.v=0;this.a0=this.to=this.a}
pull(dx){this.to=this.a0+dx/this.w*4.1;this.ask()}
drop(vx){this.held=false;this.v=this.calm?0:Math.max(-11,Math.min(11,vx*1000/this.w*4.1));this.ask()}
/* turn to an angle, or go once around */
turn(by,d=1.1){this.v=0;const b=(this.tw?this.tw.b:this.a)+by;if(this.calm){this.a=b;this.draw();return}this.tw={a:this.a,b,t:0,d};this.ask()}
over(){const n=Math.round((this.a-this.rest)/Math.PI)+1;this.turn(n*Math.PI+this.rest-this.a)}
}
self.SpinBook=SpinBook;
