{
const UI={ar:{h1:"ملف إنجاز المعلم",lead:"أدخل بياناتك وأرفق شواهدك وشهاداتك، واحصل على ملف PDF جاهز للمشاركة.",start:"ابدأ ملفك",example:"شاهد مثالاً",exNote:"هذا مثال ببيانات تجريبية.",mine:"ارجع إلى ملفي",school:"مدارس الرياض مدينة مسك",lang:"English",req:"مطلوب",add:"أضف",del:"حذف",pick:"اختر ملفات",pickPhoto:"اختر صورة",best:"اختر أفضل ممارساتك",bestHow:"حتى 5 ممارسات من الشواهد التي أضفتها. ستظهر في صفحة خاصة في بداية ملفك.",nextTopic:"الموضوع التالي",next:"التالي",back:"السابق",saved:"تُحفظ المسودة تلقائياً على هذا الجهاز وهذا المتصفح فقط.",words:"كلمة",range:"المقترح",choose:"اختر",eg:"مثال:",sug:"شواهد مناسبة:",none:"لم يُضف بعد",ok:"تمت الإضافة",done:"اكتمال الملف",missing:"بقي عليك",go:"أكمل",all:"كل البيانات الأساسية مكتملة.",file:"لغة الملف النهائي",ar:"عربي",en:"إنجليزي",both:"النسختان",fileHow:"ما تكتبه بلغة واحدة يظهر كما هو في النسختين. لإضافة النص باللغة الثانية، غيّر لغة الموقع من الأعلى واكتبه.",make:"أنشئ ملف PDF",busy:"جارٍ إنشاء الملف…",dl:"تنزيل PDF",ready:"الملف جاهز.",pg:"عدد الصفحات",needName:"أدخل الاسم الكامل أولاً.",badF:"تعذّر إرفاق هذه الملفات. تأكد أنها غير محمية بكلمة مرور:",type:"الملفات المقبولة: صور أو PDF. احفظ ملف Word بصيغة PDF أولاً.",fail:"تعذّر إنشاء الملف. حدّث الصفحة وحاول مرة أخرى.",dlNo:"لم يتم التنزيل. اضغط الزر مرة أخرى.",s1:"1. أنشئ ملفك ونزّله",s2:"2. ارفع ملفك",upHow:"بعد تنزيل الـPDF، افتح صفحة الرفع وسجّل الدخول بحسابك المدرسي وأرفق الملف. لا يطّلع باقي المعلمين على ملفك.",up:"ارفع ملف الإنجاز",clear:"مسح كل بياناتي من هذا الجهاز",sure:"اضغط مرة أخرى لتأكيد المسح",other:"مكتوب بالنسخة الإنجليزية: "},
en:{h1:"Teacher Portfolio",lead:"Enter your details, attach your evidence and certificates, and get a PDF that is ready to share.",start:"Start your portfolio",example:"View an example",exNote:"This is an example with sample data.",mine:"Back to my portfolio",school:"Riyadh Schools Misk City",lang:"العربية",req:"Required",add:"Add",del:"Remove",pick:"Choose files",pickPhoto:"Choose a photo",best:"Choose your best practices",bestHow:"Up to 5 of the evidence items you added. They appear on their own page near the start of your file.",nextTopic:"Next topic",next:"Next",back:"Back",saved:"Your draft is saved automatically on this device and browser only.",words:"words",range:"Suggested",choose:"Choose",eg:"Example:",sug:"Good evidence:",none:"Not added yet",ok:"Added",done:"Portfolio completion",missing:"Still to do",go:"Complete",all:"All basic details are complete.",file:"Final file language",ar:"Arabic",en:"English",both:"Both versions",fileHow:"Text you write in one language appears as is in both versions. To add it in the other language, switch the site language at the top and type it there.",make:"Create PDF",busy:"Creating the file…",dl:"Download PDF",ready:"Your file is ready.",pg:"Pages",needName:"Enter your full name first.",badF:"These files could not be attached. Check that they are not password protected:",type:"Accepted files: images or PDF. Save Word files as PDF first.",fail:"The file could not be created. Refresh the page and try again.",dlNo:"The download did not go through. Press the button again.",s1:"1. Create and download your PDF",s2:"2. Upload your portfolio",upHow:"After you download the PDF, open the upload page, sign in with your school account, and attach the file. Other teachers cannot see it.",up:"Upload portfolio",clear:"Delete all my data from this device",sure:"Press again to confirm",other:"Written in the Arabic version: "}};
const $=i=>document.getElementById(i),h=(tag,p={},...k)=>{const e=document.createElement(tag);for(const[a,b]of Object.entries(p))a=="on"?Object.entries(b).forEach(([x,f])=>e.addEventListener(x,f)):a in e&&a!="list"?e[a]=b:e.setAttribute(a,b);e.append(...k.filter(x=>x!=null));return e};
const SHAPE='<svg viewBox="0 0 555 793" aria-hidden="true"><path fill="#006166" d="M162 0L554 398L162 793V558L324 398L162 236Z"/><path fill="#00D47D" d="M0 398L162 236L324 398L162 558Z"/></svg>';
let lang="en",want=null,step=0,state={},mine={},isEx=false,out=null,urls=[],openEl=new Set(["plan"]),marks=[];

/* draft storage: this browser only */
const idb=new Promise(r=>{try{const q=indexedDB.open("rsmc-portfolio",1);q.onupgradeneeded=()=>q.result.createObjectStore("d");q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch{r(null)}});
const store=async(m,...a)=>{const d=await idb;if(!d)return;return new Promise(r=>{try{const t=d.transaction("d","readwrite").objectStore("d")[m](...a);t.onsuccess=()=>r(t.result);t.onerror=()=>r()}catch{r()}})};
/* the PDF skips forms left empty */
const clean=()=>Object.fromEntries(Object.entries(state).map(([k,s])=>[k,Object.fromEntries(Object.entries(s).map(([q,v])=>[q,Array.isArray(v)&&q!="files"?v.filter(full):v]))]));
let tm;const save=()=>{out=null;if(isEx)return;clearTimeout(tm);tm=setTimeout(()=>store("put",{state,lang,step},"draft"),350)};
addEventListener("pagehide",()=>{if(!isEx)store("put",{state,lang,step},"draft")});

const tv=(v,l=lang)=>v&&typeof v=="object"&&!Array.isArray(v)?v[l]||"":v??"";
const has=v=>Array.isArray(v)?v.length>0:v&&typeof v=="object"?!!(v.ar||v.en||v.data):v!==undefined&&v!==null&&v!=="";
const full=it=>Object.entries(it).some(([k,v])=>k!="star"&&has(v)),filled=(k,l)=>(state[k]?.[l]||[]).filter(full);
const checks=()=>STEPS.flatMap((s,i)=>s.k=="finish"?[]:[...(s.fields||[]).filter(f=>f.req).map(f=>[i,f.label,has(state[s.k]?.[f.k])]),...(s.lists||[]).filter(l=>l.min).map(l=>[i,l.title,filled(s.k,l.k).length>0,l.k])]);

/* files: images become JPEG, PDFs stay as they are */
async function readFile(f,max=1700){
 if(f.type=="application/pdf"||/\.pdf$/i.test(f.name))return{name:f.name,type:"application/pdf",data:new Uint8Array(await f.arrayBuffer())};
 if(!f.type.startsWith("image/"))throw 0;
 const u=URL.createObjectURL(f),im=new Image;im.src=u;await im.decode();const k=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),c=h("canvas",{width:im.naturalWidth*k,height:im.naturalHeight*k}),x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
 const b=await new Promise(r=>c.toBlob(r,"image/jpeg",.84));return{name:f.name,type:"image/jpeg",data:new Uint8Array(await b.arrayBuffer())}}
const thumb=f=>{const u=URL.createObjectURL(new Blob([f.data],{type:f.type}));urls.push(u);return u};

const egLine=e=>e?h("p",{className:"eg"},h("b",{textContent:UI[lang].eg+" "}),e[lang]):null;
function fileBox(o,f,eg){
 const t=UI[lang],one=f.type=="photo",list=()=>one?(o[f.k]?.data?[o[f.k]]:[]):o[f.k]||[],ul=h("ul"),err=h("p",{className:"cnt",role:"status"});
 const draw=()=>{ul.replaceChildren(...list().map((x,i)=>h("li",{},x.type=="application/pdf"?h("b",{textContent:"PDF"}):h("img",{src:thumb(x),alt:""}),h("span",{textContent:x.name}),h("button",{type:"button",className:"x",textContent:t.del,on:{click(){one?delete o[f.k]:o[f.k].splice(i,1);save();draw();nav()}}}))))};
 const take=async fs=>{err.textContent="";for(const x of fs){try{const r=await readFile(x,one?1000:1700);one?o[f.k]=r:(o[f.k]??=[]).push(r)}catch{err.textContent=t.type}}save();draw();nav()};
 const inp=h("input",{type:"file",accept:one?"image/*":"image/*,application/pdf",multiple:!one,on:{change(){take([...inp.files]);inp.value=""}}});
 const box=h("div",{className:"files",on:{dragover(e){e.preventDefault();box.classList.add("drag")},dragleave(){box.classList.remove("drag")},drop(e){e.preventDefault();box.classList.remove("drag");take([...e.dataTransfer.files])}}},ul,h("label",{className:"pick"},one?t.pickPhoto:t.pick,inp),err);
 draw();return h("div",{className:"f"},h("span",{className:"lab",textContent:f.label[lang]}),egLine(eg),box)}

let uid=0;
function field(o,f,eg){
 if(f.preset&&!has(o[f.k]))o[f.k]=f.preset;
 if(f.type=="files"||f.type=="photo")return fileBox(o,f,eg);
 if(f.type=="checks")return h("fieldset",{className:"f"},h("legend",{className:"lab",textContent:f.label[lang]}),h("div",{className:"picks"},...f.options.map((x,i)=>h("label",{},h("input",{type:"checkbox",checked:(o[f.k]||[]).includes(i),on:{change(e){const s=new Set(o[f.k]||[]);e.target.checked?s.add(i):s.delete(i);o[f.k]=[...s].sort((a,b)=>a-b);save();nav()}}}),h("span",{textContent:x[lang]})))));
 const t=UI[lang],id="f"+uid++,other=lang=="ar"?"en":"ar",v=f.shared||f.type=="select"?o[f.k]??"":tv(o[f.k]);let el;
 const set=()=>{if(f.shared||f.type=="select")o[f.k]=el.value;else{const c=o[f.k]&&typeof o[f.k]=="object"?o[f.k]:o[f.k]={};c[lang]=el.value}save();nav();count()};
 if(f.type=="select"){el=h("select",{id,on:{change:set}},h("option",{value:"",textContent:t.choose}),...f.options.map((x,i)=>h("option",{value:i,textContent:x[lang]})));el.value=v}
 else if(f.type=="area")el=h("textarea",{id,value:v,rows:f.words?7:3,on:{input:set}});
 else el=h("input",{id,type:f.type=="date"?"date":"text",inputMode:f.type=="num"?"numeric":f.type=="url"?"url":"text",value:v,on:{input:set}});
 if(f.ltr||["num","date","url"].includes(f.type)){el.dir="ltr";if(lang=="ar")el.style.textAlign="right"}
 const ov=!f.shared&&f.type!="select"&&!v&&tv(o[f.k],other);if(ov)el.placeholder=t.other+ov;
 const cnt=f.words?h("p",{className:"cnt"}):null,count=()=>{if(cnt)cnt.textContent=`${el.value.trim()?el.value.trim().split(/\s+/).length:0} ${t.words} (${t.range} ${f.words.join("–")})`};count();
 return h("label",{className:"f"+(f.half?" half":""),htmlFor:id},h("span",{},f.label[lang],f.req?h("i",{textContent:t.req}):null),egLine(eg),el,cnt)}

function listBox(s,l){
 const t=UI[lang],d=state[s.k]??={},arr=d[l.k]??=[],ev=s.k=="evidence",body=h("div"),em=h("em");
 const badge=()=>{const n=filled(s.k,l.k).length;em.textContent=n?t.ok:t.none;em.className=n?"on":""};marks.push(badge);
 const draw=()=>{if(!arr.length)arr.push({});badge();
  body.replaceChildren(...arr.map((it,i)=>h("div",{className:"item"},arr.length>1?h("div",{className:"top"},h("strong",{textContent:`${i+1}`}),h("button",{type:"button",className:"x",textContent:t.del,on:{click(){arr.splice(i,1);save();draw();nav()}}})):null,h("div",{className:"grid"},...l.fields.map(f=>field(it,f,EX[s.k]?.[l.k]?.[f.k]||EX[s.k]?.common?.[f.k]))))))};
 const add=l.single?null:h("button",{type:"button",className:"btn alt more",textContent:`+ ${t.add} ${l.one[lang]}`,on:{click(){arr.push({});save();draw();nav();body.lastChild.querySelector("input,textarea")?.focus()}}});draw();
 if(!ev)return h("section",{className:"list"},s.lists.length>1?h("h3",{textContent:l.title[lang]}):null,body,add);
 return h("details",{className:"list",id:"el-"+l.k,name:"topic",open:openEl.has(l.k),on:{toggle(e){e.target.open?openEl.add(l.k):openEl.delete(l.k)}}},h("summary",{},h("h3",{textContent:l.title[lang]}),em),body,h("div",{className:"two"},add,s.lists.at(-1)==l?null:h("button",{type:"button",className:"btn",textContent:t.nextTopic,on:{click(){const n=s.lists[s.lists.indexOf(l)+1].k,e=$("el-"+n);e.open=true;setTimeout(()=>e.scrollIntoView(),30)}}})))}

const wanted=()=>want||lang;
function finish(){
 const t=UI[lang],c=checks(),ok=c.filter(x=>x[2]).length,pct=Math.round(ok/c.length*100),left=c.filter(x=>!x[2]),area=h("div",{"aria-live":"polite"}),btn=h("button",{className:"btn",textContent:t.make,on:{click:make}});
 /* best practices: chosen from what is already entered, nothing to write again */
 const max=h("p",{className:"cnt",role:"status"}),items=ELEMENTS.flatMap(([k,lb])=>filled("evidence",k).map(it=>[it,lb])),lock=()=>{const n=items.filter(([it])=>it.star).length;max.textContent=`\u2066${n} / ${BEST_MAX}\u2069`;best?.querySelectorAll("input").forEach(x=>x.disabled=!x.checked&&n>=BEST_MAX)};
 const best=items.length?h("fieldset",{className:"best"},h("legend",{textContent:t.best}),h("p",{textContent:t.bestHow}),h("div",{className:"rows"},...items.map(([it,lb])=>h("label",{},h("input",{type:"checkbox",checked:!!it.star,on:{change(e){it.star=e.target.checked;save();lock();area.replaceChildren()}}}),h("span",{},h("b",{textContent:tv(it.title)||tv(it.title,lang=="ar"?"en":"ar")||lb[lang]}),h("small",{textContent:lb[lang]}))))),max):null;lock();
 async function make(){
  if(!tv(state.cover?.name)&&!tv(state.cover?.name,lang=="ar"?"en":"ar")){area.replaceChildren(h("p",{className:"msg bad",textContent:t.needName}));return}
  btn.disabled=true;const m=h("p",{className:"msg",textContent:t.busy});area.replaceChildren(m);await new Promise(r=>setTimeout(r,60));
  try{const L=wanted()=="both"?["en","ar"]:[wanted()],res=[],ui=lang;
   for(const l of L){const tag=L.length>1?` ${t[l]}`:"";let src=clean();if(isEx&&l!=ui){lang=l;try{src=await loadExample()}finally{lang=ui}}
    const o=await Portfolio.build(src,l,(i,n)=>m.textContent=`${t.busy}${tag} ${i+1}/${n}`);o.lang=l;res.push(o)}
   out=res;show()}catch(e){console.error(e);area.replaceChildren(h("p",{className:"msg bad",textContent:t.fail}))}btn.disabled=false}
 async function show(){
  const blocks=out.map(o=>{const l=o.lang,nm=(tv(state.cover.name,l)||tv(state.cover.name,l=="ar"?"en":"ar")).trim().replace(/[^\p{L}\p{N}]+/gu,"_"),file=`Portfolio_${nm}_${(state.cover.year||"").replace(/[^\d]+/g,"-")||"RSMC"}_${l.toUpperCase()}.pdf`,pages=h("div",{className:"pages",tabIndex:0}),many=out.length>1;
   const dl=h("button",{className:"btn",textContent:many?`${t.dl} (${t[l]})`:t.dl,on:{click(){const u=URL.createObjectURL(new Blob([o.bytes],{type:"application/pdf"})),k=h("a",{href:u,download:file});document.body.append(k);k.click();k.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4)}}});
   return{o,pages,el:h("section",{},h("p",{className:"msg"},h("b",{textContent:many?t[l]:t.ready})," ",`${t.pg}: ${o.pages} (\u2066${(o.bytes.length/1048576).toFixed(1)} MB\u2069)`),...(o.bad.length?[h("p",{className:"msg bad",textContent:`${t.badF} ${o.bad.join(", ")}`})]:[]),h("div",{className:"cta"},dl),pages)}});
  area.replaceChildren(...blocks.map(b=>b.el));
  pdfjsLib.GlobalWorkerOptions.workerSrc=new URL("lib/pdf.worker.min.js",document.baseURI).href;
  for(const{o,pages}of blocks)try{const doc=await pdfjsLib.getDocument({data:o.bytes.slice()}).promise;
   const io=new IntersectionObserver(es=>es.forEach(async e=>{if(!e.isIntersecting)return;io.unobserve(e.target);const p=await doc.getPage(+e.target.dataset.p),v=p.getViewport({scale:1.5});e.target.width=v.width;e.target.height=v.height;p.render({canvasContext:e.target.getContext("2d"),viewport:v})}),{root:pages,rootMargin:"0px 500px"});
   for(let i=1;i<=doc.numPages;i++){const c=h("canvas",{dir:"ltr",role:"img","aria-label":`${i}`});c.dataset.p=i;pages.append(c);io.observe(c)}}catch(e){console.error(e);pages.remove()}}
 const langs=h("fieldset",{className:"flang"},h("legend",{textContent:t.file}),h("div",{className:"picks"},...["en","ar","both"].map(v=>h("label",{},h("input",{type:"radio",name:"flang",value:v,checked:wanted()==v,on:{change(){want=v;out=null;area.replaceChildren()}}}),h("span",{textContent:t[v]})))),h("p",{className:"cnt",textContent:t.fileHow}));
 let armed=false;const clr=h("button",{className:"x",textContent:t.clear,on:{async click(){if(!armed){armed=true;clr.textContent=t.sure;return}state=mine={};clearTimeout(tm);await store("delete","draft");step=0;render()}}});
 const r=[h("p",{className:"big",textContent:pct+"%"}),h("p",{textContent:t.done}),h("div",{className:"meter"},h("div",{style:`width:${pct}%`})),left.length?h("h3",{textContent:t.missing}):h("p",{textContent:t.all}),h("ul",{className:"todo"},...left.map(([i,lb,,k])=>h("li",{},h("button",{on:{click(){if(k&&STEPS[i].k=="evidence")openEl=new Set([k]);go(i,k)}}},lb[lang],h("span",{textContent:t.go}))))),best,h("h3",{className:"stp",textContent:t.s1}),langs,btn,area,UPLOAD_URL&&!isEx?h("section",{className:"upl"},h("h3",{className:"stp",textContent:t.s2}),h("p",{textContent:t.upHow}),h("a",{className:"btn",href:UPLOAD_URL,target:"_blank",rel:"noopener",textContent:t.up})):null,isEx?null:h("p",{className:"save"},clr)];
 if(out)queueMicrotask(show);return r}

function nav(){marks.forEach(f=>f());const c=checks();$("steps").firstElementChild.replaceChildren(...STEPS.map((s,i)=>{const m=c.filter(x=>x[0]==i),b=h("button",{textContent:s.title[lang],className:(m.length?m.every(x=>x[2]):s.k=="wins"&&filled("wins","items").length)?"done":"",on:{click(){go(i)}}});if(i==step)b.setAttribute("aria-current","step");return b}))}
const centre=()=>{const n=$("steps").firstElementChild,b=n.children[step];n.scrollLeft+=b.getBoundingClientRect().left-n.getBoundingClientRect().left-(n.clientWidth-b.clientWidth)/2};
function render(){
 urls.forEach(URL.revokeObjectURL);urls=[];marks=[];const t=UI[lang],s=STEPS[step];document.documentElement.lang=lang;document.documentElement.dir=lang=="ar"?"rtl":"ltr";document.title=t.h1+" | RSMC";
 document.querySelectorAll("[data-t]").forEach(e=>e.textContent=t[e.dataset.t]);$("lang").textContent=t.lang;$("ex").hidden=!isEx;nav();centre();
 const o=state[s.k]??={},head=h("h2",{},s.title[lang]);head.insertAdjacentHTML("afterbegin",SHAPE);
 $("main").replaceChildren(head,...(INTRO[s.k]?[h("p",{className:"intro",textContent:INTRO[s.k][lang]})]:[]),...(s.k=="finish"?finish():[]).filter(Boolean),...(s.fields?[h("div",{className:"grid"},...s.fields.map(f=>field(o,f,EX[s.k]?.[f.k])))]:[]),...(s.lists||[]).map(l=>listBox(s,l)),h("div",{className:"next"},step?h("button",{className:"btn alt",textContent:t.back,on:{click(){go(step-1)}}}):h("span"),step<STEPS.length-1?h("button",{className:"btn",textContent:t.next,on:{click(){go(step+1)}}}):h("span")),isEx?"":h("p",{className:"save",textContent:t.saved}))}
function go(i,k){step=i;save();render();(k&&$("el-"+k)||$("steps")).scrollIntoView();if(!k)scrollTo({top:document.querySelector(".hero").offsetHeight})}

/* example files are drawn here and marked as samples */
async function sampleFile(kind){
 const t=lang=="ar",c=h("canvas",{width:1400,height:kind=="chart"?760:990}),x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,1400,990);x.fillStyle="#006166";x.textAlign="center";x.direction=t?"rtl":"ltr";const f=(z,w=700)=>x.font=`${w} ${z}px Tajawal`;
 if(kind=="chart"){f(44);x.fillText(t?"متوسط بطاقة الخروج من 10":"Average exit ticket score out of 10",700,80);[[t?"قبل":"Before",5.8,"#CFB2FC"],[t?"بعد أسبوع":"After 1 week",6.9,"#7D4FC4"],[t?"بعد أسبوعين":"After 2 weeks",7.9,"#00D47D"]].forEach(([l,v,k],i)=>{const X=230+i*340,H=v*56;x.fillStyle=k;x.fillRect(X,650-H,240,H);x.fillStyle="#006166";f(46);x.direction="ltr";x.fillText(v,X+120,630-H);x.direction=t?"rtl":"ltr";f(36,500);x.fillText(l,X+120,710)})}
 else{x.strokeStyle="#00D47D";x.lineWidth=14;x.strokeRect(40,40,1320,910);f(84);x.fillText(kind=="pdf"?(t?"خطة درس: دورة الماء":"Lesson Plan: The Water Cycle"):(t?"شهادة":"Certificate"),700,360);f(48,500);x.fillText(t?"نموذج تجريبي للعرض فقط":"Sample for display only",700,500)}
 const b=await new Promise(r=>c.toBlob(r,"image/jpeg",.88)),data=new Uint8Array(await b.arrayBuffer());
 if(kind!="pdf")return{name:t?"نموذج.jpg":"Sample.jpg",type:"image/jpeg",data};
 const d=await PDFLib.PDFDocument.create();for(let i=0;i<1;i++){const m=await d.embedJpg(data);d.addPage([842,595]).drawImage(m,{x:0,y:0,width:842,height:595})}return{name:t?"خطة درس.pdf":"Lesson plan.pdf",type:"application/pdf",data:await d.save()}}
async function loadExample(){await document.fonts.ready;await Promise.all([400,500,700].map(w=>document.fonts.load(w+" 20px Tajawal")));const s=JSON.parse(JSON.stringify(SAMPLE));for(const p of Object.values(s))for(const l of Object.values(p))if(Array.isArray(l))for(const it of l)if(it.files)it.files=await Promise.all(it.files.map(sampleFile));return s}

$("lang").onclick=async()=>{lang=lang=="ar"?"en":"ar";out=null;if(want!="both")want=null;if(isEx)state=await loadExample();save();render()};
$("start").onclick=()=>{if(isEx){state=mine;isEx=false}go(0)};
$("mine").onclick=()=>{state=mine;isEx=false;out=null;go(0)};
render();
store("get","draft").then(d=>{if(d&&!isEx&&!tv(state.cover?.name)){state=d.state||{};lang=d.lang||"en";step=d.step||0;render()}});
}
