'use strict';
// 普通版。试卷题号沿用原题库，复盘与答题共用同一份作答记录。
const Study=(()=>{
 const books={2018:window.LESSON_2018,...window.YM_LESSONS};
 for(const [year,lesson] of Object.entries(books)){
  if(!lesson?.patch)continue;
  for(const [i,changes] of Object.entries(lesson.corrections||{})){
   const part=PAPERS[year].sections[i],{questions,...update}=changes;
   Object.assign(part,update);
   if(questions)for(const q of part.qs)if(questions[q.n])Object.assign(q,questions[q.n]);
  }
  for(const part of PAPERS[year].sections)for(const q of part.qs){
   const edit=lesson.patch[q.n];if(!edit)continue;
   q.stem=edit.stem;q.opts=edit.opts;delete q.pic;
  }
 }
 const variants={'12026-30':'D','1980-35':'D','1981-7':'B','1982-25':'C','1982-28':'E','1982-30':'E','1983-21':'D','1994-11':'C','1997-28':'A','2013-27':'D','2009-34':'A'};
 const alternate=(y,n)=>variants[y+'-'+n];
 const has=y=>Object.hasOwn(books,y)&&!!books[y]?.items;
 const item=(y,n)=>books[y]?.items[n], detail=n=>item(r.y,n), text=()=>books[r.y].texts[r.ids[r.index]];
 const writing=()=>['short','essay'].includes(current().type);
 const label=i=>text()?.single?'第 '+(text().single+i)+' 题':text()?.arrange||current().pool&&!text()?.source?ABC[i]+' 段':'第 '+(i+1)+' 段';
 const letterAt=(q,i)=>(q.letters||ABC)[i];
 const on=x=>has(x?.y)&&!!x?.end, live=()=>on(r)&&!!$('.study');
 const evidenceNames={
  2:['误信','复现'],9:['心境','行为'],15:['示范','验证'],17:['误导','复现'],18:['合作','推论'],
  21:['风险最高','低薪者','所有者'],22:['他人观点','中期风险','作者主张'],23:['重点','干扰项'],24:['风险','措施','目标'],25:['教育','创业','税收'],
  26:['青年调查','信任度'],27:['原词','释义'],28:['目的','方法','范围'],29:['首因','解释'],30:['能力','分享','点题'],
  32:['主体','行动'],33:['监管者','作者'],34:['设问','关键'],35:['潜力与风险','警示'],37:['施压','立法','后果'],38:['措施','效果'],39:['措辞','遗漏','态度'],40:['最低限度','短期','长期'],
  41:['现名','旧称'],42:['转场','动因'],43:['立项','动工','工期'],44:['总述','南翼','东翼'],45:['概述','例证']
 };
 const evidenceLabel=k=>(r.y===2018&&evidenceNames[focusN]?.[k])||(!qby(focusN).key?(text().parts?'第 '+text().parts[k][2]+(text().blocks?' 段':' 句'):text().heading||'译文'):detail(focusN).quotes.length>1?'证据 '+(k+1):'定位句');
 const tags=['','定位偏差','同义替换','偷换概念','过度推断','词义搭配','长难句','逻辑关系','范围与主次','审题疏忽','时间不足','其他','答案存疑'];
 const causeHint=['','只读了附近的熟词。先核对题干限定的段落、机构和人物。','还原原文和选项中含义相同的两种说法。','逐一核对主语、动作和对象，有没有换了讨论对象？','删去原文没有给出的前提，特别留意绝对语气。','把选项放回原句，比较常用搭配和语境义。','剥掉插入语，先找主谓，再补回从句。','确认转折、因果、对比或时间先后关系。','检查选项是否把局部写成全部，或遗漏关键限定。','下次先圈出问法和限定词，再查证选项。','先保住容易题，给难题设定二次回看的时间。','重做前，试着用自己的话解释选错和改正的原因。','所选答案有原文依据。先比较两种解释，不要把参考答案的分歧当成能力缺口。'];
 const suggested=(x,q)=>on(x)&&qstate(x,q)==='wrong'?item(x.y,q.n)?.choices?.[(q.letters||ABC).indexOf(x.a[q.n])]?.[0]||0:0;
 const reason=(x,q)=>suggested(x,q)?x.causes?.[q.n]||suggested(x,q):0;
 const misses=x=>questions(x).filter(q=>q.key&&qstate(x,q)==='wrong');
 const fill=t=>t.replace(/\{(\d+)\}/g,(_,v)=>{const q=qby(+v);return current().type==='new'?'〔'+v+' '+q.key+'〕':q?.opts?.[(q.letters||ABC).indexOf(q.key)]||text()?.fills?.[v]||''}).replace(/ +:/g,':');
 const ui={mode:0,side:'answer',only:false,model:0,pos:0,filter:0};
 const link=(action,caption,css='',more='')=>`<button type="button" class="${css}" data-study="${action}" ${more}>${caption}</button>`;
 const circle=(action,ic,caption,active=false)=>link(action,icon(ic,17),'icon '+(active?'lit':''),`title="${caption}" aria-label="${caption}"`);
 const title=(s,ic='book-open')=>`<h3 class="st-heading">${icon(ic,17)}${s}</h3>`;
 const seq=()=>ui.only?misses(r):questions(r);
 function preview(n,y=2018){
  r={id:'study',y,mode:'full',ids:pool(y).map((s,i)=>i),a:{},grade:{},marks:{},flags:{},end:1,index:0,preview:true};
  focusN=flat(y).some(q=>q.n===n)?n:flat(y)[0].n;
  r.index=r.ids.findIndex(id=>pool(r.y)[id].qs.some(q=>q.n===focusN));
  start()
 }
 function start(){
  Object.assign(ui,{mode:0,side:'answer',only:false,model:0,pos:0});
  paint()
 }
 function nav(n){
  const i=r.ids.findIndex(id=>pool(r.y)[id].qs.some(q=>q.n===n));
  if(i<0)return;
  if(!seq().some(q=>q.n===n))ui.only=false;
  r.index=i;focusN=n;ui.side='answer';ui.pos=0;ui.model=0;
  modal.close();
  history.replaceState(null,'',r.preview?'#study/'+r.y+'/'+n:'#review/'+r.id+'/'+n);
  paint();
 }
 function counter(q){
  if(alternate(r.y,q.n))return `<span class="study-state gold">${r.a[q.n]?'你的答案 '+esc(r.a[q.n])+'　':''}计分答案 ${q.key} · 有分歧</span>`;
  const st=r.preview?'sample':qstate(r,q);
  const a=r.a[q.n],n=q.n;
  if(q.disputed)return `<span class="study-state gold">${a?'你的答案 '+esc(a)+'　':''}争议题 · 不计分</span>`;
  if(!q.key)return `<span class="study-state">${r.preview?(writing()?'3 篇范文':text().heading||'译文精讲'):!a?.trim()?'未作答':r.grade[n]!=null?'自评 '+r.grade[n]+' 分':'待自评'}</span>`;
  return `<div class="study-state">${r.preview?'':st==='blank'?'<span>未作答</span>':st==='right'?'<span class="correct">回答正确</span>':`<span class="danger">你的答案 <b>${a}</b></span>`}<span class="correct">正确答案 <b>${q.key}</b></span></div>`
 }
 function tabs(){
  return r.ids.map((id,i)=>{
   const s=pool(r.y)[id],ns=s.qs.filter(q=>!ui.only||qstate(r,q)==='wrong');
   if(!ns.length)return '';
   return link('to:'+ns[0].n,name(s),'st-tab'+(i===r.index?' on':''),i===r.index?'aria-current="true"':'')
  }).join('')
 }
 function navNum(q){
  const n=q.n,c=r.preview?'':qstate(r,q);
  return link('to:'+n,n,'st-num '+c+(n===focusN?' on':'')+(r.flags[n]?' flagged':''),`aria-label="第 ${n} 题${c==='wrong'?'，答错':c==='right'?'，答对':''}"${n===focusN?' aria-current="true"':''}`)
 }
 function footBar(){
  const list=seq(),i=list.findIndex(q=>q.n===focusN),last=i===list.length-1;
  const wrongs=misses(r);
  return `<div class="study-foot row spread"><div class="row">
  ${link('sheet',icon('layout-grid',16)+'<span>题号导航</span>','st-flat','aria-label="题号导航"')}
  <span class="st-count"><strong>${i+1}</strong> / ${list.length}</span>
  ${wrongs.length?link('only',`<i></i>只看错题 <b>${wrongs.length}</b>`,'st-toggle '+(ui.only?'on':''),'aria-pressed="'+ui.only+'"'):''}</div>
  <div class="row">${link('prev',icon('chevron-left',16)+'上一题','btn prev',i<=0?'disabled':'')}${link('next',(last?(r.preview?'返回题库':'返回成绩'):'下一题')+icon('chevron-right',16),'btn main next')}</div></div>`
 }
 function paint(){
  const s=current(),q=qby(focusN),n=q.n,info=detail(n);
  const more=r.preview?'返回题库':'返回成绩';
  document.title=`${labelYear(r.y)} · 第 ${n} 题 · 研墨精读`;
  root.innerHTML=`<main class="exam study" data-side="${ui.side}">
  <header class="study-top"><div class="row">
  ${circle('exit','arrow-left',more)}
  <i class="vline"></i><img src="assets/logo.svg" width="28" height="28" alt="研墨">
  <h1>${labelYear(r.y)}</h1><span class="st-edition">${r.preview?'试卷精读':'作答复盘'}</span>
  </div><div class="row st-tools">
   ${ib('type','type','显示设置')+ib('screen','maximize','切换全屏','desktop')}
   ${link('exit',more,'btn mini')}</div></header>
   <nav class="study-nav" aria-label="试卷分项">${tabs()}</nav>
   <div class="st-smallnav">${link('side:text',icon('book-open',16)+(writing()?'写作题目':'原文精读'))+link('side:answer',icon('notebook-pen',16)+(writing()?'范文讲评':'逐题解析'))}</div>
   <div class="st-grid">
    <article class="panel st-source"><div id="reading-tools" class="st-bar"></div>
    <div class="scroll st-scroll textscroll" tabindex="0" aria-label="原文与精读"><div id="st-intro"></div><div class="reader ${s.type}" id="reader" lang="en"></div></div></article>
    <section class="panel st-solutions">
    <div class="st-bar"><div class="st-nums">${s.qs.filter(q=>!ui.only||qstate(r,q)==='wrong').map(navNum).join('')}</div>
     ${r.preview?'':circle('flag','flag',r.flags[n]?'取消标记':'标记此题',!!r.flags[n])}</div>
    <div class="scroll st-scroll qscroll" tabindex="0" aria-label="第 ${n} 题解析">
     <div id="q${n}" data-n="${n}" class="st-question">
      <div class="row spread st-meta"><div class="row"><b>${n}</b><span>${writing()?name(s):!q.key?name(s):info.kind}</span>${q.disputed?'':`<small>${q.pt===2/3?'⅔':q.pt} 分</small>`}</div>${counter(q)}</div>
      ${q.key?solve(s,q,info):manual(s,q,info)}
     </div>
    </div>
    </section>
   </div>${footBar()}</main>`;
  buildSource();
  for(const elt of [$('.st-tab.on'),$('.st-num.on')])if(elt)elt.parentElement.scrollLeft=Math.max(0,elt.getBoundingClientRect().left-elt.parentElement.getBoundingClientRect().left-elt.parentElement.clientWidth/2+elt.offsetWidth/2);
  requestAnimationFrame(()=>locate(0));
 }
 function tools(){
  const modes=['原文','双语','精读'];if(current().sheets&&!writing())modes.push('卷面');
  $('#reading-tools').innerHTML=writing()?`<div class="row">${icon('book-open',17)}<b>写作要求</b></div>${current().sheets?ib('magnify','zoom-in','放大卷面'):''}`:
    `<div class="st-modes" role="group" aria-label="阅读方式">${modes.map((m,i)=>link('mode:'+i,m,ui.mode===i?'on':'','aria-pressed="'+(ui.mode===i)+'"')).join('')}</div>
    <div class="row">${r.preview||current().sheets&&(ui.mode!==3||!current().sheets.some(p=>p.lines))?'':ib('highlight','highlighter','高亮选中文字')+circle('erase','eraser','清除本节笔记高亮')}${ui.mode===3?ib('magnify','zoom-in','放大卷面'):link('locate:0',icon('focus',16)+'定位','st-flat st-locate')}</div>`
 }
 function cueText(q){
  if(text()?.single)return text().source[q.n-text().single];if(q.n>40)return '第 '+q.n+' 题';
  const p=(text().source||current().text).find(t=>t.includes('{'+q.n+'}')),key='{'+q.n+'}',i=p.indexOf(key);
  return '… '+fill(p.slice(0,i)).trim().split(/\s+/).slice(-8).join(' ')+' ____ '+fill(p.slice(i+key.length)).trim().split(/\s+/).slice(0,9).join(' ')+' …'
 }
 function markQuote(p,raw,index){
  // 原卷题号用按钮展示，不占用用户笔记的字符位置。
  const needle=raw.replace(/\{\d+\}/g,''),nodes=[],walk=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);
  let text='';
  while(walk.nextNode()){
   let node=walk.currentNode;
   if(node.parentElement.closest('button,.st-extra'))continue;
   nodes.push([node,text.length]);text+=node.data
  }
  const start=text.indexOf(needle),stop=start+needle.length;
  if(start<0)return;
  for(let [node,base] of nodes){
   const a=Math.max(0,start-base),b=Math.min(node.length,stop-base);
   if(a>=b)continue;
   if(b<node.length)node.splitText(b);
   if(a)node=node.splitText(a);
   const span=document.createElement('span');span.className='st-evidence';span.dataset.evidence=index;
   node.replaceWith(span);span.append(node)
  }
 }
 function buildSource(){
  tools();
  const s=current(),d=detail(focusN),a=text(),target=$('#reader');
  if(ui.mode===3&&!s.sheets){ui.mode=0;tools()}
  const sheet=s.sheets&&(ui.mode===3||writing());
  target.classList.toggle('facsimile',!!sheet);
  $('#st-intro').innerHTML='';
  if(sheet){target.innerHTML=reading(s);applyMarks();fitText();return}
  const src=a?.source?{...s,sheets:null,text:a.source,pool:a.pool,order:a.order,intro:a.intro,qs:s.qs.map(q=>({...q,stem:q.stem||detail(q.n)?.quotes?.[0]?.[1]}))}:s;
  target.innerHTML=reading(src);if(!a?.source)applyMarks();
  if(!a)return;
  if(a.single||a.parts){
   const dir=target.querySelector('.dir');if(dir)dir.remove();
   target.querySelector('.intro')?.remove();
  }
  const kind=({grammar:'GRAMMAR',vocab:'VOCABULARY',error:'CORRECTION',blank:'PRACTICE',cne:'TRANSLATION'})[s.type]|| (s.type==='read'?'READING'+(s.index?' '+s.index:''):s.type==='cloze'?'CLOZE':s.type==='trans'?'TRANSLATION':'PART B');
  $('#st-intro').innerHTML=`<div class="st-article-title"><span>${kind}</span><h2>${a.title}</h2></div>${a.sourceNote?`<div class="st-note">${esc(a.sourceNote)}</div>`:''}${ui.mode===2?`<div class="st-flow">${icon('layers-3',16)}<span>${a.flow}</span></div>`:''}`;
  if(s.type==='new'&&src.order){
   const order=$('.study .order');
   order.innerHTML=[...src.order].map((c,i)=>{
    const n=40+Number(c);
    return Number.isFinite(n)?link('to:'+n,qby(n).key,'st-order-letter '+(n===focusN?'on':''),`title="第 ${n} 题"`):`<span>${c}</span>`
   }).join(' · ');
  }
  const ps=$$('#reader > p:not(.intro)');
  for(const [i,par] of ps.entries()){
   const part=a.paras[i],id=a.single?String(a.single+i):a.arrange||src.pool&&!a.source?ABC[i]:('0'+(i+1)).slice(-2);
   par.classList.add('st-par');par.dataset.para=id;
   let active=[];
   if(a.heads?.[i]&&par.firstChild?.nodeType===3){
    const node=par.firstChild,head=document.createElement('strong');
    node.splitText(a.heads[i].length);node.replaceWith(head);head.className='st-section-head';head.append(node)
   }
   d.quotes.forEach(([j,raw,cn],k)=>{
    if(j!==i)return;
    active.push([k,cn]);markQuote(par,raw,k);
   });
   if(active.length)par.classList.add('st-hit');
   const plus=(body,cls='')=>`<div lang="zh-CN" class="st-extra ${cls}">${body}</div>`;
   if(ui.mode===2)par.insertAdjacentHTML('beforebegin',plus(part.title,'st-minihead'));
   let extra='';
   if(ui.mode>=1)extra+=plus(part.cn,'st-cn');
   else if(active.length)extra+=plus(active.map(([k,cn])=>`<div><strong>${evidenceLabel(k)}</strong>${cn}</div>`).join(''),'st-key-cn');
   if(ui.mode===2){
    extra+=plus(`<div class="st-vocab">${part.vocab.map(([term,cn])=>`<p><b>${term}</b>${cn}</p>`).join('')}</div><details class="st-syntax" ${active.length?'open':''}><summary>${a.single?'句法与用法':'长难句拆解'}${icon('chevron-down',15)}</summary><p class="st-en">${fill(part.syntax[0])}</p><p>${part.syntax[1]}</p></details>`,'st-notes')
   }
   par.insertAdjacentHTML('afterend',extra);
  }
  for(const el of $$('#reader .gapbtn')){
   const q=qby(+el.dataset.gap);el.classList.toggle('here',q.n===focusN);
   if(a.options){
    const opt=a.options[(q.letters||ABC).indexOf(q.key)];
    el.innerHTML=`<sup>${q.n}</sup>${q.key}`;
    if(opt){const t=document.createElement('span');t.className='st-extra st-insert'+(a.subheads?' st-subhead':'')+(q.n===focusN?' selected':'');t.textContent=' '+opt+' ';el.after(t)}
   }else if(a.fills?.[q.n])el.innerHTML=`<sup>${q.n}</sup>${esc(a.fills[q.n])}`;
   else if(q.opts)el.innerHTML=`<sup>${q.n}</sup>${esc(q.opts[ABC.indexOf(q.key)])}`;
  }
 }
 function locate(k=0){
  if(!live())return;
  const box=$('.textscroll');
  if(!box?.clientWidth)return;
  ui.pos=k;
  $$('.st-ref').forEach((t,i)=>t.classList.toggle('on',i===k));
  const hits=$$('.st-evidence');for(const e of hits)e.classList.toggle('current',Number(e.dataset.evidence)===k);
  const t=hits.find(e=>Number(e.dataset.evidence)===k)||$('.st-hit');
  if(!t){box.scrollTop=0;return}
  const top=box.scrollTop+t.getBoundingClientRect().top-box.getBoundingClientRect().top;
  box.scrollTop=top<box.clientHeight*.60?0:Math.max(0,top-box.clientHeight*.21)
 }


 function citations(s,d){
  return `<div class="st-cites">${d.quotes.map(([p,raw,cn],k)=>link('locate:'+k,`${icon('focus',14)}${label(p)}${d.quotes.length>1?' · '+evidenceLabel(k):''}`,'st-ref',`title="${esc(fill(raw))}"`)).join('')}</div>`
 }
 function solve(s,q,d){
  const n=q.n,chosen=r.a[n],isWrong=suggested(r,q);
  const order=s.type==='new'&&(text().order||!text().source&&s.order), material=text();
  const chain=order?[...order].map(c=>/\d/.test(c)?`<b class="${+c===n-40?'current':''}">${qby(+c+40).key}</b>`:`<span>${c}</span>`).join(' → '):'';
  const options=material.options||material.pool||q.opts||s.pool;
  
  return `${alternate(r.y,q.n)?`<div class="st-note">${esc(notes[r.y+'-'+q.n])}</div>`:''}<div class="st-prompt">${material.options?`<p>${d.stem}</p>`:order?`<p>${d.stem}</p><div class="st-chain">${chain}</div>`:`<p lang="en" class="st-en">${esc(q.stem||cueText(q))}</p><small>${d.stem}</small>`}</div>
   <div class="st-options${material.options?' st-long-opts':''}">${options.map((o,i)=>{
    const letter=letterAt(q,i),ok=!q.disputed&&letter===q.key,pick=letter===chosen,fixed=order&&order.includes(letter);
    const txt=order?text().paras[i].title:esc(o);
    return `<details class="st-opt ${ok?'ok':pick&&!q.disputed?'bad':''}" ${pick||ok&&!chosen||q.disputed&&i===0?'open':''}>
      <summary><b>${letter}</b><span class="${order?'':'st-en'}">${txt}</span>
      ${ok?icon('check',17):pick&&!q.disputed?icon('x',17):fixed?'<small>已给</small>':''}${icon('chevron-down',14)}</summary>
      <p>${d.gloss?`<span class="st-gloss">${esc(d.gloss[i])}</span>`:''}${d.choices[i][1]}</p></details>`
   }).join('')}</div>
   <div class="row spread st-after">${citations(s,d)}${link('opts','展开全部辨析','st-flat')}</div>
   <section class="st-explain">${title('解题关键','target')}<p>${d.why}</p></section>
   ${isWrong?`<div id="my-cause">${causePanel(q)}</div>`:''}
   <div class="st-insight">${title('下次怎么做','feather')}<p>${d.step}</p></div>
   <div class="st-support">${title(order?'衔接证据':'回到原文','book-open')}
    ${d.quotes.map(([i,raw,zh],k)=>link('locate:'+k,`<small>${label(i)} ${icon('focus',14)}</small><span lang="en" class="st-en">${esc(fill(raw))}</span><span>${zh}</span>`,'st-quote')).join('')}
   </div>`
 }
 function causePanel(q){
  const v=reason(r,q),mine=r.causes?.[q.n];
  return `<section class="st-cause"><div class="row spread">${title('错题归因','chart-no-axes-column')}<small>${mine?'已保存你的判断':'按所选干扰项推测，点选可确认'}</small></div>
  <div>${tags.slice(1).map((t,i)=>link('cause:'+(i+1),t,'st-chip '+(i+1===v?'on':''),'aria-pressed="'+(i+1===v)+'"')).join('')}</div>
  <p>${causeHint[v]}</p>${mine?link('cause:0','恢复建议','st-flat'):''}</section>`
 }
 function list(items,cls=''){
  return `<ol class="st-breakdown ${cls}">${items.map(x=>`<li>${Array.isArray(x)?`<b class="st-en">${x[0]}</b>${x[1]}`:x}</li>`).join('')}</ol>`
 }
 function multi(s,d){
  const a=text();
  const shortcuts=a.sections?Object.entries(a.sections).map(([num,v])=>link('part:'+a.parts.findIndex(p=>p[2]===num),esc(v),'st-chip')).join(''):'';
  return `<div class="st-shortcuts">${shortcuts}</div><div class="st-passages">${d.quotes.map(([i,en,cn],k)=>{
   const no=a.parts[k][2],section=a.sections?.[no];
   return `${section?title(esc(section)):''}${link('locate:'+k,`<small>${icon('focus',14)} 第 ${esc(no)} ${a.blocks?'段':'句'}</small><span class="st-en" lang="en">${esc(en)}</span><span>${esc(cn)}</span>`,'st-ref st-quote')}`
  }).join('')}</div>`
 }
 function manual(s,q,d){
  const n=q.n,answer=r.a[n]?.trim(),graded=r.grade[n]!=null,isTr=!d.models;
  const task=text()?.heading,group=text()?.parts;
  const work=r.preview?'':`<div class="st-work">
   <div class="row spread"><strong>我的${isTr?(task?'作答':'译文'):'作文'}</strong>
   ${answer?`<label>自评 <select data-grade="${n}" aria-label="第 ${n} 题自评得分"><option value="">待自评</option>${Array.from({length:q.pt*2+1},(_,i)=>`<option value="${i/2}" ${r.grade[n]===i/2?'selected':''}>${i/2}</option>`).join('')}</select> / ${q.pt}</label>`:'<small>未作答，按 0 分计</small>'}</div>
    ${answer?`<p class="${!isTr?'st-en':''}">${esc(answer)}</p>`:''}</div>`;
  return `<h2>${d.kind}</h2>${work}
  ${isTr?`${group?multi(s,d):`<p class="st-en st-original">${esc(text().fills?d.quotes[0][1].replace(/\{(\d+)\}/g,(_,v)=>+v===n?'_____':text().fills[v]):text().single?d.quotes[0][1]:q.stem||d.quotes[0][1])}</p><div class="st-answerkey">${title(task?'参考答案':'参考译文','pen-line')}<p>${d.quotes[0][2]}</p></div>${citations(s,d)}`}`:''}
  <section class="st-explain">${title(isTr?(task?'判断依据':'翻译思路'):'审题要点','target')}<p>${d.why}</p></section>
  ${isTr?title(task?'关键结构':group?'译法辨析':'拆开这句话','layers-3')+list(d.detail):`<div id="model">${models(d)}</div>`}
  <section class="st-grading">${title(isTr?'建议采分点':'自评清单','clipboard-list')}
   <p class="sm sub">${isTr?(q.pt===d.grading.length/2?'练习时可按每项 0.5 分对照，接受准确的不同表达。':'请根据题意、句法关系和表达质量综合自评，本题满分 '+q.pt+' 分。'):'逐项核对后，可在上方给自己的作文评分。'}以下为练习建议，非官方评分细则。</p>
   ${list(d.grading,'quick')}</section>
  <div class="st-pitfall">${title('常见失分点','circle-dot')}<p>${d.pitfall}</p></div>
  ${isTr?`<div class="st-insight">${title(task?'下次怎么做':'下次怎么译','feather')}<p>${d.step}</p></div>`:''}
  ${answer?link('grade',icon('pen-line',15)+(graded?'调整自评':'回到我的作答并自评'),'btn full'):''}`
 }
 function models(d){
  const m=d.models[ui.model];
  return `<div class="st-model-tabs">${d.models.map((o,i)=>link('model:'+i,o.level,ui.model===i?'on':'','aria-pressed="'+(ui.model===i)+'"')).join('')}</div>
  <div class="st-manuscript">
  <div class="row spread"><span>范文 0${ui.model+1}　·　正文约 ${m.count} 词${detail(focusN)?.promptStart?'（不含首句）':''}</span>${link('translate',ui.bilingual?'收起译文':'显示译文','st-flat','aria-pressed="'+!!ui.bilingual+'"')}</div>
  <h3>${m.title}</h3>${m.heading?`<h4 class="st-model-heading st-en" lang="en">${esc(m.heading[0])}</h4>${ui.bilingual?`<p class="st-model-zh">${esc(m.heading[1])}</p>`:''}`:''}
  ${m.paras.map(([en,zh])=>`<p lang="en" class="st-en">${esc(en)}</p>${ui.bilingual?`<p class="st-model-zh">${zh}</p>`:''}`).join('')}</div>
  <section class="st-explain">${title('行文思路','layers-3')}<p>${m.plan}</p></section>
  ${title('亮点表达','highlighter')+list(m.chunks)}
  <div class="st-insight">${title('可迁移句型','feather')}<p class="st-en">${m.pattern[0]}</p><p>${m.pattern[1]}</p></div>`
 }
 function mistakes(x){
  const wrong=misses(x);
  if(!on(x)||!wrong.length)return '';
  const picked=wrong.filter(q=>x.causes?.[q.n]).length;
  const byTag=tags.map((tag,i)=>[tag,wrong.filter(q=>reason(x,q)===i)]).filter(([t,arr])=>arr.length).sort((a,b)=>b[1].length-a[1].length);
  return `<section class="st-pattern"><div class="row spread">${title('错题归因','chart-no-axes-column')}<small>已确认 ${picked} / ${wrong.length} 题</small></div>
  <p>仅统计已作答的错题。未确认的归因按所选干扰项推测，点题号可修改。</p>
  ${byTag.map(([t,arr])=>`<div class="st-stat"><strong>${t}</strong><span>${arr.length} 题</span><div>${arr.map(q=>`<button data-do="review:${q.n}">${q.n}</button>`).join('')}</div></div>`).join('')}</section>`
 }
 function wrongFilters(all){
  const opts=tags.map((label,i)=>[i,label,all.filter(({x,q})=>reason(x,q)===i).length]).filter(([i,l,num])=>i&&num);
  if(!opts.length&&!ui.filter)return '';
  return `<div class="st-filters">${link('filter:0','全部错因','st-chip '+(!ui.filter?'on':''))}${opts.map(([i,l,num])=>link('filter:'+i,l+' '+num,'st-chip '+(ui.filter===i?'on':''))).join('')}</div>`
 }
 function wrongBadge(x,q){
  const id=reason(x,q);
  return id?`<span class="st-reason">${x.causes?.[q.n]?'':'可能 · '}${tags[id]}</span>`:''
 }
 function filter(x,q){return !ui.filter||reason(x,q)===ui.filter}


 function flip(step){
  const qs=seq(),i=qs.findIndex(q=>q.n===focusN)+step;
  if(qs[i])nav(qs[i].n);else if(i>=qs.length)exit()
 }
 function exit(){go(r.preview?'home':'result/'+r.id)}
 function edited(){
  const top=$('.textscroll').scrollTop;
  buildSource();locate(ui.pos);$('.textscroll').scrollTop=top
 }
 function grade(){
  const q=qby(focusN);
  $('.st-meta .study-state').outerHTML=counter(q);
  const b=$('[data-study="grade"]');if(b)b.innerHTML=icon('pen-line',15)+(r.grade[q.n]!=null?'调整自评':'回到我的作答并自评')
 }
 function markFlag(){
  if(r.preview)return;
  if(r.flags[focusN])delete r.flags[focusN];else r.flags[focusN]=true;
  r.updated=now();save();
  const active=!!r.flags[focusN],label=active?'取消标记':'标记此题';
  $('[data-study="flag"]').outerHTML=circle('flag','flag',label,active);
  $('.st-num.on').classList.toggle('flagged',active)
 }
 function jumpAnchor(k){
  if(ui.mode===3){ui.mode=0;buildSource()}
  ui.side='text';$('.study').dataset.side='text';
  locate(k);
  const hit=$('.st-evidence.current');
  if(hit&&!matchMedia('(prefers-reduced-motion:reduce)').matches)hit.animate([{backgroundColor:'var(--st-strong)'},{backgroundColor:'var(--st-hl)'}],{duration:680})
 }
 function syncOpts(){
  if(!live()||!$('.st-options'))return;
  const all=$$('.st-opt').every(e=>e.open);
  $('[data-study="opts"]').textContent=all?'收起选项辨析':'展开全部辨析'
 }
 document.addEventListener('toggle',e=>{if(e.target.classList.contains('st-opt'))syncOpts()},true);
 document.addEventListener('click',e=>{
  const ctl=e.target.closest('[data-study]');if(!ctl)return;
  const [action,val]=ctl.dataset.study.split(':'),num=Number(val);
  if(action==='filter'){ui.filter=num;wrongPage();return}
  if(!live())return;
  switch(action){
  case 'to':nav(num);break;
  case 'exit':exit();break;
  case 'prev':flip(-1);break;
  case 'next':flip(1);break;
  case 'only':ui.only=!ui.only;nav(seq().some(q=>q.n===focusN)?focusN:seq()[0].n);break;
  case 'flag':markFlag();break;
  case 'sheet':pop('题号导航',cardGrid(r,'jump'),true);break;
  case 'side':ui.side=val;$('.study').dataset.side=val;if(val==='text'){fitText();locate(ui.pos)}break;
  case 'mode':{
   const box=$('.textscroll'),y=box.getBoundingClientRect().top;
   const p=$$('.st-par').find(el=>el.getBoundingClientRect().bottom>y+70);
   const id=p?.dataset.para,offset=p?.getBoundingClientRect().top-y;
   const hit=$(".st-evidence.current")?.getBoundingClientRect(),inView=hit&&hit.top>=y-15&&hit.top<y+box.clientHeight;
   ui.mode=num;buildSource();
   const next=id&&$('.st-par[data-para="'+id+'"]');
   if(inView)locate(ui.pos);
   else if(next&&box.scrollTop>10)box.scrollTop+=next.getBoundingClientRect().top-y-Math.min(100,offset);
   else box.scrollTop=0;
   if(!inView){$$('.st-ref').forEach((b,i)=>b.classList.toggle('on',i===ui.pos));$$('.st-evidence').forEach(e=>e.classList.toggle('current',+e.dataset.evidence===ui.pos))}
   break}
  case 'part':{
   const node=$$('.st-passages .st-quote')[num],box=$('.qscroll');
   if(node){box.scrollTop+=node.getBoundingClientRect().top-box.getBoundingClientRect().top-55;locate(num);node.focus({preventScroll:true})}
   break}
  case 'locate':jumpAnchor(num);break;
  case 'erase':delete r.marks[r.ids[r.index]];r.updated=now();save();edited();break;
  case 'opts':{
   const items=$$('.st-opt'),show=items.some(el=>!el.open);
   for(const el of items)el.open=show;syncOpts();break}
  case 'cause':{
   if(!suggested(r,qby(focusN)))break;
   r.causes??={};
   if(num>0&&tags[num])r.causes[focusN]=num;else delete r.causes[focusN];
   r.updated=now();save();$('#my-cause').innerHTML=causePanel(qby(focusN));break}
  case 'grade':$('.qscroll').scrollTop=0;$('[data-grade]')?.focus({preventScroll:true});break;
  case 'model':case 'translate':{
   if(action==='translate')ui.bilingual=!ui.bilingual;else ui.model=num;
   const node=$('#model'),box=$('.qscroll'),top=node.getBoundingClientRect().top-box.getBoundingClientRect().top;
   node.innerHTML=models(detail(focusN));
   if(top<0)box.scrollTop+=top-10;
   break}
  }
 });
 function manualText(y,id,q){
  const d=item(y,q.n),t=books[y]?.texts[id];
  if(!d?.quotes?.length||d.models)return null;
  let prompt=d.quotes.map(row=>row[1]).join('\n');
  if(t?.fills)prompt=prompt.replace(/\{(\d+)\}/g,(_,v)=>+v===q.n?'_____':t.fills[v]||'_____');
  else if(!t?.parts&&!t?.single&&q.stem)prompt=q.stem;
  return {prompt,answer:d.quotes.map(row=>row[2]).join('\n'),label:t?.heading?'参考答案':'参考译文'};
 }
 return {has,item,manualText,alternate,on,live,preview,start,nav,markFlag,edited,mistakes,wrongFilters,wrongBadge,filter,grade,tags,resetFilter:()=>ui.filter=0,reason};
})();
