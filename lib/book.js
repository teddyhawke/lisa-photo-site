/* A paper book drawn with WebGL. Leaves bend around a moving cylinder, follow the finger, and settle on a spring.
   new PaperBook(host, {single, pages, paint, calm, onturn}); pages come in reading order. */
class PaperBook{
constructor(host,o){Object.assign(this,o);this.host=host;this.cur=0;this.act=[];this.tex=new Map;this.N=this.single?this.pages.length:this.pages.length/2;
 const c=this.cv=document.createElement('canvas');c.setAttribute('aria-hidden','true');c.style.cssText='position:absolute;pointer-events:none;z-index:2';host.append(c);
 const a={alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance'};this.gl=c.getContext('webgl2',a)||c.getContext('webgl',a);this.two=!!self.WebGL2RenderingContext&&this.gl instanceof WebGL2RenderingContext;
 c.addEventListener('webglcontextlost',e=>{e.preventDefault();this.lost=true});c.addEventListener('webglcontextrestored',()=>{this.lost=false;this.tex.clear();this.init();this.size()});
 if(!this.gl)throw Error('no webgl');this.init();this.size()}
init(){const g=this.gl,sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));return x};
 const P=this.P=g.createProgram();
 g.attachShader(P,sh(g.VERTEX_SHADER,`precision highp float;attribute vec2 a;uniform vec2 S,V,O;uniform vec4 F;uniform float ox,zb;varying vec2 uv,q;varying float th,dd;
 void main(){vec2 p=a*S;p.x+=ox;vec2 n=F.yz;float r=F.w,d=dot(p-vec2(F.x,S.y*.5),n);vec3 w=vec3(p,0.);th=0.;dd=d-3.14159*r;
 if(d>0.){if(r<.4){w.xy=p-n*2.*d;th=3.14159;}else if(d<3.14159*r){th=d/r;w.xy=p-n*(d-r*sin(th));w.z=r*(1.-cos(th));}else{th=3.14159;w.xy=p-n*(2.*d-3.14159*r);w.z=2.*r;}}
 q=w.xy;uv=a;vec2 c=vec2(0.,S.y*.5);float k=1./(1.-w.z/(S.x*4.2));vec2 s=O+c+(w.xy-c)*k;gl_Position=vec4(s.x/V.x*2.-1.,1.-s.y/V.y*2.,-(w.z+zb)/(S.x*2.),1.);}`));
 g.attachShader(P,sh(g.FRAGMENT_SHADER,`precision highp float;varying vec2 uv,q;varying float th,dd;uniform vec2 S;uniform vec4 G[3];uniform sampler2D A,B;uniform float ghost,own;
 float shade(vec4 F){float r=F.w;if(r<.4)return 0.;vec2 n=F.yz;float d=dot(q-vec2(F.x,S.y*.5),n),m=r/(S.x*.175),s=0.;
  if(d>0.&&own<.5)s=.52*exp(-max(d-r*.85,0.)/(r*.62+S.x*.01));
  vec2 f=q+n*(3.14159*r-2.*d);vec2 o=max(max(-f,f-S),0.);s=max(s,.34*exp(-length(o)/(S.x*.012+r*.5))*(1.-smoothstep(0.,r,d)));return s*min(1.,m*1.3);}
 void main(){vec3 c;float l=1.,k=cos(th);if(th>1.5708){c=ghost>.5?mix(vec3(.914,.922,.918),texture2D(A,uv).rgb,.075):texture2D(B,vec2(1.-uv.x,uv.y)).rgb;l=.5+.5*pow(max(-k,0.),.85);l*=1.-.13*exp(-max(dd,0.)/(S.x*.13));l+=.045*exp(-pow((th-2.35)*3.2,2.));}
 else{c=texture2D(A,uv).rgb;l=.42+.58*pow(max(k,0.),.8);float s=0.;for(int i=0;i<3;i++)s=max(s,shade(G[i]));l*=1.-s*(1.-smoothstep(0.,.8,th));}
 gl_FragColor=vec4(c*l,1.);}`));
 g.bindAttribLocation(P,0,'a');g.linkProgram(P);g.useProgram(P);this.U={};for(const n of['S','V','O','F','ox','zb','G','A','B','ghost','own'])this.U[n]=g.getUniformLocation(P,n);
 const X=90,Y=28,v=[],ix=[];for(let y=0;y<=Y;y++)for(let x=0;x<=X;x++)v.push(x/X,y/Y);for(let y=0;y<Y;y++)for(let x=0;x<X;x++){const i=y*(X+1)+x;ix.push(i,i+1,i+X+1,i+1,i+X+2,i+X+1)}this.n=ix.length;
 g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(v),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
 g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),g.STATIC_DRAW);
 g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.clearColor(0,0,0,0);g.uniform1i(this.U.A,0);g.uniform1i(this.U.B,1);
 this.blank=g.createTexture();g.bindTexture(g.TEXTURE_2D,this.blank);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([233,235,234,255]))}
size(){const b=this.host.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2.5);this.H=b.height;this.W=this.single?b.width:b.width/2;
 const mx=this.single?Math.max(24,b.left):40,my=Math.round(this.H*.42);this.mx=mx;this.my=my;this.vw=b.width+mx*2;this.vh=this.H+my*2;
 Object.assign(this.cv.style,{left:-mx+'px',top:-my+'px',width:this.vw+'px',height:this.vh+'px'});this.cv.width=Math.round(this.vw*d);this.cv.height=Math.round(this.vh*d);this.gl.viewport(0,0,this.cv.width,this.cv.height);this.ask()}
/* which photograph is on which side of spread i */
right(i){return this.single?i:i*2+1}left(i){return this.single?-1:i*2}
get(i){if(i<0||i>=this.pages.length)return this.blank;let t=this.tex.get(i);if(t){this.tex.delete(i);this.tex.set(i,t);return t.t||this.blank}
 t={t:null};this.tex.set(i,t);if(this.tex.size>10){const[k,o]=this.tex.entries().next().value;if(o.t)this.gl.deleteTexture(o.t);this.tex.delete(k)}
 this.paint(this.pages[i],this.single||i%2===1).then(c=>{if(this.dead||this.lost||this.tex.get(i)!==t)return;const g=this.gl;t.t=g.createTexture();g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,t.t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,c);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);
  if(this.two){g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)}else g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);this.ask()}).catch(()=>{});return this.blank}
/* fold line for a leaf that is p of the way over: position, direction, radius */
fold(l){const p=Math.min(1,Math.max(0,l.p)),s=Math.sin(Math.PI*p),W=this.W,r=W*.175*Math.pow(s,.8),x=Math.max(0,W*(1-p)-Math.PI*r/2+Math.PI*r*.5*Math.max(0,1-p*5));
 let a=l.tilt*.34*s*(1-p*.7);const m=Math.atan(x*.96/(this.H/2));a=Math.max(-m,Math.min(m,a));return[x,Math.cos(a),Math.sin(a),r]}
draw(){const g=this.gl,U=this.U,L=this.act;if(this.lost)return;g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.uniform2f(U.S,this.W,this.H);g.uniform2f(U.V,this.vw,this.vh);g.uniform2f(U.O,this.mx+(this.single?0:this.W),this.my);g.uniform1f(U.ghost,this.single?1:0);
 const F=L.map(l=>this.fold(l)),bind=(n,t)=>{g.activeTexture(g.TEXTURE0+n);g.bindTexture(g.TEXTURE_2D,t)},G=new Float32Array(12);F.slice(-3).forEach((f,i)=>G.set(f,i*4));
 const lo=L.length?L[0].i:this.cur,hi=L.length?L[L.length-1].i+1:this.cur,go=()=>g.drawElements(g.TRIANGLES,this.n,g.UNSIGNED_SHORT,0);
 g.uniform1f(U.own,0);g.uniform4fv(U.G,G);g.uniform4f(U.F,1e6,1,0,0);g.uniform1f(U.zb,-2);
 g.uniform1f(U.ox,0);bind(0,this.get(this.right(hi)));go();
 if(!this.single){g.uniform1f(U.ox,-this.W);bind(0,this.get(this.left(lo)));go()}
 g.uniform1f(U.ox,0);g.uniform1f(U.own,1);L.forEach((l,j)=>{const f=F[j];G.fill(0);G.set(f,0);g.uniform4fv(U.G,G);g.uniform4f(U.F,...f);g.uniform1f(U.zb,l.p<.5?-j*.35:j*.35);bind(0,this.get(this.right(l.i)));bind(1,this.single?this.blank:this.get(this.left(l.i+1)));go()})}
ask(){if(!this.raf&&!this.dead)this.raf=requestAnimationFrame(t=>this.tick(t))}
tick(t){this.raf=0;const dt=Math.min(.034,(t-(this.last||t-16))/1000)||.016;this.last=t;let moving=false;
 for(const l of this.act){if(l.held){const k=1-Math.exp(-dt*34),o=l.p;l.p+=(l.to-l.p)*k;l.v=(l.p-o)/dt;l.tilt+=(l.tto-l.tilt)*k*.6;if(Math.abs(l.to-l.p)>.0004)moving=true;continue}
  /* critically damped spring, stepped finely so it never jumps */
  for(let h=0;h<4;h++){const e=dt/4;l.v+=(-l.k*(l.p-l.to)-2*Math.sqrt(l.k)*l.v)*e;l.p+=l.v*e}moving=true}
 while(this.act.length&&this.done(this.act[0],1))this.act.shift();while(this.act.length&&this.done(this.act[this.act.length-1],0))this.act.pop();
 this.draw();if(moving&&this.act.length)this.ask();else{this.last=0;for(const d of[1,-1,2]){const s=this.cur+d;if(s>=0&&s<this.N){this.get(this.right(s));if(!this.single)this.get(this.left(s))}}}}
done(l,e){return!l.held&&l.to===e&&Math.abs(l.p-e)<.0025&&Math.abs(l.v)<.03}
leaf(i,p,tilt){let l=this.act.find(l=>l.i===i);if(!l){l={i,p,v:0,to:p,tilt,tto:tilt,k:60};this.act.push(l);this.act.sort((a,b)=>a.i-b.i);if(this.act.length>4){const o=this.act.find(x=>!x.held&&x!==l);if(o===this.act[0]&&o.to===1)this.act.shift()}}return l}
can(d){return d>0?this.cur<this.N-1:this.cur>0}
/* finger: grab, pull, let go */
grab(d,y){if(!this.can(d)||this.calm)return null;const t=(y/this.H-.5)*2,tilt=Math.max(-1,Math.min(1,t*1.15)),l=this.leaf(d>0?this.cur:this.cur-1,d>0?0:1,tilt);l.held=true;l.d=d;l.p0=l.p;l.y0=t;l.tto=tilt;l.to=l.p;this.ask();return l}
pull(l,dx,dy){const go=-dx/(this.W*(this.single?1.15:1.7));l.to=Math.max(.004,Math.min(.996,l.p0+go));l.tto=Math.max(-1,Math.min(1,l.y0*1.15-dy/this.H*1.2));this.ask()}
drop(l,turn,vx){l.held=false;const fwd=l.d>0===turn;l.to=fwd?1:0;l.k=turn?52:90;l.v=Math.max(-5,Math.min(5,-vx*1000/(this.W*1.7)));if(turn){this.cur+=l.d;this.onturn()}this.ask()}
turn(d){if(!this.can(d))return;if(this.calm){this.cur+=d;this.onturn();this.ask();return}const l=this.leaf(d>0?this.cur:this.cur-1,d>0?0:1,.7);l.held=false;l.to=d>0?1:0;l.k=32;l.v+=d*.4;this.cur+=d;this.onturn();this.ask()}
/* lift a corner and lay it back down */
hint(){if(!this.can(1)||this.act.length||this.calm)return;const l=this.leaf(this.cur,0,.95);l.k=30;l.to=.11;l.hint=true;this.ask();setTimeout(()=>{if(l.hint&&!l.held&&l.to<.5){l.k=24;l.to=0;this.ask()}},900)}
destroy(){this.dead=true;cancelAnimationFrame(this.raf);this.cv.remove();this.gl.getExtension('WEBGL_lose_context')?.loseContext()}
}
self.PaperBook=PaperBook;
