// حرم المسجد: المتحدث في الأسفل ووجهه إلى الناس، والناس أمامه
import {R,char,adult,hero,TEAM,rnd,lantern} from './art.js';
const L1='#e9e4d8',L2='#8d8a8c',O='#2a1d24';
export class Hall{
  constructor(cv,o){this.cv=cv;this.g=cv.getContext('2d');Object.assign(this,o);this.P=[];this.t=0;this.lv=0;this.lit=0;this.dawn=this.day>1?.35:.1;this.size();this.seats();const n=(this.friends||[]).length;(this.friends||[]).forEach((w,i)=>this.add(w,1));for(let i=0;i<(this.day>1?9:5);i++)this.add(adult(this.f,i),1);this.last=0;this.raf=requestAnimationFrame(t=>this.loop(t))}
  kill(){this.dead=1;cancelAnimationFrame(this.raf)}
  size(){const w=this.cv.clientWidth,h=this.cv.clientHeight,s=Math.max(2,Math.min(Math.floor(h/230),Math.floor(w/160)));this.s=s;const W=Math.ceil(w/s),H=Math.ceil(h/s);if(this.cv.width!==W||this.cv.height!==H||this.W!==W||this.H!==H){this.cv.width=W;this.cv.height=H;this.W=W;this.H=H;if(this.P.length){this.seats();this.P.forEach((p,i)=>{const q=this.S[i%this.S.length];p.sx=q[0];p.sy=q[1];if(p.k)[p.x,p.y]=q})}}}
  seats(){const cx=this.W/2,base=this.top()+30;this.S=[];const rows=Math.max(1,Math.min(5,Math.floor((this.floor()-base-32)/19)+1));const n=Math.min(9,Math.floor((this.W-24)/20));for(let r=rows-1;r>=0;r--)for(let i=0;i<n;i++){const k=(i%2?1:-1)*Math.ceil(i/2);const x=cx+k*20+(r%2?6:-3);if(Math.abs(k)*20>this.W/2-12)continue;this.S.push([Math.round(x),Math.round(base+r*19)])}}
  top(){return Math.round(Math.min(74,this.floor()*.38))} floor(){return this.H-(this.pad||0)}
  add(who,now){const i=this.P.length;if(i>=this.S.length)return false;const[sx,sy]=this.S[i];this.P.push({who,sx,sy,x:now?sx:this.W/2+(i%2?-4:4),y:now?sy:this.top()+4,k:!!now,ph:rnd(i,3)*6,nod:0,up:0});return true}
  grow(){return this.add(this.P.length%3?adult(this.f,this.P.length*3+1):TEAM(this.f,this.c,this.P.length))}
  react(){const s=this.P.filter(p=>p.k);if(!s.length)return null;const p=s[Math.floor(Math.random()*s.length)];p.up=1.6;return this.at(p)}
  at(p){return{x:(p.x)*this.s,y:(p.y-18)*this.s}}
  loop(t){if(this.dead)return;const dt=Math.min(.05,(t-this.last)/1000||0);this.last=t;this.t+=dt;this.size();
    for(const p of this.P){if(!p.k){const dx=p.sx-p.x,dy=p.sy-p.y;const m=38*dt;if(Math.abs(dx)>1)p.x+=Math.sign(dx)*Math.min(m,Math.abs(dx));else if(Math.abs(dy)>1)p.y+=Math.sign(dy)*Math.min(m,Math.abs(dy));else{p.k=true;p.x=p.sx;p.y=p.sy}}p.up=Math.max(0,p.up-dt)}
    this.vis=(this.vis||0)+((this.lv||0)-(this.vis||0))*Math.min(1,dt*8);this.draw();this.raf=requestAnimationFrame(t=>this.loop(t))}
  draw(){const g=this.g,W=this.W,H=this.H,T=this.top(),cx=Math.round(W/2);
    R(g,0,0,W,H,'#7d2436');
    for(let y=T;y<H;y+=19){R(g,0,y,W,1,'#b9863c');R(g,0,y+2,W,1,'#5c1826');for(let x=(cx%16)-16;x<W;x+=16){R(g,x+5,y+7,6,9,'#8f3145');R(g,x+6,y+5,4,2,'#8f3145');R(g,x+7,y+10,2,3,'#c99a4a')}}
    // الجدار بصفوف الحجر
    for(let y=0;y<T;y+=6)R(g,0,y,W,6,(y/6)%2?L2:L1);R(g,0,T-2,W,2,O);R(g,0,T-5,W,3,'#c9b78f');
    const sky=['#26315f','#4a5796','#9a7fb0','#f0a58c','#ffd2a0'],si=Math.min(4,Math.floor((this.dawn+this.lit*.09)*4.99));
    const ar=(x,w,h,fill)=>{for(let i=0;i<w/2;i++){const k=Math.round(Math.sqrt(w*w/4-i*i));R(g,x-k,T-5-h+w/2-i,k*2,1,fill)}R(g,x-w/2,T-5-h+w/2,w,h-w/2,fill)};
    for(let i=1;i*46-6<W/2+30;i++)for(const s of[-1,1]){const x=cx+s*i*46;ar(x,24,40,O);ar(x,22,38,L1);ar(x,18,34,sky[si]);R(g,x-1,T-39,2,34,L1);R(g,x-9,T-20,18,1,L1);R(g,x+s*23-3,T-50,6,50,'#f3efe6');R(g,x+s*23-4,T-52,8,3,'#c9b78f');R(g,x+s*23-4,T-3,8,3,'#c9b78f')}
    ar(cx,34,52,O);ar(cx,32,50,L1);ar(cx,26,45,'#3a2430');ar(cx,24,43,sky[Math.min(4,si+1)]);R(g,cx-21,T-50,5,50,'#f3efe6');R(g,cx+16,T-50,5,50,'#f3efe6');
    // القناديل: يضيء واحد كلما طال الكلام
    const n=8;for(let i=0;i<n;i++){const x=Math.round(cx+(i-(n-1)/2)*Math.min(22,W/9)),y=8+(i%2?7:0);R(g,x+2,0,1,y,O);if(i<this.lit){R(g,x-6,y-3,18,16,'rgba(255,214,102,.25)');lantern(g,x,y)}else{R(g,x+1,y,4,2,'#4a3a40');R(g,x,y+2,6,6,O);R(g,x+1,y+2,4,6,'#59505a')}}
    // الناس جلوس
    const v=this.vis||0;[...this.P].sort((a,b)=>a.y-b.y).forEach(p=>{const x=Math.round(p.x)-6,y=Math.round(p.y);R(g,x+1,y-1,11,3,'rgba(0,0,0,.28)');if(!p.k){char(g,p.who,Math.abs(p.sx-p.x)>1?(p.sx>p.x?'r':'l'):'d',Math.floor(this.t*7)%2,x,y-(p.who.adult?20:16));return}
      const b=Math.round(Math.max(0,Math.sin(this.t*(1.2+v*5)+p.ph))*(v>.05?1.4:.6)),cut=p.who.adult?12:11,q=p.who.pal;char(g,p.who,'d',0,x,y-cut-4+b,cut);R(g,x-1,y-5,14,6,O);R(g,x,y-5,12,5,q.t);R(g,x+1,y-2,4,2,q.s);R(g,x+7,y-2,4,2,q.s);if(p.up>0){R(g,x+11,y-cut-3+Math.round(Math.sin(this.t*10)),2,8,q.t);R(g,x+11,y-cut-6+Math.round(Math.sin(this.t*10)),2,3,q.s)}});
    // المتحدث على كرسي، ومعه منبر رخام أبيض
    const F=this.floor(),y=F-10,b=v>.06?Math.round(Math.abs(Math.sin(this.t*9))*v*2):0;R(g,cx-15,F-7,30,7,O);R(g,cx-14,F-6,28,6,'#f3efe6');R(g,cx-14,F-3,28,1,'#cfc8b8');
    for(let i=0;i<5;i++){R(g,cx+26+i*6,F-10-i*6,7,60,'#f3efe6');R(g,cx+26+i*6,F-10-i*6,7,1,'#c9b78f')}
    if(v>.05){const r=14+v*12;for(let i=0;i<3;i++)R(g,cx-r+i*3,y-20-i*2,2*r-i*6,1,'rgba(158,255,31,.35)')}
    char(g,hero(this.f),'u',0,cx-6,y-16-b)}
}
export class Scene{ // ساحة المسجد ثابتة: وصول، وفطور
  constructor(cv,o){this.cv=cv;Object.assign(this,o);this.t=0;this.raf=requestAnimationFrame(t=>this.loop(t))}
  kill(){this.dead=1;cancelAnimationFrame(this.raf)}
  loop(t){if(this.dead)return;this.t=t/1000;const cv=this.cv,g=cv.getContext('2d'),w=cv.clientWidth,h=cv.clientHeight,s=Math.max(2,Math.min(Math.floor(h/(this.kind==='food'?260:215)),Math.floor(w/170)));const W=Math.ceil(w/s),H=Math.ceil(h/s);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
    const sun=this.kind==='food',cx=Math.round(W/2),hy=Math.round(this.kind==='food'?Math.min(180,H*.62):H*.72);const sky=sun?['#5f8fd0','#8fb0e0','#f3c6a8','#ffd9a0']:['#0f1540','#1f2765','#3f3f8c','#7a5a9c'];
    sky.forEach((c,i)=>R(g,0,hy*i/4,W,hy/4+1,c));if(!sun)for(let i=0;i<60;i++)if(Math.sin(this.t*2+i)>-.6)R(g,rnd(i,1)*W,rnd(i,2)*hy*.6,1,1,'#fff');else;if(!sun){const mx=Math.round(W*.85);for(const[a,b,w]of[[3,0,6],[1,2,5],[0,4,5],[0,6,5],[1,8,6],[3,10,8],[5,12,6]])R(g,mx+a,14+b,w,2,'#fff3c4')}
    R(g,0,hy,W,H-hy,'#cfc4ad');for(let y=hy;y<H;y+=10)R(g,0,y,W,1,'#b7ab92');for(let x=cx%20;x<W;x+=20)R(g,x,hy,1,H,'#c0b49b');
    this.mosque(g,cx,hy,1);
    const me=hero(this.f),F=this.friends||[];
    if(sun){const y=hy+26;R(g,cx-34,y-7,68,16,'#2a1d24');R(g,cx-33,y-6,66,14,'#d8434e');for(let i=0;i<8;i++)R(g,cx-32+i*8,y-6,4,14,'#f2e8d6');for(const[a,b]of[[-22,0],[0,-2],[20,1]]){R(g,cx+a-5,y+b-2,11,5,'#fff');R(g,cx+a-3,y+b-1,7,2,'#d99a4e')}R(g,cx-10,y+2,5,5,'#7fc4b8');R(g,cx+8,y-5,4,4,'#7a4a2a');
      [me,...F].slice(0,7).forEach((w,i)=>{const p=[[0,-9],[-20,-8],[20,-8],[-42,1],[42,1],[-30,13],[30,13]][i],x=cx+p[0]-6,yy=y+p[1];char(g,w,'d',0,x,yy-15+Math.round(Math.max(0,Math.sin(this.t*2+i))),11);R(g,x,yy-5,12,5,w.pal.t)})}
    else [me,...F].slice(0,7).forEach((w,i)=>{const x=cx+(i%2?1:-1)*Math.ceil(i/2)*16-6,y=hy+20+(i?8:0);R(g,x+1,y-1,11,3,'rgba(0,0,0,.25)');char(g,w,'u',Math.floor(this.t*5+i)%2,x,y-16)});
    this.raf=requestAnimationFrame(t=>this.loop(t))}
}
