'use strict';
// Offline checks and move sequences for the phone/browser regression test.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.join(__dirname,'..');
const ctx=vm.createContext({});
vm.runInContext('globalThis.window=globalThis;globalThis.self=globalThis;',ctx);
for(const p of ['partner-adventures.js','partner-courses.js','partner-clips.js','math-courses.js','progress.js','precache.js']){
 vm.runInContext(fs.readFileSync(path.join(root,p),'utf8'),ctx,{filename:p});
}
const {ForestMath:F,ForestProgress:P,PartnerCourses:partners,PartnerLines:voices}=ctx;
const clips=vm.runInContext('PartnerClips',ctx);
const games=Object.values(F.all);
function solve(q){
 const F=globalThis.ForestMath||ctx.ForestMath;
 const s=F.initial(q),moves=[];
 const add=(cmd,j)=>{moves.push([cmd,j]);F.move(q,s,cmd,j);};
 const select=js=>js.forEach(j=>add('mark',j));
 switch(q.n){
  case 2:add('a',q.plates.findIndex(x=>Math.abs(x-q.target)===q.distance));break;
  case 7:select(F.range(q.give));add('a',q.answer);break;
  case 8:select(F.range(q.total).filter(j=>!q.planted.includes(j)));add('a',q.answer);break;
  case 9:{
   const a=[1,q.total/2,q.total-1,1,(q.total+1)/2,2][q.i];
   F.range(q.total).forEach(j=>add('plus',j<a?0:1));break;
  }
  case 11:case 12:case 15:{
   const bags=[[]];
   for(const bag of bags){
    if(F.check(q,{...s,bag})){bag.forEach(j=>add('plus',j));break;}
    q.prices.forEach((p,j)=>{
     if(j>=(bag.at(-1)??0)&&F.cost(q,{bag})+p<=(q.total&&q.n===11?q.total:q.goal))bags.push([...bag,j]);
    });
   }
   break;
  }
  case 13:for(let k=0;s.time!==q.answer&&k<24;k++)add('time',1);break;
  case 16:case 17:case 19:case 22:select(q.goal);break;
  case 20:{
   // Independent search through legal tower heights, with a lower bound check.
   let best=Infinity,plan;
   function search(g,total){
    if(total>=best)return;
    const j=g.length;
    if(j===9){
     if(F.linesOfSight(g).join()===q.front.join()&&F.rightView(g).join()===q.right.join()){best=total;plan=g;}
     return;
    }
    const max=Math.min(q.front[j%3],q.right[2-Math.floor(j/3)]);
    for(let k=0;k<=max;k++)search([...g,k],total+k);
   }
   search([],0);if(best!==q.goal)throw Error('tower minimum');
   plan.forEach((h,j)=>F.range(h).forEach(()=>add('tower',j)));break;
  }
  case 21:select(F.range(q.total-q.answer));add('a',q.answer);break;
  case 23:add('k',q.bad);add('a',q.answer);break;
  case 24:for(const j of q.holes){add('k',j);add('write',q.grid[j]);}break;
  case 26:case 27:for(let k=0;!s.result&&k<10;k++)add('take',F.bestTake(q,s.left));break;
  case 28:case 29:{
   function walk(path){
    if(F.check(q,{...s,path}))return path;
    if(q.n===28&&path.length>q.goal)return;
    for(const j of F.nextCells(q,{path})){
     const result=walk(path.concat(j));if(result)return result;
    }
   }
   walk([0]).slice(1).forEach(j=>add('walk',j));break;
  }
  case 30:for(let k=0;!s.result&&k<6;k++)add('play',F.strategy(s.grid,1));break;
  default:add('a',q.answer);
 }
 if(!F.check(q,s))throw Error('Unsolved '+JSON.stringify(q));
 return moves;
}
const mathLines=[...new Set(games.flatMap(c=>F.lines(c)))];
const missing=mathLines.filter(t=>!Object.hasOwn(clips,t));
const partnerLines=[...new Set(Object.values(partners).flatMap(c=>voices.lines(c)))];
const pending=[...new Set([...partnerLines,...mathLines])].filter(t=>!Object.hasOwn(clips,t));
function test(){
 assert.equal(games.length,30);
 assert.deepEqual(Object.values(F.filters).flat().sort(),Object.keys(F.all).sort());
 assert.equal(new Set(games.map(c=>c.name)).size,30);
 const current=P.fresh();
 assert.equal(current.version,90);
 for(const version of [36,60]){
  const v=JSON.parse(JSON.stringify(current));v.version=version;
  Object.keys(v.chapters).slice(version).forEach(key=>delete v.chapters[key]);
  v.activeChapter=Object.keys(v.chapters).at(-1);v.chapters[v.activeChapter].completed=5;v.chapters[v.activeChapter].challengeSkipped=true;
  assert(P.normalize(v).chapters[v.activeChapter].challengeSkipped);
  current.chapters.math30.completed=3;
  assert.equal(P.restore(current,v).chapters.math30.completed,3);
 }
 const keys=new Set();let tests=0;
 for(const c of games){
  assert.equal(c.lessons.length,6);assert.equal(c.n+60,+c.number);
  for(let i=0;i<6;i++)for(let v=0;v<6;v++){
   const q=F.make(c.n,i,v),s=F.initial(q);
   assert(!F.check(q,s),JSON.stringify(q));
   assert(c.lessons[i].title&&q.n===c.n);
   if(q.n===24){
    assert.equal(q.holes.length,[1,2,4,5,6,7][i]);
    for(const unit of F.units)assert.equal(new Set(unit.map(j=>q.grid[j])).size,4);
    q.holes.forEach((j,k)=>assert(F.units.some(u=>u.includes(j)&&!u.some(x=>q.holes.slice(0,k).includes(x)))));
   }
   if(q.n===30)assert(q.value>=0);
   if(q.n===3)assert(q.start<=10&&q.start>=0);
   if(q.n!==13&&q.answer!==undefined)assert(q.answer>=0&&q.answer<=10,JSON.stringify(q));
   const moves=solve(q);
   assert(moves.length);
   for(const [action,j] of moves){
    assert(Number.isInteger(j));
    if(action==='plus'&&q.n!==9)assert(F.cost(q,s)+q.prices[j]<=(q.n===11?q.total:q.goal)||q.n===9);
    F.move(q,s,action,j);
   }
   assert(F.check(q,s));
   const {v:variation,...value}=q;keys.add(JSON.stringify(value));tests++;
  }
 }
 for(const name of ['math-courses.js','math-play.js','math.css'])assert(ctx.FOREST_ASSETS.includes('./'+name));
 for(const t of mathLines)assert(t.length>0&&!/undefined|null/.test(t));
 return {courses:games.length,lessons:games.length*6,tests,distinct:keys.size,mathLines:mathLines.length,missingMath:missing.length,missingTotal:pending.length};
}
if(require.main===module){
 const stats=test();
 if(process.argv.includes('--missing'))console.log(JSON.stringify(pending,null,2));
 else console.log(stats);
 if(process.argv.includes('--release'))assert.equal(pending.length,0,'Audio not yet complete');
}
module.exports={solve,test,mathLines,pending,clips};
