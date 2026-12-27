'use strict';

window.PartnerPlay = (() => {
  const names={squirrel:'松松',rabbit:'绒绒',bear:'大树',koala:'灰灰',fox:'阿橙',panda:'团团'};
  const paint={red:'#de5d45',gold:'#efb32e',blue:'#4989ca',green:'#54975e'};
  const symbols={
    leaf:'<path d="M12 50 Q0 10 54 7 Q59 55 12 50Z"/><path d="M7 57 44 20M23 42l-1-17m7 10 15-2" stroke="#fff9d9" stroke-width="3" fill="none"/>',
    flower:'<path d="M32 15C16-7 4 14 16 24C-9 23 2 49 18 42C9 63 33 67 33 46C42 67 64 50 47 38C69 34 57 11 42 22C52 2 33-3 32 15Z"/><circle cx="31" cy="31" r="9" fill="#fff4bc"/>',
    star:'<path d="m32 4 9 17 19 3-14 14 3 20-17-9-17 9 3-20L4 24l19-3Z"/><path d="m15 28 12-2 5-10" stroke="#fff7cd" stroke-width="3" fill="none"/>',
    mushroom:'<path d="M25 27c0 13-18 32 7 32s9-19 7-32" fill="#ffebc4"/><path d="M4 32c0-8 12-26 28-26S60 24 60 32Q60 42 32 38T4 32Z"/><g fill="#fff8d0" stroke="none"><circle cx="20" cy="26" r="5"/><circle cx="34" cy="15" r="4"/><circle cx="44" cy="28" r="6"/></g>',
    berry:'<path d="M33 23Q27 2 9 5q3 17 24 18Z" fill="#6c9e54"/><path d="M32 25Q32 10 43 5" stroke-width="4" fill="none"/><circle cx="32" cy="38" r="21"/><path d="M19 36q1-6 7-8" fill="none" stroke="#fff8d0" stroke-width="4"/>',
    bell:'<g fill="#fff0bf"><circle cx="32" cy="11" r="7"/><circle cx="32" cy="51" r="8"/></g><path d="M10 44c9-8 0-31 22-31s13 23 22 31v6H10Z"/><path d="M15 42h34M22 31l3-8" fill="none" stroke="#fff8d0" stroke-width="3"/>',
    hand:'<path d="M18 38V16q3-7 7 0v13V9q4-8 8 0v20V12q4-8 8 0v19V20q4-8 8 0v21q-1 18-15 18H25L6 37q-1-10 12 1" fill="#ffda96"/>'
  };
  function art(key){
    const [shape,color]=key.split('-');
    return `<svg class="partner-art" aria-hidden="true" viewBox="0 0 64 64" fill="${paint[color]||'#efce95'}" stroke="#584c38" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">${symbols[shape]}</svg>`;
  }
  const colorText={red:'红',gold:'黄',blue:'蓝',green:'绿'};
  const iconText={leaf:'叶子',flower:'花',star:'星星',berry:'果子',bell:'铃铛',mushroom:'蘑菇'};
  const label=key=>{const [shape,color]=key.split('-');return colorText[color]+iconText[shape];};
  function board(node,choices){
    return node.map.map((icon,j)=>{
      const i=choices.findIndex(o=>o.icon===icon), pos=node.walk.indexOf(j);
      const here=j===node.walk.at(-1);
      const mark=here?'<b aria-hidden="true">🐾</b>':pos<0?'':'<b aria-hidden="true">'+(pos+1)+'</b>';
      const attrs='aria-label="第'+(Math.floor(j/3)+1)+'行第'+(j%3+1)+'列，'+label(icon)+(here?'，当前位置':pos>=0?'，走过':'')+'"';
      const content=art(icon)+'<span>'+label(icon)+'</span>'+mark;
      if(i>=0)return `<button type="button" ${attrs} aria-pressed="false" data-partner-choice="${i}">${content}</button>`;
      return `<div role="img" ${attrs} class="${here?'here':pos>=0?'visited':''}">${content}</div>`;
    }).join('');
  }
  function row(node){
    if(node.display&&!node.tiles)return `<div class="partner-display">${node.display.map(key=>`<span>${art(key)}${label(key)}</span>`).join('')}</div>`;
    if(!node.slots)return '';
    return `<div class="partner-trail" aria-label="已经摆好的图卡">${Array.from({length:node.slots},(_,i)=>
      `${i===node.breakAt?'<i></i>':''}<span class="${i===node.trail.length?'current':''}" aria-label="第${i+1}格，${node.trail[i]?label(node.trail[i]):'空'}">${node.trail[i]?art(node.trail[i]):i+1}</span>`).join('')}</div>`;
  }
  // Each pack holds separate, complete MP3s. Slice by bytes, never by a timer.
  let cue='', active=null;
  const files=new Map();
  function stop(){
    const playing=active;
    active=null;
    if(!playing)return;
    playing.audio.onended=playing.audio.onerror=null;
    playing.audio.pause();
    if(playing.url)URL.revokeObjectURL(playing.url);
  }
  function fileFor(path){
    if(!files.has(path)){
      const task=fetch(path,{credentials:'omit'}).then(response=>{
        if(!response.ok)throw Error('file');
        return response.blob();
      }).catch(err=>{files.delete(path);throw err;});
      files.set(path,task);
    }
    return files.get(path);
  }
  async function say(text,automatic=false){
    stop();
    if(!state.sound||!text)return;
    const chapter=currentChapter();
    if(chapter.track==='math'?!ForestMath.ready(chapter):!PartnerLines.ready(chapter))return;
    const note=$('#partner-voice-note');
    if(note)note.hidden=true;
    const playing={audio:new Audio(),url:null};
    active=playing;
    function failed(err){
      if(active!==playing)return;
      stop();
      const msg=err?.name==='NotAllowedError'?'点一下“听一听”就能播放配音。':'配音暂时无法播放，请联网重试或更新离线课程。';
      if(note){note.textContent=msg;note.hidden=false;}
      else if(!automatic||err?.name!=='AbortError')toast(msg);
    }
    try{
      const clip=PartnerClips[text];
      if(!clip)throw Error('missing');
      const [name,offset,length]=clip;
      const path='./assets/audio/partner/'+name;
      const player=playing.audio;
      player.onended=()=>{if(active===playing)stop();};
      player.onerror=failed;
      if(name.endsWith('.mp3'))player.src=path;
      else{
        const pack=await fileFor(path);
        if(active!==playing)return;
        if(pack.size<offset+length){files.delete(path);throw Error('incomplete');}
        playing.url=URL.createObjectURL(pack.slice(offset,offset+length,'audio/mpeg'));
        player.src=playing.url;
      }
      await player.play();
    }catch(err){failed(err);}
  }
  function read(file,automatic){
    const c=currentChapter();
    say(file==='ending'?PartnerLines.ending(c,progress().challengeSkipped):cue,automatic);
  }
  function shuffled(options){
    const copy=options.slice();
    for(let i=copy.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [copy[i],copy[j]]=[copy[j],copy[i]];
    }
    return copy;
  }
  function render(){
    const c=currentChapter(), l=lessons[step], family=l.practice, name=names[c.friend];
    const chat=PartnerLines.chat(c,l), voiced=PartnerLines.ready(c);
    let node=l.root, chosen=null, trail=[], round=1;
    $('#main').innerHTML=`<div class="lesson-head">
      <button class="back" id="back">← 返回营地</button>
      <div class="progress-wrap"><div class="progress-label"><span>伙伴互动 · ${c.name}</span><span>${step+1} / 6</span></div>
      <div class="progress"><span style="width:${step/6*100}%"></span></div></div></div>
      <section class="partner-board">
        <div class="partner-title"><h1>${l.title}</h1><button class="listen" id="listen" ${voiced?'':'hidden'}>♫ 听一听</button>${voiced?'':'<small class="partner-read">亲子共读</small>'}</div>
        <div id="partner-voice-note" hidden>配音暂时无法播放，请联网重试。</div>
        <div id="partner-last" hidden></div><div class="partner-body"><div class="partner-scene">
          <div class="partner-glade"><img alt="" src="./assets/${c.friend}.png"><span>${name}</span></div>
          <div class="partner-bubble" aria-live="polite"><small id="partner-tag"></small><p id="partner-line"></p></div>
        </div><div class="partner-moves">
          <div id="partner-row"></div>
          <div id="partner-prompt"></div>
          <div id="partner-options"></div>
          <p id="partner-tip" role="status" hidden></p>
        </div></div>
        <details id="partner-log" hidden><summary>看看刚才的话</summary><ol></ol></details>
        <details class="partner-parent"><summary>陪伴小贴士</summary><p>${c.tip}</p></details>
      </section><div class="partner-dock"><button id="partner-help" class="secondary"></button><p id="partner-note"></p><button class="primary" id="partner-go"></button></div>`;
    const go=$('#partner-go'),help=$('#partner-help'),options=$('#partner-options');
    const tip=$('#partner-tip'),line=$('#partner-line'),prompt=$('#partner-prompt'),tag=$('#partner-tag');
    const log=$('#partner-log');
    $('#back').onclick=home;
    $('#listen').onclick=()=>speak('q'+step);
    function reveal(){
      const target=$('.partner-title');
      const underDock=options.getBoundingClientRect().bottom>go.closest('.partner-dock').getBoundingClientRect().top-8;
      if(target.getBoundingClientRect().top<0||underDock)target.scrollIntoView({block:'start',behavior:'instant'});
    }
    function note(text){
      tip.textContent=text;
      tip.hidden=false;
      say(text);
      tip.scrollIntoView({block:'nearest',behavior:'smooth'});
    }
    function complete(){
      progress().completed=Math.max(step+1,progress().completed);
      if(step===5)delete progress().challengeSkipped;
      save();
    }
    function showTurn(){
      chosen=null;
      tip.hidden=true;
      tag.textContent=node.done?'伙伴回应':node.breakAt?'第 '+Math.ceil(round/2)+' 轮 · '+(round%2?'第一格':'第二格'):family?'和家人玩一玩':'第 '+round+' 回合';
      const last=$('#partner-last');
      last.hidden=!chat||!trail.length;
      if(!last.hidden)last.textContent='我刚才说　'+trail[trail.length-1][1];
      line.textContent=node.line;
      prompt.textContent=node.ask;
      $('#partner-row').innerHTML=row(node);
      log.hidden=!trail.length;
      log.open=false;
      log.querySelector('ol').innerHTML=trail.map(t=>`<li><b>${name}</b> ${t[0]}<br><b>我</b> ${t[1]}</li>`).join('');
      cue=PartnerLines.prompt(node);
      if(family){
        options.innerHTML=`<p class="partner-swap">${family.swap}</p><details id="partner-example"><summary>${voiced?'听':'看'}一种玩法</summary><p>${family.example}</p></details>`;
        cue=PartnerLines.practice(family);
        $('#partner-example').ontoggle=e=>{if(e.target.open)say(PartnerLines.example(family));else stop();};
        $('#partner-note').textContent='不方便一起玩时，可以下次再来。';
        help.textContent='先跳过';
        help.onclick=()=>{
          if(progress().completed===5)progress().challengeSkipped=true;
          save();ending();
        };
        go.textContent='我们试过了 →';
        go.onclick=()=>{complete();ending();};
        return;
      }
      if(node.done){
        complete();
        options.className=node.map?'partner-grid':'';
        options.innerHTML=node.map?board(node,[]):'';
        go.disabled=false;
        go.textContent=step===4?'换你们玩 →':'下一题 →';
        go.onclick=()=>start(step+1);
        help.textContent=chat?'换个说法':'再玩一次';
        help.onclick=()=>start(step);
        $('#partner-note').textContent='可以再试一遍，也可以往下玩。';
        return;
      }
      const choices=shuffled(node.options);
      go.disabled=true;
      go.textContent=chat?'这样说 →':node.tiles?'就这样 →':'选好了 →';
      $('#partner-note').textContent=node.map?'选脚印旁边的一格，再确认。':voiced?'先点一张卡听一听，选好后再确认。':'先点一张卡，选好后再确认。';
      help.textContent='帮我想想';
      help.onclick=()=>{
        progress().hints[step]++;save();
        note(node.hint);
      };
      options.className=node.map?'partner-grid':node.tiles?'picture-choices':'word-choices';
      options.innerHTML=node.map?board(node,choices):choices.map((opt,i)=>`<button type="button" aria-pressed="false" data-partner-choice="${i}">${opt.icon?art(opt.icon):'<i></i>'}<span>${opt.say}</span></button>`).join('');
      const buttons=Array.from(options.querySelectorAll('button'));
      buttons.forEach(el=>el.onclick=()=>{
        chosen=choices[Number(el.dataset.partnerChoice)];
        buttons.forEach(b=>b.setAttribute('aria-pressed',String(el===b)));
        tip.hidden=true;
        go.disabled=false;
        el.scrollIntoView({block:'nearest',behavior:'instant'});
        say(chosen.say);
      });
      go.onclick=()=>{
        if(!chosen)return;
        if(chosen.tip){
          progress().mistakes[step]++;save();
          note(chosen.tip);
          go.disabled=true;
          buttons.forEach(b=>b.setAttribute('aria-pressed','false'));
          chosen=null;
          return;
        }
        trail.push([node.line,chosen.say]);
        if(typeof chosen.next==='string'){
          const completed=node.chain||[...(node.trail||[]),chosen.icon];
          node={done:true,line:chosen.next,ask:PartnerLines.finalAsk(c,l),
            slots:node.slots,trail:completed,breakAt:node.breakAt,
            map:node.map,walk:node.map?[...node.walk,node.destination]:null};
        }else{node=chosen.next;round++;}
        showTurn();
        reveal();
        say(cue);
      };
    }
    if(family)node={line:family.first,ask:'交换角色'};
    showTurn();
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  window.addEventListener('pagehide',stop);
  return {render,read,stop,say,art};
})();
