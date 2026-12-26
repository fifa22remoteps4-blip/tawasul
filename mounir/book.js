/* ===================== الحالة ===================== */
let S = { car:null, view:"garage", from:null, to:null, ex:{}, name:"", phone:"", note:"",
          cur:{y:today.getFullYear(), m:today.getMonth()} };

/* ===================== الأسطول ===================== */
function renderFleet(){
  document.getElementById("fleet").innerHTML = FLEET.map(c => {
    const st = carStatus(c.id);
    return `<button class="row" type="button" aria-pressed="${S.car===c.id}" ${st.k==="fix"?"disabled":""} onclick="pickCar('${c.id}')">
      <b>${esc(c.name)}</b><i class="num">${c.rate} $</i>
      <small>${c.year}، ${c.tags.map(esc).join("، ")}</small><small class="${st.k==="free"?"":"no"}">${esc(st.t)}</small></button>`;
  }).join("");
  const c = S.view==="car" && carOf(S.car), $ = id => document.getElementById(id);
  $("split").classList.toggle("focus", !!c);
  $("st-name").textContent = c ? c.name : "كراج المنير";
  $("st-name").dir = c ? "ltr" : "rtl";
  $("st-meta").textContent = c ? `${c.year}، ${carStatus(c.id).t}` : "اضغط سيارة لتخرج إليك";
  $("st-rate").innerHTML = c ? `${c.rate}$<span style="font-size:.32em;font-weight:600"> / يوم</span>` : "";
  Stage.labels(FLEET.map(x => ({id:x.id, name:x.name, rate:x.rate, busy:carStatus(x.id).k!=="free"})));
}
function pickCar(id){
  if(inMaint(id)){ toast("هذه السيارة في الصيانة."); return; }
  Stage.show(id); S.view = "car";
  if(S.car!==id){
    S.car = id;
    if(S.from && !carRangeFree(id,S.from,S.to||S.from)){ S.from = S.to = null; toast("هذه السيارة محجوزة في المدة التي اخترتها. اختر تواريخ أخرى."); }
  }
  renderFleet(); renderCal(); renderSummary();
}
function garage(){ S.view = "garage"; Stage.back(); renderFleet(); }
function turn(k){
  const ok = FLEET.filter(c => !inMaint(c.id)); if(!ok.length) return;
  pickCar(ok[(ok.findIndex(c=>c.id===S.car)+k+ok.length)%ok.length].id);
}

/* ===================== الرزنامة ===================== */
function monthHTML(y,m){
  const start = new Date(y,m,1).getDay(), len = new Date(y,m+1,0).getDate();
  let cells = "";
  for(let i=0;i<start;i++) cells += "<span></span>";
  for(let d=1; d<=len; d++){
    const k = iso(new Date(y,m,d)), past = k < T, taken = !!(S.car && carBusyOn(S.car,k));
    let cls = "day";
    if(taken) cls += " taken";
    if(S.from && S.to){
      if(k===S.from && k===S.to) cls += " edge both";
      else if(k===S.from) cls += " edge start";
      else if(k===S.to) cls += " edge end";
      else if(k>S.from && k<S.to) cls += " mid";
    } else if(k===S.from) cls += " edge both";
    cells += `<button type="button" class="${cls}" ${(past||taken)?"disabled":""} onclick="pickDay('${k}')">${d}</button>`;
  }
  return `<div class="grid7">${DOW.map(d=>`<span class="dow">${d}</span>`).join("")}</div>
    <div class="grid7">${cells}</div>`;
}
function renderCal(){
  const {y,m} = S.cur;
  document.getElementById("cal").innerHTML = monthHTML(y,m);
  document.getElementById("mo").innerHTML = `${MONTHS[m]} <span class="num">${y}</span>`;
  const n = S.from&&S.to ? daysBetween(S.from,S.to) : 0, tr = document.getElementById("trip");
  tr.classList.toggle("off", !n); document.body.classList.toggle("ready", !!n); if(n) tr.textContent = `${n===1?"يوم واحد":n===2?"يومان":n<11?n+" أيام":n+" يومًا"}: حتى ${(n*150).toLocaleString("en-US")} كم`;
  document.getElementById("lbl-from").textContent = fmtAr(S.from);
  document.getElementById("lbl-to").textContent = fmtAr(S.to);
  document.getElementById("lbl-days").textContent = (S.from&&S.to) ? daysBetween(S.from,S.to) : "—";
  document.getElementById("box-from").classList.toggle("on", !S.from || !!(S.from&&S.to));
  document.getElementById("box-to").classList.toggle("on", !!S.from && !S.to);
}
function pickDay(k){
  if(!S.from || (S.from && S.to)){ S.from = k; S.to = null; }
  else if(k <= S.from){ S.from = k; }
  else {
    if(S.car && !carRangeFree(S.car, S.from, k)){ toast("تقع ضمن المدة أيام محجوزة — اختر تاريخ تسليم أقرب."); return; }
    S.to = k;
  }
  renderCal(); renderSummary();
}
function shiftMonth(step){
  const d = new Date(S.cur.y, S.cur.m + step, 1);
  S.cur = {y:d.getFullYear(), m:d.getMonth()}; renderCal();
}

/* ===================== الإضافات والحساب ===================== */
function renderExtras(){
  document.getElementById("extras").innerHTML = EXTRAS.map(e => `
    <label class="ex"><input type="checkbox" id="ex-${e.id}" ${S.ex[e.id]?"checked":""} onchange="toggleEx('${e.id}',this.checked)">
      <span class="t"><b>${esc(e.t)}</b><span>${esc(e.s)}</span></span>
      <span class="p num">${e.price} $${e.perDay?" / يوم":""}</span></label>`).join("");
}
function toggleEx(id,on){ S.ex[id] = on; renderSummary(); }
function quote(){
  const car = carOf(S.car), days = (S.from && S.to) ? daysBetween(S.from,S.to) : 0;
  const base = car && days ? car.rate*days : 0;
  const lines = []; let extra = 0;
  EXTRAS.forEach(e => { if(S.ex[e.id]){ const v = e.perDay ? e.price*Math.max(days,1) : e.price; extra += v; lines.push({t:e.t, v}); } });
  return {car, days, base, extraLines:lines, total:base+extra};
}
function renderSummary(){
  const q = quote(), rows = [];
  rows.push(["السيارة", q.car ? `${q.car.name} ${q.car.year}` : "لم تُختر"]);
  rows.push(["من", fmtAr(S.from)], ["إلى", fmtAr(S.to)], ["عدد الأيام", q.days ? String(q.days) : "—"]);
  if(q.car && q.days) rows.push([`الإيجار (${q.days} × ${q.car.rate} $)`, money(q.base)]);
  q.extraLines.forEach(l => rows.push([l.t, money(l.v)]));
  document.getElementById("sum-lines").innerHTML =
    rows.map(([a,b]) => `<div class="line"><span>${esc(a)}</span><span>${esc(b)}</span></div>`).join("");
  document.getElementById("sum-total").textContent = money(q.total);
  const ready = !!(S.car && S.from && S.to && S.name.trim() && S.phone.trim());
  const btn = document.getElementById("wa-btn");
  btn.setAttribute("aria-disabled", ready ? "false" : "true");
  btn.textContent = ready ? "افتح الطلب في واتساب" : !S.car ? "اختر سيارة" : !(S.from&&S.to) ? "حدّد المدة" : !S.name.trim() ? "اكتب اسمك" : "اكتب رقم جوالك";
  btn.href = ready ? `https://wa.me/${WA}?text=${encodeURIComponent(orderText())}` : "#";
}
function orderText(){
  const q = quote(), L = ["*طلب حجز سيارة — Al MOUNIR*",""];
  L.push(`الاسم: ${S.name}`, `الجوال: ${S.phone}`, "");
  L.push(`السيارة: ${q.car ? q.car.name+" "+q.car.year : "—"}`);
    L.push(`من: ${fmtAr(S.from)}`, `إلى: ${fmtAr(S.to)}`, `المدة: ${q.days} يوم`);
  if(q.car && q.days) L.push(`الإيجار: ${q.days} × ${q.car.rate} $ = ${money(q.base)}`);
  q.extraLines.forEach(l => L.push(`${l.t}: ${money(l.v)}`));
  L.push("", `*الإجمالي: ${money(q.total)}*`);
  if(S.note.trim()) L.push("", `ملاحظات: ${S.note.trim()}`);
  return L.join("\n");
}
document.getElementById("copy-btn").addEventListener("click", async e => {
  try{ await navigator.clipboard.writeText(orderText()); e.target.textContent = "تم النسخ"; }
  catch(_){ e.target.textContent = "تعذّر النسخ"; }
  setTimeout(()=>{ e.target.textContent = "نسخ نص الطلب"; }, 1700);
});
[["name","c-name"],["phone","c-phone"],["note","c-note"]].forEach(([k,id]) => {
  const el = document.getElementById(id);
  el.addEventListener("input", () => { S[k] = el.value; renderSummary(); });
});

document.getElementById("wa-btn").addEventListener("click", e => {
  if(e.currentTarget.getAttribute("aria-disabled")==="true"){
    e.preventDefault();
    const el = !S.car ? document.getElementById("fleet") : !(S.from&&S.to) ? document.getElementById("cal") : document.getElementById(S.name.trim()?"c-phone":"c-name");
    el.scrollIntoView({block:"center",behavior:"smooth"}); if(el.focus) el.focus({preventScroll:true});
  } else { Stage.depart(); setTimeout(garage, 2600); }
});

/* ===================== الإقلاع ===================== */
if(!Stage.boot(document.getElementById("stage"), FLEET, pickCar)) document.getElementById("split").classList.add("flat");
const paint = () => { renderFleet(); renderCal(); renderSummary(); };
renderExtras(); Store.sub = paint; Store.init();
/* لافتات الخانات تُرسم بخط الموقع بعد وصوله */
if(document.fonts) Promise.all([document.fonts.load("800 48px Alexandria","Kia ﺍ"), document.fonts.load("600 38px Alexandria","مؤجرة")]).then(renderFleet, ()=>{});
