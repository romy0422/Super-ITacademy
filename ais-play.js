'use strict';
// Missions AIS : progression distincte du TSIC, sur les mêmes données d'entraînement.
const AIS_PLAY_GROUPS=[
 {id:'admin',topic:'ais-mission-admin',label:'Administrer les systèmes',short:'Systèmes',desc:'Windows, AD, DNS, relais DHCP, DFS, Linux et Proxmox',icon:'server',style:'network',themes:['ais-windows','ais-dhcp','ais-dfs','ais-linux','ais-virt']},
 {id:'network',topic:'ais-mission-network',label:'Interconnecter les infrastructures',short:'Réseau & HA',desc:'VLAN, CARP, HAProxy, téléphonie, DMZ et cloud',icon:'network',style:'infra',themes:['ais-network','ais-ha','ais-haproxy','ais-voip','ais-cloud']},
 {id:'security',topic:'ais-mission-security',label:'Sécuriser et maintenir',short:'Cyber & continuité',desc:'OPNsense, VPN, Wazuh, supervision, sauvegardes et PRA',icon:'shield',style:'cyber',themes:['ais-firewall','ais-cyber','ais-backup','ais-monitor']}
];
const AIS_PLAY_DAILY='ais-defi-jour',AIS_PLAY_FLASH='ais-cartes-express';
const AIS_PLAY_TOPICS=[...AIS_PLAY_GROUPS.map(g=>g.topic),AIS_PLAY_DAILY,AIS_PLAY_FLASH];
const AIS_PLAY_LABELS=Object.fromEntries([...AIS_PLAY_GROUPS.map(g=>[g.topic,g.label]),[AIS_PLAY_DAILY,'Défi du jour AIS'],[AIS_PLAY_FLASH,'Cartes express AIS']]);
const isAISPlayQuizTopic=t=>t===AIS_PLAY_DAILY||AIS_PLAY_GROUPS.some(g=>g.topic===t);
const isMissionQuizTopic=t=>isPlayQuizTopic(t)||isAISPlayQuizTopic(t);
const isDailyQuizTopic=t=>t===PLAY_DAILY||t===AIS_PLAY_DAILY;
const aisPlayQuizRoute=topic=>'ais-quiz?topic='+topic+'&count='+(topic===AIS_PLAY_DAILY?6:5)+'&mode=learn&start=1';
function aisPlayPool(group){return AIS_QUESTIONS.filter(q=>group.themes.includes(q.module));}
function aisPlayBalanced(pool,themes,count,seed=null){
 const order=a=>seed===null?shuffle(a):a.slice().sort((x,y)=>playHash(seed+'|'+(x.id||x))-playHash(seed+'|'+(y.id||y)));
 const groups=order(themes).map(id=>order(pool.filter(q=>q.module===id)));
 const out=[];
 while(out.length<count&&groups.some(g=>g.length)){for(const group of groups){if(group.length&&out.length<count)out.push(group.shift());}}
 return order(out);
}
function aisDailyQuestions(date=dayKey()){
 const a=AIS_PLAY_GROUPS.flatMap(g=>aisPlayBalanced(aisPlayPool(g),g.themes,2,date+'|ais|'+g.id));
 return a.sort((x,y)=>playHash(date+'|ais-mix|'+x.id)-playHash(date+'|ais-mix|'+y.id));
}
function aisPlayQuestionPool(topic){
 if(topic===AIS_PLAY_DAILY)return aisDailyQuestions();
 const g=AIS_PLAY_GROUPS.find(g=>g.topic===topic);return g?aisPlayPool(g):[];
}
function aisPlaySelect(topic,pool,count){
 if(topic===AIS_PLAY_DAILY)return shuffle(pool).slice(0,Math.min(6,count));
 const group=AIS_PLAY_GROUPS.find(g=>g.topic===topic);
 return group?aisPlayBalanced(pool,group.themes,count):shuffle(pool).slice(0,count);
}
// Une mission de diagnostic différente selon la date, sans exposer de projet individuel.
function aisDailyMission(date=dayKey()){
 const all=AIS_EXERCISES.filter(e=>e.kind==='diagnostic'||e.kind==='case').sort((a,b)=>playHash('ais-mission|'+a.id)-playHash('ais-mission|'+b.id));
 const day=Math.floor(Date.parse(date+'T00:00:00Z')/86400000);return all[((day%all.length)+all.length)%all.length];
}
function aisPlayStats(st=state,date=dayKey()){
 const today=st.history.filter(r=>isAISTopic(r.topic)&&dayKey(new Date(r.date))===date);
 const quizzes=today.filter(r=>quizModes.includes(modeOf(r)));
 const correct=new Set(quizzes.flatMap(r=>(r.items||[]).filter(a=>a.correct&&a.qid?.startsWith('ais-q-')).map(a=>a.qid)));
 const writing=new Set(today.filter(r=>modeOf(r)==='writing'&&r.detail).map(r=>r.detail));
 const exams=new Set(today.filter(r=>modeOf(r)==='written'&&r.detail).map(r=>r.detail));
 const flash=today.some(r=>modeOf(r)==='flash');
 const challenge=quizzes.filter(r=>r.topic===AIS_PLAY_DAILY).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date))[0]||null;
 const mission=aisDailyMission(date),missionDone=writing.has(mission.id);
 return {xp:correct.size*2+writing.size*5+exams.size*10+(flash?5:0),challenge,mission,missionDone,flash,correct:correct.size};
}
function aisGroupScore(group,st=state){
 const ids=new Set(quizHistory(st,true).flatMap(r=>(r.items||[]).filter(a=>a.correct&&group.themes.includes(questionById.get(a.qid)?.module)).map(a=>a.qid)));
 return ids.size;
}
function aisPlayAchievements(st=state){
 const q=quizHistory(st,true),days=playDays(st,dayKey(),true);
 const practice=st.history.filter(r=>isAISTopic(r.topic)&&modeOf(r)==='writing');
 return [
  {label:'Première mission',desc:'Terminer un QCM AIS',icon:'quiz',earned:q.length>0},
  ...AIS_PLAY_GROUPS.map(g=>({label:g.short,desc:'5 questions différentes réussies',icon:g.icon,earned:aisGroupScore(g,st)>=5})),
  {label:'Défi relevé',desc:'Au moins 5/6 au défi AIS',icon:'check',earned:q.some(r=>r.topic===AIS_PLAY_DAILY&&r.total===6&&r.score>=5)},
  {label:'Résolution d’incident',desc:'Enregistrer un cas ou diagnostic',icon:'case',earned:practice.some(r=>AIS_EXERCISES.some(e=>e.id===r.detail&&['case','diagnostic'].includes(e.kind)))},
  {label:'La régularité',desc:'3 jours de pratique AIS consécutifs',icon:'calendar',earned:days.longest>=3}
 ];
}
function renderAISPlayHome(){
 const d=aisPlayStats(),days=playDays(state,dayKey(),true),badges=aisPlayAchievements(),earned=badges.filter(b=>b.earned).length;
 const quick=[
 ['ais-qrc','QRC','Rédige une réponse courte corrigée.','pen'],
 ['ais-cases','Mises en situation','Diagnostique, propose et valide.','case'],
 ['ais-diagnostics','Diagnostics','Recherche les causes d’un incident.','network'],
 ['ais-jury','Préparation au jury','Entraîne-toi à justifier tes choix.','profile'],
 ['ais-exam','Examens blancs','Travaille un sujet complet.','exam'],
 ['ais-progress','Mes résultats AIS','Moyennes, historique et compétences.','progress']
 ];
 const courseLinks=[
 ['ais-architecture','Architecture d’entraînement','Plan d’adressage, VLAN, serveurs et services','server'],
 ['ais-dhcp','Relais et basculement DHCP','Cours, schémas et exercices','network'],
 ['ais-haproxy','HAProxy et reverse proxy','Cours, configuration et tests','network'],
 ['ais-quiz','Banque complète de QCM',AIS_QUESTIONS.length+' questions avec choix du thème et du niveau','quiz']
 ];
 main.innerHTML='<div class="play-welcome"><div><h1>Parcours AIS</h1><p>Administrateur d’infrastructures sécurisées · Relève une mission à la fois.</p></div><div class="play-streak" title="Jours d’activité AIS consécutifs"><span aria-hidden="true">🔥</span><div><strong>'+days.streak+'</strong><small>jour'+(days.streak===1?'':'s')+' de suite</small></div></div></div>'+
 '<section class="play-xp"><div class="play-xp-head"><div><strong>Ton objectif AIS du jour</strong><small>'+(d.xp>=20?'Objectif atteint ! Bravo.':'Chaque entraînement compte.')+'</small></div><strong class="play-xp-value">'+d.xp+' <span>/ 20 XP</span></strong></div>'+track(Math.min(d.xp,20),20)+'<details class="play-xp-help"><summary>Comment gagner des XP AIS ?</summary><p>+2 par bonne réponse QCM différente aujourd’hui, +5 par exercice écrit différent, +10 par examen blanc différent et +5 pour la première session de cartes express du jour. Tes XP et tes notes AIS sont distincts du TSIC.</p></details></section>'+
 '<div class="ais-score-strip"><span>Moyenne QCM AIS <strong>'+averageFmt(state,true)+'</strong></span>'+routeLink('ais-progress','Mes résultats →','inline-link')+'</div>'+
 '<section class="play-daily ais-daily"><div class="play-daily-mark" aria-hidden="true">✦</div><div class="play-daily-copy"><span class="play-daily-label">DÉFI AIS DU JOUR</span><h2>'+(d.challenge?'Défi terminé : '+d.challenge.score+'/'+d.challenge.total+' !':'6 questions, 3 compétences')+'</h2><p>2 systèmes + 2 réseau/haute disponibilité + 2 sécurité/continuité. Une série différente chaque jour.</p><div class="play-daily-meta"><span>≈ 4 min</span><span>Correction immédiate</span></div></div><div class="play-daily-action">'+routeLink(aisPlayQuizRoute(AIS_PLAY_DAILY),d.challenge?'Rejouer le défi →':'Faire le défi →','btn')+'</div></section>'+
 '<section class="card ais-practical-mission"><div class="play-activity-icon review">'+icon('case')+'</div><div><div class="ais-practical-label">MISSION PRATIQUE DU JOUR'+(d.missionDone?' · ✓ Réalisée':'')+'</div><h2>'+escapeHTML(d.mission.title)+'</h2><p>Analyse le scénario, propose une intervention et compare ta réponse au corrigé.</p></div><div class="ais-practical-action">'+routeLink('ais-mission',d.missionDone?'Revoir la mission →':'Résoudre la mission →')+'</div></section>'+
 '<div class="play-section-head"><h2>Choisis ta mission</h2></div><div class="play-foundations ais-play-groups">'+AIS_PLAY_GROUPS.map(g=>{
  const score=aisGroupScore(g),goal=5;
  return '<article class="play-foundation '+g.style+'"><div class="play-foundation-icon">'+icon(g.icon)+'</div><h2>'+escapeHTML(g.label)+'</h2><p>'+escapeHTML(g.desc)+'</p><div class="play-foundation-progress"><span>'+Math.min(score,goal)+'/'+goal+' réussites pour le badge</span>'+track(Math.min(score,goal),goal)+'</div><div class="play-foundation-actions ais-one-action">'+routeLink(aisPlayQuizRoute(g.topic),'Mini-QCM · 5 questions','btn play-mini')+'</div></article>';
 }).join('')+'</div>'+
 '<div class="play-activity-grid"><a class="play-activity" href="#ais-flash?theme=mix"><div class="play-activity-icon flash">'+icon('cards')+'</div><div><h3>Cartes express AIS</h3><p>RPO, DHCP, DFS, CARP, HAProxy et bien plus.</p><small>6 cartes · sans note QCM</small></div><span class="guide-arrow" aria-hidden="true">→</span></a><a class="play-activity" href="#ais-quiz?topic=ais-mistakes&mode=adaptive"><div class="play-activity-icon review">'+icon('quiz')+'</div><div><h3>Revoir mes erreurs AIS</h3><p>Consolide les notions à retravailler.</p><small>'+state.mistakes.filter(x=>x.startsWith('ais-q-')).length+' question(s) à revoir</small></div><span class="guide-arrow" aria-hidden="true">→</span></a></div>'+
 '<div class="play-section-head"><h2>Préparer le titre professionnel</h2></div><div class="guide-quick-grid">'+quick.map(([r,t,p,i])=>'<a class="quick" href="#'+r+'">'+icon(i)+'<strong>'+escapeHTML(t)+'</strong><small>'+escapeHTML(p)+'</small></a>').join('')+'</div>'+
 '<section class="card play-badges"><div class="quiz-head"><h2>Mes réussites AIS</h2><strong>'+earned+'/'+badges.length+'</strong></div><div class="play-badge-grid ais-badge-grid">'+badges.map(b=>'<div class="play-badge '+(b.earned?'earned':'locked')+'"><div class="play-badge-icon" aria-hidden="true">'+icon(b.icon)+'</div><strong>'+escapeHTML(b.label)+'</strong><small>'+escapeHTML(b.desc)+'</small><span class="play-badge-state">'+(b.earned?'✓ Obtenu':'À débloquer')+'</span></div>').join('')+'</div>'+routeLink('ais-progress','Voir mes résultats AIS','inline-link')+'</section>'+
 '<div class="play-section-head"><h2>Cours et ressources techniques</h2></div><div class="guide-quick-grid">'+courseLinks.map(([r,t,p,i])=>'<a class="quick" href="#'+r+'">'+icon(i)+'<strong>'+escapeHTML(t)+'</strong><small>'+escapeHTML(p)+'</small></a>').join('')+'</div>'+
 '<details class="card ais-all-competencies"><summary>Toutes les compétences AIS ('+AIS_THEMES.length+')</summary><div class="training-grid">'+AIS_THEMES.map(k=>'<article class="card exam-choice"><h2>'+escapeHTML(k.name)+'</h2><p>'+AIS_QUESTIONS.filter(q=>q.module===k.id).length+' QCM</p><div class="btn-row">'+routeLink('ais-quiz?topic='+k.id+'&count=10&mode=learn','Tester','btn')+routeLink('ais-qrc?theme='+k.id,'QRC','btn secondary')+'</div></article>').join('')+'</div></details>'+
 '<div class="play-home-links">'+routeLink('home','← Accueil de Super ITacademy','inline-link')+'</div>';
}

// Les cartes utilisent des questions autonomes, sans dépendance à un choix de QCM.
const AIS_EXPRESS_CARDS=[
 ['admin','AD DS','Quel est le rôle d’un contrôleur de domaine ?','Fournir les services d’annuaire et d’authentification Active Directory.','DNS interne, réplication et disponibilité sont essentiels.'],
 ['admin','DNS','Pourquoi Active Directory dépend-il du DNS ?','Les clients localisent notamment les contrôleurs de domaine avec les enregistrements SRV.','Un DNS externe seul ne permet pas de résoudre ces enregistrements internes.'],
 ['admin','DHCP relay','Pourquoi un relais DHCP est-il nécessaire entre VLAN ?','Il transmet les demandes DHCP des clients vers un serveur situé sur un autre sous-réseau.','Le serveur identifie l’étendue notamment grâce à giaddr.'],
 ['admin','DHCP failover','Que partage une relation de basculement DHCP IPv4 entre partenaires ?','L’état des baux et les informations relatives aux étendues configurées dans la relation.','Tester nouvelles attributions, renouvellements et retour à l’état normal.'],
 ['admin','DHCP','Que signifie une adresse APIPA 169.254.x.x sur un client Windows ?','Le client n’a pas obtenu de bail IPv4 DHCP et s’est attribué une adresse lien-local.','Contrôler VLAN, relais, portée DHCP et journaux.'],
 ['admin','DFS-N','À quoi sert un espace de noms DFS ?','À présenter une arborescence logique de partages, indépendante de leur emplacement physique.','Une cible disponible doit être référencée et ses droits vérifiés.'],
 ['admin','DFS-R','Pourquoi DFS-R ne remplace-t-il pas une sauvegarde ?','La réplication peut propager des suppressions ou modifications malveillantes.','Conserver des copies indépendantes et tester les restaurations.'],
 ['admin','Permissions','Comment se combinent les droits NTFS et SMB lors d’un accès réseau ?','L’accès effectif doit être autorisé à la fois par les permissions de partage et NTFS.','Tester avec les comptes et groupes attendus.'],
 ['admin','Linux','À quoi sert systemctl status sur Linux avec systemd ?','À consulter l’état d’un service et des informations sur son exécution.','Consulter journalctl si le service ne démarre pas.'],
 ['admin','Ansible','Pourquoi rechercher l’idempotence dans un playbook ?','Pour pouvoir l’exécuter plusieurs fois sans changements inutiles si l’état souhaité est déjà atteint.','Prévoir tests pilotes, sauvegarde et contrôle du résultat.'],
 ['admin','Proxmox','Distingue machine virtuelle et conteneur.','Une VM exécute son propre noyau sur un hyperviseur ; un conteneur partage le noyau de l’hôte.','Ils ont des besoins et contraintes d’isolation différents.'],
 ['admin','RAID','Pourquoi un RAID 1 ne remplace-t-il pas une sauvegarde ?','Le miroir protège contre la panne d’un disque, mais pas contre la suppression, la corruption ou le chiffrement des données.','La restauration nécessite une copie indépendante.'],
 ['network','VLAN','Quel est l’intérêt d’un trunk 802.1Q ?','Transporter plusieurs VLAN sur une même liaison en distinguant leurs trames.','Limiter les VLAN autorisés sur les deux extrémités.'],
 ['network','VLSM','Quel est l’intérêt du VLSM ?','Adapter la longueur des préfixes à la taille de chaque sous-réseau.','Vérifier alignement et absence de chevauchement.'],
 ['network','CARP','Quel rôle joue une VIP CARP dans un cluster OPNsense ?','Elle fournit une adresse virtuelle partagée reprise par un autre nœud lorsque nécessaire.','Les clients utilisent la VIP comme passerelle si elle est prévue à cet effet.'],
 ['network','pfsync','Quel est le rôle de pfsync ?','Synchroniser les états de connexions entre pare-feu compatibles.','Il ne synchronise pas à lui seul toutes les configurations.'],
 ['network','HAProxy','À quoi sert un health check HAProxy ?','Vérifier qu’un backend fournit le service attendu afin de l’écarter s’il est indisponible.','Tester le service applicatif, pas uniquement un ping.'],
 ['network','HAProxy','Que fait un reverse proxy ?','Il reçoit les requêtes des clients et les transmet aux serveurs applicatifs appropriés.','Il peut gérer TLS, répartition de charge et contrôles de santé.'],
 ['network','HAProxy','Qu’est-ce qu’une terminaison TLS ?','Le proxy déchiffre la connexion TLS du client pour traiter la requête ; un nouveau TLS vers le backend peut être prévu.','Protéger aussi le trafic interne selon le risque.'],
 ['network','DMZ','Quel est le rôle d’une DMZ ?','Placer les services exposés dans une zone séparée des ressources internes.','Limiter les flux entrants et sortants aux besoins justifiés.'],
 ['network','Téléphonie','Distingue SIP et RTP.','SIP participe à la signalisation ; RTP transporte les médias.','La voix dépend aussi de la latence, de la gigue et des pertes.'],
 ['network','QoS','Une politique QoS crée-t-elle de la bande passante ?','Non, elle classe et priorise les flux dans la capacité disponible.','Dimensionner la liaison et tester sous charge.'],
 ['network','VPN','Pourquoi deux liens Internet ne suffisent-ils pas toujours pour assurer la redondance ?','Ils peuvent partager un fourreau, un opérateur, une alimentation ou un équipement commun.','Tester une bascule réelle et le retour.'],
 ['network','Cloud','Distingue la responsabilité du fournisseur cloud et celle du client.','La responsabilité dépend du modèle et du contrat ; le client conserve notamment des responsabilités sur ses accès, données et configurations.','Ne pas considérer le cloud comme une sécurité automatique.'],
 ['security','OPNsense','Pourquoi adopter une politique de filtrage par défaut restrictive ?','Pour n’autoriser que les flux nécessaires et réduire la surface d’attaque.','Documenter les règles et tester les accès refusés.'],
 ['security','IPsec','À quoi sert un VPN IPsec site-à-site ?','À connecter des réseaux distants via un tunnel IP protégé par des mécanismes d’authentification, intégrité et chiffrement selon configuration.','Vérifier routes aller/retour et sous-réseaux.'],
 ['security','Wazuh','Quel est le rôle d’un SIEM comme Wazuh ?','Centraliser et analyser des événements de sécurité afin de faciliter la détection et l’investigation.','Des règles adaptées et des horloges synchronisées améliorent la corrélation.'],
 ['security','IDS / IPS','Quelle est la différence entre IDS et IPS ?','Un IDS détecte et alerte ; un IPS peut aussi bloquer du trafic selon sa politique.','Valider les règles et éviter des blocages injustifiés.'],
 ['security','RPO','Que mesure le RPO ?','La perte de données maximale acceptable exprimée en durée.','Il ne représente pas un nombre fixe de fichiers.'],
 ['security','RTO','Que mesure le RTO ?','Le délai cible maximal de rétablissement du service.','Comparer au temps réel observé pendant les tests.'],
 ['security','PCA / PCI','Distingue PCA et PCI.','Le PCA vise le maintien des activités essentielles ; le PCI celui des services informatiques critiques qui les soutiennent.','Ils doivent être alignés sur les besoins métier.'],
 ['security','PRA / PRI','Distingue PRA et PRI.','Le PRA organise la reprise des activités ; le PRI la restauration et la remise en service du système informatique.','Tester les scénarios, dépendances et délais de rétablissement.'],
 ['security','Sauvegarde','Quel est le principe 3-2-1 ?','Trois copies des données, sur deux types de supports, dont une hors site.','Ajouter isolation ou immutabilité et tests de restauration selon les risques.'],
 ['security','Supervision','Distingue Prometheus et Grafana.','Prometheus collecte et interroge des métriques ; Grafana les visualise sous forme de tableaux de bord.','Prévoir alertes et mesures pertinentes pour les services.'],
 ['security','Indicateurs','Quel intérêt présente la synchronisation NTP lors d’un incident ?','Elle aide à corréler les événements de systèmes différents dans le temps.','Vérifier la dérive des horloges et les sources autorisées.'],
 ['security','Sécurité','Pourquoi séparer les comptes d’administration des comptes usuels ?','Pour limiter l’exposition des privilèges et améliorer la traçabilité.','Appliquer MFA, moindre privilège et accès depuis une zone de gestion.']
].map(([theme,tag,prompt,answer,tip],i)=>({id:'ais-express-'+(i+1),theme,tag,prompt,answer,tip}));
let aisFlashSession=null,aisMissionSession=null;
function resetAISPlay(){aisFlashSession=null;aisMissionSession=null;}
function aisFlashDeck(theme){
 if(theme==='mix')return shuffle(AIS_PLAY_GROUPS.flatMap(g=>shuffle(AIS_EXPRESS_CARDS.filter(c=>c.theme===g.id)).slice(0,2)));
 return shuffle(AIS_EXPRESS_CARDS.filter(c=>c.theme===theme)).slice(0,6);
}
function startAISFlash(theme,cards=aisFlashDeck(theme)){aisFlashSession={theme,cards,index:0,revealed:false,known:[],saved:false};}
function renderAISFlash(params=new URLSearchParams()){
 const theme=['mix','admin','network','security'].includes(params.get('theme'))?params.get('theme'):'mix';
 if(!aisFlashSession||aisFlashSession.theme!==theme)startAISFlash(theme);
 const f=aisFlashSession,total=f.cards.length,c=f.cards[f.index];
 const links='<div class="play-flash-tabs" aria-label="Thème des cartes">'+[['mix','Mix AIS'],['admin','Systèmes'],['network','Réseau / HA'],['security','Cyber / continuité']].map(([t,label])=>routeLink('ais-flash?theme='+t,label,'btn '+(theme===t?'':'secondary'))).join('')+'</div>';
 if(f.index===total){
  const n=f.known.filter(Boolean).length,missed=f.cards.filter((_,i)=>!f.known[i]);
  if(!f.saved){f.saved=true;addActivity('flash',AIS_PLAY_FLASH,n,total);}
  main.innerHTML=routeLink('ais','← Missions AIS','btn ghost')+header('Cartes express AIS','Mémorise les notions techniques sans note QCM.')+links+
   '<section class="card play-flash-result"><div class="play-flash-result-icon">'+icon('check')+'</div><h2>Session terminée !</h2><div class="play-flash-score">'+n+' / '+total+'</div><p>'+n+' carte(s) connue(s) · '+missed.length+' à revoir.</p><p class="muted small">Autoévaluation enregistrée dans le parcours AIS, sans modifier la moyenne QCM.</p><div class="btn-row">'+(missed.length?'<button class="btn" id="ais-flash-retry">Revoir les cartes hésitantes</button>':'')+'<button class="btn secondary" id="ais-flash-new">Nouvelles cartes</button>'+routeLink('ais','Retour aux missions AIS','btn secondary')+'</div></section>';
  $('#ais-flash-new').onclick=()=>{startAISFlash(theme);renderAISFlash(params)};
  if(missed.length)$('#ais-flash-retry').onclick=()=>{startAISFlash(theme,shuffle(missed));renderAISFlash(params)};
  return;
 }
 const g=AIS_PLAY_GROUPS.find(g=>g.id===c.theme);
 main.innerHTML=routeLink('ais','← Missions AIS','btn ghost')+header('Cartes express AIS','Réponds mentalement, retourne la carte et évalue-toi.')+links+
 '<div class="play-flash-shell"><div class="quiz-head"><strong>Carte '+(f.index+1)+' / '+total+'</strong><span class="muted small">'+f.known.filter(Boolean).length+' mémorisée(s)</span></div>'+track(f.index,total)+
 '<div class="play-flash-card '+(c.theme==='security'?'cyber':'network')+(f.revealed?' revealed':'')+'"><div class="play-flash-tag">'+escapeHTML(g.short)+' · '+escapeHTML(c.tag)+'</div><p class="play-flash-prompt">'+escapeHTML(c.prompt)+'</p>'+(f.revealed?'<div class="play-flash-answer"><strong>'+escapeHTML(c.answer)+'</strong><p>'+escapeHTML(c.tip)+'</p></div>':'<div class="play-flash-hint">Essaie de te rappeler la réponse avant de retourner la carte.</div>')+'</div>'+
 (f.revealed?'<div class="play-flash-buttons"><button class="btn secondary" id="ais-flash-wrong">À revoir</button><button class="btn" id="ais-flash-known">Je savais ✓</button></div>':'<button class="btn play-flash-reveal" id="ais-flash-reveal">Retourner la carte ↻</button>')+'</div>';
 if(!f.revealed)$('#ais-flash-reveal').onclick=()=>{f.revealed=true;renderAISFlash(params)};
 else{
  const rate=known=>{if(f.index>=total)return;f.known[f.index]=known;f.index++;f.revealed=false;renderAISFlash(params)};
  $('#ais-flash-wrong').onclick=()=>rate(false);$('#ais-flash-known').onclick=()=>rate(true);
 }
}
function renderAISMission(){
 const e=aisDailyMission(),q=e.questions[0],total=q.rubric.length;
 if(!aisMissionSession||aisMissionSession.e.id!==e.id)aisMissionSession={e,answer:'',grade:false,marks:new Set(),saved:false};
 const w=aisMissionSession;
 main.innerHTML=routeLink('ais','← Missions AIS','btn ghost')+header('Mission pratique AIS','Résous le problème du jour : analyse, intervention, vérifications et documentation.')+
 '<section class="card ais-mission-work"><div class="guide-overline">'+escapeHTML(topicLabel(e.module))+'</div><h2>'+escapeHTML(e.title)+'</h2><div class="callout"><strong>Contexte</strong>'+escapeHTML(e.scenario)+'</div><p class="lab-task"><strong>'+escapeHTML(q.prompt)+'</strong></p>'+
 (!w.grade?'<label for="ais-mission-answer">Ta proposition d’intervention</label><textarea id="ais-mission-answer" rows="8" maxlength="12000" placeholder="Commence par les contrôles, puis propose une correction et une recette.">'+escapeHTML(w.answer)+'</textarea><div class="btn-row"><button class="btn" id="ais-mission-correction">Comparer au corrigé →</button></div><p class="auth-note">Le brouillon reste dans cet onglet ; seule l’autoévaluation est enregistrée.</p>':
 rubricMarkup(q,'ais-mission',w.marks,w.answer)+'<div class="callout"><strong>Conseil</strong>'+escapeHTML(e.tips)+'</div><div class="quiz-head"><strong id="ais-mission-score">'+noteFmt(w.marks.size,total)+'</strong><span class="badge">Autoévaluation</span></div><div class="btn-row"><button class="btn" id="ais-mission-save" '+(w.saved?'disabled':'')+'>'+(w.saved?'✓ Mission enregistrée':'Enregistrer ma mission')+'</button>'+routeLink('ais','Retour aux missions AIS','btn secondary')+'</div>')+'</section>';
 if(!w.grade){$('#ais-mission-answer').oninput=e=>w.answer=e.target.value;$('#ais-mission-correction').onclick=()=>{if(!w.answer.trim()&&!confirm('Afficher le corrigé sans réponse ?'))return;w.grade=true;renderAISMission()};}
 else{
  document.querySelectorAll('[data-mark]').forEach(c=>{c.disabled=w.saved;c.onchange=()=>{if(c.checked)w.marks.add(c.dataset.mark);else w.marks.delete(c.dataset.mark);$('#ais-mission-score').textContent=noteFmt(w.marks.size,total)}});
  $('#ais-mission-save').onclick=()=>{if(w.saved)return;w.saved=true;addActivity('writing',e.module,w.marks.size,total,{detail:e.id});renderAISMission()};
 }
}
