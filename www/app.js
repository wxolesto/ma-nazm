'use strict';
/* ================= helpers ================= */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const pad=n=>String(n).padStart(2,'0');
const keyOf=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parseKey=k=>{const[a,b,c]=k.split('-').map(Number);return new Date(a,b-1,c)};
const addDays=(k,n)=>{const d=parseKey(k);d.setDate(d.getDate()+n);return keyOf(d)};
const today=()=>keyOf(new Date());
const nowT=()=>{const d=new Date();return pad(d.getHours())+':'+pad(d.getMinutes())};
const toMin=t=>{if(!t)return 0;const[h,m]=t.split(':').map(Number);return h*60+(m||0)};
const fromMin=m=>{m=((m%1440)+1440)%1440;return pad(Math.floor(m/60))+':'+pad(m%60)};
const dur=(s,e)=>{const d=(toMin(e)-toMin(s)+1440)%1440;return d};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const daysBetween=(a,b)=>Math.round((parseKey(b)-parseKey(a))/864e5);

/* ================= data ================= */
const PALETTE=['#3730a3','#4f46e5','#6d28d9','#86198f','#9d174d','#be123c','#b91c1c','#c2410c','#b45309','#a16207','#3f6212','#15803d','#047857','#0f766e','#0e7490','#0369a1','#1e3a8a','#334155'];
const DEF_CATS=[
 {id:'study',fa:'درس',en:'Study',c:'#4f46e5'},
 {id:'class',fa:'کلاس',en:'Class',c:'#6d28d9'},
 {id:'rest',fa:'استراحت',en:'Rest',c:'#b45309'},
 {id:'sport',fa:'ورزش',en:'Exercise',c:'#047857'},
 {id:'phone',fa:'گوشی',en:'Phone',c:'#be123c'},
 {id:'sleep',fa:'خواب',en:'Sleep',c:'#1e3a8a'},
 {id:'meal',fa:'غذا',en:'Meals',c:'#9d174d'},
 {id:'personal',fa:'شخصی',en:'Personal',c:'#0f766e'}];
const DEF_SUBS=[['زیست','Biology','#4f46e5'],['شیمی','Chemistry','#047857'],['فیزیک','Physics','#c2410c'],['ریاضی','Math','#9d174d'],['ادبیات','Literature','#0369a1'],['عربی','Arabic','#a16207'],['دینی','Religion','#0f766e'],['زبان','English','#86198f'],['زمین‌شناسی','Geology','#334155']].map((x,i)=>({id:'s'+i,fa:x[0],en:x[1],c:x[2]}));
const EMOS=[
 ['happy','خوشحال','Happy','#e0a100'],['excited','هیجان‌زده','Excited','#e8590c'],['motivated','باانگیزه','Motivated','#d9480f'],['proud','سربلند','Proud','#c2255c'],
 ['loved','دوست‌داشته‌شده','Loved','#d6336c'],['grateful','شکرگزار','Grateful','#b7791f'],['content','راضی','Content','#74b816'],['hopeful','امیدوار','Hopeful','#2f9e44'],
 ['relieved','آسوده','Relieved','#0ca678'],['calm','آروم','Calm','#1098ad'],['focused','متمرکز','Focused','#1c7ed6'],['confident','مطمئن','Confident','#3b5bdb'],
 ['missing','دلتنگ','Missing someone','#7950f2'],['confused','گیج','Confused','#9c6644'],['distracted','حواس‌پرت','Distracted','#f08c00'],['bored','بی‌حوصله','Bored','#868e96'],
 ['tired','خسته','Tired','#5c677d'],['numb','بی‌حس','Numb','#8d99ae'],['anxious','مضطرب','Anxious','#f76707'],['stressed','استرسی','Stressed','#e03131'],
 ['overwhelmed','غرق‌شده','Overwhelmed','#1864ab'],['scared','ترسیده','Scared','#495057'],['sad','غمگین','Sad','#364fc7'],['lonely','تنها','Lonely','#5f3dc4'],
 ['hopeless','ناامید','Hopeless','#343a40'],['guilty','عذاب وجدان','Guilty','#862e9c'],['regret','پشیمون','Regretful','#6741d9'],['insecure','ناامن','Insecure','#ae3ec9'],
 ['embarrassed','خجالت‌زده','Embarrassed','#e64980'],['jealous','حسادت','Jealous','#2b8a3e'],['frustrated','کلافه','Frustrated','#a61e4d'],['angry','عصبانی','Angry','#c92a2a']
].map(e=>({id:e[0],fa:e[1],en:e[2],c:e[3]}));
const fq=v=>`<span class="fq">${[1,2,3,4,5].map(i=>`<i class="${i<=v?'on':''}"></i>`).join('')}</span>`;
const DEF_HABITS=[['گوشی کمتر از ۲ ساعت','Phone under 2h'],['بیدار شدن سر ساعت','Wake up on time'],['ورزش','Exercise'],['آب کافی','Drink water'],['بدون توییتر تا عصر','No Twitter till evening']].map((h,i)=>({id:'h'+i,fa:h[0],en:h[1]}));

const KEY='nazm.v2';
let S;
try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){S=null}
if(!S||!S.v)S={v:2,lang:'fa',theme:'auto',settings:{name:'کوثر',nameEn:'Kosar',konkur:'',studyGoal:8,screenGoal:120,reportTime:'22:00'},
 cats:DEF_CATS,subs:DEF_SUBS,plans:{},weekly:{0:[],1:[],2:[],3:[],4:[],5:[],6:[]},logs:[],habits:DEF_HABITS,hdone:{},tasks:[],feel:[],quotes:[],days:{}};
['plans','weekly','hdone','days'].forEach(k=>S[k]=S[k]||{});['logs','tasks','feel','quotes','habits'].forEach(k=>S[k]=S[k]||[]);
S.cats=S.cats||DEF_CATS;if(!S.settings.name){S.settings.name='کوثر'}if(!S.settings.nameEn)S.settings.nameEn='Kosar';S.subs=S.subs||DEF_SUBS;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast(t('saveFail'))}};

/* ================= i18n ================= */
const T={
 home:['خانه','Home'],plan:['برنامه','Plan'],stats:['آمار','Stats'],me:['من','Me'],
 morning:['صبح بخیر','Good morning'],noon:['ظهرت بخیر','Good afternoon'],evening:['عصر بخیر','Good evening'],night:['شب بخیر','Good night'],
 toKonkur:['روز تا کنکور','days to Konkur'],setKonkur:['تاریخ کنکور؟','Set Konkur date'],
 day24:['۲۴ ساعت امروز','Your 24 hours'],planned:['برنامه','Planned'],actual:['انجام‌شده','Done'],
 now:['الان','Now'],next:['بعدی','Up next'],free:['وقت آزاد','Free time'],left:['مونده','left'],passed:['گذشته','passed'],
 logIt:['ثبت انجام','Log it'],details:['جزئیات','Details'],
 study:['درس','Study'],ofGoal:['از هدف','of goal'],phone:['گوشی','Phone'],habits:['عادت‌ها','Habits'],
 todayPlan:['برنامه‌ی امروز','Today'],noPlan:['برای امروز برنامه‌ای نچیدی. از تب برنامه شروع کن.','No plan yet. Start from the Plan tab.'],
 tasks:['کارها','Tasks'],noTasks:['کاری نداری','Nothing to do'],
 reportBanner:['وقت گزارش روزانه‌ست','Time for your daily report'],
 day:['روز','Day'],week:['هفته','Week'],month:['ماه','Month'],all:['کل','All'],
 addBlock:['+ بلوک','+ Block'],fromWeekly:['از برنامه هفتگی','From weekly'],clearDay:['پاک کردن روز','Clear day'],
 weekly:['برنامه‌ی هفتگی مشاور','Counselor\'s weekly plan'],weeklyHint:['برنامه‌ی مشاور رو برای هر روز هفته وارد کن تا با یه دکمه بیاد تو روزت.','Enter your counselor\'s plan for each weekday, then drop it into any day with one tap.'],
 applyWeek:['اعمال روی روزهای این هفته','Apply to this week'],applyHint:['روزهایی که برنامه دارن دست نمی‌خورن.','Days that already have a plan are left alone.'],
 copyTo:['کپی به روز دیگه','Copy to another day'],
 newBlock:['بلوک جدید','New block'],editBlock:['ویرایش بلوک','Edit block'],start:['شروع','Start'],end:['پایان','End'],title:['عنوان','Title'],
 cat:['دسته','Category'],subject:['درس','Subject'],color:['رنگ','Color'],note:['یادداشت','Note'],save:['ذخیره','Save'],del:['حذف','Delete'],cancel:['انصراف','Cancel'],
 logTitle:['ثبت فعالیت','Log activity'],topic:['مبحث','Topic'],auto:['خودکار','Auto'],testsL:['تست‌ها','Tests'],total:['کل','Total'],correct:['درست','Correct'],wrong:['غلط','Wrong'],blank:['نزده','Blank'],
 pct:['درصد با نمره‌ی منفی','Score with negative marking'],focusQ:['کیفیت تمرکز','Focus quality'],
 hours:['ساعت','h'],mins:['دقیقه','min'],
 totalStudy:['مجموع درس','Total study'],vsPrev:['نسبت به دوره‌ی قبل','vs previous period'],ofPlan:['برنامه','of plan'],
 bySubject:['به تفکیک درس','By subject'],byCat:['تقسیم وقت','Where your time went'],bestHour:['بهترین ساعت تمرکزت','Your best focus hours'],
 testsDone:['تست زدی','tests'],avg:['میانگین','avg'],avgPhone:['میانگین گوشی در روز','Avg phone per day'],avgStudy:['میانگین درس در روز','Avg study per day'],
 streak:['روز پشت سر هم به هدف درس رسیدی','days in a row hitting your study goal'],avgFocus:['میانگین کیفیت تمرکز','Avg focus quality'],bestDay:['بهترین روز','Best day'],
 logsOfDay:['فعالیت‌های ثبت‌شده','Logged activities'],noLogs:['هنوز چیزی ثبت نکردی. دکمه‌ی + رو بزن.','Nothing logged yet. Tap +.'],
 report:['گزارش روز','Daily report'],screen:['زمان کل گوشی (از Digital Wellbeing)','Total screen time (from Digital Wellbeing)'],
 good:['امروز چی خوب بود؟','What went well?'],bad:['چی خوب نبود؟','What didn\'t?'],better:['فردا چی رو بهتر می‌کنم؟','What will I do better tomorrow?'],
 copyRep:['کپی گزارش','Copy report'],saved:['ذخیره شد ✓','Saved ✓'],copied:['کپی شد ✓','Copied ✓'],saveFail:['ذخیره نشد!','Could not save!'],
 habitsT:['عادت‌ها','Habits'],newHabit:['عادت جدید','New habit'],streakD:['روز پشت سر هم','day streak'],
 newTask:['کار جدید','New task'],date:['تاریخ','Date'],time:['ساعت','Time'],prio:['مهم','Important'],doneList:['انجام‌شده‌ها','Completed'],overdue:['عقب افتاده','overdue'],
 name:['اسمت','Your name'],lang:['زبان','Language'],theme:['ظاهر','Appearance'],tAuto:['خودکار','Auto'],tLight:['روشن','Light'],tDark:['تیره','Dark'],
 konkurDate:['تاریخ کنکور','Konkur date'],studyGoal:['هدف درس (ساعت در روز)','Study goal (h/day)'],screenGoal:['سقف گوشی (دقیقه در روز)','Phone limit (min/day)'],
 reportTime:['ساعت یادآوری گزارش','Report reminder time'],subjects:['درس‌ها','Subjects'],addSub:['+ درس','+ Subject'],
 backup:['پشتیبان','Backup'],exp:['کپی پشتیبان','Copy backup'],imp:['بازگردانی','Restore'],backupHint:['اطلاعات فقط روی همین گوشیه. هر چند وقت یه بار پشتیبان رو کپی کن و یه جا نگه دار.','Your data lives only on this phone. Copy a backup now and then.'],
 impAsk:['متن پشتیبان رو اینجا بچسبون:','Paste your backup text:'],impOk:['بازگردانی شد ✓','Restored ✓'],impBad:['متن پشتیبان درست نیست','That backup text is not valid'],
 secret:['تو صفحه‌ی خانه دو تا در مخفی هست','There are two secret doors on Home'],
 feelRoom:['اتاق احساسات','The feelings room'],feelHint:['هر وقت هر حسی داشتی اینجا ثبتش کن. هیچ‌کس جز تو اینجا رو نمی‌بینه.','Log any feeling, any time. Only you can see this place.'],
 howFeel:['الان چه حسی داری؟','How do you feel right now?'],intensity:['چقدر شدید؟','How strong?'],feelSave:['ثبت حس','Save feeling'],pickFeel:['اول یه حس انتخاب کن','Pick a feeling first'],
 feelDay:['حس‌های این روز','Feelings this day'],noFeel:['هنوز حسی ثبت نشده.','No feelings logged yet.'],mood:['حال کلی روز','Overall mood'],
 quoteRoom:['جمله‌های من','My words'],quoteHint:['جمله‌هایی که بهت انرژی می‌دن رو اینجا بنویس و هر وقت لازم داشتی بخونشون.','Write the words that lift you up, and come back when you need them.'],
 another:['یکی دیگه','Another one'],writeQ:['یه جمله بنویس…','Write something…'],author:['از کی؟ (اختیاری)','Who said it? (optional)'],addQ:['اضافه کن','Add'],noQ:['هنوز جمله‌ای ننوشتی. اولیش رو بنویس','No words yet. Write your first'],favs:['فقط موردعلاقه‌ها','Favorites only'],
 hold:['نگه دار تا جزئیات رو ببینی','Press and hold for details'],
 back:['برگرد','Back'],todayBtn:['امروز','Today'],
 to:['تا','to'],cpy:['کپی شد به','Copied to'],applied:['روز پر شد','days filled'],
 sure:['مطمئنی؟','Are you sure?'],noW:['برای این روز برنامه‌ی هفتگی نداری','No weekly plan for this day'],
 endAfter:['ساعت پایان رو درست کن','Fix the end time'],subName:['اسم درس','Subject name'],
 nothingYet:['هنوز داده‌ای نیست','No data yet'],range:['بازه','Range'],
};
const isFa=()=>S.lang==='fa';
const PC=()=>isFa()?'٪':'%';
const t=k=>(T[k]?T[k][isFa()?0:1]:k);
const loc=()=>isFa()?'fa-IR':'en-US';
const n=(x,d=0)=>Number(x||0).toLocaleString(loc(),{maximumFractionDigits:d});
const tf=s=>isFa()?String(s||'').replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]):String(s||'');
const nm=o=>o?(isFa()?o.fa:o.en)||o.fa||o.en:'';
const df=(k,o)=>new Intl.DateTimeFormat(isFa()?'fa-IR-u-ca-persian':'en-US',o).format(parseKey(k));
const dLong=k=>df(k,{weekday:'long',day:'numeric',month:'long'});
const dShort=k=>df(k,{day:'numeric',month:'short'});
const dWd=k=>df(k,{weekday:'narrow'});
const hm=m=>{m=Math.round(m);const h=Math.floor(m/60),mm=m%60;
 if(isFa())return h&&mm?`${n(h)} ساعت و ${n(mm)} دقیقه`:h?`${n(h)} ساعت`:`${n(mm)} دقیقه`;
 return h&&mm?`${h}h ${mm}m`:h?`${h}h`:`${mm}m`};
const hmS=m=>{m=Math.round(m);const h=Math.floor(m/60),mm=m%60;return isFa()?(h?`${n(h)}س `:'')+(mm||!h?`${n(mm)}د`:''):(h?`${h}h `:'')+(mm||!h?`${mm}m`:'')};
const WDN={fa:{6:'شنبه',0:'یکشنبه',1:'دوشنبه',2:'سه‌شنبه',3:'چهارشنبه',4:'پنجشنبه',5:'جمعه'},en:{6:'Sat',0:'Sun',1:'Mon',2:'Tue',3:'Wed',4:'Thu',5:'Fri'}};
const WEEK=[6,0,1,2,3,4,5];
const wdn=w=>WDN[isFa()?'fa':'en'][w];
const catOf=id=>S.cats.find(c=>c.id===id)||S.cats[0];
const subOf=id=>S.subs.find(s=>s.id===id);
const isStudy=c=>c==='study'||c==='class';

/* ================= state ================= */
let view='home',lastView='',planSeg='day',statSeg='day',pDate=today(),sDate=today(),wsel=new Date().getDay(),statOff=0,fDate=today(),favOnly=false,qIdx=-1,anim=true;
let fSel=[],fLvl=3,fNote='';

/* ================= UI utils ================= */
let toastT;
function toast(m){let el=$('.toast');if(!el){el=document.createElement('div');el.className='toast g';document.body.appendChild(el)}
 el.textContent=m;requestAnimationFrame(()=>el.classList.add('show'));clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('show'),1800)}
function copy(txt){const ok=()=>toast(t('copied'));
 if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(ok,fb);else fb();
 function fb(){const a=document.createElement('textarea');a.value=txt;document.body.appendChild(a);a.select();try{document.execCommand('copy');ok()}catch(e){}a.remove()}}
const buzz=(ms=12)=>{try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}};

const ICON={
 home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
 plan:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="3" y="4.5" width="18" height="16" rx="3"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4M7.5 14h4M7.5 17h7"/></svg>',
 stats:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M4 20V11M10 20V4M16 20v-6M22 20H2"/></svg>',
 me:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
 plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>'};

/* segmented control */
function segc(name,opts,cur){const i=opts.findIndex(o=>o[0]===cur),w=100/opts.length;
 return `<div class="g segc" data-seg="${name}"><div class="thumb" style="width:calc(${w}% - ${8/opts.length}px);inset-inline-start:calc(4px + ${i*w}% - ${i*8/opts.length}px)"></div>${opts.map(o=>`<button class="${o[0]===cur?'on':''}" data-a="seg" data-v="${name}|${o[0]}">${o[1]}</button>`).join('')}</div>`}

/* 24h bar */
function segsOf(items){const out=[];items.forEach(b=>{const s=toMin(b.start),e=toMin(b.end);if(s===e)return;
 if(e>s)out.push({b,s,e});else{out.push({b,s,e:1440});if(e>0)out.push({b,s:0,e})}});return out}
function tbar(items,kind,k,small,showNow){
 const segs=segsOf(items).map(({b,s,e},i)=>{const col=b.color||(b.sub&&subOf(b.sub)?subOf(b.sub).c:catOf(b.cat).c);const w=(e-s)/14.4;
  return `<div class="seg" data-hold="seg" data-v="${kind}|${k}|${b.id}" style="inset-inline-start:${s/14.4}%;width:${w}%;background:${col};animation-delay:${i*.02}s"></div>`}).join('');
 const nmk=showNow?`<div class="nowmk" style="inset-inline-start:${toMin(nowT())/14.4}%"></div>`:'';
 return `<div class="tbar ${small?'sm2':''}">${segs}${nmk}</div>`}
const ticks=()=>`<div class="ticks">${[0,6,12,18,24].map(h=>`<span style="inset-inline-start:${h/24*100}%">${tf(pad(h%24===0&&h?24:h))}</span>`).join('')}</div>`;
function legendOf(items){const ids=[...new Set(items.map(b=>b.cat))];return `<div class="legend">${ids.map(id=>{const c=catOf(id);return `<span><i style="background:${c.c}"></i>${nm(c)}</span>`}).join('')}</div>`}

/* ================= stats calc ================= */
const logsOn=k=>S.logs.filter(l=>l.date===k);
const plansOn=k=>(S.plans[k]||[]);
const studyMin=ls=>ls.filter(l=>isStudy(l.cat)).reduce((a,l)=>a+dur(l.start,l.end),0);
const scoreOf=x=>x&&+x.t?((3*(+x.c||0)-(+x.w||0))/(3*+x.t))*100:null;
function phoneMin(k){const d=S.days[k];if(d&&d.screen!==''&&d.screen!=null&&!isNaN(+d.screen))return +d.screen;
 return logsOn(k).filter(l=>l.cat==='phone').reduce((a,l)=>a+dur(l.start,l.end),0)}
function rangeKeys(seg,off){const tk=today();
 if(seg==='week'){const o=(parseKey(tk).getDay()+1)%7;const s=addDays(tk,-o+off*7);return Array.from({length:7},(_,i)=>addDays(s,i))}
 if(seg==='month'){const e=addDays(tk,off*30);return Array.from({length:30},(_,i)=>addDays(e,i-29))}
 if(seg==='all'){const ks=S.logs.map(l=>l.date).sort();const s=ks[0]||tk;const len=Math.max(1,daysBetween(s,tk)+1);return Array.from({length:len},(_,i)=>addDays(s,i))}
 return [sDate]}
function agg(keys){const set=new Set(keys);const ls=S.logs.filter(l=>set.has(l.date));
 const st=ls.filter(l=>isStudy(l.cat));const total=studyMin(ls);
 const planned=keys.reduce((a,k)=>a+plansOn(k).filter(b=>isStudy(b.cat)).reduce((x,b)=>x+dur(b.start,b.end),0),0);
 const bySub={};st.forEach(l=>{const id=l.sub||'_';const o=bySub[id]=bySub[id]||{m:0,t:0,c:0,w:0};o.m+=dur(l.start,l.end);if(l.tests){o.t+=+l.tests.t||0;o.c+=+l.tests.c||0;o.w+=+l.tests.w||0}});
 const byCat={};ls.forEach(l=>{byCat[l.cat]=(byCat[l.cat]||0)+dur(l.start,l.end)});
 const tests=Object.values(bySub).reduce((a,o)=>({t:a.t+o.t,c:a.c+o.c,w:a.w+o.w}),{t:0,c:0,w:0});
 let fs=0,fm=0;st.forEach(l=>{if(l.focus){fs+=l.focus*dur(l.start,l.end);fm+=dur(l.start,l.end)}});
 const hours=new Array(24).fill(0);st.forEach(l=>{if(!l.focus)return;let m=toMin(l.start);const d=dur(l.start,l.end);for(let i=0;i<d;i+=15){hours[Math.floor(((m+i)%1440)/60)]+=15*l.focus}});
 let best=-1,bs=0;for(let h=0;h<24;h++){const sc=hours[h]+hours[(h+1)%24]+hours[(h+2)%24];if(sc>bs){bs=sc;best=h}}
 const perDay=keys.map(k=>studyMin(logsOn(k)));
 const phoneDays=keys.filter(k=>k<=today()).map(phoneMin);
 const activeDays=Math.max(1,keys.filter(k=>k<=today()).length);
 return{ls,total,planned,bySub,byCat,tests,focus:fm?fs/fm:0,best,perDay,phoneAvg:phoneDays.length?phoneDays.reduce((a,b)=>a+b,0)/phoneDays.length:0,studyAvg:total/activeDays}}
function goalStreak(){const g=(+S.settings.studyGoal||0)*60;if(!g)return 0;let s=0,k=today();if(studyMin(logsOn(k))<g)k=addDays(k,-1);
 while(studyMin(logsOn(k))>=g&&s<3650){s++;k=addDays(k,-1)}return s}
function hStreak(id){let s=0,k=today();if(!(S.hdone[k]||{})[id])k=addDays(k,-1);while((S.hdone[k]||{})[id]){s++;k=addDays(k,-1)}return s}

/* ================= views ================= */
const myName=()=>isFa()?S.settings.name:(S.settings.nameEn||S.settings.name);
function greet(){const h=new Date().getHours();return t(h<12&&h>=5?'morning':h<16&&h>=12?'noon':h<20&&h>=16?'evening':'night')}
function konkurPill(){const k=S.settings.konkur;if(!k)return `<button class="g pill press" data-door="quotes" data-a="go" data-v="me">${t('setKonkur')}</button>`;
 const d=daysBetween(today(),k);return `<div class="g pill" data-door="quotes">${d>=0?n(d)+' '+t('toKonkur'):'✓'}</div>`}
function ring(v,max,col,label,sub){const p=max?clamp(v/max,0,1):0;const off=94.25*(1-p);
 return `<div class="g ring"><svg viewBox="0 0 36 36"><circle class="tr" cx="18" cy="18" r="15"/><circle class="pr" cx="18" cy="18" r="15" stroke="${col}" style="stroke-dashoffset:${anim?94.25:off}" data-o="${off}"/></svg><b>${label}</b><span>${sub}</span></div>`}
function vHome(){const k=today(),pl=[...plansOn(k)].sort((a,b)=>toMin(a.start)-toMin(b.start)),ls=logsOn(k),nm0=toMin(nowT());
 const inB=b=>{const s=toMin(b.start),e=toMin(b.end);return e>s?nm0>=s&&nm0<e:nm0>=s||nm0<e};
 const cur=pl.find(inB),nx=pl.find(b=>toMin(b.start)>nm0);
 let nowC='';
 if(cur){const d=dur(cur.start,cur.end),pass=dur(cur.start,nowT()),col=cur.color||catOf(cur.cat).c;
  nowC=`<div class="g card now"><div class="lab" style="color:${col}"><span class="dot"></span>${t('now')} · ${tf(cur.start)} ${t('to')} ${tf(cur.end)}</div>
  <h3>${esc(cur.title||nm(subOf(cur.sub))||nm(catOf(cur.cat)))}</h3><div class="mut sm">${nm(catOf(cur.cat))}${cur.sub?' · '+esc(nm(subOf(cur.sub))):''}${cur.note?' · '+esc(cur.note):''}</div>
  <div class="pbar"><i style="width:${pass/d*100}%;background:${col}"></i></div><div class="row sp mut xs b6"><span>${hmS(pass)} ${t('passed')}</span><span>${hmS(d-pass)} ${t('left')}</span></div>
  <div class="btns"><button class="btn p" data-a="logFrom" data-v="${cur.id}">${cur.done?'✓ ':''}${t('logIt')}</button><button class="btn" data-a="editPlan" data-v="${k}|${cur.id}">${t('details')}</button></div></div>`}
 else if(pl.length){nowC=`<div class="g card now"><div class="lab mut"><span class="dot"></span>${t('now')} · ${tf(nowT())} · ${t('free')}</div>${nx?`<h3>${t('next')}: ${esc(nx.title||nm(subOf(nx.sub))||nm(catOf(nx.cat)))}</h3><div class="mut sm">${tf(nx.start)} ${t('to')} ${tf(nx.end)}</div>`:''}</div>`}
 const sm=studyMin(ls),g=(+S.settings.studyGoal||0)*60,ph=phoneMin(k),pg=+S.settings.screenGoal||0,hd=S.habits.filter(h=>(S.hdone[k]||{})[h.id]).length;
 const d=S.days[k]||{};
 const banner=!d.saved&&nm0>=toMin(S.settings.reportTime)?`<div class="g banner press" data-a="report">${t('reportBanner')}</div>`:'';
 const tasks=S.tasks.filter(x=>!x.done&&(!x.due||x.due<=k));
 return `<div class="hd"><div data-door="feel"><div class="mut sm b6">${dLong(k)}</div><h1>${greet()}${myName()?(isFa()?'، ':', ')+esc(myName()):''}</h1></div>${konkurPill()}</div>
 ${banner}${nowC}
 <div class="g card"><div class="row sp"><b>${t('day24')}</b><span class="mut xs">${t('hold')}</span></div>
  <div class="mut xs b6" style="margin-top:8px">${t('planned')}</div>${tbar(pl,'plan',k,false,true)}
  <div class="mut xs b6" style="margin-top:8px">${t('actual')}</div>${tbar(ls,'log',k,true,true)}${ticks()}
  ${pl.length||ls.length?legendOf([...pl,...ls]):''}</div>
 <div class="rings">${ring(sm,g,'#5b5bf0',hmS(sm),`${t('study')} · ${t('ofGoal')} ${n(S.settings.studyGoal)}`)}${ring(ph,pg,ph>pg?'#ff453a':'#30c06f',hmS(ph),`${t('phone')} · ${n(pg)}`)}${ring(hd,S.habits.length,'#ff9f0a',`${n(hd)}/${n(S.habits.length)}`,t('habits'))}</div>
 <div class="sec">${t('todayPlan')}</div>
 <div class="g list">${pl.length?pl.map(b=>{const col=b.color||catOf(b.cat).c;return `<div class="it ${b===cur?'cur':''}"><div class="tm">${tf(b.start)}<br><span class="xs">${tf(b.end)}</span></div><div class="cl" style="background:${col}"></div>
  <div class="t grow press" data-a="logFrom" data-v="${b.id}"><b>${esc(b.title||nm(subOf(b.sub))||nm(catOf(b.cat)))}</b><span>${hm(dur(b.start,b.end))}${b.sub&&b.title?' · '+esc(nm(subOf(b.sub))):''}</span></div>
  <button class="ck ${b.done?'on':''}" data-a="ckBlock" data-v="${b.id}">${b.done?'✓':''}</button></div>`}).join(''):`<div class="empty">${t('noPlan')}</div>`}</div>
 <div class="sec">${t('habits')}</div>
 <div class="chips">${S.habits.map(h=>{const on=(S.hdone[k]||{})[h.id];return `<button class="chip ${on?'on':''}" data-a="hab" data-v="${h.id}">${on?'✓ ':''}${esc(nm(h))}</button>`}).join('')}</div>
 ${tasks.length?`<div class="sec">${t('tasks')}</div><div class="g list">${tasks.map(taskRow).join('')}</div>`:''}`}

function taskRow(x){const ov=!x.done&&x.due&&x.due<today();
 return `<div class="it"><button class="ck ${x.done?'on':''}" data-a="task" data-v="${x.id}">${x.done?'✓':''}</button><div class="t grow press" data-a="editTask" data-v="${x.id}"><b style="${x.done?'text-decoration:line-through;opacity:.5':''}">${x.prio?'<i class="cdot" style="background:#be123c"></i>':''}${esc(x.title)}</b><span style="${ov?'color:var(--bad)':''}">${x.due?dShort(x.due):''}${x.time?' · '+tf(x.time):''}${ov?' · '+t('overdue'):''}</span></div></div>`}

function blockRows(list,editA,kk){const bl=[...list].sort((a,b)=>toMin(a.start)-toMin(b.start));
 return bl.length?bl.map(b=>{const col=b.color||catOf(b.cat).c;return `<div class="it press" data-a="${editA}" data-v="${kk}|${b.id}"><div class="tm">${tf(b.start)}<br><span class="xs">${tf(b.end)}</span></div><div class="cl" style="background:${col}"></div><div class="t grow"><b>${esc(b.title||nm(subOf(b.sub))||nm(catOf(b.cat)))}</b><span>${nm(catOf(b.cat))} · ${hm(dur(b.start,b.end))}${b.sub&&b.title?' · '+esc(nm(subOf(b.sub))):''}</span></div></div>`}).join(''):`<div class="empty">—</div>`}
function dateNav(k,a){return `<div class="g card row sp" style="padding:10px"><button class="ib g flipx" data-a="${a}" data-v="-1">›</button><div style="text-align:center"><b>${k===today()?t('todayBtn'):dLong(k)}</b><div class="mut xs">${k===today()?dLong(k):`<span class="press" data-a="${a}" data-v="0" style="color:var(--acc)">${t('todayBtn')}</span>`}</div></div><button class="ib g flipx" data-a="${a}" data-v="1">‹</button></div>`}
function vPlan(){let body='';
 if(planSeg==='day'){const pl=plansOn(pDate);
  body=`${dateNav(pDate,'pnav')}<div class="g card">${tbar(pl,'plan',pDate,false,pDate===today())}${ticks()}${pl.length?legendOf(pl):''}</div>
  <div class="row" style="margin-bottom:12px"><button class="btn p grow" data-a="addPlan">${t('addBlock')}</button><button class="btn grow" data-a="fromWeekly">${t('fromWeekly')}</button></div>
  <div class="g list">${blockRows(pl,'editPlan',pDate)}</div>${pl.length?`<button class="btn del full" style="margin-top:12px" data-a="clearDay">${t('clearDay')}</button>`:''}`}
 if(planSeg==='week'){const list=S.weekly[wsel]=S.weekly[wsel]||[];const tot=list.filter(b=>isStudy(b.cat)).reduce((a,b)=>a+dur(b.start,b.end),0);
  body=`<div class="g card"><b>${t('weekly')}</b><div class="mut sm" style="margin-top:4px">${t('weeklyHint')}</div></div>
  <div class="chips" style="margin-bottom:12px;flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px">${WEEK.map(w=>`<button class="chip ${w==wsel?'on':''}" data-a="wsel" data-v="${w}">${wdn(w)}${(S.weekly[w]||[]).length?' ·':''}</button>`).join('')}</div>
  <div class="g card">${tbar(list,'week',wsel,false,false)}${ticks()}${tot?`<div class="mut sm" style="margin-top:6px">${t('study')}: ${hm(tot)}</div>`:''}</div>
  <div class="row" style="margin-bottom:12px"><button class="btn p grow" data-a="addWeek">${t('addBlock')}</button><button class="btn grow" data-a="copyWeekDay">${t('copyTo')}</button></div>
  <div class="g list">${blockRows(list,'editWeek',wsel)}</div>
  <button class="btn acc full" style="margin-top:12px" data-a="applyWeek">${t('applyWeek')}</button><div class="hint">${t('applyHint')}</div>`}
 if(planSeg==='habits'){const k=today();body=`<div class="g list">${S.habits.map(h=>{const on=(S.hdone[k]||{})[h.id];return `<div class="it"><button class="ck ${on?'on':''}" data-a="hab" data-v="${h.id}">${on?'✓':''}</button><div class="t grow press" data-a="editHabit" data-v="${h.id}"><b>${esc(nm(h))}</b><span>${n(hStreak(h.id))} ${t('streakD')}</span></div></div>`}).join('')||`<div class="empty">—</div>`}</div><button class="btn p full" style="margin-top:12px" data-a="addHabit">+ ${t('newHabit')}</button>`}
 if(planSeg==='tasks'){const open=S.tasks.filter(x=>!x.done).sort((a,b)=>(a.due||'9')<(b.due||'9')?-1:1),dn=S.tasks.filter(x=>x.done).slice(-20).reverse();
  body=`<button class="btn p full" style="margin-bottom:12px" data-a="addTask">+ ${t('newTask')}</button><div class="g list">${open.map(taskRow).join('')||`<div class="empty">${t('noTasks')}</div>`}</div>${dn.length?`<div class="sec">${t('doneList')}</div><div class="g list">${dn.map(taskRow).join('')}</div>`:''}`}
 return `<div class="hd"><h1>${t('plan')}</h1></div>${segc('plan',[['day',t('day')],['week',t('week')],['habits',t('habitsT')],['tasks',t('tasks')]],planSeg)}<div>${body}</div>`}

function chartHtml(keys,mode){let cols,labels;const g=(+S.settings.studyGoal||0)*60;
 if(mode==='all'&&keys.length>14){const wk=[];for(let i=Math.max(0,keys.length-84);i<keys.length;i+=7)wk.push(keys.slice(i,i+7));cols=wk.map(w=>({k:w,m:w.reduce((a,k)=>a+studyMin(logsOn(k)),0)}));labels=wk.map(w=>dShort(w[0]))}
 else{cols=keys.map(k=>({k:[k],m:studyMin(logsOn(k))}));labels=keys.map((k,i)=>keys.length>7?(i%5===0?tf(df(k,{day:'numeric'})):''):dWd(k))}
 const mx=Math.max(1,...cols.map(c=>c.m),cols[0]&&cols[0].k.length===1?g:0);
 const bars=cols.map((c,i)=>{const ls=S.logs.filter(l=>c.k.includes(l.date)&&isStudy(l.cat));const bs={};ls.forEach(l=>bs[l.sub||'_']=(bs[l.sub||'_']||0)+dur(l.start,l.end));
  return `<div class="c ${c.k.length===1&&g&&c.m>=g?'goal':''}" style="animation-delay:${i*.025}s;background:var(--fill)">${Object.entries(bs).map(([s,m])=>`<i style="height:${m/mx*100}%;background:${(subOf(s)||{c:'#888'}).c}"></i>`).join('')}</div>`}).join('');
 return `<div class="chart">${bars}</div><div class="days">${labels.map(l=>`<span>${l}</span>`).join('')}</div>`}
function vStats(){let body='';
 if(statSeg==='day'){const k=sDate,ls=[...logsOn(k)].sort((a,b)=>toMin(a.start)-toMin(b.start)),a=agg([k]),d=S.days[k]||{};
  body=`${dateNav(k,'snav')}
  <div class="g card big"><div class="mut sm b6">${t('totalStudy')}</div><div class="n">${bigHm(a.total)}</div>${a.planned?`<div class="up" style="color:${a.total>=a.planned?'var(--ok)':'var(--warn)'}">${n(a.total/a.planned*100)}${PC()} ${t('ofPlan')}</div>`:''}
  ${tbar(ls,'log',k,false,k===today())}${ticks()}${ls.length?legendOf(ls):''}</div>
  ${subTable(a)}
  <div class="sec">${t('logsOfDay')}</div>
  <div class="g list">${ls.length?ls.map(l=>{const c=catOf(l.cat),sc=scoreOf(l.tests);return `<div class="it press" data-a="editLog" data-v="${l.id}"><div class="tm">${tf(l.start)}<br><span class="xs">${tf(l.end)}</span></div><div class="cl" style="background:${(l.sub&&subOf(l.sub)?subOf(l.sub).c:c.c)}"></div><div class="t grow"><b>${esc(l.sub?nm(subOf(l.sub)):nm(c))}${l.topic?' · '+esc(l.topic):''}</b><span>${hm(dur(l.start,l.end))}${l.tests&&+l.tests.t?` · ${n(l.tests.t)} ${t('testsL')}`:''}${l.focus?' · '+fq(l.focus):''}</span></div>${sc!=null?`<span class="pc ${sc<40?'lo':''}">${n(sc)}${PC()}</span>`:''}</div>`}).join(''):`<div class="empty">${t('noLogs')}</div>`}</div>
  <div class="sec">${t('report')}</div>
  <div class="g card"><label class="fl">${t('screen')}</label><input class="fld" id="rs" type="number" inputmode="numeric" value="${esc(d.screen??'')}" placeholder="${t('mins')}">
  <label class="fl">${t('good')}</label><textarea class="fld" id="rg" rows="2">${esc(d.good)}</textarea>
  <label class="fl">${t('bad')}</label><textarea class="fld" id="rb" rows="2">${esc(d.bad)}</textarea>
  <label class="fl">${t('better')}</label><textarea class="fld" id="rf" rows="2">${esc(d.better)}</textarea>
  <div class="btns" style="margin-top:0"><button class="btn p" data-a="saveRep">${t('save')}</button><button class="btn" data-a="copyRep">${t('copyRep')}</button></div></div>`}
 else{const keys=rangeKeys(statSeg,statOff),a=agg(keys);let prev=null;
  if(statSeg!=='all'){const len=keys.length;const pk=keys.map(k=>addDays(k,-len));prev=agg(pk)}
  const delta=prev&&prev.total?((a.total-prev.total)/prev.total*100):null;
  const cats=Object.entries(a.byCat).sort((x,y)=>y[1]-x[1]),ct=cats.reduce((s,c)=>s+c[1],0);
  const bestD=keys.reduce((b,k)=>{const m=studyMin(logsOn(k));return m>b.m?{k,m}:b},{k:null,m:0});
  const sc=scoreOf(a.tests);
  body=`${statSeg!=='all'?`<div class="g card row sp" style="padding:10px"><button class="ib g flipx" data-a="soff" data-v="-1">›</button><b class="sm">${dShort(keys[0])} – ${dShort(keys[keys.length-1])}</b><button class="ib g flipx" data-a="soff" data-v="1" ${statOff>=0?'style="opacity:.3;pointer-events:none"':''}>‹</button></div>`:''}
  <div class="g card big"><div class="mut sm b6">${t('totalStudy')}</div><div class="n">${bigHm(a.total)}</div>
  <div class="row" style="flex-wrap:wrap;gap:4px 10px">${delta!=null?`<span class="${delta>=0?'up':'down'}">${delta>=0?'▲':'▼'} ${n(Math.abs(delta))}${PC()} ${t('vsPrev')}</span>`:''}${a.planned?`<span class="up" style="color:var(--acc)">${n(a.total/a.planned*100)}${PC()} ${t('ofPlan')}</span>`:''}</div>
  ${chartHtml(keys,statSeg)}</div>
  ${subTable(a)}
  ${cats.length?`<div class="g card"><b>${t('byCat')}</b><div class="stack" style="margin-top:10px">${cats.map(([c,m])=>`<i style="width:${m/ct*100}%;background:${catOf(c).c}"></i>`).join('')}</div><div class="legend">${cats.map(([c,m])=>`<span><i style="background:${catOf(c).c}"></i>${nm(catOf(c))} ${hmS(m)}</span>`).join('')}</div></div>`:''}
  <div class="mini">
   <div class="g"><b>${a.best>=0?tf(pad(a.best)+':00')+' – '+tf(pad((a.best+3)%24)+':00'):'—'}</b><span>${t('bestHour')}</span></div>
   <div class="g"><b>${n(a.tests.t)} ${isFa()?'تست':''}</b><span>${t('testsDone')}${sc!=null?' · '+t('avg')+' '+n(sc)+PC():''}</span></div>
   <div class="g"><b>${hmS(a.studyAvg)}</b><span>${t('avgStudy')}</span></div>
   <div class="g"><b>${hmS(a.phoneAvg)}</b><span>${t('avgPhone')}</span></div>
   <div class="g"><b>${n(goalStreak())}</b><span>${t('streak')}</span></div>
   <div class="g"><b>${a.focus?n(a.focus,1)+' / '+n(5):'—'}</b><span>${t('avgFocus')}</span></div>
   ${bestD.k?`<div class="g" style="grid-column:1/-1"><b>${dLong(bestD.k)} · ${hmS(bestD.m)}</b><span>${t('bestDay')}</span></div>`:''}
  </div>`}
 return `<div class="hd"><h1>${t('stats')}</h1></div>${segc('stat',[['day',t('day')],['week',t('week')],['month',t('month')],['all',t('all')]],statSeg)}<div>${body}</div>`}
function bigHm(m){m=Math.round(m);const h=Math.floor(m/60),mm=m%60;return `${n(h)} <small>${t('hours')}</small> ${n(mm)} <small>${t('mins')}</small>`}
function subTable(a){const rows=Object.entries(a.bySub).sort((x,y)=>y[1].m-x[1].m);if(!rows.length)return '';const mx=rows[0][1].m;
 return `<div class="g card" style="padding:8px 16px"><div class="mut sm b6" style="padding:6px 0 2px">${t('bySubject')}</div>${rows.map(([id,o])=>{const s=subOf(id)||{fa:'سایر',en:'Other',c:'#888'},sc=scoreOf(o);
 return `<div class="sr"><div class="nm">${esc(nm(s))}</div><div class="grow"><div class="pbar" style="margin:0"><i style="width:${o.m/mx*100}%;background:${s.c}"></i></div>${o.t?`<div class="mut xs" style="margin-top:3px">${n(o.t)} ${t('testsL')} · ${n(o.c)}✓ ${n(o.w)}✗</div>`:''}</div><div class="v">${hmS(o.m)}</div>${sc!=null?`<span class="pc ${sc<40?'lo':''}">${n(sc)}${PC()}</span>`:'<span class="pc" style="opacity:0">-</span>'}</div>`}).join('')}</div>`}

function vMe(){const s=S.settings;
 return `<div class="hd"><h1>${t('me')}</h1></div>
 <div class="g card" style="padding:4px 16px">
  <div class="set"><span>${t('name')}</span><input id="sName" value="${esc(isFa()?s.name:s.nameEn)}" data-chg="${isFa()?'name':'nameEn'}"></div>
  <div class="set"><span>${t('lang')}</span><div class="chips"><button class="chip ${isFa()?'on':''}" data-a="lang" data-v="fa">فارسی</button><button class="chip ${!isFa()?'on':''}" data-a="lang" data-v="en">English</button></div></div>
  <div class="set"><span>${t('theme')}</span><div class="chips">${['auto','light','dark'].map(x=>`<button class="chip ${S.theme===x?'on':''}" data-a="theme" data-v="${x}">${t('t'+x[0].toUpperCase()+x.slice(1))}</button>`).join('')}</div></div>
 </div>
 <div class="g card" style="padding:4px 16px">
  <div class="set"><span>${t('konkurDate')}${s.konkur?`<div class="mut xs">${df(s.konkur,{day:'numeric',month:'long',year:'numeric'})}</div>`:''}</span><input type="date" value="${esc(s.konkur)}" data-chg="konkur"></div>
  <div class="set"><span>${t('studyGoal')}</span><input type="number" inputmode="numeric" value="${esc(s.studyGoal)}" data-chg="studyGoal" style="max-width:80px"></div>
  <div class="set"><span>${t('screenGoal')}</span><input type="number" inputmode="numeric" value="${esc(s.screenGoal)}" data-chg="screenGoal" style="max-width:80px"></div>
  <div class="set"><span>${t('reportTime')}</span><input type="time" value="${esc(s.reportTime)}" data-chg="reportTime"></div>
 </div>
 <div class="sec">${t('subjects')}<button class="btn s" data-a="addSub">${t('addSub')}</button></div>
 <div class="g card"><div class="chips">${S.subs.map(x=>`<button class="chip press" data-a="editSub" data-v="${x.id}" style="box-shadow:inset 0 0 0 1.5px ${x.c}">${esc(nm(x))}</button>`).join('')}</div></div>
 <div class="sec">${t('backup')}</div>
 <div class="g card"><div class="mut sm" style="margin-bottom:10px">${t('backupHint')}</div><div class="row"><button class="btn grow" data-a="exp">${t('exp')}</button><button class="btn grow" data-a="imp">${t('imp')}</button></div></div>
 <div class="hint">${t('secret')}</div><div class="hint" style="font-family:Geist">Nazm 2.1</div>`}

function vFeel(){const ls=S.feel.filter(f=>f.date===fDate).sort((a,b)=>a.time<b.time?1:-1);
 const cnt={};ls.forEach(f=>f.emos.forEach(e=>cnt[e]=(cnt[e]||0)+1));const ce=Object.entries(cnt).sort((a,b)=>b[1]-a[1]);const gt=ce.reduce((x,c)=>x+c[1],0);
 const E=id=>EMOS.find(x=>x.id===id);
 return `<div class="hd"><button class="ib g back flipx" data-a="go" data-v="home">›</button><h1 style="font-size:24px">${t('feelRoom')}</h1><div style="width:42px"></div></div>
 <div class="door"><div class="orb"></div><div class="mut sm" style="margin-top:12px">${t('feelHint')}</div></div>
 <div class="g card"><b>${t('howFeel')}</b><div class="emos" style="margin-top:12px">${EMOS.map(e=>`<button class="emo ${fSel.includes(e.id)?'on':''}" style="--ec:${e.c}" data-a="emo" data-v="${e.id}"><i></i><span>${esc(nm(e))}</span></button>`).join('')}</div>
 <label class="fl" style="margin-top:14px">${t('intensity')}</label><div class="faces">${[1,2,3,4,5].map(i=>`<button class="${fLvl===i?'on':''}" data-a="flvl" data-v="${i}" style="font-size:16px;font-weight:800">${n(i)}</button>`).join('')}</div>
 <textarea class="fld" id="fnote" rows="2" placeholder="${t('note')}">${esc(fNote)}</textarea>
 <button class="btn p full" data-a="saveFeel">${t('feelSave')} · ${tf(nowT())}</button></div>
 ${dateNav(fDate,'fnav')}
 ${gt?`<div class="g card"><b>${t('mood')}</b><div class="stack" style="margin-top:10px;height:18px;border-radius:6px;gap:0">${ce.map(([e,c])=>`<i style="width:${c/gt*100}%;background:${E(e)?E(e).c:'#888'}"></i>`).join('')}</div>
 <div class="legend">${ce.slice(0,8).map(([e,c])=>E(e)?`<span><i style="background:${E(e).c}"></i>${esc(nm(E(e)))} ${c>1?'×'+n(c):''}</span>`:'').join('')}</div></div>`:''}
 <div class="sec">${t('feelDay')}</div>
 <div class="g list">${ls.length?ls.map(f=>`<div class="fe"><div class="tm">${tf(f.time)}</div><div class="grow"><div class="ftags">${f.emos.map(e=>E(e)?`<span style="--ec:${E(e).c}">${esc(nm(E(e)))}</span>`:'').join('')}</div><div class="mut xs b6" style="margin-top:6px">${t('intensity')} ${n(f.lvl)}/${n(5)}</div>${f.note?`<div class="sm" style="margin-top:3px">${esc(f.note)}</div>`:''}</div><button class="btn s del" data-a="delFeel" data-v="${f.id}">✕</button></div>`).join(''):`<div class="empty">${t('noFeel')}</div>`}</div>`}

function vQuotes(){const qs=S.quotes.filter(q=>!favOnly||q.fav);if(qIdx<0||qIdx>=S.quotes.length)qIdx=S.quotes.length?Math.floor(Math.random()*S.quotes.length):-1;const q=S.quotes[qIdx];
 return `<div class="hd"><button class="ib g back flipx" data-a="go" data-v="home">›</button><h1 style="font-size:24px">${t('quoteRoom')}</h1><div style="width:42px"></div></div>
 <div class="door"><div class="orb o2"></div><div class="mut sm" style="margin-top:6px">${t('quoteHint')}</div></div>
 ${q?`<div class="g qcard" id="qc"><p>«${esc(q.text)}»</p>${q.author?`<div class="au">— ${esc(q.author)}</div>`:''}</div><button class="btn full" style="margin-bottom:12px" data-a="nextQ">${t('another')}</button>`:''}
 <div class="g card"><textarea class="fld" id="qt" rows="3" placeholder="${t('writeQ')}"></textarea><input class="fld" id="qa" placeholder="${t('author')}"><button class="btn p full" data-a="addQ">${t('addQ')}</button></div>
 <div class="sec">${n(S.quotes.length)}<button class="chip ${favOnly?'on':''}" data-a="favOnly">★ ${t('favs')}</button></div>
 <div class="g list">${qs.length?qs.slice().reverse().map(x=>`<div class="q"><button class="btn s" data-a="favQ" data-v="${x.id}" style="color:${x.fav?'#ffcc00':'var(--mut)'}">★</button><p>${esc(x.text)}${x.author?`<span class="mut sm"> — ${esc(x.author)}</span>`:''}</p><button class="btn s del" data-a="delQ" data-v="${x.id}">✕</button></div>`).join(''):`<div class="empty">${t('noQ')}</div>`}</div>`}

/* ================= render ================= */
function applyTheme(){const th=S.theme==='auto'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):S.theme;document.documentElement.dataset.theme=th;
 document.documentElement.lang=S.lang;document.documentElement.dir=isFa()?'rtl':'ltr';const m=$('meta[name=theme-color]');if(m)m.content=th==='dark'?'#05050a':'#f2f2f7'}
function render(forceAnim){applyTheme();anim=forceAnim||view!==lastView;
 const V={home:vHome,plan:vPlan,stats:vStats,me:vMe,feel:vFeel,quotes:vQuotes}[view];
 const app=$('#app');app.innerHTML=`<div class="${anim?'view stag':''}">${V()}</div>`;
 app.classList.toggle('still',!anim);
 if(anim){window.scrollTo(0,0);requestAnimationFrame(()=>requestAnimationFrame(()=>$$('.pr').forEach(c=>c.style.strokeDashoffset=c.dataset.o)))}
 lastView=view;
 const tabs=[['home'],['plan'],['plus'],['stats'],['me']];
 $('#tab').innerHTML=tabs.map(([k])=>k==='plus'?`<button data-a="log" aria-label="+"><div class="plus">${ICON.plus}</div></button>`:`<button class="${view===k?'on':''}" data-a="go" data-v="${k}">${ICON[k]}<span>${t(k)}</span></button>`).join('');
 $('#tab').classList.toggle('hide',view==='feel'||view==='quotes')}

/* ================= sheet ================= */
const timeBox=(id,label,val)=>`<label class="timebox"><span class="fl" style="margin:0">${label}</span><b class="tv" id="${id}v">${tf(val)}</b><input type="time" id="${id}" value="${val}" class="hidtime"></label>`;
const syncTV=()=>$$('.hidtime').forEach(i=>{const v=$('#'+i.id+'v');if(v)v.textContent=tf(i.value||'--:--')});
let sheetOpen=false,sheetDone=null;
function openSheet(html,mount){sheetOpen=true;const sc=$('#scrim'),sh=$('#sheet');sh.innerHTML=`<div class="grab"></div>${html}`;sc.style.display='block';sh.style.display='block';
 requestAnimationFrame(()=>{sc.classList.add('open');sh.classList.add('open')});mount&&mount(sh)}
function closeSheet(){if(!sheetOpen)return;sheetOpen=false;const sc=$('#scrim'),sh=$('#sheet');sc.classList.remove('open');sh.classList.remove('open');
 setTimeout(()=>{if(!sheetOpen){sc.style.display='none';sh.style.display='none';sh.innerHTML=''}},450)}
const catChips=(cur,name='cat')=>`<div class="chips" style="margin-bottom:14px">${S.cats.map(c=>`<button type="button" class="chip ${c.id===cur?'on':''}" data-pick="${name}" data-v="${c.id}"><i class="cdot" style="background:${c.c}"></i>${nm(c)}</button>`).join('')}</div>`;
const subChips=cur=>`<div class="chips" style="margin-bottom:14px">${S.subs.map(s=>`<button type="button" class="chip ${s.id===cur?'on':''}" data-pick="sub" data-v="${s.id}" style="box-shadow:inset 0 0 0 1.5px ${s.c}">${esc(nm(s))}</button>`).join('')}</div>`;
function bindPicks(sh,st,onChange){sh.addEventListener('click',e=>{const p=e.target.closest('[data-pick]');if(!p)return;const k=p.dataset.pick,v=p.dataset.v;st[k]=st[k]===v&&k==='sub'?'':v;
 sh.querySelectorAll(`[data-pick="${k}"]`).forEach(x=>x.classList.toggle('on',x.dataset.v===st[k]));buzz(8);onChange&&onChange(k)})}

function blockSheet(list,b,afterSave){const isNew=!b;const st=b?{...b}:{start:fromMin(Math.ceil(toMin(nowT())/30)*30),end:fromMin(Math.ceil(toMin(nowT())/30)*30+60),cat:'study',sub:'',title:'',note:'',color:''};
 openSheet(`<h3>${t(isNew?'newBlock':'editBlock')}<button class="ib" data-x style="background:var(--fill)">✕</button></h3>
 <div class="two">${timeBox('bs',t('start'),st.start)}${timeBox('be',t('end'),st.end)}</div>
 <div class="dur" id="bd"></div>
 <input class="fld" id="bt" placeholder="${t('title')}" value="${esc(st.title)}">
 <span class="fl">${t('cat')}</span>${catChips(st.cat)}
 <div id="bsubw"><span class="fl">${t('subject')}</span>${subChips(st.sub)}</div>
 <span class="fl">${t('color')}</span><div class="colors">${PALETTE.map(c=>`<button type="button" data-pick="color" data-v="${c}" class="${(st.color||catOf(st.cat).c)===c?'on':''}" style="background:${c}"></button>`).join('')}</div>
 <input class="fld" id="bn" placeholder="${t('note')}" value="${esc(st.note)}">
 <div class="btns"><button class="btn p" id="bsave">${t('save')}</button>${isNew?'':`<button class="btn del" id="bdel">${t('del')}</button>`}</div>`,sh=>{
  const upd=()=>{syncTV();$('#bd').textContent='⏱ '+hm(dur($('#bs').value,$('#be').value));$('#bsubw').style.display=isStudy(st.cat)?'':'none'};
  upd();$('#bs').oninput=upd;$('#be').oninput=upd;
  bindPicks(sh,st,k=>{if(k==='cat'&&!b?.color){st.color='';sh.querySelectorAll('[data-pick=color]').forEach(x=>x.classList.toggle('on',x.dataset.v===catOf(st.cat).c))}upd()});
  sh.querySelector('[data-x]').onclick=closeSheet;
  $('#bsave').onclick=()=>{st.start=$('#bs').value;st.end=$('#be').value;if(!st.start||!st.end||st.start===st.end){toast(t('endAfter'));return}
   st.title=$('#bt').value.trim();st.note=$('#bn').value.trim();if(!isStudy(st.cat))st.sub='';if(!st.color)st.color=catOf(st.cat).c;
   if(isNew)list.push({id:uid(),done:false,...st});else Object.assign(b,st);save();closeSheet();buzz();render();afterSave&&afterSave()};
  if(!isNew)$('#bdel').onclick=()=>{const i=list.indexOf(b);if(i>-1)list.splice(i,1);save();closeSheet();render()}})}

function logSheet(l,fromBlock){const isNew=!l;let st;
 if(l)st=JSON.parse(JSON.stringify(l));
 else if(fromBlock)st={date:today(),start:fromBlock.start,end:fromBlock.end,cat:fromBlock.cat,sub:fromBlock.sub||'',topic:fromBlock.title||'',tests:{t:'',c:'',w:''},focus:0,note:'',block:fromBlock.id};
 else{const e=toMin(nowT());st={date:view==='stats'&&statSeg==='day'?sDate:today(),start:fromMin(e-60),end:fromMin(e),cat:'study',sub:'',topic:'',tests:{t:'',c:'',w:''},focus:0,note:''}}
 st.tests=st.tests||{t:'',c:'',w:''};
 openSheet(`<h3>${t('logTitle')}<button class="ib" data-x style="background:var(--fill)">✕</button></h3>
 ${catChips(st.cat)}
 <div id="lsw"><span class="fl">${t('subject')}</span>${subChips(st.sub)}</div>
 <input class="fld" id="lt" placeholder="${t('topic')}" value="${esc(st.topic)}">
 <div class="two">${timeBox('ls',t('start'),st.start)}${timeBox('le',t('end'),st.end)}</div>
 <div class="dur" id="ld"></div>
 <div id="ltw"><span class="fl">${t('testsL')}</span>
 <div class="tests"><label><input id="t1" type="number" inputmode="numeric" value="${esc(st.tests.t)}"><span>${t('total')}</span></label><label><input id="t2" type="number" inputmode="numeric" value="${esc(st.tests.c)}" style="color:var(--ok)"><span>${t('correct')}</span></label><label><input id="t3" type="number" inputmode="numeric" value="${esc(st.tests.w)}" style="color:var(--bad)"><span>${t('wrong')}</span></label><label><input id="t4" disabled><span>${t('blank')}</span></label></div>
 <div class="dur okc" id="lp" style="display:none"></div></div>
 <span class="fl">${t('focusQ')}</span><div class="faces">${[1,2,3,4,5].map(i=>`<button type="button" data-pick="focus" data-v="${i}" class="${st.focus==i?'on':''}" style="font-size:16px;font-weight:800">${n(i)}</button>`).join('')}</div>
 <textarea class="fld" id="ln" rows="2" placeholder="${t('note')}">${esc(st.note)}</textarea>
 <div class="btns"><button class="btn p" id="lsave">${t('save')}</button>${isNew?'':`<button class="btn del" id="ldel">${t('del')}</button>`}</div>`,sh=>{
  const upd=()=>{syncTV();$('#ld').textContent='⏱ '+t('auto')+': '+hm(dur($('#ls').value,$('#le').value));const sd=isStudy(st.cat);$('#lsw').style.display=sd?'':'none';$('#ltw').style.display=sd?'':'none';
   const T1=+$('#t1').value||0,C=+$('#t2').value||0,W=+$('#t3').value||0;$('#t4').value=T1?tf(Math.max(0,T1-C-W)):'';
   const sc=scoreOf({t:T1,c:C,w:W});const lp=$('#lp');if(sc!=null){lp.style.display='';lp.textContent=`${t('pct')}: ${n(sc)}${PC()}`;lp.className='dur '+(sc>=40?'okc':'')}else lp.style.display='none'};
  upd();['ls','le','t1','t2','t3'].forEach(i=>$('#'+i).oninput=upd);
  bindPicks(sh,st,k=>{if(k==='focus')st.focus=+st.focus;upd()});
  sh.querySelector('[data-x]').onclick=closeSheet;
  $('#lsave').onclick=()=>{st.start=$('#ls').value;st.end=$('#le').value;if(!st.start||!st.end||st.start===st.end){toast(t('endAfter'));return}
   st.topic=$('#lt').value.trim();st.note=$('#ln').value.trim();st.focus=+st.focus||0;
   if(isStudy(st.cat))st.tests={t:$('#t1').value,c:$('#t2').value,w:$('#t3').value};else{st.tests=null;st.sub=''}
   if(isNew){S.logs.push({id:uid(),...st});if(fromBlock)fromBlock.done=true}else Object.assign(l,st);
   save();closeSheet();buzz(18);toast(t('saved'));render()};
  if(!isNew)$('#ldel').onclick=()=>{S.logs=S.logs.filter(x=>x!==l);save();closeSheet();render()}})}

function simpleSheet(title,fields,vals,onSave,onDel){openSheet(`<h3>${title}<button class="ib" data-x style="background:var(--fill)">✕</button></h3>${fields.map(f=>`<label class="fl">${f.l}</label>${f.type==='check'?`<div class="chips" style="margin-bottom:12px"><button type="button" class="chip ${vals[f.k]?'on':''}" data-tg="${f.k}">${f.l}</button></div>`:f.type==='colors'?`<div class="colors">${PALETTE.map(c=>`<button type="button" data-pick="${f.k}" data-v="${c}" class="${vals[f.k]===c?'on':''}" style="background:${c}"></button>`).join('')}</div>`:`<input class="fld" data-f="${f.k}" type="${f.type||'text'}" value="${esc(vals[f.k]??'')}">`}`).join('')}
 <div class="btns"><button class="btn p" id="ssave">${t('save')}</button>${onDel?`<button class="btn del" id="sdel">${t('del')}</button>`:''}</div>`,sh=>{
  const st={...vals};bindPicks(sh,st);sh.querySelectorAll('[data-tg]').forEach(b=>b.onclick=()=>{st[b.dataset.tg]=!st[b.dataset.tg];b.classList.toggle('on')});
  sh.querySelector('[data-x]').onclick=closeSheet;
  $('#ssave').onclick=()=>{sh.querySelectorAll('[data-f]').forEach(i=>st[i.dataset.f]=i.value.trim());if(fields[0].req&&!st[fields[0].k])return;onSave(st);save();closeSheet();render()};
  if(onDel)$('#sdel').onclick=()=>{onDel();save();closeSheet();render()}})}

/* ================= report ================= */
function reportText(k){const a=agg([k]),d=S.days[k]||{},ls=logsOn(k).sort((x,y)=>toMin(x.start)-toMin(y.start));const sc=scoreOf(a.tests);
 let s=`${t('report')} · ${dLong(k)}\n\n${t('totalStudy')}: ${hm(a.total)}${a.planned?` (${n(a.total/a.planned*100)}${PC()} ${t('ofPlan')})`:''}\n`;
 Object.entries(a.bySub).forEach(([id,o])=>{const x=scoreOf(o);s+=`• ${nm(subOf(id)||{fa:'سایر',en:'Other'})}: ${hm(o.m)}${o.t?` · ${n(o.t)} ${t('testsL')}`:''}${x!=null?` · ${n(x)}${PC()}`:''}\n`});
 if(a.tests.t)s+=`${t('testsL')}: ${n(a.tests.t)} ${t('testsL')}${sc!=null?` · ${n(sc)}${PC()}`:''}\n`;
 s+=`${t('phone')}: ${hm(phoneMin(k))}\n${t('habits')}: ${n(S.habits.filter(h=>(S.hdone[k]||{})[h.id]).length)}/${n(S.habits.length)}\n${t('tasks')}: ${n(S.tasks.filter(x=>x.doneDate===k).length)}\n`;
 if(ls.length){s+=`\n`;ls.forEach(l=>s+=`${tf(l.start)}–${tf(l.end)} ${nm(catOf(l.cat))}${l.sub?' · '+nm(subOf(l.sub)):''}${l.topic?' · '+l.topic:''}\n`)}
 if(d.good)s+=`\n+ ${d.good}`;if(d.bad)s+=`\n− ${d.bad}`;if(d.better)s+=`\n→ ${d.better}`;return s}
function grabRep(){const k=sDate;const d=S.days[k]=S.days[k]||{};d.screen=$('#rs').value;d.good=$('#rg').value.trim();d.bad=$('#rb').value.trim();d.better=$('#rf').value.trim();d.saved=Date.now()}

/* ================= actions ================= */
const findPlan=(k,id)=>(S.plans[k]||[]).find(b=>b.id===id);
const A={
 go:v=>{view=v},
 log:()=>{logSheet();return 'x'},
 seg:v=>{const[n0,val]=v.split('|');const el=document.querySelector(`[data-seg="${n0}"]`);
  if(el){const bs=[...el.querySelectorAll('button')],i=bs.findIndex(b=>b.dataset.v===v),w=100/bs.length,th=el.querySelector('.thumb');th.style.insetInlineStart=`calc(4px + ${i*w}% - ${i*8/bs.length}px)`;bs.forEach(b=>b.classList.toggle('on',b.dataset.v===v))}
  setTimeout(()=>{if(n0==='plan')planSeg=val;else{statSeg=val;statOff=0}anim=true;render(true)},230);buzz(6);return 'x'},
 pnav:v=>{pDate=+v===0?today():addDays(pDate,+v)},
 snav:v=>{sDate=+v===0?today():addDays(sDate,+v)},
 fnav:v=>{fDate=+v===0?today():addDays(fDate,+v)},
 soff:v=>{statOff=Math.min(0,statOff+ +v)},
 addPlan:()=>{blockSheet(S.plans[pDate]=S.plans[pDate]||[]);return 'x'},
 editPlan:v=>{const[k,id]=v.split('|');blockSheet(S.plans[k],findPlan(k,id));return 'x'},
 fromWeekly:()=>{const w=S.weekly[parseKey(pDate).getDay()]||[];if(!w.length){toast(t('noW'));return 'x'}const l=S.plans[pDate]=S.plans[pDate]||[];w.forEach(b=>l.push({...b,id:uid(),done:false}));toast(t('saved'))},
 clearDay:()=>{if(confirm(t('sure')))S.plans[pDate]=[]},
 wsel:v=>{wsel=+v},
 addWeek:()=>{blockSheet(S.weekly[wsel]);return 'x'},
 editWeek:v=>{const[w,id]=v.split('|');blockSheet(S.weekly[w],S.weekly[w].find(b=>b.id===id));return 'x'},
 copyWeekDay:()=>{openSheet(`<h3>${t('copyTo')}</h3><div class="chips">${WEEK.filter(w=>w!=wsel).map(w=>`<button class="chip" data-cw="${w}">${wdn(w)}</button>`).join('')}</div>`,sh=>sh.querySelectorAll('[data-cw]').forEach(b=>b.onclick=()=>{S.weekly[b.dataset.cw]=(S.weekly[wsel]||[]).map(x=>({...x,id:uid()}));save();closeSheet();toast(t('copied'))}));return 'x'},
 applyWeek:()=>{const tk=today(),o=(parseKey(tk).getDay()+1)%7,s0=addDays(tk,-o);let c=0;WEEK.forEach((w,i)=>{const k=addDays(s0,i);if(!(S.plans[k]||[]).length&&(S.weekly[w]||[]).length){S.plans[k]=S.weekly[w].map(b=>({...b,id:uid(),done:false}));c++}});toast(`${n(c)} ${t('applied')}`)},
 logFrom:v=>{const b=findPlan(today(),v);if(b)logSheet(null,b);return 'x'},
 ckBlock:v=>{const b=findPlan(today(),v);if(!b)return 'x';if(b.done){b.done=false}else{logSheet(null,b);return 'x'}},
 hab:v=>{const k=today();const d=S.hdone[k]=S.hdone[k]||{};d[v]=!d[v];buzz(d[v]?14:6)},
 addHabit:()=>{simpleSheet(t('newHabit'),[{k:'name',l:t('title'),req:1}],{},o=>S.habits.push({id:uid(),fa:o.name,en:o.name}));return 'x'},
 editHabit:v=>{const h=S.habits.find(x=>x.id===v);simpleSheet(t('habitsT'),[{k:'name',l:t('title'),req:1}],{name:nm(h)},o=>{h.fa=h.en=o.name},()=>S.habits=S.habits.filter(x=>x!==h));return 'x'},
 addTask:()=>{simpleSheet(t('newTask'),[{k:'title',l:t('title'),req:1},{k:'due',l:t('date'),type:'date'},{k:'time',l:t('time'),type:'time'},{k:'prio',l:t('prio'),type:'check'}],{due:today()},o=>S.tasks.push({id:uid(),done:false,...o}));return 'x'},
 editTask:v=>{const x=S.tasks.find(y=>y.id===v);simpleSheet(t('newTask'),[{k:'title',l:t('title'),req:1},{k:'due',l:t('date'),type:'date'},{k:'time',l:t('time'),type:'time'},{k:'prio',l:t('prio'),type:'check'}],x,o=>Object.assign(x,o),()=>S.tasks=S.tasks.filter(y=>y!==x));return 'x'},
 task:v=>{const x=S.tasks.find(y=>y.id===v);x.done=!x.done;x.doneDate=x.done?today():null;buzz()},
 editLog:v=>{logSheet(S.logs.find(l=>l.id===v));return 'x'},
 report:()=>{view='stats';statSeg='day';sDate=today()},
 saveRep:()=>{grabRep();toast(t('saved'))},
 copyRep:()=>{grabRep();save();copy(reportText(sDate));return 'x'},
 lang:v=>{S.lang=v},theme:v=>{S.theme=v},
 addSub:()=>{simpleSheet(t('addSub'),[{k:'name',l:t('subName'),req:1},{k:'c',l:t('color'),type:'colors'}],{c:PALETTE[S.subs.length%PALETTE.length]},o=>S.subs.push({id:uid(),fa:o.name,en:o.name,c:o.c}));return 'x'},
 editSub:v=>{const s=S.subs.find(x=>x.id===v);simpleSheet(t('subjects'),[{k:'name',l:t('subName'),req:1},{k:'c',l:t('color'),type:'colors'}],{name:nm(s),c:s.c},o=>{if(isFa())s.fa=o.name;else s.en=o.name;s.c=o.c},()=>S.subs=S.subs.filter(x=>x!==s));return 'x'},
 exp:()=>{copy(JSON.stringify(S));return 'x'},
 imp:()=>{const x=prompt(t('impAsk'));if(!x)return 'x';try{const o=JSON.parse(x);if(!o.v)throw 0;S=o;toast(t('impOk'))}catch(e){toast(t('impBad'));return 'x'}},
 emo:(v,el)=>{fSel=fSel.includes(v)?fSel.filter(x=>x!==v):[...fSel,v];el.classList.toggle('on');buzz(8);return 'x'},
 flvl:(v,el)=>{fLvl=+v;el.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===el));buzz(6);return 'x'},
 saveFeel:()=>{if(!fSel.length){toast(t('pickFeel'));return 'x'}S.feel.push({id:uid(),date:today(),time:nowT(),emos:fSel,lvl:fLvl,note:($('#fnote').value||'').trim()});fSel=[];fLvl=3;fNote='';fDate=today();buzz(20);toast(t('saved'))},
 delFeel:v=>{S.feel=S.feel.filter(f=>f.id!==v)},
 nextQ:()=>{if(S.quotes.length>1){let i;do{i=Math.floor(Math.random()*S.quotes.length)}while(i===qIdx);qIdx=i}const c=$('#qc');if(c){c.style.animation='none';c.offsetHeight;c.style.animation=''}
  const q=S.quotes[qIdx];if(c&&q){c.innerHTML=`<p>«${esc(q.text)}»</p>${q.author?`<div class="au">— ${esc(q.author)}</div>`:''}`}buzz(8);return 'x'},
 addQ:()=>{const x=$('#qt').value.trim();if(!x)return 'x';S.quotes.push({id:uid(),text:x,author:$('#qa').value.trim(),fav:false,at:Date.now()});qIdx=S.quotes.length-1;buzz(14);toast(t('saved'))},
 favQ:v=>{const q=S.quotes.find(x=>x.id===v);q.fav=!q.fav},
 delQ:v=>{if(!confirm(t('sure')))return 'x';S.quotes=S.quotes.filter(x=>x.id!==v);qIdx=-1},
 favOnly:()=>{favOnly=!favOnly}
};

/* ================= events ================= */
let suppress=false;
document.addEventListener('click',e=>{if(suppress){suppress=false;e.preventDefault();e.stopPropagation();return}
 const el=e.target.closest('[data-a]');if(!el||el.closest('#sheet'))return;const f=A[el.dataset.a];if(!f)return;
 const r=f(el.dataset.v,el);if(r==='x'){save();return}save();render()},true);
document.addEventListener('input',e=>{if(e.target.id==='fnote')fNote=e.target.value});
document.addEventListener('change',e=>{const k=e.target.dataset.chg;if(!k)return;const v=e.target.value;S.settings[k]=['studyGoal','screenGoal'].includes(k)?(+v||0):v;save();if(k==='konkur'||k==='name'||k==='nameEn')render()});
$('#scrim').addEventListener('click',closeSheet);

/* press & hold: focus a segment (blur page) + secret doors */
let holdT=null,holdEl=null,sx=0,sy=0,focus=null,suppress2=false;
function segInfo(v){const[kind,k,id]=v.split('|');let b;
 if(kind==='plan')b=findPlan(k,id);else if(kind==='week')b=(S.weekly[k]||[]).find(x=>x.id===id);else b=S.logs.find(x=>x.id===id);if(!b)return null;
 const c=catOf(b.cat),col=b.color||(b.sub&&subOf(b.sub)?subOf(b.sub).c:c.c);
 const ttl=kind==='log'?(b.sub?nm(subOf(b.sub)):nm(c))+(b.topic?' · '+b.topic:''):(b.title||nm(subOf(b.sub))||nm(c));
 return{col,html:`<div class="row" style="gap:7px;margin-bottom:6px"><i class="cdot" style="background:${col};width:10px;height:10px"></i><span class="mut xs b6">${nm(c)}${b.sub&&kind!=='log'?' · '+esc(nm(subOf(b.sub))):''}</span></div><b>${esc(ttl)}</b><div class="ftime">${tf(b.start)} – ${tf(b.end)}</div><div class="mut sm">${hm(dur(b.start,b.end))}</div>${b.note?`<div class="sm" style="margin-top:6px">${esc(b.note)}</div>`:''}${kind==='log'&&b.tests&&+b.tests.t?`<div class="sm b6" style="margin-top:6px">${n(b.tests.t)} ${t('testsL')} · ${n(scoreOf(b.tests))}${PC()}</div>`:''}${kind==='log'&&b.focus?`<div style="margin-top:6px">${fq(b.focus)}</div>`:''}`}}
function openFocus(seg){const bar=seg.parentNode,r=bar.getBoundingClientRect();
 const ov=document.createElement('div');ov.className='fov';ov.innerHTML=`<div class="fbar" style="left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px"></div><div class="fpop"></div><div class="fcard g"></div>`;
 document.body.appendChild(ov);const fb=ov.querySelector('.fbar');fb.innerHTML=bar.innerHTML;fb.className='fbar '+bar.className;
 focus={ov,bar,segs:[...bar.querySelectorAll('.seg')],cur:null};requestAnimationFrame(()=>ov.classList.add('on'));buzz(12);selectFocus(seg)}
function selectFocus(seg){if(!focus||focus.cur===seg)return;const info=segInfo(seg.dataset.v);if(!info)return;focus.cur=seg;
 const i=focus.segs.indexOf(seg);focus.ov.querySelectorAll('.fbar .seg').forEach((x,j)=>x.classList.toggle('dim',j!==i));
 const sr=seg.getBoundingClientRect(),pop=focus.ov.querySelector('.fpop'),card=focus.ov.querySelector('.fcard');
 const w=Math.max(sr.width,26),cx=sr.left+sr.width/2,h=sr.height+22;
 pop.style.cssText=`left:${clamp(cx-w/2,6,innerWidth-w-6)}px;top:${sr.top-11}px;width:${w}px;height:${h}px;background:${info.col};box-shadow:0 14px 40px ${info.col}88`;
 pop.classList.remove('in');void pop.offsetWidth;pop.classList.add('in');
 card.innerHTML=info.html;const cw=Math.min(250,innerWidth-24);card.style.width=cw+'px';const ch=card.offsetHeight;
 let top=sr.top-ch-26;if(top<12)top=sr.bottom+24;card.style.left=clamp(cx-cw/2,12,innerWidth-cw-12)+'px';card.style.top=top+'px';
 card.classList.remove('in');void card.offsetWidth;card.classList.add('in');buzz(6)}
function closeFocus(){if(!focus)return;const ov=focus.ov;focus=null;ov.classList.remove('on');ov.classList.add('off');setTimeout(()=>ov.remove(),320)}
document.addEventListener('pointerdown',e=>{const seg=e.target.closest('[data-hold]'),door=e.target.closest('[data-door]');if(!seg&&!door)return;sx=e.clientX;sy=e.clientY;
 if(seg){holdEl=seg;holdT=setTimeout(()=>{holdT=null;suppress=true;openFocus(seg)},300)}
 else{holdEl=door;door.style.transition='transform .6s var(--ease)';door.style.transform='scale(.97)';holdT=setTimeout(()=>{holdT=null;door.style.transform='';buzz(35);suppress=true;view=door.dataset.door;render(true)},700)}});
document.addEventListener('pointermove',e=>{if(focus){const x=e.clientX;const hit=focus.segs.find(sg=>{const r=sg.getBoundingClientRect();return x>=r.left&&x<=r.right});if(hit)selectFocus(hit);e.preventDefault();return}
 if(holdT&&Math.hypot(e.clientX-sx,e.clientY-sy)>10){clearTimeout(holdT);holdT=null;if(holdEl)holdEl.style.transform=''}},{passive:false});
const endHold=()=>{if(holdT){clearTimeout(holdT);holdT=null}if(holdEl&&holdEl.dataset.door)holdEl.style.transform='';closeFocus();holdEl=null;setTimeout(()=>suppress=false,350)};
['pointerup','pointercancel'].forEach(ev=>document.addEventListener(ev,endHold));
document.addEventListener('touchmove',e=>{if(focus)e.preventDefault()},{passive:false});
document.addEventListener('contextmenu',e=>{if(e.target.closest('[data-hold],[data-door]'))e.preventDefault()});

/* android back */
try{const App=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.App;
 if(App)App.addListener('backButton',()=>{if(sheetOpen)closeSheet();else if(view!=='home'){view='home';render()}else App.exitApp()})}catch(e){}

matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(S.theme==='auto')applyTheme()});
setInterval(()=>{if(view==='home'&&!sheetOpen&&!focus&&document.visibilityState==='visible')render()},30000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&!sheetOpen)render()});
render(true);
