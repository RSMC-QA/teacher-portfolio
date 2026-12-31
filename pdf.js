/* Builds the portfolio PDF in the browser. Nothing leaves the device. */
const Portfolio=(()=>{
const W=595.28,H=841.89,M=48,FOOT=50,TOP=104,CW=W-2*M,BOTTOM=H-FOOT-26;
const bidi=bidi_js();
const T={ar:{doc:"ملف إنجاز المعلم",toc:"المحتويات",school:"مدارس الرياض مدينة مسك",n:"الشواهد",pg:"الصفحة",att:"مرفق",atts:"المرفقات",page:"صفحة",now:"حتى الآن",hours:"ساعة",goals:"أهداف العام",best:"أفضل الممارسات الصفية",more:"التفاصيل والشواهد: صفحة",watch:"مشاهدة المقطع",none:"–",total:"مجموع ساعات التطوير المهني",of:"من"},
 en:{doc:"Teacher Portfolio",toc:"Contents",school:"Riyadh Schools Misk City",n:"Evidence",pg:"Page",att:"Attachment",atts:"Attachments",page:"page",now:"Present",hours:"hours",goals:"Goals for the Year",best:"Best Classroom Practices",more:"Details and evidence: page",watch:"Watch the video",none:"–",total:"Total professional development hours",of:"of"}};
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const get=async u=>new Uint8Array(await(await fetch(u)).arrayBuffer());

async function build(state,lang,etaFn=()=>{}){
 const {PDFDocument,rgb}=PDFLib,rtl=lang=="ar",t=T[lang];
 const hex=h=>rgb(...[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255));
 const C={k:hex("#006166"),g:hex("#00D47D"),p:hex("#7D4FC4"),w:rgb(1,1,1),line:hex("#D9E5E4"),soft:hex("#F1F3F2")};
 const doc=await PDFDocument.create();doc.registerFontkit(fontkit);
 const fonts={};for(const w of["Regular","Medium","Bold"])fonts[w]=await doc.embedFont(b64(TAJAWAL[w]),{subset:false});
 const known=new Set(fonts.Regular.getCharacterSet());
 const clean=s=>[...String(s??"").replace(/\t/g," ").replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,"")].filter(c=>c=="\n"||known.has(c.codePointAt(0))).join("");
 const val=(o,f)=>{const v=o?.[f.k];if(f.type=="checks")return(v||[]).map(i=>clean(f.options[i][lang])).join(rtl?"، ":", ");if(f.type=="select")return v!==undefined&&v!==""?f.options[+v][lang]:"";if(v==null)return"";if(typeof v=="object")return clean(v[lang]||v[rtl?"en":"ar"]);return clean(f.type=="date"&&v?fmt(v):v)};
 const fmt=d=>{const[y,m,x]=d.split("-").map(Number);return new Intl.DateTimeFormat(rtl?"ar-SA-u-ca-gregory-nu-latn":"en-US",{day:"numeric",month:"long",year:"numeric"}).format(new Date(y,m-1,x)).replace(/\u200f/g,"")};

 /* --- text: split into direction runs, shape each with the font --- */
 const cache=new Map();
 const runs=(s,font,size)=>{const key=font.name+size+"|"+s;if(cache.has(key))return cache.get(key);
  /* codes such as 2-1-1-1 and years keep their order inside Arabic text */
  const iso=s.replace(/\d+(?:-\d+){2,}|20\d\d[–-]20\d\d/g,"\u2066$&\u2069"),all=bidi.getEmbeddingLevels(iso,rtl?"rtl":"ltr").levels,ch=[],lv=[],rs=[];
  for(let i=0;i<iso.length;i++)if(!/[\u2066\u2069]/.test(iso[i])){ch.push(iso[i]);lv.push(all[i])}
  for(let i=0;i<ch.length;){let j=i;while(j<ch.length&&lv[j]==lv[i])j++;let x=ch.slice(i,j).join("");const l=lv[i];
   if(l&1){x=[...x].map(c=>bidi.getMirroredCharacter(c)||c);const ar=x.some(c=>/[\u0600-\u06ff]/.test(c)&&/\p{L}/u.test(c));x=ar?x.join(""):x.reverse().join("")}
   rs.push({l,x});i=j}
  const mx=Math.max(0,...rs.map(r=>r.l));for(let L=mx;L>0;L--)for(let i=0;i<rs.length;){if(rs[i].l<L){i++;continue}let j=i;while(j<rs.length&&rs[j].l>=L)j++;rs.splice(i,j-i,...rs.slice(i,j).reverse());i=j}
  let w=0;for(const r of rs){r.w=font.widthOfTextAtSize(r.x,size);w+=r.w}
  const o={rs,w};cache.set(key,o);return o};
 const width=(s,f,z)=>s?runs(s,f,z).w:0;
 const wrap=(s,f,z,w)=>{const out=[];for(const p of clean(s).split("\n")){let line="";for(let word of p.split(/ +/)){
   while(width(word,f,z)>w){let n=word.length;while(n>1&&width(word.slice(0,n),f,z)>w)n--;if(line){out.push(line);line=""}out.push(word.slice(0,n));word=word.slice(n)}
   const c=line?line+" "+word:word;if(width(c,f,z)>w){out.push(line);line=word}else line=c}out.push(line)}return out};

 /* --- resources --- */
 const [coverB,logoL,logoD]=await Promise.all(["cover.jpg","logo-light.png","logo-dark.png"].map(get));
 const cover=await doc.embedJpg(coverB),lgL=await doc.embedPng(logoL),lgD=await doc.embedPng(logoD);
 const photo=state.cover?.photo?.data?await doc.embedPng(await diamond(state.cover.photo)):null;
 const bad=[],img=new Map(),emb=new Map();
 const all=[];STEPS.forEach(s=>{const d=state[s.k]||{};(s.fields||[]).forEach(f=>f.type=="files"&&(d[f.k]||[]).forEach(x=>all.push(x)));(s.lists||[]).forEach(l=>(d[l.k]||[]).forEach(it=>(it.files||[]).forEach(x=>all.push(x))))});
 for(const[i,f]of all.entries()){etaFn(i,all.length);try{if(f.type=="application/pdf"){const src=await PDFDocument.load(f.data);emb.set(f,await doc.embedPdf(src,src.getPageIndices()))}else img.set(f,await doc.embedJpg(f.data))}catch(e){bad.push(f.name)}}

 /* --- layout, run twice: first to learn page numbers, then to draw --- */
 let refs={sec:{},el:{},best:[],att:new Map(),total:0};
 const pass=dry=>{
  let pg=null,n=0,y=0,title="";const next={sec:{},el:{},best:[],att:new Map(),total:0},appendix=[];
  const X=(x,w)=>rtl?W-x-w:x; /* x measured from the start side */
  const rect=(x,top,w,h,color)=>dry||pg.drawRectangle({x:X(x,w),y:H-top-h,width:w,height:h,color});
  const put=(s,top,o={})=>{const f=fonts[o.font||"Regular"],z=o.size||11,x0=o.x??M,w=o.w??CW;if(!s||dry)return;const r=runs(s,f,z);let x=o.end?(rtl?W-x0-w:x0+w-r.w):(rtl?W-x0-r.w:x0);if(o.center)x=X(x0,w)+(w-r.w)/2;for(const q of r.rs){pg.drawText(q.x,{x,y:H-top-z*.8,size:z,font:f,color:o.color||C.k,opacity:o.op??1});x+=q.w}};
  const shape=(x,top,h)=>{if(dry)return;/* official Bracket + Diamond, proportions from the brand SVG */const k=h/793,flip=rtl?-1:1,ox=rtl?W-x:x;const p=(a)=>"M"+a.map(([u,v])=>`${u*k*flip} ${v*k}`).join("L")+"Z";pg.drawSvgPath(p([[162,0],[554,398],[162,793],[162,558],[324,398],[162,236]]),{x:ox,y:H-top,color:C.k});pg.drawSvgPath(p([[0,398],[162,236],[324,398],[162,558]]),{x:ox,y:H-top,color:C.g})};
  const page=()=>{n++;if(!dry)pg=doc.addPage([W,H]);y=TOP;
   if(!dry){const lw=62,lh=lw*lgL.height/lgL.width;pg.drawImage(lgL,{x:rtl?W-M-lw:M,y:H-26-lh,width:lw,height:lh});put(title,44,{size:10.5,font:"Medium",end:1,op:.75});
    pg.drawRectangle({x:0,y:0,width:W,height:FOOT,color:C.k});put(t.school,H-FOOT+20,{size:10.5,font:"Medium",color:C.w});put(nm,H-FOOT+20,{size:10.5,color:C.w,center:1});put(String(n),H-FOOT+20,{size:12,font:"Bold",color:C.g,end:1})}};
  const need=h=>{if(y+h>BOTTOM)page()};
  const para=(s,o={})=>{const z=o.size||11,lh=o.lh||z*1.5,x=o.x??M,w=o.w??CW;for(const l of wrap(s,fonts[o.font||"Regular"],z,w)){need(lh);put(l,y,{...o,size:z,x,w});y+=lh}y+=o.after??0};
  const section=(k,s,fresh)=>{pend=false;title=s;if(fresh||y+250>BOTTOM)page();else y+=30;next.sec[k]=n;shape(M,y-2,34);para(s,{size:24,font:"Bold",x:M+36,w:CW-36,lh:32,after:20})};
  const label=s=>{need(44);para(s,{size:10.5,font:"Bold",color:C.p,lh:16})};
  const sub=s=>{need(80);para(s,{size:15,font:"Bold",lh:24,after:4})};
  let pend=false;const rule=h=>{if(!pend)return;pend=false;if(y+h+24>BOTTOM){page();return}y+=10;rect(M,y,CW,.8,C.line);y+=14};
  const attach=(fs,name)=>(fs||[]).filter(f=>emb.has(f)||img.has(f)).map(f=>{appendix.push([f,name]);const i=appendix.length;return`${t.att} ${i}، ${t.page} ${refs.att.get(f)||0}`.replace("،",rtl?"،":",")});
  const files=(fs,name,inline)=>{const pics=inline?(fs||[]).filter(f=>img.has(f)):[],rest=(fs||[]).filter(f=>!pics.includes(f));
   for(let i=0;i<pics.length;i+=2){const row=pics.slice(i,i+2),bw=pics.length==1?CW*.62:(CW-14)/2,hs=row.map(f=>{const m=img.get(f);return Math.min(bw*m.height/m.width,210)}),h=Math.max(...hs);need(h+14);y+=6;row.forEach((f,j)=>{const m=img.get(f),hh=hs[j],ww=hh*m.width/m.height,x=M+j*(bw+14);dry||pg.drawImage(m,{x:X(x,ww),y:H-y-hh,width:ww,height:hh})});y+=h+8}
   const a=attach(rest,name);if(a.length)para(a.join(rtl?" ؛ ":"; "),{size:10,font:"Medium",color:C.p,lh:16})};
  const link=(s,u)=>{const w=width(s,fonts.Medium,11);put(s,y,{size:11,font:"Medium"});if(!dry){const x=X(M,w);pg.drawLine({start:{x,y:H-y-13},end:{x:x+w,y:H-y-13},thickness:.7,color:C.k});pg.node.addAnnot(doc.context.register(doc.context.obj({Type:"Annot",Subtype:"Link",Rect:[x,H-y-15,x+w,H-y+3],Border:[0,0,0],A:{Type:"Action",S:"URI",URI:PDFLib.PDFString.of(encodeURI(decodeURI(u)))}})))}y+=24};
  const fieldsOf=(s,d,skip=[])=>s.fields.forEach(f=>{if(skip.includes(f.k)||["files","photo"].includes(f.type))return;const v=val(d,f);if(!v)return;need(48);label((f.doc||f.label)[lang].replace(/ \(.*(?:اختياري|optional).*\)/,""));para(v,{size:11.5,lh:18,after:12})});

  const cv=state.cover||{},cf=k=>val(cv,STEPS[0].fields.find(f=>f.k==k)),nm=cf("name");
  /* cover: official document cover template */
  n=1;if(!dry){pg=doc.addPage([W,H]);pg.drawImage(cover,{x:0,y:0,width:W,height:H});const lw=150,lh=lw*lgD.height/lgD.width;pg.drawImage(lgD,{x:W-60-lw,y:H-58-lh,width:lw,height:lh})}
  {let cy=430;const line=(s,z,font,color,gap)=>{for(const l of wrap(s,fonts[font],z,330)){if(!dry){const r=runs(l,fonts[font],z);let x=W-60-r.w;for(const q of r.rs){pg.drawText(q.x,{x,y:H-cy-z*.8,size:z,font:fonts[font],color});x+=q.w}}cy+=z*1.3}cy+=gap};
   const nz=[38,33,28,24].find(z=>wrap(nm,fonts.Bold,z,330).length<=(z==38?1:2))||22;line(t.doc,19,"Medium",C.g,6);line(nm,nz,"Bold",C.w,12);line([cf("role"),cf("grades")].filter(Boolean).join(rtl?"، ":", "),13,"Regular",C.w,3);line([cf("school"),cf("year")].filter(Boolean).join(" · "),13,"Regular",C.w,0)}

  /* contents and evidence map */
  title=t.doc;page();shape(M,y-2,34);para(t.toc,{size:24,font:"Bold",x:M+36,w:CW-36,lh:32,after:14});
  const secs=STEPS.filter(s=>s.k!="cover"&&s.k!="finish").flatMap(s=>[...(s.k=="evidence"?[["best",t.best]]:[]),[s.k,(s.pdf||s.title)[lang]]]);
  for(const[k,s]of[...secs,...(refs.att.size?[["att",t.atts]]:[])])if(refs.sec[k]){put(s,y,{size:13,font:"Bold"});put(String(refs.sec[k]||""),y,{size:13,font:"Bold",end:1});y+=24;
   if(k=="evidence")for(const[e,,lb]of ELEMENTS)if((state.evidence?.[e]||[]).length){put(lb[lang],y,{size:11,x:M+18,w:CW-60});put(String(refs.el[e]||""),y,{size:11,end:1});y+=20}
   rect(M,y,CW,.6,C.line);y+=13}

  /* sections */
  const stars=ELEMENTS.flatMap(([k,,lb])=>(state.evidence?.[k]||[]).filter(it=>it.star).map(it=>[it,lb[lang]]));
  for(const s of STEPS){if(s.k=="cover"||s.k=="finish")continue;const d=state[s.k]||{};
   if(s.k=="evidence"&&stars.length){section("best",t.best,true);stars.forEach(([it,lb],i)=>{const g=k=>val(it,evidenceFields.find(f=>f.k==k)),im=g("impact")||g("what"),hd=wrap(g("title")||lb,fonts.Bold,14,CW-70),ls=wrap(im,fonts.Regular,11.5,CW-70),hh=30+hd.length*21+20+ls.length*18+24;need(hh+14);rect(M,y,CW,hh,C.soft);rect(M,y,46,hh,C.k);put(String(i+1),y+hh/2-13,{size:24,font:"Bold",color:C.g,w:46,center:1});
     let yy=y+16;hd.forEach(x=>{put(x,yy,{size:14,font:"Bold",x:M+60,w:CW-70});yy+=21});put([lb,g("grade")].filter(Boolean).join("  ·  "),yy,{size:10.5,font:"Medium",color:C.p,x:M+60,w:CW-70});yy+=22;ls.forEach(x=>{put(x,yy,{size:11.5,x:M+60,w:CW-70});yy+=18});put(`${t.more} ${refs.best[i]||""}`,yy+2,{size:10,x:M+60,w:CW-70,op:.8});y+=hh+14})}
   const filled=(s.fields||[]).some(f=>f.type=="files"?(d[f.k]||[]).length:val(d,f))||(s.lists||[]).some(l=>(d[l.k]||[]).length);if(!filled)continue;
   section(s.k,(s.pdf||s.title)[lang],["about","evidence"].includes(s.k));
   if(s.k=="about"){
    const info=["role","subject","grades","years","school","year"].map(k=>STEPS[0].fields.find(f=>f.k==k)).map(f=>[(f.doc||f.label)[lang],cf(f.k)]).filter(x=>x[1]),ph=photo?150:0,h=Math.max(Math.ceil(info.length/2)*40+22,ph?ph+20:0),iw=CW-(ph?ph+24:0);
    rect(M,y,CW,h,C.soft);info.forEach(([a,b],i)=>{const x=M+16+(i%2)*(iw/2),yy=y+16+Math.floor(i/2)*40;put(a,yy,{size:9.5,font:"Bold",color:C.p,x,w:iw/2-16});put(wrap(b,fonts.Medium,11.5,iw/2-20)[0],yy+14,{size:11.5,font:"Medium",x,w:iw/2-16})});
    if(photo&&!dry)pg.drawImage(photo,{x:X(W-M-ph-12,ph),y:H-y-(h+ph)/2,width:ph,height:ph});y+=h+20;
    fieldsOf(s,d);const g=[];
    if(g.length){label(t.goals);y+=2;g.forEach((x,i)=>{need(24);put(String(i+1),y,{size:13,font:"Bold",color:C.p,w:16});para(x,{size:11.5,lh:18,x:M+20,w:CW-20,after:4})})}
   }else if(s.fields){fieldsOf(s,d);files(d.files,s.title[lang])}
   (s.lists||[]).forEach(l=>{const items=d[l.k]||[];if(!items.length)return;
    rule(130);if(s.lists.length>1){need(120);if(s.k=="evidence")next.el[l.k]=n;sub((l.pdf||l.title)[lang])}
    items.forEach((it,i)=>{const get=k=>{const f=l.fields.find(f=>f.k==k);return f?val(it,f):""};const head=get(l.head);rule(80);need(76);if(head)para(head,{size:12.5,font:"Bold",lh:19});
     let meta=l.fields.filter(f=>f.k!=l.head&&!["area","files","checks","url"].includes(f.type)&&!["from","to"].includes(f.k)).map(f=>{const v=get(f.k);return v&&f.k=="hours"?`${v} ${t.hours}`:v}).filter(Boolean);
     if(l.k=="jobs"&&get("from"))meta.push(rtl?`${get("from")} – ${get("to")||t.now}`:`${get("from")} – ${get("to")||t.now}`);
     if(meta.length)para(meta.join("  ·  "),{size:10.5,lh:16,op:.8,after:4});
     l.fields.filter(f=>["area","checks"].includes(f.type)).forEach(f=>{const v=get(f.k);if(v){label((f.doc||f.label)[lang]);para(v,{size:11,lh:17,after:6})}});
     const vf=l.fields.find(f=>f.type=="url"),url=vf&&String(it[vf.k]||"").trim();if(/^https:\/\/\S+$/.test(url)){need(40);label(vf.doc[lang]);link(t.watch,url)}
     if(it.star)next.best.push(n);
     files(it.files,head||(l.pdf||l.title)[lang],l.inline);pend=true});
    if(l.k=="courses"){const h=items.reduce((a,c)=>a+(+c.hours||0),0);if(h){y+=12;need(40);rect(M,y,CW,34,C.soft);put(t.total,y+12,{size:11.5,font:"Medium",x:M+14,w:CW-28});put(String(h),y+9,{size:16,font:"Bold",x:M+14,w:CW-28,end:1});y+=40}}
   })}

  /* attachments, each inside an RSMC page */
  appendix.forEach(([f,name],i)=>{const ps=emb.has(f)?emb.get(f):[img.get(f)];title=t.atts;ps.forEach((p,j)=>{page();if(!i&&!j)next.sec.att=n;if(!j)next.att.set(f,n);
    put(wrap(`${t.att} ${i+1}: ${name}`,fonts.Bold,13,CW-60)[0],y-6,{size:13,font:"Bold"});if(ps.length>1)put(`${j+1} ${t.of} ${ps.length}`,y-4,{size:10,end:1,op:.8});
    const top=y+20,bh=BOTTOM-top+8,k=Math.min(CW/p.width,bh/p.height),w=p.width*k,h=p.height*k,o={x:(W-w)/2,y:H-top-h,width:w,height:h};
    if(!dry){emb.has(f)?pg.drawPage(p,o):pg.drawImage(p,o);pg.drawRectangle({...o,borderColor:C.line,borderWidth:.8})}})});
  next.total=n;refs=next};
 pass(true);pass(true);pass(true);pass(false);
 doc.setTitle(`${t.doc} - ${state.cover?.name?.[lang]||""}`);doc.setLanguage(lang);doc.setCreator(t.school);
 return{bytes:await doc.save(),pages:refs.total,bad};
}
/* profile photo inside the brand's Diamond window */
async function diamond(ph){const im=await createImageBitmap(new Blob([ph.data],{type:"image/jpeg"})),c=document.createElement("canvas"),S=c.width=c.height=700,x=c.getContext("2d");x.beginPath();x.moveTo(S/2,0);x.lineTo(S,S/2);x.lineTo(S/2,S);x.lineTo(0,S/2);x.clip();const k=Math.max(S/im.width,S/im.height);x.drawImage(im,(S-im.width*k)/2,Math.min(0,(S-im.height*k)*.3),im.width*k,im.height*k);const b=await new Promise(r=>c.toBlob(r));return new Uint8Array(await b.arrayBuffer())}
return{build}})();
