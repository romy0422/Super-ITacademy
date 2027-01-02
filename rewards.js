'use strict';
// Visual rewards are derived from existing progress. They never alter XP or exam scores.
const REWARD_RANKS=[
 {level:1,tsic:'Apprenti IT',ais:'Apprenti IT',symbol:'◇'},
 {level:5,tsic:'Technicien réseau',ais:'Technicien infrastructure',symbol:'✧'},
 {level:10,tsic:'Administrateur système',ais:'Administrateur système',symbol:'⬡'},
 {level:15,tsic:'Analyste sécurité',ais:'Analyste sécurité',symbol:'✦'},
 {level:20,tsic:'Expert infrastructures',ais:'Expert infrastructures',symbol:'★'},
 {level:25,tsic:'Architecte SI',ais:'Architecte SI',symbol:'◆'},
 {level:30,tsic:'Maître des infrastructures',ais:'Maître des infrastructures',symbol:'✷'}
];
function rewardRank(level,ais=false){
 const rank=REWARD_RANKS.slice().reverse().find(r=>level>=r.level)||REWARD_RANKS[0];
 const milestone=level>=30?Math.floor(level/5)*5:rank.level;
 return {milestone,label:rank[ais?'ais':'tsic']+(milestone>30?' · rang '+(milestone/5-5):''),symbol:rank.symbol};
}
function rewardMasteryIds(st=state,ais=false,report=null){
 const {qstats,skills}=report||analytics(st,ais), bank=ais?AIS_QUESTIONS:QUESTIONS;
 const counts=new Map();
 for(const q of bank)counts.set(q.skill,(counts.get(q.skill)||0)+1);
 return new Set(Object.values(skills).filter(k=>{
   const required=Math.min(12,counts.get(k.id)||0);
   return required>0&&k.unique.size>=required&&[...k.unique].every(id=>qstats.get(id)?.lastCorrect===true);
 }).map(k=>k.id));
}
let rewardNotice=null,rewardTimer=null;
function rewardClear(){clearTimeout(rewardTimer);rewardNotice?.remove();rewardNotice=null;}
function rewardToast(title,description){
 if(!document.body)return;
 rewardClear();
 const el=document.createElement('aside');el.className='reward-toast';el.setAttribute('role','status');
 const mark=document.createElement('span');mark.className='reward-toast-mark';mark.setAttribute('aria-hidden','true');mark.textContent='✦';
 const box=document.createElement('div'),strong=document.createElement('strong'),p=document.createElement('p');
 strong.textContent=title;p.textContent=description;box.append(strong,p);el.append(mark,box);
 document.body.append(el);rewardNotice=el;
 rewardTimer=setTimeout(()=>{if(rewardNotice===el)rewardClear();},5500);
}
function rewardActivity(before,masteredBefore,ais){
 const next=xpLevel(state,ais),oldRank=rewardRank(before.level,ais),rank=rewardRank(next.level,ais);
 const newlyMastered=masteredBefore?[...rewardMasteryIds(state,ais)].filter(id=>!masteredBefore.has(id)):[];
 const label=ais?'AIS':'TSIC',names=newlyMastered.map(id=>skillById.get(id)?.name||id);
 if(next.level>before.level){
   rewardToast('Niveau '+next.level+' débloqué !',label+' · '+(rank.milestone>oldRank.milestone?'Nouveau grade : ':'')+rank.label+(names.length?' · Maîtrise QCM : '+names.join(', '):''));
 }else if(names.length)rewardToast('Badge de maîtrise QCM',label+' · '+names.join(', '));
}
// Keep the daily challenge consistent on each date by using results from before that day.
// Recent mistakes and due questions lead; the existing balance between domains is retained.
function rewardDailySnapshot(st,date){
 const rows=st.history.filter(r=>!isXPRow(r)&&Number.isFinite(Date.parse(r.date)));
 const previous=rows.filter(r=>dayKey(new Date(r.date))<date);
 const seenLater=new Set(rows.filter(r=>dayKey(new Date(r.date))>=date).flatMap(r=>(r.items||[]).map(a=>a.qid)));
 const errors=new Set(st.mistakes.filter(id=>!seenLater.has(id)));
 for(const row of previous.slice().sort((a,b)=>Date.parse(a.date)-Date.parse(b.date))){
  for(const a of row.items||[]){if(a.correct)errors.delete(a.qid);else errors.add(a.qid);}
 }
 return {...st,history:previous,mistakes:[...errors]};
}
function rewardSeededRandom(seed){
 let x=playHash(seed)||1;
 return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;};
}
function rewardDailyPick(pool,count,st,date,seed,fallback){
 const snapshot=rewardDailySnapshot(st,date);
 if(!pool.length||!snapshot.history.some(r=>Array.isArray(r.items)&&r.items.some(a=>pool.some(q=>q.id===a.qid)))&&!snapshot.mistakes.some(id=>pool.some(q=>q.id===id)))return fallback();
 return adaptiveSelect(pool,count,snapshot,rewardSeededRandom(seed),Date.parse(date+'T12:00:00Z'));
}
function rewardMiniPick(pool,count,fallback){
 if(!pool.length)return [];
 const ids=new Set(pool.map(q=>q.id));
 const known=state.mistakes.some(id=>ids.has(id))||state.history.some(r=>(r.items||[]).some(a=>ids.has(a.qid)));
 return known?adaptiveSelect(pool,count):fallback();
}
