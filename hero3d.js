/* Anvaya hero: a file drawer of 240 candidate cards. A reading light passes
   over the rows, the strongest five rise out of the stack, and the light comes
   back every few seconds. Scrolling flies the camera in over the cards.
   Also used by design/studio to render the still image shown before 3D loads. */
(function(){
  const COLS=12, ROWS=20, W=1.5, H=2.05;
  const LIFTED=[[7,5,'red'],[9,8,'gold'],[7,11,'gold'],[9,14,'gold'],[11,12,'gold']];

  function faceTexture(T,bg,ink){
    const c=document.createElement('canvas'); c.width=300; c.height=410; const x=c.getContext('2d');
    x.fillStyle=bg; x.fillRect(0,0,300,410); x.fillStyle=ink;
    x.beginPath(); x.arc(72,78,36,0,7); x.fill();
    const bar=(a,b,w,h)=>{x.beginPath();x.roundRect(a,b,w,h,h/2);x.fill();};
    bar(126,54,130,18); x.globalAlpha=.55; bar(126,88,88,13);
    [160,200,240,300,340].forEach((y,i)=>bar(36,y,[228,196,212,150,184][i],13));
    const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; t.anisotropy=8; return t;
  }
  function cardGeometry(T){
    const r=.13,w=W/2,h=H/2,s=new T.Shape();
    s.moveTo(-w+r,-h); s.lineTo(w-r,-h); s.quadraticCurveTo(w,-h,w,-h+r); s.lineTo(w,h-r); s.quadraticCurveTo(w,h,w-r,h);
    s.lineTo(-w+r,h); s.quadraticCurveTo(-w,h,-w,h-r); s.lineTo(-w,-h+r); s.quadraticCurveTo(-w,-h,-w+r,-h);
    const g=new T.ExtrudeGeometry(s,{depth:.045,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelOffset:-.012,bevelSegments:2,curveSegments:5});
    const p=g.attributes.position,u=g.attributes.uv;
    for(let i=0;i<p.count;i++) u.setXY(i,(p.getX(i)+w)/W,(p.getY(i)+h)/H);
    g.translate(0,H/2,0); return g;
  }
  function environment(T,R){
    const E=new T.Scene(); E.background=new T.Color(0x0d0706);
    [[0,9,2,12,.6,5,[7,6.4,6]],[-10,3,-3,.6,8,8,[7,1.1,.7]],[10,4,1,.6,7,7,[5,3,1.1]],[0,2,12,9,3,.5,[.7,.55,.5]]].forEach(([x,y,z,a,b,c,k])=>{
      const m=new T.Mesh(new T.BoxGeometry(a,b,c),new T.MeshBasicMaterial({color:new T.Color(...k)})); m.position.set(x,y,z); E.add(m);
    });
    const g=new T.PMREMGenerator(R),t=g.fromScene(E,.035).texture; g.dispose(); return t;
  }
  function build(T,R,lift,swell){
    const LIFT=lift||LIFTED;
    R.toneMapping=T.ACESFilmicToneMapping; R.toneMappingExposure=1.12;
    R.shadowMap.enabled=true; R.shadowMap.type=T.PCFSoftShadowMap;
    const scene=new T.Scene(); scene.fog=new T.Fog(0x0b0707,12,24); scene.environment=environment(T,R);
    const cam=new T.PerspectiveCamera(30,1,.1,60);
    const key=new T.DirectionalLight(0xffe9dc,2.1); key.position.set(-5,9,5); key.castShadow=true;
    key.shadow.mapSize.set(2048,2048); Object.assign(key.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:1,far:30}); key.shadow.bias=-.0006; key.shadow.normalBias=.02;
    const rim=new T.PointLight(0xe6493d,150,22,1.7); rim.position.set(-7,4,-7);
    const warm=new T.PointLight(0xe3a857,60,18,1.8); warm.position.set(9,4,-2);
    const read=new T.PointLight(0xffb27a,0,6,1.6); scene.add(key,rim,warm,read);

    const geo=cardGeometry(T);
    const skin=(bg,ink,e)=>{const map=faceTexture(T,bg,ink);return new T.MeshPhysicalMaterial({map,roughness:.42,metalness:0,clearcoat:.55,clearcoatRoughness:.3,emissive:e?0xffffff:0x000000,emissiveMap:e?map:null,emissiveIntensity:e||0});};
    const dark=skin('#2a1c1a','#6d5049',0), lit={red:skin('#e6493d','#fff1ea',.3),gold:skin('#e3a857','#3b2310',.2)};
    const N=COLS*ROWS,field=new T.InstancedMesh(geo,dark,N-LIFT.length); field.castShadow=field.receiveShadow=true;
    const G=new T.Group(); G.add(field); scene.add(G);
    const at=(c,r)=>[(c-(COLS-1)/2)*1.68,-(r-(ROWS-1)/2)*.66];
    const slots=[],risers=[]; let i=0;
    for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){
      const l=LIFT.find(a=>a[0]===c&&a[1]===r),[x,z]=at(c,r);
      if(l){const m=new T.Mesh(geo,lit[l[2]]); m.castShadow=m.receiveShadow=true; m.position.set(x,0,z); G.add(m); risers.push({m,z,k:risers.length});}
      else slots.push({i:i++,x,z,j:(Math.sin(c*12.9+r*78.2)*43758.5)%1});
    }
    const floor=new T.Mesh(new T.PlaneGeometry(60,60),new T.MeshStandardMaterial({color:0x0b0707,roughness:1})); floor.rotation.x=-Math.PI/2; floor.receiveShadow=true; scene.add(floor);

    const o=new T.Object3D(),out=v=>1-Math.pow(1-Math.min(1,Math.max(0,v)),4),zf=at(0,0)[1],zb=at(0,ROWS-1)[1];
    function update(t){ dm.uniforms.t.value=t;                       // t in seconds, settled after 4.6
      const q=t<4.6?t:(t-4.6)%9-3,scan=zf+1.5+(zb-zf-3)*Math.min(1,Math.max(0,q)/2.6),lit=q>0&&q<2.9;
      read.position.set(0,3.4,scan); read.intensity=lit?46*Math.sin(q/2.9*Math.PI):0;
      slots.forEach(s=>{const d=(s.z-scan)/1.1,w=lit?Math.exp(-d*d):0; o.position.set(s.x+s.j*.05,w*(swell||.16),s.z); o.rotation.set(-.2+s.j*.035+w*.24,s.j*.02,0); o.updateMatrix(); field.setMatrixAt(s.i,o.matrix);});
      field.instanceMatrix.needsUpdate=true;
      risers.forEach(a=>{const e=out((t-1.5-a.k*.32)/1.5); const live=Math.max(0,Math.min(1,(t-3.4)/1.5)); a.m.position.y=e*(a.k?1.12:1.5)+Math.sin(t*1.15+a.k*1.3)*.085*live; a.m.rotation.set(-.2+e*.1+Math.sin(t*.8+a.k)*.02*live,Math.sin(t*.6+a.k*2)*.07*live,0);});
    }
    const DP=[]; for(let i=0;i<170;i++)DP.push(((i*.618)%1-.5)*20,((i*.382)%1)*5+.6,((i*.271)%1-.5)*14);
    const dg=new T.BufferGeometry(); dg.setAttribute('position',new T.Float32BufferAttribute(DP,3));
    const dm=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,uniforms:{t:{value:0}},vertexShader:'uniform float t;varying float a;void main(){vec3 q=position;q.y=mod(q.y+t*.16,5.6);q.x+=sin(t*.3+position.z*2.)*.3;vec4 p=modelViewMatrix*vec4(q,1.);a=smoothstep(0.,.8,q.y)*smoothstep(5.6,4.2,q.y)*(.4+.6*abs(sin(t+position.x*7.)));gl_PointSize=42./-p.z;gl_Position=projectionMatrix*p;}',fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.62,.32)*smoothstep(.5,0.,d)*a*.8,1.);}'});
    G.add(new T.Points(dg,dm));
    function frame(w,h,s){                    // s: 0 at the top of the page, 1 when the hero has scrolled away
      s=s||0;                      // keep the drawer in the right-hand side on wide screens
      const a=w/h; cam.aspect=a; cam.fov=a>1.2?30:38; cam.position.set((a>1.2?-4.6:-1.6)+s*3.2,6.3-s*2.9,12.6-s*5.4); cam.lookAt((a>1.2?-.35:2.1)+s*1.6,(a>1.2?1.5:1.1)+s*.3,-s*3); cam.updateProjectionMatrix();
    }
    return {scene,cam,key,G,update,frame,END:4.6};
  }
  window.AnvayaCards={build,environment};

  // close: the scene at the end of the page. One card rises as you arrive, and the camera settles with the scroll.
  window.AnvayaHero=function(box,close){
    const T=window.THREE; let R; try{R=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});}catch(e){return null;}
    let dpr=Math.min(devicePixelRatio||1,innerWidth>900?1.6:1.3); R.setPixelRatio(dpr); const S=close?build(T,R,[[6,5,'red']],.42):build(T,R); if(close)S.frame=(w,h,s)=>{const k=1-s;S.cam.aspect=w/h;S.cam.fov=30;S.cam.position.set(.84-k*1.4,4.9+k*2.4,13.4+k*3);S.cam.lookAt(.84,2.05-k*.5,0);S.cam.updateProjectionMatrix();}; let drawn=false; if(close||innerWidth<=900)S.key.shadow.mapSize.set(1024,1024);
    let t=0,last=0,run=false,seen=true,tx=0,ty=0,x=0,y=0,s=0,w=0,h=0,slow=16,n=0;
    const api={paused:false,pause(p){api.paused=p;if(!p)wake();}};
    function loop(now){
      if(!seen||document.hidden||(api.paused&&drawn)){run=false;return;} if(api.paused)t=S.END; drawn=true;
      const raw=now-last; last=now; t+=Math.min(.05,raw/1000);
      x+=(tx-x)*.05; y+=(ty-y)*.05; const b=close&&box.getBoundingClientRect(); s+=((close?Math.min(1,Math.max(0,(innerHeight-b.top)/b.height)):Math.min(1,scrollY/innerHeight))-s)*.1;
      S.G.rotation.set(y*.05,x*.12+Math.sin(t*.16)*.035,0); S.frame(w,h,s); S.update(t); R.render(S.scene,S.cam);
      if(raw<400&&++n>20){slow=slow*.95+raw*.05; if(n>90&&slow>42&&dpr>.8){dpr*=.8;n=0;slow=16;R.setPixelRatio(dpr);R.setSize(w,h,false);}}
      requestAnimationFrame(loop);
    }
    const wake=()=>{if(!run){run=true;last=performance.now();requestAnimationFrame(loop);}};
    new ResizeObserver(()=>{w=box.clientWidth;h=box.clientHeight;if(!w)return;R.setPixelRatio(Math.min(dpr,2700/w));R.setSize(w,h,false);wake();}).observe(box);
    new IntersectionObserver(e=>{seen=e[0].isIntersecting;if(seen)wake();}).observe(box);
    document.addEventListener('visibilitychange',wake);
    addEventListener('pointermove',e=>{tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5;},{passive:true});
    box.append(R.domElement); requestAnimationFrame(()=>box.classList.add('live')); return api;
  };
})();
