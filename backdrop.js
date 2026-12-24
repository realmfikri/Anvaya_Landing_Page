/* Moving background for the homepage: the site's contour lines, now flowing. One small shader, capped at 30 frames a
   second. If WebGL is missing, the still contour drawing stays in place. */
window.AnvayaBackdrop=function(host){
  const c=document.createElement('canvas'),g=c.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});
  if(!g||!g.getExtension('OES_standard_derivatives')) return null;
  const V='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const F=`#extension GL_OES_standard_derivatives : enable
precision highp float;uniform vec2 r;uniform float t,s;uniform vec2 m;
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float f(vec2 p){return n(p)*.62+n(p*2.03+7.)*.27+n(p*4.1+3.)*.11;}
void main(){
  vec2 u=gl_FragCoord.xy/r.y,q=u*1.5+vec2(0.,-s*.55);
  vec2 w=vec2(f(q+t*.028),f(q+vec2(5.2,1.3)-t*.022));
  float k=f(q+w*1.7+m*.12);
  float e=k*13.,d=abs(fract(e)-.5)/fwidth(e),line=1.-smoothstep(.0,1.15,.5/fwidth(e)-d);
  float major=step(3.5,mod(floor(e+.5),4.)+.6);
  vec3 col=vec3(.040,.025,.024);
  float a=smoothstep(.45,.85,f(q*.62+w+t*.018)),b=smoothstep(.5,.9,f(q*.5-w*.8+9.-t*.015));
  col+=vec3(.30,.055,.032)*a*a*.45+vec3(.23,.12,.035)*b*b*.3;
  col+=mix(vec3(.55,.15,.11),vec3(.75,.50,.22),major)*line*mix(.16,.27,major)*(.35+.9*a+.5*b);
  gl_FragColor=vec4(col+(h(gl_FragCoord.xy+fract(t))-.5)*.012,1.);
}`;
  const sh=(k,s)=>{const o=g.createShader(k);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(o));return o;};
  const p=g.createProgram();try{g.attachShader(p,sh(g.VERTEX_SHADER,V));g.attachShader(p,sh(g.FRAGMENT_SHADER,F));}catch(e){console.warn('Backdrop off:',e.message);return null;}
  g.linkProgram(p);g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(p,0,'p');g.vertexAttribPointer(g.getAttribLocation(p,'p'),2,g.FLOAT,false,0,0);
  const U=k=>g.getUniformLocation(p,k),ur=U('r'),ut=U('t'),us=U('s'),um=U('m');let t=20,last=0,run=false,s=scrollY/innerHeight,x=0,y=0,mx=0,my=0;
  const fit=()=>{const k=Math.min(devicePixelRatio||1,innerWidth>900?1.25:1);c.width=innerWidth*k;c.height=innerHeight*k;g.viewport(0,0,c.width,c.height);};
  const api={paused:false,pause(v){api.paused=v;if(!v)wake();}};
  function loop(now){if(document.hidden||api.paused){run=false;return;}requestAnimationFrame(loop);const d=now-last;if(d<31)return;last=now;t+=Math.min(.06,d/1000);s+=(scrollY/innerHeight-s)*.12;x+=(mx-x)*.05;y+=(my-y)*.05;g.uniform2f(ur,c.width,c.height);g.uniform1f(ut,t);g.uniform1f(us,s);g.uniform2f(um,x,y);g.drawArrays(g.TRIANGLES,0,3);}
  const wake=()=>{if(!run){run=true;last=performance.now()-40;requestAnimationFrame(loop);}};
  addEventListener('resize',fit);document.addEventListener('visibilitychange',wake);addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=.5-e.clientY/innerHeight;},{passive:true});
  fit();host.replaceChildren(c);host.classList.add('live');wake();return api;
};
