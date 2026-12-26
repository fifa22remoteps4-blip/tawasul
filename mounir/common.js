/* ===================== ثوابت ===================== */
const WA = "963995493694";
const MONTHS = ["كانون الثاني","شباط","آذار","نيسان","أيار","حزيران","تموز","آب","أيلول","تشرين الأول","تشرين الثاني","كانون الأول"];
const DOW = ["أحد","إثنين","ثلاثاء","أربعاء","خميس","جمعة","سبت"];

const FLEET = [
  {id:"mg-zs",   name:"MG ZS",           year:2026, body:"suv",   rate:45,  plate:"", paint:"#5B626B", tags:["5 ركاب","1500 cc","بنزين","أوتوماتيك"]},
  {id:"elantra", name:"Hyundai Elantra", year:2023, body:"sedan", rate:40,  plate:"", paint:"#0E3FA8", tags:["5 ركاب","1600 cc","بنزين","أوتوماتيك"]},
  {id:"corolla", name:"Toyota Corolla",  year:2022, body:"sedan", rate:35,  plate:"", paint:"#F3F3F1", tags:["5 ركاب","1600 cc","اقتصادية"]},
  {id:"sportage",name:"Kia Sportage",    year:2024, body:"suv",   rate:70,  plate:"", paint:"#0C5A3F", tags:["5 ركاب","2000 cc","دفع رباعي"]},
  {id:"gv80",    name:"Genesis GV80",    year:2024, body:"lux",   rate:125, plate:"", paint:"#101114", tags:["5 ركاب","فاخرة","جلد"]},
  {id:"gle",     name:"Mercedes GLE",    year:2024, body:"lux",   rate:200, plate:"", paint:"#8E0F17", tags:["5 ركاب","فاخرة","VIP"]}
];
const EXTRAS = [
  {id:"airport", t:"توصيل من المطار / إليه", s:"مرة واحدة",     price:40, perDay:false},
  {id:"driver",  t:"سائق خاص",                s:"يُحتسب يوميًّا", price:25, perDay:true},
  {id:"delivery",t:"تسليم السيارة إلى موقعك",  s:"داخل المحافظة", price:15, perDay:false},
  {id:"seat",    t:"مقعد أطفال",              s:"يُحتسب يوميًّا", price:5,  perDay:true}
];

/* ===================== أدوات ===================== */
const today = new Date(); today.setHours(0,0,0,0);
const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const T = iso(today);
const parse = s => { const [y,m,d] = s.split("-").map(Number); return new Date(y,m-1,d); };
const addDays = (s,n) => { const d = parse(s); d.setDate(d.getDate()+n); return iso(d); };
const fmtAr = s => { if(!s) return "—"; const d = parse(s); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
const daysBetween = (a,b) => Math.max(1, Math.round((parse(b)-parse(a))/86400000));
const money = n => new Intl.NumberFormat("en-US").format(Math.round(n)) + " $";
const esc = s => String(s??"").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const carOf = id => FLEET.find(c => c.id === id);

/* ===================== التخزين =====================
   bookings: كل التفاصيل، تكتبها بوابة صاحب العمل وحدها.
   availability: السيارة والتاريخان فقط بلا أسماء، ليعرف موقع الزبون المشغول منها.
   النسخة الأولية تحفظ في المتصفح؛ تُستبدل هذه الطبقة بقاعدة بيانات عند الاعتماد. */
const Store = {
  data:[], avail:[], sub:null,
  read(k){ try{ return JSON.parse(localStorage.getItem(k)||"[]"); }catch(_){ return []; } },
  write(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(_){} },
  flag(k){ try{ if(localStorage.getItem(k)) return true; localStorage.setItem(k,"1"); return false; }catch(_){ return false; } },
  emit(){ this.sub && this.sub(); },
  init(){ this.data=this.read("mounir.bookings"); this.avail=this.read("mounir.avail");
    if(!this.flag("mounir.seed")){ this.avail=DEMO.map(([id,carId,off,len])=>({id,carId,from:addDays(T,off),to:addDays(T,off+len)})); this.write("mounir.avail",this.avail); }
    addEventListener("storage",()=>{ this.data=this.read("mounir.bookings"); this.avail=this.read("mounir.avail"); this.emit(); });
    this.emit(); },
  async put(id,rec){ this.data=this.data.filter(x=>x.id!==id).concat({id,...rec}); this.write("mounir.bookings",this.data);
    await this.mark(id, rec.returned ? null : {carId:rec.carId,from:rec.from,to:rec.to}); },
  async del(id){ this.data=this.data.filter(x=>x.id!==id); this.write("mounir.bookings",this.data); await this.mark(id,null); },
  async mark(id,v){ this.avail=this.avail.filter(x=>x.id!==id); if(v) this.avail.push({id,...v}); this.write("mounir.avail",this.avail); this.emit(); }
};
/* مدد تجريبية: السيارة، بعد كم يوم تبدأ، كم يومًا */
const DEMO = [["demo-1","gv80",-4,18],["demo-2","mg-zs",-1,30],["demo-3","sportage",-6,4],["demo-4","gle",3,5]];

/* ===================== التوفّر ===================== */
/* سيارة تجاوزت موعدها ولم تُعلَّم «أُعيدت» تبقى مشغولة */
const holds = id => Store.avail.filter(a => a.carId===id && !a.maint).map(a => ({from:a.from, to:a.to<T?T:a.to, late:a.to<T}));
const inMaint = id => Store.avail.some(a => a.carId===id && a.maint);
const carBusyOn = (id,day) => holds(id).some(h => day>=h.from && day<=h.to);
const carRangeFree = (id,from,to) => !holds(id).some(h => !(to<h.from || from>h.to));
function carStatus(id){
  if(inMaint(id)) return {k:"fix", t:"في الصيانة"};
  const h = holds(id).find(h => T>=h.from && T<=h.to);
  if(h) return {k:"busy", t:h.late ? "مؤجَّرة، لم تعد بعد" : "مؤجَّرة حتى "+fmtAr(h.to)};
  return {k:"free", t:"متاحة الآن"};
}
let toastT;
function toast(msg){
  let el = document.getElementById("toast");
  if(!el){
    el = document.createElement("div"); el.id = "toast";
    el.style.cssText = "position:fixed;bottom:22px;left:50%;transform:translateX(-50%);background:#16130E;color:#fff;padding:12px 20px;border-radius:12px;font-weight:600;font-size:14px;z-index:99;box-shadow:0 12px 30px -12px rgba(0,0,0,.6)";
    document.body.appendChild(el);
  }
  el.textContent = msg; el.style.display = "block";
  clearTimeout(toastT); toastT = setTimeout(()=>{ el.style.display = "none"; }, 2300);
}

