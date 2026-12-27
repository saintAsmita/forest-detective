'use strict';

// Each turn has a speaker, a cue, and choices. A reply can open another turn.
// Only concrete tasks with a checkable goal have retry messages.
window.PartnerCourses = (() => {
  const choice = (say, next, icon) => ({say, next, icon});
  const retry = (say, tip, icon) => ({say, tip, icon});
  const turn = (line, ask, options, hint, extra={}) => ({line, ask, options, hint, ...extra});
  function course(id,name,friend,subtitle,description,skills,tip,endingQuestion,lessons,practice) {
    return {id,track:'partner',name,friend,subtitle,skills,tip,description,
      title:name+'<br><span>'+subtitle+'</span>',image:'./assets/partner-glade.svg',imageAlt:'林间空地上，伙伴等你一起玩',
      endingTitle:'我们一起做到了！',endingText:practice.takeaway,endingQuestion,
      lessons:[...lessons,{title:'换你们玩',short:'和家人试试 · 可选',symbol:'☆',practice}]};
  }
  // Both opening questions are valid. The second turn depends on the reply.
  function talk(title,short,opening,branches,follow='听完了，你想怎么接？') {
    const options=branches.map(([say,line,a,endA,b,endB])=>
      choice(say,turn(line,follow,[choice(a,endA),choice(b,endB)],'可以接着问，也可以说说自己的想法。')));
    return {title,short,symbol:'✦',root:turn(opening,short,options,'两种说法都可以。想一想，你现在最想告诉伙伴什么？')};
  }
  const chat=course('chat','树下聊一聊','squirrel','听一句，接一句','松松在林子里有了新发现。你想问什么？听听他的回答，再聊一轮。',
    ['听到细节','顺着说','说说自己'],'先听孩子选的那句话。你也分享一件小事，等他接话。只指一张卡也可以。','下次聊天，你想听听谁的新发现？',[
    talk('松松的新发现','选一句你想问的。','我在树下找到了一片特别的叶子！',[
      ['它长什么样？','像一只小手，有五个尖尖。','像我的手这么大吗？','小一点，刚好盖住我的手心。','我也来比一比。','好呀，我把它放到你手边。'],
      ['你在哪棵树下找到的？','在小溪边的大枫树下，那里还有好多片。','可以带我去看看吗？','走，我们沿着小溪找。','我也去过那棵树下。','真巧！下回一起去吧。']]),
    talk('花丛里的声音','你想知道什么？','刚才花丛里嗡嗡响，我停下来听了听。',[
      ['是谁在响呀？','一只小蜜蜂，腿上沾了黄黄的粉。','黄粉是花粉吗？','嗯，它在采花粉呢。','我也见过小蜜蜂。','我们一起隔远一点看吧。'],
      ['你听了多久？','只听了一会儿。风一吹，嗡嗡声就听不清了。','后来还能听到吗？','风小了，又听到了。','风声把它盖住了呀。','对，我还听见了沙沙的树叶声。']]),
    talk('我也有过','选一句回应伙伴。','我第一次上台讲故事，开头都忘了。',[
      ['后来你想起来了吗？','朋友给我看了第一幅图，我就想起来了。','第一幅图画着什么？','一座小木屋，那是故事开始的地方。','看图也能帮我想起来。','下次我们一起带着图讲。'],
      ['我也有忘词的时候。','原来你也有呀。忘了的时候，可以怎么办？','我想先停一停。','好呀，想一下再讲。','我会请人提醒一句。','我可以帮你说开头。']]),
    talk('换我分享','选一句说说自己的想法。','雨停了，我想去看看水珠。你想做什么？',[
      ['我也想看水珠。','我想看荷叶上的。你呢？','我想看草尖上的。','那我们一路就能看到两种。','一起去看荷叶吧。','好，看看水珠会不会滚。'],
      ['我想去找蜗牛。','我昨天在一片大叶子背面看见过。','你能指给我看吗？','就是小路旁边那一片。','蜗牛喜欢那里吗？','我还不知道，我们再观察一下吧。']]),
    talk('聊到这里','听听松松的安排。','我还想聊，可是现在要回家吃饭了。',[
      ['好呀，下次再聊。','好！我们下次聊什么呢？','聊聊今天的新发现。','那我也留心找一个。','见面了再想。','好，等见面再定。'],
      ['我们什么时候再见？','明天我会去草地玩。','明天见！','明天见！','我还不确定，晚点告诉你。','好呀，我们有空再约。']])
    ],{first:'家人先说一件今天的小事。你可以问一句，也可以说起自己的经历。',swap:'换你开头，让家人顺着你的话接一句。',example:'我在树下看到一只小鸟。 → 它在做什么？ → 它在捡小树枝。',takeaway:'同一件事，可以有好多种聊法。听清对方刚说的那一句，就有了新话题。'});

  const colors={red:'红',blue:'蓝',gold:'黄',green:'绿'};
  const shapes={leaf:'叶子',flower:'花',star:'星星',mushroom:'蘑菇',berry:'果子',bell:'铃铛'};
  const nameOf=icon=>{const [shape,color]=icon.split('-');return (colors[color]||'')+shapes[shape];};
  function clarify(title,shades,objects,which,byShape,place){
    const icons=shades.flatMap(c=>objects.map(o=>o+'-'+c));
    const target=icons[which], [shape,color]=target.split('-');
    const known=byShape?'画着'+shapes[shape]+'的图卡':colors[color]+'色的图卡';
    const detail=byShape?colors[color]+'色':'画着'+shapes[shape];
    const missing=byShape?'颜色':'图案';
    const pick=turn('是'+detail+'的那张。','合起来看，该拿哪张？',
      icons.map(icon=>icon===target?choice(nameOf(icon),'对啦！'+nameOf(icon)+'放在'+place+'，刚刚好。',icon):
        retry(nameOf(icon),'这张是'+nameOf(icon)+'。再找找，颜色和图案都要一样。',icon)),
      '把刚才的两条线索合起来看，是'+nameOf(target)+'。',{display:icons,tiles:true});
    return {title,short:'问清'+missing,symbol:'？',root:turn('我想把一张'+known+'放在'+place+'。','有两张都像。还要问什么？',[
      choice(byShape?'你要什么颜色的？':'卡片上画着什么？',pick),
      retry(byShape?'卡片上画着什么？':'你要什么颜色的？','我想要的是'+known+'，还有两张都符合。可以再问问'+missing+'。'),
      retry('你要放在哪里？','放在'+place+'。我们还得知道卡片的'+missing+'。')
    ],'想一想，两张都像的卡片，哪里不一样？',{display:icons})};
  }
  const ask=course('clarify','到底是哪张','rabbit','不清楚，问一问','绒绒要用图卡装饰树屋。两张图卡都说得通的时候，先问清楚，再帮她拿。',
    ['发现信息不够','问到关键处','核对答案'],'故意只说一个特征。如果孩子问“哪一个”，先回应，再一起把问题说具体。','还有哪种时候，你会想说“请再讲清楚一点”？',[
    clarify('两朵花',['red','blue'],['flower','leaf'],2,true,'窗边'),
    clarify('同样是红色',['red','gold'],['star','berry'],1,false,'桌上'),
    clarify('找找小铃',['gold','green'],['bell','star'],0,true,'门口'),
    clarify('蓝色的哪张',['gold','blue'],['mushroom','flower'],2,false,'书架上'),
    clarify('最后一张图卡',['green','red'],['leaf','star'],3,true,'屋顶上')
    ],{first:'请家人放两样同颜色的东西，说“帮我拿那个”。你可以指一指，或问“你要哪一个？”',swap:'换你说一个线索，等家人问了再补一句。',example:'拿红色的。 → 红色的书还是红色的笔？ → 红色的笔。',takeaway:'两样东西都符合时，问一个新问题，就能帮我们选清楚。'});

  function order(title,line,items,other){
    const icons=[...items,...other];
    const path=items.map(nameOf);
    function build(i){
      const want=items[i];
      return turn(line,'第 '+(i+1)+' 步，放哪一张？',icons.filter(key=>!items.slice(0,i).includes(key)).map(icon=>{
        if(icon!==want)return retry(nameOf(icon),'先留着'+nameOf(icon)+'。听一遍原话，再找这一步。',icon);
        return choice(nameOf(icon),i+1===items.length?'摆好啦！从左到右是'+path.join('、')+'。':build(i+1),icon);
      }),'先后顺序是'+path.join('、')+'。现在找'+path[i]+'。',{tiles:true,trail:items.slice(0,i),slots:items.length});
    }
    return {title,short:items.length+' 步任务',symbol:'↦',root:build(0)};
  }
  const listen=course('listen','树屋小帮手','bear','听清楚，按顺序','大树在布置树屋的展台。听他的安排，把图卡一张一张摆上去。想再听几次都可以。',
    ['听完再做','记住顺序','核对变化'],'说一句短指令后停下来，等孩子做完。需要时可以重听，或把长句拆开。','你想怎么教我摆出一排新图案？',[
    order('窗台上','先摆红花，再摆绿叶子。',['flower-red','leaf-green'],['star-gold']),
    order('多出一张','先摆黄星星，再摆蓝铃铛。红果子先留着。',['star-gold','bell-blue'],['berry-red','leaf-green']),
    order('从左到右','从左往右，先放红蘑菇，再放绿叶子，最后是黄花。',['mushroom-red','leaf-green','flower-gold'],[]),
    order('听到最后','先放蓝花，最后放红果子，中间放黄星星。',['flower-blue','star-gold','berry-red'],['bell-green']),
    order('换个顺序','原来想先摆小铃。现在改了，先放绿叶子，再放红蘑菇，最后放蓝铃铛。',['leaf-green','mushroom-red','bell-blue'],['star-gold'])
    ],{first:'找三样身边的东西。家人说两步，你听完再摆，想不起来可以请家人再说一次。',swap:'换你发指令，看看家人摆的是不是你想的顺序。',example:'先放书，再把笔放在书的上面。',takeaway:'听到好几步，可以先说一遍顺序，再一件件做。没听清也可以重听。'});

  function viewpoint(title,item,from,to,person,event,knows,icon){
    const fact=item+'从'+from+'移到了'+to+'。';
    const scene=person+'看见我把'+item+'放在'+from+'。'+event+'我把它移到了'+to+'。';
    const why=knows?person+'看到了这次移动。':person+'没看到这次移动，也没人告诉他。';
    const question=knows?'他看见的新位置是哪里？':'他最后亲眼见到它，是在哪里？';
    const place=knows?to:from;
    const tell=turn(why,'现在你可以告诉他什么？',[
      choice('现在在'+to+'。','对，告诉他现在的位置，就能一起去拿了。'),
      choice('原来在'+from+'，后来移到了'+to+'。','你把前后两个位置都讲清楚了。'),
      retry('一直都在'+from+'。','后来换过地方。'+fact)
    ],'先说“现在在……”就可以了。',{display:[icon]});
    const view=turn(why,question,[choice(place,tell),retry(knows?from:to,knows?'他也看到了我后来移动它。':'这是现在的位置，他没有看见这一步。')],
      '回想他在场时，最后看到的地方是'+place+'。',{display:[icon]});
    return {title,short:'区分看见和知道',symbol:'◉',root:turn(scene,item+'现在在哪里？',
      [choice(to,view),retry(from,'那是刚开始的地方，后来换过了。')],fact,{display:[icon]})};
  }
  const view=course('viewpoint','他看见了吗','koala','换个位置想一想','你和灰灰都看到了移动的过程。松松和阿橙也都看见了吗？一起找出他们最后看到的位置。',
    ['记住事实','分清谁在场','补充信息'],'先说自己看见了什么，再问另一位在场吗。只谈谁看到哪些事，别要求孩子猜别人的心情。','如果朋友刚到，你会告诉他什么？',[
    viewpoint('松松出门了','红果子','篮子里','桌上','松松','松松出门了。趁他不在，',false,'berry-red'),
    viewpoint('阿橙在旁边','黄星星','书里','窗边','阿橙','阿橙一直看着，',true,'star-gold'),
    viewpoint('松松去洗手','蓝花','窗边','花瓶里','松松','松松去屋外洗手。这时，',false,'flower-blue'),
    viewpoint('回来得正巧','红蘑菇','木箱里','篮子里','阿橙','阿橙出去又回来了。他看着',true,'mushroom-red'),
    viewpoint('转过身以后','绿叶子','椅子上','盒子里','松松','松松背对着我画画。这时，',false,'leaf-green')
    ],{first:'摆好两只盒子和一张卡。家人闭上眼睛，你换一下卡的位置。',swap:'请家人睁眼，告诉他卡原来在哪、现在在哪。然后换角色。',example:'你闭眼的时候，我把卡从大盒子放进了小盒子。',takeaway:'我们站的位置不同，看到的事也可能不同。把变化说出来，就能一起找到东西。'});

  function relay(title,rules,icons){
    // Each rule covers a pair of turns. Children make their own move or hand
    // the turn to the partner, who fills a slot in the shared garland.
    const chain=rules.flatMap(([first,mine])=>{
      const pair=[icons[mine],icons[1-mine]];
      return first?pair:pair.reverse();
    });
    function build(i){
      const [first,mine]=rules[Math.floor(i/2)];
      const me=i%2===0?first:!first;
      const own=icons[mine],other=icons[1-mine],target=me?own:other;
      const trail=chain.slice(0,i);
      const changed=i===2&&(first!==rules[0][0]||mine!==rules[0][1]);
      const line=(changed?'换个玩法！':'')+(first?'这轮你先，再轮到我。':'这轮我先，再轮到你。')+'你贴'+nameOf(own)+'，我贴'+nameOf(other)+'。';
      const next=i===3?'花环完成啦！我们一人贴了两次。':build(i+1);
      return turn(line,'第 '+(i+1)+' 格，怎么接？',[
        me?choice('我贴'+nameOf(own),next,own):retry('我贴'+nameOf(own),'你选的图案对啦，先看看轮到谁了。',own),
        retry('我贴'+nameOf(other),'这是我的图案。你可以邀请我贴，或者轮到你时贴你的那张。',other),
        me?retry('请伙伴贴','这格轮到你啦，找找自己的图案。','hand'):choice('请伙伴贴',next,'hand')
      ],me?'轮到你，点“我贴'+nameOf(target)+'”。':'现在轮到我。点“请伙伴贴”，我会补上一张。',{trail,slots:4,tiles:true,breakAt:2,chain});
    }
    return {title,short:'轮流贴花环',symbol:'◎',root:build(0)};
  }
  const swap=course('relay','花环接力','fox','你一次，我一次','你和阿橙各有一张图案。轮到自己就贴一张，轮到阿橙就请他来贴。两轮一起做成一条花环。',
    ['轮流合作','记住分工','适应新规则'],'先说一遍谁先、各拿什么。第二轮开始时，一起找哪里变了。可以用手指着两格轮流走。','如果你想换一种玩法，准备怎么和伙伴商量？',[
    relay('我来开头',[[true,0],[true,0]],['flower-red','leaf-green']),
    relay('伙伴先来',[[false,1],[false,1]],['star-gold','bell-blue']),
    relay('交换图案',[[true,1],[true,0]],['berry-red','mushroom-gold']),
    relay('换个人开头',[[false,0],[true,0]],['flower-blue','star-gold']),
    relay('顺序和图案都换',[[true,0],[false,1]],['leaf-green','berry-red'])
    ],{first:'和家人轮流画图案，一个人画圈，一个人画线。先轮流画两次。',swap:'商量一下，下一轮谁先画？这次要不要交换图案？',example:'刚才你画圈，我画线。这次我们换一下，好吗？',takeaway:'玩之前先约好谁先。想换玩法时，先让对方知道，再一起试试。'});

  const meet=course('meadow','草地游戏会','panda','一起商量怎么玩','团团带着画笔来了。有人想加入，有人想歇一歇。听听伙伴的想法，也说出你自己的选择。',
    ['邀请加入','说出需要','尊重不同选择'],'允许孩子拒绝、改主意或休息。可以先借用卡片里的半句话，再按自己的意思接下去。','你想给下次的游戏会定一个什么约定？',[
    talk('想一起玩吗','你可以自己决定。','我准备画一张森林地图，你要一起来吗？',[
      ['我想一起画。','好！我想画小河。你想画什么？','我来画河边的小树。','好呀，我们就画在一起。','还没想好，我想先看看。','好，我先画，你慢慢想。'],
      ['我想先自己玩。','好，我在这边画。画完可以给你看吗？','可以，我想看看。','画好了我叫你。','今天我想安静一会儿。','知道啦，等你想聊的时候再来。']]),
    talk('只有一支绿笔','说说你的办法。','你也要用绿笔呀，我还有两片叶子没画。',[
      ['你画完这两片给我，好吗？','可以。等的时候你想做什么？','我先画蓝色的小河。','等你画完小河就可以换了。','我想等一会儿。','好，我画好了递给你。'],
      ['我们能轮流画吗？','我想先把这一片画完。','好，下一片轮到我。','说好啦，一人画一片。','那我先换一种颜色。','好呀，用完我告诉你。']]),
    talk('有点说不出来','选一句能帮到你的话。','你画的这一块是什么？要是没想好，可以慢慢来。',[
      ['我不知道怎么说。','你可以指给我看，也可以让我问个小问题。','我先指给你看。','我看见你指的地方了。','你问我一个问题吧。','好，我们可以从“画的是哪里”开始想。'],
      ['等我想一想。','好。我先画我的。现在想接着说，还是待会儿再说？','待会儿我再告诉你。','好呀，我们先画。','我想换个说法。','好，我听着呢。']]),
    talk('想法不一样','怎样回应团团？','你想画大山，我想留点空白贴树叶。',[
      ['可以一人用一半吗？','可以，我想用左边。','那我在右边画。','好，咱们中间还可以连一条小路。','我也想用左边，能分上下吗？','那我贴在下面吧。'],
      ['要不要再拿一张纸？','只有这一张了，背面还是空的。','那我画在背面。','好，翻一面就是大山。','我想和你画在一起。','那我留半张给你画。']]),
    talk('伙伴想休息','听听他现在需要什么。','我有点累了，想先停一停。',[
      ['好，我们先停下。','我想把画放好，明天再接着画。','我帮你一起收。','谢谢，我们把画放进袋子。','你收画，我收笔。','好，我们分工。'],
      ['好，我可以自己继续画吗？','可以，帮我留出贴树叶的地方好吗？','好，我画在另一边。','谢谢你给我留位置。','我还不清楚要留哪里。','左下角那一小块就够了。']])
    ],{first:'和家人选一个想玩的游戏。一个人发出邀请，另一个人按自己的想法回答。',swap:'交换角色。这次可以试试说“我想等一等”，听听对方怎么接。',example:'要一起画画吗？ → 我想先看看。 → 好，你想加入时可以告诉我。',takeaway:'可以说愿意，也可以说想等一等。听清彼此的意思，再商量下一步。'});

  const courses=[chat,ask,listen,view,swap,meet,
    ...window.partnerAdventures({course,choice,retry,turn,nameOf})];
  return Object.fromEntries(courses.map((c,i)=>{
    c.number=String(31+i).padStart(3,'0');
    c.tag='伙伴互动 · 第 '+(i+1)+' 课';
    return [c.id,c];
  }));
})();

// These functions are shared by playback and the offline recording checklist.
window.PartnerLines = (()=>{
  const chat=(c,l)=>l.chat||c.id==='chat'||c.id==='meadow';
  const prompt=node=>node.line+' '+node.ask;
  const finalAsk=(c,l)=>chat(c,l)?'同一句话，也可以换个说法。':'一起完成啦！';
  const practice=p=>p.first+' 交换角色 '+p.swap;
  const example=p=>p.example.replaceAll('→','。');
  const ending=(c,skip)=>(skip?'今天先玩到这里，回营地可以再试。':c.endingText)+c.endingQuestion;
  function lines(c){
    const result=new Set([ending(c,false),ending(c,true)]);
    for(const l of c.lessons){
      function visit(node){
        result.add(prompt(node));result.add(node.hint);
        for(const o of node.options){
          result.add(o.say);
          if(o.tip)result.add(o.tip);
          else if(typeof o.next==='string')result.add(o.next+' '+finalAsk(c,l));
          else visit(o.next);
        }
      }
      if(l.practice){result.add(practice(l.practice));result.add(example(l.practice));}
      else visit(l.root);
    }
    return [...result];
  }
  const status=new WeakMap();
  function ready(c){
    if(!status.has(c))status.set(c,lines(c).every(text=>Object.hasOwn(PartnerClips,text)));
    return status.get(c);
  }
  return {chat,prompt,finalAsk,practice,example,ending,lines,ready};
})();
