'use strict';
// Cette couche utilise les mêmes données de progression que l'application initiale.
const questionById = new Map([...QUESTIONS,...AIS_QUESTIONS].map(q=>[q.id,q]));
const skillById = new Map([...SKILLS,...AIS_THEMES].map(s=>[s.id,s]));
const quizModes = ['quiz','adaptive','timed'];
const activityNames={quiz:'QCM',adaptive:'QCM adaptatif',timed:'QCM chronométré',written:'Concours blanc écrit (autoévaluation)',writing:'Rédaction (autoévaluation)',command:'Atelier commandes',diagram:'Diagnostic réseau',lesson:'Cours validé',flash:'Cartes express (autoévaluation)'};
const modeOf=r=>r.mode||'quiz';
const isAISTopic=t=>typeof t==='string'&&(t.startsWith('ais-')||t.startsWith('skill:ais-'));
const topicLabel=t=>Object.hasOwn(AIS_PLAY_LABELS,t)?AIS_PLAY_LABELS[t]:Object.hasOwn(PLAY_LABELS,t)?PLAY_LABELS[t]:t===TSIC_DIAGNOSTIC_TOPIC?'Test de départ TSIC':tsicStageForTopic(t)?.title|| (t==='ais-all'?'Tous les domaines AIS':t==='ais-mistakes'?'Erreurs AIS à revoir':AIS_THEMES.find(k=>k.id===t)?.name|| (t==='all'?'Tous les domaines':t==='mistakes'?'Erreurs à revoir':skillById.get(t?.startsWith('skill:')?t.slice(6):'')?.name||MODULES.find(m=>m.id===t)?.title||'Entraînement'));
const quizHistory=(s=state,ais=false)=>s.history.filter(r=>quizModes.includes(modeOf(r))&&isAISTopic(r.topic)===ais&&Number.isFinite(r.score)&&r.total>0);
const countedQuizHistory=(s=state,ais=false)=>quizHistory(s,ais).filter(r=>r.included!==false);
const averageQuiz=(s=state,ais=false)=>{const a=countedQuizHistory(s,ais);return a.length?Math.round(a.reduce((n,r)=>n+20*r.score/r.total,0)/a.length*10)/10:null};
const averageFmt=(s=state,ais=false)=>{const n=averageQuiz(s,ais);return n===null?'—':n.toLocaleString('fr-FR',{maximumFractionDigits:1})+'/20'};
const newId=()=>globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2);
const activeRoute=()=> (location.hash.slice(1)||'home').split(/[/?]/)[0];
const dayKey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dateLabel=d=>new Date(d).toLocaleDateString('fr-FR',{day:'numeric',month:'short'});
const note20=(score,total)=>total?Math.round(score/total*200)/10:0;
const noteFmt=(score,total)=>note20(score,total).toLocaleString('fr-FR',{maximumFractionDigits:1})+'/20';
const resultClass=n=>n>=80?'correct-text':n>=55?'':'wrong-text';
function addActivity(mode,topic,score,total,extra={},commit=true){
 const ais=isAISTopic(topic),before=xpLevel(state,ais),masteredBefore=quizModes.includes(mode)?rewardMasteryIds(state,ais):null;
 const row={id:newId(),score,total,topic,date:new Date().toISOString(),mode,...extra};
 // Never mutate the array shared with the last cloud snapshot.
 state.history=xpHistory([row,...state.history]);
 if(commit)save();
 rewardActivity(before,masteredBefore,ais);
 return row;
}
function analytics(s=state,ais=false){
 const qstats=new Map(), skills=Object.fromEntries((ais?AIS_THEMES:SKILLS).map(k=>[k.id,{...k,right:0,total:0,wrong:0,unique:new Set()}]));
 const rows=quizHistory(s,ais).slice().sort((a,b)=>Date.parse(a.date)-Date.parse(b.date));
 for(const r of rows){
   if(!Array.isArray(r.items))continue;
   for(const a of r.items){
     const q=questionById.get(a?.qid);if(!q||typeof a.correct!=='boolean')continue;
     const st=qstats.get(q.id)||{attempts:0,correct:0,streak:0,last:0,lastCorrect:false};
     st.attempts++;st.correct+=Number(a.correct);st.streak=a.correct?st.streak+1:0;st.last=Date.parse(r.date);st.lastCorrect=a.correct;
     qstats.set(q.id,st);
     const k=skills[q.skill];if(!k)continue;k.total++;k.right+=Number(a.correct);k.unique.add(q.id);
   }
 }
 for(const id of s.mistakes){const q=questionById.get(id);if(q&&skills[q.skill])skills[q.skill].wrong++;}
 for(const k of Object.values(skills)) k.accuracy=k.total?Math.round(k.right/k.total*100):null;
 return {qstats,skills,rows};
}
function dueInfo(qstat,now=Date.now()){
 if(!qstat)return {due:true,days:Infinity};
 const interval=qstat.lastCorrect?[1,3,7,14][Math.min(3,Math.max(0,qstat.streak-1))]:0;
 const days=(now-qstat.last)/86400000;
 return {due:days>=interval,days};
}
function adaptiveSelect(pool,count,s=state,rng=Math.random,now=Date.now()){
 const {qstats,skills,rows}=analytics(s,pool[0]?.id.startsWith('ais-q-')||false);
 const last=rows.slice(-3);const average=last.length?last.reduce((a,r)=>a+r.score/r.total,0)/last.length:.55;
 const level=average>=.8?3:average>=.6?2:1, errors=new Set(s.mistakes), ranked=[];
 for(const q of pool){
   const rec=qstats.get(q.id), skill=skills[q.skill], due=dueInfo(rec,now);
   let weight=(errors.has(q.id)?100:0) + (rec&&!rec.lastCorrect?35:0) +
     (rec&&due.due?35:0) + (!rec?22:0) + (skill?.total?(100-skill.accuracy)*.45:23) +
     (q.level===level?16:q.level===level+1?7:q.level<level?4:0) + rng()*18;
   if(rec?.lastCorrect&&!due.due)weight-=30;
   ranked.push({q,weight});
 }
 const picked=[], used=new Set(), bySkill=new Map();
 // Give weak areas priority without making a general quiz consist solely of subnet variants.
 const maxPerSkill=Math.max(2,Math.ceil(count/Math.min(5,new Set(pool.map(q=>q.skill)).size||1))*2);
 while(picked.length<Math.min(count,pool.length)){
   let best=null,score=-Infinity;
   for(const x of ranked){
     if(used.has(x.q.id))continue;
     const n=bySkill.get(x.q.skill)||0;
     const val=x.weight - n*22 - (n>=maxPerSkill?100:0);
     if(val>score){best=x.q;score=val}
   }
   if(!best)break;picked.push(best);used.add(best.id);bySkill.set(best.skill,(bySkill.get(best.skill)||0)+1);
 }
 return picked;
}
function weaknessOrder(s=state){
 const a=analytics(s);
 return Object.values(a.skills).sort((x,y)=>{
   const priority=k=>(k.wrong*10)+(k.accuracy===null?42:100-k.accuracy)+(k.unique.size<3?10:0);
   return priority(y)-priority(x);
 });
}
function poolFor(topic,lesson,level=0){
 const ais=isAISTopic(topic);
 let pool=ais?AIS_QUESTIONS:QUESTIONS;
 if(lesson)pool=pool.filter(q=>q.lesson===lesson);
 else if(isAISPlayQuizTopic(topic))pool=aisPlayQuestionPool(topic);
 else if(isPlayQuizTopic(topic))pool=playQuestionPool(topic);
 else if(topic===TSIC_DIAGNOSTIC_TOPIC)pool=pool.filter(q=>tsicStageForLesson(q.lesson));
 else if(tsicStageForTopic(topic))pool=pool.filter(q=>tsicStageForLesson(q.lesson)===tsicStageForTopic(topic));
 else if(topic==='mistakes'||topic==='ais-mistakes')pool=pool.filter(q=>state.mistakes.includes(q.id));
 else if(topic?.startsWith('skill:'))pool=pool.filter(q=>q.skill===topic.slice(6));
 else if(topic!=='all'&&topic!=='ais-all')pool=pool.filter(q=>q.module===topic);
 return Number(level)?pool.filter(q=>q.level===Number(level)):pool;
}
let quizTimer=null, writtenTimer=null, written=null, selectedLab=null, selectedDiagram=null, writingSession=null;
function resetTrainingSession(){
 clearInterval(quizTimer);clearInterval(writtenTimer);quizTimer=writtenTimer=null;
 written=null;selectedLab=null;selectedDiagram=null;writingSession=null;
}
function clockText(ms){const secs=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(secs/3600),m=Math.floor((secs%3600)/60),s=secs%60;return (h?String(h).padStart(2,'0')+':':'')+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')}
function watchQuiz(){
 clearInterval(quizTimer);
 if(!quiz?.deadline||quiz.finished)return;
 function tick(){
   if(!quiz||quiz.finished){clearInterval(quizTimer);return;}
   const ms=quiz.deadline-Date.now(), t=$('#quiz-clock');
   if(t){t.textContent=clockText(ms);t.classList.toggle('clock-warning',ms<=120000)}
   if(ms<=0){clearInterval(quizTimer);finishQuiz(true)}
 }
 quizTimer=setInterval(tick,250);tick();
}
function renderQuiz(params=new URLSearchParams(),ais=activeRoute()==='ais-quiz'){
 if(quiz&&Boolean(quiz.ais)!==ais){clearInterval(quizTimer);quiz=null;}
 const route=ais?'ais-quiz':'quiz', allTopic=ais?'ais-all':'all', mistakesTopic=ais?'ais-mistakes':'mistakes', bank=ais?AIS_QUESTIONS:QUESTIONS, errors=state.mistakes.filter(id=>id.startsWith('ais-q-')===ais);
 if(quiz?.finished&&['topic','lesson','mode','count'].some(k=>params.has(k)))quiz=null;
 if(quiz&&!quiz.finished&&params.get('start')==='1'&&params.get('topic')!==quiz.category&&confirm('Une autre série est en cours. L’abandonner pour démarrer celle du parcours ?')){clearInterval(quizTimer);quiz=null;}
 if(quiz){renderQuizQuestion();return;}
 const lesson=params.get('lesson')||'', defaultTopic=params.get('topic')||(lesson?findLesson(lesson)?.[0].id:allTopic)||allTopic;
 const m0=params.get('mode')||'adaptive', count0=Number(params.get('count'))||20;
 let chosenLesson=findLesson(lesson)?lesson:'';
 // Les boutons du parcours lancent directement une série prédéfinie.
 if(params.get('start')==='1'&&((ais&&isAISPlayQuizTopic(defaultTopic))||(!ais&&(isPlayQuizTopic(defaultTopic)||defaultTopic===TSIC_DIAGNOSTIC_TOPIC||tsicStageForTopic(defaultTopic))))){
  const pool=poolFor(defaultTopic,chosenLesson,0),num=Math.min(isDailyQuizTopic(defaultTopic)?6:[5,6,10,15,20,30,40,50].includes(count0)?count0:10,pool.length),mode=m0==='exam'?'exam':m0==='adaptive'?'adaptive':'learn';
  if(num){const items=isAISPlayQuizTopic(defaultTopic)?aisPlaySelect(defaultTopic,pool,num):isPlayQuizTopic(defaultTopic)?playSelect(defaultTopic,pool,num):defaultTopic===TSIC_DIAGNOSTIC_TOPIC?diagnosticSelect(pool,num):mode==='adaptive'?adaptiveSelect(pool,num):shuffle(pool).slice(0,num);startQuiz(items,defaultTopic,mode,30,ais);return;}
 }
 main.innerHTML=header(ais?'QCM AIS':'QCM TSIC',bank.length+' questions réparties en trois niveaux, avec correction et suivi de tes erreurs.',routeLink(ais?'ais-exam':'exam',ais?'Examens blancs':'Concours blancs','btn secondary'))+
 '<div class="card training-intro"><div><h2>Entraînement intelligent</h2><p class="muted">Le mode adaptatif tient compte de tes dernières réponses, des erreurs non corrigées et des questions à revoir selon un espacement progressif.</p></div><div class="mini-kpi"><strong>'+errors.length+'</strong><span>erreurs à revoir</span></div></div>'+
 '<form class="card quiz-config" id="quiz-config"><label>Thème<select id="quiz-topic"><option value="'+allTopic+'">Tous les domaines ('+(ais?'AIS':'TSIC')+')</option>'+(ais?'<optgroup label="Missions express AIS">'+[AIS_PLAY_DAILY,...AIS_PLAY_GROUPS.map(g=>g.topic)].map(t=>'<option value="'+t+'">'+escapeHTML(AIS_PLAY_LABELS[t])+'</option>').join('')+'</optgroup>'+AIS_THEMES.map(k=>'<option value="'+k.id+'">'+escapeHTML(k.name)+'</option>').join(''):'<optgroup label="Missions express">'+[PLAY_DAILY,...PLAY_FOUNDATIONS.map(f=>f.topic)].map(t=>'<option value="'+t+'">'+escapeHTML(PLAY_LABELS[t])+'</option>').join('')+'</optgroup><option value="'+TSIC_DIAGNOSTIC_TOPIC+'">Test de départ TSIC</option><optgroup label="Thèmes du parcours">'+TSIC_STAGES.map(s=>'<option value="'+s.topic+'">'+escapeHTML(s.title)+'</option>').join('')+'</optgroup><optgroup label="Bibliothèque de cours">'+MODULES.map(m=>'<option value="'+m.id+'">'+m.title+'</option>').join('')+'</optgroup>'+'<optgroup label="Compétences précises">'+SKILLS.map(k=>'<option value="skill:'+k.id+'">'+escapeHTML(k.name)+'</option>').join('')+'</optgroup>')+'<option value="'+mistakesTopic+'">Revoir mes erreurs ('+errors.length+')</option></select></label>'+
 '<label>Niveau<select id="quiz-level"><option value="0">Tous / adapté à mon niveau</option>'+Object.entries(LEVELS).map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('')+'</select></label>'+
 '<label>Nombre de questions<select id="quiz-count">'+[5,6,10,15,20,30,40,50].map(n=>'<option value="'+n+'">'+n+'</option>').join('')+'</select></label>'+
 '<label>Mode<select id="quiz-mode"><option value="adaptive">Adaptatif — correction immédiate</option><option value="learn">Classique — correction immédiate</option><option value="exam">Simulation — correction à la fin</option><option value="timed">Chronométré — correction à la fin</option></select></label>'+
 '<label id="time-wrap" hidden>Durée<select id="quiz-minutes">'+[5,10,20,30,45,60].map(n=>'<option value="'+n+'" '+(n===30?'selected':'')+'>'+n+' min</option>').join('')+'</select></label>'+
 '<div class="full"><p class="muted" id="pool-info"></p><button class="btn" type="submit" id="start">Démarrer le QCM →</button><p class="exam-note">En mode chronométré, les questions laissées vides comptent comme incorrectes. Le QCM est un outil de préparation, pas l’épreuve écrite officielle.</p></div></form>';
 const select=$('#quiz-topic');select.value=Array.from(select.options).some(o=>o.value===defaultTopic)?defaultTopic:allTopic;
 $('#quiz-mode').value=['adaptive','learn','exam','timed'].includes(m0)?m0:'adaptive';
 $('#quiz-count').value=[5,6,10,15,20,30,40,50].includes(count0)?String(count0):'20';
 function update(){const daily=isDailyQuizTopic(select.value);$('#quiz-level').disabled=daily;$('#quiz-count').disabled=daily;if(daily){$('#quiz-level').value='0';$('#quiz-count').value='6';}const pool=poolFor(select.value,chosenLesson,$('#quiz-level').value);$('#pool-info').textContent=(chosenLesson?'Cours : '+findLesson(chosenLesson)?.[1][1]+' · ':'')+pool.length+' questions disponibles.';$('#start').disabled=!pool.length;$('#time-wrap').hidden=$('#quiz-mode').value!=='timed';}
 select.onchange=()=>{chosenLesson='';update()};$('#quiz-level').onchange=update;$('#quiz-mode').onchange=update;update();
 $('#quiz-config').onsubmit=e=>{
   e.preventDefault();const category=select.value,pool=poolFor(category,chosenLesson,$('#quiz-level').value),num=Math.min(Number($('#quiz-count').value),pool.length),mode=$('#quiz-mode').value;
   if(!num)return;
   const items=isAISPlayQuizTopic(category)?aisPlaySelect(category,pool,num):isPlayQuizTopic(category)?playSelect(category,pool,num):category===TSIC_DIAGNOSTIC_TOPIC?diagnosticSelect(pool,num):mode==='adaptive'?adaptiveSelect(pool,num):shuffle(pool).slice(0,num);
   startQuiz(items,category,mode,Number($('#quiz-minutes').value),ais);
 };
}
function startQuiz(items,category,mode,minutes=30,ais=isAISTopic(category)){
 clearInterval(quizTimer);
 quiz={ais,items:items.map(q=>({...q,options:shuffle([q.answer,...q.wrong])})),index:0,answers:[],category,mode,finished:false,start:Date.now(),deadline:mode==='timed'?Date.now()+minutes*60000:null};
 renderQuizQuestion();watchQuiz();window.scrollTo(0,0);
}
function renderQuizQuestion(){
 if(!quiz){renderQuiz(new URLSearchParams());return;}
 if(quiz.finished){renderResults();return;}
 const item=quiz.items[quiz.index],answer=quiz.answers[quiz.index],has=answer!==undefined,learn=['adaptive','learn'].includes(quiz.mode),locked=learn&&has,timed=quiz.mode==='timed';
 const answered=quiz.items.filter((q,i)=>quiz.answers[i]!==undefined).length, play=isMissionQuizTopic(quiz.category);
 main.innerHTML='<div class="quiz-shell '+(play?'play-quiz-shell':'')+'"><div class="quiz-head"><button class="btn ghost" id="exit-quiz">← Quitter le QCM</button><span class="badge">'+(play?escapeHTML(topicLabel(quiz.category)):quiz.mode==='adaptive'?'Adaptatif':learn?'Entraînement':timed?'Chronométré':'Simulation')+'</span>'+(timed?'<span class="exam-clock" id="quiz-clock">'+clockText(quiz.deadline-Date.now())+'</span>':'')+'</div>'+
 '<div class="card"><div class="quiz-head"><strong>Question '+(quiz.index+1)+' / '+quiz.items.length+'</strong><span class="badge">'+LEVELS[item.level]+'</span></div><p class="muted small">'+escapeHTML(skillById.get(item.skill)?.name||topicLabel(item.module))+' · '+answered+' réponse(s)</p>'+track(answered,quiz.items.length)+
 '<div class="quiz-question">'+escapeHTML(item.prompt)+'</div><div class="options">'+item.options.map((o,i)=>'<button class="option '+(locked?(o===item.answer?'correct':o===answer?'wrong':''):(o===answer?'selected':''))+'" data-choice="'+i+'" aria-pressed="'+(o===answer)+'" '+(locked?'disabled':'')+'><span class="letter">'+String.fromCharCode(65+i)+'</span><span>'+escapeHTML(o)+'</span></button>').join('')+'</div>'+
 (locked?'<div class="answer-feedback" role="status"><strong class="'+(answer===item.answer?'correct-text':'wrong-text')+'">'+(answer===item.answer?'✓ Bonne réponse !':'✗ Pas tout à fait')+'</strong><p>'+escapeHTML(item.why)+'</p>'+(item.lesson?'<a class="inline-link" href="#lesson/'+item.lesson+'">Revoir le cours associé</a>':'<a class="inline-link" href="#ais-architecture">Consulter le schéma AIS</a>')+'</div>':'')+
 '<div class="quiz-footer">'+(!learn&&quiz.index>0?'<button class="btn secondary" id="quiz-prev">← Précédente</button>':'<small>'+(learn?'Sélectionne ta réponse':'Tu peux passer une question')+'</small>')+
 '<button class="btn" id="quiz-next" '+(learn&&!has?'disabled':'')+'>'+(quiz.index===quiz.items.length-1?'Terminer':'Question suivante →')+'</button></div>'+
 (!learn?'<div class="question-grid" aria-label="Navigation dans le QCM">'+quiz.items.map((q,i)=>'<button type="button" class="question-jump '+(quiz.answers[i]!==undefined?'answered ':'')+(i===quiz.index?'active':'')+'" data-jump="'+i+'" aria-label="Question '+(i+1)+(quiz.answers[i]!==undefined?' répondue':' non répondue')+'">'+(i+1)+'</button>').join('')+'</div><button class="btn secondary" id="quiz-submit">Rendre mon QCM</button>':'')+'</div></div>';
 document.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{if(!quiz.finished){quiz.answers[quiz.index]=item.options[Number(b.dataset.choice)];renderQuizQuestion();if(learn&&quiz.answers[quiz.index]===item.answer)document.querySelector('.answer-feedback')?.classList.add('reward-answer-pop')}});
 $('#exit-quiz').onclick=()=>{if(confirm('Quitter ce QCM ? Les réponses en cours ne seront pas enregistrées.')){const back=quiz.ais?'ais':'home';clearInterval(quizTimer);quiz=null;if(play)go(back);else renderQuiz(new URLSearchParams())}};
 if($('#quiz-prev'))$('#quiz-prev').onclick=()=>{quiz.index--;renderQuizQuestion()};
 document.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>{quiz.index=Number(b.dataset.jump);renderQuizQuestion()});
 function submit(){const missing=quiz.items.filter((q,i)=>quiz.answers[i]===undefined).length;if(!missing||confirm('Il te reste '+missing+' question(s) sans réponse. Rendre le QCM ?'))finishQuiz(false)}
 $('#quiz-next').onclick=()=>{if(quiz.index<quiz.items.length-1){quiz.index++;renderQuizQuestion();window.scrollTo(0,0)}else submit()};
 if($('#quiz-submit'))$('#quiz-submit').onclick=submit;
}
function finishQuiz(expired=false){
 if(!quiz||quiz.finished)return;clearInterval(quizTimer);quiz.finished=true;quiz.expired=expired;
 const score=quiz.items.filter((q,i)=>quiz.answers[i]===q.answer).length, items=quiz.items.map((q,i)=>({qid:q.id,correct:quiz.answers[i]===q.answer}));
 for(const a of items){state.mistakes=state.mistakes.filter(x=>x!==a.qid);if(!a.correct)state.mistakes.push(a.qid)}
 quiz.xpBefore=xpLevel(state,quiz.ais);
 quiz.resultId=addActivity(quiz.mode==='adaptive'?'adaptive':quiz.mode==='timed'?'timed':'quiz',quiz.category,score,items.length,{items,seconds:Math.min(10800,Math.floor((Date.now()-quiz.start)/1000))}).id;
 if(activeRoute()===(quiz.ais?'ais-quiz':'quiz')){renderResults();if(score/items.length>=.75)document.querySelector('.result-score')?.classList.add('reward-score-pop');window.scrollTo(0,0)}
}
function renderResults(){
 if(!quiz?.finished)return;
 const matching=tsicStageForTopic(quiz.category)||(!quiz.ais&&quiz.items.every(q=>tsicStageForLesson(q.lesson)===tsicStageForLesson(quiz.items[0]?.lesson))?tsicStageForLesson(quiz.items[0]?.lesson):null);
 const play=isMissionQuizTopic(quiz.category);
 const guidedBack=play?(quiz.ais?'ais':'home'):!quiz.ais?(matching?tsicStageRoute(matching):'tsic'):null;
 const wrong=quiz.items.map((q,i)=>[q,quiz.answers[i]]).filter(([q,a])=>q.answer!==a),score=quiz.items.length-wrong.length,total=quiz.items.length,skillGroups=new Map();
 quiz.items.forEach((q,i)=>{const a=skillGroups.get(q.skill)||{score:0,total:0};a.total++;a.score+=Number(quiz.answers[i]===q.answer);skillGroups.set(q.skill,a)});
 main.innerHTML='<div class="quiz-shell '+(play?'play-quiz-shell':'')+'"><div class="card results-center"><div class="eyebrow">'+(play?escapeHTML(topicLabel(quiz.category))+' · Mission terminée':quiz.expired?'Temps écoulé':'QCM terminé')+'</div><div class="result-score">'+noteFmt(score,total)+'</div><h2>'+(score===total?'Excellent, tout est juste !':score/total>=.75?'Très bon travail !':'Continue à t’entraîner !')+'</h2><p class="muted">'+score+'/'+total+' réponses correctes · '+pct(score,total)+'% · '+wrong.length+' erreur(s)</p>'+xpQuizResult(quiz.xpBefore,quiz.ais)+'<div id="quiz-average"></div><div class="btn-row centered">'+(guidedBack?routeLink(guidedBack,play?'Retour aux missions →':'Poursuivre mon parcours →'):'')+'<button class="btn '+(guidedBack?'secondary':'')+'" id="new-quiz">'+(play?'Rejouer':'Nouveau QCM')+'</button><button class="btn secondary" id="retry" '+(!wrong.length?'disabled':'')+'>Rejouer les erreurs</button><a class="btn secondary" href="#'+(quiz.ais?'ais-progress':'progress')+'">Ma progression</a></div></div>'+
 '<div class="card"><h2>Résultats par compétence sur cette série</h2><div class="skill-stack">'+[...skillGroups].map(([id,k])=>'<div class="skill-line"><div><strong>'+escapeHTML(skillById.get(id)?.name||id)+'</strong><small>'+k.score+'/'+k.total+'</small></div>'+track(k.score,k.total)+'</div>').join('')+'</div></div>'+
 '<div class="card"><div class="quiz-head"><h2>Correction détaillée</h2><label><input id="only-errors" type="checkbox" checked> Erreurs uniquement</label></div><div id="correction-list"></div></div></div>';
 const draw=()=>{$('#correction-list').innerHTML=quiz.items.map((q,i)=>({q,i,ok:quiz.answers[i]===q.answer})).filter(x=>!$('#only-errors').checked||!x.ok).map(({q,i,ok})=>'<div class="result-item"><strong class="'+(ok?'correct-text':'wrong-text')+'">'+(i+1)+'. '+(ok?'✓':'✗')+' '+escapeHTML(q.prompt)+'</strong>'+(!ok?'<p>Ta réponse : '+escapeHTML(quiz.answers[i]??'Sans réponse')+'</p>':'')+'<p><strong>Bonne réponse :</strong> '+escapeHTML(q.answer)+'</p><small>'+escapeHTML(q.why)+'</small><div>'+(q.lesson?'<a class="inline-link" href="#lesson/'+q.lesson+'">Revoir le cours</a>':'<a class="inline-link" href="#ais-architecture">Consulter le schéma AIS</a>')+'</div></div>').join('')||'<p class="empty">Aucune erreur !</p>'};
 $('#only-errors').onchange=draw;draw();
 const updateAverage=()=>{const r=state.history.find(r=>r.id===quiz.resultId);$('#quiz-average').innerHTML='<p><strong>Moyenne '+(quiz.ais?'AIS':'TSIC')+' : '+averageFmt(state,quiz.ais)+'</strong> · '+countedQuizHistory(state,quiz.ais).length+' QCM pris en compte</p>'+(r?historyQuizControl(r):'');bindQuizControls(updateAverage);};updateAverage();
 $('#new-quiz').onclick=()=>{const path=play?(quiz.ais?aisPlayQuizRoute(quiz.category):playQuizRoute(quiz.category)):quiz.ais?'ais-quiz':'quiz';quiz=null;go(path)};
 $('#retry').onclick=()=>startQuiz(shuffle(wrong.map(([q])=>q)),quiz.ais?'ais-mistakes':'mistakes','learn',30,quiz.ais);
}
function progressSkillCards(ais=false){
 const bank=ais?AIS_QUESTIONS:QUESTIONS;
 const {skills,qstats}=analytics(state,ais), known=Object.values(skills).filter(x=>x.total), due=bank.filter(q=>state.mistakes.includes(q.id)||(qstats.has(q.id)&&dueInfo(qstats.get(q.id)).due)).length;
 const mastery=rewardMasteryIds(state,ais,{skills,qstats});
 const rows=Object.values(skills).map(k=>'<div class="skill-line"><div><strong>'+escapeHTML(k.name)+(mastery.has(k.id)?'<span class="reward-mastery">✦ Maîtrise QCM</span>':'')+'</strong><small class="'+(k.accuracy===null?'muted':resultClass(k.accuracy))+'">'+(k.accuracy===null?'Non évalué':k.accuracy+'%')+'</small></div>'+ (k.accuracy===null?'<div class="track untested"><span style="width:0"></span></div>':track(k.right,k.total))+'<div class="skill-meta"><small>'+k.unique.size+' questions différentes · '+k.wrong+' erreur(s) à revoir</small><a class="inline-link" href="#'+(ais?'ais-quiz':'quiz')+'?topic='+(ais?k.id:'skill:'+k.id)+'&mode=adaptive">Réviser →</a></div></div>').join('');
 return '<details class="card skill-fold"><summary class="skill-fold-summary"><div class="skill-fold-heading"><h2>Compétences évaluées</h2><span class="badge">'+known.length+'/'+(ais?AIS_THEMES.length:SKILLS.length)+'</span></div><span class="btn secondary skill-fold-action"><span class="skill-fold-show">Afficher les compétences</span><span class="skill-fold-hide">Masquer les compétences</span><span class="skill-fold-chevron" aria-hidden="true">⌄</span></span></summary><div class="skill-fold-content"><p class="muted small">Les scores reflètent les réponses détaillées de ton historique. Le badge Maîtrise QCM indique au moins 12 questions différentes (ou toutes si le thème en comporte moins), toutes réussies lors de leur dernière tentative. Il est recalculé selon l’historique disponible, sans constituer une certification.</p><div class="skill-stack">'+rows+'</div></div></details><div class="card"><h2>Révision espacée</h2><p>'+due+' question(s) à revoir maintenant. Les réussites reviennent après 1, 3, 7 puis 14 jours, les erreurs sont prioritaires.</p><a class="btn" href="#'+(ais?'ais-quiz':'quiz')+'?mode=adaptive">Démarrer une série adaptée →</a></div>';
}
function progressAnalytics(){
 const rows=countedQuizHistory();
 const trend=rows.slice(0,12).reverse();
 const bars=trend.length?'<div class="trend-chart" role="img" aria-label="Notes sur 20 des dernières séries"><div class="trend-scale"><span>20</span><span>10</span><span>0</span></div><div class="trend-bars">'+trend.map(r=>'<div class="trend-col"><div class="trend-track"><div class="trend-bar" style="height:'+pct(r.score,r.total)+'%"><span>'+note20(r.score,r.total).toLocaleString('fr-FR')+'</span></div></div><small>'+dateLabel(r.date)+'</small></div>').join('')+'</div></div>':'<p class="empty">Termine un QCM pour afficher ta courbe de progression.</p>';
 const passed=kind=>new Set(state.history.filter(r=>modeOf(r)===kind&&r.score===r.total).map(r=>r.detail)).size;
 const writtenCount=state.history.filter(r=>modeOf(r)==='written'&&!isAISTopic(r.topic)).length;
 return '<div class="dashboard-stats stats-four">'+stat('QCM pris en compte',rows.length,'quiz')+stat('Commandes réussies',passed('command')+'/'+COMMAND_LABS.length,'terminal')+stat('Diagnostics réussis',passed('diagram')+'/'+DIAGRAM_LABS.length,'network')+stat('Concours écrits',writtenCount,'book')+'</div><div class="card"><h2>Dernières notes aux QCM</h2><p class="muted small">Jusqu’aux 12 dernières séries incluses, converties sur 20. Chaque série a le même poids.</p>'+bars+'</div>'+progressSkillCards();
}
function planPrefs(){
 let key='netsec-plan-v1:'+(window.NetSecAuth?.settingsScope?.()||'visitor');
 let p={date:TSIC_DATE,minutes:30,target:16};try{const x=JSON.parse(localStorage.getItem(key));if(x&&typeof x==='object'){if(/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&Number.isFinite(Date.parse(x.date)))p.date=x.date;if([15,30,45,60].includes(x.minutes))p.minutes=x.minutes;if([12,14,16,18].includes(x.target))p.target=x.target;}}catch{}
 return {...p,key};
}
function planDetails(){
 const p=planPrefs(), today=dayKey(), remaining=Math.ceil((Date.parse(p.date+'T00:00:00Z')-Date.parse(today+'T00:00:00Z'))/86400000), order=weaknessOrder(), qTarget=p.minutes===15?5:p.minutes===30?10:p.minutes===45?15:20;
 const todayRows=state.history.filter(r=>!isAISTopic(r.topic)&&dayKey(new Date(r.date))===today), n=todayRows.filter(r=>quizModes.includes(modeOf(r))).reduce((a,r)=>a+r.total,0), a=todayRows.filter(r=>['command','diagram','writing','written'].includes(modeOf(r))).length, course=todayRows.filter(r=>modeOf(r)==='lesson').length;
 const learned=order.flatMap(k=>k.lessons).find(id=>!state.lessons.includes(id))||order[0].lessons[0];
 return {p,today,remaining,order,qTarget,n,a,course,learned};
}
function planWidget(){
 const d=planDetails(), weak=d.order[0], n=Math.min(d.n,d.qTarget);
 return '<section class="card plan-widget"><div class="quiz-head"><div><span class="eyebrow">TSIC · Objectif personnel</span><h2>'+ (d.remaining>0?'J−'+d.remaining:d.remaining===0?'Jour du concours':'Poursuis tes révisions')+'</h2></div><span class="badge">'+d.p.minutes+' min / jour</span></div><p>Priorité du jour : <strong>'+escapeHTML(weak.name)+'</strong></p><div class="quiz-head"><small>'+n+'/'+d.qTarget+' questions réalisées aujourd’hui</small><strong>'+pct(n,d.qTarget)+'%</strong></div>'+track(n,d.qTarget)+'<div class="btn-row" style="margin-top:14px"><a class="btn" href="#quiz?mode=adaptive&count='+d.qTarget+'">Révision du jour →</a><a class="btn secondary" href="#plan">Mon planning</a></div></section>';
}
function renderPlan(){
 const d=planDetails(), p=d.p, order=d.order, weak=order[0], score=quizHistory()[0], n=guideNext();
 const courseId=n.route.startsWith('lesson/')?n.route.slice(7):d.learned;
 const week=Array.from({length:7},(_,i)=>{const day=new Date();day.setDate(day.getDate()+i);const k=order[i%order.length];return {day,k,i};});
 main.innerHTML=header('Mon planning TSIC','Un calendrier dynamique selon tes résultats et le temps disponible.',routeLink('tsic','← Parcours guidé','btn secondary')+routeLink('quiz?mode=adaptive','Réviser maintenant →'))+
 '<div class="dashboard-stats">'+stat('Avant l’écrit',d.remaining>0?d.remaining+' j':d.remaining===0?'Aujourd’hui':'Date passée','clock')+stat('Objectif personnel',p.target+'/20','quiz')+stat('Dernière note QCM',score?noteFmt(score.score,score.total):'—','progress')+'</div>'+guideAction(n)+
 '<div class="training-grid"><section class="card"><h2>Séance complémentaire du jour</h2><p class="muted small">Le programme évolue automatiquement selon tes réponses. Le temps est indicatif.</p><div class="daily-task"><div class="task-check '+(d.n>=d.qTarget?'done':'')+'">'+(d.n>=d.qTarget?'✓':'1')+'</div><div><strong>'+d.qTarget+' questions adaptatives</strong><small>'+Math.min(d.n,d.qTarget)+' / '+d.qTarget+' réalisées · environ '+Math.max(5,Math.round(p.minutes*.5))+' min</small><a class="inline-link" href="#quiz?mode=adaptive&count='+d.qTarget+'">Démarrer →</a></div></div>'+
 '<div class="daily-task"><div class="task-check '+(d.course?'done':'')+'">'+(d.course?'✓':'2')+'</div><div><strong>Revoir un cours : '+escapeHTML(findLesson(courseId)?.[1][1]||weak.name)+'</strong><small>'+d.course+' cours validé(s) aujourd’hui</small><a class="inline-link" href="#lesson/'+courseId+'">Revoir le cours →</a></div></div>'+
 '<div class="daily-task"><div class="task-check '+(d.a?'done':'')+'">'+(d.a?'✓':'3')+'</div><div><strong>Un exercice pratique</strong><small>'+d.a+' tentative(s) aujourd’hui</small><a class="inline-link" href="#'+(weak.module==='network'?'diagnostics':weak.module==='system'?'commands':'writing')+'">S’entraîner →</a></div></div></section>'+
 '<section class="card"><h2>Mes préférences</h2><form id="plan-form" class="auth-form" style="margin-top:14px"><label>Date de l’écrit<input id="plan-date" type="date" value="'+p.date+'" required></label><label>Temps disponible par jour<select id="plan-time">'+[15,30,45,60].map(n=>'<option value="'+n+'" '+(n===p.minutes?'selected':'')+'>'+n+' minutes</option>').join('')+'</select></label><label>Objectif de note<select id="plan-target">'+[12,14,16,18].map(n=>'<option value="'+n+'" '+(n===p.target?'selected':'')+'>'+n+'/20</option>').join('')+'</select></label><button class="btn" type="submit">Enregistrer</button></form><p class="auth-note">La date officielle annoncée est le 18 mars 2027 ; confirme-la avec ta convocation. <a class="inline-link" href="'+TSIC_SOURCE+'" target="_blank" rel="noopener noreferrer">Calendrier officiel</a>. Les préférences du planning restent dans ce navigateur.</p></section></div>'+
 '<div class="card"><h2>Les 7 prochains jours</h2><p class="muted small">Des thèmes prioritaires, recalculés d’après tes résultats.</p><div class="week-list">'+week.map(({day,k,i})=>'<a class="week-row" href="#quiz?topic=skill:'+k.id+'&mode=adaptive&count='+d.qTarget+'"><span class="week-date">'+(i===0?'Aujourd’hui':day.toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short'}))+'</span><strong>'+escapeHTML(k.name)+'</strong><span class="muted">'+p.minutes+' min →</span></a>').join('')+'</div></div>';
 $('#plan-form').onsubmit=e=>{e.preventDefault();try{localStorage.setItem(p.key,JSON.stringify({date:$('#plan-date').value,minutes:Number($('#plan-time').value),target:Number($('#plan-target').value)}))}catch{}renderPlan();};
}
function renderCommands(){
 const completed=new Set(state.history.filter(r=>modeOf(r)==='command'&&r.score===r.total).map(r=>r.detail));
 main.innerHTML=header('Atelier commandes','Teste tes connaissances Linux, PowerShell et Cisco dans un terminal simulé.')+'<div class="callout"><strong>Environnement pédagogique</strong>Les commandes ne sont jamais exécutées sur un système réel. Les réponses et sorties sont simulées, sans connexion à un équipement.</div><div class="card"><div class="quiz-head"><h2>Choisir un exercice</h2><span class="badge">'+completed.size+'/'+COMMAND_LABS.length+' réussis</span></div><div class="filters"><label>Plateforme <select id="lab-filter"><option value="all">Toutes</option><option>Linux</option><option>PowerShell</option><option>Cisco IOS</option></select></label></div><div id="lab-list" class="lab-list"></div></div><div id="lab-work"></div>';
 const draw=()=>{$('#lab-list').innerHTML=COMMAND_LABS.filter(l=>$('#lab-filter').value==='all'||l.platform===$('#lab-filter').value).map(l=>'<button class="lab-pick '+(selectedLab===l.id?'active':'')+'" data-lab="'+l.id+'"><span class="lab-symbol">'+(completed.has(l.id)?'✓':'›')+'</span><span><strong>'+escapeHTML(l.title)+'</strong><small>'+l.platform+'</small></span></button>').join('');document.querySelectorAll('[data-lab]').forEach(b=>b.onclick=()=>{selectedLab=b.dataset.lab;draw();drawWork();$('#lab-work').scrollIntoView({behavior:'smooth',block:'start'})})};
 function drawWork(){
  const lab=COMMAND_LABS.find(l=>l.id===selectedLab);
  if(!lab){$('#lab-work').innerHTML='<div class="card empty">Sélectionne un exercice pour accéder au terminal.</div>';return;}
  const prompt=lab.platform==='Cisco IOS'?'SW1#':lab.platform==='PowerShell'?'PS C:\\>':'agent@srv:~$';
  $('#lab-work').innerHTML='<div class="card"><div class="quiz-head"><h2>'+escapeHTML(lab.title)+'</h2><span class="badge">'+lab.platform+'</span></div><p class="lab-task">'+escapeHTML(lab.task)+'</p><div class="terminal-panel"><div class="terminal-bar"><span></span><span></span><span></span><small>'+lab.platform+' · simulation</small></div><pre id="terminal-output" aria-live="polite">Prêt. Saisis la commande demandée.</pre><form id="terminal-form" class="terminal-input"><label for="command-entry">'+escapeHTML(prompt)+'</label><input id="command-entry" autocomplete="off" spellcheck="false" aria-label="Commande '+lab.platform+'" required maxlength="250"><button class="btn" type="submit">Exécuter</button></form></div><div id="lab-feedback"></div><div class="btn-row" style="margin-top:12px"><button class="btn secondary" id="lab-hint">Afficher un indice</button><button class="btn secondary" id="lab-solution">Voir la correction</button></div><div id="lab-tip" class="auth-note" style="margin-top:10px"></div></div>';
  const normal=x=>x.trim().replace(/\s+/g,' ').toLowerCase();
  let recorded=false;
  $('#terminal-form').onsubmit=e=>{e.preventDefault();const input=$('#command-entry'),value=input.value, normed=normal(value);
    // Compare normalized strings only. Allow flags order for ss when equivalent.
    const match=lab.answers.some(x=>normal(x)===normed) || (lab.id==='lin-ss'&&/^ss -[tuln]{4}$/.test(normed)&&new Set(normed.slice(4)).size===4);
    $('#terminal-output').textContent=prompt+' '+value+'\n'+(match?lab.output:'Commande non reconnue dans cet exercice. Réessaie ou utilise l’indice.');
    $('#lab-feedback').innerHTML='<div class="answer-feedback"><strong class="'+(match?'correct-text':'wrong-text')+'">'+(match?'✓ Bonne commande !':'Pas encore')+'</strong><p>'+escapeHTML(match?lab.why:'Vérifie le nom de la commande et ses paramètres.')+'</p></div>';
    if(match&&!recorded){recorded=true;completed.add(lab.id);addActivity('command',lab.module,1,1,{detail:lab.id});draw();}
    input.value='';input.focus();
  };
  $('#lab-hint').onclick=()=>$('#lab-tip').textContent=lab.hint;
  $('#lab-solution').onclick=()=>$('#lab-tip').textContent='Correction : '+lab.answers[0]+' — '+lab.why;
 }
 $('#lab-filter').onchange=()=>{draw();};draw();drawWork();
}
function renderDiagnostics(){
 const completed=new Set(state.history.filter(r=>modeOf(r)==='diagram'&&r.score===r.total).map(r=>r.detail));
 main.innerHTML=header('Diagnostics réseau','Inspecte les équipements du schéma, repère la cause et choisis la correction.')+'<div class="card"><div class="quiz-head"><h2>Situations professionnelles</h2><span class="badge">'+completed.size+'/'+DIAGRAM_LABS.length+' résolues</span></div><div class="lab-list" id="diagram-list"></div></div><div id="diagram-work"></div>';
 const draw=()=>{$('#diagram-list').innerHTML=DIAGRAM_LABS.map(l=>'<button class="lab-pick '+(selectedDiagram===l.id?'active':'')+'" data-diagram="'+l.id+'"><span class="lab-symbol">'+(completed.has(l.id)?'✓':'⎇')+'</span><span><strong>'+escapeHTML(l.title)+'</strong><small>'+topicLabel(l.module)+'</small></span></button>').join('');document.querySelectorAll('[data-diagram]').forEach(b=>b.onclick=()=>{selectedDiagram=b.dataset.diagram;draw();work();$('#diagram-work').scrollIntoView({behavior:'smooth',block:'start'})})};
 function work(){
  const d=DIAGRAM_LABS.find(l=>l.id===selectedDiagram);
  if(!d){$('#diagram-work').innerHTML='<div class="card empty">Choisis un diagnostic pour inspecter les équipements.</div>';return}
  let choice=null, recorded=false, revealed=new Set();
  const labels={client:'▣',switch:'⇄',router:'⎇',server:'▤',internet:'◎'};
  $('#diagram-work').innerHTML='<section class="card"><h2>'+escapeHTML(d.title)+'</h2><p class="lab-task">'+escapeHTML(d.summary)+'</p><p class="muted small">Clique sur chaque équipement pour inspecter sa configuration.</p><div class="topology">'+d.nodes.map((n,i)=>'<button type="button" data-node="'+i+'" class="topology-node"><span class="node-icon">'+labels[n.kind]+'</span><strong>'+escapeHTML(n.label)+'</strong><small>Inspecter</small></button>'+(i<d.nodes.length-1?'<span class="topology-wire" aria-hidden="true"></span>':'')).join('')+'</div><div class="node-detail" id="node-detail" aria-live="polite">Sélectionne un équipement.</div><h3 style="margin:20px 0 10px">Quelle action corrective proposes-tu ?</h3><div class="options" id="diagram-options">'+d.choices.map((c,i)=>'<button class="option" data-diag-choice="'+i+'" aria-pressed="false"><span class="letter">'+String.fromCharCode(65+i)+'</span><span>'+escapeHTML(c)+'</span></button>').join('')+'</div><div class="btn-row" style="margin-top:12px"><button class="btn" id="diagram-check" disabled>Valider mon diagnostic</button><small id="node-count">0 / '+d.nodes.length+' équipements inspectés</small></div><div id="diagram-feedback"></div></section>';
  document.querySelectorAll('[data-node]').forEach(b=>b.onclick=()=>{const i=Number(b.dataset.node),n=d.nodes[i];revealed.add(i);document.querySelectorAll('[data-node]').forEach(e=>e.classList.toggle('selected',e===b));b.classList.add('inspected');$('#node-detail').innerHTML='<strong>'+escapeHTML(n.label)+'</strong><p>'+escapeHTML(n.data)+'</p>';$('#node-count').textContent=revealed.size+' / '+d.nodes.length+' équipements inspectés';});
  document.querySelectorAll('[data-diag-choice]').forEach(b=>b.onclick=()=>{choice=Number(b.dataset.diagChoice);document.querySelectorAll('[data-diag-choice]').forEach(e=>{e.classList.toggle('selected',e===b);e.setAttribute('aria-pressed',String(e===b))});$('#diagram-check').disabled=false;});
  $('#diagram-check').onclick=()=>{if(choice===null)return;const ok=choice===d.correct;$('#diagram-feedback').innerHTML='<div class="answer-feedback"><strong class="'+(ok?'correct-text':'wrong-text')+'">'+(ok?'✓ Diagnostic exact !':'À revoir')+'</strong><p>'+escapeHTML(d.why)+'</p></div>';if(!recorded){recorded=true;addActivity('diagram',d.module,Number(ok),1,{detail:d.id});if(ok)completed.add(d.id);draw();}else if(ok&&!completed.has(d.id)){completed.add(d.id);addActivity('diagram',d.module,1,1,{detail:d.id});draw();}document.querySelectorAll('[data-diag-choice]').forEach(b=>{b.classList.toggle('correct',Number(b.dataset.diagChoice)===d.correct);b.classList.toggle('wrong',Number(b.dataset.diagChoice)===choice&&!ok)});};
 }
 draw();work();
}
function renderAnnals(){
 main.innerHTML=header('Annales officielles','Prépare l’option Infrastructures et réseaux (IR) à partir des ressources du ministère.')+
 '<div class="card training-intro"><div><h2>Format du concours externe</h2><p>Écrit de 3 heures : questions techniques, puis cas pratiques à partir d’un dossier. Oral : entretien de 25 minutes, dont 5 minutes maximum de présentation.</p><p class="muted small">Les entraînements de Super ITacademy sont indépendants et ne prédisent pas le contenu du sujet.</p></div><div class="btn-row"><a href="'+TSIC_RULES+'" target="_blank" rel="noopener noreferrer" class="btn secondary">Texte réglementaire</a><a href="'+TSIC_SOURCE+'" target="_blank" rel="noopener noreferrer" class="btn">Page officielle</a></div></div>'+
 '<div class="section-title"><h2>Sujets IR et rapports du jury</h2></div><div class="annals-grid">'+ANNALS.map(a=>'<article class="card"><div class="eyebrow">Session '+a.year+'</div><h2>Infrastructures et réseaux</h2><p class="muted">Sujet officiel et ressources du jury.</p><div class="auth-actions"><a class="btn" href="'+a.subject+'" target="_blank" rel="noopener noreferrer">Sujet PDF ↗</a><a class="btn secondary" href="'+a.jury+'" target="_blank" rel="noopener noreferrer">'+(a.jury===TSIC_SOURCE?'Rapport et meilleures copies (page officielle)':'Rapport du jury PDF ↗')+'</a></div></article>').join('')+'</div>'+
 '<div class="card"><h2>Ce qu’il faut travailler</h2><ul class="practice-list"><li>Lire intégralement le dossier et identifier les exigences.</li><li>Définir les termes et utiliser un vocabulaire professionnel précis.</li><li>Expliquer les choix techniques et leurs conséquences.</li><li>Construire un raisonnement ordonné : diagnostic, solution, validation et documentation.</li><li>Garder du temps pour relire et compléter les réponses.</li></ul><p class="muted small">Synthèse pédagogique des recommandations du rapport du jury 2026 ; consulte le document officiel pour le détail.</p><a class="btn" href="#writing">M’entraîner à rédiger →</a></div>';
}
function renderExam(ais=activeRoute()==='ais-exam'){
 if(written&&Boolean(written.ais)!==ais){clearInterval(writtenTimer);written=null;}
 if(written){renderWrittenExam();return;}
 const history=state.history.filter(r=>modeOf(r)==='written'&&isAISTopic(r.topic)===ais);
 if(ais){renderAISExams(history);return;}
 main.innerHTML=header('Concours blancs','Chronomètre-toi, puis travaille aussi la rédaction comme à l’écrit du concours.',routeLink('annals','Annales officielles','btn secondary'))+
 '<div class="exam-hero card"><span class="eyebrow">Préparation TSIC · Infrastructures et réseaux</span><h2>Simulation écrite de 3 heures</h2><p>L’épreuve officielle comprend des questions techniques et une étude de cas. Les sujets 1 et 2 proposent des questions ouvertes. Les sujets 3 et 4 reprennent le format observé en 2026 : 10 QCM (/5), 5 QRC (/5), un cas pratique (/10). Les dossiers sont originaux. L’autoévaluation fournit un barème pédagogique sur 20, pas une note officielle.</p><div class="exam-timing"><span><strong>60 min</strong>Questions techniques (conseil)</span><span><strong>105 min</strong>Étude de cas (conseil)</span><span><strong>15 min</strong>Relecture (conseil)</span></div></div>'+
 '<div class="training-grid">'+WRITTEN_EXAMS.map(e=>{const prev=history.find(r=>r.detail===e.id);return '<article class="card exam-choice"><h2>'+escapeHTML(e.title)+'</h2><p>'+(e.mcq?e.mcq.length+' QCM · '+e.technical.length+' QRC':e.technical.length+' questions techniques')+' · '+e.cases.length+' questions de cas pratique · /20</p>'+(prev?'<p class="correct-text">Dernière autoévaluation : '+noteFmt(prev.score,prev.total)+'</p>':'')+'<button class="btn" data-exam="'+e.id+'">Démarrer le sujet →</button></article>'}).join('')+'</div><div class="card"><h2>QCM chronométrés</h2><p class="muted">Pour entraîner les automatismes techniques avant le sujet écrit. Choisis le nombre de questions et la durée.</p><div class="btn-row"><a class="btn" href="#quiz?mode=timed&count=30">QCM chronométré →</a><a class="btn secondary" href="#writing">Exercices rédactionnels</a></div></div>';
 document.querySelectorAll('[data-exam]').forEach(b=>b.onclick=()=>{if(confirm('Démarrer ce concours blanc de 3 heures ? Les réponses en cours restent dans cet onglet jusqu’au rendu.')){const e=WRITTEN_EXAMS.find(x=>x.id===b.dataset.exam);written={ais:false,e,mcqOptions:e.mcq?.map(q=>shuffle([q.answer,...q.wrong])),answers:{},marks:new Set(),start:Date.now(),deadline:Date.now()+10800000,stage:'work',saved:false};renderWrittenExam();watchWritten();}});
}
function watchWritten(){
 clearInterval(writtenTimer);
 if(!written||written.stage!=='work')return;
 function tick(){if(!written||written.stage!=='work'){clearInterval(writtenTimer);return}const ms=written.deadline-Date.now();if($('#written-clock')){$('#written-clock').textContent=clockText(ms);$('#written-clock').classList.toggle('clock-warning',ms<=300000);}if(ms<=0)endWritten(true)}
 writtenTimer=setInterval(tick,500);tick();
}
function endWritten(expired=false){if(!written||written.stage!=='work')return;clearInterval(writtenTimer);written.stage='grade';written.expired=expired;if(activeRoute()===(written.ais?'ais-exam':'exam')){renderWrittenExam();window.scrollTo(0,0)}}
function examQuestions(e){return [...e.technical.map((q,i)=>({...q,key:'t'+i})),...e.cases.map((q,i)=>({...q,key:'c'+i}))]}
function rubricMarkup(q,key,marks,answer){
 return '<article class="written-question"><h3>'+escapeHTML(q.prompt)+'</h3><div class="draft-answer"><strong>Ta réponse</strong><p>'+escapeHTML(answer||'Sans réponse')+'</p></div><div class="callout"><strong>Proposition de correction</strong><p>'+escapeHTML(q.model)+'</p></div><p class="muted small">Coche uniquement les éléments réellement présents dans ta réponse :</p><div class="rubric-list">'+q.rubric.map((c,i)=>'<label><input type="checkbox" data-mark="'+key+'-'+i+'" '+(marks.has(key+'-'+i)?'checked':'')+'> '+escapeHTML(c)+' <span class="badge">1 pt</span></label>').join('')+'</div></article>';
}
function renderWrittenExam(){
 const w=written;if(!w){renderExam();return}
 const e=w.e, qs=examQuestions(e), mixed=!!e.mcq;
 if(w.stage==='work'){
  main.innerHTML=header(e.title,'Sujet original · conditions de préparation', '<span class="exam-clock" id="written-clock">'+clockText(w.deadline-Date.now())+'</span>')+'<div class="callout"><strong>Consigne</strong>Rédige des réponses argumentées. Les réponses non terminées seront conservées dans cet onglet jusqu’au rendu. Un rechargement de page, une déconnexion ou la fermeture de l’onglet perd la tentative en cours.</div><form id="written-form">'+mcqWork(w)+'<div class="card"><h2>'+(mixed?'QRC — 5 réponses courtes /5':'Partie 1 — Questions techniques /10')+'</h2>'+(mixed?'<p class="muted">Réponds en trois lignes maximum à chacune des questions.</p>':'')+e.technical.map((q,i)=>'<div class="written-question"><label for="answer-t'+i+'"><strong>'+(i+1)+'. '+escapeHTML(q.prompt)+'</strong></label><textarea id="answer-t'+i+'" data-written="t'+i+'" rows="'+(mixed?'3':'4')+'" maxlength="8000" placeholder="Rédige ta réponse…">'+escapeHTML(w.answers['t'+i]||'')+'</textarea></div>').join('')+'</div><div class="card"><h2>Partie 2 — Dossier et cas pratique /10</h2><div class="dossier">'+e.dossier.map(([t,d])=>'<section><h3>'+escapeHTML(t)+'</h3><p>'+escapeHTML(d)+'</p></section>').join('')+'</div>'+e.cases.map((q,i)=>'<div class="written-question"><label for="answer-c'+i+'"><strong>'+(i+1)+'. '+escapeHTML(q.prompt)+'</strong></label><textarea id="answer-c'+i+'" data-written="c'+i+'" rows="7" maxlength="12000" placeholder="Rédige ta proposition et justifie tes choix…">'+escapeHTML(w.answers['c'+i]||'')+'</textarea></div>').join('')+'</div><div class="btn-row"><button type="submit" class="btn">Rendre ma copie</button><button type="button" class="btn secondary" id="abandon-written">Abandonner</button></div></form>';
  document.querySelectorAll('[data-mcq]').forEach(r=>r.onchange=()=>{w.answers['m'+r.dataset.mcq]=w.mcqOptions[Number(r.dataset.mcq)][Number(r.value)]});
  document.querySelectorAll('[data-written]').forEach(t=>t.oninput=()=>w.answers[t.dataset.written]=t.value);
  $('#written-form').onsubmit=ev=>{ev.preventDefault();if(confirm('Rendre la copie et afficher le corrigé ? Tu ne pourras plus modifier tes réponses.'))endWritten(false)};
  $('#abandon-written').onclick=()=>{if(confirm('Abandonner ce sujet ? Les réponses ne seront pas enregistrées.')){clearInterval(writtenTimer);written=null;renderExam()}};
 } else {
  main.innerHTML=header(w.expired?'Temps écoulé — correction':'Correction et autoévaluation','Barème pédagogique : un point par critère effectivement satisfait.')+'<div class="card results-center"><div class="eyebrow">Note indicative /20</div><div class="result-score" id="written-score">'+noteFmt(writtenPoints(w).score,writtenPoints(w).total)+'</div><p class="muted" id="part-scores"></p><p>Cette note est une autoévaluation et non une correction officielle ou automatique.</p></div>'+mcqCorrection(w)+'<div class="card"><h2>'+(mixed?'QRC · Réponses courtes':'Partie 1 · Questions techniques')+'</h2>'+qs.filter(q=>q.key.startsWith('t')).map(q=>rubricMarkup(q,q.key,w.marks,w.answers[q.key])).join('')+'</div><div class="card"><h2>Partie 2 · Cas pratique</h2>'+qs.filter(q=>q.key.startsWith('c')).map(q=>rubricMarkup(q,q.key,w.marks,w.answers[q.key])).join('')+'</div><div class="btn-row"><button class="btn" id="save-exam" '+(w.saved?'disabled':'')+'>'+(w.saved?'Résultat enregistré':'Enregistrer ma note indicative')+'</button><button class="btn secondary" id="finish-exam">Retour aux sujets</button></div>';
  function update(){const ts=[...w.marks].filter(k=>k.startsWith('t')).length,cs=w.marks.size-ts;$('#written-score').textContent=noteFmt(writtenPoints(w).score,writtenPoints(w).total);$('#part-scores').textContent=(mixed?'QCM : '+(mcqScore(w)/2).toLocaleString('fr-FR')+'/5 · QRC : '+ts+'/5':'Technique : '+ts+'/10')+' · Cas pratique : '+cs+'/10';}
  document.querySelectorAll('[data-mark]').forEach(c=>{c.disabled=w.saved;c.onchange=()=>{if(c.checked)w.marks.add(c.dataset.mark);else w.marks.delete(c.dataset.mark);update()}});
  $('#save-exam').onclick=()=>{if(w.saved)return;w.saved=true;if(mixed){const items=e.mcq.map((q,i)=>({qid:q.id,correct:w.answers['m'+i]===q.answer}));for(const a of items){state.mistakes=state.mistakes.filter(x=>x!==a.qid);if(!a.correct)state.mistakes.push(a.qid)}addActivity('quiz',e.module,mcqScore(w),10,{items},false)}const points=writtenPoints(w);addActivity('written',e.module,points.score,points.total,{detail:e.id,seconds:Math.min(10800,Math.floor((Date.now()-w.start)/1000))});renderWrittenExam()};
  $('#finish-exam').onclick=()=>{if(!w.saved&&!confirm('Retourner aux sujets sans enregistrer la note ?'))return;written=null;renderExam()};update();
 }
}
function renderWriting(qrc=false,aisKind=''){
 const ais=Boolean(aisKind);
 const requested=new URLSearchParams(location.hash.split('?')[1]||'');
 const nomLesson=[...NOM_LESSONS,...IR_COMPLEMENTS].find(l=>l.id===requested.get('lesson'));
 const nomTheme=NOM_THEMES.find(t=>t.id===requested.get('theme'));
 const nomOnly=requested.get('theme')===NOM_MODULE;
 const irOnly=requested.get('theme')==='ir-complements';
 const stage=tsicStageForTopic(requested.get('theme'));
 const scope=nomLesson||nomTheme||nomOnly||irOnly||stage;
 const exercises=ais?AIS_EXERCISES.filter(e=>e.kind===aisKind):stage?stageExercises(stage,qrc):WRITING_EXERCISES.filter(e=>e.id.startsWith('tsic-qrc-')===qrc).filter(e=>nomLesson?e.nomLesson===nomLesson.id:nomTheme?e.nomTheme===nomTheme.id:nomOnly?e.module===NOM_MODULE:irOnly?IR_COMPLEMENTS.some(c=>c.id===e.nomLesson):true);
 const tsicFilter=ais?'':'<div class="filters"><input class="search" id="tsic-writing-search" placeholder="Chercher un exercice" aria-label="Chercher un exercice"><label>Thème<select id="tsic-writing-theme"><option value="all">Tous les domaines TSIC</option><option value="nomenclature" '+(nomOnly?'selected':'')+'>Nomenclature — tous les thèmes</option><option value="ir-complements" '+(irOnly?'selected':'')+'>Compléments du programme IR</option><optgroup label="Thèmes du parcours">'+TSIC_STAGES.map(s=>'<option value="'+s.topic+'" '+(stage?.id===s.id?'selected':'')+'>'+escapeHTML(s.title)+'</option>').join('')+'</optgroup>'+NOM_THEMES.map(t=>'<option value="'+t.id+'" '+(nomTheme?.id===t.id?'selected':'')+'>'+escapeHTML(t.title)+'</option>').join('')+(nomLesson?'<option value="lesson:'+nomLesson.id+'" selected>Ce cours : '+escapeHTML(nomLesson.title)+'</option>':'')+'</select></label></div>'+(scope?'<p class="muted small">'+escapeHTML(stage?.title||nomLesson?.title||nomTheme?.title||(irOnly?'Compléments du programme IR':'Nomenclature TSIC'))+' · '+exercises.length+' exercice(s)</p>':'');
 const prev=state.history.filter(r=>modeOf(r)==='writing'&&isAISTopic(r.topic)===ais);
 const nextExercise=()=>exercises.find(e=>e.id!==writingSession?.e.id&&!prev.some(r=>r.detail===e.id))||exercises.find(e=>e.id!==writingSession?.e.id);
 if(stage&&exercises.length&&(!writingSession||!exercises.includes(writingSession.e))&&(!writingSession||writingSession.saved||!writingSession.answer)){
  const e=nextExercise()||exercises[0];writingSession={e,answer:'',grade:false,marks:new Set(),saved:false};
 }
 main.innerHTML=header(ais?({'qrc':'QRC AIS','case':'Mises en situation AIS','diagnostic':'Diagnostics AIS','jury':'Préparation au jury AIS'}[aisKind]):qrc?'Questions à réponses courtes (QRC)':'Mises en situation TSIC',ais?exercises.length+' exercices avec un corrigé et un barème d’autoévaluation.':qrc?exercises.length+' questions originales : entraîne-toi à répondre en trois lignes maximum.':'Formule une réponse structurée, compare-la à un corrigé indicatif et évalue-toi.',routeLink(ais?'ais':stage?tsicStageRoute(stage):'tsic',ais?'Parcours AIS':stage?'Retour au thème':'Mon parcours TSIC','btn secondary'))+
 (stage?'<div id="writing-work"></div>':'<div class="card"><h2>Méthode de réponse</h2><div class="method-grid">'+[['1','Comprendre','Identifie la demande, le contexte et les contraintes.'],['2','Diagnostiquer','Nomme les symptômes, les causes possibles et les tests.'],['3','Proposer','Argumente les mesures adaptées au besoin.'],['4','Valider','Prévois contrôle, sécurité, documentation et suivi.']].map(([n,t,d])=>'<div><span class="task-check">'+n+'</span><strong>'+t+'</strong><p>'+d+'</p></div>').join('')+'</div></div>')+(stage?'<details class="card guide-writing-list" '+(!writingSession||!exercises.includes(writingSession.e)?'open':'')+'><summary>Choisir un autre exercice ('+exercises.length+')</summary>':'<div class="card"><h2>Sujets d’entraînement</h2>')+(ais?'<div class="filters"><input class="search" id="ais-writing-search" placeholder="Chercher un exercice" aria-label="Chercher un exercice"><select id="ais-writing-theme" aria-label="Filtrer par compétence"><option value="all">Toutes les compétences</option>'+AIS_THEMES.map(k=>'<option value="'+k.id+'">'+escapeHTML(k.name)+'</option>').join('')+'</select></div>':tsicFilter)+'<div class="lab-list ais-writing-list" id="writing-list">'+exercises.map(e=>'<button class="lab-pick '+(writingSession?.e.id===e.id?'active':'')+'" data-writing="'+e.id+'"><span class="lab-symbol">'+(prev.some(r=>r.detail===e.id)?'✓':'▤')+'</span><span><strong>'+escapeHTML(e.title)+'</strong><small>'+topicLabel(e.module)+'</small></span></button>').join('')+'</div>'+(stage?'</details>':'</div><div id="writing-work"></div>');
 document.querySelectorAll('[data-writing]').forEach(b=>b.onclick=()=>{if(writingSession?.e.id===b.dataset.writing){draw();return}if(writingSession&&!writingSession.saved&&writingSession.answer&&!confirm('Changer de sujet et abandonner le brouillon actuel ?'))return;writingSession={e:exercises.find(e=>e.id===b.dataset.writing),answer:'',grade:false,marks:new Set(),saved:false};renderWriting(qrc,aisKind);$('#writing-work').scrollIntoView({behavior:'smooth'})});
 if(ais){const theme=$('#ais-writing-theme'), search=$('#ais-writing-search'); const requested=new URLSearchParams(location.hash.split('?')[1]||'').get('theme');if(AIS_THEMES.some(k=>k.id===requested))theme.value=requested;const filter=()=>document.querySelectorAll('[data-writing]').forEach(b=>{const e=exercises.find(x=>x.id===b.dataset.writing);b.hidden=(theme.value!=='all'&&e.module!==theme.value)||!norm(e.title+' '+e.scenario+' '+e.questions[0].prompt).includes(norm(search.value));});theme.onchange=search.oninput=filter;filter();}
 if(!ais){const theme=$('#tsic-writing-theme'),search=$('#tsic-writing-search');theme.onchange=()=>{const v=theme.value,route=qrc?'qrc':'writing';go(route+(v==='all'?'':v.startsWith('lesson:')?'?lesson='+v.slice(7):'?theme='+v));};search.oninput=()=>document.querySelectorAll('[data-writing]').forEach(b=>{const e=exercises.find(x=>x.id===b.dataset.writing);b.hidden=!norm(e.title+' '+e.scenario+' '+e.questions[0].prompt).includes(norm(search.value));});}
 function draw(){
  const w=writingSession;if(!w||!exercises.includes(w.e)){$('#writing-work').innerHTML='<div class="card empty">Choisis un sujet pour rédiger une réponse.</div>';return}
  const e=w.e,q=e.questions[0],total=q.rubric.length;
  $('#writing-work').innerHTML='<div class="card"><h2>'+escapeHTML(e.title)+'</h2><div class="callout"><strong>Contexte</strong>'+escapeHTML(e.scenario)+'</div><p class="lab-task"><strong>'+escapeHTML(q.prompt)+'</strong></p>'+
  (!w.grade?'<label for="writing-answer">Ta réponse</label><textarea id="writing-answer" rows="8" maxlength="12000" placeholder="Rédige ton raisonnement…">'+escapeHTML(w.answer)+'</textarea><div class="btn-row"><button class="btn" id="show-writing-model">Afficher la correction</button></div><p class="auth-note">Ton brouillon n’est pas transmis ni sauvegardé ; seul le résultat de l’autoévaluation l’est.</p>':rubricMarkup(q,'w',w.marks,w.answer)+'<div class="callout"><strong>Conseil</strong>'+escapeHTML(e.tips)+'</div><div class="quiz-head"><strong id="writing-score">'+noteFmt(w.marks.size,total)+'</strong><span class="badge">Autoévaluation</span></div><button class="btn" id="save-writing" '+(w.saved?'disabled':'')+'>'+(w.saved?'Enregistré':'Enregistrer mon résultat')+'</button><button class="btn secondary" id="new-writing">Recommencer</button>'+(stage&&w.saved?'<div class="btn-row guide-writing-next">'+(nextExercise()?'<button class="btn" id="next-writing">Exercice suivant →</button>':'')+routeLink(tsicStageRoute(stage),'Retour au thème','btn secondary')+'</div>':''))+'</div>';
  if(!w.grade){$('#writing-answer').oninput=e=>w.answer=e.target.value;$('#show-writing-model').onclick=()=>{if(!w.answer.trim()&&!confirm('Afficher le corrigé sans réponse ?'))return;w.grade=true;draw()};}
  else {document.querySelectorAll('[data-mark]').forEach(c=>{c.disabled=w.saved;c.onchange=()=>{if(c.checked)w.marks.add(c.dataset.mark);else w.marks.delete(c.dataset.mark);$('#writing-score').textContent=noteFmt(w.marks.size,total)}});
   $('#save-writing').onclick=()=>{if(w.saved)return;w.saved=true;addActivity('writing',e.module,w.marks.size,total,{detail:e.id});draw()};
   $('#new-writing').onclick=()=>{writingSession={e,answer:'',grade:false,marks:new Set(),saved:false};draw();};
   if(stage&&w.saved&&nextExercise())$('#next-writing').onclick=()=>{writingSession={e:nextExercise(),answer:'',grade:false,marks:new Set(),saved:false};renderWriting(qrc,aisKind);$('#writing-work').scrollIntoView({behavior:'smooth'})};
  }
 }
 draw();
}

function renderTSIC(){
 const completed=TSIC_SECTIONS.filter(([,ids])=>ids.split(' ').every(id=>state.lessons.includes(id))).length;
 main.innerHTML=header('Programme officiel · TSIC IR','Concours externe de classe normale — les 11 domaines de l’annexe I.',routeLink('tsic','← Parcours guidé','btn')+routeLink('qrc','Réponses courtes','btn secondary'))+
 '<div class="card training-intro"><div><h2>Préparation spécifique à l’écrit</h2><p>Le sujet de 2026 comportait 10 QCM, 5 réponses courtes puis une étude de cas. Les modalités et barèmes peuvent changer selon la session. Ces contenus sont originaux, organisés d’après le programme réglementaire.</p><div class="btn-row"><a class="btn secondary" href="'+TSIC_PROGRAM+'" target="_blank" rel="noopener noreferrer">Programme réglementaire ↗</a><a class="btn secondary" href="#annals">Annales et jury</a><a class="btn" href="#exam">Sujets blancs</a></div></div><div class="mini-kpi"><strong>'+completed+'/11</strong><span>domaines étudiés</span></div></div>'+
 '<div class="card training-intro"><div><h2>Nomenclature TSIC — révisions par thème</h2><p>'+NOM_LESSONS.length+' mini-cours techniques, avec QCM, QRC et cas corrigés.</p></div>'+routeLink('module/nomenclature','Ouvrir la nomenclature')+'</div><div class="card training-intro"><div><h2>Compléments du programme officiel IR</h2><p>'+IR_COMPLEMENTS.length+' mini-cours ciblés : équipements et administration, sécurité, transmission, normes de câblage, WAN et lecture de plans.</p><div class="btn-row">'+routeLink('qrc?theme=ir-complements','QRC ciblées','btn secondary')+routeLink('writing?theme=ir-complements','Mises en situation','btn secondary')+'</div></div></div><div class="section-title"><h2>Les 11 domaines à maîtriser</h2></div><div class="tsic-domains">'+TSIC_SECTIONS.map(([title,ids,desc],i)=>{
 const lessons=ids.split(' ').map(id=>findLesson(id)).filter(Boolean), count=lessons.filter(([,l])=>state.lessons.includes(l[0])).length;
 return '<article class="card tsic-domain"><div class="quiz-head"><h2>'+escapeHTML(title)+'</h2><span class="badge">'+count+'/'+lessons.length+' cours</span></div><p class="muted">'+escapeHTML(desc)+'</p>'+track(count,lessons.length)+'<div class="tsic-lesson-links">'+lessons.map(([m,l])=>'<div><a href="#lesson/'+l[0]+'">'+(state.lessons.includes(l[0])?'✓ ':'')+escapeHTML(l[1])+'</a><a class="btn secondary" href="#quiz?lesson='+l[0]+'&count=10">QCM</a></div>').join('')+'</div></article>';
 }).join('')+'</div><div class="card"><h2>Conseils de travail</h2><p>Les rapports 2025 et 2026 insistent sur la rigueur technique, l’exploitation des annexes, le raisonnement et la rédaction. Enchaîne un cours, son QCM, une réponse courte sans aide, puis un cas pratique.</p><div class="btn-row"><a class="btn" href="#qrc">Entraînement QRC</a><a class="btn secondary" href="#exam">Concours blancs</a></div></div>';
}
function mcqScore(w){return (w.e.mcq||[]).filter((q,i)=>w.answers['m'+i]===q.answer).length}
function writtenPoints(w){const mixed=!!w.e.mcq;return {score:mixed?2*w.marks.size+mcqScore(w):w.marks.size,total:mixed?40:20}}
function mcqWork(w){if(!w.e.mcq)return '';return '<div class="card"><h2>QCM — 10 questions /5</h2><p class="muted">Une seule réponse par question. 0,5 point par bonne réponse ; une question vide vaut 0.</p>'+w.e.mcq.map((q,i)=>'<fieldset class="written-question exam-mcq"><legend><strong>'+(i+1)+'. '+escapeHTML(q.prompt)+'</strong></legend>'+w.mcqOptions[i].map((o,j)=>'<label class="exam-radio"><input type="radio" name="exam-m'+i+'" data-mcq="'+i+'" value="'+j+'" '+(w.answers['m'+i]===o?'checked':'')+'> <span>'+escapeHTML(o)+'</span></label>').join('')+'</fieldset>').join('')+'</div>'}
function mcqCorrection(w){if(!w.e.mcq)return '';return '<div class="card"><h2>Correction QCM — '+(mcqScore(w)/2).toLocaleString('fr-FR')+'/5</h2>'+w.e.mcq.map((q,i)=>{const a=w.answers['m'+i],ok=a===q.answer;return '<article class="written-question"><h3>'+escapeHTML(q.prompt)+'</h3><p class="'+(ok?'correct-text':'wrong-text')+'">'+(ok?'✓ Correct':'✗ '+escapeHTML(a||'Sans réponse'))+'</p><p><strong>Réponse : </strong>'+escapeHTML(q.answer)+'</p><p class="muted">'+escapeHTML(q.why)+'</p></article>'}).join('')+'</div>'}

