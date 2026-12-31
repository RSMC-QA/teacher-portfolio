/* Portfolio structure: every label in Arabic (ar) and English (en). */
const L=(ar,en)=>({ar,en});
/* Leave empty until the school folder is ready; then paste its SharePoint link here. */
const UPLOAD_URL="https://forms.cloud.microsoft/r/7gSNghkzb7";

/* Ten classroom topics, one piece of evidence each */
const ELEMENTS=[
 ["plan",L("تخطيط الدروس","Lesson Planning"),L("تخطيط التعلم","Planning for Learning")],
 ["strategies",L("التدريس المتنوع لكل المستويات","Teaching for Every Level"),L("تنويع التدريس ومراعاة الفروق الفردية","Varied and Differentiated Teaching")],
 ["tech",L("التقنية والوسائل التي أعددتها","Technology and Materials You Made"),L("توظيف التقنية والوسائل التعليمية","Use of Technology and Learning Materials")],
 ["skills",L("القراءة والحساب في مادتي","Reading and Math Skills in My Subject"),L("تنمية المهارات القرائية والعددية","Literacy and Numeracy Skills")],
 ["thinking",L("التجارب ومشاريع الطلبة","Experiments and Student Projects"),L("التجارب والمشاريع والتعلم المرتبط بالحياة","Experiments, Projects, and Real-Life Learning")],
 ["assessment",L("التقويم والتغذية الراجعة","Assessment and Feedback"),L("أساليب التقويم والتغذية الراجعة","Assessment Methods and Feedback")],
 ["outcomes",L("تحليل النتائج ودعم الطلبة","Using Results to Support Students"),L("تحليل النتائج وتحسين التعلم","Data Analysis and Learning Improvement")],
 ["values",L("القيم والهوية الوطنية","Values and National Identity"),L("تعزيز القيم والهوية الوطنية","Values and National Identity")],
 ["environment",L("بيئة الصف والسلوك الإيجابي","Classroom Climate and Positive Behavior"),L("المناخ الصفي والسلوك الإيجابي","Classroom Climate and Positive Behavior")],
 ["parents",L("التعاون مع الأسرة والزملاء","Working with Families and Colleagues"),L("التعاون مع الأسرة والزملاء","Partnership with Families and Colleagues")]
];

/* type: text | area | select | date | num | files | photo. shared = same value in both languages */
const F=(k,label,type="text",o={})=>({k,label,type,...o});
const evidenceFields=[
 F("title",L("عنوان الشاهد","Title")),
 F("grade",L("الصف والشعبة","Grade and section")),
 F("what",L("ماذا عملت مع صفك؟","What did you do with your class?"),"area",{doc:L("وصف الممارسة","Description of Practice")}),
 F("impact",L("ماذا تغيّر عند الطلبة؟","What changed for your students?"),"area",{doc:L("الأثر على تعلم الطلبة","Impact on Student Learning")}),
 F("files",L("أرفق صورة أو ملف PDF","Attach a photo or PDF"),"files")
];
/* One-tap choices and the optional video link, only in the topics where they help */
const VIDEO=F("video",L("رابط فيديو من OneDrive (اختياري)","Video link from OneDrive (optional)"),"url",{shared:1,doc:L("مقطع من الدرس","Lesson Video")});
const TOPIC_FIELDS={
 strategies:[F("methods",L("الاستراتيجيات التي استخدمتها","Strategies you used"),"checks",{shared:1,doc:L("استراتيجيات التدريس","Teaching Strategies"),options:[L("العمل في مجموعات","Group work"),L("محطات التعلم","Learning stations"),L("فكّر، ناقش زميلك، شارك","Think-Pair-Share"),L("التعلم باللعب","Learning through play"),L("الاستقصاء","Inquiry"),L("أنشطة بمستويات مختلفة","Differentiated tasks"),L("تعليم الزملاء","Peer teaching"),L("أخرى","Other")]}),VIDEO],
 tech:[VIDEO],
 thinking:[VIDEO]
};
const topicFields=k=>{const x=TOPIC_FIELDS[k]||[],f=[...evidenceFields],c=x.filter(q=>q.type=="checks"),v=x.filter(q=>q.type=="url");f.splice(2,0,...c);return[...f,...v]};
const BEST_MAX=5;

const STEPS=[
 {k:"cover",title:L("بياناتي","My Details"),fields:[
  F("name",L("الاسم الكامل","Full name"),"text",{req:1}),
  F("role",L("المسمى الوظيفي","Job title"),"text",{req:1,half:1}),
  F("subject",L("المادة","Subject"),"text",{req:1,half:1}),
  F("grades",L("الصفوف التي تدرّسها","Grades you teach"),"text",{doc:L("الصفوف","Grades"),req:1,half:1}),
  F("years",L("سنوات الخبرة","Years of experience"),"num",{shared:1,req:1,half:1}),
  F("school",L("المدرسة","School"),"select",{shared:1,req:1,half:1,options:[L("مدرسة البنين","Boys' School"),L("مدرسة البنات","Girls' School"),L("الروضة","Kindergarten"),L("أخرى","Other")]}),
  F("year",L("السنة الدراسية","Academic year"),"text",{shared:1,req:1,half:1,ltr:1,preset:"2026–2027"}),
  F("photo",L("الصورة الشخصية (اختياري)","Profile photo (optional)"),"photo")]},
 {k:"about",title:L("عني وعن تدريسي","About Me and My Teaching"),pdf:L("النبذة وفلسفة التدريس","Profile and Teaching Philosophy"),fields:[
  F("bio",L("عرّف بنفسك في جملتين","Introduce yourself in two sentences"),"area",{doc:L("نبذة مهنية","Professional Profile"),req:1}),
  F("philosophy",L("كيف تدرّس؟ ولماذا؟","How do you teach, and why?"),"area",{doc:L("فلسفة التدريس","Teaching Philosophy"),req:1}),
  F("strength",L("ما أكثر شيء تنجح فيه مع صفك؟","What works best with your class?"),"area",{doc:L("نقاط القوة","Strengths"),req:1}),
  F("improve",L("ماذا تريد أن تحسّن هذا العام؟","What do you want to improve this year?"),"area",{doc:L("مجال التطوير وخطته","Development Goal and Plan"),req:1})]},
 {k:"quals",title:L("المؤهلات والرخصة","Qualifications and License"),pdf:L("المؤهلات والرخصة المهنية","Qualifications and Professional License"),lists:[
  {k:"degrees",title:L("الشهادة الجامعية","University Degree"),one:L("شهادة أخرى","another degree"),head:"degree",min:1,fields:[F("degree",L("الشهادة والتخصص","Degree and major")),F("uni",L("الجامعة","University"),"text",{half:1}),F("year",L("سنة التخرج","Graduation year"),"num",{shared:1,half:1}),F("files",L("أرفق الشهادة","Attach the certificate"),"files")]},
  {k:"license",title:L("الرخصة المهنية","Professional License"),single:1,head:"none",min:1,fields:[F("status",L("حالة الرخصة","License status"),"select",{shared:1,half:1,options:[L("سارية","Valid"),L("قيد الإجراء","In progress"),L("منتهية","Expired"),L("غير مطلوبة","Not required"),L("أخرى","Other")]}),F("expiry",L("تاريخ الانتهاء","Expiry date"),"date",{shared:1,half:1}),F("files",L("أرفق الرخصة","Attach the license"),"files")]}]},
 {k:"cpd",title:L("الدورات","Courses"),pdf:L("التطوير المهني","Professional Development"),lists:[
  {k:"courses",title:L("الدورات والورش","Courses and Workshops"),one:L("دورة أخرى","another course"),head:"title",min:1,fields:[F("title",L("اسم الدورة","Course name")),F("org",L("الجهة المقدمة","Provider"),"text",{half:1}),F("date",L("التاريخ","Date"),"date",{shared:1,half:1}),F("hours",L("عدد الساعات","Number of hours"),"num",{shared:1}),F("applied",L("ماذا طبقت منها في صفك؟ (اختياري)","What did you use in class? (optional)"),"area",{doc:L("التطبيق في الصف","Application in the Classroom")}),F("files",L("أرفق الشهادة","Attach the certificate"),"files")]}]},
 {k:"evidence",title:L("شواهد من الصف","Classroom Evidence"),pdf:L("شواهد الممارسة الصفية","Classroom Practice"),lists:ELEMENTS.map(([k,t,pdf])=>({k,title:t,pdf,one:L("شاهداً آخر","another one"),head:"title",min:1,inline:1,fields:topicFields(k)}))},
 {k:"wins",title:L("إنجازات (اختياري)","Achievements (optional)"),pdf:L("إنجازات ومبادرات الصف","Class Achievements and Initiatives"),lists:[
  {k:"items",title:L("إنجازات ومبادرات الصف","Class Achievements and Initiatives"),one:L("إنجازاً آخر","another achievement"),head:"title",inline:1,fields:[F("title",L("العنوان","Title")),F("what",L("ماذا عملتم؟","What did you do?"),"area",{doc:L("الوصف","Description")}),F("files",L("أرفق صورة أو ملف PDF","Attach a photo or PDF"),"files")]}]},
 {k:"finish",title:L("إصدار الملف","Create the File")}
];

/* Example teacher: fictional, for trying the site */
const SAMPLE={
 cover:{name:L("معلم تجريبي","Sample Teacher"),role:L("معلم صف","Homeroom Teacher"),subject:L("الرياضيات والعلوم واللغة","Math, Science, and Language"),grades:L("الصف الخامس","Grade 5"),years:"8",school:"0",year:"2026–2027"},
 about:{bio:L("معلم صف بخبرة 8 سنوات في المرحلة الابتدائية. أركّز على حل المسائل والعمل في مجموعات.","A homeroom teacher with 8 years of experience in primary school. I focus on problem solving and group work."),
  philosophy:L("أبدأ الدرس بموقف من حياة الطلبة، ثم أعطيهم وقتاً للتفكير والمناقشة قبل الشرح. بهذه الطريقة يفهمون معنى الدرس ولا يحفظون الخطوات فقط.","I start with a situation from students' lives, then give them time to think and discuss before I explain. This way they understand the meaning of the lesson and do not just memorize steps."),
  strength:L("يشارك معظم الطلبة في شرح طريقة الحل، لأننا نتعامل مع الخطأ كفرصة للتعلم.","Most students take part in explaining their solutions, because we treat mistakes as a chance to learn."),
  improve:L("أريد أن أقدّم مهام أعمق للطلبة المتقدمين، وسأجهّز مهمة إضافية واحدة في كل وحدة.","I want to give advanced students deeper tasks, so I will prepare one extra task in every unit.")},
 quals:{degrees:[{degree:L("بكالوريوس تربية ابتدائية","B.Ed. in Primary Education"),uni:L("جامعة (بيانات تجريبية)","University (sample data)"),year:"2018",files:["cert"]}],license:[{status:"0",expiry:"2029-06-30"}]},
 cpd:{courses:[{title:L("التقويم من أجل التعلم","Assessment for Learning"),org:L("جهة تدريب (بيانات تجريبية)","Training provider (sample data)"),date:"2026-09-14",hours:"12",applied:L("صرت أستخدم بطاقة خروج في نهاية كل حصة.","I now use an exit ticket at the end of each lesson."),files:["cert"]},{title:L("التدريس بمستويات مختلفة","Teaching at Different Levels"),org:L("جهة تدريب (بيانات تجريبية)","Training provider (sample data)"),date:"2026-10-20",hours:"6"}]},
 evidence:{},
 wins:{items:[{title:L("تحدي المسألة الأسبوعية","Problem of the Week Challenge"),what:L("مسألة جديدة للصف كل أحد، ونناقش طرق الحل يوم الخميس.","A new problem for the class every Sunday, with solutions discussed on Thursday.")}]}
};
