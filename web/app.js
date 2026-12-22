'use strict';
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s)), root=$('#app'),modal=$('#modal');
const esc=s=>String(s??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
function icon(name,n=18,fill=false){return `<svg aria-hidden="true" width="${n}" height="${n}" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">${ICONS[name]||''}</svg>`}
const btn=(id,label,ic='',cls='',attr='')=>`<button data-do="${id}" class="btn ${cls}" ${attr}>${ic?icon(ic,17):''}${label}</button>`;
const ib=(id,ic,tip,cls='',n=19,fill=false)=>`<button data-do="${id}" class="icon ${cls}" title="${tip}" aria-label="${tip}">${icon(ic,n,fill)}</button>`;
const sum=(xs,fn)=>xs.reduce((n,x)=>n+fn(x),0),now=()=>Date.now(),allYears=Object.keys(PAPERS).map(Number).sort((a,b)=>year(b)-year(a)||a-b);
function year(y){return y%10000}
const second=y=>y>10000,rounded=n=>Math.round(n*100)/100;
const library=()=>allYears.filter(y=>y<2010||second(y)===(db.prefs.subject===2));
const labelYear=y=>year(y)+' 年'+course(y);
const edition=y=>[year(y)===2027?'回忆版':y>=1986&&y<=2004?'节选':'',Study.has(y)?'精读':''].filter(Boolean).join(' · ');
function courseSwitch(mode=''){
 return `<div class="subjects" role="group" aria-label="考试科目">${[1,2].map(k=>`<button type="button" data-do="subject:${k}:${mode}" aria-pressed="${k===(db.prefs.subject===2?2:1)}">英语${k===1?'一':'二'}</button>`).join('')}</div>`
}
function warning(y){
 if(y===2027)return '回忆版 · 第 24 题的参考答案有分歧，可作答，不计分。';
 if(y===12027)return '回忆版 · 题面及答案供练习参考。';
 if(y>=1986&&y<=2004)return `节选 · 按现有卷面合计 ${total(y)} 分。`+(y===1987?'阅读 15 题按 10 分等比例折算。':'');
 if(y<1986)return '早期卷 · 填写、改正与翻译类题目交卷后对照原答案自评。';
 return ''
}
const title=y=>y>=2010?'考研'+course(y):'考研英语',course=y=>second(y)?'英语（二）':y>=2010?'英语（一）':'统考英语',total=y=>max(flat(y));
const groups={cloze:'完形填空',read:'阅读理解',new:'新题型',trans:'英译汉',short:'小作文',essay:'大作文',grammar:'语法与词汇',error:'辨错',vocab:'词汇辨析',blank:'填空与改正',cne:'汉译英'};
const name=s=>s.label||groups[s.type]+(s.index?' '+s.index:''), range=s=>s.qs[0].n+(s.qs.length>1?'–'+s.qs.at(-1).n:''), max=qs=>rounded(sum(qs,q=>q.pt));
const pool=y=>PAPERS[y].sections,flat=y=>pool(y).flatMap(s=>s.qs),qcount=y=>flat(y).length;
const ABC='ABCDEFGH',key='yanmo.plain.1',emptyDB=()=>({records:[],pins:[],prefs:{size:19,dark:false,list:false}});
let db=emptyDB(),storageOK=true;
try{db=JSON.parse(localStorage.getItem(key))||db}catch{storageOK=false}
let years=library();
let filter='全部',asc=false,page=1,route='',r=null,focusN=1,last=0,wrongYear=0,wrongKind='',mobileSide='text';
function save(){
 try{localStorage.setItem(key,JSON.stringify(db));storageOK=true}
 catch{storageOK=false;toast('本地存储空间不足或不可用，请导出备份。')}
}
function preferences(){
 document.querySelector('meta[name="theme-color"]').content=db.prefs.dark?'#211d23':'#c8161e';
 document.documentElement.classList.toggle('dark',db.prefs.dark);document.documentElement.style.setProperty('--reading',db.prefs.size+'px')}
preferences();
function toast(s){let n=$('#notice');n.textContent=s;n.classList.add('show');clearTimeout(last);last=setTimeout(()=>n.classList.remove('show'),2800)}
function pop(title,html,wide=false,locked=false){
 modal.className=wide?'wide':'';modal.innerHTML=`<div class="mhead row spread"><h3>${title}</h3>${locked?'':ib('close','x','关闭')}</div><div class="mbody">${html}</div>`;
 modal.oncancel=e=>{if(locked)e.preventDefault()};modal.onclick=e=>{if(!locked&&e.target===modal&&!(modal.getBoundingClientRect().left<=e.clientX&&e.clientX<=modal.getBoundingClientRect().right&&modal.getBoundingClientRect().top<=e.clientY&&e.clientY<=modal.getBoundingClientRect().bottom))modal.close()};
 if(!modal.open)modal.showModal();modal.scrollTop=0;
}
function go(h){modal.close();if(location.hash==='#'+h)render();else location.hash=h}
function header(h){
 return `<header class="header"><div class="wrap"><a href="#home" class="brand"><img src="assets/logo.svg" alt=""><b>研墨</b><small>考研英语</small></a>
 <nav class="nav">${[['home','library-big','真题库'],['history','history','模考记录'],['wrong','book-marked','错题本']].map(([id,ic,label])=>`<a href="#${id}" class="${id===h?'active':''}">${icon(ic,18)}${label}</a>`).join('')}</nav>
 <div class="row tools">${ib('theme',db.prefs.dark?'sun':'moon','切换明暗主题','',20)}<i class="vline"></i>${ib('settings','settings','偏好与数据','',20)}</div></div></header>`
}
function foot(showAudit=true){return `<footer class="row spread"><span>研墨 · 考研英语 &nbsp; / &nbsp; ${years.at(-1)} – ${year(years[0])}</span><div class="row">${storageOK?'<span class="row saved">'+icon('hard-drive',15)+' 记录保存在本机</span>':'<span class="danger">存储不可用</span>'}<i class="vline"></i>${showAudit?'<button class="link" data-do="audit">答案核验</button>':''}<button class="link" data-do="help">使用帮助</button></div></footer>`}
const status=y=>db.records.some(x=>x.y===y&&!x.end)?'进行中':db.records.some(x=>x.y===y&&x.end&&x.mode==='full')?'已完成':'未开始';
const doneN=x=>questions(x).filter(q=>x.a[q.n]?.trim()).length;
function questions(x){return x.ids.flatMap(i=>pool(x.y)[i].qs)}
const pending=y=>db.records.filter(x=>(y?x.y===y:years.includes(x.y))&&!x.end).sort((a,b)=>b.updated-a.updated)[0];
const colors=['#ad2330','#334767','#99502f','#99713a','#624460','#276066','#814134','#536451','#80303c','#4e577c','#754f37','#466674'];
function book(y){return `<div aria-hidden="true" class="book" style="--c:${colors[(year(years[0])-year(y)+(second(y)?1:0))%colors.length]}"><b>ENGLISH</b><i><svg width="43" height="34" viewBox="0 0 58 42" stroke="currentColor" stroke-width="1.15" stroke-linejoin="round" fill="none">
 <path d="M2 35H56M5 38H53M6 35V18H17V12H21V9L29 3L37 9V12H41V18H52V35M4 18H17V35M41 35V18H54M9 35V26a2.5 2.5 0 0 1 5 0V35M44 35V26a2.5 2.5 0 0 1 5 0V35M21 35V26a8 8 0 0 1 16 0V35M5 21H17M41 21H53M15 12H21M37 12H43M20 35H38"/>
  <circle cx="29" cy="11.5" r="4"/><path d="M27.5 10.5L29 12L31 10M18 26H21M37 26H40"/>
  </svg></i><em></em></div>`}
function meta(y,x){return `<div class="row meta"><span>${icon('clock-3',17)}${x&&x.mode!=='full'?(x.minutes?x.minutes+' 分钟':'正计时'):'180 分钟'}</span><span>${icon('file-text',17)}${x?questions(x).length:qcount(y)} 题</span><span>${icon('target',17)}${x?max(questions(x)):total(y)} 分</span></div>`}
const defaultTarget='2027-12-19';
function validTarget(date){
 return typeof date==='string'&&/^20\d{2}-\d{2}-\d{2}$/.test(date)&&!isNaN(Date.parse(date))&&new Date(date).toISOString().slice(0,10)===date
}
function targetDate(){return validTarget(db.prefs.target)?db.prefs.target:defaultTarget}
function countdown(date=targetDate(),day=new Date()){
 const today=Date.UTC(day.getFullYear(),day.getMonth(),day.getDate());
 const n=(Date.parse(date)-today)/86400000;
 if(n<0)return '这次考研已结束';
 if(!n)return '今天考研，加油！';
 return `距离上岸还有 <b class="${n>999?'compact':''}">${n}</b> 天`
}
function refreshCountdown(){
 const heading=$('#countdown');
 if(heading&&heading.innerHTML!==countdown())heading.innerHTML=countdown()
}
window.addEventListener('focus',refreshCountdown);
document.addEventListener('visibilitychange',refreshCountdown);
setInterval(refreshCountdown,30000);
function dateButton(){
 const date=targetDate(),[y,m,d]=date.split('-').map(Number),weekday='日一二三四五六'[new Date(date).getUTCDay()];
 return `<button class="target-date row" data-do="date" title="修改考研目标日期">${icon('calendar-days',17)}<time datetime="${date}">${y} 年 ${m} 月 ${d} 日</time><span>星期${weekday}</span>${icon('pencil',14)}</button>`
}
function dateDialog(){
 pop('考研目标日期',`<form id="goalForm"><label class="sub sm" for="target">选择你的考试日期，首页将按本机日历倒计时。</label><input type="date" id="target" value="${targetDate()}" min="2000-01-01" max="2099-12-31" required><div class="mfoot"><button class="link" type="button" data-do="resetDate">恢复默认日期</button><span class="flex"></span><button class="btn main" type="submit">保存日期</button></div></form>`);
 const field=$('#target');
 $('#goalForm').onsubmit=e=>{
  e.preventDefault();
  if(!validTarget(field.value))return;
  db.prefs.target=field.value;save();modal.close();
  $('#dateButton').innerHTML=dateButton();refreshCountdown()
 }
}
function selectYear(mode){
 const part=mode==='practice',ongoing=new Set(db.records.filter(x=>!x.end&&x.mode===(part?'part':'full')).map(x=>x.y));
 function group(label,items,cols){
  if(!items.length)return '';
  return `<section class="year-group"><h4>${label}</h4><div class="years" style="--cols:${cols}">${items.map(y=>
   `<button class="year" data-do="${mode}:${y}" title="${labelYear(y)} ${edition(y)}" aria-label="${labelYear(y)}${edition(y)}${ongoing.has(y)?'，进行中':''}">${year(y)}${ongoing.has(y)?'<i></i>':''}</button>`).join('')}</div></section>`
 }
 pop(part?'分项练习':'整卷模考',`${courseSwitch(mode)}<p class="sub sm year-note">2027 年为回忆版。1986–2004 年按收录题目计分。</p>
 ${group(course(years[0]),years.filter(y=>y>=2010),6)}${group('统考英语 · 两科共用',years.filter(y=>y<2010),6)}${ongoing.size?'<p class="year-key sub sm"><i></i>进行中</p>':''}`);
 modal.classList.add('year-modal')
}
function home(){
 const x=pending();
 root.innerHTML=header('home')+`<main class="wrap"><section class="hero"><div class="hero-art" role="img" aria-label="红砖拱门与钟楼，林荫道上有骑车和步行的学生"></div>
 <div class="herotext">
 <h1 id="countdown">${countdown()}</h1>
 <div id="dateButton">${dateButton()}</div>
 <div class="row buttons">${btn(x?'resume:'+x.id:'select:start',(x?'继续作答':'开始模考')+icon('arrow-right',18),'','main lg')+btn('select:practice','分项练习','layout-grid','alt lg')}</div>
 ${x?`<div class="resume">${labelYear(x.y)} · ${modeName(x)} · 已答 ${doneN(x)} / ${questions(x).length} 题<button data-do="select:start">选其他卷${icon('chevron-right',13)}</button></div>`:''}
 </div></section>
 <section id="papers"></section>${foot()}</main>`;
 drawCards()
}
function drawCards(){
 const all=(asc?[...years].reverse():years).filter(y=>filter==='全部'||(filter==='已收藏'?db.pins.includes(y):status(y)===filter));
 const pages=Math.ceil(all.length/12);page=Math.max(1,Math.min(pages,page));
 $('#papers').innerHTML=`<div class="row spread titleline library-title"><div class="row library-name"><h2>历年真题</h2>${courseSwitch()}<span class="count">${all.length} 套</span></div><div class="row actions"><div class="switch">${['全部','未开始','进行中','已完成','已收藏'].map(a=>`<button class="${filter===a?'on':''}" data-do="filter:${a}">${a}</button>`).join('')}</div>
 <button class="sort" data-do="sort">${icon(asc?'arrow-up-wide-narrow':'arrow-down-wide-narrow',16)}年份${asc?'升':'降'}序</button><div class="look">${ib('grid','layout-grid','网格视图',db.prefs.list?'':'on',16)}${ib('list','list','列表视图',db.prefs.list?'on':'',17)}</div></div></div>
 <div class="cards ${db.prefs.list?'list':''}">${all.slice((page-1)*12,page*12).map(y=>{
 const f=db.pins.includes(y),state=status(y),x=pending(y);
 return `<article class="card">${book(y)}<button data-do="paper:${y}" aria-label="${year(y)} 年${title(y)}${edition(y)}" class="open"><h3>${year(y)}${edition(y)?`<small class="edition">${edition(y)}</small>`:''}</h3><div class="desc">${course(y)} · ${qcount(y)} 题</div><span class="stat ${x?'doing':state==='已完成'?'done':''}">${x?'进行中 · '+doneN(x)+'/'+questions(x).length:state}</span></button>${ib('pin:'+y,'bookmark',f?'取消收藏':'收藏试卷',f?'save on':'save',17,f)}</article>`}).join('')||empty(filter==='已收藏'?'还没有收藏真题':'暂无符合条件的真题',filter==='已收藏'?'点击试卷右上角的书签即可收藏。':'切换筛选条件，查看其他试卷。',btn('filter:全部','查看全部'))}</div>
 ${pages>1?`<div class="pager row">${ib('page:'+Math.max(1,page-1),'chevron-left','上一页')}${Array.from({length:pages},(_,i)=>`<button data-do="page:${i+1}" class="icon ${page===i+1?'on':''}">${i+1}</button>`).join('')}${ib('page:'+Math.min(pages,page+1),'chevron-right','下一页')}</div>`:''}`;
}
const empty=(t,sub,b='')=>`<div class="empty panel"><span class="badge">${icon('book-open',32)}</span><h3>${t}</h3><p>${sub}</p><div class="row mid">${b}</div></div>`;
function pick(y,action){
 if(action==='practice')return practicePicker(y);
 const active=db.records.filter(x=>x.y===y&&!x.end),x=active.find(x=>x.mode==='full'),full=action==='start';
 let html='';
 html+=`<div class="soft">${meta(y)}<p class="sm sub space">${warning(y)}整卷倒计时 180 分钟，到时自动交卷。客观题自动判分，主观题交卷后自评。</p></div>`;
 if(!full)html+=active.map(a=>btn('resume:'+a.id,'继续'+modeName(a)+' · '+doneN(a)+' / '+questions(a).length,'play','full space main')).join('');
 html+=`<div class="mfoot">${!full?btn('practice:'+y,'分项练习','layout-grid','flex'):btn('close','取消')}${!full&&x?'':btn(x?'resume:'+x.id:'begin:'+y,(x?'继续模考':full?'确认开考':'整卷模考'),'timer','main flex')}</div>`

 if(Study.has(y)&&!full)html+=`<div class="st-entry">${icon('book-open-check',22)}<div class="flex"><b>全卷精读</b><small>含答案与范文，不计入模考记录</small></div>${btn(y===2018?'openStudy':'openStudy:'+y,'进入精读','chevron-right','mini')}</div>`;
 pop(year(y)+' 年'+title(y),html)
}
function modeName(x){
 if(x.mode==='full')return '整卷模考';
 const sections=x.ids.map(i=>pool(x.y)[i]);
 if(sections.length===1)return name(sections[0]);
 if(sections.every(s=>s.type==='read')){
  const nums=sections.map(s=>s.index);
  return '阅读理解 '+(nums.at(-1)-nums[0]+1===nums.length?nums[0]+'–'+nums.at(-1):nums.join('、'))
 }
 return '组合练习 · '+sections.length+' 项'
}
const validMinutes=m=>Number.isInteger(m)&&m>0&&m<=9999;
function practicePicker(y){
 const sections=pool(y),pref=db.prefs.practiceMinutes;
 const active=db.records.filter(x=>x.mode==='part'&&x.y===y&&!x.end).sort((a,b)=>b.updated-a.updated);
 function group(read){
  const label=read?'阅读':'其他';
  return `<section class="pick-group"><div class="row spread">
   <h4 class="row">${icon(read?'book-open':'layers-3',17)}${read?'阅读理解':'其他题型'}</h4>
   <button class="link" type="button" data-group="${label}">全选${label}</button>
  </div><div class="pick-grid">${sections.map((s,i)=>(s.type==='read')!==read?'':`<label class="pick-item">
   <input type="checkbox" name="section" value="${i}" data-set="${label}">
   <span class="box">${icon('check',14)}</span>
   <span>${name(s)}<small><span class="ordinal">第 </span>${range(s)} 题 · ${max(s.qs)} 分</small></span>
  </label>`).join('')}</div></section>`
 }
 const resume=active.length?`<div class="practice-resume">${active.map(x=>`<button class="row" type="button" data-do="resume:${x.id}">${icon('play',14)}<span class="flex">继续${modeName(x)}</span><small>${doneN(x)} / ${questions(x).length} 题</small>${icon('chevron-right',14)}</button>`).join('')}</div>`:'';
 pop(labelYear(y)+' · 分项练习',`<form id="practiceForm">
  <div class="pick-body">
   <div class="row spread pick-intro"><span>可多选，按原卷顺序作答</span></div>
   ${warning(y)?`<div class="bank-warning sm">${warning(y)}</div>`:''}${resume}${sections.some(s=>s.type==='read')?group(true):''}${group(false)}
   <section class="practice-timing">
    <div class="row spread">
     <h4 class="row">${icon('timer',17)}计时方式</h4>
     <div class="time-switch">
      <label><input type="radio" name="count" value="down" ${pref!==0?'checked':''}><span>倒计时</span></label>
      <label><input type="radio" name="count" value="up" ${pref===0?'checked':''}><span>正计时</span></label>
     </div>
    </div>
    <div class="minute-row row">
     ${[15,30,45,60].map(m=>`<button type="button" data-min="${m}">${m} 分<span class="minute-word">钟</span></button>`).join('')}
     <label><span class="custom-label">自定</span><input type="number" id="minutes" aria-label="自定义倒计时分钟数" min="1" max="9999" step="1" required inputmode="numeric" value="${validMinutes(pref)?pref:60}">分钟</label>
    </div>
    <p class="hint"></p>
   </section>
  </div>
  <div class="pick-footer row spread">
   <div id="selection" aria-live="polite"></div>
   <button class="btn main" id="startPractice" type="submit" disabled>开始练习 ${icon('arrow-right',17)}</button>
  </div>
 </form>`);
 modal.classList.add('practice-dialog');
 const form=$('#practiceForm'),field=$('#minutes'),items=Array.from(form.elements.section);
 const selected=()=>items.filter(box=>box.checked).map(box=>Number(box.value)).sort((a,b)=>a-b);
 const inGroup=label=>items.filter(box=>box.dataset.set===label);
 const timed=()=>form.elements.count.value==='down';
 function update(){
  const ids=selected(),qs=ids.flatMap(i=>sections[i].qs);
  $('#selection').innerHTML=ids.length?`<b>已选 ${ids.length} 项</b><span>${qs.length} 题 · ${max(qs)} 分</span>`:'请选择练习内容';
  $('#startPractice').disabled=!ids.length;
  for(const b of $$('#practiceForm [data-group]')){
   const key=b.dataset.group;
   b.textContent=(inGroup(key).every(box=>box.checked)?'取消全选':'全选'+key)
  }
  field.disabled=!timed();$('.minute-row').hidden=!timed();
  $('.practice-timing .hint').textContent=timed()?'共用倒计时。到点不交卷，红字显示总用时。':'从零开始累计总用时，暂停期间不计时。';
  for(const b of $$('#practiceForm [data-min]'))b.setAttribute('aria-pressed',Number(b.dataset.min)===field.valueAsNumber);
 }
 field.onfocus=()=>field.select();
 form.oninput=update;
 form.onclick=e=>{
  const b=e.target.closest('button');
  if(b?.dataset.group){
   const boxes=inGroup(b.dataset.group),check=!boxes.every(box=>box.checked);
   for(const box of boxes)box.checked=check;
   update()
  }else if(b?.dataset.min){field.value=b.dataset.min;update()}
 };
 form.onsubmit=e=>{
  e.preventDefault();
  const ids=selected(),minutes=timed()?field.valueAsNumber:0;
  if(!ids.length||(timed()&&!validMinutes(minutes)))return;
  db.prefs.practiceMinutes=minutes;
  begin(y,ids,minutes)
 };
 update()
}
function begin(y,ids=null,minutes=0){
 const x={id:now().toString(36),y,mode:ids?'part':'full',ids:ids?[...ids]:pool(y).map((_,j)=>j),minutes:ids?minutes:0,a:{},flags:{},marks:{},grade:{},index:0,created:now(),updated:now(),elapsed:0,at:0};
 db.records.unshift(x);save();go('exam/'+x.id)
}
const duration=10800000,spent=x=>x.elapsed+(x.at?Math.max(0,now()-x.at):0),clock=ms=>[Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60].map(n=>String(n).padStart(2,'0')).join(':');
function practiceLimit(x){return x.mode==='part'&&validMinutes(x.minutes)?x.minutes*60000:0}
function timingDetail(x,plain=false){
 const limit=practiceLimit(x),t=spent(x);
 if(!limit)return '';
 const late=t>=limit?'超时 '+clock(t-limit):'';
 const goal='目标 '+x.minutes+' 分钟';
 if(plain)return goal+(late?' · '+late:'');
 return '<span class="time-piece">'+goal+'</span>'+(late?' · <span class="late time-piece">'+late+'</span>':'')
}
function timeSummary(x){
 const t=spent(x),limit=practiceLimit(x);
 return `<span class="time-piece ${limit&&t>=limit?'late':''}">总用时 ${clock(t)}</span>`+(limit?' · '+timingDetail(x):'')
}
function exportWork(){
 if(!r?.end)return;
 const s=score(r),out=[year(r.y)+' 年'+title(r.y)+' · '+modeName(r),new Date(r.created).toLocaleString('zh-CN')+'   总用时 '+clock(spent(r))+'   '+timingDetail(r,true),'客观题 '+s.auto+'/'+s.points+'   主观题 '+(s.ungraded?'待自评':s.graded+'/'+s.manual),''];
 for(const id of r.ids){
  let block=pool(r.y)[id];out.push('【'+name(block)+'】');
  for(const q of block.qs){
   const val=r.a[q.n]?.trim()||'未答',tr=!q.key&&Study.manualText(r.y,id,q);
   if(q.disputed)out.push(q.n+'. '+val+'　参考答案有争议，本题不计分。');else if(q.key)out.push(q.n+'.  '+val+'   参考 '+q.key+'   '+(val===q.key?'✓':'×')+(r.flags[q.n]?'  [标记]':''));
   else out.push(q.n+'. '+(tr?.prompt||q.stem||block.text.join('\n')||name(block)),'','我的作答',val,'',tr?tr.label+'\n'+tr.answer:q.ref?'参考译文\n'+q.ref:'','自评 '+(r.grade[q.n]??(val==='未答'?0:'待评'))+' / '+q.pt,'')
   if(Study.reason(r,q))out.push('   '+(r.causes?.[q.n]?'我的错因':'建议错因')+' · '+Study.tags[Study.reason(r,q)])
  }
  out.push('')
 }
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+out.join('\r\n')],{type:'text/plain;charset=utf-8'}));a.download='研墨-'+labelYear(r.y)+'-'+modeName(r)+'-答卷.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function halt(){if(r&&!r.end&&r.at){r.elapsed=spent(r);r.at=0;r.updated=now();save()}}
function run(){modal.close();if(!r.at){r.at=now();r.updated=r.at;save()}tick()}
function tick(){
 if(!r||r.end||!$('#time'))return;
 const full=r.mode==='full',t=spent(r),limit=full?duration:practiceLimit(r);
 const remaining=limit-t,late=!full&&limit>0&&remaining<=0;
 if(full&&remaining<=0&&r.at){finish(true);return}
 const display=$('#time'),group=display.closest('.time');
 const reading=clock(limit&&remaining>0?Math.ceil(remaining/1000)*1000:t);
 if(display.textContent!==reading)display.textContent=reading;
 display.classList.toggle('danger',full&&remaining<=600000);
 group.classList.toggle('overtime',late);
 if(!full){
  const caption=$('#timeLabel'),label=late?'超时 · 总用时':limit?'剩余时间':'总用时';
  if(caption.textContent!==label)caption.textContent=label;
  group.title=timingDetail(r,true)
 }
}
function finish(auto=false){
 halt();r.end=now();r.auto=auto;r.index=0;r.elapsed=r.mode==='full'?Math.min(r.elapsed,duration):r.elapsed;save();if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});go('result/'+r.id)
}
function submit(){
 const un=questions(r).length-doneN(r),f=Object.keys(r.flags).length;
 pop('确认交卷',`<p>已作答 <b>${doneN(r)} / ${questions(r).length}</b> 题</p><div class="summary-time sm sub">${timeSummary(r)}</div><div class="soft space sm">${un?'还有 '+un+' 题未作答，未答题按 0 分处理。':'所有题目都已作答。'}${f?'另有 '+f+' 题标记待查。':''}交卷后无法修改答案。</div><div class="mfoot">${btn('close','继续作答')+btn('finish','确认交卷','check','main')}</div>`)
}
function pause(){halt();pop('已暂停',`<div class="soft mid row">${icon('timer')}<div>${timeSummary(r)}</div></div><p class="space sub sm">答题进度已保存，暂停期间不计时。</p><div class="mfoot">${btn('home','返回题库')+btn('run','继续作答','play','main')}</div>`,false,true)}

const current=()=>pool(r.y)[r.ids[r.index]],qby=n=>flat(r.y)[n-1];
function score(x,qs=questions(x)){
 let auto=0,manual=0,points=0,graded=0,ungraded=0,correct=0;
 for(const q of qs){
  if(q.disputed)continue;
  if(q.key){points+=q.pt;if(x.a[q.n]===q.key){auto+=q.pt;correct++}}
  else{manual+=q.pt;if(x.grade[q.n]!=null)graded+=x.grade[q.n];else if(x.a[q.n]?.trim())ungraded++}
 }
 return {auto:rounded(auto),manual,points:rounded(points),graded,ungraded,correct,sum:rounded(auto+graded),max:rounded(points+manual)}
}
function qstate(x,q){const a=x.a[q.n]?.trim();return !a?'blank':!x.end||q.disputed?'filled':q.key?a===q.key?'right':'wrong':x.grade[q.n]==null?'ungra':'filled'}
function exam(){
 const s=current(),rev=!!r.end;
 root.innerHTML=`<main class="exam"><div class="examhead row spread"><div class="row etitle">${ib(rev?'result':'pause','arrow-left',rev?'返回成绩':'暂停并返回')}<i class="vline"></i><img src="assets/logo.svg" width="30" alt=""><strong>${labelYear(r.y)}</strong><span class="tag">${rev?'试卷复盘':r.mode==='full'?'整卷模考':'分项练习'}</span></div>
 <div class="time">${rev?icon('book-open-check')+'答案与自评':`${icon('timer',21)}<div class="timer-readout">${r.mode==='part'?'<span id="timeLabel" role="status"></span>':''}<b id="time"></b></div>${ib('pause','pause','暂停作答','',17)}`}</div>
 <div class="row etools">${ib('type','type','显示设置')+ib('screen','maximize','切换全屏','desktop')}<i class="vline"></i>${btn('sheet','答题卡','layout-grid','sheetbtn')}${btn(rev?'result':'submit',rev?'返回成绩':'交卷','','main')}</div></div>
 <div class="examnav row"><div class="tabs row flex">${r.ids.map((id,i)=>`<button class="tab ${i===r.index?'on':''}" data-do="section:${i}">${name(pool(r.y)[id])}</button>`).join('')}</div><span id="saved" class="row muted tiny">${rev?'已交卷':icon(storageOK?'check-check':'triangle-alert',15)+(storageOK?'已自动保存':'未保存')}</span></div>
 <div class="sides row">${btn('side:text','原文','book-open','flex')+btn('side:answer','答题','pen-line','flex')}</div>
 <section class="workspace ${mobileSide}" id="workspace"><article class="pane left panel"><div class="panehead row spread"><div class="row"><span class="badge">${icon('book-open',17)}</span><b>${s.type==='read'&&!s.label?'Text '+s.index:name(s)}</b><span class="sub sm">第 ${range(s)} 题</span></div><div class="row">${s.sheets?`<button class="icon enlarge" data-do="magnify" title="放大原卷" aria-label="放大原卷">${icon('zoom-in',18)}</button>`:''}${s.type!=='essay'&&s.type!=='short'&&(!s.sheets||s.sheets.some(p=>p.lines))?ib('highlight','highlighter','高亮选中文字')+ib('erase','eraser','清除此页高亮'):''}</div></div>
 <div class="scroll textscroll"><div class="reader ${s.type} ${s.sheets?'facsimile':''}" lang="en" id="reader">${reading(s)}</div></div></article>
 <div class="pane right panel"><div class="panehead row spread"><div class="row"><span class="badge">${icon('pen-line',17)}</span><b>${rev?'作答复盘':'作答区'}</b></div><span id="localCount" class="sub sm"></span></div>
 <div class="scroll qscroll"><div id="answer">${questionHTML(s)}</div></div></div></section>
 <div class="exfoot row spread"><div class="row tracker">${ib('sheet','layout-grid','打开答题卡')}<span id="overall" class="sm"></span><div class="track"><i id="meter"></i></div></div><span class="tiny muted keys">${rev?'点击题号可跳转复盘':s.qs[0].letters?'← → 切换题目　·　T / F 选择答案':'← → 切换题目　·　A–H 选择答案　·　F 标记普通选择题'}</span>
 <div class="row">${btn('prev','上一题','chevron-left','prev')+btn('next','下一题'+icon('chevron-right',16),'','main next')}</div></div></main>`;
 $('.tab.on')?.scrollIntoView({block:'nearest',inline:'nearest'});applyMarks();updateExam();fitText();tick()
}
function original(p,n=0){
 const image=`<img class="source-image" src="library/${r.y}/${p.file}" alt="${n?'第 '+n+' 题':'原卷第 '+p.page+' 页'}" width="${p.w}" height="${p.h}" draggable="false">`;
 if(n)return `<button type="button" class="crop" data-do="magnify:${n}" title="放大第 ${n} 题">${image}</button>`;
 return `<div class="source-page">${image}${p.lines?`<div class="text-layer">${p.lines.map(([x,y,w,h,t])=>`<span style="left:${100*x/p.w}%;top:${100*y/p.h}%;width:${100*w/p.w}%;height:${100*h/p.h}%;font-size:${h*85/p.w}cqw"><i>${esc(t)} </i></span>`).join('')}</div>`:''}</div>`
}
function fitText(){
 const nodes=$$('.text-layer i');
 const scales=nodes.map(i=>i.offsetWidth?i.parentElement.offsetWidth/i.offsetWidth:1);
 nodes.forEach((i,k)=>i.style.transform='scaleX('+scales[k]+')')
}
function magnify(n){
 const pics=n?[qby(n).pic]:current().sheets;
 pop(labelYear(r.y)+' · '+(n?'第 '+n+' 题':name(current())),`<div class="viewer">${pics.map(p=>`<img class="source-image" src="library/${r.y}/${p.file}" alt="原卷第 ${p.page} 页">`).join('')}</div>`,true);
 modal.classList.add('lens')
}
const artTitles={2013:'选择'};
function artTitle(y){return artTitles[y]?`<div class="art-title">${esc(artTitles[y])}</div>`:''}
function reading(s){
 if(s.typeset)return WritingCharts.render(r.y,s);
 if(s.sheets){
  const intro=(r.y===1991||r.y===1992)&&s.type==='essay'?'<div class="soft sm">本页未列出指定首句。请按提纲自拟开头，正文含首句 120 至 150 词，标题不计。</div>':'';
  return intro+s.sheets.map(p=>original(p)).join('');
 }

 const label={cloze:'Choose the best word or phrase for each numbered blank.',read:'Read the text and choose the best answer to each question.',new:s.intro,trans:'Read the text carefully and translate the underlined segments into Chinese.',short:'',essay:''}[s.type]
 const paras=s.text.map((t,pi)=>{
  if(s.type==='read')for(const v of s.underlines||[]){const raw=typeof v==='string'?v:v[0]===pi?v[1]:null;if(raw)t=t.replace(raw,'⌈'+raw+'⌋')}
   if(s.type==='trans')for(const q of s.qs)t=t.replace(q.stem,'⌈'+q.stem+'⌋')
  return '<p>'+esc(t).replace(/⌈/g,'<u>').replace(/⌋/g,'</u>').replace(/\{(\d+)\}/g,(_,n)=>`<button data-do="jump:${n}" data-gap="${n}" class="gapbtn">${n}</button>`)+'</p>'
 }).join('');
 return `<div class="dir">Directions</div>${label?`<p class="intro">${esc(label)}</p>`:''}${s.order?`<div class="order">${[...s.order].map(v=>/\d/.test(v)?`<button data-gap="4${v}" data-do="jump:4${v}" class="gapbtn">4${v}</button>`:`<b>${v}</b>`).join(' → ')}</div>`:''}${paras}
 ${s.pool?s.pool.map((o,i)=>`<p class="pooltext"><b>[${ABC[i]}]</b> ${esc(o)}</p>`).join(''):''}
 ${s.type==='essay'?`<button class="art" data-do="zoom" title="放大图片"><img src="${PAPERS[r.y].art}" alt="${r.y} 年写作题原图">${icon('zoom-in',18)}</button>${artTitle(r.y)}${r.y===2006?'<p class="sm sub">注　Beckham（贝克汉姆）为英国足球明星。</p>':''}`:''}`
}
const notes={
 '1982-25':'按配套 D 计分。C 的 has been 同样不妥，clothes 是复数。合起来可改成 had been lying。','1982-28':'按配套 A 计分。and 可并列介绍本名和简称，我更倾向 E。用 but 可以突出对照，并非强制。','1982-30':'按配套 C 计分，按单数整体理解时用 its。若 their 指一行人中的成员，也可以解释得通。','1981-7':'配套按 C 计分。might as well 是权衡后的建议，should 也能表示建议。缺少后续语境，无法绝对排除 B。','1980-35':'按配套 C 计分，表示希望对方改变行为。D 的 wish 加宾语和否定不定式也成立，语气较正式。','12026-30':'本站沿用配套 A 计分，侧重使用者缺少知识。我更倾向 D。末段 so many products … that … 直接把密集推广同容易受害相连。D 指过多接触产品宣传，不能读为实际使用时间过长。','1983-21':'本题按配套 A 计分。句首须改 Because，句末 D 处 were heatedly 也不完整，选择 D 有依据。',
 '12025-30':'随卷答案与逐题解析都选 C，另一份答案写 D。末段说地方负责人已经更了解居民需求，作者主张让他们在卫生体系中承担更大职责。按 C 计分。',
 '2027-42':'参考材料中有 B、G 两种标注。空后讨论如何让模型了解具体症状，G 提到完整的健康信息，更能衔接下文。按 G 计分。',
 '1995-22':'原卷 A 选项末尾缺字，已按配套解析补全 knowledge as possible。',
 '2027-24':'此题不计分。两份单独的参考答案选 A，另两份回忆版分别标 C 和 D。Giuffra 说反复看到炫富内容反而消磨了物欲，A 最贴近原意。D 把节制消费换成了节制使用社交媒体。但免疫一词过强，仍保留争议。',
 '2002-39':'第七段说的是过于激进地采用某些措施。Bold 最贴近这里的 aggressive。一份公开解答的字母标为 B，但解析正文指向 A。',
 '1994-11':'第 11 题按随卷答案 D 计分。配套把收入理解为能买到多少东西，独立解读更倾向 C。原句直接说使收入尽可能多，没有给定收入不变，也没有写物价。',
 '1997-28':'第 28 题按随卷答案 B 计分。原文说失业率低于某一水平时，通胀过去曾经上升，这一次却比预期温和。A 没写出车辆故障，但首段确实用了驾车类比。按题面文字我更倾向 A。',
 '2009-34':'本卷按配套答案 C（不再挨饿）计分。参考解析强调生计改善，独立研读更倾向 A（有了足够时间）。第四段明说获取食物的效率提高后才有时间做别的事，未断言饥饿已消失。',
 '2013-27':'本卷按配套答案 A（浏览器开发商）计分。独立研读更倾向 D（在线广告商）。第三段写谁提供开关，第六段写谁响应请求，建议结合两段判断。未查到可据以改分的官方说明。',
 '2013-6':'soft on crime 表示对犯罪态度宽松。法官担心显得过于宽容，空格处用 on。原资料误标 B。',
 '2019-40':'全文先交代最高法院的裁决，随后讨论它对州政府、网店及消费者的影响，符合 A。D 所说的多起相关案例并非文章结构。原资料误标 D。',
 '2023-33':'参考解析有分歧。卷面第三段给出了门店繁忙和销量新高的事实，支持 A。B 所说的取消信用限制只是发言人的期望，并未得到确认。本站按 A 计分，随卷速查表及部分公开解析选 B。',
 '1998-29':'最后一段写到大陆板块在热点处开裂，新洋底在裂缝中形成。此处采用 D，与本地 Word 及题解正文一致。'
}
function questionHTML(s){
 const rev=!!r.end;
 return s.qs.map(q=>{
  const n=q.n,a=r.a[n]||'',opts=q.opts||s.pool,st=qstate(r,q);
  let body='';
  if(opts){
   body=`<div class="options ${q.opts?.every(o=>!o)||s.pool?'letters':s.type==='read'?'long':''}">${opts.map((o,i)=>{
    const letter=(q.letters||ABC)[i],given=s.order?.includes(letter);
    return `<button data-do="choose:${n}:${letter}" data-letter="${letter}" aria-label="${n} 题 ${letter} ${esc(o)}" class="opt ${rev&&q.key===letter?'right':rev&&!q.disputed&&a===letter?'wrong':''}" ${given||rev?'disabled':''}><b>${letter}</b>${s.pool?'':`<span>${esc(o)}</span>`}</button>`
   }).join('')}</div>`;
   if(s.pool)body+=`<div class="poolchoice" id="pc${n}"></div>`;
   if(rev&&q.disputed)body+=`<div class="soft sm space">${notes[r.y+'-'+n]}</div>`;else if(rev)body+=`<div class="feedback ${st==='right'?'correct':a?'danger':'muted'}">${icon(st==='right'?'circle-check':'info',16)} ${st==='right'?'回答正确':a?'你的答案 '+a:'未作答'}　<span class="reference-key">参考答案 <b>${q.key}</b></span>${s.pool?'<span class="reference-copy"> · '+esc(s.pool[ABC.indexOf(q.key)])+'</span>':''}</div>${notes[r.y+'-'+n]?`<div class="soft sm space">${notes[r.y+'-'+n]}</div>`:''}`
  }else{
   body=`<textarea spellcheck="false" autocomplete="off" data-text="${n}" class="${s.type==='trans'?'zh':['blank','cloze','cne'].includes(s.type)?'brief':'compose'}" placeholder="${rev?'未作答':s.type==='trans'?'在此输入译文…':'Write your answer here…'}" ${rev?'readonly':''}>${esc(a)}</textarea><div class="words muted sm" id="wc${n}"></div>`
   if(rev)body+=`<div class="soft ref"><b>${q.ref?'参考译文':'自评提示'}</b><p>${q.ref?esc(q.ref):s.sheets&&!['short','essay'].includes(s.type)?'请在试卷精读中按题号对照原文与参考作答自评。'+(r.y===1982&&s.type==='cne'?'资料将 47–51 误标成 56–60，请依次对应。':''):s.type==='short'?'核对身份、对象、格式和所有任务要点，再检查字数、语气和语法。':'逐项核对题目要求，检查图意理解、论证与例证、衔接、词句准确性和字数。'} </p></div>
   <label class="row sm space bold">自评得分 <select data-grade="${n}" ${a.trim()?'':'disabled'}><option value="">${a.trim()?'待自评':'0'}</option>${Array.from({length:q.pt*2+1},(_,j)=>`<option value="${j/2}" ${r.grade[n]===j/2?'selected':''}>${j/2}</option>`).join('')}</select> / ${q.pt} 分</label>`
  }
  return `<div class="question" id="q${n}" data-n="${n}"><div class="row spread qtitle"><div class="row"><b>${String(n).padStart(2,'0')}</b><span class="sm sub">${q.disputed?'争议题 · 不计分':(r.y===1987&&s.type==='read'?'⅔':q.pt)+' 分'}</span></div>${ib('flag:'+n,'flag','标记此题','fl',16)}</div>${q.pic?original(q.pic,n):''}${q.stem?`<p class="stem">${esc(q.stem)}</p>`:''}${body}</div>`
 }).join('')
}
function countText(n){
 const item=Study.item(r.y,n),given=item?.promptStart;
 if((given||(r.y===1991||r.y===1992)&&item?.models) && current().type==='essay'){
   const tokenize=t=>t.toLowerCase().match(/[a-z]+(?:[-’'][a-z]+)*/gi)||[];
   let words=tokenize(r.a[n]||'');
   const starts=s=>s.length&&s.every((x,i)=>x===words[i]);
   const title=tokenize(item.models[0].heading?.[0]||'');
   if(starts(title))words=words.slice(title.length);
   if(!given){
     $('#wc'+n).textContent=words.length+' / 120–150 words · 自拟首句计入正文';
     return;
   }
   const first=tokenize(given),omitted=starts(first);
   if(omitted)words=words.slice(first.length);
   $('#wc'+n).textContent=words.length+' / 120–150 words'+(omitted?' · 已扣除给定首句':' · 请用给定首句开篇');
   return;
 }
 const t=r.a[n]||'',w=current().type==='trans'?t.replace(/\s/g,'').length+' 字':(t.match(/[a-z]+(?:[-’'][a-z]+)*/gi)||[]).length+' words';
 $('#wc'+n).textContent=w
}
function updateExam(){
 const s=current(),rev=!!r.end,qs=questions(r),dn=doneN(r),ls=s.qs.filter(q=>r.a[q.n]?.trim()).length;
 $('#workspace').className='workspace '+mobileSide;$$('.sides button').forEach(b=>b.classList.toggle('main',b.dataset.do==='side:'+mobileSide));
 $('#localCount').textContent=rev?'本部分 '+score(r,s.qs).sum+' / '+max(s.qs)+' 分':'已答 '+ls+' / '+s.qs.length;
 $('#overall').textContent=(rev?'复盘':'已答')+' '+(rev?qs.indexOf(qby(focusN))+1:dn)+' / '+qs.length;
 $('#meter').style.width=(rev?qs.indexOf(qby(focusN))+1:dn)*100/qs.length+'%';
 $('.prev').disabled=qs[0].n===focusN;
 $('.next').innerHTML=qs.at(-1).n===focusN?(rev?'返回成绩':'检查交卷'):'下一题'+icon('chevron-right',16);
 for(const q of s.qs){
  let n=q.n,el=$('#q'+n),a=r.a[n];
  el.classList.toggle('active',n===focusN);
  let f=el.querySelector('.fl');f.classList.toggle('gold',!!r.flags[n]);f.querySelector('svg').setAttribute('fill',r.flags[n]?'currentColor':'none');
  el.querySelectorAll('.opt').forEach(b=>{let selected=b.dataset.letter===a;b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',selected)});
  if(s.pool)$('#pc'+n).textContent=a?s.pool[ABC.indexOf(a)]:'';
  if(!q.key)countText(n);
  let g=$('[data-gap="'+n+'"]');
  if(g){g.className='gapbtn '+qstate(r,q)+(n===focusN?' active':'');if(q.key)g.textContent=n+(a?' '+a:'')}
 }
 if(!rev)$('#saved').innerHTML=icon(storageOK?'check-check':'triangle-alert',15)+(storageOK?'已自动保存':'未保存')
}
function jump(n,source='card'){
 if(Study.live())return Study.nav(n);
 const i=r.ids.findIndex(id=>pool(r.y)[id].qs.some(q=>q.n===n));if(i<0)return;
 const refresh=i!==r.index;r.index=i;focusN=n;modal.close();
 if(source==='gap'||source==='card')mobileSide='answer';if(source==='section')mobileSide='text';
 if(refresh)exam();else updateExam();
 if(source!=='typing'){
  const q=$('#q'+n),g=$('[data-gap="'+n+'"]'),scroll=$('.qscroll');
  scroll.scrollTo({top:scroll.scrollTop+q.getBoundingClientRect().top-scroll.getBoundingClientRect().top-10,behavior:refresh?'instant':'smooth'});
  if(g&&source!=='gap'&&source!=='section'){
   const box=$('.textscroll'),b=box.getBoundingClientRect(),gb=g.getBoundingClientRect();
   if(gb.top<b.top+20||gb.bottom>b.bottom-10)box.scrollTo({top:box.scrollTop+gb.top-b.top-b.height*.3,behavior:'smooth'})
  }
 }
 if(!r.end){r.last=n;r.updated=now();save()}
}
function choose(n,v){
 const q=qby(n);if(r.end||!r.at||!q.key||!current().qs.includes(q)||current().order?.includes(v)||!(q.letters||ABC).slice(0,(q.opts||current().pool).length).includes(v))return;
 if(r.a[n]===v)delete r.a[n];else r.a[n]=v;
 focusN=n;r.last=n;r.updated=now();save();updateExam()
}
function cardGrid(x,action){
 return x.ids.map(i=>{const s=pool(x.y)[i];return `<div class="sheetgroup"><div class="sm bold row spread">${name(s)}<span class="muted">${max(s.qs)} 分</span></div><div class="nums">${s.qs.map(q=>`<button class="num ${qstate(x,q)} ${x.flags[q.n]?'marked':''}" data-do="${action}:${q.n}">${q.n}</button>`).join('')}</div></div>`}).join('')
}
function sheet(){pop('答题卡',`<div class="row sm sub wraprow"><span>已答 ${doneN(r)} / ${questions(r).length}</span>　<span class="gold">◢ 标记 ${Object.keys(r.flags).length}</span>${r.end?'　<span class="correct">答对</span> <span class="danger">答错</span>':''}</div>${cardGrid(r,'jump')}<div class="mfoot">${btn(r.end?'result':'submit',r.end?'查看成绩':'检查交卷','','main')}</div>`,true)}
function applyMarks(){
 const box=$('#reader'),marks=r.marks[r.ids[r.index]]||[];
 if(!marks.length)return;
 const walker=document.createTreeWalker(box,NodeFilter.SHOW_TEXT),nodes=[];let t=0;
 while(walker.nextNode()){let node=walker.currentNode;if(node.parentElement.closest('button'))continue;nodes.push([node,t]);t+=node.length}
 for(const [node,k] of nodes){
  let end=k+node.length,head=k,frag=document.createDocumentFragment();
  for(const [a,b] of marks){let l=Math.max(a,head),h=Math.min(b,end);if(l>=h)continue;
   frag.append(node.data.slice(head-k,l-k));let m=document.createElement('mark');m.textContent=node.data.slice(l-k,h-k);frag.append(m);head=h}
  if(head>k){frag.append(node.data.slice(head-k));node.replaceWith(frag)}
 }
}
function highlight(){
 const sel=getSelection(),box=$('#reader');
 if(!sel.rangeCount||sel.isCollapsed||!box.contains(sel.anchorNode)||!box.contains(sel.focusNode))return toast('请先选中左侧原文，再点击荧光笔。');
 const rg=sel.getRangeAt(0);
 const offset=(node,off)=>{let ran=document.createRange();ran.selectNodeContents(box);ran.setEnd(node,off);let f=ran.cloneContents();f.querySelectorAll('button,.st-extra').forEach(x=>x.remove());return f.textContent.length};
 if(Study.live()&&[...box.querySelectorAll('.st-extra')].some(el=>rg.intersectsNode(el)))return toast('请在同一段英文原文中选择文字。');
 const pair=[offset(rg.startContainer,rg.startOffset),offset(rg.endContainer,rg.endOffset)],id=r.ids[r.index];
 const ms=[...(r.marks[id]||[]),pair].sort((a,b)=>a[0]-b[0]);r.marks[id]=ms.reduce((a,z)=>{if(a.length&&a.at(-1)[1]>=z[0])a.at(-1)[1]=Math.max(a.at(-1)[1],z[1]);else a.push(z);return a},[]);
 sel.removeAllRanges();r.updated=now();save();if(Study.live())Study.edited();else applyMarks()
}
function report(){
 const sc=score(r),qs=questions(r),miss=qs.filter(q=>q.key&&!q.disputed&&q.key!==r.a[q.n]),un=qs.find(q=>!q.key&&r.a[q.n]?.trim()&&r.grade[q.n]==null);
 root.innerHTML=header('history')+`<main class="wrap page"><div class="titleline row spread"><div class="row">${ib('history','arrow-left','返回记录')}<h2>${labelYear(r.y)} · ${modeName(r)}</h2></div><span class="tag">${r.auto?'到时交卷':'已交卷'}</span></div>
 <section class="panel report"><div class="repscore"><div class="totalbox"><span class="sub sm">${un&&!sc.points?'等待自评':un?'客观题得分':sc.manual?'综合得分':'本次得分'}</span><div><b class="accent">${un&&!sc.points?'—':un?sc.auto:sc.sum}</b> / ${un&&sc.points?sc.points:sc.max}</div></div>
 <div class="scoredetail"><span>总用时<b class="${practiceLimit(r)&&spent(r)>=practiceLimit(r)?'late':''}">${clock(spent(r))}</b>${practiceLimit(r)?`<small class="timing-detail">${timingDetail(r)}</small>`:''}</span>${sc.points?' <span>客观题答对<b>'+sc.correct+' / '+qs.filter(q=>q.key&&!q.disputed).length+'</b></span>':''}${sc.manual?`<span>主观题自评<b>${un?sc.ungraded+' 题待评':sc.graded+' / '+sc.manual}</b></span>`:''}<span>未作答<b>${qs.length-doneN(r)} 题</b></span></div></div>
 <div class="row wraprow">${un?btn('review:'+un.n,'继续自评','pen-line','main'):''}${btn('review:'+qs[0].n,Study.on(r)?'试卷精读':'查看试卷','book-open',un?'':'main')}${miss.length?btn('review:'+(miss.find(q=>r.a[q.n])||miss[0]).n,'查看失分题','circle-x'):''}${btn('again:'+r.id,'再做一次','rotate-ccw')+btn('exportWork','导出答卷','download')}</div>
 ${un?'<p class="space sm sub">已作答的主观题需逐题自评，全部评完后显示综合得分。未作答按零分计。</p>':''}${qs.some(q=>q.disputed)?'<p class="space sm sub">第 24 题有争议，未计入分数和正确率。点题号查看依据。</p>':''}${qs.filter(q=>Study.alternate(r.y,q.n)).map(q=>`<p class="space sm sub">第 ${q.n} 题按配套答案 ${q.key} 计分。原文另有支持 ${Study.alternate(r.y,q.n)} 的证据，详见本题解析。</p>`).join('')}${r.y===2023&&qs.some(q=>q.n===33)?'<p class="space sm sub">第 33 题存在公开答案分歧，本次按 A 判分。点击题号可查看说明。</p>':''}</section>
 <section class="reportgrid space"><div class="panel report"><h3>答题情况</h3><div class="row sm wraprow"><span class="correct">● 正确</span><span class="danger">● 错误</span><span class="muted">○ 未答</span><span class="gold">◢ 标记</span>${un?'<span class="gold">● 待评</span>':''}</div>${cardGrid(r,'review')}</div>
 <div class="panel report"><h3>各部分得分</h3>${r.ids.map(i=>{let s=pool(r.y)[i],sc=score(r,s.qs);return `<button class="segbtn" data-do="review:${s.qs[0].n}"><span class="flex">${name(s)}</span><b class="${sc.ungraded?'gold':'accent'}">${sc.ungraded?'待自评':sc.sum+' / '+sc.max}</b>${icon('chevron-right',15)}</button>`}).join('')}${Study.mistakes(r)}</div></section>${foot(false)}</main>`
}
function historyPage(){
 root.innerHTML=header('history')+`<main class="wrap page"><div class="row titleline"><h2>模考记录</h2><span class="count">${db.records.length} 次</span></div><div class="hist">${db.records.slice().sort((a,b)=>b.updated-a.updated).map(x=>{
 const sc=score(x);
 return `<div class="record panel"><span class="badge">${icon(x.end?'file-check-2':'timer',23)}</span><div class="flex"><b class="big">${labelYear(x.y)} · ${modeName(x)}</b><div class="sm sub">${new Date(x.created).toLocaleString('zh-CN',{hour12:false})}　${timeSummary(x)}</div></div>
 <div class="score"><b>${x.end?sc.ungraded?(sc.points?sc.auto+' / '+sc.points:'待自评'):sc.sum+' / '+sc.max:doneN(x)+' / '+questions(x).length}</b><div class="sm sub">${x.end?sc.ungraded?(sc.points?'客观分 · 待自评':'主观题'):'已完成':'已答 · 进行中'}</div></div>
 <div class="row">${btn((x.end?'result:':'resume:')+x.id,x.end?'查看成绩':'继续作答',x.end?'chart-no-axes-column':'play',x.end?'':'main')+ib('remove:'+x.id,'trash-2','删除记录')}</div></div>`
 }).join('')||empty('还没有模考记录','从真题库选一套试卷，开始第一次练习。',btn('home','选择试卷','book-open','main'))}</div>${foot()}</main>`
}
function wrongList(){
 const map=new Map();
 for(const x of db.records.filter(x=>x.end).sort((a,b)=>b.end-a.end)){
  for(const id of x.ids){
   const s=pool(x.y)[id];
   for(const q of s.qs){
    const k=x.y+'-'+q.n;
    if(map.has(k)||q.disputed||!q.key||!x.a[q.n])continue;
    map.set(k,x.a[q.n]===q.key?null:{x,s,q})
   }
  }
 }
 return [...map.values()].filter(Boolean)
}
function wrongPage(){
 const all=wrongList(),matching=all.filter(t=>(!wrongYear||wrongYear===t.x.y)&&(!wrongKind||wrongKind===t.s.type)),visible=matching.filter(t=>Study.filter(t.x,t.q));
 root.innerHTML=header('wrong')+`<main class="wrap page"><div class="row spread titleline"><div class="row"><h2>错题本</h2><span class="count">${visible.length} 题</span></div>
 <div class="row sm"><select id="wrongYear" aria-label="错题年份"><option value="0">全部年份</option>${allYears.map(y=>`<option ${y===wrongYear?'selected':''} value="${y}">${labelYear(y)}</option>`).join('')}</select>
 <select id="wrongKind" aria-label="错题类型"><option value="">全部题型</option>${['cloze','read','new','grammar','error','vocab'].map(k=>`<option value="${k}" ${k===wrongKind?'selected':''}>${groups[k]}</option>`).join('')}</select></div></div>
 <p class="sub sm">仅收录已交卷且答错的客观题。重做该部分后，答对的题目将自动移出。</p>${Study.wrongFilters(matching)}<div class="hist space">${visible.map(({s,x,q})=>{
 let t=(Study.on(x)&&s.type==='new'?(x.y>10000?Study.item(x.y,q.n).kind:s.order?'段落排序':'段落衔接')+' · '+Study.item(x.y,q.n).stem:'')||q.stem||q.snippet||(s.sheets&&q.opts?.[0]?q.opts.map((v,i)=>(q.letters||ABC)[i]+'. '+v).join('　'):s.sheets?name(s)+' · 第 '+q.n+' 题，点击「回看原题」查看卷面。':'');if(!t){const all=s.text.join(' '),i=all.indexOf('{'+q.n+'}');t=i>=0?'… '+all.slice(i<68?0:all.lastIndexOf(' ',i-61)+1,all.indexOf(' ',i+79)<0?all.length:all.indexOf(' ',i+79)).replace(/\{(\d+)\}/g,'___($1)___')+' …':s.intro}
 return `<div class="wrongrow panel"><div class="row"><span class="tag">${labelYear(x.y)}</span>${name(s)} · 第 ${q.n} 题${Study.wrongBadge(x,q)}</div><p class="stem line3">${q.pic?`<img class="source-image" src="library/${x.y}/${q.pic.file}" alt="第 ${q.n} 题">`:esc(t)}</p><div class="row"><div class="flex sm"><span class="danger">你的答案 ${x.a[q.n]}</span>　<span class="correct">参考答案 ${q.key}</span></div>${btn('past:'+x.id+':'+q.n,Study.on(x)?'查看解析':'回看原题','book-open','mini')+btn('retry:'+x.y+':'+pool(x.y).indexOf(s),'重练本节','rotate-ccw','mini')}</div></div>`
 }).join('')||empty(all.length?'没有匹配的错题':'暂无错题','交卷后可以在这里回看错题和重练原文。',btn('home','返回题库','library','main'))}</div>${foot()}</main>`
}
function settings(examOnly=false){
 const more=`<div class="divider"></div><b>本地数据</b><p class="sm space sub">答题记录、收藏和高亮仅存于当前浏览器。移动网站目录、更换浏览器或清理数据前，请先导出备份。</p>
 <div class="row space">${btn('backup','导出备份','download','flex')+btn('restore','导入备份','upload','flex')}</div><div class="divider"></div>
 <div class="row spread">${btn('help','使用帮助','circle-help','clear')+btn('audit','答案核验','file-check-2','clear')}</div>`;
 pop(examOnly?'显示设置':'偏好与数据',`<div class="row spread"><span>深色模式</span>${btn('theme',db.prefs.dark?'已开启':'已关闭',db.prefs.dark?'moon':'sun')}</div><div class="divider"></div><div class="row spread">阅读字号<div class="row">${ib('size:-1','minus','缩小字号')}<b>${db.prefs.size} px</b>${ib('size:1','plus','放大字号')}</div></div>
 <div class="soft space serif" style="font-size:var(--reading)">Read the following text carefully.</div>`+(examOnly?'':more))
}
function backup(){
 const blob=new Blob([JSON.stringify({format:'yanmo1',...db})],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='研墨备份-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
function sanitize(x){
 if(!x||!allYears.includes(x.y)||!['part','full'].includes(x.mode)||!/^[a-z0-9]+$/.test(x.id)||typeof x.id!=='string')throw Error();
 const ids=x.mode==='part'?x.ids:pool(x.y).map((_,i)=>i);
 if(!Array.isArray(ids)||!ids.length||ids.length>pool(x.y).length||new Set(ids).size!==ids.length)throw Error();
 const z={id:x.id,y:x.y,mode:x.mode,ids,a:{},flags:{},marks:{},grade:{},index:0,at:0,elapsed:0};
 z.minutes=practiceLimit(x)/60000;
 for(const id of ids)if(!Number.isInteger(id)||!pool(z.y)[id])throw Error();
 for(const field of ['created','updated','elapsed','end','last','index'])if(Number.isFinite(x[field])&&x[field]>=0)z[field]=x[field];
 if(!Number.isInteger(z.index)||ids[z.index]===undefined)z.index=0;
 for(const q of questions(z)){
  const cause=x.causes?.[q.n];
   if(Study.has(z.y)&&z.end&&q.key&&!q.disputed&&Number.isInteger(cause)&&cause>0&&cause<Study.tags.length)(z.causes??={})[q.n]=cause;
   const v=x.a[q.n];if(typeof v==='string'&&(!q.key||(q.letters||ABC).includes(v)&&v.length===1))z.a[q.n]=v;
  if(x.flags[q.n])z.flags[q.n]=true;
  if(!q.key&&Number.isFinite(x.grade[q.n])&&x.grade[q.n]>=0&&x.grade[q.n]<=q.pt)z.grade[q.n]=x.grade[q.n]
 }
 for(const id of ids)if(Array.isArray(x.marks[id]))z.marks[id]=x.marks[id].filter(m=>Array.isArray(m)&&m.length===2&&m.every(Number.isInteger)&&m[0]>=0&&m[0]<m[1]);
 return z
}
$('#import').onchange=async e=>{
 try{
  if(!e.target.files.length)return;
  let f=JSON.parse(await e.target.files[0].text());if(f.format!=='yanmo1')throw Error();
  const records=f.records.map(sanitize),merge=new Map(db.records.map(x=>[x.id,x]));
  for(const x of records)if(!merge.has(x.id)||merge.get(x.id).updated<x.updated)merge.set(x.id,x);
  let tmp={records:[...merge.values()],pins:[...new Set([...db.pins,...f.pins.filter(y=>allYears.includes(y))])],prefs:db.prefs};
  localStorage.setItem(key,JSON.stringify(tmp));db=tmp;render();toast('备份已合并，重复记录保留较新的版本。')
 }catch{modal.close();toast('备份格式有误或空间不足，原记录已保留。')}
 finally{e.target.value=''}
};
function help(){pop('使用帮助',`<div class="explain"><h4>试卷与科目</h4><p>默认英语一，首页和选卷窗口均可切换。2010 年起两科独立保存，1980–2009 年为共用历史卷。部分早期材料仅收录指定题型。2027 年为回忆版。</p><h4>模考与练习</h4><p>首页日期旁的铅笔可修改个人目标日期。点击试卷年份，选择整卷或分项。整卷倒计时 180 分钟，到时交卷。分项可多选，可一键全选阅读。所有选项共用一次计时，可选正计时或自定倒计时。倒计时结束后继续作答，红字显示超时和累计总用时，手动交卷后结束。已完成指交过整卷，完成一个分项会保留练习记录。</p>
 <h4>试卷精读</h4><p>交卷后点题号，按定位句、选项和思路复盘。原文可切换双语与精读，点击段号可回看证据。错因根据干扰项推测，可自行修改，错题本可按错因筛选。点击题库中带精读标记的试卷也可直接精读，含全部答案，不会产生答卷。</p><h4>答题和标注</h4><p>点击选项作答，再点一次取消。点击文中题号定位题目。原卷图可点放大镜，扫描页没有文字层时请用小旗标记。可选中文字的页面点击荧光笔即可高亮，橡皮擦清除当前部分高亮。用小旗标记待查题，打开答题卡跳转。</p><p>电脑可用左右方向键切换题目，A–H 选答案，F 标记普通选择题。手机顶部切换原文与答题。</p>
 <h4>保存与恢复</h4><p>切换标签页不会停表。暂停或正常离开页面会保存进度，下次可从首页继续。建议定期在设置中导出备份，并始终用同一浏览器、同一路径打开网站。</p>
 <h4>评分</h4><p>主观题按 0.5 分步长自评。译文仅供对照，未答计零分。自评时可先看内容准确性和任务完成度，再看语言、逻辑及格式。</p></div>`,true)}
function audit(){
 const entry=(y,q,label,reason=notes[y+'-'+q])=>{
  const title=year(y)+(y>10000?' 英二':y>=2010?' 英一':' 统考')+' · 第 '+q+' 题';
  return `<div class="an-row"><button type="button" data-do="openStudy:${y}:${q}" aria-label="${title}，查看精读"><span>${title}</span><b>${label}</b>${icon('chevron-right',16)}</button><p>${esc(reason)}</p></div>`
 };
 const section=(title,body,open=false)=>`<details class="an-group" ${open?'open':''}><summary>${title}</summary>${body}</details>`;
 pop('答案核验 · 请考后查看',`<div class="explain an">
  <div class="soft">66 套试卷中，2,629 道客观题自动计分，489 道主观题自评。2027 年为回忆版，英一第 24 题暂不计分。本站未取得官方评分细则。</div>
  <p class="an-hint">点题号进入精读，不会增加模考记录。</p>
  ${section('本轮判分更正 · 4 题',
   entry(1991,4,'D → C','随卷解析认可 art，排除 performance。卷面 art 对应 C。')+
   entry(1990,4,'A → C','随卷解析选用 present-day 修饰 writer，实际卷面对应 C。')+
   entry(1984,21,'D → C','题面已有 with，C 的 come up 与它连用表示提出。')+
   entry(1980,43,'C → A','A 的 the less 与前句 the more 成对。C 在比较级前少了 the。'),true)}
  ${section('有分歧的题目与计分依据',
   entry(2027,24,'暂不计分')+entry(2027,42,'保留 G')+entry(12026,30,'计 A · 倾向 D')+
   entry(12025,30,'保留 C')+entry(2023,33,'保留 A')+entry(2013,27,'计 A · 倾向 D')+
   entry(2009,34,'计 C · 倾向 A')+entry(1998,29,'保留 D')+entry(1997,28,'计 B · 倾向 A')+entry(1994,11,'计 D · 倾向 C'))}
  ${section('题面与译文勘误',
   entry(12026,15,'保留 C','随卷第 15 空后重复印了 in。选项 C 已含 in，网页题面已校正。')+
   entry(12021,24,'保留 C','失业率的国别顺序与当时两国公报不符，题内标明差异，不影响医护人员短缺这一结论。')+
   entry(12018,46,'并列关系','科幻作品与工具书并列，都是以往的读物。参考译文误把两者当成前后变化。')+
   entry(12012,46,'人才外流','best and brightest 指优秀人才，随卷误译为美好前景。下句的 These 和后文的人才流失能帮助判断。')+
   entry(12011,46,'数字上限','题面为 0.2 至 7.0 克，配套参考译文把上限误写成 0.7 克。')+
   entry(12010,46,'关键词','可持续性与个人生活难以为继形成呼应。随卷译成承受力，丢失了两层含义之间的联系。')+
   entry(2004,41,'译文错配','题目讲古希腊人如何理解语言与思维。随卷给出欧洲传媒集团的译文，站内按原文另译。'))}
  ${section('此前已更正的两题',entry(2019,40,'D → A')+entry(2013,6,'B → D'))}
  ${section('早年试卷与其他说明',`<p><b>1980 年 · 35</b>　按配套 C 计分，D 在正式要求的语境下也能成立。</p><p><b>1980 年 · 43</b>　原卷 C 的 better 前缺 the，A 具备完整的 the more …, the less … 结构，按 A 计分。</p><p><b>1981 年 · 41</b>　配套 by 缺第二个尺寸，按实印句末可填 across 或 wide。第 48 题主语是我们，应译 we。第 7 题的 B 也能成句。</p><p><b>1982 年 · 辨错</b>　第 25 题 C、D 均有问题。第 28 题按 A，我更倾向 E。第 30 题按 C，注意集合名词指整体或成员会改变搭配。</p><p><b>1983 年 · 21</b>　配套按 A，把 Because of 改为 Because。卷面 D 也有残缺，were heatedly 后缺少动作。第 24 题按 A，suprising 另为拼写错误。第 44 题 A 只是一种可能的推断。</p><p><b>1984 年 · 21</b>　卷面已给出 with，表示提出新答案应填 come up。随卷答案 D 为 come on，现按 C 计分。第 17 题按 steam 理解。第 45 题按 A，隔绝空气是文中明确写出的做法，原因是推断。</p><p><b>1985 年 · 53</b>　随卷答案写作 must have down，动词 do 的过去分词应为 done。第 5 题按 D 计分，若要表达另一双好得多，A 也能成立。第 75 句 collect 在配套译文里误作“手机”。</p><p><b>1986 年 · 1</b>　按 A 计分，an hour or more 也能成立，含义为至少一小时。第 27 题 immediately 只说很快获录取，随卷译文额外补了“一毕业”。</p><p><b>1987 年 · 19</b>　按 C 计分，原文说无法比较，没明说古代不记用时。奥运圣火采集地卷面作 Mount Olympus，实际在奥林匹亚。第 32 题后一句 could not help but improve 意为必然改善，配套译文误加了“不能解决问题”。</p><p><b>1988 年 · 7</b>　按 C 计分，look back at 也可接一段时间。第 18 题 B 中 all 强于原文。第 19 题 D 是根据家电举例作的推断。翻译末段的 male grade school teachers 指男性小学教师，配套漏译“男性”。</p><p><b>1989 年 · 11</b>　按 A 计分。提问更像怀疑外星来访，不能严格推出否定所有不明飞行物，C 的卷面措辞也不完整。第 13 题 D 针对人类自居至高的心态，may 表示可能。翻译第三段 retrained 指重新接受培训，配套译成“有局限”有误。</p><p><b>1990 年 · 4</b>　随卷解析选 present-day、排除 today，却把字母写成 A。核对本卷选项后改按 C 计分。阅读说明与实际篇数不一致，按卷面三篇共十题作答。</p><p><b>1991 年 · 4</b>　随卷解析认可 art、排除 performance，却把答案字母写成 D。核对本卷选项后改按 C 计分。第 25 题沿用 A，原文 frontier 更可能指美国西部边疆，四项均不够严密。</p><p>1991 和 1992 年写作要求使用给定首句，随卷题页却只有提纲。本站按自拟首句练习，标题不计，正文含首句 120 至 150 词。</p><p>1993 年第 16 题随卷作 Frederick Ⅰ，萨林贝内记述中的人物是腓特烈二世。第 33 题 manage to 指得以做到，参考译作“力求”漏了结果。随卷有篇作文标为 224 词，题面上限为首句之外 150 词。</p><p>1994 年第二篇阅读的 113 million 应为 1.13 亿，配套译文误为 1.3 亿。第 24 题 D 按并非每一类都大幅增长来选，原文没有给出各类在预测年份的具体数字。</p><p>1995 年第 21 题按 A 计分。原文预期电子邮件很快会参与大规模信息传递，未比较它与电视、广播的份额。A 的 dominant 偏强，C 又把免去出差说成缩短会议。</p><p>1996 年第 17 题按 C 计分。Royal Charter 是王室授予的特许状，和另行签订的协议有别。四个选项都没有直接说准。</p><p>1998 年第 29 题随卷答案表给 C，站内按 D 计分。文章末句把大陆移动归给先前理论，热点引起裂隙、形成新海洋是前一句直接写明的。</p><p>1999 年第 35 题随卷译文把两种史料考证方法误作内外人士的评论。第 32 题外界提出质疑，也不等于外界一致否认史学。第 24 题 C 明确未达共识，A 提到的立法只有可能性。</p><p>2000 年第 16 题按 B 计分。原文只说中上阶层相对部落的选择作用减弱，不能推断两组都几乎不起作用。第 24 题按 D 计分。作者明确谈到生活方式变化，将其归因于西方价值观还需要额外推断。</p><p>2001 年第 29 至 32 题在随卷答案 PDF 中误标为 26 至 32，四个字母 BDCA 按第三篇阅读顺序对应，计分正确。</p><p><b>2002 年 · 36</b>　配套计分 B。文章依据当时关于州禁令的判决，缺少宪法层面的权利保障不能单独推出各地一律违法。第 37 题 C 概括的是该文对裁决影响的理解。</p><p>2004 年第 41 题随卷答案 PDF 错配了讲欧洲传媒集团的译文。原文讲古希腊人对语言和思维关系的看法，站内依原句翻译。</p><p>1986–1990 年共 40 分，1991–1993 年共 75 分，1994–2004 年共 80 分。2000 年第 33 题、2010 年第 47、48 题和 2017 年第 46、49、50 题恢复题号。2022 年新题型按 PDF 补全 C 标签和 F 选项。</p>
 <p>译文已校订，包括 2019 年第 50 题中 reproducible 的“可重复”，以及 2020 年第 46 题的“文艺复兴”。无附答年份的译文为补写参考，作文自行评分。</p>`)}
  <div class="space"><a href="核验报告.html" target="_blank" rel="noopener">逐年核验报告与参考来源 ↗</a></div>
 </div>`,true)
}
function render(){
 const [h,id,n]=location.hash.slice(1).split('/');
 halt();modal.close();route=h||'home';r=null;window.scrollTo(0,0);
 const x=db.records.find(a=>a.id===id);document.title='研墨 · 考研英语真题模考（普通版）';
 if(x&&['exam','review','result'].includes(h)){
  r=x;document.title=labelYear(r.y)+' · '+modeName(r)+' · 研墨';
  if(r.end&&h!=='review')return report();
  const target=Number(n)||(!r.end?r.last:0);
  const ix=x.ids.findIndex(i=>pool(x.y)[i].qs.some(q=>q.n===target));r.index=ix<0?0:ix;
  focusN=ix<0?current().qs[0].n:target;mobileSide=r.end&&n?'answer':'text';
  if(!r.end){r.at=r.at||now();r.updated=now();save()}
  if(Study.on(r))return Study.start();
  exam();if(ix>=0)jump(focusN,'resume');return
 }
 if(h==='study'&&Study.has(+id))return Study.preview(Number(n),+id);
 if(h!=='wrong')Study.resetFilter();
 if(h==='history')historyPage();else if(h==='wrong')wrongPage();else home()
}
document.addEventListener('pointerdown',e=>{if(e.target.closest('[data-do="highlight"]'))e.preventDefault()});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]');if(!b)return;
 const [cmd,v,w]=b.dataset.do.split(':'),n=Number(v),x=db.records.find(x=>x.id===v);
 switch(cmd){
 case 'openStudy':go('study/'+(n||2018)+'/'+(Number(w)||1));break;
 case 'close':modal.close();break;
 case 'home':case 'history':case 'wrong':go(cmd);break;
 case 'sort':asc=!asc;page=1;drawCards();break;
 case 'grid':case 'list':db.prefs.list=cmd==='list';save();drawCards();break;
 case 'filter':filter=v;page=1;drawCards();break;
 case 'pin':db.pins.includes(n)?db.pins.splice(db.pins.indexOf(n),1):db.pins.push(n);save();drawCards();break;
 case 'page':page=n;drawCards();$('#papers').scrollIntoView({behavior:'smooth'});break;
 case 'subject':{
   db.prefs.subject=n;years=library();page=1;filter='全部';save();home();if(w)selectYear(w);break}
 case 'magnify':magnify(n);break;
 case 'select':selectYear(v);break;
 case 'date':dateDialog();break;
 case 'resetDate':$('#target').value=defaultTarget;break;
 case 'start':case 'paper':case 'practice':pick(n,cmd);break;
 case 'begin':begin(n);break;
 case 'retry':{
  const a=db.records.find(a=>!a.end&&a.y===n&&a.mode==='part'&&a.ids.length===1&&a.ids[0]===+w);
  if(a)go('exam/'+a.id);else begin(n,[+w]);break}
 case 'again':{
  const old=db.records.find(a=>!a.end&&a.y===x.y&&a.mode===x.mode&&a.ids.join(',')===x.ids.join(',')&&practiceLimit(a)===practiceLimit(x));
  if(old)go('exam/'+old.id);else if(x.mode==='full')pick(x.y,'start');else begin(x.y,x.ids,x.minutes||0);break}
 case 'resume':go('exam/'+v);break;
 case 'settings':case 'type':settings(cmd==='type');break;
 case 'theme':db.prefs.dark=!db.prefs.dark;preferences();save();if(modal.open)settings(!!r&&!!$('.exam'));else{const b=$('[data-do="theme"]');if(b)b.innerHTML=icon(db.prefs.dark?'sun':'moon',20)}break;
 case 'size':db.prefs.size=Math.max(15,Math.min(26,db.prefs.size+n));save();preferences();fitText();settings(!!$('.exam'));break;
 case 'exportWork':exportWork();break;case 'backup':backup();break;case 'restore':$('#import').click();break;
 case 'help':help();break;case 'audit':audit();break;
 case 'screen':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>toast('当前浏览器不支持全屏'));break;
 case 'pause':pause();break;case 'run':run();break;
 case 'sheet':sheet();break;case 'submit':submit();break;case 'finish':finish();break;
 case 'result':go('result/'+(v||r.id));break;
 case 'review':go('review/'+r.id+'/'+n);break;
 case 'past':go('review/'+v+'/'+w);break;
 case 'section':jump(pool(r.y)[r.ids[n]].qs[0].n,'section');break;
 case 'jump':jump(n,b.matches('.gapbtn')?'gap':'card');break;
 case 'side':mobileSide=v;updateExam();fitText();if(v==='answer')jump(focusN,'gap');break;
 case 'prev':case 'next':{
  const qs=questions(r),q=qs[qs.indexOf(qby(focusN))+(cmd==='prev'?-1:1)];
  if(q)jump(q.n,'nav');else if(cmd==='next')r.end?go('result/'+r.id):submit();break}
 case 'choose':choose(n,w);break;
 case 'flag':if(!r.flags[n])r.flags[n]=true;else delete r.flags[n];focusN=n;r.updated=now();save();updateExam();break;
 case 'highlight':highlight();break;
 case 'erase':delete r.marks[r.ids[r.index]];r.updated=now();save();$('#reader').innerHTML=reading(current());fitText();updateExam();break;
 case 'chartZoom':pop(labelYear(r.y)+' · 写作图表',WritingCharts.draw(r.y),true);break;
 case 'zoom':pop(year(r.y)+' 年写作配图',`<img class="artview" src="${PAPERS[r.y].art}" alt="作文配图">${artTitle(r.y)}`,true);break;
 case 'remove':pop('删除这条记录？',`<p>删除 ${labelYear(x.y)} · ${modeName(x)}的作答、标注和自评。此操作无法撤销。</p><div class="mfoot">${btn('close','取消')+btn('delete:'+v,'确认删除','trash-2','danger')}</div>`);break;
 case 'delete':db.records=db.records.filter(z=>z.id!==v);save();render();break;
 }
});
document.addEventListener('focusin',e=>{if(e.target.matches('[data-text]')){focusN=+e.target.dataset.text;updateExam()}});
document.addEventListener('input',e=>{if(e.target.matches('[data-text]')&&!r.end){const n=+e.target.dataset.text;r.a[n]=e.target.value;r.last=n;focusN=n;r.updated=now();save();updateExam()}});
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.matches('[data-grade]')&&r.end){const n=+el.dataset.grade;if(el.value==='')delete r.grade[n];else r.grade[n]=+el.value;focusN=n;r.updated=now();save();if(Study.live())Study.grade();else updateExam()}
 if(el.id==='wrongYear'){wrongYear=+el.value;Study.resetFilter();wrongPage()}
 if(el.id==='wrongKind'){wrongKind=el.value;Study.resetFilter();wrongPage()}
});
document.addEventListener('keydown',e=>{
 if(!r||!$('.exam')||modal.open||e.ctrlKey||e.metaKey||e.altKey||e.target.matches('input,textarea,select')||e.repeat)return;
 const k=e.key.toUpperCase();
 if(k==='ARROWRIGHT'||k==='ARROWLEFT'){e.preventDefault();$(k==='ARROWRIGHT'?'.next':'.prev').click()}
 else if(k==='F'&&Study.live())Study.markFlag();
 else if(k==='F'&&!current().pool&&!qby(focusN).letters&&!(qby(focusN).opts?.length>5))$('#q'+focusN+' .fl').click();
 else if(!r.end&&/^[A-HT]$/.test(k)&&qby(focusN).key)choose(focusN,k);
});
window.addEventListener('hashchange',render);
window.addEventListener('pagehide',halt);
window.addEventListener('pageshow',e=>{if(e.persisted)render()});
window.addEventListener('beforeunload',halt);
window.addEventListener('resize',fitText);setInterval(tick,500);render();