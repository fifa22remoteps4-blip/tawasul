// الجري إلى المسجد: شارع من فوق، ثلاثة مسارات، بيكسل
import {PX,R,char,TEAM,rnd,shade,lantern,bike,palm,cypress,crate,cart,cat,puddle} from './art.js';
const LW=30,ROAD=LW*3+8;
export class Run{
  constructor(cv,o){this.cv=cv;this.g=cv.getContext('2d');Object.assign(this,o);this.L=o.len||4600;this.d=0;this.v=95;this.lane=1;this.x=0;this.y=0;this.vy=0;this.hurt=0;this.bk=0;this.lan=0;this.fr=[];this.t=0;this.hist=[];this.parts=[];this.iq=0;this.over=false;this.paused=false;this.objs=[];this.build();this.keys=e=>this.key(e);addEventListener('keydown',this.keys);
    let sx,sy,st;this.pd=e=>{sx=e.clientX;sy=e.clientY;st=1};this.pm=e=>{if(!st)return;const dx=e.clientX-sx,dy=e.clientY-sy;if(Math.abs(dx)>26&&Math.abs(dx)>Math.abs(dy)){this.move(dx>0?1:-1);st=0}else if(dy<-26){this.jump();st=0}};this.pu=e=>{if(st&&Math.hypot(e.clientX-sx,e.clientY-sy)<12){const r=cv.getBoundingClientRect(),f=(e.clientX-r.left)/r.width;const pf=(this.px||0)/this.W;if(Math.abs(f-pf)<.12)this.jump();else this.move(f>pf?1:-1)}st=0};
    cv.addEventListener('pointerdown',this.pd);cv.addEventListener('pointermove',this.pm);addEventListener('pointerup',this.pu);this.last=0;this.raf=requestAnimationFrame(t=>this.loop(t))}
  build(){const c=this.c;let d=260,k=0,fi=0,wi=0;const O=this.objs,add=(t,lane,dd,x={})=>O.push({t,lane,d:dd,...x});
    const fAt=[700,1350,2050,2750,3400,3950].slice(0,this.nf||6),wAt=[500,1050,1700,2400,3100,3700],bAt=[1550,3000];
    while(d<this.L-330){const p=rnd(k,7,this.seed),free=Math.floor(rnd(k,3,this.seed)*3);k++;
      if(d>500&&p<.2){for(let l=0;l<3;l++)add('puddle',l,d);for(let i=-1;i<2;i++)add('lan',free,d+i*16,{up:i?10:18})}
      else if(p<.5){for(let l=0;l<3;l++)if(l!==free)add(rnd(k,l,9)<.55?'cart':'crate',l,d+(l*3));for(let i=0;i<4;i++)add('lan',free,d-20+i*16)}
      else if(p<.62&&d>900)add('cat',free,d,{cx:free<1?-60:60,dir:free<1?1:-1});
      else{const b=(free+1+Math.floor(rnd(k,5)*2))%3;add(rnd(k,8)<.5?'cart':'crate',b,d);for(let i=0;i<3;i++)add('lan',free,d+i*16)}
      d+=118-Math.min(28,d/160)}
    const clear=(dd,l)=>{for(const o of O)if(o.lane===l&&Math.abs(o.d-dd)<34&&o.t!=='lan')o.dead=1};
    fAt.forEach((dd,i)=>{const l=i%3;clear(dd,l);add('friend',l,dd,{who:TEAM(this.f,c,i)})});
    wAt.forEach((dd,i)=>{if(!this.words[i])return;const l=(i*2+1)%3;clear(dd,l);add('word',l,dd,{w:this.words[i]})});
    bAt.forEach((dd,i)=>{const l=(i+2)%3;clear(dd,l);add('bike',l,dd)})}
  key(e){const k=e.key;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(k))e.preventDefault();if(e.repeat)return;if(k==='ArrowLeft'||k==='a'||k==='ش')this.move(-1);else if(k==='ArrowRight'||k==='d'||k==='ي')this.move(1);else if(k==='ArrowUp'||k===' '||k==='w'||k==='ص')this.jump();else if(k==='p'||k==='Escape')this.pause()}
  move(s){if(this.paused||this.over)return;const n=Math.max(0,Math.min(2,this.lane+s));if(n!==this.lane){this.lane=n;this.sfx('step')}}
  jump(){if(this.paused||this.over||this.y>0)return;this.vy=128;this.y=.1;this.sfx('jump')}
  pause(v){this.paused=v===undefined?!this.paused:v;this.onPause&&this.onPause(this.paused)}
  kill(){cancelAnimationFrame(this.raf);removeEventListener('keydown',this.keys);removeEventListener('pointerup',this.pu);this.cv.removeEventListener('pointerdown',this.pd);this.cv.removeEventListener('pointermove',this.pm);this.dead=1}
  size(){const w=this.cv.clientWidth,h=this.cv.clientHeight;const s=Math.max(2,Math.min(Math.floor(h/190),Math.floor(w/150)));const W=Math.ceil(w/s),H=Math.ceil(h/s);if(this.cv.width!==W||this.cv.height!==H){this.cv.width=W;this.cv.height=H}this.W=W;this.H=H}
  loop(t){if(this.dead)return;const dt=Math.min(.05,(t-this.last)/1000||0)*(this.speed||1);this.last=t;if(!this.paused){const n=Math.ceil(dt/.017);for(let i=0;i<n;i++)this.step(dt/n)}this.draw();this.raf=requestAnimationFrame(t=>this.loop(t))}
  burst(x,y,c,n=8){for(let i=0;i<n;i++)this.parts.push({x,y,vx:(Math.random()-.5)*90,vy:-Math.random()*80,l:.5,c})}
  step(dt){this.t+=dt;if(this.auto)this.ai();
    const base=95+Math.min(60,this.d/45);const tgt=this.over?55:this.bk>0?base*1.45:this.hurt>.5?base*.35:base;this.v+=(tgt-this.v)*Math.min(1,dt*5);this.d+=this.v*dt;
    this.hurt=Math.max(0,this.hurt-dt);this.bk=Math.max(0,this.bk-dt);
    const tx=(this.lane-1)*LW;this.x+=(tx-this.x)*Math.min(1,dt*14);
    if(this.y>0||this.vy>0){this.vy-=400*dt;this.y+=this.vy*dt;if(this.y<=0){this.y=0;this.vy=0}}
    this.hist.unshift([this.x,this.y]);if(this.hist.length>220)this.hist.pop();
    this.iq+=dt*(this.L/(this.L/112));
    for(const p of this.parts){p.l-=dt;p.vy+=260*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}this.parts=this.parts.filter(p=>p.l>0);
    for(const o of this.objs){if(o.dead)continue;if(o.t==='cat'&&o.d-this.d<150)o.cx+=o.dir*42*dt;
      const dz=o.d-this.d;if(dz<-60){o.dead=1;continue}if(Math.abs(dz)>11||this.over)continue;
      const ox=o.t==='cat'?o.cx:(o.lane-1)*LW,near=Math.abs(ox-this.x);
      if(near>17)continue;
      if(o.t==='lan'){if(Math.abs(this.y-(o.up||0))<24){o.dead=1;this.lan++;this.burst(this.x,-8-this.y,'#ffe27a',5);this.sfx('coin');this.hud()}}
      else if(o.t==='friend'){o.dead=1;this.fr.push(o.who);this.burst(this.x,-14,'#9EFF1F',12);this.sfx('friend');this.toast(this.friendText(this.fr.length));this.hud()}
      else if(o.t==='word'){o.dead=1;this.got.push(o.w);this.burst(this.x,-14,'#FF66C4',14);this.sfx('word');this.toast(o.w,1);this.hud()}
      else if(o.t==='bike'){o.dead=1;this.bk=5;this.sfx('friend');this.toast('دَرَّاجَةٌ سَرِيعَةٌ!')}
      else if(near<14&&Math.abs(dz)<9){if(this.bk>0){o.dead=1;this.burst(ox,-6,'#c98a4a',12);this.sfx('hit')}
        else if((o.t==='puddle'||o.t==='crate'||o.t==='cat')&&this.y>7)continue;else if(this.hurt<=0){this.hurt=1.3;o.dead=1;this.lan=Math.max(0,this.lan-3);this.burst(this.x,-10,'#ffe27a',10);this.shake=.3;this.sfx('hit');this.hud()}}}
    this.shake=Math.max(0,(this.shake||0)-dt);
    if(!this.over&&this.d>=this.L-150){this.over=true;this.lane=1;this.endT=0}
    if(this.over){this.endT+=dt;if(this.endT>2.4&&!this.sent){this.sent=1;this.end({lan:this.lan,fr:this.fr,late:Math.max(0,(this.iq-this.d)/112)})}}
    if((this.ht=(this.ht||0)+dt)>.15){this.ht=0;this.hud()}}
  hud(){this.onHud({p:Math.min(1,this.d/(this.L-150)),i:Math.min(1,this.iq/this.L/1.06),lan:this.lan,fr:this.fr.length})}
  ai(){let best=this.lane,bs=-1e9;for(let l=0;l<3;l++){let s=l===this.lane?2:0;for(const o of this.objs){if(o.dead)continue;const z=o.d-this.d;if(z<-5||z>90)continue;const ol=o.t==='cat'?-1:o.lane;if(ol!==l)continue;s+=o.t==='cart'||o.t==='crate'?-100/(1+z/40):o.t==='friend'||o.t==='word'?40:o.t==='bike'?20:o.t==='lan'?3:0}if(s>bs){bs=s;best=l}}if(best!==this.lane)this.move(best>this.lane?1:-1);
    for(const o of this.objs)if(!o.dead&&(o.t==='puddle'||o.t==='cat'||(o.t==='crate'&&o.lane===this.lane))){const z=o.d-this.d;if(z>4&&z<30&&this.y===0)this.jump()}}
  draw(){this.size();const g=this.g,W=this.W,H=this.H,c=this.c,cx=Math.round(W/2),py=Math.round(H*.74),d=this.d;this.px=cx+this.x;
    const sh=this.shake>0?Math.round((Math.random()-.5)*4):0;g.setTransform(1,0,0,1,sh,0);
    R(g,-4,0,W+8,H,c.ground);
    // أرض منقطة تتحرك
    const o0=Math.floor(d/16);for(let r=-2;r<H/16+2;r++){const row=o0+r,y=Math.round(py-(row*16-d));for(let q=0;q<W/22;q++){const a=rnd(row,q,1);if(a<.45)R(g,Math.floor(q*22+a*40),y+Math.floor(rnd(q,row,2)*14),2,1,shade(c.ground,a<.2?16:-14));if(c.snow&&a>.8)R(g,q*22,y,9,4,'#eef5fb')}}
    const rl=cx-ROAD/2;R(g,rl-5,0,ROAD+10,H,shade(c.ground,-26));R(g,rl-3,0,ROAD+6,H,'#cfc6b4');R(g,rl,0,ROAD,H,c.road);
    for(let r=-1;r<H/12+2;r++){const row=Math.floor(d/12)+r,y=Math.round(py-(row*12-d));for(let q=0;q<8;q++){R(g,rl+q*12+(row%2?6:0),y,11,1,shade(c.road,-12));R(g,rl+q*12+(row%2?6:0),y,1,12,shade(c.road,-12))}R(g,rl-3,y,3,1,'#a79f90');R(g,rl+ROAD,y,3,1,'#a79f90')}
    // البيوت على الجانبين
    const hs=78;const n0=Math.floor((d-90)/hs);for(let n=n0+Math.ceil(H/hs)+3;n>=n0;n--)for(const s of[-1,1]){const y=Math.round(py-(n*hs-d)),a=rnd(n,s+5,this.seed);if(n*hs>this.L-210)continue;
      const hw=54+Math.floor(a*20),x=s<0?rl-14-hw:rl+ROAD+14;if(a<.2){for(let i=0;i<2;i++)(c.tree==='palm'?palm:cypress)(g,x+14+i*26,y-4-i*18,c.snow);if(c.lm)c.lm(g,s<0?x-6:x+12,y-20)}else this.house(g,x,y,hw,c.walls[n%3<0?0:n%3],a,n);
      const lx=s<0?rl-9:rl+ROAD+6;R(g,lx,y-30,2,26,'#3a2c33');lantern(g,lx-2,y-37,1)}
    // نهاية الشارع
    const ey=py-(this.L-d);if(ey>-190)this.gate(g,cx,Math.round(ey),W);
    const vis=this.objs.filter(o=>!o.dead&&o.d-d<py+40&&o.d-d>-70).sort((a,b)=>b.d-a.d);let me=false;
    const drawMe=()=>{me=true;this.fr.forEach((w,i)=>{const h=this.hist[Math.min(this.hist.length-1,8+i*8)]||[0,0],yy=py+14+i*13;R(g,cx+Math.round(h[0])-4,yy,9,2,'rgba(0,0,0,.28)');char(g,w,'u',Math.floor(this.t*8+i)%2,cx+Math.round(h[0])-6+(i%2?5:-5),yy-15-Math.round(h[1]))});
      if(this.hurt>0&&Math.floor(this.t*14)%2)return;const x=cx+Math.round(this.x),y=py-Math.round(this.y);R(g,x-5,py-1,11,3,'rgba(0,0,0,.3)');if(this.bk>0)bike(g,x-3,y-8);char(g,this.me,'u',this.y>0?1:Math.floor(this.t*9)%2,x-6,y-16-(this.bk>0?4:0))};
    for(const o of vis){const y=Math.round(py-(o.d-d)),x=cx+(o.t==='cat'?Math.round(o.cx):(o.lane-1)*LW);if(!me&&o.d<d)drawMe();const b=Math.round(Math.sin(this.t*5+o.d)*2);
      if(o.t==='lan')lantern(g,x-3,y-9-(o.up||0)+b,1);else if(o.t==='word'){R(g,x-9,y-19+b,19,19,'rgba(255,102,196,.35)');R(g,x-7,y-17+b,15,15,'#FF66C4');lantern(g,x-3,y-14+b,1)}
      else if(o.t==='friend'){R(g,x-6,y-1,12,3,'rgba(0,0,0,.28)');R(g,x-8,y+1,16,1,'#9EFF1F');char(g,o.who,'d',Math.floor(this.t*4)%2,x-6,y-16);R(g,x+5,y-14+b,2,6,'#f1c39b')}
      else if(o.t==='bike'){R(g,x-10,y+1,20,1,'#9EFF1F');bike(g,x-3,y-14+b)}else if(o.t==='cart')cart(g,x,y);else if(o.t==='crate')crate(g,x,y);else if(o.t==='cat')cat(g,x,y,o.dir,Math.floor(this.t*8)%2);else puddle(g,x,y)}
    if(!me)drawMe();
    for(const p of this.parts)R(g,cx+Math.round(p.x),py+Math.round(p.y),2,2,p.c);
    // الليل ينقشع كلما اقترب المسجد
    const q=Math.min(1,d/this.L);g.globalCompositeOperation='multiply';g.fillStyle=`rgb(${Math.round(92+130*q)},${Math.round(100+95*q)},${Math.round(178+35*q)})`;g.fillRect(-4,0,W+8,H);g.globalCompositeOperation='lighter';
    const gl=(x,y,r,a)=>{for(let i=3;i>0;i--)R(g,x-r*i/3,y-r*i/3,2*r*i/3,2*r*i/3,`rgba(255,190,80,${a})`)};
    const k=.1*(1-q*.6);for(let n=n0;n<n0+H/hs+3;n++)for(const lx of[rl-8,rl+ROAD+7])gl(lx,Math.round(py-(n*hs-d))-34,24,k);
    for(const o of vis)if(o.t==='lan'||o.t==='word')gl(cx+(o.lane-1)*LW,Math.round(py-(o.d-d))-6-(o.up||0),9,.13);gl(cx+Math.round(this.x),py-8,20,.06);
    g.globalCompositeOperation='source-over';g.setTransform(1,0,0,1,0,0)}
  house(g,x,y,w,col,a,n){const h=44,O='#2a1d24';R(g,x,y-h-14,w,16,shade(col,-34));R(g,x+3,y-h-11,w-6,10,shade(col,-18));R(g,x,y-h,w,h,col);if(this.c.stripe||n%4===1)for(let i=0;i<h;i+=8)R(g,x,y-h+i,w,2,shade(col,-14));R(g,x,y-2,w,2,O);R(g,x,y-h,w,1,O);R(g,x-1,y-h-14,1,h+14,O);R(g,x+w,y-h-14,1,h+14,O);
    if(this.c.snow)R(g,x-1,y-h-16,w+2,4,'#f5fafe');
    const dx=x+Math.floor(w*(a>.6?.2:.62));R(g,dx,y-20,12,19,this.c.trim);R(g,dx+2,y-22,8,2,this.c.trim);R(g,dx+9,y-11,1,2,'#f6d365');
    for(const wx of[x+6,x+w-16])if(Math.abs(wx-dx)>12){const on=rnd(n,wx,3)>.45;R(g,wx-1,y-34,12,13,O);R(g,wx,y-33,10,11,on?'#ffcf6a':'#33425f');R(g,wx+4,y-33,1,11,O);R(g,wx,y-28,10,1,O)}
    if(a>.7){R(g,x+10,y-h-22,10,9,'#c5cbd3');R(g,x+10,y-h-22,10,2,'#8d96a3')}}
  gate(g,cx,y,W){R(g,0,y-190,W,192,'#d9cfbb');for(let i=0;i<190;i+=12)R(g,0,y-190+i,W,1,'#bfb49e');this.mosque(g,cx,y-6)}
}
