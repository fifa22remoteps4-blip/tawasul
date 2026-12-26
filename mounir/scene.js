/* كراج المنير ثلاثي الأبعاد: رفّ من ست خانات، تخرج منه السيارة المختارة على منصّتها ويتضبّب ما خلفها. */
const Stage = (() => {
  const noop = { ok:false, show(){}, back(){}, labels(){}, depart(){}, boot(){} };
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

  Object.values(M).forEach(m=>{ m.side=T3.DoubleSide; });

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
    const xs=[]; for(let i=0;i<=116;i++) xs.push(-s.L+2*s.L*i/116);
    s.ax.forEach(a=>[-1,1].forEach(k=>{ xs.push(a+k*Ra,a+k*Ra*.995,a+k*Ra*.97); }));
    xs.sort((a,b)=>a-b);
    const bd=bend(s.L,s.w); car.add(warp(loft(xs,sec,22,(x,v)=>v<(s.suv&&!s.lux?.24:.12)&&Math.abs(x)<s.L*.93?1:0,[paint,M.black]),bd));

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
      const g=new T3.BufferGeometry(); g.setAttribute("position",new T3.Float32BufferAttribute(P,3)); g.setIndex(I); g.computeVertexNormals(); car.add(new T3.Mesh(g,m)); };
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

  /* دمج قطع المجموعة في قطعة لكل مادة، كي يبقى المشهد خفيفًا على الهاتف */
  function bake(g){
    g.updateMatrixWorld(true);
    const inv=g.matrixWorld.clone().invert(), by=new Map(), out=new T3.Group(), v=new T3.Vector3(), nm=new T3.Matrix3(), mx=new T3.Matrix4();
    g.traverse(o=>{ if(!o.geometry) return;
      const line=o.isLine, geo=o.geometry, P=geo.attributes.position, N=geo.attributes.normal, I=geo.index, mats=[].concat(o.material);
      mx.multiplyMatrices(inv,o.matrixWorld); nm.getNormalMatrix(mx);
      const put=(m,k)=>{ let b=by.get(m); if(!b) by.set(m,b={line,p:[],n:[]}); v.fromBufferAttribute(P,k).applyMatrix4(mx); b.p.push(v.x,v.y,v.z); if(!line){ v.fromBufferAttribute(N,k).applyMatrix3(nm).normalize(); b.n.push(v.x,v.y,v.z); } };
      if(line){ for(let k=0;k<P.count-1;k++){ put(mats[0],k); put(mats[0],k+1); } return; }
      const n=I?I.count:P.count, gs=mats.length>1?geo.groups:[{start:0,count:n,materialIndex:0}];
      gs.forEach(q=>{ for(let k=q.start;k<q.start+q.count;k++) put(mats[q.materialIndex],I?I.getX(k):k); });
      geo.dispose();
    });
    by.forEach((b,m)=>{ const q=new T3.BufferGeometry(); q.setAttribute("position",new T3.Float32BufferAttribute(b.p,3)); if(!b.line) q.setAttribute("normal",new T3.Float32BufferAttribute(b.n,3)); out.add(b.line?new T3.LineSegments(q,m):new T3.Mesh(q,m)); });
    return out;
  }
  function lightCar(id,color){
    const c=buildCar(id,color), ws=c.userData.wheels; ws.forEach(w=>c.remove(w));
    const out=bake(c), wheels=ws.map(w=>{ const p=w.position.clone(); w.position.set(0,0,0); const b=bake(w); b.position.copy(p); out.add(b); return b; });
    out.userData={wheels,R:c.userData.R}; return out;
  }

  /* الخانات: عمودان في ثلاثة طوابق */
  const COL=2.86, FLOOR=2.42, REST=.36, FOCUS=.58, OUT=7.4, W=COL*2, SH=.4;
  let ren,scene,cam,el,ring,quad,qs,qc,tex,cars=[],lamps=[],on=true,last=0,cur=-1,next=-1,tap=()=>{},stale=true,bgKey="",aspect=1;
  const st={k:0,yaw:FOCUS,drag:0,look:0,tlook:0,t:0,go:null};
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t), mix=(a,b,t)=>a+(b-a)*t;

  function envMap(){
    const s=new T3.Scene(), add=(w,h,x,y,z,c,i)=>{ const m=new T3.Mesh(new T3.PlaneGeometry(w,h),new T3.MeshBasicMaterial({color:new T3.Color(c).multiplyScalar(i),side:T3.DoubleSide})); m.position.set(x,y,z); m.lookAt(0,0,0); s.add(m); };
    s.add(new T3.Mesh(new T3.SphereGeometry(20,24,16),new T3.MeshBasicMaterial({color:0x6a5548,side:T3.BackSide})));
    add(14,3.2,0,9,3,0xffffff,5); add(14,1.4,0,6,-9,0xffffff,4); add(2,8,-11,3,3,0xfff1e0,3); add(2,8,11,3,3,0xfff1e0,3);
    add(30,30,0,-6,0,0x8a5a3c,.8);
    const p=new T3.PMREMGenerator(ren), t=p.fromScene(s,.03).texture; p.dispose(); return t;
  }
  const canvas2=(w,h,f)=>{ const c=document.createElement("canvas"); c.width=w; c.height=h; f(c.getContext("2d"),w,h); const t=new T3.CanvasTexture(c); t.encoding=T3.sRGBEncoding; t.anisotropy=4; return t; };

  function garage(){
    const flat=(c,o={})=>new T3.MeshBasicMaterial({color:new T3.Color(c).convertSRGBToLinear(),toneMapped:false,...o}), g=new T3.Group();
    const plane=(w,h,m,x,y,z)=>{ const p=new T3.Mesh(new T3.PlaneGeometry(w,h),m); p.position.set(x,y,z); scene.add(p); return p; };
    /* الجدار: برتقالي مضاء من الأعلى، بشرطات الشعار المائلة */
    const wall=canvas2(1024,512,(c,w,h)=>{ const q=c.createLinearGradient(0,0,0,h); q.addColorStop(0,"#FFB53D"); q.addColorStop(.55,"#FF8A14"); q.addColorStop(1,"#F56200"); c.fillStyle=q; c.fillRect(0,0,w,h);
      c.fillStyle="rgba(255,255,255,.13)"; [[60,120],[210,46],[280,20],[724,20],[768,46],[844,120]].forEach(([x,b])=>{ c.beginPath(); c.moveTo(x+190,0); c.lineTo(x+190+b,0); c.lineTo(x+b,h); c.lineTo(x,h); c.fill(); }); });
    plane(60,26,new T3.MeshBasicMaterial({map:wall,toneMapped:false}),0,13,-2.3);
    /* الأرض: خرسانة فاتحة بخطوط موقف */
    const floor=canvas2(1024,1024,(c,w,h)=>{ const q=c.createLinearGradient(0,0,0,h); q.addColorStop(0,"#C9BDB2"); q.addColorStop(.3,"#EDE7E1"); q.addColorStop(1,"#F8F5F2"); c.fillStyle=q; c.fillRect(0,0,w,h);
      for(let i=0;i<2600;i++){ c.fillStyle=`rgba(90,70,50,${Math.random()*.035})`; c.fillRect(Math.random()*w,Math.random()*h,2+Math.random()*5,1.5); }
      c.fillStyle="#FF7A0A"; for(let i=-1;i<18;i++){ const x=i*64; c.beginPath(); c.moveTo(x+18,238); c.lineTo(x+56,238); c.lineTo(x+38,262); c.lineTo(x,262); c.fill(); } });
    const fl=plane(34,26,new T3.MeshBasicMaterial({map:floor,toneMapped:false}),0,0,10.6); fl.rotation.x=-Math.PI/2;
    /* الهيكل: أعمدة سوداء وأرفف */
    const steel=new T3.MeshStandardMaterial({color:0x101012,roughness:.45,metalness:.5,envMapIntensity:.5}), box=(w,h,d,x,y,z)=>{ const b=new T3.Mesh(new T3.BoxGeometry(w,h,d),steel); b.position.set(x,y,z); g.add(b); };
    const top=FLOOR*3+SH;
    [-W,0,W].forEach(x=>[-1.75,1.75].forEach(z=>box(.16,top,.16,x,top/2,z)));
    for(let r=0;r<=3;r++) box(W*2+.16,r===3?.16:.1,3.6,0,r*FLOOR+SH-.05,0);
    scene.add(bake(g));
    /* مصباح تحت سقف كل طابق وضوؤه على الجدار */
    const glow=canvas2(8,64,(c,w,h)=>{ const q=c.createLinearGradient(0,0,0,h); q.addColorStop(0,"rgba(255,244,220,.95)"); q.addColorStop(1,"rgba(255,244,220,0)"); c.fillStyle=q; c.fillRect(0,0,w,h); });
    for(let r=0;r<3;r++) [-COL,COL].forEach(x=>{ const y=r*FLOOR+SH+FLOOR;
      const a=plane(W-.7,.07,flat("#FFFFFF",{transparent:true,opacity:0}),x,y-.17,1.7), b=plane(W-.16,FLOOR-.1,new T3.MeshBasicMaterial({map:glow,transparent:true,opacity:0,toneMapped:false,depthWrite:false}),x,y-FLOOR/2,-2.2);
      lamps.push({a,b,t:.15+(2-r)*.22+(x<0?.1:0)}); });
  }

  const blob=()=>canvas2(128,128,(g)=>{ const r=g.createRadialGradient(64,64,6,64,64,64); r.addColorStop(0,"rgba(30,12,0,.85)"); r.addColorStop(.55,"rgba(30,12,0,.42)"); r.addColorStop(1,"rgba(30,12,0,0)"); g.fillStyle=r; g.fillRect(0,0,128,128); });
  function sign(c,info){
    const x=c.cv.getContext("2d"),w=c.cv.width,h=c.cv.height; x.fillStyle="#0B0B0C"; x.fillRect(0,0,w,h);
    x.textBaseline="middle"; x.direction="ltr"; x.textAlign="left"; x.fillStyle="#fff"; x.font="800 48px Alexandria, system-ui, sans-serif"; x.fillText(info.name,26,h/2+3);
    x.textAlign="right"; x.fillStyle=info.busy?"#C9C9CC":"#FF8A2B"; x.font=(info.busy?"600 38px":"800 50px")+" Alexandria, system-ui, sans-serif"; x.fillText(info.busy?"مؤجَّرة":info.rate+"$",w-26,h/2+3);
    c.map.needsUpdate=true; stale=true; bgKey="";
  }

  function size(){
    const w=el.clientWidth,h=el.clientHeight; if(!w||!h) return;
    ren.setSize(w,h,false); aspect=cam.aspect=w/h; cam.updateProjectionMatrix();
    const b=ren.getDrawingBufferSize(new T3.Vector2()); if(tex) tex.dispose();
    tex=new T3.DataTexture(new Uint8Array(((b.x*3+3)&~3)*b.y),b.x,b.y,T3.RGBFormat); tex.minFilter=tex.magFilter=T3.LinearFilter; tex.generateMipmaps=false; tex.needsUpdate=true;
    quad.material.uniforms.t.value=tex; quad.material.uniforms.px.value.set(1/b.x,1/b.y);
    stale=true; bgKey=""; if(still&&cars.length) draw();
  }
  function aim(){
    const tn=Math.tan(cam.fov*Math.PI/360), H=FLOOR*3+SH, k=ease(st.k);
    const d0=Math.max((W*2+.7)/(2*tn*aspect),(H+1.5)/(2*tn))+1.8, d1=Math.max(5.9/(2*tn*aspect),4.1/(2*tn));
    const y0=H/2-(el.clientWidth>560?.85:.25), z=mix(d0,OUT+d1,k), a=st.look*(1-k);
    cam.position.set(Math.sin(a)*z,mix(y0+1.1,1.35+d1*.1,k),Math.cos(a)*z); cam.lookAt(0,mix(y0,1.0,k),mix(0,OUT,k)); cam.updateMatrixWorld();
  }
  function place(c){
    const p=c.p, z=ease(p/.62), m=ease((p-.18)/.82);
    c.h.position.set(mix(c.x,0,m)+(c.dx||0),mix(c.y,.1,m),mix(0,OUT,.55*z+.45*m));
    c.h.rotation.y=Math.PI+mix(REST,st.yaw+st.drag+(still?0:Math.sin(st.t*.5)*.1),m);
    const f=p>.62?1:0; if(f!==c.f){ c.f=f; c.h.traverse(o=>o.layers.set(f)); }
  }
  function step(dt){
    st.t+=dt; const v=dt/1.35; let mv=false;
    cars.forEach((c,i)=>{ const want=i===cur?1:0; if(c.p!==want){ c.p=want?Math.min(1,c.p+v):Math.max(0,c.p-v*1.35); mv=true; } });
    if(next>=0&&cars.every((c,i)=>i===next||c.p<.5)){ cur=next; next=-1; st.drag=0; mv=true; }
    const k=cur>=0||next>=0?1:0; if(st.k!==k){ st.k=k?Math.min(1,st.k+v):Math.max(0,st.k-v); mv=true; }
    if(Math.abs(st.tlook-st.look)>.0005){ st.look+=(st.tlook-st.look)*Math.min(1,dt*6); mv=true; }
    if(st.t<2.2){ lamps.forEach(l=>{ const o=ease((st.t-l.t)/.35); l.a.material.opacity=o; l.b.material.opacity=o*.75; }); mv=true; }
    if(st.go){ const g=st.go,c=cars[g.i]; g.v+=dt*9; g.t+=dt; c.dx=(c.dx||0)-g.v*dt; c.g.children.forEach&&c.g.userData.wheels.forEach(w=>{ w.rotation.z+=g.v*dt/c.g.userData.R; }); if(c.dx<-13){ c.p=0; c.dx=0; cur=-1; st.go=null; } mv=true; }
    cars.forEach(place); aim();
    const f=cars.find(c=>c.f), r=f?ease((f.p-.62)/.38):0; ring.visible=!!f; if(f){ ring.geometry.setDrawRange(0,Math.floor(ring.userData.n*r/6)*6); }
    if(mv||f) stale=true;
    st.moving=mv;
  }
  function draw(){
    const f=cars.find(c=>c.f), b=f?ease((f.p-.62)/.38):0;
    if(!f){ cam.layers.set(0); ren.render(scene,cam); bgKey=""; return; }
    const key=cam.position.toArray().map(n=>n.toFixed(4)).join()+cars.map(c=>c.f?"":c.p.toFixed(3)).join();
    if(key!==bgKey){ cam.layers.set(0); ren.render(scene,cam); ren.copyFramebufferToTexture(new T3.Vector2(0,0),tex); bgKey=key; }
    quad.material.uniforms.b.value=b; ren.render(qs,qc);
    const bg=scene.background; scene.background=null; ren.autoClear=false; ren.clearDepth(); cam.layers.set(1); ren.render(scene,cam); ren.autoClear=true; scene.background=bg;
  }
  function loop(t){ requestAnimationFrame(loop); if(!on||document.hidden){ last=t; return; } const dt=Math.max(0,Math.min(.04,(t-last)/1000)); last=t; step(dt); if(stale){ stale=false; draw(); } }
  function settle(){ cars.forEach((c,i)=>{ c.p=i===cur?1:0; }); st.k=cur>=0?1:0; st.t=3; lamps.forEach(l=>{ l.a.material.opacity=1; l.b.material.opacity=.75; }); step(0); draw(); }

  return {
    ok:false,
    boot(canvas,fleet,onTap){
      el=canvas; tap=onTap;
      try{ ren=new T3.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:"high-performance"}); }catch(e){ return false; }
      ren.setPixelRatio(Math.min(devicePixelRatio||1,2)); ren.outputEncoding=T3.sRGBEncoding; ren.toneMapping=T3.ACESFilmicToneMapping; ren.toneMappingExposure=1.05;
      scene=new T3.Scene(); scene.background=new T3.Color("#FF8A14").convertSRGBToLinear(); cam=new T3.PerspectiveCamera(26,1,.5,120); scene.environment=envMap();
      const sun=new T3.DirectionalLight(0xffffff,1.15); sun.position.set(3,8,9); sun.layers.enableAll(); scene.add(sun);
      qs=new T3.Scene(); qc=new T3.OrthographicCamera(-1,1,1,-1,0,1);
      /* تضبيب الخلفية وحدها، والسيارة المختارة تُرسم حادّة فوقها */
      quad=new T3.Mesh(new T3.PlaneGeometry(2,2),new T3.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{t:{value:null},b:{value:0},px:{value:new T3.Vector2()}},
        vertexShader:"varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}",
        fragmentShader:"varying vec2 u;uniform sampler2D t;uniform float b;uniform vec2 px;void main(){vec3 c=vec3(0.);float r=b*.014/px.y;for(int i=0;i<28;i++){float a=float(i)*2.399963,q=sqrt((float(i)+.5)/28.)*r;c+=texture2D(t,u+vec2(cos(a),sin(a))*q*px).rgb;}c/=28.;gl_FragColor=vec4(mix(c,vec3(1.,.93,.86),b*.16),1.);}"}));
      quad.frustumCulled=false; qs.add(quad);
      garage();
      class Circle extends T3.Curve{ getPoint(t){ const a=Math.PI*.5+t*Math.PI*2; return new T3.Vector3(Math.cos(a)*1.72,Math.sin(a)*1.72,0); } }
      ring=new T3.Mesh(new T3.TubeGeometry(new Circle(),160,.052,14,false),new T3.MeshStandardMaterial({color:0x0b0b0c,roughness:.3,metalness:.4}));
      ring.userData.n=ring.geometry.index.count; ring.position.set(0,1.42,OUT-1.6); ring.layers.set(1); scene.add(ring);
      const sh=blob(), tray=new T3.MeshStandardMaterial({color:0x1a1a1d,roughness:.5,metalness:.4,envMapIntensity:.5}), edge=new T3.MeshBasicMaterial({color:new T3.Color("#FF7A0A").convertSRGBToLinear(),toneMapped:false});
      fleet.forEach((f,i)=>{
        const h=new T3.Group(), g=lightCar(f.id,f.paint), r=Math.floor(i/2), x=i%2?-COL:COL, y=(2-r)*FLOOR+SH; g.position.y=.06; h.add(g);
        const t=new T3.Mesh(new T3.CylinderGeometry(1,1,.05,56),tray); t.scale.set(2.62,1,1.42); t.position.y=.025; h.add(t);
        const e=new T3.Mesh(new T3.CylinderGeometry(1,1,.03,56,1,true),edge); e.scale.set(2.64,1,1.44); e.position.y=.02; h.add(e);
        const s=new T3.Mesh(new T3.PlaneGeometry(6,2.8),new T3.MeshBasicMaterial({map:sh,transparent:true,depthWrite:false,toneMapped:false})); s.rotation.x=-Math.PI/2; s.position.y=.054; h.add(s);
        const cv=document.createElement("canvas"); cv.width=1024; cv.height=80; const map=new T3.CanvasTexture(cv); map.encoding=T3.sRGBEncoding; map.anisotropy=4;
        const p=new T3.Mesh(new T3.PlaneGeometry(W-.1,(W-.1)*80/1024),new T3.MeshBasicMaterial({map,toneMapped:false})); p.position.set(x,y-.2,1.86); scene.add(p);
        scene.add(h); cars.push({h,g,x,y,p:0,f:0,cv,map,id:f.id,plate:p});
      });
      cars.forEach((c,i)=>{ c.h.traverse(o=>{ o.userData.i=i; }); c.plate.userData.i=i; });
      const ray=new T3.Raycaster(), cell=[]; cars.forEach((c,i)=>{ const q=new T3.Mesh(new T3.PlaneGeometry(W,FLOOR),new T3.MeshBasicMaterial({visible:false})); q.position.set(c.x,c.y+FLOOR/2-.35,1.9); q.userData.i=i; q.updateMatrixWorld(); cell.push(q); });
      let px=null,x0=0,far=0;
      canvas.addEventListener("pointerdown",e=>{ px=x0=e.clientX; far=0; canvas.setPointerCapture(e.pointerId); });
      canvas.addEventListener("pointermove",e=>{ if(px===null) return; const d=e.clientX-px; px=e.clientX; far=Math.max(far,Math.abs(px-x0)); if(cur>=0) st.drag+=d*.009; else st.tlook=Math.max(-.3,Math.min(.3,st.tlook-d*.0022)); if(still){ st.look=st.tlook; settle(); } });
      canvas.addEventListener("pointercancel",()=>{ px=null; });
      canvas.addEventListener("pointerup",e=>{ px=null; if(far>8||cur>=0||next>=0) return; const b=canvas.getBoundingClientRect();
        ray.setFromCamera(new T3.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam); const h=ray.intersectObjects(cell)[0]; if(h) tap(cars[h.object.userData.i].id); });
      new ResizeObserver(size).observe(canvas); size();
      if(window.IntersectionObserver) new IntersectionObserver(e=>{ on=e[0].isIntersecting; stale=true; }).observe(canvas);
      this.ok=true;
      if(still) settle(); else requestAnimationFrame(t=>{ last=t; loop(t); });
      return true;
    },
    show(id){ if(!this.ok) return; const i=cars.findIndex(c=>c.id===id); if(i<0||(i===cur&&next<0)) return; st.go=null; cars.forEach(c=>{ c.dx=0; });
      if(still){ cur=i; settle(); return; } st.tlook=0; if(cur<0) st.drag=0; cur=-1; next=i; },
    back(){ if(!this.ok) return; cur=next=-1; if(still) settle(); },
    labels(list){ if(!this.ok) return; const k=JSON.stringify(list); const f=document.fonts&&document.fonts.status; if(this._k===k+f) return; this._k=k+f; list.forEach(x=>{ const c=cars.find(q=>q.id===x.id); if(c) sign(c,x); }); if(still) draw(); },
    depart(done){ if(!this.ok||still||cur<0||st.go){ return; } st.go={i:cur,v:0,t:0}; },
    /* للاختبار فقط */
    _run(sec){ on=false; for(let i=0;i<Math.round(sec*60);i++) step(1/60); draw(); },
    _info(){ return ren.info.render; }
  };
})();
