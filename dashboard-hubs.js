'use strict';
// Navigation hubs: existing activities retain their own routes and saved results.
function hubLinks(title,links){
 return '<section class="hub-section"><h2>'+escapeHTML(title)+'</h2><div class="hub-grid">'+links.map(([route,label,description,glyph])=>
 '<a class="quick hub-link" href="#'+route+'"><span class="hub-link-icon">'+icon(glyph)+'</span><span class="hub-link-copy"><strong>'+escapeHTML(label)+'</strong><small>'+escapeHTML(description)+'</small></span><span class="guide-arrow" aria-hidden="true">→</span></a>').join('')+'</div></section>';
}
function renderTSICTrainingHub(){
 main.innerHTML=header('Entraînement TSIC','Choisis le type d’exercice que tu veux travailler.',routeLink('home','Accueil TSIC','btn secondary'))+
 hubLinks('Exercices',[
 ['quiz','QCM','Questions à choix multiples, par thème et difficulté','quiz'],
 ['qrc','Réponses courtes (QRC)','Formule puis compare ta réponse au corrigé','pen'],
 ['writing','Mises en situation','Analyse un scénario et propose tes solutions','case']
 ])+
 hubLinks('Se préparer au concours',[
 ['quiz?topic='+TSIC_DIAGNOSTIC_TOPIC+'&count=20&mode=exam&start=1','Test de niveau','Repère tes points forts et les thèmes à revoir','quiz'],
 ['exam','Concours blancs','Entraînement en conditions d’épreuve','exam'],
 ['annals','Annales officielles','Sujets et rapports disponibles','book']
 ])+
 hubLinks('Ateliers pratiques',[
 ['commands','Commandes','Exercices de diagnostic et commandes système','terminal'],
 ['diagnostics','Diagnostics réseau','Résous des incidents techniques','network'],
 ['cases','Cas corrigés','Agis sur des scénarios informatiques','case']
 ]);
}
function renderTSICResourcesHub(){
 main.innerHTML=header('Cours et outils TSIC','Retrouve les cours, les fiches et les outils techniques.',routeLink('home','Accueil TSIC','btn secondary'))+
 hubLinks('Les bases',PLAY_FOUNDATIONS.map(f=>['tsic-bases?theme='+f.key,f.label,f.desc,f.icon]))+
 hubLinks('Tous les cours',MODULES.map(m=>['module/'+m.id,m.title,m.sub||m.lessons.length+' cours',m.icon]))+
 hubLinks('Outils et références',[
 ['reference','Fiche des ports','Ports, protocoles et usages à connaître','ports'],
 ['calc','Calculateur IP','Entraîne-toi au calcul de sous-réseaux','calc'],
 ['tsic-programme','Programme officiel TSIC','Consulte les domaines et connaissances attendus','book']
 ]);
}
function renderTSICBasics(params){
 const f=PLAY_FOUNDATIONS.find(f=>f.key===params.get('theme'))||PLAY_FOUNDATIONS[0],done=f.lessons.filter(id=>state.lessons.includes(id)).length;
 main.innerHTML=header(f.label,f.desc,routeLink('tsic-resources','← Cours et outils','btn secondary'))+
 '<div class="card"><div class="quiz-head"><h2>Cours essentiels</h2><strong>'+done+'/'+f.lessons.length+'</strong></div>'+track(done,f.lessons.length)+'<div class="guide-lesson-list">'+guideLessonRows(f.lessons)+'</div></div>'+
 '<section class="card guide-final"><div class="guide-path-icon">'+icon('quiz')+'</div><div><h2>Teste tes connaissances</h2><p>5 questions avec correction immédiate.</p></div>'+routeLink(playQuizRoute(f.topic),'Mini-QCM →')+'</section>';
}
function renderAISTrainingHub(){
 main.innerHTML=header('Entraînement AIS','Choisis une activité pour préparer ton titre professionnel.',routeLink('ais','Parcours AIS','btn secondary'))+
 hubLinks('Exercices',[
 ['ais-quiz','QCM AIS','Banque complète, thème et niveau au choix','quiz'],
 ['ais-qrc','Réponses courtes (QRC)','Questions courtes et autoévaluation','pen'],
 ['ais-cases','Mises en situation','Analyse et résolution de scénarios','case'],
 ['ais-diagnostics','Diagnostics','Recherche les causes d’un incident','network']
 ])+
 hubLinks('Préparation au titre',[
 ['ais-exam','Examens blancs','Sujets complets avec autoévaluation','exam'],
 ['ais-jury','Préparation au jury','Entraîne-toi à justifier tes choix techniques','profile']
 ]);
}
function renderAISResourcesHub(){
 main.innerHTML=header('Cours et ressources AIS','Retrouve les schémas, les cours techniques et les compétences.',routeLink('ais','Parcours AIS','btn secondary'))+
 hubLinks('Ressources techniques',[
 ['ais-architecture','Architecture d’entraînement','VLAN, serveurs, segmentation et services','server'],
 ['ais-dhcp','Relais et basculement DHCP','Cours, schémas et exercices','network'],
 ['ais-haproxy','HAProxy et reverse proxy','Cours, configuration et tests','network']
 ])+
 AIS_PLAY_GROUPS.map(g=>'<section class="hub-section"><h2>'+escapeHTML(g.label)+'</h2><div class="hub-grid">'+g.themes.map(id=>{
 const k=AIS_THEMES.find(k=>k.id===id);if(!k)return '';
 return '<article class="card hub-topic"><div class="hub-topic-head"><span class="hub-link-icon">'+icon(k.icon)+'</span><div><h3>'+escapeHTML(k.name)+'</h3><small>'+AIS_QUESTIONS.filter(q=>q.module===k.id).length+' QCM</small></div></div><div class="btn-row">'+routeLink('ais-quiz?topic='+k.id+'&count=10&mode=learn','QCM','btn secondary')+routeLink('ais-qrc?theme='+k.id,'QRC','btn secondary')+'</div></article>';
 }).join('')+'</div></section>').join('');
}
function compactStreak(days,ais=false){
 return '<div class="play-streak" title="Jours d’activité '+(ais?'AIS':'TSIC')+' consécutifs"><span aria-hidden="true">🔥</span><div><strong>'+days.streak+'</strong><small>jour'+(days.streak===1?'':'s')+' de suite</small></div></div>';
}
function compactDaily(d,ais=false){
 return '<section class="play-daily home-daily '+(ais?'ais-daily':'')+'"><div class="play-daily-mark" aria-hidden="true">✦</div><div class="play-daily-copy"><h2>Défi du jour'+(ais?' AIS':'')+'</h2><p>'+(d.challenge?'Terminé : '+d.challenge.score+'/'+d.challenge.total:'6 questions ciblées · ≈ '+(ais?'4':'3')+' min')+'</p></div><div class="play-daily-action">'+routeLink(ais?aisPlayQuizRoute(AIS_PLAY_DAILY):playQuizRoute(PLAY_DAILY),d.challenge?'Rejouer →':'Jouer →','btn')+'</div></section>';
}
function homeQuickRevisions(d,ais=false){
 const errors=state.mistakes.filter(x=>x.startsWith('ais-q-')===ais).length;
 const links=ais?[
  ['ais-flash?theme=mix','Cartes express','Mémoriser','cards'],
  ['ais-quiz?topic=ais-mistakes&mode=adaptive','Revoir mes erreurs',errors+' à revoir','progress']
 ]:[
  ['flash-training?theme=mix','Cartes express','Mémoriser','cards'],
  ['quiz?topic=mistakes&mode=adaptive','Revoir mes erreurs',errors+' à revoir','progress'],
  ['flash','Cartes mémoire des ports','Ports et services','ports']
 ];
 return '<section class="home-quick-revisions"><div class="play-section-head"><h2>Révisions rapides</h2></div>'+compactDaily(d,ais)+'<div class="home-quick-grid '+(ais?'home-quick-ais':'')+'">'+links.map(([r,title,desc,glyph])=>'<a class="quick home-quick-link" href="#'+r+'"><span class="home-base-icon">'+icon(glyph)+'</span><span class="home-quick-copy"><strong>'+escapeHTML(title)+'</strong><small>'+escapeHTML(desc)+'</small></span><span class="guide-arrow" aria-hidden="true">→</span></a>').join('')+'</div></section>';
}
function playBadgesCard(ais=false){
 const achievements=ais?aisPlayAchievements():playAchievements(),earned=achievements.filter(a=>a.earned).length;
 return '<section class="card play-badges"><div class="quiz-head"><h2>Mes réussites'+(ais?' AIS':'')+'</h2><strong>'+earned+'/'+achievements.length+'</strong></div><div class="play-badge-grid '+(ais?'ais-badge-grid':'')+'">'+achievements.map(a=>'<div class="play-badge '+(a.earned?'earned':'locked')+'"><div class="play-badge-icon" aria-hidden="true">'+icon(a.icon)+'</div><strong>'+escapeHTML(a.label)+'</strong><small>'+escapeHTML(a.desc)+'</small><span class="play-badge-state">'+(a.earned?'✓ Obtenu':'À débloquer')+'</span></div>').join('')+'</div></section>';
}
