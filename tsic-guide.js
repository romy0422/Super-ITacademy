'use strict';
// Parcours pédagogique TSIC IR : ordre de révision conseillé, distinct du sommaire officiel.
// Les cours et exercices existants sont référencés par leurs identifiants : aucun résultat n'est réinitialisé.
const TSIC_STAGES = [
 {id:'bases',title:'Comprendre les réseaux',desc:'Modèles OSI et TCP/IP, adressage, sous-réseaux et ports.',goal:'Savoir expliquer comment un paquet circule et calculer un sous-réseau sans aide.',core:'osi ipv4 ipv6 transport',extra:'normes protocoles osi ipv4 headers4 headers6 ndp tcpudp',qrc:[1,2,3,4],cases:[]},
 {id:'physique',title:'Matériel, câblage et Wi-Fi',desc:'Composants, équipements, signaux, supports, normes et radio.',goal:'Choisir le bon matériel et le bon support, puis justifier une recette de câblage.',core:'hardware ir-lesson-peripheriques ir-lesson-equipements signal ir-lesson-supports-signal cabling wiring ir-lesson-cablage-normes wifi radio',extra:'electricite cuivre fibre multiplexage radio wlc security topologies',qrc:[21,22,23,24,25],cases:[]},
 {id:'interconnexion',title:'VLAN, routage et WAN',desc:'Commutation, segmentation, routage, VPN et administration des équipements.',goal:'Savoir proposer une interconnexion entre sites avec segmentation et filtrage adaptés.',core:'vlan routing ir-lesson-administration wan ir-lesson-liaisons-specialisees',extra:'ethernet switching vlan stp l2security routes igp ospf bgp bgppolicy campus fhrp lacp ppp tunnels vpn',qrc:[5,6,7,8,9,26],cases:['write-architecture']},
 {id:'services',title:'Services et administration systèmes',desc:'DNS, DHCP, annuaire, protocoles, Linux et automatisation.',goal:'Savoir configurer et diagnostiquer les services essentiels et identifier leurs ports.',core:'dnsdhcp ad services mail remote linux scripts',extra:'dns dhcp ldap aaa linux automation',qrc:[10,11,32],cases:[]},
 {id:'continuite',title:'Infrastructure et continuité',desc:'Virtualisation, stockage, cloud, sauvegardes, RAID, RPO/RTO et plans de continuité.',goal:'Justifier une stratégie de sauvegarde et de reprise en fonction des besoins métier.',core:'virtual storage cloudpower backup',extra:'stockage',qrc:[15,16,17,18,19,20],cases:['write-backup']},
 {id:'securite',title:'Sécuriser le système d’information',desc:'Risques, authentification, chiffrement, pare-feu, antivirus et réponse aux incidents.',goal:'Proposer des protections proportionnées, explicables et vérifiables.',core:'principles crypto ir-lesson-confiance firewall vuln ir-lesson-antimalware monitor governance incident',extra:'acl risk',qrc:[12,13,14],cases:['write-security']},
 {id:'voip',title:'Voix, vidéo IP et supervision',desc:'SIP/RTP, QoS, caméras, SNMP, journaux et mesures.',goal:'Dimensionner un service et interpréter les indicateurs de qualité et les alertes.',core:'qos telephony video observability',extra:'sip qos monitor',qrc:[27,28,29,30,31],cases:[]},
 {id:'exploitation',title:'Diagnostic et exploitation',desc:'Recherche de pannes, support, plans techniques, recette et compte rendu.',goal:'Résoudre un dossier technique en justifiant les tests, les corrections et la validation.',core:'diagnostic support ir-lesson-plans deployment',extra:'cisco',qrc:[33],cases:['write-incident']}
].map((s,i)=>({...s,number:i+1,topic:'tsic-stage-'+s.id,core:s.core.split(' '),extra:s.extra.split(' ').map(id=>'nom-lesson-'+id)}));
const TSIC_DIAGNOSTIC_TOPIC='tsic-diagnostic';
const STAGE_LESSON_MAP=new Map(TSIC_STAGES.flatMap(s=>[...s.core,...s.extra].map(id=>[id,s])));
const TSIC_STAGE_TOPICS=[TSIC_DIAGNOSTIC_TOPIC,...TSIC_STAGES.map(s=>s.topic)];
const tsicStageForTopic=t=>TSIC_STAGES.find(s=>s.topic===t);
const tsicStageForLesson=id=>STAGE_LESSON_MAP.get(id);
const tsicStageRoute=s=>'tsic-theme/'+s.id;
const tsicStageQuiz=s=>'quiz?topic='+s.topic+'&count=10&mode=learn&start=1';
const tsicStageExercise=(s,qrc)=> (qrc?'qrc':'writing')+'?theme='+s.topic;
function stageExercises(s,qrc){
 const linked=new Set([...s.core,...s.extra]);
 return WRITING_EXERCISES.filter(e=>{
  const isQrc=e.id.startsWith('tsic-qrc-');
  if(isQrc!==qrc)return false;
  return linked.has(e.nomLesson) || (qrc?(s.qrc.some(i=>e.id==='tsic-qrc-'+i)||(s.id==='continuite'&&e.id.startsWith('tsic-qrc-cont-'))):s.cases.includes(e.id));
 });
}
function stageProgress(s,st=state){
 const done=s.core.filter(id=>st.lessons.includes(id)).length, extraDone=s.extra.filter(id=>st.lessons.includes(id)).length;
 const qrcIds=new Set(stageExercises(s,true).map(e=>e.id)), caseIds=new Set(stageExercises(s,false).map(e=>e.id));
 const recorded=new Set(st.history.filter(r=>modeOf(r)==='writing'&&!isAISTopic(r.topic)).map(r=>r.detail));
 const qrcDone=[...qrcIds].filter(id=>recorded.has(id)).length, caseDone=[...caseIds].filter(id=>recorded.has(id)).length;
 const quizRows=quizHistory(st), answers=quizRows.flatMap(r=>(r.items||[]).filter(a=>tsicStageForLesson(questionById.get(a.qid)?.lesson)===s));
 const quizDone=quizRows.some(r=>r.topic===s.topic||(r.items||[]).filter(a=>tsicStageForLesson(questionById.get(a.qid)?.lesson)===s).length>=5);
 const lastScore=answers.length?Math.round(100*answers.filter(a=>a.correct).length/answers.length):null;
 return {done,extraDone,quizDone,qrcDone,caseDone,lastScore,covered:done===s.core.length,practiced:quizDone&&qrcDone>0&&caseDone>0};
}
function stageNext(s,st=state){
 const p=stageProgress(s,st), next=s.core.find(id=>!st.lessons.includes(id));
 if(next)return {stage:s,kind:'Cours conseillé',title:findLesson(next)?.[1][1]||s.title,desc:'Lis le cours puis marque-le comme terminé. Tu peux refaire son QCM à tout moment.',route:'lesson/'+next,cta:'Lire le cours'};
 if(!p.quizDone)return {stage:s,kind:'QCM du thème',title:'Vérifie tes connaissances',desc:'Une série de 10 questions avec correction immédiate.',route:tsicStageQuiz(s),cta:'Faire le QCM'};
 if(!p.qrcDone)return {stage:s,kind:'Réponses courtes',title:'Apprends à formuler tes réponses',desc:'Réponds sans choix proposés, compare avec le corrigé et enregistre ton autoévaluation.',route:tsicStageExercise(s,true),cta:'Faire une QRC'};
 if(!p.caseDone)return {stage:s,kind:'Mise en situation',title:'Applique tes connaissances',desc:'Analyse un scénario, propose des solutions et valide-les avec le corrigé.',route:tsicStageExercise(s,false),cta:'Faire un cas pratique'};
 return {stage:s,kind:'Révision',title:'Révise '+s.title.toLowerCase(),desc:'Approfondis les notions et entraîne-toi jusqu’à pouvoir expliquer tes réponses.',route:tsicStageQuiz(s),cta:'Réviser le thème'};
}
function guideNext(st=state){
 if(!quizHistory(st).length&&!st.lessons.some(id=>STAGE_LESSON_MAP.has(id)))return {kind:'Point de départ',title:'Évalue ton niveau en 20 questions',desc:'Un test équilibré sur les huit thèmes, sans temps imposé. Tu pourras ensuite cibler tes révisions.',route:'quiz?topic='+TSIC_DIAGNOSTIC_TOPIC+'&count=20&mode=exam&start=1',cta:'Faire le test de départ',stage:null};
 const s=TSIC_STAGES.find(s=>{const p=stageProgress(s,st);return !p.covered||!p.practiced});
 if(s)return stageNext(s,st);
 return {kind:'En conditions de concours',title:'Entraîne-toi sur un sujet blanc',desc:'Travaille les questions techniques et l’étude de cas dans les conditions de l’écrit de 3 heures.',route:'exam',cta:'Choisir un concours blanc',stage:null};
}
function diagnosticSelect(pool,count){
 const groups=TSIC_STAGES.map(s=>shuffle(pool.filter(q=>tsicStageForLesson(q.lesson)===s&&q.level<=2)));
 const chosen=[];
 while(chosen.length<count&&groups.some(g=>g.length)){for(const group of groups){if(group.length&&chosen.length<count)chosen.push(group.pop());}}
 if(chosen.length<count){const ids=new Set(chosen.map(q=>q.id));chosen.push(...shuffle(pool.filter(q=>!ids.has(q.id))).slice(0,count-chosen.length));}
 return shuffle(chosen);
}
function guideAction(n,cl=''){
 return '<section class="guide-next '+cl+'"><div class="guide-next-copy"><div class="guide-overline">'+escapeHTML(n.kind)+(n.stage?' · Thème '+n.stage.number+' sur '+TSIC_STAGES.length:'')+'</div><h2>'+escapeHTML(n.title)+'</h2><p>'+escapeHTML(n.desc)+'</p><div class="btn-row">'+routeLink(n.route,escapeHTML(n.cta)+' →')+(n.stage?routeLink(tsicStageRoute(n.stage),'Voir le thème','btn secondary'):n.route.startsWith('quiz?')?routeLink(tsicStageRoute(TSIC_STAGES[0]),'Commencer directement les cours','btn secondary'):'')+'</div></div><div class="guide-next-mark" aria-hidden="true">'+icon(n.kind==='Cours conseillé'?'book':n.kind==='Réponses courtes'?'pen':n.kind==='Mise en situation'?'case':'quiz')+'</div></section>';
}
function guideTotals(){
 const core=TSIC_STAGES.flatMap(s=>s.core),done=core.filter(id=>state.lessons.includes(id)).length;
 return {done,total:core.length,exams:state.history.filter(r=>modeOf(r)==='written'&&!isAISTopic(r.topic)).length};
}
function renderGuideHome(){
 const n=guideNext(),g=guideTotals();
 main.innerHTML='<section class="guide-home-heading"><h1>Que veux-tu préparer ?</h1><p>Choisis ton objectif et retrouve tes révisions là où tu en es.</p></section>'+
 '<div class="guide-home-grid"><article class="card guide-home-primary"><div class="guide-path-icon">'+icon('network')+'</div><div><h2>Concours TSIC</h2><p class="muted">Option Infrastructures et réseaux · Préparation à l’écrit</p></div><div class="guide-home-progress"><span>'+g.done+'/'+g.total+' cours essentiels terminés</span><strong>'+pct(g.done,g.total)+'%</strong></div>'+track(g.done,g.total)+routeLink('tsic','Ouvrir mon parcours TSIC →','btn')+'</article>'+
 '<article class="card guide-home-secondary"><div class="guide-path-icon ais">'+icon('shield')+'</div><div><h2>Titre professionnel AIS</h2><p class="muted">Administrateur d’infrastructures sécurisées</p></div><p>Révise les compétences, les architectures, les mises en situation et le jury.</p>'+routeLink('ais','Ouvrir mon parcours AIS →','btn secondary')+'</article></div>'+
 '<div class="guide-section-head"><h2>Ta prochaine étape TSIC</h2>'+routeLink('plan','Mon planning','inline-link')+'</div>'+guideAction(n,'home-next')+
 '<div class="guide-stat-grid">'+stat('Moyenne QCM TSIC',averageFmt(),'quiz')+stat('Moyenne QCM AIS',averageFmt(state,true),'quiz')+stat('Concours blancs réalisés',g.exams,'exam')+'</div><div class="guide-home-links">'+routeLink('progress','Voir ma progression TSIC','inline-link')+routeLink('ais-progress','Voir ma progression AIS','inline-link')+'</div>';
}
function renderTSICGuide(){
 const n=guideNext(),g=guideTotals();
 main.innerHTML=header('Préparer le concours TSIC','Option Infrastructures et réseaux · un parcours progressif, du socle technique à l’étude de cas.',routeLink('tsic-programme','Programme officiel détaillé','btn secondary'))+
 guideAction(n)+
 '<div class="guide-overview"><div class="card guide-overview-card"><div class="quiz-head"><h2>Ta progression</h2><strong>'+pct(g.done,g.total)+'%</strong></div>'+track(g.done,g.total)+'<p class="muted small">'+g.done+' sur '+g.total+' cours essentiels étudiés</p></div><div class="card guide-overview-card"><h2>Écrit du concours</h2><p><strong>3 heures</strong> · Questions techniques et étude de cas</p><p class="muted small">Entraînement au format observé en 2026 ; les sujets et barèmes peuvent évoluer.</p></div></div>'+
 '<div class="guide-section-head"><h2>Ton parcours dans l’ordre</h2>'+routeLink('plan','Adapter mon planning','inline-link')+'</div>'+
 '<p class="guide-help">Pour chaque thème : cours essentiels → QCM → QRC → mise en situation. Les approfondissements sont disponibles sans bloquer ton avancée.</p>'+
 '<div class="guide-stages">'+TSIC_STAGES.map(s=>{
  const v=stageProgress(s), active=n.stage?.id===s.id, completed=v.covered&&v.practiced;
  return '<a class="guide-stage '+(active?'is-current':'')+'" href="#'+tsicStageRoute(s)+'"><span class="guide-step-number '+(completed?'is-done':'')+'">'+(completed?'✓':s.number)+'</span><div class="guide-stage-main"><div class="guide-stage-title"><h3>'+escapeHTML(s.title)+'</h3>'+(active?'<span class="guide-status">À reprendre</span>':completed?'<span class="guide-status done">Étudié et pratiqué</span>':'')+'</div><p>'+escapeHTML(s.desc)+'</p><div class="guide-stage-meta"><span>'+v.done+'/'+s.core.length+' cours essentiels</span>'+track(v.done,s.core.length)+'</div></div><span class="guide-arrow" aria-hidden="true">→</span></a>';
 }).join('')+'</div>'+
 '<section class="card guide-final"><div class="guide-path-icon">'+icon('exam')+'</div><div><h2>Simuler l’épreuve écrite</h2><p>Lorsque tu as parcouru les thèmes, travaille un sujet complet et compare-toi aux corrigés. Tu peux commencer à tout moment.</p></div><div class="btn-row">'+routeLink('exam','Concours blancs')+routeLink('annals','Annales officielles','btn secondary')+'</div></section>'+
 '<div class="guide-section-head"><h2>Besoin d’une révision rapide ?</h2></div><div class="guide-quick-grid">'+[
 ['quiz?topic='+TSIC_DIAGNOSTIC_TOPIC+'&count=20&mode=exam&start=1','Test de niveau','20 questions variées','quiz'],
 ['quiz?topic=mistakes&mode=adaptive','Mes erreurs','Revoir les questions ratées','quiz'],
 ['reference','Les ports à connaître','Fiches et mémorisation','ports'],
 ['module/nomenclature','Approfondissements','Tous les mini-cours techniques','book']
 ].map(([r,t,d,i])=>'<a class="quick" href="#'+r+'">'+icon(i)+'<strong>'+escapeHTML(t)+'</strong><small>'+escapeHTML(d)+'</small></a>').join('')+'</div>';
}
function guideLessonRows(ids){
 return ids.map(id=>{const l=findLesson(id)?.[1];if(!l)return '';const done=state.lessons.includes(id);return '<a class="guide-lesson-row" href="#lesson/'+id+'"><span class="guide-lesson-check '+(done?'done':'')+'" aria-label="'+(done?'Terminé':'À étudier')+'">'+(done?'✓':'')+'</span><div><strong>'+escapeHTML(l[1])+'</strong><small>'+escapeHTML(l[2])+'</small></div><span class="guide-arrow" aria-hidden="true">→</span></a>';}).join('');
}
function renderTSICTheme(id){
 const s=TSIC_STAGES.find(s=>s.id===id);if(!s){go('tsic');return;}
 const p=stageProgress(s),n=stageNext(s),next=TSIC_STAGES[s.number],qCount=QUESTIONS.filter(q=>tsicStageForLesson(q.lesson)===s).length;
 main.innerHTML=routeLink('tsic','← Mon parcours TSIC','btn ghost')+header('Thème '+s.number+' · '+escapeHTML(s.title),escapeHTML(s.goal))+
 '<section class="card guide-theme-progress"><div class="quiz-head"><strong>Cours essentiels</strong><strong>'+p.done+'/'+s.core.length+'</strong></div>'+track(p.done,s.core.length)+'<p class="muted small">Cocher les cours indique qu’ils ont été étudiés, pas qu’ils sont définitivement maîtrisés.</p></section>'+
 guideAction(n)+
 '<div class="guide-section-head"><h2>Les 4 étapes du thème</h2></div><div class="guide-method-grid">'+
 [['1','Cours essentiels',p.done+'/'+s.core.length+' étudiés','#guide-core',p.covered],['2','QCM',qCount+' questions disponibles', '#'+tsicStageQuiz(s),p.quizDone],['3','QRC',stageExercises(s,true).length+' réponses courtes', '#'+tsicStageExercise(s,true),p.qrcDone>0],['4','Mises en situation',stageExercises(s,false).length+' cas à travailler','#'+tsicStageExercise(s,false),p.caseDone>0]].map(([num,title,desc,href,done])=>'<a class="guide-method" href="'+href+'" '+(href==='#guide-core'?'data-scroll-core="true"':'')+'><span class="guide-method-number '+(done?'is-done':'')+'">'+(done?'✓':num)+'</span><strong>'+title+'</strong><small>'+desc+'</small><span class="guide-arrow" aria-hidden="true">→</span></a>').join('')+'</div>'+
 '<section class="card guide-course-card" id="guide-core"><h2>Les cours à travailler en priorité</h2><div class="guide-lesson-list">'+guideLessonRows(s.core)+'</div></section>'+
 '<details class="card guide-course-card guide-extra"><summary><div><h2>Approfondir ce thème</h2><p class="muted small">'+p.extraDone+'/'+s.extra.length+' mini-cours complémentaires étudiés</p></div><span class="guide-arrow" aria-hidden="true">⌄</span></summary><div class="guide-lesson-list">'+guideLessonRows(s.extra)+'</div></details>'+
 '<div class="btn-row">'+(s.number>1?routeLink(tsicStageRoute(TSIC_STAGES[s.number-2]),'← Thème précédent','btn secondary'):'')+(next?routeLink(tsicStageRoute(next),'Thème suivant →'):routeLink('exam','Passer aux concours blancs →'))+routeLink('tsic-programme','Voir le programme officiel','btn secondary')+'</div>';
 const sc=document.querySelector('[data-scroll-core]');if(sc)sc.onclick=e=>{e.preventDefault();document.querySelector('#guide-core').scrollIntoView({behavior:'smooth'});};
}
