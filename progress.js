'use strict';
window.ForestProgress=(()=>{
 const ids=['carrots','train','mail','picnic','stage','lantern','garden','camp','gifts','delivery','museum','water','balance','mosaic','switches','expression','treasure','help','sprout','choice','invite','lostcup','sandwich','windmill','message','footprints','blocks','rules','interview','storyshow',...Object.keys(PartnerCourses),...Object.keys(ForestMath.all)];
 const version=ids.length;
 const empty=()=>({completed:0,mistakes:Array(6).fill(0),hints:Array(6).fill(0)});
 const validChapter=v=>v&&Number.isInteger(v.completed)&&v.completed>=0&&v.completed<=6&&['mistakes','hints'].every(k=>Array.isArray(v[k])&&v[k].length===6&&v[k].every(n=>Number.isInteger(n)&&n>=0&&n<=100000));
 const copy=(v,id)=>({
  completed:v.completed,mistakes:[...v.mistakes],hints:[...v.hints],
  ...(ids.indexOf(id)>=15 && !ForestMath.all[id] && v.completed===5 && v.challengeSkipped===true ? {challengeSkipped:true} : {})
 });
 function normalize(v){
  if(!v||typeof v.sound!=='boolean')return null;
  if(v.version===1&&validChapter(v))return{version,sound:v.sound,activeChapter:'carrots',chapters:Object.fromEntries(ids.map(id=>[id,id==='carrots'?copy(v):empty()]))};
  const sourceIds=Number.isInteger(v.version)&&v.version>=2&&v.version<=version?ids.slice(0,v.version):null;
  if(!sourceIds||!sourceIds.includes(v.activeChapter)||!v.chapters||!sourceIds.every(id=>validChapter(v.chapters[id])))return null;
  return{version,sound:v.sound,activeChapter:v.activeChapter,chapters:Object.fromEntries(ids.map(id=>[id,sourceIds.includes(id)?copy(v.chapters[id],id):empty()]))};
 }
 function restore(previous,raw){const value=normalize(raw);if(!value)return null;for(const id of ids.slice(raw.version))value.chapters[id]=copy(previous.chapters[id],id);return value;}
 return{normalize,restore,fresh:()=>({version,sound:true,activeChapter:'carrots',chapters:Object.fromEntries(ids.map(id=>[id,empty()]))})};
})();
