/* ===== الاتصال: وسيطان عامّان معًا، والرسائل مشفّرة بمفتاح لا يوجد إلا في الرابط ===== */
const $=s=>document.querySelector(s),AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('omar-taxi:'+k))??d}catch(e){return d}},put=(k,v)=>{try{localStorage.setItem('omar-taxi:'+k,JSON.stringify(v))}catch(e){}};
const rnd=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,'0')).join('');
const hm=location.hash.match(/^#s=([0-9a-f]{16})([0-9a-f]{32})$/),DRIVER=!!hm;
let ROOM=DRIVER?hm[1]+hm[2]:get('room','');if(!/^[0-9a-f]{48}$/.test(ROOM)){ROOM=rnd(24);put('room',ROOM)}
const LINK=location.href.split('#')[0]+'#s='+ROOM;
let ONE=false,links=0,peerAt=0;
const BROKERS=window.__BROKERS||['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
const hex=h=>new Uint8Array(h.match(/../g).map(x=>parseInt(x,16)));
const KEYP=crypto.subtle.importKey('raw',hex(ROOM.slice(16)),'AES-GCM',false,['encrypt','decrypt']);
const base='tawasul-taxi/'+ROOM.slice(0,16)+'/',OUT=base+(DRIVER?'d':'h'),IN=base+(DRIVER?'h':'d');
let cl=[],lastIn=0,seq=0;
async function send(o){if(!cl.some(c=>c.connected))return;o.ts=seq=Math.max(seq+1,Date.now());const iv=crypto.getRandomValues(new Uint8Array(12));
 const e=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:new TextEncoder().encode(OUT)},await KEYP,new TextEncoder().encode(JSON.stringify(o))));
 const b=new Uint8Array(12+e.length);b.set(iv);b.set(e,12);cl.forEach(c=>c.connected&&c.publish(OUT,b))}
async function recv(b){try{b=new Uint8Array(b);const d=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12),additionalData:new TextEncoder().encode(IN)},await KEYP,b.slice(12));const o=JSON.parse(new TextDecoder().decode(d));if(o.ts<=lastIn)return;lastIn=o.ts;peerAt=performance.now();DRIVER?onHost(o):onDriver(o)}catch(e){}}
function connect(){cl=BROKERS.map(u=>{const c=mqtt.connect(u,{clientId:'tw'+rnd(8),reconnectPeriod:3000,connectTimeout:9000,keepalive:30});c.on('connect',()=>c.subscribe(IN));c.on('message',(t,m)=>recv(m));c.on('error',()=>{});return c})}
const peer=()=>peerAt&&performance.now()-peerAt<6000;
/* ===== حالة الرحلة: يملكها الزبون (المعلم)، ويعيد إرسالها دائمًا فلا يضيع شيء ===== */
let G=DRIVER?{coins:0}:Object.assign({task:null,leg:0,q:null,cmd:'',red:false,coins:0,note:null,hq:true,ht:false,hl:false},get('G',{}));
let LOG=get('log',{}),lastArr=get('arr',0),noteId=null;
/* ما أخفاه المعلم لا يُرسل إلى جهاز عمر أصلًا */
const pub=()=>({...G,q:G.q&&{k:G.q.k,text:G.hq?'':G.q.text},task:G.task&&{...G.task,i:0,text:G.ht?'':G.task.text}});
const hid=(h,t,alt)=>!h?esc(t):DRIVER||ONE?alt:`<span style="opacity:.55">${esc(t)}</span><small>مخفي عن عمر</small>`;
function push(){if(DRIVER)return;put('G',G);show();if(!ONE)send({G:pub()})}
function onHost(o){if(o.G){const old=JSON.stringify(G);G=o.G;if(JSON.stringify(G)!==old)show()}}
let RX=null;
function onDriver(o){if(o.p)RX=o.p;if(o.a&&o.a[0]>lastArr){lastArr=o.a[0];put('arr',lastArr);arrived(o.a[1])}}
const NM={home:'الْبَيْتُ',bakery:'الْمَخْبَزُ',shop:'الدُّكَّانُ',hosp:'الْمُسْتَشْفَى',mosque:'الْمَسْجِدُ',school:'الْمَدْرَسَةُ',park:'الْحَدِيقَةُ',table:'الطَّاوِلَةُ',chair:'الْكُرْسِيُّ'};
const FEMP={school:1,park:1,table:1};
const note=(t,ok)=>G.note={id:Date.now(),t,ok};
function arrived(k){if(!G.task)return;const w=G.task.legs[G.leg];
 if(k!==w)note((FEMP[k]?'هَذِهِ ':'هَذَا ')+NM[k]+'. اقْرَأِ التَّعْلِيمَةَ مَرَّةً أُخْرَى.',0);
 else{G.leg++;G.coins+=2;if(G.leg<G.task.legs.length)note('وَصَلْنَا! أَكْمِلِ الْمِشْوَارَ.',1);else{note('وَصَلْنَا! شُكْرًا يَا سَائِقُ.',1);G.task=null;G.leg=0}G.cmd=''}
 push();panel()}
function show(){
 LABS.forEach(l=>l.visible=!G.hl);const h=[];if(G.red)h.push('<div class="cd red">الْإِشَارَةُ حَمْرَاءُ: قِفْ وَتَكَلَّمْ</div>');
 if(G.task)h.push(`<div class="cd"><small>الزَّبُونُ يَقُولُ:</small>${hid(G.ht,G.task.text,'اسْمَعْ كَلَامَ الزَّبُونِ، ثُمَّ انْطَلِقْ.')}</div>`);
 if(G.cmd)h.push(`<div class="cd cmd">${esc(G.cmd)}</div>`);
 if(G.q)h.push(`<div class="cd q"><small>${G.q.k?'احْكِ بِجُمَلٍ كَثِيرَةٍ':'أَجِبْ بِجُمْلَةٍ كَامِلَةٍ'}</small>${hid(G.hq,G.q.text,'اسْمَعِ السُّؤَالَ مِنَ الزَّبُونِ.')}</div>`);
 if(!h.length&&DRIVER)h.push('<div class="cd">أَنْتَ السَّائِقُ. انْتَظِرْ كَلَامَ الزَّبُونِ.</div>');
 $('#cards').innerHTML=h.join('');$('#coins').textContent='الْأُجْرَةُ: '+AR(G.coins||0);
 if(G.note&&G.note.id!==noteId){noteId=G.note.id;const n=$('#note');n.textContent=G.note.t;n.style.background=G.note.ok?'#d9ffb0':'#ffe0e0';n.style.display='block';clearTimeout(show.t);show.t=setTimeout(()=>n.style.display='none',2600)}
}
/* ===== السيارة ===== */
const DR=()=>DRIVER||ONE;let seenT=0,cool=0,inside='home',arr=[0,''],sentAt=0,hbAt=0;
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;
 if(DR()&&started){const typing=/^(TEXTAREA|INPUT)$/.test(document.activeElement.tagName);
  const K=k=>!typing&&keys[k];const f=K('ArrowUp')||K('KeyW')||pad.F,bk=K('ArrowDown')||K('KeyS')||pad.B,l=K('ArrowLeft')||K('KeyA')||pad.L,r=K('ArrowRight')||K('KeyD')||pad.R;
  if(G.red){S.v*=Math.pow(.02,dt);if(Math.abs(S.v)<.2)S.v=0}
  else if(f)S.v=Math.min(20,S.v+16*dt);else if(bk)S.v=Math.max(-7,S.v-(S.v>0?30:10)*dt);else S.v*=Math.pow(.2,dt);
  if(Math.abs(S.v)<.05&&!f&&!bk)S.v=0;
  S.h+=((l?1:0)-(r?1:0))*1.9*dt*Math.max(-1,Math.min(1,S.v/6));
  const nx=S.x-Math.sin(S.h)*S.v*dt,nz=S.z-Math.cos(S.h)*S.v*dt;if(!hit(nx,nz)){S.x=nx;S.z=nz}else S.v=0;
  cool=Math.max(0,cool-dt);
  if(G.task&&G.task.n!==seenT){seenT=G.task.n;if(inside===G.task.legs[G.leg])inside=null}
  if(inside&&Math.hypot(S.x-P[inside].ring[0],S.z-P[inside].ring[1])>7)inside=null;
  if(cool<=0&&Math.abs(S.v)<6)for(const k in P){const[x,z]=P[k].ring;if(k!==inside&&Math.hypot(S.x-x,S.z-z)<4.2){inside=k;cool=1;if(G.task){S.v=0;arr=[Math.max(Date.now(),arr[0]+1),k];if(ONE){lastArr=arr[0];put('arr',lastArr);arrived(k)}}break}}
  if(DRIVER&&now-sentAt>(S.v?125:900)){sentAt=now;send({p:[+S.x.toFixed(2),+S.z.toFixed(2),+S.h.toFixed(3),+S.v.toFixed(1)],a:arr})}
 }else if(RX){const q=Math.min(1,dt*7);S.v=RX[3];if(Math.hypot(RX[0]-S.x,RX[1]-S.z)>30){S.x=RX[0];S.z=RX[1]}S.x+=(RX[0]-S.x)*q;S.z+=(RX[1]-S.z)*q;S.h+=(RX[2]-S.h)*q}
 if(!DRIVER&&!ONE&&now-hbAt>1500){hbAt=now;send({G:pub()})}
 if(now-(loop.n||0)>700){loop.n=now;const up=cl.some(c=>c.connected);$('#net').textContent=ONE?'شاشة واحدة':!up?'جارٍ الاتصال…':peer()?(DRIVER?'الزبون معك':'عمر متصل'):(DRIVER?'ننتظر الزبون…':'ننتظر عمر…');$('#net').style.background=ONE||peer()?'#9EFF1F':'#fff'}
 wheels.forEach(w=>w.rotation.x-=S.v*dt/.6);car.position.set(S.x,0,S.z);car.rotation.y=S.h;
 Object.values(RINGS).forEach(r=>r.material.opacity=.55+.35*Math.sin(now/400));
 const cx=S.x+Math.sin(S.h)*13,cz=S.z+Math.cos(S.h)*13,q=Math.min(1,dt*4);if(!camOn){cam.position.set(cx,8,cz);camOn=1}
 cam.position.x+=(cx-cam.position.x)*q;cam.position.z+=(cz-cam.position.z)*q;cam.lookAt(S.x-Math.sin(S.h)*6,1.5,S.z-Math.cos(S.h)*6);
 renderer.render(scene,cam);requestAnimationFrame(loop)}
let last=performance.now(),camOn=0,started=false;
function resize(){const v=$('#view');renderer.setSize(v.clientWidth,v.clientHeight,false);cam.aspect=v.clientWidth/v.clientHeight;cam.updateProjectionMatrix()}
new ResizeObserver(resize).observe($('#view'));
/* ===== لوحة الزبون ===== */
const F=get('F',{tab:0,topic:-1,k:-1,tk:-1});
const inF=q=>(F.topic<0||q[0]===F.topic)&&(F.k<0||q[1]===F.k);
function ask(i){const b=BANK[i];G.q={i,text:b[2],k:b[1]};push();panel();$('#panel').scrollTop=0}
function rndQ(){let c=BANK.map((b,i)=>i).filter(i=>inF(BANK[i]));const f=c.filter(i=>LOG[i]==null);if(f.length)c=f;
 const n=t=>BANK.filter((b,i)=>b[0]===t&&LOG[i]!=null).length,m=Math.min(...c.map(i=>n(BANK[i][0])));c=c.filter(i=>n(BANK[i][0])===m);ask(c[Math.random()*c.length|0])}
function verdict(ok){const q=G.q;if(!q)return;if(q.i!=null)LOG[q.i]=ok;put('log',LOG);if(ok){G.coins+=q.k?3:1;G.q=null;note('أَحْسَنْتَ!',1)}else note('قُلْهَا مَرَّةً أُخْرَى.',0);push();panel()}
function task(i){G.task={i,n:Date.now(),text:TASKS[i][1],legs:TASKS[i][2]};G.leg=0;G.cmd='';push();panel()}
function rndT(){const c=TASKS.map((t,i)=>i).filter(i=>(F.tk<0||TASKS[i][0]===F.tk)&&!(G.task&&G.task.i===i)&&TASKS[i][2][0]!==here());task(c[Math.random()*c.length|0])}
const here=()=>Object.keys(P).find(k=>Math.hypot(S.x-P[k].ring[0],S.z-P[k].ring[1])<8);
function cmd(t){G.cmd=G.cmd===t?'':t;push();panel()}
function own(k){const t=$('#own').value.trim();if(!t)return;G.q={text:t,k};push();panel()}
function setF(k,v){F[k]=v;put('F',F);panel()}
const chips=(k,a)=>`<div class="chips naskh"><button class="${F[k]<0?'on':''}" onclick="setF('${k}',-1)">الْكُلُّ</button>${a.map((x,i)=>`<button class="${F[k]===i?'on':''}" onclick="setF('${k}',${i})">${x}</button>`).join('')}</div>`;
function panel(){if(DRIVER)return;const q=G.q,keep=$('#own')?$('#own').value:'';
 let h=`<div class="row" style="justify-content:space-between;margin-bottom:8px"><b style="font-size:20px">لوحة الزبون</b><div class="row">${ONE?'<button class="btn" onclick="document.body.classList.add(\'shut\')">أخفِ اللوحة</button>':'<button class="btn" onclick="lobby()">رابط عمر</button>'}</div></div>`;
 if(q)h+=`<div class="now"><div class="naskh" style="font-size:20px;font-weight:700;line-height:1.7">${esc(q.text)}</div>${q.i!=null?(ONE?`<details class="m naskh"><summary>الجواب للمعلم</summary>${BANK[q.i][3]}</details>`:`<div class="m naskh">${BANK[q.i][3]}</div><div style="font-size:14px;color:var(--mut);margin-bottom:6px">الجواب عندك وحدك، ولا يصل إلى جهاز عمر.</div>`):''}<div class="row"><button class="btn g" id="ok" onclick="verdict(1)">✓ صحيح (+${AR(q.k?3:1)})</button><button class="btn r" id="bad" onclick="verdict(0)">✗ يعيد</button><button class="btn" onclick="G.q=null;push();panel()">أزِل السؤال</button></div></div>`;
 h+=`<h3>ما يظهر عند عمر</h3><div class="chips">${[['hq','نص السؤال'],['ht','نص المشوار'],['hl','أسماء الأماكن']].map(([k,t])=>`<button id="${k}" class="vis ${G[k]?'':'show'}" onclick="G.${k}=!G.${k};push();panel()">${t}: ${G[k]?'مخفي':'ظاهر'}</button>`).join('')}</div><h3>في الطريق</h3><div class="row naskh"><button class="btn ${G.red?'g':'r'}" id="light" onclick="G.red=!G.red;push();panel()">${G.red?'إِشَارَةٌ خَضْرَاءُ: انْطَلِقْ':'إِشَارَةٌ حَمْرَاءُ: قِفْ'}</button></div><div class="chips naskh" style="margin-top:8px">${CMDS.map(c=>`<button class="${G.cmd===c?'on':''}" onclick="cmd('${c}')">${c}</button>`).join('')}</div>`;
 h+=`<div class="row" style="margin-top:14px"><button class="btn ${F.tab===0?'p':''}" onclick="setF('tab',0)">الأسئلة</button><button class="btn ${F.tab===1?'p':''}" onclick="setF('tab',1)">المشاوير</button><button class="btn ${F.tab===2?'p':''}" onclick="setF('tab',2)">النتيجة</button></div>`;
 if(F.tab===0){h+=`<h3>الموضوع</h3>${chips('topic',TOPICS)}<h3>نوع الجواب</h3>${chips('k',['جُمْلَةٌ وَاحِدَةٌ','سَرْدٌ'])}
  <div class="row" style="margin-top:10px"><button class="btn y" id="rq" onclick="rndQ()">سؤال عشوائي</button></div>
  ${BANK.map((b,i)=>inF(b)?`<button class="it naskh ${LOG[i]===1?'v1':LOG[i]===0?'v0':''} ${q&&q.i===i?'cur':''}" onclick="ask(${i})">${b[1]?'<span style="color:#c21a72">سَرْدٌ · </span>':''}${b[2]}</button>`:'').join('')}
  <h3>سؤال من عندك</h3><textarea id="own" rows="2" class="naskh"></textarea><div class="row" style="margin-top:6px"><button class="btn" onclick="own(0)">أرسله: جملة</button><button class="btn" onclick="own(1)">أرسله: سرد</button></div>`}
 if(F.tab===1){h+=`<h3>نوع المشوار</h3>${chips('tk',TKIND)}<div class="row" style="margin-top:10px"><button class="btn y" id="rt" onclick="rndT()">مشوار عشوائي</button>${G.task?'<button class="btn" onclick="G.task=null;G.leg=0;push();panel()">ألغِ المشوار</button>':''}</div>
  ${TASKS.map((t,i)=>F.tk<0||t[0]===F.tk?`<button class="it naskh ${G.task&&G.task.i===i?'cur':''}" onclick="task(${i})">${t[1]}</button>`:'').join('')}`}
 if(F.tab===2)h+=`<table class="rep naskh" style="margin-top:10px"><tr><td><b>الْمَوْضُوعُ</b></td><td>✓</td><td>✗</td></tr>${TOPICS.map((t,k)=>{const v=BANK.map((b,i)=>b[0]===k?LOG[i]:null);return `<tr><td>${t}</td><td>${AR(v.filter(x=>x===1).length)}</td><td>${AR(v.filter(x=>x===0).length)}</td></tr>`}).join('')}</table><p>الأجرة: ${AR(G.coins)}</p><button class="btn r" onclick="reset()">رحلة جديدة</button>`;
 $('#panel').innerHTML=h;if($('#own'))$('#own').value=keep}
function reset(){LOG={};put('log',LOG);Object.assign(G,{task:null,leg:0,q:null,cmd:'',red:false,coins:0});push();panel()}
/* ===== البداية ===== */
function lobby(){const p=$('#pv');p.style.display='flex';p.innerHTML=`<div><h1 class="naskh">تَاكْسِي عُمَرَ</h1><p>أنت الزبون، وعمر السائق. أرسل له هذا الرابط، وابقَ أنت في هذه الصفحة:</p><div class="lnk" id="lnk">${LINK}</div><div class="row c" style="margin-top:12px"><button class="btn y" id="cp">انسخ رابط عمر</button><button class="btn g" id="in">اركب معه</button></div><p style="font-size:16px;color:var(--mut)">إن لم يعمل الاتصال، شارك شاشتك والعب من جهاز واحد:</p><button class="btn" id="one">شاشة واحدة</button></div>`;
 $('#cp').onclick=async()=>{let ok=0;try{await navigator.clipboard.writeText(LINK);ok=1}catch(e){const r=document.createRange();r.selectNodeContents($('#lnk'));const s=getSelection();s.removeAllRanges();s.addRange(r);try{ok=document.execCommand('copy')}catch(e){}}$('#cp').textContent=ok?'نُسخ الرابط':'حدّد الرابط وانسخه'};
 $('#in').onclick=()=>{p.style.display='none'};
 $('#one').onclick=()=>{ONE=true;started=true;inside=here()||null;document.body.classList.add('one');$('#pad').style.display=matchMedia('(pointer:coarse)').matches?'flex':'none';
  if(!$('#op')){const b=document.createElement('button');b.id='op';b.className='btn';b.textContent='اللوحة';b.style.cssText='position:absolute;bottom:14px;left:12px;z-index:6';b.onclick=()=>document.body.classList.toggle('shut');$('#view').append(b)}p.style.display='none';panel();show()}}
if(DRIVER){const p=$('#pv');p.style.display='flex';p.innerHTML=`<div><h1 class="naskh">تَاكْسِي عُمَرَ</h1><p class="naskh" style="font-size:24px">أَهْلًا يَا عُمَرُ! أَنْتَ السَّائِقُ. اقْرَأْ كَلَامَ الزَّبُونِ، وَاذْهَبْ إِلَى الْمَكَانِ الصَّحِيحِ، وَأَجِبْ عَنْ أَسْئِلَتِهِ.</p><p class="naskh">قُدِ السَّيَّارَةَ بِالْأَسْهُمِ، أَوْ بِالْأَزْرَارِ عَلَى الشَّاشَةِ.</p><button class="btn g" id="st" style="font-size:24px">ابْدَأْ</button></div>`;
 $('#st').onclick=()=>{started=true;p.style.display='none';$('#pad').style.display=matchMedia('(pointer:coarse)').matches?'flex':'none'}}
else{document.body.classList.add('host');panel();lobby()}
show();connect();requestAnimationFrame(loop);
