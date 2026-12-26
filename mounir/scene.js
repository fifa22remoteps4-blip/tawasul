/* مشهد المنير ثلاثي الأبعاد: سيارة تُبنى من مقاطع عرضية، داخل حلقة الشعار. بلا نماذج جاهزة. */
const Stage = (() => {
  const noop = { ok:false, show(){}, drive(){}, depart(){}, boot(){} };
  if (!window.THREE) return noop;
  const T3 = THREE, still = matchMedia("(prefers-reduced-motion:reduce)").matches;

  /* منحنى أملس لا يتجاوز نقاطه */
  function curve(p){
    const n=p.length, d=[], m=[];
    for(let i=0;i<n-1;i++) d.push((p[i+1][1]-p[i][1])/(p[i+1][0]-p[i][0]));
    m[0]=d[0]; m[n-1]=d[n-2];
    for(let i=1;i<n-1;i++) m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);
    return x=>{
      if(x<=p[0][0]) return p[0][1]; if(x>=p[n-1][0]) return p[n-1][1];
      let i=0; while(x>p[i+1][0]) i++;
      const h=p[i+1][0]-p[i][0], t=(x-p[i][0])/h, a=t*t, b=a*t;
      return (2*b-3*a+1)*p[i][1]+(b-2*a+t)*h*m[i]+(3*a-2*b)*p[i+1][1]+(b-a)*h*m[i+1];
    };
  }
  /* المقدمة باتجاه +x، القياسات بالمتر */
  /* نصف الطول، نصف العرض، نصف قطر العجلة، محورا العجلات: من القياسات المعلنة لكل طراز */
  const SPEC = {
    "mg-zs":{L:2.16,w:.9,R:.345,ax:[-1.34,1.245],sill:.3,suv:1,spokes:5,
      top:[[-2.16,.8],[-2.1,1.0],[-1.7,1.05],[-.4,1.01],[.92,1.0],[1.62,.97],[2.04,.93],[2.16,.86]],
      roof:[[-2.04,1.03],[-1.72,1.44],[-.8,1.6],[.02,1.59],[1.0,.99]], rx:[-1.66,.06], bp:-.36, cp:-1.28},
    elantra:{L:2.355,w:.912,R:.335,ax:[-1.24,1.48],sill:.22,spokes:10,
      top:[[-2.355,.74],[-2.3,.98],[-1.85,1.02],[-.6,.95],[.95,.88],[1.7,.83],[2.2,.76],[2.355,.68]],
      roof:[[-2.0,1.0],[-1.1,1.29],[-.35,1.4],[.22,1.37],[1.22,.86]], rx:[-1.02,.26], bp:-.28, cp:-1.16},
    corolla:{L:2.315,w:.89,R:.325,ax:[-1.325,1.375],sill:.23,spokes:5,
      top:[[-2.315,.68],[-2.25,.94],[-1.8,1.0],[-.6,.95],[.9,.91],[1.62,.86],[2.15,.79],[2.315,.7]],
      roof:[[-1.86,.98],[-1.12,1.33],[-.4,1.425],[.12,1.4],[1.08,.89]], rx:[-1.0,.16], bp:-.34, cp:-1.14},
    sportage:{L:2.33,w:.933,R:.37,ax:[-1.345,1.41],sill:.31,suv:1,spokes:6,
      top:[[-2.33,.82],[-2.25,1.04],[-1.8,1.1],[-.4,1.04],[1.0,1.03],[1.75,1.0],[2.22,.96],[2.33,.89]],
      roof:[[-2.2,1.08],[-1.8,1.46],[-.8,1.63],[.05,1.61],[1.1,1.02]], rx:[-1.72,.1], bp:-.36, cp:-1.36},
    gv80:{L:2.47,w:.985,R:.41,ax:[-1.33,1.625],sill:.31,suv:1,lux:1,spokes:7,
      top:[[-2.47,.8],[-2.4,1.0],[-1.95,1.08],[-.4,1.07],[1.15,1.07],[1.95,1.05],[2.38,1.02],[2.47,.95]],
      roof:[[-2.3,1.06],[-1.7,1.46],[-.75,1.68],[.12,1.66],[1.2,1.05]], rx:[-1.6,.16], bp:-.34, cp:-1.4},
    gle:{L:2.46,w:.973,R:.4,ax:[-1.39,1.6],sill:.31,suv:1,lux:1,spokes:5,
      top:[[-2.46,.84],[-2.4,1.06],[-1.9,1.13],[-.4,1.1],[1.1,1.09],[1.85,1.06],[2.36,1.01],[2.46,.92]],
      roof:[[-2.32,1.11],[-1.98,1.52],[-.9,1.73],[.08,1.71],[1.12,1.07]], rx:[-1.8,.12], bp:-.34, cp:-1.3}
  };

  const M = {
    glass:new T3.MeshPhysicalMaterial({color:0x0a0d12,metalness:.2,roughness:.04,clearcoat:1,envMapIntensity:.55,side:T3.DoubleSide}),
    black:new T3.MeshStandardMaterial({color:0x0c0c0d,roughness:.6,metalness:0,envMapIntensity:.18}),
    tire:new T3.MeshStandardMaterial({color:0x0d0d0e,roughness:.9,envMapIntensity:.15}),
    rim:new T3.MeshStandardMaterial({color:0xe6e6e8,roughness:.22,metalness:1}),
    void:new T3.MeshBasicMaterial({color:0x050505}),
    lamp:new T3.MeshBasicMaterial({color:0xffffff}),
    dark:new T3.MeshStandardMaterial({color:0x15171b,roughness:.15,metalness:.4,envMapIntensity:.6}),
    tail:new T3.MeshBasicMaterial({color:0xff1a12}),
    seam:new T3.LineBasicMaterial({color:0x000000,transparent:true,opacity:.45})
  };

  const bend=(L,w)=>(x,z)=>{ const q=Math.max(0,Math.abs(x)/L-.62)/.38; return x-Math.sign(x)*.3*q*q*Math.pow(Math.min(1,Math.abs(z)/w),2.2); };
  function warp(m,f){ const p=m.geometry.attributes.position; for(let i=0;i<p.count;i++) p.setX(i,f(p.getX(i),p.getZ(i))); m.geometry.computeVertexNormals(); return m; }
  function loft(xs, section, NV, pick, mats){
    const pos=[], groups=mats.map(()=>[]), W=NV*2+1;
    xs.forEach(x=>{
      const c=new T3.CatmullRomCurve3(section(x).map(q=>new T3.Vector3(0,q[1],q[0])),false,"catmullrom",.35);
      const half=[]; for(let j=0;j<=NV;j++) half.push(c.getPoint(j/NV));
      for(let j=0;j<=NV;j++) pos.push(x,half[j].y,half[j].z);
      for(let j=NV-1;j>=0;j--) pos.push(x,half[j].y,-half[j].z);
    });
    for(let i=0;i<xs.length-1;i++) for(let j=0;j<W-1;j++){
      const v=(j<NV? j+.5 : W-1-j-.5)/NV, g=groups[pick((xs[i]+xs[i+1])/2,v)];
      const a=i*W+j,b=a+1,c=a+W,d=c+1; g.push(a,c,b,b,c,d);
    }
    const geo=new T3.BufferGeometry();
    geo.setAttribute("position",new T3.Float32BufferAttribute(pos,3));
    const idx=[]; groups.forEach((g,k)=>{ geo.addGroup(idx.length,g.length,k); idx.push(...g); });
    geo.setIndex(idx); geo.computeVertexNormals();
    return new T3.Mesh(geo,mats);
  }

  function buildCar(kind,color){
    const s=SPEC[kind]||SPEC.corolla, car=new T3.Group(), top=curve(s.top), roof=curve(s.roof);
    const paint=new T3.MeshPhysicalMaterial({color:new T3.Color(color).convertSRGBToLinear(),metalness:.12,roughness:.34,clearcoat:.9,clearcoatRoughness:.04,envMapIntensity:1.05,side:T3.DoubleSide});
    const wid=x=>s.w*(1-.2*Math.pow(Math.abs(x)/s.L,7));
    const Ra=s.R+.065;
    const sill=x=>{
      let y=s.sill+.1*Math.pow(Math.abs(x)/s.L,8);
      s.ax.forEach(a=>{ const q=Ra*Ra-(x-a)*(x-a); if(q>0) y=Math.max(y,s.R+Math.sqrt(q)); });
      return y;
    };
    const sec=x=>{ const w=wid(x),y0=sill(x),h=top(x),H=h-y0;
      return [[.94*w,y0],[.985*w,y0+.3*H],[w,y0+.6*H],[.965*w,h-.13*Math.min(1,H/.4)],[.9*w,h-.03],[.72*w,h+.005],[.38*w,h+.02],[0,h+.025]]; };
    const xs=[]; for(let i=0;i<=150;i++) xs.push(-s.L+2*s.L*i/150);
    s.ax.forEach(a=>[-1,1].forEach(k=>{ xs.push(a+k*Ra,a+k*Ra*.995,a+k*Ra*.97); }));
    xs.sort((a,b)=>a-b);
    const bd=bend(s.L,s.w); car.add(warp(loft(xs,sec,26,(x,v)=>v<(s.suv&&!s.lux?.24:.12)&&Math.abs(x)<s.L*.93?1:0,[paint,M.black]),bd));

    /* إغلاق المقدمة والمؤخرة */
    [-1,1].forEach(k=>{
      const x=k*s.L, p=sec(x);
      
      /* شبكة دقيقة كي تنحني الواجهة مع الهيكل */
      const N=28,P=[],I=[],zc=p.map(q=>q[0]),yc=p.map(q=>q[1]);
      const top0=z=>{ for(let i=3;i<p.length-1;i++) if(z<=zc[i]&&z>=zc[i+1]){ const t=(zc[i]-z)/(zc[i]-zc[i+1]||1); return yc[i]+(yc[i+1]-yc[i])*t; } return yc[3]; };
      for(let a=0;a<=N;a++) for(let b=0;b<=10;b++){ const z=(a/N*2-1)*zc[2],az=Math.abs(z),lo=yc[0]+(az>zc[0]?(az-zc[0])*2:0),hi=top0(az),t=b/10; P.push(x+k*.05*Math.sin(Math.PI*t),lo+(hi-lo)*t,z); }
      for(let a=0;a<N;a++) for(let b=0;b<10;b++){ const q=a*11+b; k>0?I.push(q,q+1,q+11,q+1,q+12,q+11):I.push(q,q+11,q+1,q+1,q+11,q+12); }
      const g=new T3.BufferGeometry(); g.setAttribute("position",new T3.Float32BufferAttribute(P,3)); g.setIndex(I);
      car.add(warp(new T3.Mesh(g,paint),bd));
    });

    /* المقصورة: زجاج وأعمدة وسقف */
    const g0=s.roof[0][0], g1=s.roof[s.roof.length-1][0], gx=[]; for(let i=0;i<=90;i++) gx.push(g0+(g1-g0)*i/90);
    const cab=x=>{ const w=wid(x),b=top(x)-.03,r=Math.max(roof(x),b+.02),H=r-b;
      return [[.9*w,b],[.9*w-.17*H/.6,b+.8*H],[.9*w-.25*H/.6,r-.02],[.42*w,r+.015],[0,r+.025]]; };
    car.add(warp(loft(gx,cab,24,(x,v)=>{
      if(v>.5) return (x>s.rx[0]&&x<s.rx[1])?0:1;
      if(v>.27) return 0;
      if(roof(x)-top(x)<.1||x<s.cp) return 0;
      return Math.abs(x-s.bp)<.05?2:1;
    },[paint,M.glass,M.black]),bd));

    const box=(w,h,d,m,x,y,z,ry=0,rz=0)=>{ const b=new T3.Mesh(new T3.BoxGeometry(w,h,d),m); b.position.set(x,y,z); b.rotation.set(0,ry,rz); car.add(b); return b; };
    box(s.L*1.7,.34,s.w*1.28,M.void,0,s.R+.12,0);
    const fw=wid(s.L), lo=sill(s.L), fh=top(s.L), rh=top(-s.L);
    /* لوحة على الواجهة: حدّاها الأسفل والأعلى دالّتان في بُعد النقطة عن المنتصف (0 المنتصف، 1 الجانب) */
    const face=(k,a,b,lo_,hi_,m,out=.08)=>{ const P=[],I=[],n=30,r=5,y0=k>0?lo:sill(-s.L),y1=k>0?fh:rh; for(let i=0;i<=n;i++){ const u=a+(b-a)*i/n,z=u*fw,q=Math.abs(u),l=lo_(q),h=Math.max(l,hi_(q));
        for(let e=0;e<=r;e++){ const y=l+(h-l)*e/r,t=Math.max(0,Math.min(1,(y-y0)/(y1-y0))); P.push(bd(k*(s.L+.05*Math.sin(Math.PI*t)),z)+k*((out-.08)*.8+.014+.02*q*q),y,z); }
        if(i<n) for(let e=0;e<r;e++){ const o=i*(r+1)+e; I.push(o,o+1,o+r+1,o+1,o+r+2,o+r+1); } }
      const g=new T3.BufferGeometry(); g.setAttribute("position",new T3.Float32BufferAttribute(P,3)); g.setIndex(I); g.computeVertexNormals(); const q=new T3.Mesh(g,m.clone()); q.material.side=T3.DoubleSide; car.add(q); };
    const C=v=>()=>v, F=t=>lo+(fh-lo)*t, B=t=>lo+(rh-lo)*t, both=(k,a,b,l,h,m,o)=>{ face(k,a,b,l,h,m,o); face(k,-b,-a,l,h,m,o); };
    const slats=(n,w,t0,t1,o=.09)=>{ for(let i=1;i<=n;i++){ const y=F(t0+(t1-t0)*i/(n+1)); face(1,-w,w,C(y-.005),C(y+.005),M.rim,o); } };
    const lamp=(a,b,t0,t1,rise)=>{ both(1,a,b,q=>F(t0)+rise*(q-a),q=>F(t1)+rise*(q-a),M.dark,.083); };
    ({
      "mg-zs"(){ face(1,-.6,.6,q=>F(.3)+.08*q,q=>F(.74)-.03*q,M.black); slats(4,.52,.32,.7);
        lamp(.6,.98,.62,.86,.03); both(1,.64,.98,q=>F(.8)+.03*(q-.6),q=>F(.85)+.03*(q-.6),M.lamp,.09);
        face(1,-.7,.7,C(F(.06)),C(F(.2)),M.black);
        both(-1,.5,.98,C(B(.66)),C(B(.86)),M.tail); both(-1,.56,.92,C(B(.71)),C(B(.8)),M.dark,.085); },
      elantra(){ face(1,-.74,.74,q=>F(.16)+.14*q*q,q=>F(.72)-.1*q*q,M.black); slats(6,.5,.2,.66);
        lamp(.56,.99,.62,.84,.05); both(1,.6,.99,q=>F(.78)+.05*(q-.56),q=>F(.82)+.05*(q-.56),M.lamp,.09);
        face(-1,-.98,.98,C(B(.76)),C(B(.81)),M.tail); both(-1,.6,.98,C(B(.62)),C(B(.66)),M.tail); both(-1,.6,.66,C(B(.6)),C(B(.86)),M.tail); },
      corolla(){ face(1,-.72,.72,q=>F(.08)-.02*q,q=>F(.52)-.12*q*q,M.black); slats(5,.6,.1,.44); face(1,-.5,.5,C(F(.68)),C(F(.75)),M.black);
        lamp(.42,.99,.62,.84,.06); both(1,.48,.99,q=>F(.65)+.07*(q-.42),q=>F(.7)+.07*(q-.42),M.lamp,.09);
        both(-1,.42,.98,C(B(.66)),C(B(.84)),M.tail); face(-1,-.42,.42,C(B(.76)),C(B(.79)),M.rim); },
      sportage(){ face(1,-.7,.7,q=>F(.3)+.05*q,q=>F(.8)-.02*q,M.black); slats(5,.6,.34,.76);
        lamp(.68,.99,.42,.86,0); both(1,.7,.78,q=>F(.4)+(q-.7)*1.0,q=>F(.86),M.lamp,.09); both(1,.76,.98,C(F(.8)),C(F(.86)),M.lamp,.09);
        face(1,-.66,.66,C(F(.06)),C(F(.2)),M.black);
        face(-1,-.98,.98,C(B(.8)),C(B(.835)),M.tail); both(-1,.56,.98,q=>B(.62)+.08*(q-.56),C(B(.83)),M.tail); },
      gv80(){ face(1,-.5,.5,q=>F(.12)+.36*Math.max(0,q-.12)*1.05,q=>F(.93)-.03*q,M.black); slats(7,.4,.42,.9); 
        both(1,.56,.99,C(F(.8)),C(F(.85)),M.lamp,.09); both(1,.56,.99,C(F(.66)),C(F(.71)),M.lamp,.09); both(1,.54,.99,C(F(.63)),C(F(.88)),M.dark,.083);
        face(1,-.82,.82,C(F(.04)),C(F(.1)),M.rim);
        both(-1,.44,.98,C(B(.8)),C(B(.84)),M.tail); both(-1,.44,.98,C(B(.67)),C(B(.71)),M.tail); },
      gle(){ face(1,-.5,.5,q=>F(.36)+.03*q,q=>F(.88)-.17*Math.pow(q/.5,3)*.5,M.black); face(1,-.5,.5,C(F(.58)),C(F(.63)),M.rim,.092); slats(4,.44,.36,.6);
        lamp(.56,.98,.56,.88,.02); both(1,.58,.98,q=>F(.83)+.02*(q-.56),q=>F(.88)+.02*(q-.56),M.lamp,.09); both(1,.64,.78,C(F(.63)),C(F(.76)),M.lamp,.088);
        face(1,-.76,.76,C(F(.06)),C(F(.22)),M.black); face(1,-.76,.76,C(F(.04)),C(F(.06)),M.rim,.09);
        both(-1,.42,.98,C(B(.66)),C(B(.86)),M.tail); face(-1,-.42,.42,C(B(.8)),C(B(.825)),M.rim); }
    }[kind]||(()=>{}))();
    face(-1,-.8,.8,C(B(.04)),C(B(s.lux?.26:.3)),M.black); face(-1,-.3,.3,C(B(.38)),C(B(.54)),M.rim,.085);
    /* حافة النوافذ وقضبان السقف */
    const wire=(f,x0,x1,r,m)=>{ [-1,1].forEach(z=>{ const p=[]; for(let i=0;i<=30;i++){ const x=x0+(x1-x0)*i/30,q=f(x); p.push(new T3.Vector3(bd(x,q[0]),q[1],z*q[0])); } car.add(new T3.Mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3(p),40,r,6,false),m)); }); };
    wire(x=>[wid(x)*.905,top(x)+.004],s.cp-.25,g1-.12,.009,M.rim);
    if(s.suv) wire(x=>[wid(x)*.9-.25,roof(x)+.035],s.rx[0]+.1,s.rx[1]-.1,.016,s.lux?M.rim:M.black);
    if(s.suv&&!s.lux) s.ax.forEach(a=>[-1,1].forEach(z=>{ const p=new T3.Mesh(new T3.TorusGeometry(Ra+.02,.034,8,40,Math.PI),M.black); p.position.set(a,s.R,z*(s.w-.035)); car.add(p); }));
    [-1,1].forEach(z=>{
      const mir=new T3.Mesh(new T3.SphereGeometry(.1,20,14),paint); mir.scale.set(.75,.6,1.1);
      mir.position.set(g1-.42,top(g1-.42)+.1,z*(s.w+.07)); car.add(mir);
      [.62,s.bp,s.cp+.12].forEach(x=>{
        const c=new T3.CatmullRomCurve3(sec(x).slice(0,4).map(q=>new T3.Vector3(x,q[1],z*(q[0]+.004))),false,"catmullrom",.35);
        car.add(new T3.Line(new T3.BufferGeometry().setFromPoints(c.getPoints(14)),M.seam));
      });
      [.28,-.7].forEach(x=>box(.17,.022,.03,M.rim,x,top(x)-.17,z*(wid(x)*.985)));
    });

    /* العجلات */
    const wheels=[];
    s.ax.forEach(a=>[-1,1].forEach(z=>{
      const w=new T3.Group(), r=s.R;
      const tire=new T3.Mesh(new T3.CylinderGeometry(r,r,.23,44),M.tire); tire.rotation.x=Math.PI/2; w.add(tire);
      const lip=new T3.Mesh(new T3.TorusGeometry(r*.74,.018,10,44),M.rim); lip.position.z=z*.118; w.add(lip);
      const disk=new T3.Mesh(new T3.CircleGeometry(r*.73,40),M.black); disk.position.z=z*.117; if(z<0) disk.rotation.y=Math.PI; w.add(disk);
      for(let k=0;k<s.spokes;k++) (s.spokes>7?[0]:s.spokes>5?[-.07,.07]:[-.13,.13]).forEach(o=>{
        const sp=new T3.Mesh(new T3.BoxGeometry(r*.7,.03,.02),M.rim), t=k*Math.PI*2/s.spokes+o;
        sp.position.set(Math.cos(t)*r*.37,Math.sin(t)*r*.37,z*.125); sp.rotation.z=t; w.add(sp); });
      const hub=new T3.Mesh(new T3.CylinderGeometry(.05,.05,.03,20),M.rim); hub.rotation.x=Math.PI/2; hub.position.z=z*.13; w.add(hub);
      w.position.set(a,r,z*(s.w-.125)); car.add(w); wheels.push(w);
    }));
    car.userData={wheels,R:s.R,paint};
    return car;
  }

  let ren,scene,cam,holder,car,ring,dashes=[],el,on=true,last=0;
  const st={x:9,v:0,tx:0,yaw:.55,tyaw:.55,drag:0,road:0,troad:0,ringT:0,next:null,leaving:false,pitch:0,away:0};

  function envMap(){
    const s=new T3.Scene(), add=(w,h,x,y,z,c,i)=>{ const m=new T3.Mesh(new T3.PlaneGeometry(w,h),new T3.MeshBasicMaterial({color:new T3.Color(c).multiplyScalar(i),side:T3.DoubleSide})); m.position.set(x,y,z); m.lookAt(0,0,0); s.add(m); };
    s.add(new T3.Mesh(new T3.SphereGeometry(20,24,16),new T3.MeshBasicMaterial({color:0x55433a,side:T3.BackSide})));
    add(14,3.2,0,9,3,0xffffff,5); add(14,1.4,0,6,-9,0xffffff,4); add(2,8,-11,3,3,0xfff1e0,3); add(2,8,11,3,3,0xfff1e0,3);
    add(30,30,0,-6,0,0x7a3410,.7);
    const p=new T3.PMREMGenerator(ren), t=p.fromScene(s,.03).texture; p.dispose(); return t;
  }
  function size(){
    const w=el.clientWidth,h=el.clientHeight; if(!w||!h) return;
    ren.setSize(w,h,false); cam.aspect=w/h;
    const need=5.7/(2*Math.tan(cam.fov*Math.PI/360)*cam.aspect), tall=3.7/(2*Math.tan(cam.fov*Math.PI/360));
    const d=Math.max(need,tall); cam.position.set(0,1.25+d*.1,d); cam.lookAt(0,.98,0); cam.updateProjectionMatrix();
    if(still) draw();
  }
  function setCar(c){ if(car){ holder.remove(car); car.traverse(o=>o.geometry&&o.geometry.dispose()); } car=buildCar(c.id,c.paint); holder.add(car); }
  const draw=()=>ren.render(scene,cam);

  function step(dt){
    if(st.leaving){ st.v-=26*dt; st.x+=st.v*dt; st.away+=dt;
      if(st.x<-11){ st.leaving=false; if(st.next){ setCar(st.next); st.next=null; } st.x=11; st.v=-15; } }
    else { const a=-(st.x-st.tx)*16-st.v*7.6; st.v+=a*dt; st.x+=st.v*dt; st.pitch+=((-a*.0022)-st.pitch)*Math.min(1,dt*9); }
    st.road+=(st.troad-st.road)*Math.min(1,dt*2);
    st.ringT=Math.min(1,st.ringT+dt*.75);
    ring.geometry.setDrawRange(0,Math.floor(ring.userData.n*(1-Math.pow(1-st.ringT,3))/6)*6);
    const moving=Math.min(1,Math.abs(st.v)/6);
    const want=(st.tyaw+st.drag+Math.sin(last*.00045)*.16)*(1-moving);
    st.yaw+=(want-st.yaw)*Math.min(1,dt*4.5);
    holder.position.x=st.x; holder.rotation.y=Math.PI+st.yaw;
    if(car){ car.rotation.z=Math.max(-.05,Math.min(.05,st.pitch));
      car.position.y=st.road>.3?Math.sin(last*.02)*.004*st.road/6:0;
      const w=(st.road-st.v)*dt/car.userData.R; car.userData.wheels.forEach(q=>q.rotation.z-=w); }
    dashes.forEach(d=>{ d.position.x+=st.road*dt; if(d.position.x>9) d.position.x-=18; d.material.opacity=Math.min(1,st.road/4); });
  }
  function loop(t){ requestAnimationFrame(loop); if(!on||document.hidden){ last=t; return; } const dt=Math.max(0,Math.min(.04,(t-last)/1000)); last=t; step(dt); draw(); }

  return {
    ok:false,
    boot(canvas,first){
      el=canvas;
      try{ ren=new T3.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"high-performance"}); }catch(e){ return false; }
      ren.setPixelRatio(Math.min(devicePixelRatio||1,1.75)); ren.outputEncoding=T3.sRGBEncoding; ren.toneMapping=T3.ACESFilmicToneMapping; ren.toneMappingExposure=1.05;
      scene=new T3.Scene(); cam=new T3.PerspectiveCamera(26,1,.1,80); scene.environment=envMap();
      const sun=new T3.DirectionalLight(0xffffff,1.15); sun.position.set(3,8,6); scene.add(sun);
      const C=T3.Curve; class Circle extends C{ getPoint(t){ const a=Math.PI*.5+t*Math.PI*2; return new T3.Vector3(Math.cos(a)*1.72,Math.sin(a)*1.72,0); } }
      ring=new T3.Mesh(new T3.TubeGeometry(new Circle(),160,.052,14,false),new T3.MeshStandardMaterial({color:0x0b0b0c,roughness:.3,metalness:.4}));
      ring.userData.n=ring.geometry.index.count; ring.position.set(0,1.18,-1.25); scene.add(ring);
      const cv=document.createElement("canvas"); cv.width=cv.height=128; const g=cv.getContext("2d"), gr=g.createRadialGradient(64,64,6,64,64,64);
      gr.addColorStop(0,"rgba(60,14,0,.8)"); gr.addColorStop(.55,"rgba(60,14,0,.42)"); gr.addColorStop(1,"rgba(60,14,0,0)"); g.fillStyle=gr; g.fillRect(0,0,128,128);
      holder=new T3.Group(); scene.add(holder);
      const sh=new T3.Mesh(new T3.PlaneGeometry(6.2,2.9),new T3.MeshBasicMaterial({map:new T3.CanvasTexture(cv),transparent:true,depthWrite:false,toneMapped:false})); sh.rotation.x=-Math.PI/2; sh.position.y=.004; holder.add(sh);
      /* شرطات الطريق مائلة كشرطات الشعار */
      const dg=new T3.BufferGeometry(); dg.setAttribute("position",new T3.Float32BufferAttribute([-.6,.01,.05, .6,.01,.05, .7,.01,-.05, -.5,.01,-.05],3)); dg.setIndex([0,1,2,0,2,3]);
      for(let i=0;i<9;i++){ const d=new T3.Mesh(dg,new T3.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,toneMapped:false,side:T3.DoubleSide})); d.position.set(-9+i*2,0,1.5); scene.add(d); dashes.push(d); }
      setCar(first);
      let px=null; canvas.addEventListener("pointerdown",e=>{ px=e.clientX; canvas.setPointerCapture(e.pointerId); });
      canvas.addEventListener("pointermove",e=>{ if(px===null) return; st.drag+=(e.clientX-px)*.009; px=e.clientX; if(still){ st.yaw=st.tyaw+st.drag; step(0); holder.rotation.y=Math.PI+st.yaw; draw(); } });
      ["pointerup","pointercancel"].forEach(n=>canvas.addEventListener(n,()=>{ px=null; }));
      new ResizeObserver(size).observe(canvas); size();
      if(window.IntersectionObserver) new IntersectionObserver(e=>{ on=e[0].isIntersecting; }).observe(canvas);
      this.ok=true;
      if(still){ st.x=0; st.ringT=1; step(0); holder.rotation.y=Math.PI+st.tyaw; draw(); } else requestAnimationFrame(t=>{ last=t; loop(t); });
      return true;
    },
    show(c){ if(!this.ok) return; if(still){ setCar(c); step(0); draw(); return; } st.next=c; st.drag=0; if(!st.leaving){ st.leaving=true; st.v=-2; } },
    drive(f){ if(!this.ok||still) return; st.troad=f?7:0; st.tyaw=f?.9:.55; if(f) st.drag=0; },
    depart(){ if(!this.ok||still||st.leaving) return; st.next=null; st.leaving=true; st.v=-2; },
    /* للاختبار فقط */
    _pose(y){ on=false; st.x=0; st.v=0; step(0); holder.position.x=0; holder.rotation.y=y; draw(); },
    _run(sec){ on=false; for(let i=0;i<sec*60;i++){ last+=16.7; step(1/60); } draw(); }
  };
})();
