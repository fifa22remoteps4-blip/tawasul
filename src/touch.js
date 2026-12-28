/* ===== القيادة باللمس (الهاتف والآيباد): أزرار، مقود، عصا. pad.X توجيه متدرّج من -1 يسارًا إلى 1 يمينًا ===== */
const TOUCH=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;pad.X=0;
const steer=(l,r)=>pad.X?-pad.X:(l?1:0)-(r?1:0);
(()=>{const st=document.createElement('style');st.textContent=`
html,body{overscroll-behavior:none}#c,canvas,#pad,#pad *{touch-action:none;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}button{touch-action:manipulation}
#pad{align-items:flex-end;padding-left:max(14px,env(safe-area-inset-left))!important;padding-right:max(14px,env(safe-area-inset-right))!important;margin-bottom:env(safe-area-inset-bottom)}
#pad>.tw,#pad>.ts{display:none;pointer-events:auto;cursor:grab}
#pad.wheel .g1,#pad.stick .g1,#pad.stick .g2{display:none!important}#pad.wheel>.tw,#pad.stick>.ts{display:block}
#pad .ts{width:156px;height:156px;border-radius:50%;border:4px solid #2a1d24;background:#ffffffa0;position:relative}
#pad .ts i{position:absolute;left:46px;top:46px;width:56px;height:56px;border-radius:50%;border:4px solid #2a1d24;background:#9EFF1F;pointer-events:none}
#pad .tw svg{display:block;width:150px;height:150px;pointer-events:none}
#pad .tc{pointer-events:auto;align-self:flex-end;width:50px!important;height:50px!important;padding:0;display:grid;place-items:center;border:3px solid #2a1d24!important;flex:none}
#tm{position:fixed;left:50%;bottom:150px;transform:translateX(-50%);z-index:19;display:none;gap:8px;background:#fffaf4;border:4px solid #2a1d24;border-radius:18px;padding:12px;width:max-content;max-width:96vw}
#tm button{font:inherit;font-weight:800;font-size:18px;border:3px solid #2a1d24;border-radius:14px;background:#fff;color:#1d1424;padding:8px 6px;width:96px;display:flex;flex-direction:column;align-items:center;gap:4px}#tm button.on{background:#9EFF1F}
@media(min-width:700px) and (min-height:560px){#pad>div:not(.tw):not(.ts) button{width:88px;height:88px}#pad .tw svg{width:190px;height:190px}#pad .ts{width:190px;height:190px}#pad .ts i{left:63px;top:63px}}
@media(max-height:480px){#pad>div:not(.tw):not(.ts) button{width:60px;height:60px}#pad .tw svg{width:120px;height:120px}#pad .ts{width:124px;height:124px}#pad .ts i{left:30px;top:30px}#tm{bottom:90px}}`;document.head.append(st);
const P0=document.getElementById('pad'),W='<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="41" fill="none" stroke="#2a1d24" stroke-width="16"/><circle cx="50" cy="50" r="41" fill="none" stroke="#FF66C4" stroke-width="9"/><path d="M12 50h76M50 50v38" stroke="#2a1d24" stroke-width="10"/><circle cx="50" cy="50" r="13" fill="#9EFF1F" stroke="#2a1d24" stroke-width="4"/></svg>';
const el=(c,h)=>{const d=document.createElement('div');d.className=c;d.innerHTML=h;return d};
const tw=el('tw',W),ts=el('ts','<i></i>');const [g1,g2]=P0.querySelectorAll(':scope>div');g1.classList.add('g1');P0.prepend(ts);P0.append(tw);
/* المقود يسار الشاشة والدواسات يمينها */
tw.style.order=-1;
const tc=document.createElement('button');tc.className='tc';tc.type='button';tc.setAttribute('aria-label','طريقة القيادة');tc.innerHTML='<svg width="30" height="30" viewBox="0 0 40 40" fill="none" stroke="#2a1d24" stroke-width="4" stroke-linecap="round"><path d="M12 12h16c7 0 9 8 9 13s-6 5-9 0H12c-3 5-9 5-9 0s2-13 9-13zM12 15v7M8.500 18.500h7M27 18.500h.1"/></svg>';
g2.classList.add('g2');P0.insertBefore(tc,g2);
const zero=()=>{pad.X=pad.F=pad.B=pad.L=pad.R=0;tw.firstChild.style.transform='';ts.firstChild.style.transform='';P0.querySelectorAll('.on').forEach(b=>b.classList.remove('on'))};
const drag=(e,mv,up)=>{let id=null,x0=0;e.onpointerdown=v=>{v.preventDefault();if(id!==null)return;id=v.pointerId;x0=v.clientX;try{e.setPointerCapture(id)}catch(_){}mv(v,x0)};e.onpointermove=v=>{if(v.pointerId===id)mv(v,x0)};e.onpointerup=e.onpointercancel=e.onlostpointercapture=v=>{if(v.pointerId===id){id=null;up()}}};
const cl=v=>Math.max(-1,Math.min(1,v));
drag(tw,(v,x0)=>{const x=cl((v.clientX-x0)/60);pad.X=Math.abs(x)<.08?0:x;tw.firstChild.style.transform=`rotate(${x*100}deg)`},()=>{pad.X=0;tw.firstChild.style.transform=''});
drag(ts,v=>{const r=ts.getBoundingClientRect(),R=r.width*.32;let x=(v.clientX-r.left-r.width/2)/R,y=(v.clientY-r.top-r.height/2)/R;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}
 pad.X=Math.abs(x)<.18?0:x;pad.B=y>.45?1:0;pad.F=!pad.B&&m>.3?1:0;ts.firstChild.style.transform=`translate(${x*R}px,${y*R}px)`},()=>{pad.X=pad.F=pad.B=0;ts.firstChild.style.transform=''});
const tm=el('','');tm.id='tm';document.body.append(tm);
const IC={btn:'<svg width="54" height="40" viewBox="0 0 54 40" fill="#FF66C4" stroke="#2a1d24" stroke-width="3"><circle cx="14" cy="20" r="11"/><circle cx="40" cy="20" r="11"/><path d="M17 14l-7 6 7 6zM37 14l7 6-7 6z" fill="#fff" stroke-width="1.500"/></svg>',wheel:W.replace('<svg','<svg width="40" height="40"'),stick:'<svg width="40" height="40" viewBox="0 0 40 40" stroke="#2a1d24" stroke-width="3"><circle cx="20" cy="20" r="17" fill="#fff"/><circle cx="25" cy="14" r="8" fill="#9EFF1F"/></svg>'},NMS={btn:'أَزْرَارٌ',wheel:'مِقْوَدٌ',stick:'عَصًا'};
let mode='btn';try{mode=localStorage.getItem('drive-mode')||'btn'}catch(e){}if(!NMS[mode])mode='btn';
const set=m=>{mode=m;zero();P0.classList.remove('wheel','stick');if(m!=='btn')P0.classList.add(m);try{localStorage.setItem('drive-mode',m)}catch(e){}tm.innerHTML=Object.keys(NMS).map(k=>`<button type="button" data-m="${k}" class="${k===m?'on':''}">${IC[k]}${NMS[k]}</button>`).join('');tm.querySelectorAll('button').forEach(b=>b.onclick=()=>{set(b.dataset.m);tm.style.display='none'})};set(mode);
tc.onclick=()=>{zero();tm.style.display=tm.style.display==='flex'?'none':'flex'};
addEventListener('blur',zero);document.addEventListener('visibilitychange',zero);document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('#pad,canvas'))e.preventDefault()});
})();
