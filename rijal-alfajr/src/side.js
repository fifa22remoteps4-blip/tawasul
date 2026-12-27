// لعبتا الطريق من الجانب: سطوح الحارة، والطائرة الورقية. الجري إلى اليسار كما تُقرأ العربية
import {R,char,TEAM,rnd,shade,lantern,cat,palm,cypress} from './art.js';
const O='#2a1d24';
export class Side{
  constructor(cv,o){this.cv=cv;this.g=cv.getContext('2d');Object.assign(this,o);this.kite=this.mode==='kite';this.L=o.len||(this.kite?4300:4500);this.d=0;this.v=80;this.y=0;this.vy=0;this.t=0;this.hurt=0;this.lan=0;this.fr=[];this.hist=[];this.parts=[];this.iq=0;this.objs=[];this.roofs=[];this.jumps=0;this.ty=0;this.kd={};this.last=0;
    this.kite?this.sky():this.build();if(!this.kite)this.y=this.roofs[0].h;
    this.dn=e=>{const k=e.key;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(k))e.preventDefault();if(k==='p'||k==='Escape'){if(!e.repeat)this.pause();return}if(['ArrowUp',' ','w','ص'].includes(k)){this.kd.u=1;if(!e.repeat&&!this.kite)this.jump()}if(['ArrowDown','s','س'].includes(k))this.kd.d=1};
    this.up=e=>{const k=e.key;if(['ArrowUp',' ','w','ص'].includes(k))this.kd.u=0;if(['ArrowDown','s','س'].includes(k))this.kd.d=0};
    this.pd=e=>{this.held=1;if(this.kite)this.aim(e);else{this.kd.u=1;this.jump()}};this.pm=e=>{if(this.kite&&this.held)this.aim(e)};this.pu=()=>{this.held=0;this.kd.u=0};
    addEventListener('keydown',this.dn);addEventListener('keyup',this.up);cv.addEventListener('pointerdown',this.pd);cv.addEventListener('pointermove',this.pm);addEventListener('pointerup',this.pu);this.raf=requestAnimationFrame(t=>this.loop(t))}
  aim(e){const r=this.cv.getBoundingClientRect();this.ptr=this.gy()-(e.clientY-r.top)/r.height*this.H}
  gy(){return Math.round(this.H*(this.kite?.86:.8))}
  build(){let x=-140,k=0,h=70;const ev=[600,1300,2000,2700,3400,3950],wv=[420,1000,1650,2350,3050,3700];let fi=0,wi=0;
    this.roofs.push({x:-160,w:420,h,k:0});x=260;while(x<this.L-120){k++;const gap=30+Math.floor(rnd(k,2,this.seed)*24)+Math.min(14,x/300);const w=110+Math.floor(rnd(k,3,this.seed)*110);h=Math.max(46,Math.min(112,h+Math.round((rnd(k,4,this.seed)-.5)*52)));x+=gap;const r={x,w,h,k};this.roofs.push(r);
        for(let i=0;i<3;i++)this.objs.push({t:'lan',x:x-gap/2+(i-1)*15,y:h+30+(i===1?10:0)});
        if(fi<6&&x+w/2>ev[fi]){this.objs.push({t:'friend',x:x+w*.6,y:h,who:TEAM(this.f,this.c,fi)});fi++}
        else if(wi<6&&x>wv[wi]&&this.words[wi]){this.objs.push({t:'word',x:x+w*.55,y:h+22,w:this.words[wi]});wi++}
        else if(k>2&&w>140)this.objs.push({t:rnd(k,6)<.5?'tank':'cat',x:x+w*.62,y:h,dir:1});
        x+=w}
    this.roofs.push({x:x+34,w:700,h:60,k:99,end:1})}
  sky(){const ev=[500,1150,1850,2500,3150,3750],wv=[330,900,1500,2150,2850,3450];for(let x=260,k=0;x<this.L-300;k++){const p=rnd(k,1,this.seed),y=40+rnd(k,2,this.seed)*90;if(p<.34)this.objs.push({t:'tower',x,h:50+Math.floor(rnd(k,3)*48),k});else if(p<.62)this.objs.push({t:'cloud',x,y:60+rnd(k,4)*80});else this.objs.push({t:'bird',x,y:50+rnd(k,5)*90,v:26});for(let i=0;i<4;i++)this.objs.push({t:'lan',x:x+52+i*14,y:y+Math.sin(i)*10});x+=125}
    ev.forEach((x,i)=>this.objs.push({t:'friend',x:x+62,y:70+rnd(i,8)*50,who:TEAM(this.f,this.c,i)}));wv.forEach((x,i)=>this.words[i]&&this.objs.push({t:'word',x:x+62,y:60+rnd(i,9)*70,w:this.words[i]}));this.y=80;this.ptr=null}
  jump(){if(this.paused||this.over||this.jumps>1)return;this.vy=this.jumps?185:205;this.jumps++;this.air=1;this.sfx('jump')}
  pause(v){this.paused=v===undefined?!this.paused:v;this.onPause&&this.onPause(this.paused)}
  kill(){this.dead=1;cancelAnimationFrame(this.raf);removeEventListener('keydown',this.dn);removeEventListener('keyup',this.up);removeEventListener('pointerup',this.pu);this.cv.removeEventListener('pointerdown',this.pd);this.cv.removeEventListener('pointermove',this.pm)}
  size(){const w=this.cv.clientWidth,h=this.cv.clientHeight,s=Math.max(2,Math.min(Math.floor(h/200),Math.floor(w/170)));const W=Math.ceil(w/s),H=Math.ceil(h/s);if(this.cv.width!==W||this.cv.height!==H){this.cv.width=W;this.cv.height=H}this.W=W;this.H=H}
  loop(t){if(this.dead)return;const dt=Math.min(.05,(t-this.last)/1000||0)*(this.speed||1);this.last=t;this.size();if(!this.paused){const n=Math.ceil(dt/.012);for(let i=0;i<n;i++)this.step(dt/n)}this.draw();this.raf=requestAnimationFrame(t=>this.loop(t))}
  burst(x,y,c,n=8){for(let i=0;i<n;i++)this.parts.push({x,y,vx:(Math.random()-.5)*90,vy:Math.random()*80,l:.5,c})}
  hit(){if(this.hurt>0)return;this.hurt=1.3;this.lan=Math.max(0,this.lan-3);this.burst(this.d,this.y+8,'#ffe27a',10);this.sfx('hit');this.hud()}
  step(dt){this.t+=dt;if(this.auto)this.ai();const base=(this.kite?95:92)+Math.min(this.kite?45:40,this.d/75);const tg=this.over?60:this.hurt>.6?base*.45:base;this.v+=(tg-this.v)*Math.min(1,dt*5);this.d+=this.v*dt;this.iq+=dt*102;this.hurt=Math.max(0,this.hurt-dt);
    if(this.kite){const lim=Math.min(178,this.gy()-26);if(this.over)this.ptr=70;if(this.kd.u||this.kd.d){this.ptr=null;this.vy+=((this.kd.u?1:0)-(this.kd.d?1:0))*420*dt}else if(this.ptr!=null)this.vy+=((this.ptr-this.y)*5-this.vy)*Math.min(1,dt*9);this.vy*=1-Math.min(1,dt*2.6);this.y=Math.max(22,Math.min(lim,this.y+this.vy*dt))}
    else{const on=r=>this.d>=r.x-6&&this.d<=r.x+r.w+6;this.vy-=(this.kd.u&&this.vy>0?430:680)*dt;const py=this.y;this.y+=this.vy*dt;this.ground=false;for(const r of this.roofs)if(on(r)){if(this.vy<=0&&py>=r.h-1&&this.y<=r.h){this.y=r.h;this.vy=0;this.ground=true;this.jumps=0;if(this.air){this.air=0;this.sfx('step')}}else if(this.y<r.h&&this.y>r.h-20&&this.d<r.x+14){this.y=r.h;this.vy=0;this.jumps=0}}
      if(!this.ground&&this.jumps===0&&this.vy<-60)this.jumps=1;
      if(this.y<-40){const r=this.roofs.find(r=>r.x+r.w>this.d+30);this.d=Math.max(this.d,r.x+16);this.y=r.h+46;this.vy=0;this.jumps=0;this.iq+=130;this.hurt=0;this.hit()}}
    this.hist.unshift([this.d,this.y]);if(this.hist.length>900)this.hist.pop();
    for(const p of this.parts){p.l-=dt;p.vy-=260*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}this.parts=this.parts.filter(p=>p.l>0);
    for(const o of this.objs){if(o.dead)continue;if(o.t==='bird'&&o.x-this.d<260)o.x-=o.v*dt;const dx=o.x-this.d;if(dx<-150){o.dead=1;continue}const ax=Math.abs(dx);if(ax>14||this.over)continue;const cy=this.y+8;
      if(o.t==='lan'){if(ax<11&&Math.abs(o.y-cy)<17){o.dead=1;this.lan++;this.burst(o.x,o.y,'#ffe27a',5);this.sfx('coin');this.hud()}}
      else if(o.t==='friend'){if(Math.abs(o.y-this.y)<(this.kite?26:60)){o.dead=1;this.fr.push(o.who);this.burst(o.x,o.y+8,'#9EFF1F',12);this.sfx('friend');this.toast(this.friendText(this.fr.length));this.hud()}}
      else if(o.t==='word'){if(Math.abs(o.y-cy)<(this.kite?22:44)){o.dead=1;this.got.push(o.w);this.burst(o.x,o.y,'#FF66C4',14);this.sfx('word');this.toast(o.w,1);this.hud()}}
      else if(o.t==='tower'){if(ax<11&&this.y<o.h-2){this.hit();this.vy=120;this.ptr=null}}
      else if(o.t==='cloud'){if(ax<14&&Math.abs(o.y-cy)<11)this.hit()}else if(o.t==='bird'){if(ax<9&&Math.abs(o.y-cy)<10)this.hit()}
      else if(ax<11&&this.y<o.y+10&&this.y>=o.y-2){this.hit();o.dead=1}}
    if(!this.over&&this.d>=this.L){this.over=true;this.e=0}if(this.over){this.e+=dt;if(this.e>1.9&&!this.sent){this.sent=1;this.end({lan:this.lan,fr:this.fr,late:Math.max(0,(this.iq-this.d)/102)})}}
    if((this.ht=(this.ht||0)+dt)>.15){this.ht=0;this.hud()}}
  hud(){this.onHud({p:Math.min(1,this.d/this.L),i:Math.min(1,this.iq/this.L/1.05),lan:this.lan,fr:this.fr.length})}
  ai(){if(this.kite){let want=90;for(const o of this.objs){if(o.dead)continue;const z=o.x-this.d;if(z<0||z>70)continue;if(o.t==='friend'||o.t==='word'){want=o.y-6;break}if(o.t==='tower')want=Math.max(want,o.h+16);else if(o.t==='cloud'||o.t==='bird')want=o.y>95?o.y-34:o.y+34;else if(o.t==='lan'&&z<40){want=o.y-8}}this.ptr=want}
    else{const r=this.roofs.find(r=>this.d>=r.x-6&&this.d<=r.x+r.w+6);if(this.ground&&r&&r.x+r.w-this.d<8)this.jump();for(const o of this.objs)if(!o.dead&&(o.t==='tank'||o.t==='cat')&&this.ground&&o.x-this.d<24&&o.x>this.d)this.jump();if(!this.ground&&this.jumps===1&&this.vy<-30){const n=this.roofs.find(r=>r.x+r.w>this.d+6);if(n&&(this.d<n.x-14||this.y<n.h))this.jump()}this.kd.u=this.vy>0}}
  draw(){const g=this.g,W=this.W,H=this.H,c=this.c,px=Math.round(W*(W<230?.74:.68)),gy=this.gy(),q=Math.min(1,this.d/this.L),X=x=>Math.round(px-(x-this.d)),Y=y=>Math.round(gy-y);
    const mix=(a,b)=>{const f=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=f(a),B=f(b);return`rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*q)).join()})`};
    [['#0f1540','#33509a'],['#1f2765','#6f7fc0'],['#3f3f8c','#d9a0b4'],['#5a4a90','#ffc9a0']].forEach((p,i)=>R(g,0,gy*i/4,W,gy/4+1,mix(...p)));for(let i=0;i<50;i++)if(Math.sin(this.t*2+i)>-.5&&i/50>q)R(g,rnd(i,1)*W,rnd(i,2)*gy*.6,1,1,'#fff');
    for(let L=0;L<2;L++){const f=L?.45:.2,cl=L?mix('#232a5e','#7d6b9a'):mix('#1a2154','#8f86b8');for(let n=Math.floor(this.d*f/46)-6;n<this.d*f/46+W/46+2;n++){const h=34+rnd(n,L+3,this.seed)*(L?34:58),x=Math.round(px-(n*46-this.d*f));R(g,x,gy-h-(L?0:14),47,h+90,cl);if(rnd(n,L+7)>.72){R(g,x+18,gy-h-46,7,46,cl);R(g,x+17,gy-h-34,9,3,cl)}else if(rnd(n,L+7)<.2)for(let i=0;i<12;i++){const w=Math.sqrt(144-i*i);R(g,x+22-w,gy-h-i-(L?0:14),w*2,1,cl)}if(L)for(let i=0;i<3;i++)if(rnd(n,i+11)>.6)R(g,x+8+i*13,gy-h+8+i%2*9,3,4,'#ffcf6a')}}
    if(this.kite){R(g,0,gy,W,H-gy,c.road);for(let n=Math.floor((this.d-W)/64);n<(this.d+W)/64;n++){const x=X(n*64),a=rnd(n,3,this.seed);if(n*64>this.L-90)continue;if(a<.25)(c.tree==='palm'?palm:cypress)(g,x-30,gy,c.snow);else{const h=16+a*16,col=c.walls[((n%3)+3)%3];R(g,x-58,gy-h,50,h,shade(col,-46));R(g,x-58,gy-h,50,2,shade(col,-20));if(c.snow)R(g,x-59,gy-h-2,52,3,'#e8f1fa');R(g,x-46,gy-h+6,6,6,'#ffcf6a');R(g,x-28,gy-h+6,6,6,a>.6?'#ffcf6a':'#33425f')}}}
    else for(const r of this.roofs){const x1=X(r.x+r.w),y=Y(r.h);if(x1>W+10||x1+r.w<-10)continue;const col=c.walls[r.k%3];R(g,x1-1,y,r.w+2,H,O);R(g,x1,y+1,r.w,H,shade(col,-30));if(c.stripe||r.k%3===1)for(let i=8;i<H-y;i+=10)R(g,x1,y+i,r.w,2,shade(col,-44));R(g,x1-3,y-1,r.w+6,5,shade(col,-4));R(g,x1-3,y+4,r.w+6,1,O);if(c.snow)R(g,x1-3,y-3,r.w+6,3,'#f2f8fd');for(let i=0;i<Math.floor(r.w/30);i++)for(let j=0;j<4;j++){const wx=x1+10+i*30,wy=y+16+j*28;if(wy>H)break;const on=rnd(r.k,i*5+j)>.5;R(g,wx-1,wy-1,12,14,O);R(g,wx,wy,10,12,on?'#ffcf6a':'#33425f');R(g,wx+4,wy,1,12,O)}}
    const ex=X(this.L+62);if(ex>-90)this.mosque(g,ex,this.kite?gy:Y(60));
    const team=()=>this.fr.forEach((w,i)=>{const h=this.hist.find(p=>p[0]<=this.d-13*(i+1))||this.hist[this.hist.length-1]||[0,0],x=X(this.d-13*(i+1)),y=Y(h[1]);if(this.kite){this.wing(g,x,y-15,w.pal.c||w.pal.h);char(g,w,'l',i%2,x-6,y-16)}else char(g,w,'l',Math.floor(this.t*9+i)%2,x-6,y-15)});
    for(const o of this.objs){if(o.dead)continue;const x=X(o.x);if(x<-30||x>W+30)continue;const b=Math.round(Math.sin(this.t*5+o.x)*2),y=Y(o.y||0);
      if(o.t==='lan')lantern(g,x-3,y-4+b,1);else if(o.t==='word'){R(g,x-9,y-10+b,19,19,'#ff9ad8');R(g,x-7,y-8+b,15,15,'#FF66C4');lantern(g,x-3,y-5+b,1)}else if(o.t==='friend'){if(this.kite){this.wing(g,x,y-15+b,'#9EFF1F');char(g,o.who,'d',0,x-6,y-16+b)}else{R(g,x-8,y,16,1,'#9EFF1F');char(g,o.who,'d',Math.floor(this.t*4)%2,x-6,y-15)}}
      else if(o.t==='tank'){R(g,x-9,y-13,18,13,O);R(g,x-8,y-12,16,11,'#c5cbd3');R(g,x-8,y-12,16,3,'#eef1f5');R(g,x-8,y-5,16,1,'#8d96a3')}else if(o.t==='cat')cat(g,x,y,-1,Math.floor(this.t*3)%2);
      else if(o.t==='tower'){const h=o.h,ty=gy-h;R(g,x-7,ty,14,h,O);for(let i=0;i<h;i+=5)R(g,x-6,ty+i,12,Math.min(5,h-i),(i/5)%2?shade(c.walls[0],-20):shade(c.walls[1],-50));R(g,x-9,ty+10,18,3,O);R(g,x-9,ty-2,18,3,c.dome);R(g,x-4,ty-8,8,6,c.dome);R(g,x-1,ty-13,2,5,'#e0b84a')}
      else if(o.t==='cloud'){R(g,x-15,y-3,30,8,'#aab4e0');R(g,x-9,y-8,18,8,'#c3cbf0');R(g,x-14,y-4,26,4,'#dfe4fb')}
      else if(o.t==='bird'){const u=Math.floor(this.t*7+o.x)%2;R(g,x-3,y-1,7,3,'#e9ecf8');R(g,x+4,y,2,1,'#f2a03a');R(g,x-4+(u?0:1),y-(u?5:-2),5,4,'#b9c2e6')}}
    team();const y=Y(this.y);if(!(this.hurt>0&&Math.floor(this.t*14)%2)){if(this.kite){this.wing(g,px,y-16,'#FF66C4');char(g,this.me,'l',Math.floor(this.t*3)%2,px-6,y-16)}else char(g,this.me,'l',this.ground?Math.floor(this.t*10)%2:1,px-6,y-15)}
    for(const p of this.parts)R(g,X(p.x),Y(p.y),2,2,p.c)}
  wing(g,x,y,c){R(g,x-1,y+1,1,5,O);R(g,x+3,y+1,1,5,O);for(let i=0;i<9;i++)R(g,x-i-2,y-9+i,i*2+5,1,i%3===2?shade(c,-40):c);R(g,x-11,y,23,1,O);R(g,x+12,y-1,3,2,'#fff');R(g,x+16,y+1,3,2,c)}
}
