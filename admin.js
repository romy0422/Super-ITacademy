'use strict';
(() => {
  // Google OAuth (Identity Toolkit scope only) and project IAM protect every request.
  // Never place service account keys, client secrets, passwords or member data in the site.
  const PROJECT='netsec-academie';
  const PROJECT_NUMBER='585607965455';
  const SCOPE='https://www.googleapis.com/auth/identitytoolkit';
  const CLIENT_KEY='super-itacademy-admin-oauth-client';
  const CONSOLE='https://console.firebase.google.com/project/'+PROJECT+'/authentication/users';
  const CLIENTS='https://console.cloud.google.com/auth/clients?project='+PROJECT;
  const API='https://identitytoolkit.googleapis.com/v1/projects/'+PROJECT+'/accounts:';
  const ROOT=()=>document.getElementById('main');
  const el=id=>document.getElementById(id);
  const esc=s=>window.NetSecBridge.escape(s??'');
  const authorized=()=>Boolean(window.NetSecAuth?.isAdmin()&&location.hash==='#admin');
  const isClientId=s=>new RegExp('^'+PROJECT_NUMBER+'-[A-Za-z0-9_-]+\\.apps\\.googleusercontent\\.com$').test(s);
  function clientId(){try{const id=localStorage.getItem(CLIENT_KEY)||'';return isClientId(id)?id:'';}catch{return '';}}
  let token='', expires=0, users=null, timer=null, generation=0, busy=false, notice='', error=false, search='', filter='all', lib=null, loadingLib=false, libraryError=false;
  const valid=()=>authorized()&&!!token&&Date.now()<expires;
  function clear(){
    generation++;token='';expires=0;users=null;busy=false;notice='';error=false;search='';filter='all';
    clearTimeout(timer);
  }
  function lock(message='',failed=false){clear();notice=message;error=failed;if(authorized())render();}
  function library(){
    if(window.google?.accounts?.oauth2)return Promise.resolve();
    if(lib)return lib;
    lib=new Promise((resolve,reject)=>{
      const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;
      s.onload=()=>window.google?.accounts?.oauth2?resolve():reject(new Error('Google non disponible'));
      s.onerror=()=>{s.remove();reject(new Error('Google non disponible'));};document.head.appendChild(s);
    }).catch(e=>{lib=null;throw e;});
    return lib;
  }
  function prepareLibrary(){
    if(loadingLib||libraryError||window.google?.accounts?.oauth2)return;
    loadingLib=true;
    library().then(()=>{loadingLib=false;if(authorized())render();}).catch(()=>{loadingLib=false;libraryError=true;if(authorized())render();});
  }
  async function api(action,query={},body){
    if(!valid())throw Object.assign(new Error('Session administrateur expirée.'),{status:401});
    const r=await fetch(API+action+'?'+new URLSearchParams(query),{
      method:body?'POST':'GET',headers:{Authorization:'Bearer '+token,...(body?{'Content-Type':'application/json'}:{})},
      cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',...(body?{body:JSON.stringify(body)}:{})
    });
    if(!r.ok)throw Object.assign(new Error('Google API'),{status:r.status});
    // Only the fields requested are returned; no password hashes, salts or tokens.
    return r.json();
  }
  function sanitize(u){
    return {uid:String(u.localId||''),email:String(u.email||''),name:String(u.displayName||''),
      created:Number(u.createdAt)||0,last:Number(u.lastLoginAt)||0,disabled:u.disabled===true,verified:u.emailVerified===true};
  }
  const msg=e=>e?.status===403?'Google a refusé la requête. Vérifie que tu as sélectionné le compte propriétaire du projet Firebase.':
    e?.status===401?'La session Google a expiré. Reconnecte-toi.':'Impossible de contacter Firebase. Réessaie ou ouvre la console officielle.';
  async function refresh(success=''){
    if(!valid()||busy)return;
    const g=generation;busy=true;notice='';error=false;render();
    try{
      const data=new Map(),seen=new Set();let page='';
      do{
        if(g!==generation||!valid())return;
        const result=await api('batchGet',{maxResults:1000,fields:'users(localId,email,displayName,createdAt,lastLoginAt,disabled,emailVerified),nextPageToken',...(page?{nextPageToken:page}:{})});
        if(g!==generation||!valid())return;
        for(const row of result.users||[]){const u=sanitize(row);if(u.uid)data.set(u.uid,u);}
        page=typeof result.nextPageToken==='string'?result.nextPageToken:'';
        if(page&&seen.has(page))throw new Error('Pagination interrompue');
        seen.add(page);
      }while(page);
      users=[...data.values()].sort((a,b)=>b.created-a.created||a.email.localeCompare(b.email,'fr'));
      notice=success;
    }catch(e){if(g!==generation)return;if(e.status===401||e.status===403){lock(msg(e),true);return;}users=null;notice=success?success+' Impossible d’actualiser la liste.':msg(e);error=true;}
    finally{if(g===generation){busy=false;if(authorized())render();}}
  }
  function authenticate(){
    if(!authorized()||busy||!window.google?.accounts?.oauth2||!clientId())return;
    const g=++generation;
    busy=true;notice='';error=false;render();
    const fail=()=>{if(g===generation&&authorized()){busy=false;notice='La connexion Google n’a pas abouti. Réessaie ou consulte Firebase.';error=true;render();}};
    try{
      const oauth=window.google.accounts.oauth2;
      const client=oauth.initTokenClient({client_id:clientId(),scope:SCOPE,include_granted_scopes:false,
        callback:r=>{
          if(g!==generation||!authorized())return;
          if(r.error||!r.access_token||!oauth.hasGrantedAllScopes(r,SCOPE)){fail();return;}
          token=r.access_token;expires=Date.now()+Math.min(15*60*1000,Math.max(0,Number(r.expires_in)*1000||0));
          if(!valid()){lock('Session Google invalide. Réessaie.',true);return;}
          timer=setTimeout(()=>lock('Session d’administration fermée par sécurité. Reconnecte-toi.'),Math.max(0,expires-Date.now()));
          busy=false;refresh();
        },error_callback:fail
      });
      client.requestAccessToken({prompt:'select_account'});
    }catch{fail();}
  }
  async function toggle(uid){
    if(!valid()||busy||uid===window.NetSecAuth.adminUid())return;
    const u=users?.find(x=>x.uid===uid);if(!u)return;
    const disable=!u.disabled,action=disable?'désactiver':'réactiver';
    if(!confirm('Veux-tu '+action+' le compte '+(u.email||u.name||'sélectionné')+' ? '+(disable?'Il ne pourra plus se connecter.':'Il pourra de nouveau se connecter.')))return;
    const g=generation;busy=true;notice='';error=false;render();
    try{
      await api('update',{fields:'localId'},{localId:uid,disableUser:disable});
      if(g!==generation||!valid())return;
      busy=false;await refresh(disable?'Compte désactivé.':'Compte réactivé.');
    }catch(e){
      if(g!==generation)return;
      if(e.status===401||e.status===403){lock(msg(e),true);return;}
      busy=false;users=null;notice='L’état du compte n’a pas pu être confirmé. Actualise la liste avant de réessayer.';error=true;render();
    }
  }
  const formatDate=t=>t&&Number.isFinite(new Date(t).getTime())?new Intl.DateTimeFormat('fr-FR',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Paris'}).format(new Date(t)):'—';
  const consoleLink='<a class="btn secondary" href="'+CONSOLE+'" target="_blank" rel="noopener noreferrer">Ouvrir Firebase ↗</a>';
  function drawTable(){
    const table=el('admin-table');if(!table||!valid()||!users)return;
    const list=users.filter(u=>(filter==='all'||(filter==='disabled'?u.disabled:filter==='verified'?u.verified&&!u.disabled:!u.verified&&!u.disabled))&&(u.email+' '+u.name).toLocaleLowerCase('fr').includes(search.toLocaleLowerCase('fr')));
    table.innerHTML='<div class="admin-count muted">'+list.length+' compte'+(list.length===1?'':'s')+' affiché'+(list.length===1?'':'s')+'</div>'+
      (list.length?'<div class="table-wrap"><table class="admin-table"><thead><tr><th>Utilisateur</th><th>Inscription</th><th>Dernière connexion</th><th>État</th><th>Actions</th></tr></thead><tbody>'+
        list.map(u=>'<tr><td><strong>'+esc(u.email||u.name||'Sans adresse e-mail')+'</strong>'+(u.name&&u.email?'<small>'+esc(u.name)+'</small>':'')+'</td><td>'+formatDate(u.created)+'</td><td>'+formatDate(u.last)+'</td><td><span class="admin-status '+(u.disabled?'blocked':u.verified?'verified':'pending')+'">'+(u.disabled?'Désactivé':u.verified?'Vérifié':'À vérifier')+'</span></td><td>'+
        (u.uid===window.NetSecAuth.adminUid()?'<span class="muted small">Ton compte</span>':'<button class="btn secondary admin-action" data-admin-uid="'+esc(u.uid)+'" '+(busy?'disabled':'')+'>'+(u.disabled?'Réactiver':'Désactiver')+'</button>')+'</td></tr>').join('')+'</tbody></table></div>':'<p class="empty">Aucun utilisateur correspondant.</p>');
    table.querySelectorAll('[data-admin-uid]').forEach(b=>b.onclick=()=>toggle(b.dataset.adminUid));
  }
  function render(){
    if(!authorized()){clear();return;}
    const B=window.NetSecBridge;
    const flash=notice?'<p role="status" class="auth-message'+(error?' fail':'')+'">'+esc(notice)+'</p>':'';
    const head=B.header('Administration','Gestion des comptes Super ITacademy.',consoleLink);
    if(!valid()){
      const id=clientId(),ready=!!window.google?.accounts?.oauth2;
      ROOT().innerHTML=head+'<section class="card admin-connect"><div class="admin-lock-icon" aria-hidden="true">◇</div><h2>Accès administrateur</h2><p>Connecte ton compte Google propriétaire du projet pour consulter la liste réelle des inscrits. Cette connexion est distincte de ton compte d’apprentissage.</p>'+flash+
        (id?'<div class="btn-row"><button id="admin-connect" class="btn" '+(!ready||busy?'disabled':'')+'>'+(busy?'Connexion en cours…':ready?'Connecter mon compte Google':libraryError?'Google indisponible':'Chargement…')+'</button><button id="admin-config-reset" class="btn secondary" '+(busy?'disabled':'')+'>Modifier la configuration</button></div>':
        '<div class="admin-setup"><h3>Première configuration</h3><p class="muted">Crée un client OAuth de type Application Web dans le projet Firebase, avec l’origine autorisée <code>https://romy0422.github.io</code>. L’application OAuth doit rester en test, réservée à ton compte Google.</p><a class="btn secondary" href="'+CLIENTS+'" target="_blank" rel="noopener noreferrer">Configurer le client OAuth ↗</a><form id="admin-config" class="auth-form"><label>Identifiant client OAuth public<input type="text" id="admin-client-id" placeholder="'+PROJECT_NUMBER+'-…apps.googleusercontent.com" autocomplete="off" required></label><p class="muted small">Ne saisis jamais de secret client ni de mot de passe ici.</p><button class="btn" type="submit">Enregistrer l’identifiant</button></form></div>')+
        '<div class="callout"><strong>Accès immédiat</strong>Tu peux consulter et gérer tous les inscrits directement dans la console Firebase, même avant d’activer cette connexion.</div></section>';
      if(id){
        el('admin-connect').onclick=authenticate;el('admin-config-reset').onclick=()=>{try{localStorage.removeItem(CLIENT_KEY);}catch{}clear();libraryError=false;render();};
        if(!ready)prepareLibrary();
      }else el('admin-config').onsubmit=e=>{
        e.preventDefault();const id=el('admin-client-id').value.trim();
        if(!isClientId(id)){notice='Utilise l’identifiant client OAuth du projet Super ITacademy, et non le secret client.';error=true;render();return;}
        try{localStorage.setItem(CLIENT_KEY,id);}catch{notice='Ce navigateur ne permet pas d’enregistrer la configuration.';error=true;render();return;}
        notice='Configuration enregistrée. Connecte ton compte Google.';error=false;libraryError=false;render();
      };
      return;
    }
    const rows=users;
    ROOT().innerHTML=head+'<div class="admin-kpis">'+[
      ['Inscrits',rows?rows.length:'—'],['Adresses vérifiées',rows?rows.filter(u=>u.verified).length:'—'],['Comptes désactivés',rows?rows.filter(u=>u.disabled).length:'—']
    ].map(([label,n])=>'<div class="card admin-kpi"><small>'+label+'</small><strong>'+n+'</strong></div>').join('')+'</div>'+
      '<section class="card"><div class="admin-heading"><h2>Liste des utilisateurs</h2><div class="btn-row"><button class="btn secondary" id="admin-refresh" '+(busy?'disabled':'')+'>Actualiser</button><button class="btn secondary" id="admin-lock">Fermer la session admin</button></div></div>'+flash+
      (busy?'<p role="status" class="muted">Chargement des données Firebase…</p>':'')+
      (rows?'<div class="admin-filters"><label>Rechercher un membre<input id="admin-search" type="search" placeholder="Nom ou e-mail"></label><label>État<select id="admin-filter"><option value="all">Tous les comptes</option><option value="verified">Vérifiés</option><option value="pending">À vérifier</option><option value="disabled">Désactivés</option></select></label></div><div id="admin-table"></div>':(!busy?'<p class="muted">Actualise la liste pour charger les utilisateurs.</p>':''))+'</section>';
    el('admin-refresh').onclick=()=>refresh();el('admin-lock').onclick=()=>lock();
    if(rows){el('admin-search').value=search;el('admin-filter').value=filter;el('admin-search').oninput=e=>{search=e.target.value;drawTable();};el('admin-filter').onchange=e=>{filter=e.target.value;drawTable();};drawTable();}
  }
  window.NetSecAdmin={render,clear};
  window.addEventListener('pagehide',()=>{clear();if(authorized())ROOT().replaceChildren();});
  window.addEventListener('pageshow',e=>{if(e.persisted&&authorized())render();});
  // A backgrounded tab may suspend its timer; check the deadline before showing data again.
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&token&&!valid())lock('Session administrateur expirée.');});
})();
