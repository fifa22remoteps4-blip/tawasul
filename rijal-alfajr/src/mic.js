// محرك «احكِ ما سمعت»: تسجيل وتفريغ، من الميكروفون أو من صوت المكالمة
export const SR=self.SpeechRecognition||self.webkitSpeechRecognition;
export const phone=/Android|iPhone|iPad|iPod/.test(navigator.userAgent)||(/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1);
const chromeV=+((navigator.userAgent.match(/Chrome\/(\d+)/)||[])[1]||0);
export const canCall=!phone&&chromeV>=105&&!!(navigator.mediaDevices&&navigator.mediaDevices.getDisplayMedia);
export const WHY={NotAllowedError:'لم يُسمح باستعمال الميكروفون. اسمح به من شريط العنوان ثم اضغط مرة أخرى، أو اكتب الدرس.',NotFoundError:'لا يوجد ميكروفون على هذا الجهاز. اكتب الدرس.',NoMic:'هذا المتصفح لا يتيح الميكروفون هنا. افتح الرابط في Chrome أو Safari، أو اكتب الدرس.',NoCallAudio:'وصلت المشاركة بلا صوت. اضغط «صوت المكالمة» مرة أخرى، وفعّل خيار مشاركة الصوت في أسفل نافذة الاختيار.',CallFail:'تعذّر التقاط صوت هذا المصدر. اختر تبويب Meet.',callEnded:'توقفت مشاركة صوت المكالمة. اضغط «صوت المكالمة» لتعيدها.',CallClosed:'أُغلقت نافذة الاختيار دون مشاركة.',NotReadableError:'الميكروفون مشغول ببرنامج آخر. أغلقه ثم اضغط مرة أخرى.',
 sr:'هذا المتصفح لا يحوّل الكلام إلى كتابة. التسجيل يعمل، فاكتب بعده ما قلته، أو افتح الرابط في Chrome.',srNo:'لم يُسمح بتحويل الكلام إلى كتابة. يمكنك أن تكتب الدرس.',srNet:'تعذّر الوصول إلى خدمة تحويل الكلام إلى كتابة. يمكنك أن تكتب الدرس.',srLang:'الخدمة لا تعرف هذه اللهجة. اختر لهجة أخرى.',callOld:'كتابة صوت المكالمة تحتاج Chrome 135 أو أحدث على الكمبيوتر. التسجيل يعمل.',quiet:'لا يصل صوت. اقترب من الميكروفون، أو اختر مصدرًا آخر.',none:'لم يصل كلام مفهوم. تكلّم مرة أخرى بصوت أعلى، أو اكتب الدرس.'};
let CALL=null;export const callOn=()=>!!CALL;
const level=(an,d)=>{an.getByteTimeDomainData(d);let s=0;for(const v of d)s+=(v-128)**2;return Math.min(1,Math.sqrt(s/d.length)/28)};
export async function connectCall(onEnd){if(CALL)return CALL;
  const o={video:{displaySurface:'browser'},audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,suppressLocalAudioPlayback:false},systemAudio:'include',windowAudio:'system',selfBrowserSurface:'exclude'};
  if(self.CaptureController){o.controller=new CaptureController;try{o.controller.setFocusBehavior('no-focus-change')}catch(e){}}
  let d;try{d=await navigator.mediaDevices.getDisplayMedia(o)}catch(e){throw e&&e.name==='NotAllowedError'?{name:'CallClosed'}:{name:'CallFail'}}
  const t=d.getAudioTracks()[0];if(!t){d.getTracks().forEach(x=>x.stop());throw{name:'NoCallAudio'}}
  const ctx=new(self.AudioContext||self.webkitAudioContext),out=ctx.createMediaStreamDestination();ctx.createMediaStreamSource(new MediaStream([t])).connect(out);await ctx.resume();
  CALL={d,ctx,out};d.getTracks().forEach(x=>x.onended=()=>{dropCall();onEnd&&onEnd()});return CALL}
export function dropCall(){if(!CALL)return;const c=CALL;CALL=null;c.d.getTracks().forEach(x=>{x.onended=null;x.stop()});c.ctx.close()}
// جلسة واحدة: on.note / on.text(finals,interim) / on.live / on.dead
export async function listen({lang,src,on}){
  const own=src==='call'&&canCall,r={finals:[],interim:'',chunks:[],stopping:false,t0:0,peak:0,note:''};
  const say=n=>{r.note=n;on.note&&on.note(n)};
  const onlySR=phone&&SR&&!own;
  if(!onlySR){
    const md=navigator.mediaDevices;if(!md||!md.getUserMedia)throw{name:'NoMic'};
    if(own){const c=await connectCall(()=>{say(WHY.callEnded);r.stop()});r.stream=new MediaStream([c.out.stream.getAudioTracks()[0].clone()])}
    else r.stream=await md.getUserMedia({audio:{echoCancellation:false,noiseSuppression:true,autoGainControl:true}});
    if(self.MediaRecorder)try{const t=['audio/webm;codecs=opus','audio/mp4',''].find(x=>!x||MediaRecorder.isTypeSupported(x));r.mr=new MediaRecorder(r.stream,t?{mimeType:t}:{});r.mr.ondataavailable=e=>e.data.size&&r.chunks.push(e.data);r.mr.start(1000)}catch(e){}
    try{r.ctx=new(self.AudioContext||self.webkitAudioContext);r.an=r.ctx.createAnalyser();r.an.fftSize=1024;r.buf=new Uint8Array(1024);r.ctx.createMediaStreamSource(r.stream).connect(r.an)}catch(e){}
  }
  r.t0=Date.now();
  r.level=()=>{if(!r.an)return 0;const v=level(r.an,r.buf);if(v>.03)r.heard=true;else if(!r.heard&&!r.q&&Date.now()-r.t0>8000){r.q=1;say(WHY.quiet)}if(r.q===1&&r.heard){r.q=2;say('')}return v};
  const push=()=>on.text(r.finals,r.interim);
  const go=()=>{const x=r.sr=new SR;x.lang=lang;x.continuous=true;x.interimResults=true;x.maxAlternatives=1;let began=Date.now(),err='';
    x.onresult=e=>{let it='';for(let i=e.resultIndex;i<e.results.length;i++){const q=e.results[i],t=q[0].transcript.trim();if(!t)continue;
        if(q.isFinal){const p=r.finals.length-1;if(phone&&p>=0&&r.sess===x&&t.startsWith(r.finals[p]))r.finals[p]=t;else r.finals.push(t);r.sess=x}else it+=(it?' ':'')+t}
      r.interim=it;r.fails=0;push()};
    x.onerror=e=>{err=e.error;if(err==='not-allowed'||err==='service-not-allowed'){r.dead=true;say(WHY.srNo)}else if(err==='language-not-supported'){r.dead=true;say(WHY.srLang)}else if(err==='network'||err==='audio-capture'){r.fails=(r.fails||0)+1;if(r.fails>2){r.dead=true;say(WHY.srNet)}}};
    x.onend=()=>{if(r.interim){r.finals.push(r.interim);r.interim=''}push();
      if(r.stopping){r.done&&r.done();return}
      if(r.dead){if(!r.stream){on.dead&&on.dead()}return}
      if(Date.now()-began<400&&err!=='no-speech')r.fails=(r.fails||0)+1;
      setTimeout(()=>{if(!r.stopping&&!r.dead)try{go()}catch(e){}},Math.min(2000,200*(1+(r.fails||0))))};
    const tr=r.stream&&r.stream.getAudioTracks()[0];
    try{tr&&!phone?x.start(tr):x.start()}catch(e){try{if(own)throw e;x.start()}catch(e2){r.dead=true;say(WHY.srNet)}}};
  if(!SR)say(WHY.sr);else if(own&&chromeV<135)say(WHY.callOld);else go();
  r.stop=async()=>{if(r.stopping)return null;r.stopping=true;
    if(r.sr&&!r.dead)await new Promise(ok=>{r.done=ok;setTimeout(ok,2500);try{r.sr.stop()}catch(e){ok()}});
    if(r.sr)r.sr.onresult=r.sr.onend=r.sr.onerror=null;
    if(r.interim){r.finals.push(r.interim);r.interim=''}
    if(r.mr&&r.mr.state!=='inactive')await new Promise(ok=>{r.mr.onstop=ok;r.mr.stop()});
    if(r.stream)r.stream.getTracks().forEach(t=>t.stop());if(r.ctx)r.ctx.close();
    return{text:r.finals.join('\n'),blob:r.chunks.length?new Blob(r.chunks,{type:r.chunks[0].type}):null,note:r.note}};
  return r}
