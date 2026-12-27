'use strict';
window.MathPlay=(()=>{
 const F=ForestMath,{range}=F, art=key=>PartnerPlay.art(key);
 const items=['berry-red','flower-gold','leaf-green','star-gold','mushroom-red','bell-blue'];
 const each=(n,fn)=>range(n).map(fn).join('');
 const label=t=>'<div class="m-label">'+t+'</div>';
 const row=(body,cls='')=>'<div class="m-row '+cls+'">'+body+'</div>';
 const grid=(w,body,cls='')=>'<div class="m-grid '+cls+'" style="--cols:'+w+'">'+body+'</div>';
 const cell=(x,cls='')=>'<span class="m-cell '+cls+'">'+x+'</span>';
 const btn=(cmd,id,text,pressed=false,cls='',name='',disabled=false)=>
   `<button type="button" data-m="${cmd}" data-v="${id}" class="${cls}" ${pressed===null?'':'aria-pressed="'+pressed+'"'} ${name?'aria-label="'+name+'"':''} ${disabled?'disabled':''}>${text}</button>`;
 const num=(a,max=10)=>grid(max<=5?max+1:6,each(max+1,j=>btn('a',j,j,j===a)),'m-numbers');
 const pile=(n,symbol)=>'<span class="m-pile">'+each(n,()=>art(symbol))+'</span>';
 const time=t=>(Math.floor(t/2)||12)+(t%2?':30':':00');
 const picture=(box,name,body)=>`<svg viewBox="${box}" class="m-figure" role="img" aria-label="${name}">${body}</svg>`;
 function clock(t){
  return picture('0 0 200 200','小钟 '+time(t),`
    <circle cx="100" cy="100" r="94" fill="#fffef5" stroke="#45816a" stroke-width="7"/>
    ${each(12,j=>`<text x="${100+75*Math.sin(j*Math.PI/6)}" y="${106-75*Math.cos(j*Math.PI/6)}" text-anchor="middle" fill="#254d41" font-size="17" font-weight="700">${j||12}</text>`)}
    <path d="M100 100V59" transform="rotate(${15*t} 100 100)" stroke="#285144" stroke-width="10" stroke-linecap="round"/>
    <path d="M100 100V39" transform="rotate(${180*(t%2)} 100 100)" stroke="#dc6736" stroke-width="5" stroke-linecap="round"/>
    <circle cx="100" cy="100" r="6" fill="#9b4118"/>`);
 }
 function ruler(l,n,paint){
  return picture('0 0 330 79','树枝起点 '+l+'，终点 '+(l+n),`
   <rect x="4" y="31" width="322" height="42" rx="7" fill="#ffe4a5"/>
   <path d="M${15+30*l} 16h${30*n}" stroke="${paint}" stroke-width="14"/>
   ${each(11,j=>`<path d="M${15+j*30} 31v15" stroke="#856442" stroke-width="2"/>
    <text x="${15+30*j}" y="64" text-anchor="middle" font-size="16" fill="#563c24">${j}</text>`)}
   ${[l,l+n].map(j=>`<path d="M${15+30*j} 6v38" stroke="#513d25" stroke-width="2" stroke-dasharray="4 2"/>`).join('')}`);
 }
 // Orthographic projection, back row first. The front faces line up with
 // the columns of the plan, the right faces run from the near row to the far row.
 function towers(g,rot=0){
  let body='';
  for(let y=0;y<3;y++)for(let x=0;x<3;x++){
   for(let d=0;d<4;d++){
    let u=x,v=y;for(let k=0;k<rot;k++)[u,v]=[2-v,u];
    if(d>g[v*3+u])continue;
    const a=144+(x-y)*36,b=89+(x+y)*17-d*28;
    body+=`<g transform="translate(${a},${b})" stroke="${d?'#385c4a':'#bacaaa'}" stroke-linejoin="round" stroke-width="1.6">
    ${d?`<path d="M-36 17l36 17v28l-36-17Z" fill="#eab363"/><path d="M36 17L0 34v28l36-17Z" fill="#b17e42"/>`:''}
    <path d="M0 0l36 17-36 17-36-17Z" fill="${d?'#ffdf93':'#dfebcf'}"/></g>`;
   }
  }
  return picture('0 0 288 214','三行三列积木，从后排到前排的高度为 '+g.join('、'),body+
    (rot?'':`<g font-size="15" font-weight="bold" fill="#20533d"><text x="45" y="186">正面 ↗</text><text x="190" y="186">↖ 右面</text></g>`));
 }
 function basket(q,s){
  const buying=q.n===11,water=q.n===15,amount=F.cost(q,s);
  const item=j=>buying?art(['berry-red','mushroom-gold','flower-blue'][j]):'';
  const title=buying?'预算 '+q.total+' 枚 · '+q.condition:water?'装到 '+q.goal+' 格'+(q.i>=4?' · 次数最少':''):
    q.i===2?'把 5 枚换成小零钱':q.i<3?'付 '+q.total+' 枚':`付 ${q.total} 枚，花 ${q.bill} 枚，找回多少？${q.i===5?'用最少枚数':''}`;
  const fountain=water?grid(10,each(10,k=>cell(k+1,(k<amount?'filled ':'')+(k+1===q.goal?'target':''))),'m-level'):'';
  return label(title)+fountain+row(q.prices.map((p,j)=>btn('plus',j,item(j)+(water?p+' 格':p+' 枚'),null,'m-buy',
    (buying?['红果子','黄蘑菇','蓝花'][j]:'')+p+(water?'格':'枚'),q.n===12&&q.i===2&&p===5||amount+p>(q.goal??q.total))).join(''))+
    row(s.bag.map((j,k)=>btn('drop',k,item(j)+q.prices[j]+' ×',null,'m-small','退回第'+(k+1)+'件')).join('')||'点上方加入，点这里的物品退回','m-tray')+
    label((water?'已倒入 ':buying?'已花 ':'已选 ')+amount+(water?' 格':' 枚')+' · '+s.bag.length+(water?' 次':buying?' 件':' 枚钱币'));
 }
 function board(q,s,rotation,layer){
  const {n,i}=q,{a,marks:m}=s,likes=j=>m.includes(j);
  const selection=(j,body,cls='',name='')=>btn('mark',j,body,likes(j),cls,name||'第'+(j+1)+'格');
  switch(n){
   case 1:return grid(5,each(i<3?5:10,j=>cell(q.lights.includes(j)?art('star-gold'):'·')))+num(a);
   case 2:return label('最接近 '+q.target+' 个')+row(q.plates.map((p,j)=>btn('a',j,pile(p,'berry-red'),j===a,'m-plate','第'+(j+1)+'盘，有'+p+'个')).join(''));
   case 3:return label('从 '+q.start+' 出发  '+(q.jump>0?'→':'←')+'  跳 '+Math.abs(q.jump)+' 格')+
     grid(11,each(11,j=>cell(j===q.start?'蛙':j===a?'●':'',j===q.start?'frog':'')),'m-axis')+
     grid(11,each(11,j=>btn('a',j,j,j===a)),'m-axis');
   case 4:return grid(9,[q.a,q.b].map((k,l)=>each(9,j=>cell(j<k?art(l?'flower-blue':'flower-red'):'·'))).join(''),'m-match')+num(a);
   case 5:return label('一共 '+q.total+' 个')+row((q.a?pile(q.a,'berry-red'):'外面 0 个')+'<b>＋</b><span class="m-hole">?</span>')+num(a);
   case 6:return row(pile(q.a,'berry-red')+'<b>＋</b>'+pile(q.b,'berry-red'))+num(a);
   case 7:return label('送出 '+q.give+' 个 · 已送 '+m.length+' 个')+grid(5,each(q.total,j=>selection(j,art('mushroom-gold'),'m-give')))+label('还剩几个？')+num(a);
   case 8:return grid(5,each(q.total,j=>q.planted.includes(j)?cell(art('flower-red')):selection(j,likes(j)?art('flower-gold'):'＋')))+label('新种了几朵？')+num(a);
   case 9:return label('共 '+q.total+' 颗 · '+q.condition)+row(pile(q.total-s.bag.length,'berry-gold')||'已分好','m-tray')+
    grid(2,each(2,j=>btn('plus',j,(j?'右':'左')+'袋 ＋'+pile(F.count(s,j),'berry-gold')+'<b>'+F.count(s,j)+'</b>',null,'m-sack','放进'+(j?'右':'左')+'袋',s.bag.length===q.total)))+
    row(each(2,j=>btn('drop',s.bag.lastIndexOf(j),(j?'右':'左')+'袋退一颗',null,'','',!s.bag.includes(j))));
   case 10:return row('<b class="m-hole">?</b><b>'+(q.change>0?'来了 ':'走了 ')+Math.abs(q.change)+' 位 →</b>'+pile(q.after,'leaf-green'))+label('现在 '+q.after+' 位 · 原来有几位？')+num(a);
   case 11:case 12:case 15:return basket(q,s);
   case 13:return label(i===3||i===5?'从 '+time(q.initial)+(i===3?' 开始，过半小时':' 开始，过一小时'):'拨到 '+time(q.answer))+
    clock(s.time)+row([[-2,'− 1 小时'],[-1,'− 半小时'],[1,'＋ 半小时'],[2,'＋ 1 小时']].map(([j,t])=>btn('time',j,t,null)).join(''));
   case 14:return label(i===5?'两根相差几格？':i===4?'两根接起来共几格？':'这根树枝长几格？')+ruler(q.left,q.len,'#9c6433')+(i>=4?ruler(1,q.other,'#4f8e68'):'')+num(a);
   case 16:case 17:return grid(q.w,each(q.rows*q.w,j=>{
     const cl=(q.foldX&&j%q.w===q.w/2?'m-fold-x ':'')+(q.foldY&&Math.floor(j/q.w)===q.rows/2?'m-fold-y':'');
     const motif=n===16?art('flower-gold'):'●';
     return q.fixed.includes(j)?cell(q.given.includes(j)?motif:'·',cl):selection(j,likes(j)?motif:'',cl);
   }),'m-fold');
   case 18:case 19:{
    const model=layer?grid(3,each(9,j=>cell(q.blocks[j]>=layer?'■':'·')),'m-plan'):towers(q.blocks,rotation);
    const view=row(btn('layers',0,layer?'第 '+layer+' 层 · 再点切换':'分层看',null)+
     (n===18&&!layer?btn('spin',0,'转个方向 ↻',null):''));
    if(n===18)return model+view+num(a);
    return label(['从上面看 · 后排在上','从正面看 · 底层在下','从右面看 · 前排在左'][q.view])+row(model+grid(3,each(9,j=>selection(j,likes(j)?'■':'')),'m-plan'),'m-shape')+view;
   }
   case 20:return label('正面 '+q.front.join(' · ')+'　右面 '+q.right.join(' · '))+
    row(towers(s.grid)+grid(3,each(9,j=>btn('tower',j,s.grid[j]||'＋',null,'','第'+(j+1)+'格，高'+s.grid[j]+'块')),'m-plan'),'m-shape')+
    label('当前正面 '+F.linesOfSight(s.grid).join(' ')+' · 右面 '+F.rightView(s.grid).join(' '))+
    row('共 '+F.sum(s.grid)+' 块 · 上方是后排，点到 3 再点清空');
   case 21:return grid(4,each(q.total,j=>selection(j,art('leaf-green')+(likes(j)?'<b>'+Math.ceil((m.indexOf(j)+1)/2)+'</b>':''))))+label('最后剩几片？')+num(a,1);
   case 22:{
    const tag=(color,kind)=>'<b class="m-cloth c'+['红','蓝','黄'].indexOf(color)+'">'+color+kind+'</b>';
    return label(i<4?'找全所有搭配':'只选帽子和围巾颜色不同的搭配')+
    grid(q.cols+1,cell('')+q.scarves.map(x=>cell(tag(x,'巾'))).join('')+each(q.rows,y=>cell(tag(q.hats[y],'帽'))+
      each(q.cols,x=>{const j=y*q.cols+x;return selection(j,likes(j)?'✓':'','',q.hats[y]+'帽和'+q.scarves[x]+'围巾');})));
   }
   case 23:return grid(1,q.records.map(([x,y,z],j)=>btn('k',j,x+(y>0?' ＋ ':' － ')+Math.abs(y)+' = '+z,j===s.k)).join(''))+label('正确的结果是多少？')+num(a);
   case 24:return grid(4,each(16,j=>{
     const cl=(j%4===2?'unit-x ':'')+(Math.floor(j/4)===2?'unit-y':'');
     const tile=s.grid[j]?art(items[s.grid[j]-1]):'？';
     return q.holes.includes(j)?btn('k',j,tile,j===s.k,cl,'第'+(j+1)+'格'):cell(tile,cl);
   }),'m-sudoku')+row(each(4,j=>btn('write',j+1,art(items[j]),null,'',['果子','花','叶子','星星'][j],s.k===null)));
   case 25:return label(['第一天有几片？','第几天最多？','第几天最少？','前两天一共几片？','第二天比第一天多几片？','第一天和第三天相差几片？'][i])+
    row(q.data.map((x,j)=>'<div>'+each(x,()=>art('leaf-green'))+'<span>第 '+(j+1)+' 天</span></div>').join(''),'m-bars')+
    (i===1||i===2?row(each(3,j=>btn('a',j+1,'第 '+(j+1)+' 天',a===j+1))):num(a));
   case 26:case 27:{
    const last=s.log.at(-1);
    return label('每次拿 1～'+q.limit+' 颗 · 最后拿到就'+(n===26?'赢':'输'))+
     row(pile(s.left,'berry-gold')+'<b>还剩 '+s.left+' 颗</b>')+
     row(last?'你拿了 '+last[0]+(last[1]?' 颗，松松拿了 '+last[1]+' 颗':' 颗'):'你先拿')+
     row(each(q.limit,j=>btn('take',j+1,'拿 '+(j+1)+' 颗',null,'','',j>=s.left||!!s.result)));
   }
   case 28:case 29:{
    const w=q.w,open=F.nextCells(q,s);
    return label(n===28?'已走 '+(s.path.length-1)+' 步 · 找最短的路':'已收 '+F.harvest(q,s.path)+' 个 · 只能向右或向下')+grid(w,each(w*w,j=>{
     const idx=s.path.indexOf(j);
     const tile=q.rocks?.includes(j)?'<svg width="32" height="33" viewBox="0 0 32 33" aria-hidden="true"><path fill="#946340" d="M6 10h20l1 12 4 7H1l4-7z"/><ellipse cx="16" cy="10" rx="11" ry="6" fill="#f6cb83" stroke="#704626" stroke-width="2"/><ellipse cx="16" cy="10" rx="5" ry="2.6" fill="none" stroke="#ae7346"/></svg>':j===w*w-1?'<svg width="31" height="33" viewBox="0 0 32 33" aria-hidden="true"><path d="M5 14h22v16H5z" fill="#edb96e"/><path d="M1 15 16 1 31 15 29 18 16 7 3 18Z" fill="#a35038"/><path d="M12 20h8v10h-8z" fill="#754529"/></svg>':n===29&&j?String(q.fruit[j]):idx===0?'起':idx>0?idx:'·';
     return open.includes(j)?btn('walk',j,tile,null,'','第'+(j+1)+'格，'+(j===w*w-1?'小屋':tile)):cell(tile,(idx>=0?'used ':'')+(j===s.path.at(-1)?'frog':q.rocks?.includes(j)?'rock':''));
    }),'m-path');
   }
   case 30:return label('你是绿叶 · '+(q.value===0?'平局也能过关':'连成三格获胜'))+
    grid(3,s.grid.map((v,j)=>v?cell(art(v>0?'leaf-green':'flower-red')):btn('play',j,'＋',null,'','第'+(j+1)+'格',!!s.result)).join(''),'m-three')+
    row(s.log.length?'看看现在的棋盘。':'从这个棋局开始，轮到你了。');
  }
 }

 const variants=new Map();
 let cue='';
 function read(file,automatic){
  const c=currentChapter();
  if(F.ready(c))PartnerPlay.say(file==='ending'?c.endingText+c.endingQuestion:cue,automatic);
 }
 function render(){
  const c=currentChapter(), lesson=c.lessons[step],key=c.id+'/'+step, voiced=F.ready(c);
  const isMatch=[26,27,30].includes(c.n);
  // Only these boards take a single answer. A number after moving pieces
  // (7, 8, 21) or choosing an equation (23) is part of a longer task.
  const single=[1,2,3,4,5,6,10,14,18,25].includes(c.n);
  const smallLights=c.n===1&&step<2;
  const hintText=smallLights?'只数亮着的星星，小圆点不用数。':c.hint;
  const hintAudio=smallLights?c.rule:c.hint;
  let q,s,history,rotation,done,layer;
  $('#main').innerHTML=`
   <div class="lesson-head"><button class="back" id="back">← 返回营地</button>
   <div class="progress-wrap"><div class="progress-label"><span>数学 ${c.n} · ${c.name}</span><span>${step+1} / 6</span></div>
   <div class="progress"><span style="width:${step/6*100}%"></span></div></div></div>
   <section class="math-board">
    <div class="partner-title"><h1>${lesson.title}</h1>${voiced?'<button id="listen" class="listen">♫ 听一听</button>':'<span class="partner-read">亲子共读</span>'}</div>
    <div class="m-intro"><img src="./assets/${c.friend}.png" alt=""><p>${c.rule}</p></div>
    <div id="partner-voice-note" hidden></div>
    <div class="m-stage"></div>
    <div class="m-status" role="status" hidden></div>
    <div class="m-tools"><button id="m-undo">↶ 退一步</button><button id="m-reset">重新来</button><button id="m-change">换一题</button></div>
   </section>
   <div class="partner-dock"><button class="secondary" id="m-hint">帮我想想</button><p>${c.group} · 不限时</p><span id="m-pick-note" class="pick-note" hidden>点一下选答案</span><button class="primary" id="m-check">检查一下</button></div>`;
  const stage=$('.m-stage'),status=$('.m-status'),go=$('#m-check');
  const announce=(text,spoken=text,ok=false)=>{
   status.hidden=false;status.classList.toggle('ok',ok);status.textContent=text;
   if(voiced)PartnerPlay.say(spoken);
   status.scrollIntoView({block:'nearest',behavior:'instant'});
  };
  const draw=()=>{
   stage.innerHTML=board(q,s,rotation,layer);
   for(const b of stage.querySelectorAll('button'))if((done||s.result)&&!['spin','layers'].includes(b.dataset.m))b.disabled=true;
   $('#m-undo').disabled=done||!history.length;
   $('#m-hint').disabled=done;
   go.textContent=done?(step===5?'领取徽章 →':'下一题 →'):isMatch?(s.result?'再来一局':'轮到你了'):'检查一下';
   go.hidden=single&&!done;
   $('#m-pick-note').hidden=!go.hidden;
   go.disabled=go.hidden||(isMatch&&!done&&!s.result);
   if(single&&!done&&s.a!==null){
    const picked=stage.querySelector('[data-m="a"][aria-pressed=true]');
    picked.setAttribute('aria-invalid','true');
   }
  };
  function reset(change){
   stopAudio();
   if(change||!q){
    let v=variants.get(key)??Math.floor(Math.random()*6);
    if(change){
     const signature=({v,...p})=>JSON.stringify(p);
     for(let j=1;j<=6;j++){
      const test=F.make(c.n,step,(v+j)%6);
      if(signature(test)!==signature(q)){v=test.v;break;}
     }
    }
    q=F.make(c.n,step,v);variants.set(key,v);
    const invariant=[1,2,3,4,5].every(d=>{
     const candidate=F.make(c.n,step,(v+d)%6);candidate.v=v;return JSON.stringify(candidate)===JSON.stringify(q);
    });
    $('#m-change').hidden=invariant;
   }
   s=F.initial(q);history=[];rotation=0;layer=0;done=false;cue=F.prompt(c,step);
   status.hidden=true;draw();
  }
  function check(){
   if(done){if(step===5)ending();else start(step+1);return;}
   if(F.check(q,s)){
    done=true;
    progress().completed=Math.max(progress().completed,step+1);
    save();draw();
    const explanation=c.n===28?'最短路线 '+q.goal+' 步。':c.n===29?'最多可以收获 '+q.goal+' 个果子。':
     c.n===30&&!F.trio(s.grid)?'平局，守住啦！':c.n===20?'只用了 '+q.goal+' 块。':'';
    if(single)chime();
    const message=c.n===1?'数对啦！有 '+q.lights.length+' 颗星星亮着。':(single?'答对啦！':'')+explanation+c.endingText;
    announce(message,c.endingText,true);
   }else{
    if(single)draw();
    progress().mistakes[step]++;save();
    if(s.result){draw();announce(s.result==='loss'?F.loss:F.draw);return;}
    const tip=c.n===7&&s.marks.length!==q.give?'先送够指定的数量。':c.n===8&&s.marks.length!==q.answer?'还有空位，先种满花圃。':
     c.n===21&&q.total-s.marks.length>1?'还有叶子可以配对。':c.n===24&&s.grid.includes(0)?'还有格子没种花。':
     c.n===20&&F.sum(s.grid)>q.goal?'试试再少用几块积木。':[28,29].includes(c.n)&&s.path.at(-1)!==q.w*q.w-1?'先走到右下角的小屋。':F.again;
    announce(single?'再试试。'+hintText:tip+' '+hintText,hintAudio);
   }
  }
  // The same controls support a tap or a pointer drag. Only the small
  // item being moved captures the pointer, so the page stays scrollable.
  let drag=null;
  stage.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0||done)return;
   const node=e.target.closest('.m-buy:not(:disabled), .m-tray .m-pile svg');
   if(!node||drag)return;
   drag={node,id:e.pointerId,x:e.clientX,y:e.clientY};
   stage.setPointerCapture(e.pointerId);
  };
  stage.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return;
   const x=e.clientX-drag.x,y=e.clientY-drag.y;
   if(!drag.moved&&Math.hypot(x,y)<7)return;
   drag.moved=true;
   drag.node.style.transform='translate('+x+'px,'+y+'px)';
   drag.node.style.pointerEvents='none';
  };
  stage.onpointercancel=()=>{if(drag){drag.node.removeAttribute('style');drag=null;}};
  stage.onpointerup=e=>{
   if(e.pointerId!==drag?.id)return;
   const {node,moved}=drag;
   const dest=document.elementFromPoint(e.clientX,e.clientY);
   stage.onpointercancel();
   if(!moved){if(node.matches('.m-buy'))node.click();return;}
   if(node.matches('.m-buy')&&dest?.closest('.m-tray'))node.click();
   else if(q.n===9)dest?.closest('.m-sack')?.click();
  };
  stage.onclick=e=>{
   const b=e.target.closest('button[data-m]');if(!b||b.disabled)return;
   const cmd=b.dataset.m, j=Number(b.dataset.v);
   if(cmd==='layers'){layer=(layer+1)%(Math.max(...q.blocks)+1);rotation=0;draw();return;}
   if(cmd==='spin'){rotation=(rotation+1)%4;draw();return;}
   if(done||s.result||(single&&cmd==='a'&&s.a===j))return;
   stopAudio();status.hidden=true;
   history.push(JSON.parse(JSON.stringify(s)));if(history.length>120)history.shift();
   F.move(q,s,cmd,j);
   if((single&&cmd==='a')||s.result)check();
   else draw();
   if(e.detail===0&&done)go.focus({preventScroll:true});
   else if(e.detail===0)stage.querySelector(`[data-m="${cmd}"][data-v="${j}"]`)?.focus({preventScroll:true});
  };
  $('#m-undo').onclick=()=>{if(!done&&history.length){stopAudio();s=history.pop();status.hidden=true;draw();}};
  $('#m-reset').onclick=()=>reset(false);
  $('#m-change').onclick=()=>reset(true);
  $('#back').onclick=home;
  if(voiced)$('#listen').onclick=()=>speak('q'+step);
  $('#m-hint').onclick=()=>{progress().hints[step]++;save();announce(hintText,hintAudio);};
  go.onclick=()=>{if(!done&&s.result)reset(false);else check();};
  reset(false);
 }
 return {render,read};
})();
