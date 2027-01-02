'use strict';
// Entraînements courts. Les XP sont des indicateurs de pratique du jour, pas une note au concours.
const PLAY_FOUNDATIONS=[
 {key:'network',topic:'tsic-bases-reseau',label:'Bases réseau',icon:'network',desc:'OSI · IP · sous-réseaux · ports',lessons:['osi','ipv4','transport','ipv6']},
 {key:'cyber',topic:'tsic-bases-cyber',label:'Bases cybersécurité',icon:'shield',desc:'Confidentialité · menaces · protections',lessons:['principles','vuln','firewall']}
];
const PLAY_DAILY='tsic-defi-jour', PLAY_FLASH='tsic-cartes-express';
const PLAY_TOPICS=[...PLAY_FOUNDATIONS.map(f=>f.topic),PLAY_DAILY,PLAY_FLASH];
const PLAY_LABELS=Object.fromEntries([...PLAY_FOUNDATIONS.map(f=>[f.topic,f.label]),[PLAY_DAILY,'Défi du jour'],[PLAY_FLASH,'Cartes express']]);
const isPlayQuizTopic=t=>t===PLAY_DAILY||PLAY_FOUNDATIONS.some(f=>f.topic===t);
const playQuizRoute=(topic)=>'quiz?topic='+topic+'&count='+(topic===PLAY_DAILY?6:5)+'&mode=learn&start=1';
function playHash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function playFoundationPool(focus){
 return QUESTIONS.filter(q=>focus.lessons.includes(q.lesson)&&q.level<=2);
}
function playBalanced(pool,lessonIds,count,seed=null){
 const order=a=>seed===null?shuffle(a):a.slice().sort((x,y)=>playHash(seed+'|'+(x.id||x))-playHash(seed+'|'+(y.id||y)));
 const groups=order(lessonIds).map(id=>order(pool.filter(q=>q.lesson===id)));
 const out=[];
 while(out.length<count&&groups.some(g=>g.length)){for(const g of groups){if(g.length&&out.length<count)out.push(g.shift());}}
 return order(out);
}
function playDailyQuestions(date=dayKey()){
 const a=PLAY_FOUNDATIONS.flatMap(f=>{const pool=playFoundationPool(f),seed=date+'|'+f.key;return rewardDailyPick(pool,3,state,date,seed,()=>playBalanced(pool,f.lessons,3,seed));});
 return a.sort((x,y)=>playHash(date+'|mix|'+x.id)-playHash(date+'|mix|'+y.id));
}
function playQuestionPool(topic){
 if(topic===PLAY_DAILY)return playDailyQuestions();
 const f=PLAY_FOUNDATIONS.find(f=>f.topic===topic);return f?playFoundationPool(f):[];
}
function playSelect(topic,pool,count){
 if(topic===PLAY_DAILY)return shuffle(pool).slice(0,Math.min(6,count));
 const f=PLAY_FOUNDATIONS.find(f=>f.topic===topic);return f?rewardMiniPick(pool,count,()=>playBalanced(pool,f.lessons,count)):shuffle(pool).slice(0,count);
}
function playDailyStats(st=state,date=dayKey()){
 const today=st.history.filter(r=>!isAISTopic(r.topic)&&dayKey(new Date(r.date))===date);
 const quizzes=today.filter(r=>quizModes.includes(modeOf(r)));
 const correct=new Set(quizzes.flatMap(r=>(r.items||[]).filter(a=>a.correct).map(a=>a.qid)));
 const lessons=new Set(today.filter(r=>modeOf(r)==='lesson'&&r.detail).map(r=>r.detail));
 const writing=new Set(today.filter(r=>modeOf(r)==='writing'&&r.detail).map(r=>r.detail));
 const flash=today.some(r=>modeOf(r)==='flash');
 const challenge=quizzes.filter(r=>r.topic===PLAY_DAILY).sort((a,b)=>Date.parse(b.date)-Date.parse(a.date))[0]||null;
 const xp=xpLevel(st,false,date).today;
 return {xp,challenge,flash,lessons:lessons.size,correct:correct.size};
}
function playDays(st=state,date=dayKey(),ais=false){
 const days=[...new Set(st.history.filter(r=>!isXPRow(r)&&isAISTopic(r.topic)===ais&&Number.isFinite(Date.parse(r.date))).map(r=>dayKey(new Date(r.date))))].sort();
 const number=d=>Math.round(Date.parse(d+'T00:00:00Z')/86400000);
 let longest=0,run=0,last=null;for(const d of days){const x=number(d);run=x===last+1?run+1:1;longest=Math.max(longest,run);last=x;}
 let streak=0;const set=new Set(days.map(number)),now=number(date);let n=set.has(now)?now:now-1;while(set.has(n)){streak++;n--;}
 return {streak,longest};
}
function playAchievements(st=state){
 const q=quizHistory(st), days=playDays(st), has=f=>f.lessons.every(id=>st.lessons.includes(id));
 return [
  {label:'Premiers pas',desc:'Terminer un QCM',earned:q.length>0,icon:'quiz'},
  {label:'Les bases réseau',desc:'Étudier les 4 cours réseau',earned:has(PLAY_FOUNDATIONS[0]),icon:'network'},
  {label:'Les bases cyber',desc:'Étudier les 3 cours cyber',earned:has(PLAY_FOUNDATIONS[1]),icon:'shield'},
  {label:'Défi relevé',desc:'Réussir au moins 5/6 au défi du jour',earned:q.some(r=>r.topic===PLAY_DAILY&&r.total===6&&r.score>=5),icon:'check'},
  {label:'La régularité',desc:'3 jours de pratique consécutifs',earned:days.longest>=3,icon:'calendar'},
  {label:'Mise en pratique',desc:'Enregistrer un cas pratique corrigé',earned:st.history.some(r=>modeOf(r)==='writing'&&!isAISTopic(r.topic)&&r.detail&&!r.detail.startsWith('tsic-qrc-')),icon:'case'}
 ];
}
function playFoundationCard(f){
 const done=f.lessons.filter(id=>state.lessons.includes(id)).length, next=f.lessons.find(id=>!state.lessons.includes(id))||f.lessons[0];
 return '<article class="play-foundation '+f.key+'"><div class="play-foundation-icon">'+icon(f.icon)+'</div><h2>'+escapeHTML(f.label)+'</h2><p>'+escapeHTML(f.desc)+'</p><div class="play-foundation-progress"><span>'+done+'/'+f.lessons.length+' cours étudiés</span>'+track(done,f.lessons.length)+'</div><div class="play-foundation-actions">'+routeLink('lesson/'+next,done===f.lessons.length?'Revoir les cours':done?'Reprendre les cours':'Commencer les cours','btn secondary')+routeLink(playQuizRoute(f.topic),'Mini-QCM · 5 questions','btn play-mini')+'</div></article>';
}
function renderPlayHome(){
 const d=playDailyStats(),days=playDays(),n=guideNext(),g=guideTotals();
 main.innerHTML='<div class="home-simple"><div class="play-welcome"><div><h1>Préparer le <span>concours TSIC</span></h1></div>'+compactStreak(days)+'</div>'+
 xpLevelCard(false,state,true)+
 '<section class="home-next"><div class="home-next-label">'+icon('arrow')+' Ta prochaine étape</div><h2>'+escapeHTML(n.title)+'</h2><p>'+escapeHTML(n.stage?n.stage.title+' · '+n.kind:n.kind)+'</p><div class="home-next-footer">'+routeLink(n.route,g.done||quizHistory().length?escapeHTML(n.cta)+' →':'Commencer mon parcours →')+routeLink('plan',icon('calendar')+' Mon planning','btn secondary')+routeLink('tsic','Voir mon parcours','inline-link')+'</div></section>'+
 homeQuickRevisions(d,false)+
 '<div class="play-section-head"><h2>Réviser les bases</h2></div><div class="home-bases">'+PLAY_FOUNDATIONS.map(f=>'<a class="quick home-base '+f.key+'" href="#tsic-bases?theme='+f.key+'"><span class="home-base-icon">'+icon(f.icon)+'</span><div><strong>'+escapeHTML(f.key==='network'?'Réseau':'Cybersécurité')+'</strong><small>'+escapeHTML(f.desc)+'</small></div><span class="guide-arrow" aria-hidden="true">→</span></a>').join('')+'</div>'+
 '</div>';
}

// Cartes originales, formulées pour être utilisées sans choix proposés.
const EXPRESS_CARDS=[
 ['network','OSI','À quelle couche OSI le routage IP s’effectue-t-il ?','Couche 3 : réseau.','Le routage choisit un chemin entre réseaux IP.'],
 ['network','OSI','Quel est le nom de l’unité de données Ethernet ?','Une trame.','Ethernet travaille à la couche liaison.'],
 ['network','TCP et UDP','Quelle est la grande différence entre TCP et UDP ?','TCP établit une connexion et assure une livraison fiable et ordonnée ; UDP n’offre pas ces garanties.','UDP est utile lorsqu’un faible délai ou une faible surcharge est recherché.'],
 ['network','ARP','À quoi sert ARP ?','À résoudre une adresse IPv4 en adresse MAC sur le lien local.','ARP ne résout pas les noms DNS.'],
 ['network','DNS','À quoi sert DNS ?','À résoudre des noms de domaine et à fournir d’autres enregistrements (A, AAAA, MX…).','DNS utilise généralement UDP/TCP 53.'],
 ['network','DHCP','Quels sont les quatre messages DHCPv4 de l’obtention initiale d’un bail ?','Discover, Offer, Request, Acknowledge.','Mémo : DORA. Ports UDP 67/68.'],
 ['network','Adressage','Combien d’hôtes utilisables dans un sous-réseau IPv4 /24 classique ?','254.','256 adresses, moins l’adresse réseau et la diffusion.'],
 ['network','Port','Quel port TCP utilise normalement HTTPS ?','443.','HTTPS protège HTTP à l’aide de TLS.'],
 ['network','Port','Quel port TCP utilise normalement SSH ?','22.','SSH sécurise l’administration distante.'],
 ['network','VLAN','Quel est le rôle d’un VLAN ?','Créer un domaine de diffusion de couche 2 distinct.','Un routage et un filtrage sont requis pour contrôler les échanges entre VLAN.'],
 ['network','Routage','Quel est le rôle d’une passerelle par défaut ?','Permettre au poste de joindre les réseaux distants.','Elle doit normalement être joignable sur le réseau local.'],
 ['network','TTL','À quoi sert le TTL IPv4 ?','À limiter le nombre de sauts d’un paquet pour éviter les boucles indéfinies.','Chaque routeur le décrémente.'],
 ['cyber','CIA / DIC','Que signifient CIA et DIC en cybersécurité ?','CIA : Confidentiality, Integrity, Availability (anglais). DIC : Disponibilité, Intégrité, Confidentialité (français).','Même triade : D = service accessible (panne), I = donnée intacte (falsification), C = accès réservé aux personnes autorisées (fuite).'],
 ['cyber','Authentification','Distingue authentification et autorisation.','Authentification : vérifier une identité. Autorisation : déterminer les actions permises.','Prouver qui tu es ne donne pas tous les droits.'],
 ['cyber','MFA','Pourquoi utiliser une authentification multifacteur ?','Pour exiger des preuves de catégories différentes, rendant le vol d’un mot de passe seul insuffisant.','Par exemple secret connu et dispositif détenu.'],
 ['cyber','Risque','Distingue menace et vulnérabilité.','Une menace peut causer un dommage ; une vulnérabilité est une faiblesse susceptible d’être exploitée.','Le risque dépend du contexte, de la probabilité et de l’impact.'],
 ['cyber','Filtrage','Quel est le rôle d’un pare-feu ?','Contrôler les flux selon une politique d’autorisation ou de refus.','Le NAT ne remplace pas un pare-feu.'],
 ['cyber','IDS / IPS','Quelle est la différence entre un IDS et un IPS ?','IDS : détecte et alerte ; IPS : détecte et peut bloquer selon les règles.','Les deux demandent réglages, supervision et analyse des alertes.'],
 ['cyber','Chiffrement','Quel objectif principal poursuit le chiffrement ?','La confidentialité des données.','Selon le mécanisme utilisé, intégrité et authenticité peuvent aussi être assurées.'],
 ['cyber','Hachage','Un hachage sert-il à déchiffrer des données ?','Non. Il calcule une empreinte ; ce n’est pas un chiffrement réversible.','Comparer les empreintes peut aider à vérifier l’intégrité.'],
 ['cyber','Moindre privilège','Quel est le principe du moindre privilège ?','Accorder uniquement les droits nécessaires à la mission.','Réexaminer et retirer les droits devenus inutiles.'],
 ['cyber','Antimalware','Une alerte de malware disparaît après quarantaine. Le poste est-il forcément sain ?','Non : il faut vérifier l’étendue, les traces et le résultat de la remédiation.','Le retour en service doit être validé.'],
 ['cyber','Hameçonnage','Que faire face à un courriel inattendu demandant un mot de passe ?','Ne pas ouvrir le lien, vérifier via un canal connu et signaler selon la procédure.','Un service légitime ne doit pas demander de communiquer ton mot de passe.'],
 ['cyber','Sauvegarde','Pourquoi conserver une sauvegarde isolée ?','Pour réduire le risque qu’un incident ou ransomware compromette aussi la copie.','Tester régulièrement la restauration.']
].map(([theme,tag,prompt,answer,tip],i)=>({id:'express-'+(i+1),theme,tag,prompt,answer,tip}));
let flashTrainingSession=null;
function resetFlashTraining(){flashTrainingSession=null;}
function flashDeckFor(theme){
 if(theme==='mix')return shuffle(['network','cyber'].flatMap(t=>shuffle(EXPRESS_CARDS.filter(c=>c.theme===t)).slice(0,3)));
 return shuffle(EXPRESS_CARDS.filter(c=>c.theme===theme)).slice(0,6);
}
function startFlashTraining(theme,cards=flashDeckFor(theme)){
 flashTrainingSession={theme,cards,index:0,revealed:false,known:[],saved:false};
}
function renderFlashTraining(params=new URLSearchParams()){
 const theme=['mix','network','cyber'].includes(params.get('theme'))?params.get('theme'):'mix';
 if(!flashTrainingSession||flashTrainingSession.theme!==theme)startFlashTraining(theme);
 const f=flashTrainingSession, total=f.cards.length, c=f.cards[f.index];
 const links='<div class="play-flash-tabs" aria-label="Thème des cartes">'+[['mix','Mix réseau / cyber'],['network','Réseau'],['cyber','Cybersécurité']].map(([t,label])=>routeLink('flash-training?theme='+t,label,'btn '+(theme===t?'':'secondary'))).join('')+'</div>';
 if(f.index===total){
  const n=f.known.filter(Boolean).length, missed=f.cards.filter((_,i)=>!f.known[i]);
  if(!f.saved){f.saved=true;addActivity('flash',PLAY_FLASH,n,total);}
  main.innerHTML=routeLink('home','← Accueil des missions','btn ghost')+header('Cartes express','Un entraînement de mémoire sans note QCM.')+links+
   '<section class="card play-flash-result"><div class="play-flash-result-icon">'+icon('check')+'</div><h2>Session terminée !</h2><div class="play-flash-score">'+n+' / '+total+'</div><p>'+n+' carte(s) connue(s) · '+missed.length+' à revoir.</p><p class="muted small">Autoévaluation enregistrée, sans incidence sur ta moyenne QCM.</p><div class="btn-row">'+(missed.length?'<button class="btn" id="flash-training-retry">Revoir les cartes hésitantes</button>':'')+'<button class="btn secondary" id="flash-training-new">Nouvelles cartes</button>'+routeLink('home','Retour à l’accueil','btn secondary')+'</div></section>';
  $('#flash-training-new').onclick=()=>{startFlashTraining(theme);renderFlashTraining(params)};
  if(missed.length)$('#flash-training-retry').onclick=()=>{startFlashTraining(theme,shuffle(missed));renderFlashTraining(params)};
  return;
 }
 main.innerHTML=routeLink('home','← Accueil des missions','btn ghost')+header('Cartes express','Réponds mentalement, retourne la carte et évalue-toi.')+links+
  '<div class="play-flash-shell"><div class="quiz-head"><strong>Carte '+(f.index+1)+' / '+total+'</strong><span class="muted small">'+f.known.filter(Boolean).length+' mémorisée(s)</span></div>'+track(f.index,total)+
  '<div class="play-flash-card '+c.theme+(f.revealed?' revealed':'')+'"><div class="play-flash-tag">'+(c.theme==='network'?'Réseau':'Cyber')+' · '+escapeHTML(c.tag)+'</div><p class="play-flash-prompt">'+escapeHTML(c.prompt)+'</p>'+(f.revealed?'<div class="play-flash-answer"><strong>'+escapeHTML(c.answer)+'</strong><p>'+escapeHTML(c.tip)+'</p></div>':'<div class="play-flash-hint">Essaie de te rappeler la réponse avant de retourner la carte.</div>')+'</div>'+
  (f.revealed?'<div class="play-flash-buttons"><button class="btn secondary" id="flash-training-wrong">À revoir</button><button class="btn" id="flash-training-known">Je savais ✓</button></div>':'<button class="btn play-flash-reveal" id="flash-training-reveal">Retourner la carte ↻</button>')+'</div>';
 if(!f.revealed)$('#flash-training-reveal').onclick=()=>{f.revealed=true;renderFlashTraining(params)};
 else{
  const rate=known=>{if(f.index>=total)return;f.known[f.index]=known;f.index++;f.revealed=false;renderFlashTraining(params)};
  $('#flash-training-wrong').onclick=()=>rate(false);$('#flash-training-known').onclick=()=>rate(true);
 }
}
