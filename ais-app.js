'use strict';
// Interface AIS distincte ; les résultats utilisent le même compte cloud,
// mais sont identifiés par des topics AIS afin de préserver les historiques.
function resultKey(r){
 return typeof r.id==='string'&&r.id?r.id:'legacy:'+new Date(r.date).toISOString()+':'+r.score+':'+r.total+':'+r.topic;
}
function setQuizIncluded(id,included){
 const row=state.history.find(r=>Number.isFinite(Date.parse(r.date))&&resultKey(r)===id&&quizModes.includes(modeOf(r)));
 if(!row)return false;
 state.history=state.history.map(r=>r===row?{...r,id:resultKey(r),included:Boolean(included)}:r);
 save();return true;
}
function historyQuizControl(r){
 if(!quizModes.includes(modeOf(r))||!Number.isFinite(Date.parse(r.date)))return '';
 const included=r.included!==false;
 return '<button type="button" class="btn secondary quiz-inclusion" data-result-id="'+escapeHTML(resultKey(r))+'" data-include="'+(!included)+'" aria-pressed="'+included+'">'+(included?'Inclus · exclure':'Exclu · réinclure')+'</button>';
}
function bindQuizControls(refresh){
 document.querySelectorAll('[data-result-id]').forEach(b=>b.onclick=()=>{
  if(setQuizIncluded(b.dataset.resultId,b.dataset.include==='true'))refresh();
 });
}
function quizSummaryHTML(ais){
 const rows=quizHistory(state,ais), included=countedQuizHistory(state,ais);
 return '<div class="card training-intro"><div><h2>Moyenne QCM '+(ais?'AIS':'TSIC')+'</h2><p class="muted">'+included.length+' résultat(s) pris en compte sur '+rows.length+' QCM terminé(s). Chaque note est ramenée sur 20, puis les séries incluses ont le même poids.</p></div><div class="mini-kpi"><strong>'+averageFmt(state,ais)+'</strong><span>moyenne</span></div></div>';
}
const AIS_NAV=[
 ['ais','Parcours AIS','shield'],['ais-quiz','QCM AIS','quiz'],['ais-qrc','QRC AIS','pen'],['ais-cases','Mises en situation','case'],['ais-diagnostics','Diagnostics AIS','network'],['ais-jury','Préparation au jury','profile'],['ais-exam','Examens blancs AIS','exam'],['ais-architecture','Mon infrastructure','server'],['ais-progress','Progression AIS','progress']
];
function renderAIS(){
 const rows=quizHistory(state,true);
 const sections=[
 ['ais-quiz','QCM AIS',AIS_QUESTIONS.length+' questions avec correction et mode adaptatif','quiz'],
 ['ais-qrc','Questions à réponse courte',AIS_EXERCISES.filter(e=>e.kind==='qrc').length+' réponses à rédiger','pen'],
 ['ais-cases','Mises en situation',AIS_EXERCISES.filter(e=>e.kind==='case').length+' exercices de diagnostic, intervention et recette','case'],
 ['ais-diagnostics','Diagnostics',AIS_EXERCISES.filter(e=>e.kind==='diagnostic').length+' incidents à analyser','network'],
 ['ais-jury','Préparation au jury',AIS_EXERCISES.filter(e=>e.kind==='jury').length+' questions pour justifier tes choix techniques','profile'],
 ['ais-exam','Examens blancs',AIS_EXAMS.length+' sujets mixtes chronométrés et corrigés','exam'],
 ['ais-architecture','Mon infrastructure','Plan IP, serveurs, DMZ et cloud de ton projet','server'],
 ['ais-progress','Ma progression AIS','Moyennes, historique, erreurs et compétences','progress']
 ];
 main.innerHTML=header('Parcours AIS','Administrateur d’infrastructures sécurisées · Révise à partir de ton propre schéma.',routeLink('tsic','Parcours TSIC','btn secondary'))+
 '<div class="dashboard-stats">'+stat('Moyenne QCM AIS',averageFmt(state,true),'quiz')+stat('QCM terminés',rows.length,'book')+stat('Erreurs AIS à revoir',state.mistakes.filter(x=>x.startsWith('ais-q-')).length,'progress')+'</div>'+
 '<div class="card training-intro"><div><h2>Entraîne-toi sur ton projet</h2><p>Le plan 172.16.30.0/23, OPNsense CARP/pfsync, les services Windows/Linux, DFS et les évolutions prévues servent de base aux exercices. Les solutions prévues sont distinguées de celles effectivement décrites dans le schéma.</p></div><a class="btn" href="#ais-quiz">Commencer un QCM</a></div>'+
 '<div class="section-title"><h2>Entraînements</h2></div><div class="quick-grid">'+sections.map(([r,t,d,i])=>'<a class="quick" href="#'+r+'">'+icon(i)+'<strong>'+escapeHTML(t)+'</strong><small>'+escapeHTML(d)+'</small></a>').join('')+'</div>'+
 '<div class="section-title"><h2>Compétences AIS</h2></div><div class="training-grid">'+AIS_THEMES.map(k=>'<article class="card exam-choice"><h2>'+escapeHTML(k.name)+'</h2><p>'+AIS_QUESTIONS.filter(q=>q.module===k.id).length+' QCM</p><div class="btn-row">'+routeLink('ais-quiz?topic='+k.id,'Tester','btn')+routeLink('ais-qrc?theme='+k.id,'QRC','btn secondary')+'</div></article>').join('')+'</div>';
}
function renderAISArchitecture(){
 const rows=AIS_VLANS.map(([v,label,network,prefix])=>'<tr><td>'+v+'</td><td>'+escapeHTML(label)+'</td><td>'+network+'/'+prefix+'</td><td>'+(2**(32-prefix)-2)+'</td></tr>').join('');
 const hosts=AIS_HOSTS.map(([name,ip,role,v])=>'<tr><td><strong>'+escapeHTML(name)+'</strong></td><td>'+ip+'</td><td>'+v+'</td><td>'+escapeHTML(role)+'</td></tr>').join('');
 main.innerHTML=header('Mon infrastructure AIS','Plan de référence issu de ton Draw.io du 18 octobre 2026. Certaines solutions sont des évolutions à valider.',routeLink('ais','Parcours AIS','btn secondary'))+
 '<div class="card"><h2>Vue logique</h2><div class="ais-topology"><div class="ais-node">WAN / Google Cloud<br><small>Cloud Armor · HTTPS Load Balancer · Cloud VPN IPsec (cible)</small></div><div class="ais-connector" aria-hidden="true">↓</div><div class="ais-node">OPNsense 1 + OPNsense 2<br><small>CARP / pfsync · IPsec · OpenVPN SSL</small></div><div class="ais-connector" aria-hidden="true">↓</div><div class="ais-node">Commutation · Open vSwitch · VLAN</div><div class="ais-connector" aria-hidden="true">↓</div><div class="ais-vlan-grid">'+AIS_VLANS.map(([v,t,n,p])=>'<div class="ais-node"><strong>VLAN '+v+' · '+escapeHTML(t)+'</strong><small>'+n+'/'+p+'</small></div>').join('')+'</div></div><p class="muted small">Vue simplifiée des composants et segments ; elle ne prétend pas reproduire tous les liens physiques du fichier Draw.io.</p></div>'+
 '<div class="card"><h2>Plan d’adressage VLSM · 172.16.30.0/23</h2><div class="table-wrap"><table><thead><tr><th>VLAN</th><th>Usage</th><th>Réseau</th><th>Hôtes utilisables</th></tr></thead><tbody>'+rows+'</tbody></table></div><div class="callout"><strong>Réserve et passerelles</strong>172.16.31.80 à .127 non attribuées. VIP DMZ : 172.16.31.65 ; OPNsense : 172.16.31.66 et 172.16.31.67 ; WEB01 : 172.16.31.68 ; WEB02 : 172.16.31.69. VIP VLAN 10 : 172.16.31.1. Passerelle VoIP : 172.16.31.129.</div></div>'+
 '<div class="card"><h2>Serveurs et services</h2><div class="table-wrap"><table><thead><tr><th>Équipement</th><th>IP</th><th>VLAN</th><th>Rôle</th></tr></thead><tbody>'+hosts+'</tbody></table></div><p class="muted">DFS-N/DFS-R et une cible secondaire, HAProxy, Suricata et les autres variantes sont traités comme des solutions d’entraînement ou extensions lorsqu’ils ne sont pas explicitement installés dans le fichier.</p></div>'+
 '<div class="card"><h2>Continuité et reprise</h2><div class="table-wrap"><table><thead><tr><th>Notion</th><th>Rôle</th></tr></thead><tbody>'+[['RPO','Perte maximale de données acceptable en durée'],['RTO','Délai cible maximal de rétablissement du service'],['PCA','Maintien des activités essentielles'],['PCI','Maintien des services informatiques critiques'],['PRA','Organisation de la reprise des activités'],['PRI','Restauration et remise en service du SI']].map(([a,b])=>'<tr><td><strong>'+a+'</strong></td><td>'+b+'</td></tr>').join('')+'</tbody></table></div><div class="btn-row">'+routeLink('ais-quiz?topic=ais-backup','QCM continuité')+routeLink('ais-qrc?theme=ais-backup','QRC continuité','btn secondary')+'</div></div>';
}
function renderAISProgress(){
 const all=state.history.filter(r=>isAISTopic(r.topic)), quizzes=quizHistory(state,true), counted=countedQuizHistory(state,true), trend=counted.slice(0,12).reverse();
 const completed=new Set(all.filter(r=>modeOf(r)==='writing').map(r=>r.detail));
 main.innerHTML=header('Ma progression AIS','Résultats distincts du TSIC. Tu peux inclure ou exclure chaque QCM de ta moyenne sans l’effacer.',routeLink('progress','Progression TSIC','btn secondary'))+
 quizSummaryHTML(true)+'<div class="dashboard-stats">'+stat('Exercices rédigés',completed.size,'pen')+stat('Erreurs à revoir',state.mistakes.filter(x=>x.startsWith('ais-q-')).length,'quiz')+stat('Examens blancs',new Set(all.filter(r=>modeOf(r)==='written').map(r=>r.detail)).size+'/'+AIS_EXAMS.length,'book')+'</div>'+
 '<div class="card"><h2>Dernières notes incluses</h2>'+ (trend.length?'<div class="trend-chart" role="img" aria-label="Dernières notes AIS sur 20"><div class="trend-scale"><span>20</span><span>10</span><span>0</span></div><div class="trend-bars">'+trend.map(r=>'<div class="trend-col"><div class="trend-track"><div class="trend-bar" style="height:'+pct(r.score,r.total)+'%"><span>'+note20(r.score,r.total).toLocaleString('fr-FR')+'</span></div></div><small>'+dateLabel(r.date)+'</small></div>').join('')+'</div></div>':'<p class="empty">Termine un QCM AIS pour visualiser ta progression.</p>')+'</div>'+
 progressSkillCards(true)+
 '<div class="card"><h2>Historique des QCM AIS</h2><p class="muted small">Les résultats exclus restent disponibles et les erreurs restent utiles aux révisions.</p>'+ (quizzes.length?quizzes.map(r=>'<div class="history-item"><div><strong>'+escapeHTML(activityNames[modeOf(r)]||'QCM')+' · '+escapeHTML(topicLabel(r.topic))+'</strong><br><small>'+new Date(r.date).toLocaleDateString('fr-FR')+' · '+r.score+'/'+r.total+' bonnes réponses</small></div><div class="history-result"><strong>'+noteFmt(r.score,r.total)+'</strong>'+historyQuizControl(r)+'</div></div>').join(''):'<p class="empty">Aucun QCM AIS terminé.</p>')+'</div>'+
 '<div class="card"><h2>Exercices et examens enregistrés</h2>'+ (all.filter(r=>!quizModes.includes(modeOf(r))).map(r=>{const e=[...AIS_EXERCISES,...AIS_EXAMS].find(x=>x.id===r.detail);return '<div class="history-item"><div><strong>'+escapeHTML(e?.title||topicLabel(r.topic))+'</strong><br><small>'+new Date(r.date).toLocaleDateString('fr-FR')+' · Autoévaluation</small></div><strong>'+noteFmt(r.score,r.total)+'</strong></div>'}).join('')||'<p class="empty">Aucune autoévaluation AIS enregistrée.</p>')+'</div>';
 bindQuizControls(renderAISProgress);
}
function renderAISExams(history){
 main.innerHTML=header('Examens blancs AIS','Sujets pédagogiques originaux, centrés sur ton architecture et non présentés comme le format officiel du titre.',routeLink('ais','Parcours AIS','btn secondary'))+
 '<div class="card"><h2>Entraînement mixte sur 20</h2><p>10 QCM (/5), 5 réponses courtes (/5), étude de cas (/10). Durée proposée : choisir 60, 90 ou 120 minutes. Les QCM sont corrigés automatiquement ; les réponses rédigées sont autoévaluées avec un barème.</p><label>Durée<select id="ais-exam-duration"><option value="60">60 minutes</option><option value="90" selected>90 minutes</option><option value="120">120 minutes</option></select></label></div>'+
 '<div class="training-grid">'+AIS_EXAMS.map(e=>{const prev=history.find(r=>r.detail===e.id);return '<article class="card exam-choice"><h2>'+escapeHTML(e.title)+'</h2><p>10 QCM · 5 QRC · 3 cas pratiques · /20</p>'+(prev?'<p class="correct-text">Dernière autoévaluation : '+noteFmt(prev.score,prev.total)+'</p>':'')+'<button class="btn" data-ais-exam="'+e.id+'">Démarrer</button></article>'}).join('')+'</div>';
 document.querySelectorAll('[data-ais-exam]').forEach(b=>b.onclick=()=>{const e=AIS_EXAMS.find(x=>x.id===b.dataset.aisExam),minutes=Number($('#ais-exam-duration').value);if(confirm('Démarrer cet examen blanc de '+minutes+' minutes ?')){written={ais:true,e,mcqOptions:e.mcq.map(q=>shuffle([q.answer,...q.wrong])),answers:{},marks:new Set(),start:Date.now(),deadline:Date.now()+minutes*60000,stage:'work',saved:false};renderWrittenExam();watchWritten();}});
}
