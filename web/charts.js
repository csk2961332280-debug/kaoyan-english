'use strict';
// 使用试卷题干及数值。保留原始资料文件，作答、放大和复盘均从同一份数值绘制。
const WritingCharts=(()=>{
 const origin=[['两者皆可，取决于内容','47.0'],['国内原创剧目','44.2'],['国外引进剧目','5.2'],['说不清楚','3.6']];
 const factors=[['题材有现实共鸣','55.4'],['题材新颖','52'],['熟悉 / 认可主创','45.1'],['剧目口碑好','44.9']];
 const study=[['阅读专业书籍','52.70'],['加入专业相关社团','44.50'],['参加专业相关讲座或竞赛','43'],['尝试专业相关实践活动','35.60'],['制定学习计划','33.90']];
 const elder=[['完全接受','39.3'],['部分接受','32.8'],['不接受','27.9']];
 const mainConcerns=[['安全','46.3'],['价格','24.9'],['便利','10.7']];
 const appliances=[['2014','75.2','83.7','85.5'],['2017','96.1','91.7','95.3'],['2020','117.7','96.7','101.8'],['2023','145.9','98.2','103.4']];
 function satisfaction(){
  const rows=[['≤40 岁','16.7','50.0','33.3'],['41～50 岁','0.0','36.0','64.0'],['＞50 岁','40.0','50.0','10.0']];
  return `<table class="ym-appliances"><caption>某公司员工工作满意度调查</caption><thead><tr><th scope="col">年龄组</th><th scope="col">满意</th><th scope="col">不清楚</th><th scope="col">不满意</th></tr></thead><tbody>${rows.map(([age,...vals])=>`<tr><th scope="row">${age}</th>${vals.map(v=>`<td>${v}%</td>`).join('')}</tr>`).join('')}</tbody></table>`
 }
 function table(){
  return `<table class="ym-appliances"><caption>近年来全国居民平均每百户年末主要耐用消费品拥有量</caption><thead><tr><th scope="col">年份</th>${['空调','洗衣机','电冰箱（柜）'].map(h=>`<th scope="col">${h}<small>（台）</small></th>`).join('')}</tr></thead><tbody>${appliances.map(([y,...series])=>`<tr><th scope="row">${y}</th>${series.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`
 }
 const prompts={
  2025:[
   ['Read the following email from your classmate Paul and write him a reply.','Dear Li Ming,','I was really excited to hear that you’d invite some young craftsmen to demonstrate their innovative craft-making on campus. May I know more about what they’ll show? Also, I’d like to help with your preparation work. Please let me know what I can do.','Yours, Paul','Write your answer in about 100 words on the ANSWER SHEET. Do not use your own name in the email. Use “Li Ming” instead. (10 points)'],
   ['Write an essay based on the table below. In your essay, you should','1) describe the table briefly,','2) interpret the table, and','3) give your comments.','Write your essay in 160-200 words on the ANSWER SHEET. (20 points)']],
  2026:[
   ['Read the following email from your friend Paul and write him a reply.','Hi Li Ming,','I was really moved by the Chinese families’ handwritten letters you posted yesterday. They are priceless! Could you please tell me a bit more about them? And are they currently on public display somewhere? I’m very keen to see them in person. Thanks.','Yours, Paul','You should write about 100 words on the ANSWER SHEET. Do not use your own name in your email. Use “Li Ming” instead. (10 points)'],
   ['Write an essay based on the charts below. In your essay, you should','1) describe the charts briefly,','2) interpret the charts, and','3) give your comments.','Write your answer in 160-200 words on the ANSWER SHEET. (20 points)']],
  2027:[
   ['Read the following email from your friend Paul and write him a reply.',
    'Dear Li Ming,',"In your last email you suggested I pay a visit to some factories in your hometown and learn about their latest developments. I’d love to do that in the coming weeks. Can you recommend one or two to me? And is it ok if I take my six-year-old daughter with me?",'Paul',
    'Write your answer in about 100 words on the Answer Sheet. Do not use your own name in your email. Use “Li Ming” instead.'],
   ['Write an essay based on the charts below. In your writing, you should','1) interpret the charts, and','2) give your comments.','You should write about 160 words on the ANSWER SHEET. (20 points)']],
  12021:[
   ["Suppose you are organizing an online meeting. Write an email to Jack, an international student, to","1) invite him to participate, and","2) tell him the details.","You should write about 100 words on the ANSWER SHEET.","Do not use your own name. Use “Li Ming” instead. (10 points)"],
   ["Write an essay based on the chart below. In your writing, you should","1) interpret the chart, and","2) give your comments.","You should write about 150 words on the ANSWER SHEET. (15 points)"]],
  12020:[
   ["Suppose you are planning a tour of a historical site for a group of international students. Write them an email to","1) tell them about the site, and","2) give them some tips for the tour.","You should write about 100 words on the ANSWER SHEET.","Do not use your own name. Use “Li Ming” instead. (10 points)"],
   ["Write an essay based on the following chart. In your writing, you should","1) interpret the chart, and","2) give your comments.","You should write about 150 words on the ANSWER SHEET. (15 points)"]],
  12019:[
   ["Suppose Professor Smith asked you to plan a debate on the theme of city traffic. Write him an email to","1) suggest a specific topic with your reasons, and","2) tell him about your arrangements.","You should write about 100 words on the ANSWER SHEET.","Do not use your own name. Use “Li Ming” instead.","Do not write your address. (10 points)"],
   ["Write an essay based on the chart below. In your writing, you should","1) interpret the chart, and","2) give your comments.","You should write about 150 words on the ANSWER SHEET. (15 points)"]],
  12018:[
   ["Suppose you have to cancel your travel plan and will not be able to visit Professor Smith. Write him an email to","1) apologize and explain the situation, and","2) suggest a future meeting.","You should write about 100 words on the ANSWER SHEET.","Do not use your own name. Use “Li Ming” instead.","Do not write your address. (10 points)"],
   ["Write an essay based on the chart below. In your writing, you should","1) interpret the chart, and","2) give your comments.","You should write about 150 words on the ANSWER SHEET. (15 points)"]],
  12017:[
   ["Suppose you are invited by Professor Williams to give a presentation about Chinese culture to a group of international students. Write a reply to","1) accept the invitation, and","2) introduce the key points of your presentation.","You should write about 100 words on the ANSWER SHEET.","Do not use your own name. Use “Li Ming” instead.","Do not write your address. (10 points)"],
   ["Write an essay based on the chart below. In your writing, you should","1) interpret the chart, and","2) give your comments.","You should write about 150 words on the ANSWER SHEET. (15 points)"]],
  12016:[
   ["Suppose you won a translation contest and your friend, Jack, wrote an email to congratulate you and ask for advice on translation. Write him a reply to","1) thank him, and","2) give your advice.","You should write about 100 words on the ANSWER SHEET.","Do not use your own name. Use “Li Ming” instead.","Do not write your address. (10 points)"],
   ["Write an essay based on the chart below. In your writing, you should","1) interpret the chart, and","2) give your comments.","You should write about 150 words on the ANSWER SHEET. (15 points)"]],
  12015:[
   ["Suppose your university is going to host a summer camp for high school students. Write a notice to","1) briefly introduce the camp activities, and","2) call for volunteers.","You should write about 100 words on the ANSWER SHEET.","Do not use your name or the name of your university.","Do not write your address. (10 points)"],
   ["Write an essay based on the following chart. In your writing, you should","1) interpret the chart, and","2) give your comments.","You should write about 150 words on the ANSWER SHEET. (15 points)"]],
  12014:[
   ["Suppose you are going to study abroad and share an apartment with John, a local student. Write him an email to","1) tell him about your living habits, and","2) ask for advice about living there.","You should write about 100 words on the ANSWER SHEET.","Do not use your own name. Use “Li Ming” instead.","Do not write your address. (10 points)"],
   ["Write an essay based on the following chart. In your writing, you should","1) interpret the chart, and","2) give your comments.","You should write about 150 words on the ANSWER SHEET. (15 points)"]],
  12013:[
   ["Suppose your class is to hold a charity sale for kids in need of help. Write your classmates an email to","1) inform them about the details, and","2) encourage them to participate.","You should write about 100 words on the ANSWER SHEET.","Do not use your own name. Use “Li Ming” instead.","Do not write your address. (10 points)"],
   ["Write an essay based on the following chart. In your writing, you should","1) interpret the chart, and","2) give your comments.","You should write about 150 words on the ANSWER SHEET. (15 points)"]],
  12012:[
   ["Suppose you have found something wrong with the electronic dictionary that you bought from an online store the other day. Write an email to the customer service center to","1) make a complaint, and","2) demand a prompt solution.","You should write about 100 words on ANSWER SHEET 2.","Do not sign your own name at the end of the letter. Use “Zhang Wei” instead.","Do not write the address. (10 points)"],
   ["Write an essay based on the following table. In your writing, you should","1) describe the table, and","2) give your comments.","You should write at least 150 words.","Write your essay on ANSWER SHEET 2. (15 points)"]],
  12011:[
   ["Suppose your cousin Li Ming has just been admitted to a university. Write him/her a letter to","1) congratulate him/her, and","2) give him/her suggestions on how to get prepared for university life.","You should write about 100 words on ANSWER SHEET 2.","Do not sign your own name at the end of the letter. Use “Zhang Wei” instead.","Do not write the address. (10 points)"],
   ["Write an essay based on the following chart. In your writing, you should","1) interpret the chart and","2) give your comments.","You should write at least 150 words.","Write your essay on ANSWER SHEET 2. (15 points)"]],
  12010:[
   ["You have just come back from the U.S. as a member of a Sino-American cultural exchange program. Write a letter to your American colleague to","1) express your thanks for his/her warm reception;","2) welcome him/her to visit China in due course.","You should write about 100 words on ANSWER SHEET 2.","Do not sign your own name at the end of the letter. Use “Zhang Wei” instead.","Do not write your address. (10 points)"],
   ["In this section, you are asked to write an essay based on the following chart. In your writing, you should","1) interpret the chart and","2) give your comments.","You should write at least 150 words.","Write your essay on ANSWER SHEET 2. (15 points)"]],
  12022:[
   ['Suppose you are planning a campus food festival. Write an email to the international students in your university to','1) introduce the food festival, and','2) invite them to participate.','You should write about 100 words on the ANSWER SHEET.','Do not use your own name. Use “Li Ming” instead. (10 points)'],
   ['Write an essay based on the following chart. In your writing, you should','1) interpret the chart, and','2) give your comments.','You should write about 150 words on the ANSWER SHEET. (15 points)']],
  12023:[
   ['An art exhibition and a robot show are to be held on Sunday, and your friend David asks you which one he should go to. Write him an email to','1) make a suggestion, and','2) give your reason(s).','Write your answer in about 100 words on the ANSWER SHEET.','Do not use your own name in your email; use “Li Ming” instead. (10 points)'],
   ['Write an essay based on the chart below. In your essay, you should','1) describe and interpret the chart, and','2) give your comments.','Write your answer in about 150 words on the ANSWER SHEET. (15 points)']],
  12024:[
   ["Suppose you and Jack are going to do a survey on the protection of old houses in an ancient town. Write him an email to","1) put forward your plan, and","2) ask for his opinion.","Write your answer in about 100 words on the ANSWER SHEET.","Do not use your own name in your email; use “Li Ming” instead. (10 points)"],
   ['Write an essay based on the chart below. In your essay, you should','1) describe and interpret the chart, and','2) give your comments.','Write your answer in about 150 words on the ANSWER SHEET. (15 points)']],
  12025:[
   ['Suppose you are planning a short play based on a classic Chinese novel. Write your friend John an email to','1) introduce the play, and','2) invite him to take part in it.','Write your answer in about 100 words on the ANSWER SHEET.','Do not sign your own name in your email; use “Li Ming” instead. (10 points)'],
   ['Write an essay based on the chart below. In your essay, you should','1) describe and interpret the chart, and','2) give your comments.','Write your answer in about 150 words on the ANSWER SHEET. (15 points)']],
  12026:[
   ['Suppose your friend Jack has shared with you a video of his family’s travel in China. Write an email to tell him','1) how you feel about the video, and','2) your wish to learn more about their travel.','Write your answer in about 100 words on the ANSWER SHEET.','Do not use your own name in your email; use “Li Ming” instead. (10 points)'],
   ['Write an essay based on the chart below. In your essay, you should','1) describe and interpret the chart, and','2) give your comments.','Write your answer in about 150 words on the ANSWER SHEET. (15 points)']],
  12027:[
   ['Suppose you and Jack are working on a project together, and he has sent you an email, saying he may have to quit due to a tight schedule. Write an email to Jack. You should','1) express your desire to continue the collaboration, and','2) suggest what can be done next.','You should write about 100 words. Do not use your own name. Use “Li Ming” instead. Do not write your address.'],
   ['Write an essay based on the chart below. In your writing, you should','1) interpret the chart, and','2) give your comments.','You should write about 150 words on the ANSWER SHEET. (15 points)']]
 };
 for(const [y,parts] of Object.entries(prompts)){
  for(const s of PAPERS[y].sections){
   if(!['essay','short'].includes(s.type))continue;
   delete s.sheets;
   s.text=parts[+(s.type==='essay')];s.typeset=true
  }
 }
 function pie(origin,caption){
  let offset=0;
  const arcs=origin.map(([,v],i)=>{
   const d=`<circle cx="60" cy="60" r="44" fill="none" stroke="var(--c${i})" stroke-width="29" pathLength="100" stroke-dasharray="${v} ${100-v}" stroke-dashoffset="${-offset}"/>`;
   offset+=Number(v);return d
  }).join('');
  const dividers=origin.map(([,v])=>{
   offset-=Number(v);
   return `<path d="M 60 31 V 1" stroke="var(--paper)" stroke-width="1.35" transform="rotate(${-offset*3.6} 60 60)"/>`
  }).join('');
  return `<figure><figcaption><span>01</span>${caption}</figcaption>
   <div class="ym-pie"><svg viewBox="0 0 120 120" aria-hidden="true"><g transform="rotate(-90 60 60)">${arcs}</g>${dividers}<text x="60" y="64" text-anchor="middle" fill="currentColor">占比</text></svg>
    <div>${origin.map(([k,v],i)=>`<div class="ym-legend"><i style="background:var(--c${i})"></i><span>${k}</span><b>${v}%</b></div>`).join('')}</div>
   </div></figure>`
 }
 function bars(rows,caption,id){
  const max=rows.some(([,v])=>Number(v)>60)?100:60;
  const steps=max===100?5:6;
  const values=Array.from({length:steps+1},(_,i)=>String(i*max/steps)+(i===steps?'%':''));
  return `<figure><figcaption><span>${id}</span>${caption}</figcaption>
   <div class="ym-bars" style="--grid:${100/steps}%">${rows.map(([k,v])=>`<div class="ym-row"><span>${k}</span><div aria-hidden="true"><i style="width:${100*Number(v)/max}%"></i></div><b>${v}%</b></div>`).join('')}
    <div class="ym-row ym-ticks" aria-hidden="true"><span></span><div>${values.map((v,i)=>`<em style="left:${i*100/steps}%">${v}</em>`).join('')}</div></div>
   </div></figure>`
 }
 function literacy(){
  const values=['8.80','9.48','9.79','10.25','11.58','14.18','17.06','19.17','23.15','25.40'];
  const x=i=>100*(i+.5)/values.length, h=v=>100*Number(v)/30;
  return `<figure><figcaption><span>01</span><strong><span class="ym-cn-title">2012—2021年</span><wbr><span class="ym-cn-title">我国居民健康素养水平</span></strong></figcaption>
   <div class="ym-trend">
   ${[0,10,20,30].map(n=>`<i aria-hidden="true" style="bottom:${h(n)}%">${n}%</i>`).join('')}
   <svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 100 100"><polyline points="${values.map((v,i)=>[x(i),100-h(v)].join(',')).join(' ')}" vector-effect="non-scaling-stroke" stroke="var(--c0)" stroke-width="2.4" fill="none"/></svg>
   ${values.map((v,i)=>`<div class="ym-datum" style="left:${x(i)}%;--v:${h(v)}%" role="img" aria-label="${2012+i}年 ${v}%"><span aria-hidden="true"><span>20</span>${12+i}</span><b aria-hidden="true">${v}%</b></div>`).join('')}
   </div>
   <div class="ym-foot">* <strong>健康素养（health literacy）</strong>是指个人获取和理解基本健康信息和服务，并运用这些信息和服务做出正确决策，以维护和促进自身健康的能力。<strong>健康素养水平</strong>指具备基本健康素养的人在总人群（15—69岁城乡居民）中所占的比例。</div>
   </figure>`
 }
 function lines(title,years,series,max,step){
  const x=i=>100*(i+.5)/years.length, h=n=>100*n/max;
  return `<figure><figcaption><span>01</span><strong>${title}</strong></figcaption>
   <div class="ym-series">${series.map(([label],i)=>`<span style="--series:var(--c${i})"><i></i>${label}</span>`).join('')}</div>
   <div class="ym-lines">
    ${Array.from({length:max/step+1},(_,i)=>`<span style="bottom:${h(i*step)}%"><b>${i*step}</b></span>`).join('')}
    ${years.map((y,i)=>`<em style="left:${x(i)}%">${y}</em>`).join('')}
    ${series.map(([label,...values],j)=>`<div style="--series:var(--c${j})" role="img" aria-label="${label}，${values.map((v,i)=>years[i]+'约'+v).join('，')}">
      <svg preserveAspectRatio="none" viewBox="0 0 100 100" aria-hidden="true"><polyline points="${values.map((v,i)=>[x(i),100-h(v)].join(',')).join(' ')}" vector-effect="non-scaling-stroke" stroke="var(--series)" stroke-width="2.5" fill="none"/></svg>
      ${values.map((v,i)=>`<i style="left:${x(i)}%;bottom:${h(v)}%"></i>`).join('')}</div>`).join('')}
   </div></figure>`
 }
 function columns(title,unit,labels,rows,max,step,marked=true){
  const phones=unit==='billion'
  return `<figure${phones?' lang="en" class="ym-phone"':''}><figcaption><span>01</span><strong>${title}</strong></figcaption>
  <div class="ym-colkey"><span>${phones?"Subscriptions (billion)":"单位（"+unit+"）"}</span>${labels.map((s,i)=>`<span><i style="background:var(--c${i})"></i>${s}</span>`).join('')}</div>
  <div class="ym-columns">${Array.from({length:max/step+1},(_,i)=>`<span aria-hidden="true" style="bottom:${i*step*100/max}%"><em>${i*step}</em></span>`).join('')}
   ${rows.map(([year,...vs])=>`<div><span>${year}</span>${vs.map((v,i)=>`<div style="height:${Number(v)*100/max}%;background:var(--c${i})" aria-label="${phones?year+" "+labels[i]+", about "+Number(v.toFixed(1))+" billion":year+labels[i]+" "+(marked?v:"约"+Math.round(v))+unit}" role="img">${marked?"<b>"+v+"</b>":""}</div>`).join('')}</div>`).join('')}
  </div></figure>`
 }
 function draw(y){
  return `<div class="ym-charts" lang="zh-CN">${y===2025?table():y===2026?pie(elder,'消费者对养老机器人的接受度')+bars(mainConcerns,'消费者对养老机器人的首要关注点','02'):y===2027?pie(origin,'剧目来源偏好')+bars(factors,'吸引观众的剧目因素','02'):y===12021?bars([['独自锻炼','54.3'],['和朋友一起','47.7'],['和家人一起','23.9'],['团体活动','15.8']],'某市居民锻炼方式调查','01'):y===12020?pie([['学习知识','59.5'],['消磨时间','21.3'],['获取信息','17.0'],['其他','2.2']],'某高校学生手机阅读目的调查'):y===12019?columns('<span class="ym-cn-title">某高校2013年和2018年</span><wbr><span class="ym-cn-title">本科毕业生去向统计</span>','%',['2013年','2018年'],[['就业','68.1','60.7'],['升学','26.3','34.0'],['创业','1.3','2.6']],80,10):y===12018?pie([['特色','36.30'],['服务','26.80'],['环境','23.80'],['价格','8.40'],['其他','4.70']],'2017 年某市消费者选择餐厅时的关注因素'):y===12017?lines('2013—2015年我国博物馆数量和参观人数',['2013年','2014年','2015年'],[['博物馆数量（家）',4200,4550,4600],['参观人数（十万人次）',6400,7200,7800]],10000,2000):y===12016?pie([['欣赏风景','37'],['缓解压力','33'],['广交朋友','9'],['培养独立能力','6'],['其他','15']],'某高校学生旅游目的调查'):y===12015?pie([['新年礼物','40'],['交通','20'],['聚会吃饭','20'],['其他','20']],'我国某市居民春节假期花销比例'):y===12014?columns('20 年间中国城镇人口与乡村人口变化图','百万',['城镇人口','乡村人口'],[['1990年',300,834],['2000年',458,807],['2010年',666,674]],1000,200):y===12013?columns('某高校学生兼职情况','%',['兼职人数百分比'],[['大一','67.77'],['大二','71.13'],['大三','71.93'],['大四','88.24']],100,20):y===12012?satisfaction():y===12011?columns('<span class="ym-cn-title">2008、2009年国内轿车市场</span><wbr><span class="ym-cn-title">部分品牌市场份额示意图</span>','%',['国产品牌','日系品牌','美系品牌'],[['2008年',25.7,35,12],['2009年',31.5,25.7,13]],40,5,false):y===12010?columns('Mobile-phone subscriptions <wbr>(2000–2008)','billion',['Developing countries','Developed countries'],[['2000',0.36,0.58],['2001',0.49,0.62],['2002',0.57,0.66],['2003',0.89,0.71],['2004',1.13,0.76],['2005',1.68,0.82],['2006',2.83,0.89],['2007',3.35,1],['2008',4,1]],4,1,false):y===12022?columns('2018～2020年我国快递业务量变动情况','十亿件',['总体','农村'],[['2018年',51,12],['2019年',64,15],['2020年',83,30]],90,10):y===12023?literacy():y===12024?bars([["提升了动手能力","84.8"],["学习了相关知识","91.3"],["增强了合作能力","32.6"],["感觉到心情舒畅","54.4"]],'某高校劳动实践课学生主要收获调查','01'):y===12025?bars([['看电视','90.8'],['散步','68.3'],['养花','34.7'],['阅读','31.8'],['下棋','18.4']],'某社区老年人主要日常休闲活动调查','01'):y===12026?bars([['满足好奇心','54.6'],['促进观察力','54.5'],['强身健体','37.2'],['增强亲子互动','33.2']],'某项关于儿童户外活动看法的调查','01'):bars(study,'某高校新生专业适应方式调查','01')}</div>`
 }
 function render(y,s){
  const letter=y<10000&&s.type==='short';
  return '<div class="dir">Directions</div><div class="ym-copy">'+s.text.map((t,i)=>(letter&&i===1?'<blockquote>':'')+'<p>'+esc(t)+'</p>'+(letter&&i===3?'</blockquote>':'')).join('')+'</div>'+
   (s.type==='essay'?draw(y)+`<button class="ym-zoom" data-do="chartZoom" lang="zh-CN">${icon('zoom-in',16)}放大图表</button>`:'')
 }
 return {render,draw}
})();
