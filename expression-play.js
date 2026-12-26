'use strict';

function expressionPanel(n) {
  const c = currentChapter(), names = c.panelNames || ['小桥边的相遇','松松想回家','一起撑伞过桥','到家后道谢'];
  return `<figure><img src="${c.panelRoot || './assets/expression-'}${n}.svg" alt="${names[n-1]}"/><figcaption><span>${n}</span>${names[n-1]}</figcaption></figure>`;
}

function renderExpression() {
  const c = currentChapter(), l = lessons[step];
  let reviewed = false;
  $('#main').innerHTML = `
  <div class="lesson-head">
    <button class="back" id="back">← 返回营地</button>
    <div class="progress-wrap">
      <div class="progress-label"><span>表达篇 · ${c.name}</span><span>${step+1} / 6</span></div>
      <div class="progress"><span style="width:${step/6*100}%"></span></div>
    </div>
  </div>
  <section class="expression-lesson">
    <div class="expression-heading">
      <div><div class="eyebrow">小小讲述家 · ${l.short}</div><h1>${l.title}</h1><p>${l.question}</p></div>
      <button class="listen" id="listen">♫ 听任务</button>
    </div>
    <div class="expression-pictures ${l.panels.length===1?'single':''}">${l.panels.map(expressionPanel).join('')}</div>
    <p class="expression-instruction">${l.instruction}</p>
    <div class="expression-tools">
      ${step>=2?'<button class="secondary" id="story-listen">♫ 听完整故事</button>':''}
      <button class="hint" id="hint">☼ 给我一点提示</button>
      <button class="secondary" id="story-type">键盘听写 / 打字</button>
    </div>
    <div class="feedback" id="feedback" role="status" hidden></div>
    <section id="story-editor" hidden>
      <div class="story-row"><label for="story-text">我的讲述</label><button class="back" id="story-clear">清空重讲</button></div>
      <textarea id="story-text" rows="3" autocomplete="off" spellcheck="false" maxlength="800" placeholder="在这里讲故事，识别错的字可以改。"></textarea>
      <p id="story-note" role="status"></p>
      <div class="story-row">
        <button id="story-submit" class="secondary">请 AI 点评</button>
        <button id="story-settings-link" class="back">家长设置</button>
      </div>
      <small>点评会把本题材料和文字发给 DeepSeek。请家长先检查，别写真实姓名、学校或住址。</small>
    </section>
    <section class="expression-review" id="expression-review" aria-live="polite" hidden>
      <h2 id="review-title"></h2>
      <ul>${l.review.map(t=>`<li><strong hidden></strong>${t}</li>`).join('')}</ul>
      <p id="story-tip" hidden></p>
      <div class="expression-tools">
        <button class="secondary" id="story-hint" hidden>♫ 听这条提示</button>
        <button class="secondary" id="example-listen">♫ 听一种说法</button>
        <button class="secondary" id="expression-again">我再说一次</button>
      </div>
      <p id="expression-example" hidden>${l.example}</p>
      <p class="expression-note">说法可以不同，事情讲清楚就好。</p>
    </section>
    <div class="expression-bottom">
      <p>可以讲给家人听，也可以用语音转文字。</p>
      <button class="secondary" id="story-mic" aria-pressed="false">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4m-4 0h8"/></svg>
        <span id="mic-label">开始讲述</span>
      </button>
      <button class="primary" id="expression-done">我说好了 →</button>
    </div>
    ${step===5?'<button class="back" id="expression-skip">跳过挑战，完成这一课</button>':''}
    <details class="expression-parent"><summary>陪伴小贴士</summary>
      <p>${c.parentTip||'先听孩子说完，再追问一处，比如：她是怎么帮助松松的？'}不要求背示范，不因停顿或说法不同判错。完成标记只表示走过练习流程。</p>
    </details>
  </section>`;

  const review = $('#expression-review'), done = $('#expression-done');
  function clearReview() {
    if (!reviewed) return;
    stopAudio();
    reviewed = false;
    review.hidden = $('#expression-example').hidden = $('#feedback').hidden = true;
    done.textContent = $('#story-text').value.trim() ? '自己检查 →' : '我说好了 →';
  }
  function showReview(result) {
    stopAudio();
    reviewed = true;
    review.hidden = false;
    done.textContent = step===5 ? '完成这一课 →' : '继续下一段 →';
    $('#feedback').hidden = true;
    $('#review-title').textContent = result ? 'AI 点评 · ' + result.headline : '想一想，有没有想补充的？';
    review.querySelectorAll('li strong').forEach((mark,i) => {
      mark.hidden = !result;
      mark.textContent = result ? result.marks[i] : '';
    });
    const index = result?.hintIndex ?? -1;
    $('#story-tip').hidden = $('#story-hint').hidden = index < 0;
    $('#story-tip').textContent = l.hints[index] || '';
    $('#story-hint').onclick = () => speak('h'+step+'-'+index);
    if (!result) { feedback(l.success); speak('s'+step); }
    review.scrollIntoView({block:'nearest',behavior:'smooth'});
  }
  $('#back').onclick = home;
  $('#listen').onclick = () => speak('q'+step);
  $('#hint').onclick = hint;
  if ($('#story-listen')) $('#story-listen').onclick = () => speak('story');
  $('#example-listen').onclick = () => { $('#expression-example').hidden = false; speak('e'+step); };
  $('#expression-again').onclick = () => {
    clearReview();
    StoryCoach.reset();
    $('.expression-pictures').scrollIntoView({block:'start'});
  };
  done.onclick = () => {
    StoryCoach.pause();
    if (!reviewed) return showReview();
    progress().completed = Math.max(progress().completed,step+1);
    save();
    if (step===5) ending(); else start(step+1);
  };
  if ($('#expression-skip')) $('#expression-skip').onclick = () => { progress().completed=6; save(); ending(); };
  StoryCoach.attach(c,l,showReview,clearReview);
}
