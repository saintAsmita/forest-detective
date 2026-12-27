// Keep the course catalogue separate from the child's current activity.
const courseGroups = {
 logic: {
  '观察与规律': ['carrots','train','lantern','garden','mosaic'],
  '数量与变化': ['picnic','balance'],
  '空间与路线': ['mail','camp','museum','water'],
  '条件与推理': ['stage','gifts','delivery','switches']
 },
 expression: {
  '故事与因果': ['expression','sprout','windmill','footprints','storyshow'],
  '说明与转述': ['treasure','help','invite','lostcup','sandwich','message'],
  '商量与回应': ['choice','blocks','rules','interview']
 },
 math: ForestMath.filters,
 partner: {
  '接话与表达': ['chat','raindrop','reporter','words','host'],
  '问清与核对': ['clarify','invitecard','repair','courier','lostfound'],
  '倾听与执行': ['listen','postcard','echo','changes','rehearsal'],
  '换位与理解': ['viewpoint','window','evidence','feelings','newfriend'],
  '合作与应变': ['relay','trail','signal','rematch','detour'],
  '商量与边界': ['meadow','join','pause','mend','festival']
 }
};
const trackOf=id=>ForestMath.all[id]?'math':PartnerCourses[id]?'partner':isExpression(id)?'expression':'logic';
const trackInfo={
 logic:['思维探险','探险','章','观察与推理'],
 expression:['表达练习','表达','课','小小讲述家'],
 partner:['伙伴互动','伙伴','课','轮流与合作'],
 math:['森林数学','数学','关','数感与策略']
};
const levelNames = ['','起步','进阶','挑战','综合'];
function courseProgress(c) {
 const p = state.chapters[c.id];
 return p.challengeSkipped ? (PartnerCourses[c.id]?'5 项已玩 · 亲子练习已跳过':'5 项已练 · 挑战已跳过') : `${p.completed} / ${c.lessons.length}`;
}
function courseAction(c) {
 const p = state.chapters[c.id];
 if (p.challengeSkipped) return PartnerCourses[c.id]?'和家人试试':'回来试试挑战';
 if (p.completed === c.lessons.length) return '再玩一次';
 if (p.completed) return '继续这一课';
 return ForestMath.all[c.id]?'开始玩数学':PartnerCourses[c.id]?'和伙伴玩':isExpression(c.id)?'开始讲故事':'开始这一课';
}
function renderCourseHome(){
 const c=currentChapter(),p=progress(),current=trackOf(chapterId);
 const catalogue=Object.keys(trackInfo).map(track=>{
  const [title,,unit,description]=trackInfo[track];
  const courses=Object.values(CHAPTERS).filter(ch=>trackOf(ch.id)===track);
  return {track,title,count:courses.length+' '+unit,description,courses};
 });
 const tracks=catalogue.map(({track,title,count,description})=>
   `<button class="secondary" data-track="${track}" aria-label="${title}，${count}，${description}" aria-haspopup="dialog"><strong>${title}</strong><span>${count}<i> · ${description}</i> ›</span></button>`).join('');
 const tabs=catalogue.map(({track,title,count})=>
   `<button class="secondary" data-filter="${track}">${title}<span>${count}</span></button>`).join('');
 $('#main').innerHTML=`<nav class="course-types" aria-label="选择课程类型">${tracks}</nav><section class="hero"><div class="hero-copy"><div class="eyebrow">${trackInfo[current][0]} · 当前课程 · ${courseProgress(c)}</div><h1>${c.title}</h1><p>${c.description}</p><button class="primary" id="start">${!p.completed&&current==='logic'?'出发，去找线索':courseAction(c)} <span>↗</span></button><button class="quiet-button" id="choose-course">换一课 ›</button></div><div class="hero-art" role="img" aria-label="${c.imageAlt}" style="background-image:url('${c.image}')">${c.friend?`<img class="partner-hero" src="./assets/${c.friend}.png" alt="">`:''}<div class="case-tag">${c.tag}</div></div></section><section class="course-route" aria-labelledby="course-route-title"><div class="course-route-heading"><h2 id="course-route-title">本课的 ${lessons.length} 个小任务</h2><span>${courseProgress(c)}${p.challengeSkipped?"":" 已完成"}</span></div><div class="chapter-list">${lessons.map((l,i)=>`<button class="chapter ${i===p.completed?'current':''}" data-step="${i}" ${i>p.completed?'disabled':''}><span class="chapter-number">0${i+1}</span><span class="chapter-symbol">${i<p.completed?'✓':l.symbol}</span><strong>${l.title}</strong><small>${i>p.completed?'完成上一题后开启':i===5&&p.challengeSkipped?'已跳过 · 随时再试':l.short}</small></button>`).join('')}</div></section><div class="home-offline"><button class="secondary" id="home-download">${offlineReady?'✓ 全部课程已下载':'下载全部课程 · 离线玩'}</button><p id="home-download-status" role="status">${offlineReady?'离线也能继续玩。':'进度保存在这台设备上。'}</p></div><dialog id="course-picker" aria-labelledby="course-picker-title"><div class="dialog-top"><h2 id="course-picker-title">今天想玩哪一课？</h2><button class="icon-button" id="close-courses" aria-label="关闭选课">×</button></div><div class="course-filters">${tabs}</div><div id="skill-filters" role="group" aria-label="按想练的能力筛选"></div><p class="course-picker-note" role="status"></p><div class="course-catalogue"></div></dialog>`;
 $('#start').onclick=()=>start(p.completed===lessons.length?0:p.completed);
 document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>start(Number(b.dataset.step)));
 function showTrack(track){
  document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===track)));
  const groups = courseGroups[track];
  const courses = catalogue.find(item=>item.track===track).courses;
  const controls = $('#skill-filters');
  controls.innerHTML = ['全部',...Object.keys(groups)].map(label=>
    `<button type="button" data-skill="${label}">${label}</button>`).join('');
  function showGroup(label) {
   controls.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.skill===label)));
   const items = courses.filter(ch=>label==='全部'||groups[label].includes(ch.id));
   $('.course-picker-note').textContent = `共 ${items.length} ${trackInfo[track][2]} · ${track==='math'?'任选一关，动手试试。':track==='partner'?'可按兴趣跳着玩。亲子练习可跳过。':track==='expression'?'难度供参考，自由选课。':'选一课继续上次的进度。'}`;
   $('.course-catalogue').innerHTML=items.map(ch=>{
    const skill = Object.keys(groups).find(k=>groups[k].includes(ch.id));
    const level = track==='partner'?(ch.stage||'入门'):levelNames[ch.expressionLevel];
    const number = courses.indexOf(ch) + 1;
    return `<button class="secondary course-choice" data-chapter="${ch.id}" ${ch.id===chapterId?'aria-current="true"':''}>
     <small>${trackInfo[track][1]} ${number} · ${courseProgress(ch)}</small>
     <strong>${ch.name}</strong><span>${skill}${level?' · '+level:''}</span>
     <span>${ch.subtitle.replace('表达篇 · ','')}</span><b>${(track==='partner'&&!PartnerLines.ready(ch)||track==='math'&&!ForestMath.ready(ch))?'亲子共读':courseAction(ch)} →</b></button>`;
   }).join('');
   document.querySelectorAll('[data-chapter]').forEach(b=>b.onclick=()=>{const id=b.dataset.chapter;$('#course-picker').close();selectChapter(id);start(progress().completed===lessons.length?0:progress().completed);});
  }
  controls.querySelectorAll('button').forEach(b=>b.onclick=()=>showGroup(b.dataset.skill));
  showGroup('全部');
  $('#course-picker').scrollTop=0;
 }
 function openCourses(track){showTrack(track);$('#course-picker').showModal();}
 document.querySelectorAll('[data-track]').forEach(b=>b.onclick=()=>openCourses(b.dataset.track));
 document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>showTrack(b.dataset.filter));
 $('#choose-course').onclick=()=>openCourses(current);
 $('#close-courses').onclick=()=>$('#course-picker').close();
 $('#home-download').onclick=download;
}

let dockObserver;
function syncLessonDock(){
 dockObserver?.disconnect();
 document.body.dataset.screen=screen;
 const controls=document.querySelector('.play-controls, .expression-bottom, .partner-dock');
 if(screen!=='lesson'||!controls){document.documentElement.style.removeProperty('--lesson-dock-height');return;}
 controls.classList.add('lesson-actionbar');
 $('#main').append(controls);
 const measure=()=>document.documentElement.style.setProperty('--lesson-dock-height',`${controls.getBoundingClientRect().height}px`);
 dockObserver=new ResizeObserver(measure);dockObserver.observe(controls);measure();
}
