/* The Earth at night turns to Indonesia as the section scrolls in. The terrain is
   NASA's Blue Marble height data and the city lights are NASA's Black Marble 2016,
   baked by design/studio/make-map.py. Mountains are raised so they can be seen, and
   the small skylines stand at big cities, more of them where the lights are brighter.
   They are not real buildings or real sizes. */
window.AnvayaGlobe=function(box,leads,list,still){
  const T=window.THREE,D=Math.PI/180,R=2;let G;try{G=new T.WebGLRenderer({antialias:true,alpha:true});}catch(e){return null;}
  const wideNow=()=>innerWidth>900;let dpr=Math.min(devicePixelRatio||1,wideNow()?1.75:1.5);G.setPixelRatio(dpr);box.append(G.domElement);
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.1,50),tilt=new T.Group(),world=new T.Group();tilt.add(world);scene.add(tilt);
  const vec=(la,lo,r)=>{const p=(90-la)*D,t=(lo+180)*D;return new T.Vector3(-r*Math.sin(p)*Math.cos(t),r*Math.cos(p),r*Math.sin(p)*Math.sin(t));};
  const CITY={Jakarta:[-6.2,106.8],Surabaya:[-7.25,112.75],Medan:[3.6,98.67],Makassar:[-5.15,119.43]};
  const LO0=92,LO1=144,LA0=-14,LA1=9,rise={value:0},clk={value:0};
  const load=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src='assets/map/'+s;});
  const tex=i=>{const t=new T.Texture(i);t.anisotropy=Math.min(8,G.capabilities.getMaxAnisotropy());t.needsUpdate=true;return t;};
  const pixels=(i,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,w,h);return x.getImageData(0,0,w,h).data;};
  const RIM='float rim(vec3 n,vec3 v){return pow(1.-max(dot(n,v),0.),4.);}';

  // thin air at the edge of the planet
  world.add(new T.Mesh(new T.SphereGeometry(R*1.035,96,96),new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,
    vertexShader:'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader:'varying vec3 n,v;void main(){float f=max(dot(n,-v),0.);gl_FragColor=vec4(.86,.62,.46,smoothstep(0.,.27,f)*.34);}'})));

  Promise.all(['world.webp','indonesia.webp','lights.webp','height.png'].map(load)).then(([w,a,l,h])=>{
    world.add(new T.Mesh(new T.SphereGeometry(R*.998,128,128),new T.ShaderMaterial({uniforms:{m:{value:tex(w)}},
      vertexShader:'varying vec2 u;varying vec3 n,v;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
      fragmentShader:`uniform sampler2D m;varying vec2 u;varying vec3 n,v;${RIM}void main(){vec3 c=texture2D(m,u).rgb,w=vec3(.043,.035,.047);c=mix(w,c,smoothstep(.012,.045,length(c-w)));float sun=clamp(dot(n,normalize(vec3(-.55,.62,.56))),0.,1.);gl_FragColor=vec4(c*(.55+.85*sun)+vec3(.62,.42,.30)*rim(n,v)*.55+(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)*.008,1.);}`})));

    // Indonesia, raised from the height data
    const GW=wideNow()?780:390,GH=wideNow()?345:172,d=pixels(h,GW,GH),P=new Float32Array(GW*GH*3),U=new Float32Array(GW*GH),V=new Float32Array(GW*GH*2),I=[];
    for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const k=j*GW+i,x=i/(GW-1),y=j/(GH-1),p=vec(LA1+(LA0-LA1)*y,LO0+(LO1-LO0)*x,1);
      P[k*3]=p.x;P[k*3+1]=p.y;P[k*3+2]=p.z;V[k*2]=x;V[k*2+1]=1-y;U[k]=d[k*4+1]/255*.006+Math.pow(d[k*4]/255,1.0)*.062*(.35+.65*d[k*4+2]/255);
      if(i&&j)I.push(k-GW-1,k-1,k-GW,k-GW,k-1,k);}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('up',new T.BufferAttribute(U,1));g.setAttribute('uv',new T.BufferAttribute(V,2));g.setIndex(I);
    const land=new T.Mesh(g,new T.ShaderMaterial({transparent:true,uniforms:{m:{value:tex(a)},l:{value:tex(l)},k:rise,t:clk},
      vertexShader:`attribute float up;uniform float k;varying vec2 u;varying vec3 n,v;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position*(${R.toFixed(1)}+up*k),1.);n=normalize(normalMatrix*position);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}`,
      fragmentShader:`uniform sampler2D m,l;uniform float k,t;varying vec2 u;varying vec3 n,v;${RIM}
        void main(){vec3 c=texture2D(m,u).rgb;float on=smoothstep(0.,.18,k*1.5-.18-u.x),q=texture2D(l,u).r,halo=texture2D(l,u,3.5).r;
        float sun=clamp(dot(n,normalize(vec3(-.55,.62,.56))),0.,1.);c=c*vec3(1.05,.96,.90)*(.35+.65*k)*(.55+.85*sun)+(vec3(1.,.84,.56)*q*1.5+vec3(1.,.56,.22)*halo*1.5)*on+vec3(.62,.42,.30)*rim(n,v)*.4;
        float e=smoothstep(0.,.07,u.x)*smoothstep(1.,.93,u.x)*smoothstep(0.,.1,u.y)*smoothstep(1.,.9,u.y);gl_FragColor=vec4(c,e);}`}));
    world.add(land);

    // a small skyline at each big city; the number and height follow how bright its lights are
    const LW=390,LH=172,q=pixels(l,LW,LH),hh=pixels(h,LW,LH),px=(la,lo)=>((Math.min(LH-1,(LA1-la)/(LA1-LA0)*LH|0))*LW+Math.min(LW-1,(lo-LO0)/(LO1-LO0)*LW|0))*4;
    const TOWNS=[[-6.35,106.85],[-7.0,107.65],[-7.1,110.4],[-7.4,112.65],[3.45,98.72],[-2.95,104.7],[.5,101.45],[-8.6,115.2],[-5.2,119.6],[-1.2,116.7]];
    const rnd=(i,j)=>{const v=Math.sin(i*12.9898+j*78.233)*43758.5453;return v-Math.floor(v);},B=[];
    TOWNS.forEach(([la,lo],c)=>{let b=0;for(let y=-1.1;y<=1.1;y+=.14)for(let x=-1.1;x<=1.1;x+=.14)b+=q[px(la+y,lo+x)]/255;b=Math.min(1,b/95);const n=Math.round(3+15*Math.sqrt(b)),w=Math.ceil(Math.sqrt(n));
      for(let i=0;i<n;i++){const x=(i%w-(w-1)/2)*.30+(rnd(i,c)-.5)*.16,y=((i/w|0)-(w-1)/2)*.30+(rnd(c,i+9)-.5)*.16,mid=Math.max(0,1-Math.hypot(x,y)/1.0),z=rnd(i+3,c+5);
        B.push([la+y,lo+x,.020+(.03+.125*Math.sqrt(b))*(.15+.85*mid)*(.2+.8*z*z),.0056+.0026*rnd(i+7,c)]);}});
    const M=new T.InstancedMesh(new T.BoxGeometry(1,1,1).translate(0,.5,0),new T.ShaderMaterial({uniforms:{k:rise},
      vertexShader:'uniform float k;attribute vec2 s;varying vec3 p,q;varying float a,h;void main(){float g=clamp(k*1.7-.25-s.x*.45,0.,1.);g=1.-pow(1.-g,3.);p=position;q=normal;a=s.x;h=s.y;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position.x,position.y*g,position.z,1.);}',
      fragmentShader:`varying vec3 p,q;varying float a,h;float r(vec2 v){return fract(sin(dot(v,vec2(12.98,78.23)))*43758.5);}
        void main(){float side=step(.5,abs(q.x)),x=mix(p.x,p.z,side)+.5;vec3 c=mix(vec3(.17,.13,.115),vec3(.36,.29,.24),side)*(.55+.6*p.y);
        if(q.y>.5)c=vec3(.34,.275,.22);else{vec2 w=vec2(x*2.,p.y*h),f=fract(w);float on=step(.34,r(floor(w)+a*91.))*step(.2,f.x)*step(f.x,.84)*step(.28,f.y)*step(f.y,.8);c=mix(c,vec3(1.,.83,.52)*(.75+.35*r(floor(w)+a*17.)),on);}
        gl_FragColor=vec4(c,1.);}`}),B.length);
    const S=new Float32Array(B.length*2),m=new T.Matrix4(),qt=new T.Quaternion(),tw=new T.Quaternion(),Yu=new T.Vector3(0,1,0),sc=new T.Vector3();
    B.forEach(([la,lo,up,f],c)=>{const p=vec(la,lo,1);qt.setFromUnitVectors(Yu,p).multiply(tw.setFromAxisAngle(Yu,.5));p.multiplyScalar(R+.002+hh[px(la,lo)]/255*.062);sc.set(f,up,f);m.compose(p,qt,sc);M.setMatrixAt(c,m);S[c*2]=(lo-LO0)/(LO1-LO0);S[c*2+1]=Math.max(2,Math.round(up/.0082));});
    M.geometry.setAttribute('s',new T.InstancedBufferAttribute(S,2));M.frustumCulled=false;world.add(M);
    size();if(still)frame(0);else wake();
  }).catch(e=>console.warn('Map images did not load.',e));

  const pins={};Object.keys(CITY).forEach(n=>{const o=new T.Group(),p=vec(...CITY[n],R*1.01);o.position.copy(p);o.lookAt(p.clone().multiplyScalar(2));
    const pole=new T.Mesh(new T.CylinderGeometry(.0018,.0018,.17,8,1,true),new T.MeshBasicMaterial({color:0xfff1ea}));pole.rotation.x=Math.PI/2;pole.position.z=.085;
    const head=new T.Mesh(new T.SphereGeometry(.013,24,24),new T.MeshBasicMaterial({color:0xe6493d}));head.position.z=.17;o.add(pole,head);o.head=head;world.add(o);pins[n]=o;});

  const mid=vec(-2.2,116.5,1),base=new T.Quaternion().setFromUnitVectors(mid,new T.Vector3(0,0,1)),up=new T.Vector3(0,1,0).applyQuaternion(base);base.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),Math.atan2(up.x,up.y)));
  leads.innerHTML=[...list.children].map(()=>'<path pathLength="1"/>').join('');
  const AT={Jakarta:[-.1,.2],Surabaya:[.03,.28],Medan:[-.04,-.16],Makassar:[.12,-.2]};      // card offset from its city, share of the stage
  let W=0,H=0,wide=false,near=5,e=still?1:0,x=0,y=0,tx=0,ty=0,run=false,seen=false,last=0,slow=16,frames=0;const v=new T.Vector3(),spin=new T.Quaternion(),Y=new T.Vector3(0,1,0);
  function pose(k,sway){const o=1-Math.pow(1-k,3);rise.value=Math.max(0,(o-.35)/.65);spin.setFromAxisAngle(Y,(1-o)*1.5+sway+x*.16);world.quaternion.copy(base).premultiply(spin);tilt.rotation.x=-.42*o+y*.10;cam.position.z=near+(1-o)*2.4;}
  const where=n=>{pins[n].head.getWorldPosition(v).project(cam);return[(v.x+1)/2*W,(1-v.y)/2*H];};
  function wires(){if(!wide)return;[...list.children].forEach((li,i)=>{const [a,b]=where(li.dataset.city),l=li.L,t=li.T,below=t>b,cx=Math.min(l+li.offsetWidth-20,Math.max(l+20,a)),cy=below?t:t+li.offsetHeight,p=leads.children[i];p.setAttribute('d',`M${cx} ${cy}V${(cy+(b-cy)*.45).toFixed(1)}L${a.toFixed(1)} ${(b+(below?7:-7)).toFixed(1)}`);if(li.dataset.on)p.classList.add('on');});}
  function place(){const w=list.parentNode;pose(1,0);scene.updateMatrixWorld(true);cam.updateMatrixWorld();[...list.children].forEach(li=>{if(!wide){li.style.left=li.style.top='';return;}const [a,b]=where(li.dataset.city),[dx,dy]=AT[li.dataset.city];li.L=Math.min(W-li.offsetWidth-28,Math.max(W*.42,a+dx*W-(dx<0?li.offsetWidth*.3:0)));li.T=Math.min(H-li.offsetHeight-30,Math.max(96,b+dy*H-(dy<0?li.offsetHeight:0)));li.style.left=li.L-w.offsetLeft+'px';li.style.top=li.T-w.offsetTop+'px';});}
  function frame(dt){
    const r=box.getBoundingClientRect(),goal=still?1:Math.min(1,Math.max(0,(innerHeight-r.top)/(innerHeight*.95)));e+=(goal-e)*(still?1:.075);x+=(tx-x)*.05;y+=(ty-y)*.05;clk.value+=dt;
    pose(e,still?0:Math.sin(clk.value*.22)*.05);Object.values(pins).forEach(o=>{o.visible=rise.value>.05;});
    scene.updateMatrixWorld(true);cam.updateMatrixWorld();G.render(scene,cam);wires();
  }
  function loop(now){if(!seen||document.hidden){run=false;return;}const raw=now-last;last=now;frame(api.paused?0:Math.min(.05,raw/1000));if(raw<400&&++frames>20){slow=slow*.95+raw*.05;if(frames>90&&slow>42&&dpr>.8){dpr*=.8;frames=0;slow=16;G.setPixelRatio(dpr);size();}}requestAnimationFrame(loop);}
  const wake=()=>{if(!run&&seen&&!still){run=true;last=performance.now();requestAnimationFrame(loop);}};
  const api={paused:false,pause(p){api.paused=p;if(!p)wake();}};
  function size(){W=box.clientWidth;H=box.clientHeight;if(!W)return;wide=wideNow();G.setPixelRatio(Math.min(dpr,2700/W));G.setSize(W,H,false);cam.aspect=W/H;near=wide?Math.max(4.5,7.75-W/H*1.95):Math.max(4.6,6.3-W/H*1.5);cam.clearViewOffset();if(wide)cam.setViewOffset(W,H,-W*.2,-H*.35,W,H);else cam.setViewOffset(W,H,0,-H*.36,W,H);cam.updateProjectionMatrix();place();if(still)frame(0);else wake();}
  new ResizeObserver(size).observe(box);
  new IntersectionObserver(a=>{seen=a[0].isIntersecting;wake();},{rootMargin:'60px'}).observe(box);
  document.addEventListener('visibilitychange',wake);
  if(!still)addEventListener('pointermove',a=>{tx=a.clientX/innerWidth-.5;ty=a.clientY/innerHeight-.5;},{passive:true});
  return api;
};
