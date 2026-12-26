const PIN = "1973";   /* رمز النسخة الأولية فقط، ليس حماية حقيقية */
let BOOKINGS = [];
const liveOf = b => !b.returned;
async function toggleMaint(id){
  try{ await Store.mark("m-"+id, inMaint(id) ? null : {carId:id, maint:true}); }catch(_){ alertBox("تعذّر الحفظ."); }
}

/* ===================== لوحة صاحب العمل ===================== */
let UNLOCKED = false;
function openOwner(){
  if(UNLOCKED){ paintOwner(); return; }
  document.getElementById("view-owner").innerHTML = `
    <div class="gate"><img src="../mounir/logo.png" alt="">
      <h2>لوحة صاحب العمل</h2>
      <p>أدخل رمز الدخول لعرض الحجوزات والفواتير وحالة الأسطول.</p>
      <input id="pin" inputmode="numeric" maxlength="8" placeholder="••••" autocomplete="off"
             onkeydown="if(event.key==='Enter')tryPin()">
      <button class="btn" onclick="tryPin()">دخول</button>
      <div class="err" id="pinerr"></div></div>`;
  setTimeout(()=>document.getElementById("pin")?.focus(), 60);
}
function tryPin(){
  if(document.getElementById("pin").value.trim() === PIN){ UNLOCKED = true; paintOwner(); }
  else document.getElementById("pinerr").textContent = "الرمز غير صحيح. حاول مرة أخرى.";
}
function statusOf(b){
  if(b.returned) return {k:"done", t:"منتهٍ"};
  if(b.to < T)   return {k:"late", t:"متأخر"};
  if(b.from > T) return {k:"soon", t:"قادم"};
  return {k:"out", t:"مع الزبون"};
}
function paintOwner(){
  if(!UNLOCKED) return;
  const active = BOOKINGS.filter(b => liveOf(b) && b.from <= T && b.to >= T);
  const late   = BOOKINGS.filter(b => liveOf(b) && b.to < T);
  const soon3  = BOOKINGS.filter(b => liveOf(b) && b.to >= T && (parse(b.to)-today)/86400000 <= 3);
  const owed   = BOOKINGS.filter(liveOf).reduce((s,b) => s + Math.max(0,(+b.total||0)-(+b.paid||0)), 0);
  const freeCars = FLEET.filter(c => carStatus(c.id).k === "free").length;

  document.getElementById("view-owner").innerHTML = `
    <div class="banner"><span>ⓘ</span><div>
      <b>الحالة تُحسب تلقائيًّا.</b> كل حجز تسجّله هنا يشطب أيام سيارته في صفحة الحجز،
      وتبقى مشغولة حتى تعلّم «أُعيدت السيارة»، ولو تأخّر الزبون عن موعده.
      نسخة أولية: البيانات محفوظة في هذا الجهاز وحده، وأسماء الزبائن فيها وهمية.
    </div></div>

    <div class="tiles">
      <div class="tile out"><b class="num">${active.length}</b><span>سيارة مع زبائن الآن</span></div>
      <div class="tile free"><b class="num">${freeCars}</b><span>متاحة للتأجير</span></div>
      <div class="tile due"><b class="num">${soon3.length}</b><span>تُعاد خلال 3 أيام</span></div>
      <div class="tile ${late.length?"alert":""}"><b class="num">${late.length}</b><span>تأخّرت عن موعدها</span></div>
    </div>

    <div class="ow-sec">
      <div class="bar">
        <button class="btn" onclick="openBooking()">+ حجز جديد</button>
        <input id="q" placeholder="بحث بالاسم أو الرقم أو السيارة…" oninput="paintRows()" style="flex:1;min-width:170px">
        <select id="fstat" onchange="paintRows()">
          <option value="">كل الحالات</option><option value="out">مع الزبون</option>
          <option value="soon">قادم</option><option value="late">متأخر</option><option value="done">منتهٍ</option></select>
        <button class="btn sec" onclick="loadDemo()">بيانات تجريبية</button>
        <button class="btn sec" onclick="wipeAll()">مسح الكل</button>
      </div>
      <div class="tblwrap"><table>
        <thead><tr><th>السيارة</th><th>الزبون</th><th>الجوال</th><th>من</th><th>إلى</th><th>الأيام</th>
          <th>الإجمالي</th><th>المتبقي</th><th>الحالة</th><th></th></tr></thead>
        <tbody id="rows"></tbody></table></div>
      <p style="font-size:12.5px;color:var(--muted);margin-top:10px">
        مستحقات غير مسدَّدة: <b class="num" style="color:var(--brand-d)">${money(owed)}</b></p>
    </div>

    <div class="ow-sec">
      <h3>حالة الأسطول</h3>
      <div class="tblwrap"><table style="min-width:680px">
        <thead><tr><th>السيارة</th><th>الحالة</th><th>مع من</th><th>تعود في</th><th>صيانة</th></tr></thead>
        <tbody>${FLEET.map(c => {
          const st = carStatus(c.id), b = active.find(x => x.carId === c.id);
          const cls = st.k==="free" ? "out" : (st.k==="fix" ? "fix" : "late");
          const lbl = st.k==="free" ? "متاحة" : (st.k==="fix" ? "صيانة" : "مؤجَّرة");
          return `<tr><td><b>${esc(c.name)}</b> <span class="num" style="color:var(--muted)">${c.year}</span></td>
            <td><span class="pill p-${cls}">${lbl}</span></td>
            <td>${b ? esc(b.customer||"—") : "—"}</td>
            <td class="num">${b ? esc(fmtAr(b.to)) : "—"}</td>
            <td><button class="btn sec sm" onclick="toggleMaint('${c.id}')">${inMaint(c.id)?"إنهاء الصيانة":"وضعها في الصيانة"}</button></td></tr>`;
        }).join("")}</tbody></table></div>
    </div>`;
  paintRows();
}
/* عناوين الأعمدة على كل خلية، لتُعرض الجداول بطاقات على الهاتف */
function labelCells(){ document.querySelectorAll(".tblwrap table").forEach(t=>{ const h=[...t.querySelectorAll("th")].map(x=>x.textContent);
  t.querySelectorAll("tbody tr").forEach(r=>[...r.children].forEach((c,i)=>{ if(h[i]&&c.colSpan===1) c.dataset.l=h[i]; })); }); }
function paintRows(){
  const q = (document.getElementById("q")?.value || "").trim().toLowerCase();
  const fs = document.getElementById("fstat")?.value || "";
  const list = BOOKINGS.filter(b => {
    if(fs && statusOf(b).k !== fs) return false;
    if(!q) return true;
    return [b.customer,b.phone,b.carName,b.plate].join(" ").toLowerCase().includes(q);
  }).sort((a,b) => a.from < b.from ? 1 : -1);
  const tb = document.getElementById("rows"); if(!tb) return;
  if(!list.length){ tb.innerHTML = `<tr><td colspan="10" class="empty">لا توجد حجوزات. اضغط «حجز جديد»، أو «بيانات تجريبية» لتجربة اللوحة.</td></tr>`; return; }
  tb.innerHTML = list.map(b => {
    const st = statusOf(b), rest = Math.max(0,(+b.total||0)-(+b.paid||0));
    return `<tr>
      <td><b>${esc(b.carName||"—")}</b></td>
      <td>${esc(b.customer||"—")}</td>
      <td class="num"><a class="ltr" href="tel:${esc((b.phone||"").replace(/\s/g,""))}">${esc(b.phone||"—")}</a></td>
      <td class="num">${esc(fmtAr(b.from))}</td><td class="num">${esc(fmtAr(b.to))}</td>
      <td class="num">${esc(String(b.days||""))}</td>
      <td class="num">${esc(money(+b.total||0))}</td>
      <td class="num" style="color:${rest?"var(--brand-d)":"var(--muted)"};font-weight:${rest?700:400}">${esc(money(rest))}</td>
      <td><span class="pill p-${st.k}">${st.t}</span></td>
      <td style="white-space:nowrap">
        <button class="btn sec sm" onclick="openInvoice('${b.id}')">فاتورة</button>
        <button class="btn sec sm" onclick="openBooking('${b.id}')">تعديل</button></td></tr>`;
  }).join("");
  labelCells();
}

/* ===================== بيانات تجريبية ===================== */
function demoRows(){
  const who = {"demo-1":1000,"demo-2":600,"demo-3":280,"demo-4":0};
  const rows = DEMO.concat([["demo-5","corolla",-14,2]]);
  return rows.map(([id,carId,off,len],i) => { const car = carOf(carId), from = addDays(T,off), done = id==="demo-5";
    return [id,{carId, carName:`${car.name} ${car.year}`, plate:car.plate, rate:car.rate, customer:`زبون تجريبي ${i+1}`, phone:`0900 000 00${i+1}`, idno:"",
      from, to:addDays(from,len), days:len, total:car.rate*len, paid:done?car.rate*len:who[id], notes:"", returned:done, createdAt:T, updatedAt:T}]; });
}
async function seed(){ for(const [id,r] of demoRows()) await Store.put(id,r); }
async function loadDemo(){
  if(!(await confirmBox("إعادة الحجوزات التجريبية الخمسة؟ «مسح الكل» يحذف كل الحجوزات، الحقيقية أيضًا."))) return;
  await seed(); toast("حُمِّلت البيانات التجريبية.");
}
async function wipeAll(){
  if(!(await confirmBox("مسح كل الحجوزات نهائيًّا؟"))) return;
  try{ for(const b of [...BOOKINGS]) await Store.del(b.id); }catch(_){ alertBox("تعذّر المسح."); return; }
  toast("مُسحت كل الحجوزات.");
}

/* ===================== نموذج الحجز ===================== */
function openBooking(id){
  const b = id ? BOOKINGS.find(x=>x.id===id) : null, d = document.getElementById("dlg");
  d.innerHTML = `
    <div class="dlg-hd"><h3>${b?"تعديل حجز":"حجز جديد"}</h3><button class="x" onclick="dlg.close()">✕</button></div>
    <div class="dlg-bd"><div class="fields">
      <div class="f"><label for="b-car">السيارة</label><select id="b-car" onchange="autoTotal()">
        ${FLEET.map(c=>`<option value="${c.id}" ${b&&b.carId===c.id?"selected":""}>${esc(c.name)} ${c.year}</option>`).join("")}</select></div>
      <div class="f"><label for="b-cust">اسم الزبون</label><input id="b-cust" value="${esc(b?.customer||"")}"></div>
      <div class="f"><label for="b-phone">رقم الجوال</label><input id="b-phone" inputmode="tel" value="${esc(b?.phone||"")}"></div>
      <div class="f"><label for="b-id">رقم الهوية</label><input id="b-id" value="${esc(b?.idno||"")}"></div>
      <div class="f"><label for="b-from">من تاريخ</label><input id="b-from" type="date" value="${esc(b?.from||T)}" onchange="autoTotal()"></div>
      <div class="f"><label for="b-to">إلى تاريخ</label><input id="b-to" type="date" value="${esc(b?.to||addDays(T,1))}" onchange="autoTotal()"></div>
      <div class="f"><label for="b-total">الإجمالي ($)</label><input id="b-total" inputmode="numeric" value="${esc(b?.total??"")}"></div>
      <div class="f"><label for="b-paid">المدفوع ($)</label><input id="b-paid" inputmode="numeric" value="${esc(b?.paid??"")}"></div>
      <div class="f full"><label for="b-note">ملاحظات</label><textarea id="b-note" rows="2">${esc(b?.notes||"")}</textarea></div>
      <div class="f full"><label class="ex"><input type="checkbox" id="b-ret" ${b?.returned?"checked":""}>
        <span class="t"><b>أُعيدت السيارة</b><span>يُغلق الحجز ويُعيد السيارة «متاحة» فورًا</span></span></label></div>
    </div></div>
    <div class="dlg-ft">
      <button class="btn" onclick="saveBooking(${b?`'${b.id}'`:"null"})">حفظ</button>
      <button class="btn sec" onclick="dlg.close()">إلغاء</button>
      ${b?`<button class="btn sec" style="margin-inline-start:auto;color:var(--bad)" onclick="delBooking('${b.id}')">حذف</button>`:""}
    </div>`;
  d.showModal(); if(!b) autoTotal();
}
function autoTotal(){
  const car = carOf(document.getElementById("b-car").value);
  const f = document.getElementById("b-from").value, t = document.getElementById("b-to").value;
  if(car && f && t && t >= f) document.getElementById("b-total").value = car.rate * daysBetween(f,t);
}
async function saveBooking(id){
  const car = carOf(document.getElementById("b-car").value);
  const from = document.getElementById("b-from").value, to = document.getElementById("b-to").value;
  if(!from || !to || to < from){ alertBox("التواريخ غير صحيحة: تاريخ التسليم يجب أن يلي تاريخ الاستلام."); return; }
  const clash = BOOKINGS.find(b => b.id!==id && b.carId===car.id && liveOf(b) && !(to < b.from || from > b.to));
  if(clash && !(await confirmBox(`هذه السيارة محجوزة لـ«${clash.customer||"زبون آخر"}» من ${fmtAr(clash.from)} إلى ${fmtAr(clash.to)}. أتحفظ رغم التعارض؟`))) return;
  const rec = {carId:car.id, carName:`${car.name} ${car.year}`, plate:car.plate, rate:car.rate,
    customer:document.getElementById("b-cust").value.trim(),
    phone:document.getElementById("b-phone").value.trim(),
    idno:document.getElementById("b-id").value.trim(),
    from, to, days:daysBetween(from,to),
    total:+document.getElementById("b-total").value || 0,
    paid:+document.getElementById("b-paid").value || 0,
    notes:document.getElementById("b-note").value.trim(),
    returned:document.getElementById("b-ret").checked, updatedAt:T};
  try{
    await Store.put(id||newId(), {...rec, createdAt:(id && BOOKINGS.find(x=>x.id===id)?.createdAt) || T});
    document.getElementById("dlg").close(); toast("حُفظ الحجز.");
  }catch(_){ alertBox("تعذّر الحفظ. أعد المحاولة."); }
}
async function delBooking(id){
  if(!(await confirmBox("حذف هذا الحجز نهائيًّا؟"))) return;
  try{ await Store.del(id); document.getElementById("dlg").close(); toast("حُذف الحجز."); }
  catch(_){ alertBox("تعذّر الحذف."); }
}

/* ===================== الفاتورة ===================== */
function openInvoice(id){
  const b = BOOKINGS.find(x=>x.id===id); if(!b) return;
  const rest = Math.max(0,(+b.total||0)-(+b.paid||0)), d = document.getElementById("dlg");
  const waNum = (b.phone||"").replace(/\D/g,"").replace(/^0/,"963");
  d.innerHTML = `
    <div class="dlg-hd"><h3>فاتورة ${esc(b.customer||"")}</h3><button class="x" onclick="dlg.close()">✕</button></div>
    <div class="dlg-bd"><div class="inv">
      <div class="ih"><img src="../mounir/logo.png" alt="Al MOUNIR">
        <div style="text-align:left;font-size:11.5px;line-height:1.6">
          <b style="font-size:13.5px">شركة البريق المنير لتأجير السيارات</b><br>
          سجل تجاري 0311016502<br>ريف دمشق — يلدا</div></div>
      <div style="font-family:var(--d);font-weight:900;font-size:17px;margin-bottom:9px">فاتورة تأجير سيارة</div>
      <div class="ir"><span>الزبون</span><b>${esc(b.customer||"—")}</b></div>
      <div class="ir"><span>الجوال</span><b class="num ltr">${esc(b.phone||"—")}</b></div>
      ${b.idno?`<div class="ir"><span>رقم الهوية</span><b class="num">${esc(b.idno)}</b></div>`:""}
      <div class="ir"><span>السيارة</span><b>${esc(b.carName||"—")}</b></div>
      <div class="ir"><span>من</span><b>${esc(fmtAr(b.from))}</b></div>
      <div class="ir"><span>إلى</span><b>${esc(fmtAr(b.to))}</b></div>
      <div class="ir"><span>المدة</span><b class="num">${esc(String(b.days||""))} يوم</b></div>
      <div class="ir"><span>المدفوع</span><b class="num">${esc(money(+b.paid||0))}</b></div>
      <div class="it"><span>الإجمالي المستحق</span><span class="num">${esc(money(+b.total||0))}</span></div>
      ${rest?`<div class="it" style="background:var(--brand)"><span>المتبقي</span><span class="num">${esc(money(rest))}</span></div>`:""}
      ${b.notes?`<div style="font-size:12.5px;margin-top:10px"><b>ملاحظات:</b> ${esc(b.notes)}</div>`:""}
    </div></div>
    <div class="dlg-ft">
      <button class="btn" onclick="copyInv('${b.id}')">نسخ نص الفاتورة</button>
      <a class="btn sec" style="text-decoration:none" target="_blank" rel="noopener"
         href="https://wa.me/${esc(waNum)}?text=${encodeURIComponent(invText(b))}">إرسالها للزبون</a>
      <button class="btn sec" onclick="dlg.close()">إغلاق</button></div>`;
  d.showModal();
}
function invText(b){
  const rest = Math.max(0,(+b.total||0)-(+b.paid||0));
  return ["*فاتورة تأجير سيارة — Al MOUNIR*","",`الزبون: ${b.customer||"—"}`,
    `السيارة: ${b.carName||"—"}`,
    `من ${fmtAr(b.from)} إلى ${fmtAr(b.to)} — ${b.days||""} يوم`,"",
    `الإجمالي: ${money(+b.total||0)}`,`المدفوع: ${money(+b.paid||0)}`,`المتبقي: ${money(rest)}`].join("\n");
}
async function copyInv(id){
  const b = BOOKINGS.find(x=>x.id===id); if(!b) return;
  try{ await navigator.clipboard.writeText(invText(b)); toast("نُسخ نص الفاتورة."); }
  catch(_){ alertBox("تعذّر النسخ."); }
}

/* ===================== حوارات ورسائل ===================== */
function alertBox(msg){
  const d = document.getElementById("dlg2");
  d.innerHTML = `<div class="dlg-bd" style="text-align:center">${esc(msg)}</div>
    <div class="dlg-ft" style="justify-content:center"><button class="btn" onclick="dlg2.close()">حسنًا</button></div>`;
  d.showModal();
}
function confirmBox(msg){
  return new Promise(res => {
    const d = document.getElementById("dlg2");
    d.innerHTML = `<div class="dlg-bd" style="text-align:center">${esc(msg)}</div>
      <div class="dlg-ft" style="justify-content:center">
        <button class="btn" id="ok2">نعم</button><button class="btn sec" onclick="dlg2.close()">تراجع</button></div>`;
    d.showModal();
    d.querySelector("#ok2").onclick = () => { d.close(); res(true); };
    d.addEventListener("close", () => res(false), {once:true});
  });
}
/* ===================== الإقلاع ===================== */
Store.sub = () => { BOOKINGS = Store.data; if(UNLOCKED) paintOwner(); };
Store.init(); BOOKINGS = Store.data;
if(!Store.flag("mounir.seedOffice") && !Store.data.length) seed();
openOwner();
