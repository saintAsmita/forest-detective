// Run with Node 18+ from the repository. No network calls or credentials.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const ctx=vm.createContext({});
vm.runInContext('globalThis.window=globalThis;globalThis.self=globalThis;',ctx);
for(const file of ['partner-adventures.js','partner-courses.js','partner-clips.js','math-courses.js','navigation.js','progress.js','precache.js']){
  vm.runInContext(read(file),ctx,{filename:file});
}
const {PartnerCourses:courses,PartnerLines:voice,ForestProgress:progress}=ctx;
const {clips,groups}=vm.runInContext('({clips:PartnerClips,groups:courseGroups.partner})',ctx);
const ids=Object.keys(courses),assets=new Set(ctx.FOREST_ASSETS);
assert.deepEqual(ids.slice(0,6),['chat','clarify','listen','viewpoint','relay','meadow']);
assert.equal(ids.length,30);
assert.deepEqual(Object.values(groups).flat().sort(),ids.slice().sort());
for(const group of Object.values(groups))assert.equal(group.length,5);
assert(assets.has('./partner-adventures.js'));
const lines=new Set(),titles=new Set(),openings=new Set();
let rounds=0,retries=0,paths=0,boards=0;
function visit(node,where){
  rounds++;
  const opts=node.options;
  assert(node.line && node.ask && node.hint && opts.length>0,where);
  assert.equal(new Set(opts.map(o=>o.say)).size,opts.length,where);
  assert(opts.some(o=>o.next),where);
  if(node.map){
    boards++;
    assert.equal(new Set(node.map).size,9);
    assert.equal(new Set(node.walk).size,node.walk.length);
    const j=node.walk.at(-1);
    const adjacent=node.map.filter((_,k)=>Math.abs(k%3-j%3)+Math.abs(Math.floor(k/3)-Math.floor(j/3))===1);
    assert.deepEqual(Array.from(adjacent).sort(),Array.from(opts,o=>o.icon).sort(),where);
    assert.equal(opts.find(o=>o.next).icon,node.map[node.destination],where);
  }
  for(const option of opts){
    assert(option.say && !!option.next!==!!option.tip,where);
    if(option.icon)assert(/^(hand|(leaf|flower|star|berry|bell|mushroom)-(red|blue|green|gold))$/.test(option.icon),where);
    if(option.tip){retries++;continue;}
    if(typeof option.next==='string')paths++;else visit(option.next,where);
  }
}
for(const [index,c] of Object.values(courses).entries()){
  assert.equal(Number(c.number),index+31);
  assert.equal(c.lessons.length,6,c.id);
  if(index<6)assert(voice.ready(c),c.id);
  for(const l of c.lessons.slice(0,5)){
    assert(!titles.has(l.title),l.title);titles.add(l.title);
    assert(!openings.has(l.root.line),l.title);openings.add(l.root.line);
    visit(l.root,c.id+' / '+l.title);
  }
  const p=c.lessons[5].practice;
  assert(p.first&&p.swap&&p.example&&p.takeaway&&c.endingQuestion,c.id);
  for(const text of voice.lines(c)){
    assert(typeof text==='string'&&text.trim()&&!/undefined|null|[<>]/.test(text),c.id);
    lines.add(text);
  }
}
const missing=[...lines].filter(t=>!Object.hasOwn(clips,t));
for(const [text,[name,offset,size]] of Object.entries(clips)){
  const file='./assets/audio/partner/'+name;
  assert(assets.has(file),file);
  assert(lines.has(text)||Object.values(ctx.ForestMath.all).some(c=>ctx.ForestMath.lines(c).includes(text)),'Unreferenced recording: '+text);
  assert(size>0 && offset>=0 && fs.statSync(path.join(root,file)).size>=offset+size,file);
}
const current=progress.fresh();
assert.equal(current.version,90);
const legacy=JSON.parse(JSON.stringify(current));
legacy.version=36;legacy.activeChapter='meadow';
for(const id of ids.slice(6))delete legacy.chapters[id];
Object.assign(legacy.chapters.meadow,{completed:5,challengeSkipped:true});
legacy.chapters.chat.hints[1]=2;
const upgraded=progress.normalize(legacy);
assert.equal(upgraded.chapters.chat.hints[1],2);
assert.equal(upgraded.chapters.meadow.challengeSkipped,true);
assert.equal(upgraded.chapters.festival.completed,0);
current.chapters.festival.completed=3;
assert.equal(progress.restore(current,legacy).chapters.festival.completed,3);
if(process.argv.includes('--missing'))console.log(JSON.stringify(missing,null,2));
else console.log({courses:ids.length,games:titles.size,rounds,paths,retries,boardMoves:boards,
  lines:lines.size,recorded:lines.size-missing.length,missing:missing.length,characters:missing.join('').length});
if(process.argv.includes('--release'))assert.equal(missing.length,0,'Record all pending lines before release.');
