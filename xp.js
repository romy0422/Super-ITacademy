'use strict';
// The account keeps a compact XP ledger on its newest activity, preserving all 100 activity slots.
// A reward is earned once per day per question/course/exercise, independently of grades.
const XP_FIRST_LEVEL=20;
const XP_LEVEL_STEP=10;
// Each successive level requires 10 more XP than the previous one.
function xpLevelForTotal(total){
 let level=1,within=total,required=XP_FIRST_LEVEL;
 while(within>=required){within-=required;level++;required+=XP_LEVEL_STEP;}
 return {level,within,required,next:required-within};
}
const XP_IDS=['tsic-xp-checkpoint','ais-xp-checkpoint'];
const isXPRow=r=>r?.mode==='xp'&&XP_IDS.includes(r.id)&&r.topic===r.id;
const xpWeight=k=>k==='flash'?5:k.startsWith('q:')?2:k.startsWith('e:')?10:5;
const xpSum=ks=>ks.reduce((n,k)=>n+xpWeight(k),0);
const validXPDay=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d+'T00:00:00Z'));
function xpCleanDays(input){
 const out={};
 if(!input||typeof input!=='object'||Array.isArray(input))return out;
 for(const d of Object.keys(input).filter(validXPDay).sort()){
  const entry=input[d];
  if(!entry||!Number.isSafeInteger(entry.points)||entry.points<0||entry.points>100000)continue;
  const keys=Array.isArray(entry.keys)?[...new Set(entry.keys.filter(k=>typeof k==='string'&&k.length<=160&&/^(flash|[qlwe]:.+)$/.test(k)))].sort():[];
  const points=Math.max(entry.points,xpSum(keys));
  if(points)out[d]=keys.length?{points,keys}:{points};
 }
 return out;
}
function xpMergeDays(a,b){
 const out={};
 for(const d of [...new Set([...Object.keys(a),...Object.keys(b)])].sort()){
  const x=a[d]||{points:0},y=b[d]||{points:0};
  const keys=[...new Set([...(x.keys||[]),...(y.keys||[])])].sort();
  const points=Math.max(x.points,y.points,xpSum(keys));
  if(points)out[d]=keys.length?{points,keys}:{points};
 }
 return out;
}
function xpRewards(r,ais){
 const mode=modeOf(r);
 if(quizModes.includes(mode))return (r.items||[]).filter(a=>a.correct&&typeof a.qid==='string'&&(!ais||a.qid.startsWith('ais-q-'))).map(a=>'q:'+a.qid);
 if(mode==='lesson'&&!ais&&r.detail)return ['l:'+r.detail];
 if(mode==='writing'&&r.detail)return ['w:'+r.detail];
 if(mode==='written'&&ais&&r.detail)return ['e:'+r.detail];
 if(mode==='flash')return ['flash'];
 return [];
}
function xpLedger(rows,ais){
 const id=XP_IDS[Number(ais)];
 let stored={};const raw={};
 for(const r of rows){
  if(r.xpArchive)stored=xpMergeDays(stored,xpCleanDays(r.xpArchive[ais?"ais":"tsic"]));
  if(isXPRow(r)){
   if(r.id===id)stored=xpMergeDays(stored,xpCleanDays(r.xpDays));
   continue;
  }
  if(isAISTopic(r.topic)!==ais||!Number.isFinite(Date.parse(r.date)))continue;
  const d=dayKey(new Date(r.date)), rewards=xpRewards(r,ais);
  if(rewards.length){if(!raw[d])raw[d]=new Set();for(const k of rewards)raw[d].add(k);}
 }
 const rawDays={};
 for(const [d,ks] of Object.entries(raw)){const keys=[...ks].sort();rawDays[d]={points:xpSum(keys),keys};}
 const result=xpMergeDays(stored,rawDays);
 // Retain full reward keys for the most recent 7 calendar days to merge devices
 // and prevent repeat rewards even when a day contains more than 100 activities.
 const cutoff=new Date();cutoff.setDate(cutoff.getDate()-6);const oldest=dayKey(cutoff);
 for(const d of Object.keys(result))if(d<oldest)result[d]={points:result[d].points};
 return result;
}
function xpHistory(rows,preserved=[]){
 const all=[...rows,...preserved];
 const xpArchive={tsic:xpLedger(all,false),ais:xpLedger(all,true)};
 const kept=rows.filter(r=>!isXPRow(r)).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,100).map(r=>{
  const {xpArchive,...activity}=r;return activity;
 });
 if(kept.length&&(Object.keys(xpArchive.tsic).length||Object.keys(xpArchive.ais).length))kept[0].xpArchive=xpArchive;
 return kept;
}
function xpLevel(st=state,ais=false,date=dayKey()){
 const ledger=xpLedger(st.history,ais),today=ledger[date]?.points||0;
 const total=Object.values(ledger).reduce((n,d)=>n+d.points,0);
 return {total,today,...xpLevelForTotal(total)};
}
function xpLevelCard(ais=false,st=state,compact=false){
 const v=xpLevel(st,ais),rank=rewardRank(v.level,ais),rankLine='<small class="xp-rank-line"><span class="xp-rank-name">'+escapeHTML(rank.label)+'</span><span class="xp-rank-xp">'+v.total.toLocaleString('fr-FR')+' XP</span></small>';
 if(compact)return '<section class="xp-level-card xp-level-compact" aria-label="Niveau '+(ais?'AIS':'TSIC')+'"><div class="xp-level-emblem" aria-hidden="true">'+rank.symbol+'</div><div class="xp-level-main"><h2>Niveau '+v.level+'</h2>'+rankLine+'</div><div class="xp-compact-progress"><div class="xp-compact-label"><strong>'+v.within+' / '+v.required+' XP</strong><small>Niveau '+(v.level+1)+'</small></div>'+track(v.within,v.required)+'</div></section>';
 return '<section class="xp-level-card"><div class="xp-level-top"><div class="xp-level-emblem" aria-hidden="true">'+rank.symbol+'</div><div class="xp-level-main"><span class="xp-level-track-name">PROGRESSION '+(ais?'AIS':'TSIC')+'</span><h2>Niveau '+v.level+'</h2>'+rankLine+'</div><div class="xp-level-next"><strong>'+v.within+' / '+v.required+' XP</strong><small>Vers le niveau '+(v.level+1)+'</small></div></div>'+track(v.within,v.required)+'<p class="xp-level-message">'+(v.within===0&&v.total>0?'🎉 Niveau '+v.level+' débloqué ! ': '')+'Encore '+v.next+' XP pour monter au niveau '+(v.level+1)+'.</p></section>';
}
function xpQuizResult(before,ais=false){
 if(!before)return '';
 const after=xpLevel(state,ais),gain=Math.max(0,after.total-before.total),leveled=after.level>before.level;
 return '<div class="xp-result'+(leveled?' xp-result-up':'')+'" role="status"><strong>'+(leveled?'🎉 Niveau '+after.level+' débloqué !':gain?'+'+gain+' XP gagnés':'Niveau '+after.level)+'</strong><span>'+(leveled?'+'+gain+' XP · ':'')+after.within+' / '+after.required+' XP vers le niveau '+(after.level+1)+'</span>'+track(after.within,after.required)+'</div>';
}
