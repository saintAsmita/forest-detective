'use strict';
// Each lesson has a stable ID and several reproducible challenges. Spoken rules
// refer to the objects on screen, so changing the puzzle never changes its audio.
window.ForestMath=(()=>{
 const groups=['数感启蒙','加减运算','生活数学','几何空间','数学推理','策略博弈'];
 // name, subtitle, six steps, instruction, hint, discovery
 const definitions=[
 ['萤光点点','五个一排看总数','数数小星星 小小星群 满满一排 多出一颗 两排灯火 藏在空位','数一数，亮着几盏灯？点出总数。','先看满的一排有五格，再数剩下的。','一排五格，可以一组一组地数。'],
 ['松鼠的眼力','先估一估，再核对','果子比一比 哪盘更近 多一点点 差得一样吗 大篮和小篮 最接近的一盘','看看牌子上的数，哪盘果子的数量和它最接近？','数出每盘各有几个，再看分别差几个。一样近的都可以。','先估计，再用数数来检查。'],
 ['青蛙跳石头','沿着数轴往返跳','向前一跳 再跳两格 跨过中间 往回走 往回三格 换个方向','从青蛙站的地方出发，按箭头跳。点它落脚的石头。','出发的石头不算第一跳。向右变大，向左变小。','数轴上的一小格，就是一跳。'],
 ['花丛找差距','一一配对看相差','两排小花 哪边多一朵 追上伙伴 同样多吗 多出几朵 谁要补花','上下一朵配一朵，没配上的是几朵？','对齐的两朵是一对。数一数露在外面的花。','把一样多的配成对，就能看出相差多少。'],
 ['树洞藏果','看见一部分猜另一半','藏了一点 五颗果实 露出一排 多藏几颗 空空的草地 洞里还有谁','总数写在篮牌上。草地上能看见一些，树洞里藏着几个？','从看得见的数接着数到总数，看看又数了几下。','露出来的和藏起来的，合起来是总数。'],
 ['野莓采集队','两篮合起来','一加一 合成四颗 两篮一样 接着数 跨过五颗 满篮收获','把两篮莓果合起来，一共有几颗？','从比较多的那篮开始，另一篮一颗一颗接着数。','合在一起，总数就换成了两篮的和。'],
 ['小兔送点心','送出后还剩多少','送一份 两份礼物 剩下一排 分给伙伴 全送完啦 最后一盒','点点心送给伙伴，送够牌子上的数量，再选还剩几个。','划掉的是已经送走的，只数没划掉的。点错可以点回来。','原来的数量减去送出的数量，就是剩下的。'],
 ['十格小花圃','补满一排或两排','补满五格 还差几朵 还差几格 补满十格 两排找空位 凑十挑战','在空格种花，把花圃补满。你新种了几朵？','浅色空格等着你种花。只数新种的黄色花。','看清空位，就知道还差多少。'],
 ['坚果分两袋','一个数有多种拆法','两边都放 一样多 左边更多 右边更多 相差一颗 换一种分法','把桌上的坚果都分进两只袋子，满足图上的约定。','点袋子加一颗。想改主意，就把一颗送回桌上。','总数不变，也能有不同的分法。'],
 ['消失的脚印','倒着想最初的数量','小鸟飞来 松鼠离开 两位新客 离开一队 谁先到的 回到最初','看看后来来了几个，或者走了几个。最开始有几个伙伴？','来了的要倒着减回去，走了的要请回来。','把变化反过来，可以找到开始的数量。'],
 ['森林小超市','自己搭配购物篮','正好花完 必须买两件 三件小礼物 不同的两件 三样都买 买够再省钱','点货架把东西放进篮子。看清预算和要求，再去结账。','点篮子里的东西可以退回。先试一种买法，再看看差几枚钱币。','同样的钱，可以换不同的商品。'],
 ['松果零钱铺','付钱、找钱和换零钱','用零钱付 正好付够 换开一枚 找回零钱 找零小能手 最少的钱币','看图选钱币，凑出要付或者要找回的钱。','先想要凑多少，再看哪枚大钱币可以先用。','不同的钱币能凑出一样多的钱。'],
 ['树屋小钟表','拨动分针和时针','早晨整点 正午钟声 下午整点 再过半小时 半点集合 下一小时','把小钟拨到约定的时刻。短针看小时，长针看分钟。','整点长针指向十二，半点长针指向六，短针走到两数中间。','时针和分针一起走，可以表示不同的时刻。'],
 ['树枝量一量','用相同的小格量长度','从零开始 长长的树枝 起点变了 跨过几格 接起两段 长度差多少','沿着尺上的格子量一量。看清楚要量一段、两段的总长，还是长度差。','从左端走到右端，数小格，不要把第一条线也算一格。','起点变了，长度要看中间有几格。'],
 ['小溪量水站','用大小杯装水','小杯接水 两种量杯 留意刻度 不能溢出 少倒几杯 最少次数','选一只量杯，倒进水桶，正好到达金色标记。','量杯每次都装满。超过目标就退一步，试试别的杯子。','同样多的水，可以用不同的杯子来量。'],
 ['蝴蝶的翅膀','沿中线补全镜像','一颗斑点 靠近中线 两排斑点 远近变化 三排翅膀 完整花纹','对照左边的花纹，在右边点亮镜子里的另一半。','从中线往外数。左右对应的点离中线一样远。','镜子两边的图案方向相反，离中线一样远。'],
 ['折纸小窗','想象展开后的洞','左右对折 上下对折 两个小孔 斜着排孔 再折一次 展开四角','虚线是折痕。保留小孔，把纸展开后其余的孔点出来。','每打开一道折痕，就把这一边的小孔照到另一边。','连续展开两次，小孔也会跟着变多。'],
 ['小熊积木屋','找出被挡住的方块','第一层 两层小塔 挡住一块 前后两排 三层树屋 数清整座屋','积木从地面往上叠，中间没有空隙。一共用了几块？','可以换个方向看。每一座小塔从底下数到顶，再把各塔加起来。','上面有积木，下面也有支撑它的积木。'],
 ['山顶看树屋','从不同方向看积木','从天上看 再看脚印 站在正面 看正面轮廓 从右侧看 看右面轮廓','站到标记的方向看。点亮方格，画出看到的形状。','俯视只看哪里有积木。侧面看时，同一排只看最高的那座塔。','同一座小屋，换一个方向看，样子会不一样。'],
 ['最省积木师','用最少的积木搭造型','两座塔 一高一低 三个位置 前后错开 共用一座塔 小小建筑师','按前面和右边看到的高度搭积木，尽量少用几块。','点格子往上加一块，加到三块再点就清空。同一座塔可以满足两个方向。','先把两个方向需要的同样高的塔合在一起。'],
 ['叶子配对舞','两两配对看单双','两片跳舞 谁落单了 四组舞伴 更多叶子 补齐一对 最后一场舞','每次点两片叶子，让它们结成一对。最后会剩几片？','一对要有两片。全配好了，就选零。','两个两个地分，最后可能正好，也可能剩一个。'],
 ['森林搭配屋','不重不漏找组合','一顶帽子 换条围巾 四种装扮 三条围巾 一条约定 全部搭配','行和列交叉就是一种搭配。找出所有允许的帽子和围巾组合。','先固定一顶帽子，从左到右试遍围巾，再换下一顶。','按顺序找，比较不容易漏掉或重复。'],
 ['糊涂熊的账本','找错，再把账改对','多记一颗 少记一颗 送走以后 合并两篮 看清符号 一行小错误','三行记录有一行算错了。点出那一行，再选正确的数。','一行一行核对。加号是合起来，减号是拿走。','找到错在哪里，也能把它改回来。'],
 ['四格花园棋','行、列和小花园','最后一格 空出两格 每排一格 找交叉点 小花园帮忙 四格大挑战','点空格，再选图案。每行、每列和每块粗线小花园都要有四种图案。','先找只差一个图案的行或列。粗线围成的小方块也不能重复。','一条线索不够时，可以把几条线索合起来。'],
 ['森林收获图','读懂简单统计图','第一天 最多的一天 最少的一天 两天合计 比昨天多 两天之差','一片叶子代表一次收获。根据图上的问题，选出答案。','看清下面是哪一天。求相差多少，可以先抵掉一样高的部分。','记录下来，就容易看见哪天多，哪天少。'],
 ['松果争夺战','轮流拿，最后拿到就赢','两颗试手 抢先一步 先想两步 留给伙伴 换成三颗 长局挑战','你先拿，再轮到松松。拿到最后一颗松果的人赢。','想想怎样轮到对手时正好剩下三颗。每次最多拿三颗时，试着留下四颗。','留给伙伴的数量，和自己拿的数量一样重要。'],
 ['最后一颗留给谁','换一条规则再试','反过来玩 留下一颗 多想一轮 不要拿完 三颗上限 森林决赛','这次规则反过来了。你先拿，拿到最后一颗的人输。','试着让对手只剩一颗可拿。再往前想一轮。','规则一变，原来的好办法也要跟着换。'],
 ['林间抄近道','绕过石头找短路','小路初探 绕开树桩 转个小弯 口袋小路 绕过围栏 最短路线','点相邻的草地，一步走一格。绕开树桩，用最少的步数到小屋。','只能上下左右走。卡住了可以退一步，先从小屋往回看。','先看看终点附近的岔路，再决定往哪里走。'],
 ['丰收小径','一路收果，比较总数','两条路 走远一点 眼前的果子 拐角有惊喜 再想一步 满载回家','从左上走到右下，只能向右或向下。找出能收获最多果子的路线。','不要只看下一格。把两条路线后面能拿到的果子也算进来。','有时候眼前少拿一点，最后能收得更多。'],
 ['三叶连珠','你和松松轮流落子','就差一格 斜线也可以 挡住一手 守住平局 找准先手 压轴棋局','你用绿叶，松松用花。横、竖或斜线连成三个就赢。看清本局的目标。','先找自己能连成一线的地方，再看对手下一步能不能连起来。','想好自己要走的地方，也看看对方下一步会走哪里。']
 ];
 const all={}, filters=Object.fromEntries(groups.map(g=>[g,[]]));
 const again='再对照一下图上的条件，改一改试试。';
 const details={
  9:['两袋都要有。','两袋一样多。','左袋比较多。','右袋比较多。','两袋相差一颗。','两袋都有，不能各放五颗。'],
  11:['刚好花完。','买两件，刚好花完。','买三件，刚好花完。','买不同的两件，刚好花完。','三样都买，刚好花完。','买三件，花得越少越好。可以重复买。'],
  12:['按牌子上的数付钱。','按牌子上的数付钱。','把五枚换成小零钱。','算算应该找回多少。','算算应该找回多少。','找回零钱，钱币枚数越少越好。'],
  13:['','','','把钟拨到半小时以后。','','把钟拨到一小时以后。'],
  14:['量一根树枝。','量一根树枝。','注意，起点不是零。','注意，起点不是零。','求两段加起来有多长。','找出长度相差几格。'],
  15:['','','','','倒的次数越少越好。','倒的次数越少越好。'],
  19:['从上面往下看。','从上面往下看。','从正面看，下面是底层。','从正面看，下面是底层。','从右面看，靠前的那排在左边。','从右面看，靠前的那排在左边。'],
  22:['每一种都选上。','每一种都选上。','每一种都选上。','每一种都选上。','只选两种颜色不同的搭配。','只选两种颜色不同的搭配。'],
  25:['第一天有几片？','第几天最多？','第几天最少？','前两天一共几片？','第二天比第一天多几片？','第一天和第三天相差几片？'],
  30:['连成三个就赢。','连成三个就赢。','平局也能过关。','平局也能过关。','平局也能过关。','平局也能过关。']
 };
 function prompt(c,i){
  const extra=c.n===26||c.n===27?(i<4?'每次可以拿一颗或两颗。':'每次可以拿一到三颗。'):details[c.n]?.[i]||'';
  return c.rule+extra;
 }
 const loss='这次松松赢了。可以悔一步，也可以重新开局。';
 const draw='这一局平手。试试换个地方落子。';
 const tips=['先试一试','换个数量','观察变化','多想一步','换个条件','综合挑战'];
 definitions.forEach(([name,subtitle,titles,rule,hint,endingText],k)=>{
  const n=k+1,id='math'+String(n).padStart(2,'0'),group=groups[Math.floor(k/5)];
  filters[group].push(id);
  all[id]={id,n,number:String(60+n).padStart(3,'0'),name,subtitle,group,track:'math',rule,hint,
   friend:['squirrel','rabbit','bear','fox','koala','panda'][k%6],
   title:name+'<br><span>'+subtitle+'</span>',tag:'森林数学 · 第 '+n+' 关',description:rule,
   image:'./assets/partner-glade.svg',imageAlt:'森林里的数学游戏',skills:[group,subtitle],
   endingTitle:'六个挑战都完成啦！',endingText,endingQuestion:'你能给家人出一道相似的题吗？',
   lessons:titles.split(' ').map((title,i)=>({title,short:tips[i],symbol:['✿','＋','◷','◇','✦','♟'][Math.floor(k/5)]}))};
 });
 const lines=c=>[...c.lessons.map((_,i)=>prompt(c,i)),c.hint,c.endingText,c.endingText+c.endingQuestion,...(c.n===26||c.n===27||c.n===30?[loss]:[]),...(c.n===30?[draw]:[])];
 const ready=c=>lines(c).every(t=>Object.hasOwn(PartnerClips,t));

 const range=n=>Array.from({length:n},(_,i)=>i);
 const sum=xs=>xs.reduce((a,b)=>a+b,0);
 const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
 const sameSet=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x));
 const xyz=(x,y)=>3*y+x;
 const linesOfSight=grid=>[0,1,2].map(x=>Math.max(...[0,1,2].map(y=>grid[xyz(x,y)])));
 const rightView=grid=>linesOfSight(range(9).map(j=>grid[xyz(Math.floor(j/3),2-j%3)]));
 const side=(xs)=>range(9).filter(j=>xs[j%3]>=3-Math.floor(j/3));
 // Each height needs at least one tower for every row and column with
 // that maximum. Sharing the same height satisfies one of each at once.
 const minimum=(a,b)=>sum([1,2,3].map(h=>h*Math.max(a.filter(x=>x===h).length,b.filter(x=>x===h).length)));
 const cost=(q,s)=>sum(s.bag.map(j=>q.prices[j]));
 const count=(s,j)=>s.bag.filter(x=>x===j).length;
 const lowCost=(total,prices)=>{
  const f=[0];
  for(let k=1;k<=total;k++)f[k]=1+Math.min(...prices.filter(v=>v<=k).map(v=>f[k-v]));
  return f[total];
 };
 const neighbours=(j,w)=>[j-w,j+w,...(j%w?[j-1]:[]),...(j%w<w-1?[j+1]:[])].filter(x=>x>=0&&x<w*w);
 function shortest(q){
  const dist=[0],queue=[0];
  for(const j of queue){
   for(const x of neighbours(j,q.w))if(dist[x]===undefined&&!q.rocks.includes(x)){dist[x]=dist[j]+1;queue.push(x);}
  }
  return dist[q.w*q.w-1];
 }
 const harvest=(q,path)=>sum(path.map(x=>q.fruit[x]));
 function most(q){
  const dp=[],w=q.w;
  q.fruit.forEach((f,j)=>{dp[j]=f+Math.max(j%w?dp[j-1]:0,j>=w?dp[j-w]:0);});
  return dp.at(-1);
 }
 const trios=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
 const trio=g=>g.find((v,j)=>v&&trios.some(t=>t.includes(j)&&t.every(x=>g[x]===v)))||0;
 const scoreCache=new Map();
 function score(g,player){
  const key=player+':'+g.join(',');
  if(scoreCache.has(key))return scoreCache.get(key);
  if(trio(g))return -1;
  const moves=range(9).filter(j=>!g[j]);
  if(!moves.length)return 0;
  const value=Math.max(...moves.map(j=>-score(g.map((v,x)=>x===j?player:v),-player)));
  scoreCache.set(key,value);return value;
 }
 function strategy(g,player){
  const moves=[4,0,8,2,6,1,3,5,7].filter(j=>!g[j]);
  return moves.find(j=>-score(g.map((v,x)=>j===x?player:v),-player)===score(g,player));
 }
 const bestTake=(q,left)=>(left-(q.n===27?1:0))%(q.limit+1)||1;
 const positions=['110220000','120210000','220010010','200010000','100020020','000000000'];
 // Build prompts once per attempt. The retry button restores the same instance.
 function make(n,i,v=0){
  const q={n,i,v},t=i+v;
  let seed=1583*n+173*i+8849*v+51;
  const rand=m=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*m);};
  function mix(xs){
   const ys=xs.slice();
   for(let j=ys.length-1;j>0;j--){const k=rand(j+1);[ys[j],ys[k]]=[ys[k],ys[j]];}
   return ys;
  }
  const take=xs=>xs[i];
  const shift=(j,w=3)=>{
   let x=j%w,y=Math.floor(j/w);
   for(let k=0;k<v%4;k++)[x,y]=[w-1-y,x];
   return w*y+x;
  };
  switch(n){
   case 1:
    q.answer=take([2+v%2,3+v%2,5,6+v%2,8+v%3,7+v%3]);
    q.lights=i<3?mix(range(5)).slice(0,q.answer):range(5).concat(mix(range(5).map(x=>x+5)).slice(0,q.answer-5));break;
   case 2:{
    q.target=take([3,4,5,6,7,8])+v%3;
    q.plates=mix(take([[0,2],[-2,1],[-1,2,3],[-1,1,3],[-3,2,-1],[2,-1,0]]).map(x=>q.target+x));
    q.distance=Math.min(...q.plates.map(a=>Math.abs(a-q.target)));break;
   }
   case 3:
    q.jump=take([1,2,3,-2,-3,v%2?4:-4]);
    q.start=q.jump>0?(i===0?v%4:2+v%5):Math.abs(q.jump)+v%6;
    q.answer=q.start+q.jump;break;
   case 4:
    q.a=2+rand(4);q.b=q.a+take([1,1,2,0,3,4]);if(t%2)[q.a,q.b]=[q.b,q.a];
    q.answer=Math.abs(q.b-q.a);break;
   case 5:
    q.total=take([4,5,7,8,9,10]);q.a=take([2+v%2,1+v%4,5,2+v%4,0,1+v%8]);q.answer=q.total-q.a;break;
   case 6:
    q.answer=take([2,4,4+2*(v%3),5+v%3,7+v%3,10]);q.a=i===2?q.answer/2:1+rand(q.answer-1);q.b=q.answer-q.a;break;
   case 7:
    q.total=take([3,5,7+v%3,8,5+v%4,10]);q.give=take([1,2,q.total-5,2+rand(5),q.total,3+rand(7)]);q.answer=q.total-q.give;break;
   case 8:
    q.total=i<3?5:10;q.a=take([4,2+v%2,1+v%3,7+v%3,4+v%3,1+v%8]);q.planted=mix(range(q.total)).slice(0,q.a);q.answer=q.total-q.a;break;
   case 9:
    q.total=take([4+v%3,4+v%3*2,6+v%3,7+v%3,7+v%2*2,10]);
    q.condition=take(['每袋都有','两袋一样多','左袋比较多','右袋比较多','两袋相差一颗','两袋都有，不是五五分']);break;
   case 10:
    q.change=(i%2?-1:1)*(1+rand(2+Math.floor(i/2)));
    q.answer=(q.change<0?-q.change:0)+1+rand(10-Math.abs(q.change));q.after=q.answer+q.change;break;
   case 11:
    q.prices=mix([2,3,5]);q.total=take([5+v%3,5+v%2*3,7+v%3,7+v%2,10,10]);
    q.condition=take(['刚好花完','买两件，刚好花完','买三件，刚好花完','两件不同，刚好花完','三样都买，刚好花完','买三件，花得最少']);break;
   case 12:
    q.prices=[1,2,5];q.total=take([3+v%3,5+v%3,5,10,10,10]);q.bill=i<3?0:take([0,0,0,6+v%3,2+v%5,1+v%3]);
    q.goal=q.total-q.bill;break;
   case 13:
    q.hour=take([6+v%4,12,1+v%5,2+v%6,5+v%6,1+v%10]);
    q.minute=i===3||i===4?30:0;q.initial=(q.hour*2+take([4,16+v%4,10,0,15,22]))%24;
    q.answer=(q.hour*2+q.minute/30)%24;break;
   case 14:
    q.left=i<2?0:1+rand(4);q.len=take([3,5+v%4,2+rand(4),3+rand(4),2+v%3,5+v%2]);q.other=1+rand(4);q.answer=i<4?q.len:i===4?q.len+q.other:q.len-q.other;break;
   case 15:
    q.prices=take([[1,2],[1,3],[1,2,4],[1,3,4],[1,2,5],[1,3,4]]);q.goal=take([3,4+v%2,5+v%3,6+v%4,7+v%3,6+v%3]);break;
   case 16:case 17:{
    const foldX=n===16||i!==1,foldY=n===17&&(i===1||i>=4);
    q.w=n===16?6:4;q.rows=n===16?3:4;q.foldX=foldX;q.foldY=foldY;
    const cells=range(q.w*q.rows);
    const source=cells.filter(j=>(!foldX||j%q.w<q.w/2)&&(!foldY||Math.floor(j/q.w)<q.rows/2));
    q.given=mix(source).slice(0,n===16?i+1:take([1,1,2,3,1,2]));
    q.fixed=source;
    q.goal=cells.filter(j=>{
     const x=j%q.w,y=Math.floor(j/q.w);
     return !source.includes(j)&&q.given.includes((foldY?Math.min(y,q.rows-1-y):y)*q.w+(foldX?Math.min(x,q.w-1-x):x));
    });break;
   }
   case 18:case 19:case 20:{
    let preset=take(['000010010','000020010','000011012','000021112','010032010','102020212']);
    if(n===20)preset=take(['000000101','000000210','000000123','020000100','002020100','120003010']);
    q.blocks=range(9).map(j=>+preset[shift(j)]);
    q.front=linesOfSight(q.blocks);q.right=rightView(q.blocks);
    if(n===18)q.answer=sum(q.blocks);
    if(n===19){q.view=Math.floor(i/2);q.goal=q.view?side(q.view===1?q.front:q.right):range(9).filter(j=>q.blocks[j]);}
    if(n===20)q.goal=minimum(q.front,q.right);break;
   }
   case 21:
    q.total=take([2,3+v%2*2,8,7+v%4,6+v%3,9+v%3]);q.answer=q.total%2;break;
   case 22:
    q.cols=take([2,2,2,3,3,3]);q.rows=take([1,1,2,2,2,3]);
    q.hats=mix(['红','蓝','黄']).slice(0,q.rows);q.scarves=mix(['红','蓝','黄']).slice(0,q.cols);
    q.goal=range(q.cols*q.rows).filter(j=>i<4||q.hats[Math.floor(j/q.cols)]!==q.scarves[j%q.cols]);break;
   case 23:
    q.bad=rand(3);q.records=range(3).map(j=>{
      const a=3+rand(4),b=(i===2||i>=4&&j%2===0?-1:1)*(1+rand(3));
      const result=a+b;if(j===q.bad)q.answer=result;
      return [a,b,result+(j===q.bad?(i%2&&result>0?-1:1):0)];
    });break;
   case 24:{
    const symbols=mix([1,2,3,4]);
    q.grid=range(16).map(j=>{const k=shift(j,4);return symbols[(k%4+2*Math.floor(k/4)+Math.floor(k/8))%4];});
    // Removing this sequence always leaves a forced row, column or box
    // for the most recent blank. The same holds after rotating the grid.
    q.holes=[10,12,9,6,15,5,3].slice(0,take([1,2,4,5,6,7])).map(x=>shift(x,4));
    break;
   }
   case 25:
    q.data=mix([1,2,3,4,5,6]).slice(0,3);
    if(i===3&&q.data[0]+q.data[1]>10)q.data.reverse();
    if(i===4)q.data.sort((a,b)=>a-b);
    q.answer=take([q.data[0],q.data.indexOf(Math.max(...q.data))+1,q.data.indexOf(Math.min(...q.data))+1,
      q.data[0]+q.data[1],q.data[1]-q.data[0],Math.abs(q.data[0]-q.data[2])]);break;
   case 26:case 27:{
    q.limit=i<4?2:3;
    const starts=take([[2],[4,5],[5,7],[7,8],[6,7],[9,10,11]]);
    q.total=starts[v%starts.length]+(n===27?1:0);
    break;
   }
   case 28:{
    const map=take(['.../.#./...','.#./.../#..','..#./#.../..#./.#..','.#../...#/.#../..#.','..#../#.#../..#../.###./.....','...#./.#.../..##./#..#./.#...']).split('/');
    q.w=map.length;q.rocks=range(q.w*q.w).filter(j=>map[Math.floor(j/q.w)][j%q.w]==='#').map(j=>v%2?j%q.w*q.w+Math.floor(j/q.w):j);
    q.goal=shortest(q);break;
   }
   case 29:
    q.w=take([2,3,3,3,4,4]);q.fruit=range(q.w*q.w).map(()=>rand(4));q.fruit[0]=q.fruit[q.fruit.length-1]=0;
    if(i===2)q.fruit=v%2?[0,2,3,3,0,2,0,0,0]:[0,3,0,2,0,0,3,2,0];
    q.goal=most(q);break;
   case 30:
    q.board=range(9).map(j=>[0,1,-1][+positions[i][shift(j)]]);q.value=score(q.board,1);break;
  }
  return q;
 }
 const units=range(4).flatMap(k=>[range(4).map(j=>k*4+j),range(4).map(j=>k+4*j),
  range(4).map(j=>8*Math.floor(k/2)+2*(k%2)+Math.floor(j/2)*4+j%2)]);


 function initial(q){
  return {a:null,k:null,marks:[],bag:[],time:q.initial||0,
   grid:q.n===24?q.grid.map((x,j)=>q.holes.includes(j)?0:x):q.n===30?q.board.slice():Array(9).fill(0),
   path:[0],left:q.total,result:'',log:[]};
 }
 function move(q,s,action,j){
  const k=s.marks.indexOf(j);
  switch(action){
   case 'a':s.a=j;break;
   case 'k':s.k=j;break;
   case 'mark':if(k<0)s.marks.push(j);else s.marks.splice(k,1);break;
   case 'plus':if(s.bag.length<12)s.bag.push(j);break;
   case 'drop':s.bag.splice(j,1);break;
   case 'time':s.time=(s.time+j+24)%24;break;
   case 'tower':s.grid[j]=(s.grid[j]+1)%4;break;
   case 'write':if(q.holes.includes(s.k)){s.grid[s.k]=j;s.k=q.holes.find(x=>!s.grid[x])??s.k;}break;
   case 'walk':if(nextCells(q,s).includes(j))s.path.push(j);break;
   case 'take':{
    if(s.result||j>s.left||j<1||j>q.limit)return;
    s.left-=j;
    const other=s.left?bestTake(q,s.left):0;s.left-=other;s.log.push([j,other]);
    if(!s.left)s.result=(!other)===(q.n===26)?'win':'loss';
    break;
   }
   case 'play':{
    if(s.result||s.grid[j])return;
    s.grid[j]=1;
    let other=null;
    if(!trio(s.grid)&&s.grid.includes(0)){other=strategy(s.grid,-1);s.grid[other]=-1;}
    s.log.push([j,other]);
    s.result=trio(s.grid)===1?'win':trio(s.grid)===-1?'loss':s.grid.includes(0)?'':q.value===0?'win':'draw';
    break;
   }
  }
 }
 function nextCells(q,s){
  const pos=s.path.at(-1);
  return neighbours(pos,q.w).filter(j=>!s.path.includes(j)&&(q.n===28?!q.rocks.includes(j):j>pos));
 }
 function check(q,s){
  const a=s.a,i=q.i,m=s.marks,b=s.bag,L=count(s,0),R=count(s,1);
  switch(q.n){
   case 2:return a!==null&&Math.abs(q.plates[a]-q.target)===q.distance;
   case 7:return m.length===q.give&&a===q.answer;
   case 8:return m.length===q.answer&&a===q.answer;
   case 9:return b.length===q.total&&L>0&&R>0&&[true,L===R,L>R,R>L,Math.abs(L-R)===1,L!==R][i];
   case 11:return i===5?b.length===3&&cost(q,s)===6:cost(q,s)===q.total&&[true,b.length===2,b.length===3,b.length===2&&new Set(b).size===2,new Set(b).size===3][i];
   case 12:case 15:return cost(q,s)===q.goal&&(i<(q.n===12?5:4)||b.length===lowCost(q.goal,q.prices))&&!(q.n===12&&i===2&&b.includes(2));
   case 13:return s.time===q.answer;
   case 16:case 17:case 19:case 22:return sameSet(m,q.goal);
   case 20:return same(linesOfSight(s.grid),q.front)&&same(rightView(s.grid),q.right)&&sum(s.grid)===q.goal;
   case 21:return q.total-m.length===q.answer&&a===q.answer;
   case 23:return s.k===q.bad&&a===q.answer;
   case 24:return same(s.grid,q.grid);
   case 26:case 27:case 30:return s.result==='win';
   case 28:case 29:return s.path.at(-1)===q.w*q.w-1&&(q.n===28?s.path.length-1:harvest(q,s.path))===q.goal;
   default:return a===q.answer;
  }
 }
 return {all,filters,make,initial,move,check,lines,ready,prompt,again,loss,draw,range,sum,count,cost,
   linesOfSight,rightView,nextCells,harvest,strategy,bestTake,trio,units};
})();
