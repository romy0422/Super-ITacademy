'use strict';
const $=s=>document.querySelector(s), main=$('#main');
const KEY='netsec-academie-v1',THEME_KEY='super-itacademy-theme-v2';
const defaults=()=>({lessons:[],ports:[],history:[],mistakes:[],dark:true});
let state=defaults();try{state.dark=localStorage.getItem(THEME_KEY)!=='light';}catch{}
for(const k of ['lessons','ports','history','mistakes'])if(!Array.isArray(state[k]))state[k]=[];
function save(){
 if(window.NetSecAuth?.isMember()) window.NetSecAuth.save(state);
 updateSide();
}
function loadGuest(){
 let s=defaults();try{const local=JSON.parse(localStorage.getItem(KEY));if(local&&typeof local==='object')s={...s,...local}}catch{}
 for(const k of ['lessons','ports','history','mistakes'])if(!Array.isArray(s[k]))s[k]=[];
 return s;
}
function applyCloudState(data,refresh=true){
 const dark=state.dark;state={...defaults(),...data,dark};updateSide();
 if(refresh){const page=(location.hash.slice(1)||'home').split(/[/?]/)[0];if(['home','module','lesson','reference','progress','plan','tsic','tsic-theme','tsic-programme','qrc','ais','ais-progress','flash-training','ais-flash','ais-mission','tsic-training','tsic-resources','tsic-bases','ais-training','ais-resources'].includes(page))render();}
}
const icons={terminal:'›_',clock:'◷',calendar:'▦',pen:'✎',exam:'◷',home:'⌂',network:'⎇',ports:'⇄',server:'▤',shield:'◇',quiz:'✓',cards:'▱',calc:'▦',case:'▣',progress:'▥',profile:'♙',book:'▤',arrow:'→',check:'✓'};
const icon=(n)=>'<span class="glyph" aria-hidden="true">'+(icons[n]||'•')+'</span>';
const totalLessons=MODULES.reduce((n,m)=>n+m.lessons.length,0);
const lessonCount=m=>m.lessons.filter(l=>state.lessons.includes(l[0])).length;
const pct=(n,d)=>d?Math.round(n/d*100):0;
const track=(n,d)=>'<div class="track" role="progressbar" aria-valuenow="'+pct(n,d)+'" aria-valuemin="0" aria-valuemax="100"><span style="width:'+pct(n,d)+'%"></span></div>';
const routeLink=(route,txt,style='btn')=>'<a class="'+style+'" href="#'+route+'">'+txt+'</a>';
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const shuffle=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
const nav=[['tsic-training','Entraînement TSIC','quiz'],['tsic-resources','Cours et outils TSIC','book'],['tsic-bases','Bases TSIC','network'],['ais-training','Entraînement AIS','quiz'],['ais-resources','Cours et ressources AIS','book'],['home','Accueil TSIC','home'],['flash-training','Cartes express','cards'],['tsic','Mon parcours TSIC','network'],['plan','Mon planning TSIC','calendar'],['progress','Ma progression TSIC','progress'],['quiz','QCM','quiz'],['qrc','Réponses courtes (QRC)','pen'],['writing','Mises en situation','case'],['exam','Concours blancs','exam'],['annals','Annales officielles','book'],['tsic-programme','Programme officiel TSIC','book'],['module/nomenclature','Approfondissements TSIC','book'],['module/network','Cours réseaux','network'],['module/ports','Cours ports et protocoles','ports'],['module/system','Cours systèmes','server'],['module/security','Cours cybersécurité','shield'],['reference','Fiche des ports','ports'],['flash','Cartes mémoire','cards'],['calc','Calculateur IP','calc'],['commands','Atelier commandes','terminal'],['diagnostics','Diagnostics réseau','network'],['cases','Tous les cas corrigés','case'],...AIS_NAV,['account','Mon compte','profile'],['admin','Administration','shield']];
function updateSide(){
 document.body.classList.toggle('dark',!!state.dark);
 const theme=$('#theme');theme.textContent=state.dark?'☀ Mode jour':'☾ Mode nuit';
 theme.setAttribute('aria-label',state.dark?'Activer le mode jour':'Activer le mode nuit');
 document.querySelector('meta[name="theme-color"]')?.setAttribute('content',state.dark?'#081223':'#e2eaf0');
}
function renderNav(r){
 const practice=['flash-training','quiz','qrc','writing','exam','annals','flash','commands','diagnostics','cases'];
 const aisPractice=['ais-mission','ais-flash','ais-quiz','ais-qrc','ais-cases','ais-diagnostics','ais-jury','ais-exam'];
 const selected=r.startsWith('lesson/')||r.startsWith('tsic-theme/')||r==='plan'?'tsic':
  r.startsWith('module/')||['tsic-bases','reference','calc','tsic-programme'].includes(r)?'tsic-resources':
  practice.includes(r)?'tsic-training':aisPractice.includes(r)?'ais-training':
  ['ais-architecture','ais-dhcp','ais-haproxy'].includes(r)?'ais-resources':r;
 const link=(path,label)=>{const n=nav.find(x=>x[0]===path);return n?'<a class="nav-link '+(selected===path?'active':'')+'" '+(selected===path?'aria-current="'+(r===path?'page':'location')+'"':'')+' href="#'+path+'">'+icon(n[2])+escapeHTML(label||n[1])+'</a>':'';};
 $('#navigation').innerHTML='<div class="nav-label tools-label">CONCOURS TSIC</div>'+link('home','Accueil')+link('tsic','Mon parcours')+link('tsic-training','Entraînement')+link('tsic-resources','Cours et outils')+link('progress','Ma progression')+
 '<div class="nav-label tools-label">TITRE PROFESSIONNEL AIS</div>'+link('ais','Parcours AIS')+link('ais-training','Entraînement')+link('ais-resources','Cours et ressources')+link('ais-progress','Ma progression')+
 '<div class="nav-label tools-label">MON ESPACE</div>'+link('account')+(window.NetSecAuth?.isAdmin()?link('admin'):'');
}
function header(title,desc,buttons=''){return '<div class="page-head"><div><h1>'+title+'</h1><p>'+desc+'</p></div>'+(buttons?'<div class="btn-row">'+buttons+'</div>':'')+'</div>'}
function moduleCard(m){const count=lessonCount(m);return '<a class="module-card '+m.color+'" href="#module/'+m.id+'"><div class="module-top"><div class="module-icon">'+icon(m.icon)+'</div><span class="badge">'+m.lessons.length+' cours</span></div><h3>'+m.title+'</h3><p>'+m.sub+'</p>'+track(count,m.lessons.length)+'<div class="meta"><span>'+count+'/'+m.lessons.length+' terminés</span><strong>Explorer →</strong></div></a>'}
function stat(label,value,ic){return '<div class="stat"><div class="stat-icon">'+icon(ic)+'</div><div><strong>'+value+'</strong><small>'+label+'</small></div></div>'}
function renderHome(){renderGuideHome();}
function findLesson(id){for(const m of MODULES){const l=m.lessons.find(x=>x[0]===id);if(l)return[m,l]}return null}
function renderModule(id){if(id===NOM_MODULE){renderNomenclature();return;}const m=MODULES.find(m=>m.id===id);if(!m){go('home');return}
 main.innerHTML=header(m.title,m.sub,routeLink('quiz?topic='+m.id,'Tester mes connaissances →'))+
 '<div class="card"><div class="quiz-head"><strong>Progression du parcours</strong><small>'+lessonCount(m)+'/'+m.lessons.length+' cours</small></div>'+track(lessonCount(m),m.lessons.length)+'</div><div class="lesson-list">'+m.lessons.map((l,i)=>'<a class="lesson-row" href="#lesson/'+l[0]+'"><span class="lesson-num '+(state.lessons.includes(l[0])?'done':'')+'">'+(state.lessons.includes(l[0])?'✓':String(i+1).padStart(2,'0'))+'</span><div class="grow"><h3>'+l[1]+'</h3><small>'+l[2]+'</small></div><span class="badge">'+l[3]+'</span><span class="arrow">→</span></a>').join('')+'</div>'+
 (id==='ports'?'<div class="section-title"><h2>Outils de mémorisation</h2></div><div class="btn-row">'+routeLink('reference','Voir les 30 ports')+routeLink('flash','Cartes mémoire','btn secondary')+'</div>':'');
}
function renderLesson(id){const found=findLesson(id);if(!found){go('home');return}
 const [m,l]=found,idx=m.lessons.indexOf(l),done=state.lessons.includes(id),stage=tsicStageForLesson(id);
 const sequence=stage?(stage.core.includes(id)?stage.core:stage.extra):m.lessons.map(l=>l[0]),at=sequence.indexOf(id),next=sequence[at+1];
 const back=stage?tsicStageRoute(stage):'module/'+m.id;
 const hasOwnWriting=m.id===NOM_MODULE||IR_COMPLEMENTS.some(c=>c.id===id);
 const practice=hasOwnWriting?routeLink('qrc?lesson='+id,'QRC du cours','btn secondary')+routeLink('writing?lesson='+id,'Mise en situation','btn secondary'):(stage?routeLink(tsicStageExercise(stage,true),'QRC du thème','btn secondary')+routeLink(tsicStageExercise(stage,false),'Cas pratique du thème','btn secondary'):'');
 main.innerHTML='<div class="reading">'+routeLink(back,stage?'← Thème '+stage.number+' · '+escapeHTML(stage.title):'← '+escapeHTML(m.title),'btn ghost')+'<div class="page-head"><div><div class="eyebrow">'+l[3]+' · '+l[2]+'</div><h1>'+l[1]+'</h1><p>'+(stage?(stage.core.includes(id)?'Cours essentiel':'Approfondissement')+' '+(at+1)+' sur '+sequence.length:'Cours '+(idx+1)+' sur '+m.lessons.length)+'</p></div></div><article class="card">'+l[4].map(([t,d])=>'<section><h2>'+t+'</h2><p>'+d+'</p></section>').join('')+'<div class="callout"><strong>À retenir pour le concours</strong>'+l[5]+'</div></article><div class="card guide-after-course"><h2>Et maintenant ?</h2><p class="muted small">Valide ta lecture, puis vérifie tes connaissances avant de poursuivre.</p><div class="btn-row"><button id="complete" class="btn '+(done?'secondary':'')+'">'+(done?'✓ Cours terminé — annuler':'Marquer comme terminé ✓')+'</button>'+routeLink('quiz?lesson='+id,'QCM du cours',done?'btn':'btn secondary')+practice+'</div><div class="btn-row">'+(next?routeLink('lesson/'+next,'Cours suivant →','btn secondary'):'')+routeLink(back,stage?'Retour au thème':'Retour au parcours','btn secondary')+'</div></div></div>';
 $('#complete').onclick=()=>{state.lessons=done?state.lessons.filter(x=>x!==id):[...state.lessons,id];if(!done)addActivity('lesson',m.id,1,1,{detail:id},false);save();renderLesson(id)};
}
let portSearch='',portCat='all',portFilter='all';
function renderReference(){
 const cats=[...new Set(PORTS.map(p=>p[3]))];
 main.innerHTML=header('Fiche des 30 ports','Recherche un service ou un port, puis coche ceux que tu maîtrises.',routeLink('flash','Cartes mémoire →'))+
 '<div class="card"><div class="quiz-head"><strong>Ports maîtrisés</strong><small id="port-count"></small></div><div id="port-track"></div></div><div class="filters"><input id="port-search" class="search" placeholder="Rechercher : SSH, 993, DNS…" aria-label="Rechercher un port"><select id="port-cat" aria-label="Catégorie"><option value="all">Toutes les catégories</option>'+cats.map(c=>'<option>'+c+'</option>').join('')+'</select><select id="port-filter" aria-label="Maîtrise"><option value="all">Tous les ports</option><option value="todo">À revoir</option><option value="done">Maîtrisés</option></select></div><div class="table-wrap"><table><thead><tr><th>Port</th><th>Service</th><th>Transport</th><th>Utilité</th><th>Maîtrisé</th></tr></thead><tbody id="port-body"></tbody></table></div><div class="callout"><strong>Piège fréquent</strong>ICMP, ARP, STP, OSPF et VRRP n’utilisent pas de ports TCP ou UDP. Les ports de cette fiche sont les valeurs standards ou usuelles, et peuvent être reconfigurés.</div>';
 $('#port-search').value=portSearch;$('#port-cat').value=portCat;$('#port-filter').value=portFilter;
 $('#port-search').oninput=e=>{portSearch=e.target.value;drawPorts()};
 $('#port-cat').onchange=e=>{portCat=e.target.value;drawPorts()};
 $('#port-filter').onchange=e=>{portFilter=e.target.value;drawPorts()};drawPorts();
}
function togglePort(n){state.ports=state.ports.includes(n)?state.ports.filter(x=>x!==n):[...state.ports,n];save()}
function drawPorts(){const filtered=PORTS.filter(p=>(portCat==='all'||p[3]===portCat)&&(portFilter==='all'||(portFilter==='done')===state.ports.includes(p[0]))&&norm(p.join(' ')).includes(norm(portSearch)));$('#port-count').textContent=state.ports.length+'/'+PORTS.length;$('#port-track').innerHTML=track(state.ports.length,PORTS.length);$('#port-body').innerHTML=filtered.length?filtered.map(p=>'<tr><td class="port-number">'+p[0]+'</td><td><strong>'+p[1]+'</strong><br><small>'+p[3]+'</small></td><td>'+p[2]+'</td><td>'+p[4]+'</td><td><button class="toggle '+(state.ports.includes(p[0])?'on':'')+'" aria-label="Marquer '+p[1]+' '+(state.ports.includes(p[0])?'à revoir':'maîtrisé')+'" aria-pressed="'+state.ports.includes(p[0])+'" data-port="'+p[0]+'">'+(state.ports.includes(p[0])?'✓':'○')+'</button></td></tr>').join(''):'<tr><td colspan="5"><div class="empty">Aucun port trouvé.</div></td></tr>';document.querySelectorAll('[data-port]').forEach(b=>b.onclick=()=>{togglePort(Number(b.dataset.port));drawPorts()})}
let flashDeck=[],flashIdx=0,flashBack=false,flashReverse=false,flashOnly=false;
function newDeck(){flashDeck=shuffle(PORTS.filter(p=>!flashOnly||!state.ports.includes(p[0])));flashIdx=0;flashBack=false}
function renderFlash(){if(!flashDeck.length&&!flashOnly)newDeck();const p=flashDeck[flashIdx];main.innerHTML=header('Cartes mémoire','Teste-toi sans voir la réponse. Retourne la carte pour vérifier.')+'<div class="card flash"><div class="filters"><label><input id="reverse" type="checkbox" '+(flashReverse?'checked':'')+'> Service → port</label><label><input id="only" type="checkbox" '+(flashOnly?'checked':'')+'> Ports à revoir uniquement</label></div>'+(p?'<div class="quiz-head"><small>Carte '+(flashIdx+1)+'/'+flashDeck.length+'</small><small>'+state.ports.length+'/30 maîtrisés</small></div>'+track(flashIdx+1,flashDeck.length)+'<button class="flash-face" style="width:100%;color:inherit" id="flip" aria-label="Retourner la carte"><small>'+(flashBack?'RÉPONSE':flashReverse?'QUEL PORT ?':'QUEL SERVICE ?')+'</small><strong>'+(flashBack?(flashReverse?p[0]+' '+p[2]:p[1]):(flashReverse?p[1]:p[0]))+'</strong><span>'+(flashBack?p[4]:'Cliquer pour retourner la carte')+'</span></button><div class="btn-row"><button class="btn secondary" id="prev" '+(flashIdx===0?'disabled':'')+'>← Précédente</button><button class="btn" id="known" '+(!flashBack?'disabled':'')+'>✓ Je connais</button><button class="btn secondary" id="next">À revoir / suivante →</button></div>':'<div class="empty">Tous les ports sont maîtrisés ! Désactive le filtre pour les revoir.</div>')+'<button id="shuffle" class="btn ghost">Mélanger les cartes</button></div>';
 $('#reverse').onchange=e=>{flashReverse=e.target.checked;flashBack=false;renderFlash()};
 $('#only').onchange=e=>{flashOnly=e.target.checked;newDeck();renderFlash()};
 $('#shuffle').onclick=()=>{newDeck();renderFlash()};
 if(p){$('#flip').onclick=()=>{flashBack=!flashBack;renderFlash()};$('#prev').onclick=()=>{if(flashIdx>0)flashIdx--;flashBack=false;renderFlash()};$('#next').onclick=()=>{if(flashBack&&state.ports.includes(p[0]))togglePort(p[0]);advanceFlash()};$('#known').onclick=()=>{if(!state.ports.includes(p[0]))togglePort(p[0]);if(flashOnly){flashDeck.splice(flashIdx,1);if(flashIdx>=flashDeck.length)flashIdx=0;flashBack=false;renderFlash()}else advanceFlash()}}
}
function advanceFlash(){flashIdx=(flashIdx+1)%flashDeck.length;flashBack=false;renderFlash()}
let quiz=null;
function calculateSubnet(ip,p){const oct=ip.trim().split('.');if(oct.length!==4||oct.some(x=>!/^\d{1,3}$/.test(x)||Number(x)>255)||!Number.isInteger(p)||p<0||p>32)return null;const n=oct.reduce((a,b)=>a*256+Number(b),0),size=2**(32-p),base=Math.floor(n/size)*size,end=base+size-1;const fmt=x=>[24,16,8,0].map(s=>Math.floor(x/2**s)%256).join('.');return{network:fmt(base),mask:fmt(2**32-size),broadcast:p<=30?fmt(end):'Aucun (cas /31 ou /32)',first:fmt(p<=30?base+1:base),last:fmt(p<=30?end-1:end),total:size,hosts:p<=30?size-2:size}}
function renderCalc(){main.innerHTML=header('Calculateur IPv4','Visualise le réseau, le masque, le broadcast et la plage d’hôtes.')+'<div class="card" style="max-width:780px"><form id="calc-form"><div class="filters"><label style="flex:1">Adresse IPv4<input id="ip" style="display:block;width:100%" value="192.168.10.70" inputmode="decimal" required></label><label>Préfixe CIDR<select id="prefix" style="display:block;width:115px">'+Array.from({length:33},(_,i)=>'<option value="'+i+'" '+(i===26?'selected':'')+'>/'+i+'</option>').join('')+'</select></label><button class="btn" style="align-self:end">Calculer</button></div></form><div id="calc-output" aria-live="polite"></div><div class="callout"><strong>Méthode</strong>Nombre total = 2^(32 − préfixe). Pour les sous-réseaux classiques de /0 à /30, retirer 2 adresses : réseau et broadcast. /31 est un cas point-à-point et /32 une adresse unique.</div></div><div class="card" style="max-width:780px"><h2>Préfixes à connaître</h2><div class="table-wrap" style="margin-top:12px"><table><thead><tr><th>CIDR</th><th>Masque</th><th>Hôtes utilisables</th></tr></thead><tbody>'+[23,24,25,26,27,28,29,30].map(p=>{const s=calculateSubnet('0.0.0.0',p);return '<tr><td>/'+p+'</td><td>'+s.mask+'</td><td>'+s.hosts+'</td></tr>'}).join('')+'</tbody></table></div></div>';
 function run(){const p=Number($('#prefix').value),s=calculateSubnet($('#ip').value,p);$('#calc-output').innerHTML=s?'<div class="calc-grid">'+[['Adresse réseau',s.network],['Masque',s.mask],['Broadcast',s.broadcast],['Nombre total',s.total.toLocaleString('fr-FR')],['Premier hôte',s.first],['Dernier hôte',s.last],['Hôtes utilisables',s.hosts.toLocaleString('fr-FR')],['Taille du bloc',s.total.toLocaleString('fr-FR')]].map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('')+'</div>':'<p class="wrong-text">Adresse IPv4 invalide. Saisis quatre nombres entre 0 et 255.</p>'}
 $('#calc-form').onsubmit=e=>{e.preventDefault();run()};run();
}
function renderCases(){main.innerHTML=header('Cas pratiques','Lis chaque scénario, formule ta réponse puis compare-la à la correction.')+CASES.map((c,i)=>'<article class="card case"><div class="quiz-head"><span class="badge">'+MODULES.find(m=>m.id===c.module).title+'</span><small>Cas '+(i+1)+'</small></div><h2>'+c.title+'</h2><p style="margin:10px 0">'+c.scenario+'</p><strong>'+c.question+'</strong>'+(c.nomLesson?'<div class="btn-row">'+routeLink('writing?lesson='+c.nomLesson,'Rédiger et enregistrer ma réponse','btn secondary')+'</div>':'')+'<details><summary>Afficher le corrigé</summary><div class="callout"><strong>Réponse attendue</strong>'+c.answer+'</div>'+(c.steps.length?'<ol>'+c.steps.map(s=>'<li>'+s+'</li>').join('')+'</ol>':'')+'</details></article>').join('')}
function renderProgress(){
 const all=state.history.filter(r=>!isXPRow(r)&&!isAISTopic(r.topic)), h=quizHistory();
 main.innerHTML=header('Ma progression TSIC','Tes résultats sont associés à ton compte. Consulte son statut de synchronisation.',routeLink('account','Mon compte','btn secondary'))+xpLevelCard(false,state,true)+'<div class="btn-row progress-planning">'+routeLink('plan','Mon planning TSIC','btn secondary')+'</div>'+
 '<div class="dashboard-stats">'+stat('Cours terminés',state.lessons.length+'/'+totalLessons,'book')+stat('Ports maîtrisés',state.ports.length+'/30','ports')+stat('Erreurs à revoir',state.mistakes.filter(x=>!x.startsWith('ais-q-')).length,'quiz')+'</div>'+quizSummaryHTML(false)+progressAnalytics()+ '<div class="btn-row">'+routeLink('ais-progress','Progression AIS','btn secondary')+'</div>' +
 '<div class="card"><h2>Parcours de cours</h2>'+MODULES.map(m=>'<div class="progress-row"><strong>'+m.title+'</strong>'+track(lessonCount(m),m.lessons.length)+'<small>'+lessonCount(m)+'/'+m.lessons.length+'</small></div>').join('')+'</div>'+
 '<div class="card"><div class="quiz-head"><h2>Historique TSIC</h2><select aria-label="Filtrer l’historique" id="history-filter"><option value="all">Toutes les activités</option><option value="quiz">QCM</option><option value="written">Concours blancs</option><option value="practical">Ateliers et cours</option></select></div><p class="muted small">Choisis les QCM inclus dans ta moyenne ; les résultats exclus restent dans l’historique.</p><div id="history-items"></div></div>'+playBadgesCard(false)+'<button id="reset" class="btn secondary">Réinitialiser tous mes progrès (TSIC et AIS)</button>';
 function draw(){const f=$('#history-filter').value,list=all.filter(a=>f==='all'||(f==='quiz'&&quizModes.includes(modeOf(a)))||(f==='written'&&modeOf(a)==='written')||(f==='practical'&&!quizModes.includes(modeOf(a))&&modeOf(a)!=='written'));$('#history-items').innerHTML=list.length?list.map(a=>'<div class="history-item"><div><strong>'+escapeHTML(activityNames[modeOf(a)]||'Activité')+' · '+escapeHTML(topicLabel(a.topic))+'</strong><br><small>'+new Date(a.date).toLocaleDateString('fr-FR')+'</small></div><div class="history-result"><strong>'+ (modeOf(a)==='lesson'?'Validé':modeOf(a)==='command'||modeOf(a)==='diagram'?(a.score===a.total?'Réussi':'À revoir'):noteFmt(a.score,a.total))+'</strong>'+historyQuizControl(a)+'</div></div>').join(''):'<p class="empty">Aucune activité dans cette catégorie pour le moment.</p>';bindQuizControls(renderProgress)}
 $('#history-filter').onchange=draw;draw();
 $('#reset').onclick=()=>{if(confirm(window.NetSecAuth?.isMember()?'Effacer définitivement toutes les données de progression de ton compte ?':'Effacer tous les cours, ports et résultats enregistrés sur cet appareil ?')){const dark=state.dark;quiz=null;resetTrainingSession();if(window.NetSecAuth?.isMember())window.NetSecAuth.resetProgress();else{state={...defaults(),dark};save()}renderProgress()}}
}
function go(path){if(location.hash==='#'+path)render();else location.hash=path}
function closeMenu(){$('#sidebar').classList.remove('open');$('#overlay').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}
function render(){
 const unlocked=Boolean(window.NetSecAuth?.isMember());
 if(!unlocked||!window.NetSecAuth?.isAdmin()||location.hash!=='#admin')window.NetSecAdmin?.clear();
 document.body.classList.toggle('auth-locked',!unlocked);
 if(!unlocked){
  closeMenu();$('#navigation').innerHTML='';$('#breadcrumb').textContent='Super ITacademy';
  updateSide();
  if(window.NetSecAuth)window.NetSecAuth.render();
  else main.innerHTML=header('Bienvenue sur Super ITacademy','Connexion requise pour accéder aux parcours AIS et TSIC.')+'<div class="card auth-card"><p role="status">Chargement du service de connexion…</p></div>';
  return;
 }
 const [r,query='']=(location.hash.slice(1)||'home').split('?');const params=new URLSearchParams(query),[view,id]=r.split('/');const name=r.startsWith('lesson/')?findLesson(id)?.[1][1]:view==='tsic-theme'?TSIC_STAGES.find(s=>s.id===id)?.title:nav.find(n=>n[0]===r)?.[1];$('#breadcrumb').textContent='Super ITacademy / '+(name||'Accueil');renderNav(r);closeMenu();updateSide();
 switch(view){case'home':renderHome();break;case'tsic-training':renderTSICTrainingHub();break;case'tsic-resources':renderTSICResourcesHub();break;case'tsic-bases':renderTSICBasics(params);break;case'ais-training':renderAISTrainingHub();break;case'ais-resources':renderAISResourcesHub();break;case'flash-training':renderFlashTraining(params);break;case'ais':renderAIS();break;case'ais-flash':renderAISFlash(params);break;case'ais-mission':renderAISMission();break;case'ais-quiz':renderQuiz(params,true);break;case'ais-qrc':renderWriting(false,'qrc');break;case'ais-cases':renderWriting(false,'case');break;case'ais-diagnostics':renderWriting(false,'diagnostic');break;case'ais-jury':renderWriting(false,'jury');break;case'ais-exam':renderExam(true);break;case'ais-architecture':renderAISArchitecture();break;case'ais-dhcp':renderAISDhcp();break;case'ais-haproxy':renderAISHaproxy();break;case'ais-progress':renderAISProgress();break;case'module':renderModule(id);break;case'lesson':renderLesson(id);break;case'reference':renderReference();break;case'flash':renderFlash();break;case'quiz':renderQuiz(params);break;case'calc':renderCalc();break;case'cases':renderCases();break;case'plan':renderPlan();break;case'exam':renderExam();break;case'commands':renderCommands();break;case'diagnostics':renderDiagnostics();break;case'writing':renderWriting();break;case'qrc':renderWriting(true);break;case'tsic':renderTSICGuide();break;case'tsic-theme':renderTSICTheme(id);break;case'tsic-programme':renderTSIC();break;case'annals':renderAnnals();break;case'progress':renderProgress();break;case'admin':if(window.NetSecAuth?.isAdmin()&&window.NetSecAdmin)window.NetSecAdmin.render();else main.innerHTML=header('Accès réservé','Cette rubrique est réservée à l’administration.',routeLink('home','Retour à l’accueil','btn secondary'));break;case'account':if(window.NetSecAuth)window.NetSecAuth.render();else main.innerHTML=header('Mon compte','Chargement du service de connexion…');break;default:renderHome()}
 window.scrollTo(0,0);
}
$('#theme').onclick=()=>{state.dark=!state.dark;try{localStorage.setItem(THEME_KEY,state.dark?'dark':'light')}catch{} updateSide()};$('#menu').onclick=()=>{const open=!$('#sidebar').classList.contains('open');$('#sidebar').classList.toggle('open',open);$('#overlay').classList.toggle('open',open);$('#menu').setAttribute('aria-expanded',String(open))};$('#overlay').onclick=closeMenu;document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});document.querySelectorAll('[data-route]').forEach(b=>b.onclick=()=>go(b.dataset.route));window.addEventListener('hashchange',()=>{render();main.focus({preventScroll:true})});
window.NetSecBridge={getState:()=>state,getGuest:loadGuest,apply:applyCloudState,resetSession:()=>{rewardClear();quiz=null;flashDeck=[];flashIdx=0;flashBack=false;resetFlashTraining();resetAISPlay();resetTrainingSession();},go,render,updateSide,escape:escapeHTML,header};
render();

