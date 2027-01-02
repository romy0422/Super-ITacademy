'use strict';
(() => {
  const B = window.NetSecBridge;
  const root = document.querySelector('#main');
  const el = id => document.getElementById(id);
  const esc = B.escape;
  // Firebase Web configuration is public. Access is enforced by Firestore rules.
  const firebaseConfig = {
    apiKey: "AIzaSyCUdr8t3U9KR36FporyWqsWD_DxRjNucQY",
    authDomain: "netsec-academie.firebaseapp.com",
    projectId: "netsec-academie",
    storageBucket: "netsec-academie.firebasestorage.app",
    messagingSenderId: "585607965455",
    appId: "1:585607965455:web:8383177676fce3f7256c7a"
  };
  const SDK = 'https://www.gstatic.com/firebasejs/13.5.1/';
  const actionSettings = { url: 'https://romy0422.github.io/Super-ITacademy/#account' };
  const keys = ['lessons','ports','mistakes'];
  const allowed = {
    lessons: new Set(MODULES.flatMap(m => m.lessons.map(l => l[0]))),
    ports: new Set(PORTS.map(p => p[0])),
    mistakes: new Set([...QUESTIONS,...AIS_QUESTIONS].map(q => q.id))
  };
  const allowedTopics = new Set(['all','mistakes',...TSIC_STAGE_TOPICS,...PLAY_TOPICS,...AIS_PLAY_TOPICS,...MODULES.map(m=>m.id),...SKILLS.map(k=>'skill:'+k.id),'ais-all','ais-mistakes',...AIS_THEMES.map(k=>k.id),...AIS_THEMES.map(k=>'skill:'+k.id)]);
  const allowedModes = new Set(['quiz','adaptive','timed','written','writing','command','diagram','lesson','flash']);
  const allowedDetails = new Set([...MODULES.flatMap(m=>m.lessons.map(l=>l[0])),...COMMAND_LABS.map(x=>x.id),...DIAGRAM_LABS.map(x=>x.id),...WRITING_EXERCISES.map(x=>x.id),...WRITTEN_EXAMS.map(x=>x.id),...AIS_EXERCISES.map(x=>x.id),...AIS_EXAMS.map(x=>x.id)]);
  function clean(input = {},preserved=[]) {
    const out = {};
    for (const k of keys) out[k] = Array.isArray(input?.[k])
      ? [...new Set(input[k].filter(v => allowed[k].has(v)))] : [];
    const rows = Array.isArray(input?.history) ? input.history : [];
    const history = new Map();
    const xpRows=[];
    for (const r of rows) {
      if(isXPRow(r)){xpRows.push({...r,xpDays:xpCleanDays(r.xpDays)});continue;}
      if (!r || !Number.isInteger(r.score) || !Number.isInteger(r.total) ||
        r.total < 1 || r.total > 50 || r.score < 0 || r.score > r.total ||
        typeof r.date !== 'string' || !Number.isFinite(Date.parse(r.date)) ||
        !allowedTopics.has(r.topic)) continue;
      const date = new Date(r.date).toISOString();
      const id = typeof r.id === 'string' && r.id.length <= 160 && r.id.length
        ? r.id : 'legacy:' + date + ':' + r.score + ':' + r.total + ':' + r.topic;
      const row={id, score:r.score, total:r.total, topic:r.topic, date};
      if(r.xpArchive&&typeof r.xpArchive==='object')row.xpArchive={tsic:xpCleanDays(r.xpArchive.tsic),ais:xpCleanDays(r.xpArchive.ais)};
      if(typeof r.included==='boolean')row.included=r.included;
      // Optional fields are backwards compatible; no Firestore schema change needed.
      if(allowedModes.has(r.mode))row.mode=r.mode;
      if(allowedDetails.has(r.detail))row.detail=r.detail;
      if(Number.isInteger(r.seconds)&&r.seconds>=0&&r.seconds<=10800)row.seconds=r.seconds;
      if(Array.isArray(r.items)){
        const valid=new Map();
        for(const a of r.items)if(a&&allowed.mistakes.has(a.qid)&&typeof a.correct==='boolean')valid.set(a.qid,{qid:a.qid,correct:a.correct});
        row.items=[...valid.values()].slice(0,Math.min(r.total,50));
      }
      history.set(id,row);
    }
    out.history = xpHistory([...history.values(),...xpRows],preserved);
    return out;
  }
  function delta(before, after) {
    const d = {};
    for (const k of [...keys,'history']) {
      const rowKey = v => k==='history' ? v.id : v;
      const old = new Map(before[k].map(v=>[rowKey(v),v])), next = new Set(after[k].map(rowKey));
      const add = after[k].filter(v=>!old.has(rowKey(v))||(k==='history'&&JSON.stringify(old.get(rowKey(v)))!==JSON.stringify(v)));
      const remove = before[k].filter(v=>!next.has(rowKey(v))).map(rowKey);
      if (add.length || remove.length) d[k] = {add,remove};
    }
    return d;
  }
  function applyDeltas(base, batch) {
    let v = clean(base);
    for (const d of batch) {
      if (d.reset === true) v = clean();
      const previousHistory=v.history;
      for (const k of [...keys,'history']) {
        const part = d[k]; if (!part || !Array.isArray(part.add) || !Array.isArray(part.remove)) continue;
        const rowKey = x => k==='history' ? x?.id : x;
        const remove = new Set(part.remove);
        const m = new Map(v[k].filter(x=>!remove.has(rowKey(x))).map(x=>[rowKey(x),x]));
        for (const x of part.add) m.set(rowKey(x), x);
        v[k] = [...m.values()];
      }
      v = clean(v,previousHistory);
    }
    return v;
  }
  let A, F, auth, db, current = null, session = null, boot = 'loading';
  let mode = 'login', feedback = '', failed = false, busy = false, emailDraft = '';
  let lastIdentity = null, epoch = 0, deleteMode = false, adminIdentity = false;
  const ADMIN_UID_DIGEST = '71e0849b91ddacca95b33f14c594688143a61b22b90258a4e9e1fb72c9747dbf';
  const isAdmin = () => member() && adminIdentity;
  const onAccount = () => !member() || location.hash.slice(1).split('?')[0] === 'account';
  const keyOf = uid => 'netsec-pending-v1:' + uid;
  const cacheOf = uid => 'netsec-cache-v1:' + uid;
  function readLocal(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  }
  function persist(s) {
    try {
      if (s.pending.length) localStorage.setItem(keyOf(s.uid),JSON.stringify(s.pending));
      else localStorage.removeItem(keyOf(s.uid));
      if (s.loaded) localStorage.setItem(cacheOf(s.uid),JSON.stringify(s.remote));
      return true;
    } catch { return false; }
  }
  const member = () => Boolean(boot==='ready' && session && current?.emailVerified && current.uid === session.uid);
  const ref = s => F.doc(db,'progress',s.uid);
  function message(t, error=false) { feedback=t; failed=error; if(onAccount()) render(); }
  function statusInfo() {
    if (boot==='loading') return ['Connexion…','pending'];
    if (boot==='error') return ['Service indisponible','error'];
    if (!current) return ['Connexion requise','pending'];
    if (!member()) return ['E-mail à vérifier','pending'];
    if (session.error) return ['Synchronisation à reprendre','error'];
    if (session.pending.length || session.writing || !session.loaded) return ['Synchronisation…','pending'];
    if (session.offline) return ['Hors ligne','pending'];
    return ['Synchronisé',''];
  }
  function status() {
    const [label,cls] = statusInfo();
    const dot=el('cloud-indicator'), line=el('cloud-status'), link=el('account-link');
    dot.hidden=!current; dot.className='status-dot'+(cls?' '+cls:'');
    line.textContent=label; link.textContent=current?'Mon compte':'Connexion / Inscription';
    if(el('account-sync')) el('account-sync').textContent=label;
    if(el('sync-dot')) el('sync-dot').className='status-dot'+(cls?' '+cls:'');
    if(el('retry-sync')) el('retry-sync').hidden=!session?.error;
  }
  function publishView(s, refresh=true) {
    if(session!==s) return;
    s.view=applyDeltas(s.remote,s.pending);
    // Isolate the mutable UI state from the reference used to detect changes.
    B.apply(clean(s.view),refresh);
    status();
  }
  function detach() {
    if(!session) return;
    session.unsubscribe?.();
    clearTimeout(session.timer);
    persist(session);
    // Keep unsent changes scoped to the account, but discard the synced local copy on sign-out.
    try {localStorage.removeItem(cacheOf(session.uid));} catch {}
    session=null;
  }
  function activate(u) {
    if (session?.uid===u.uid) return;
    detach();
    const raw = readLocal(keyOf(u.uid),[]);
    const cache = readLocal(cacheOf(u.uid),null);
    const s = {
      uid:u.uid, remote:clean(cache||{}), view:clean(), pending:Array.isArray(raw)?raw:[],
      loaded:false, writing:false, offline:false, error:'', timer:null, unsubscribe:null, task:null
    };
    session=s;
    B.resetSession(); publishView(s,false); B.render();
    s.unsubscribe = F.onSnapshot(ref(s), {includeMetadataChanges:true}, snap => {
      if(session!==s || s.deleting) return;
      s.offline=snap.metadata.fromCache;
      if(snap.metadata.hasPendingWrites || s.writing) {status(); return;}
      if(!snap.metadata.fromCache || snap.exists()) {
        s.remote = clean(snap.data()||{}); s.loaded=true;
        if(!s.pending.length) s.error='';
        persist(s); publishView(s);
      }
      status();
      if(s.pending.length && !s.offline) flush(s);
    }, err => {
      if(session!==s) return;
      s.error = err?.code || 'read-failed'; status();
    });
    if(s.pending.length) flush(s);
  }
  function save(progress) {
    const s=session;
    if(!member() || s.deleting) return;
    // Compare with the confirmed snapshot plus queued changes, never an aliased UI array.
    const after=clean(progress), before=applyDeltas(s.remote,s.pending), d=delta(before,after);
    if(!Object.keys(d).length) return;
    s.pending.push(d); s.view=after;
    if(!persist(s)) s.error='local-storage';
    status(); flush(s);
  }
  function resetProgress() {
    if(!member() || session.deleting) return;
    const s=session; s.pending.push({reset:true});
    persist(s); publishView(s); flush(s);
  }
  function flush(s=session) {
    if(!s || session!==s || s.deleting || s.writing || !s.pending.length) return s?.task;
    s.writing=true; s.error=''; status();
    const batch=s.pending.slice(), len=batch.length;
    s.task=(async()=>{
      try {
        const merged=await F.runTransaction(db,async tx=>{
          const snap=await tx.get(ref(s));
          const next=applyDeltas(snap.data()||{},batch);
          tx.set(ref(s),{...next,updatedAt:F.serverTimestamp()});
          return next;
        });
        s.pending.splice(0,len); s.remote=merged; s.loaded=true; s.offline=false;
        if(session===s) {persist(s); publishView(s);}
        else {try {if(s.pending.length)localStorage.setItem(keyOf(s.uid),JSON.stringify(s.pending));else localStorage.removeItem(keyOf(s.uid));}catch{}}
      } catch(err) {
        s.error=err?.code||'write-failed';
        if(session===s) persist(s);
      } finally {
        s.writing=false; s.task=null;
        if(session===s) {
          status();
          clearTimeout(s.timer);
          if(s.pending.length && !s.deleting) {
            if(!s.error) queueMicrotask(()=>flush(s));
            else s.timer=setTimeout(()=>flush(s),15000);
          }
        }
      }
    })();
    return s.task;
  }
  function mergeGuest() {
    if(!member()) return;
    const g=clean(B.getGuest()), s=session;
    const d={};
    for(const k of [...keys,'history']) if(g[k].length) d[k]={add:g[k],remove:[]};
    if(Object.keys(d).length) {
      s.pending.push(d); persist(s); publishView(s); flush(s);
      message('Progression de ce navigateur ajoutée à ton compte. Les doublons sont fusionnés.');
    }
  }
  function errorText(err) {
    const code=err?.code||'';
    const messages={
      'auth/invalid-email':'Adresse e-mail invalide.',
      'auth/invalid-credential':'Adresse e-mail ou mot de passe incorrect.',
      'auth/wrong-password':'Adresse e-mail ou mot de passe incorrect.',
      'auth/user-not-found':'Adresse e-mail ou mot de passe incorrect.',
      'auth/email-already-in-use':'Impossible de créer ce compte. Essaie de te connecter ou de réinitialiser ton mot de passe.',
      'auth/weak-password':'Choisis un mot de passe d’au moins 12 caractères.',
      'auth/password-does-not-meet-requirements':'Le mot de passe doit comporter au moins 12 caractères.',
      'auth/too-many-requests':'Trop de tentatives. Réessaie dans quelques minutes.',
      'auth/network-request-failed':'Connexion réseau indisponible. Réessaie.',
      'auth/user-disabled':'Ce compte n’est plus disponible.',
      'auth/requires-recent-login':'Reconnecte-toi puis réessaie.',
      'permission-denied':'Accès refusé. Vérifie ton adresse e-mail et reconnecte-toi.',
      'unavailable':'La connexion à Firebase est indisponible. Réessaie.'
    };
    return messages[code]||'Une erreur est survenue. Réessaie dans un instant.';
  }
  async function act(fn, rerender=true) {
    if(busy) return; busy=true; feedback=''; failed=false;
    const form=root.querySelector('form');
    if(form) form.querySelectorAll('button,input').forEach(e=>e.disabled=true);
    try {await fn();}
    catch(err){feedback=errorText(err);failed=true;console.warn('NetSec account action:',err?.code||'unknown');}
    finally {busy=false;if(rerender&&onAccount())render();status();}
  }
  async function changeUser(u) {
    const step=++epoch;
    const identity=u?.uid||null;
    const changed=identity!==lastIdentity;
    if(changed) {
      adminIdentity=false; window.NetSecAdmin?.clear();
      detach(); B.resetSession(); B.apply({},false);
      lastIdentity=identity; deleteMode=false;
    }
    current=u; boot='ready';
    if(u?.emailVerified) {
      let admin=false;
      try {
        await A.getIdToken(u,true);
        const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(u.uid));
        admin=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')===ADMIN_UID_DIGEST;
      } catch {}
      if(step!==epoch) return;
      adminIdentity=admin;
      activate(u);
    } else {adminIdentity=false;window.NetSecAdmin?.clear();detach(); B.resetSession(); B.apply({},false); B.render();}
    status();
    if(onAccount()) render();
  }
  const benefits = '<aside class="card auth-benefits"><h2>Ta progression, partout</h2><p>Retrouve tes révisions sur ton ordinateur, ta tablette et ton téléphone.</p><ul><li>Cours terminés et parcours suivis</li><li>Ports et protocoles mémorisés</li><li>Résultats et historique des QCM</li><li>Questions à revoir automatiquement</li></ul></aside>';
  function showMessage() {
    return feedback?'<p role="status" class="auth-message'+(failed?' fail':'')+'">'+esc(feedback)+'</p>':'';
  }
  const legal='<p class="auth-legal">Ton adresse e-mail est utilisée pour l’authentification Firebase. Seule ta progression est stockée dans la base liée à ton identifiant. L’accès aux contenus nécessite un compte avec une adresse vérifiée.</p>';
  function passInput(id,label,signup=false) {
    return '<label for="'+id+'">'+label+'<div class="password-wrap"><input id="'+id+'" type="password" required '+(signup?'minlength="12" autocomplete="new-password"':'autocomplete="current-password"')+'><button type="button" data-show="'+id+'" aria-label="Afficher le mot de passe">Afficher</button></div></label>';
  }
  function render() {
    const title=member()?B.header('Mon compte','Gère ton compte et retrouve tes révisions.'):B.header('Bienvenue sur Super ITacademy','Connecte-toi ou crée un compte pour accéder aux parcours AIS et TSIC.');
    if(boot==='loading') {root.innerHTML=title+'<div class="card auth-card"><p>Chargement du service de connexion…</p></div>';return;}
    if(boot==='error') {
      root.innerHTML=title+'<div class="card auth-card"><h2>Connexion temporairement indisponible</h2><p>La connexion est obligatoire pour accéder aux contenus. Réessaie dans un instant.</p><div class="btn-row" style="margin-top:15px"><button class="btn" id="retry-init">Réessayer</button></div></div>';
      el('retry-init').onclick=()=>location.reload();return;
    }
    if(!current) {
      const signup=mode==='signup', reset=mode==='reset';
      root.innerHTML=title+'<div class="auth-grid"><section class="card auth-card">'+
        (reset?'<h2>Mot de passe oublié</h2><p class="muted" style="margin-bottom:16px">Reçois un lien de réinitialisation par e-mail.</p>':
          '<div class="auth-tabs" role="tablist" aria-label="Accès au compte"><button role="tab" id="tab-login" aria-selected="'+(!signup)+'">Connexion</button><button role="tab" id="tab-signup" aria-selected="'+signup+'">Inscription</button></div>')+
        '<form id="account-form" class="auth-form"><label for="auth-email">Adresse e-mail<input id="auth-email" type="email" placeholder="exemple@domaine.fr" autocomplete="email" required value="'+esc(emailDraft)+'" maxlength="254"></label>'+
        (reset?'':passInput('auth-password','Mot de passe',signup))+(signup?passInput('auth-confirm','Confirme le mot de passe',true)+'<p class="auth-note">12 caractères minimum. Un lien de vérification te sera envoyé.</p>':'')+
        '<button class="btn" type="submit" '+(busy?'disabled':'')+'>'+(busy?'Patiente…':reset?'Envoyer le lien':signup?'Créer mon compte':'Me connecter')+'</button></form>'+
        (signup?'': '<button class="btn ghost" id="forgot">'+(reset?'← Retour à la connexion':'Mot de passe oublié ?')+'</button>')+showMessage()+legal+'</section>'+benefits+'</div>';
      for(const [id,m] of [['tab-login','login'],['tab-signup','signup'],['forgot',reset?'login':'reset']]) if(el(id)) el(id).onclick=()=>{emailDraft=el('auth-email')?.value||'';mode=m;feedback='';failed=false;render();};
      el('account-form').onsubmit=e=>{
        e.preventDefault();
        const email=el('auth-email').value.trim(), pwd=el('auth-password')?.value||'', confirmPwd=el('auth-confirm')?.value;
        emailDraft=email;
        if(signup && pwd!==confirmPwd) return message('Les deux mots de passe doivent être identiques.',true);
        act(async()=>{
          if(reset) {
            try {await A.sendPasswordResetEmail(auth,email,actionSettings);}
            catch(err){if(!['auth/user-not-found','auth/invalid-credential'].includes(err?.code))throw err;}
            feedback='Si un compte correspond à cette adresse, tu recevras un lien de réinitialisation.';
          } else if(signup) {
            const result=await A.createUserWithEmailAndPassword(auth,email,pwd);
            try {await A.sendEmailVerification(result.user,actionSettings);feedback='Compte créé ! Consulte ta boîte de réception pour valider ton adresse.';}
            catch {feedback='Compte créé. Le lien n’a pas pu être envoyé : utilise « Renvoyer le lien ». ';failed=true;}
          } else {await A.signInWithEmailAndPassword(auth,email,pwd);emailDraft='';}
        });
      };
    } else if(!member()) {
      root.innerHTML=title+'<div class="auth-grid"><section class="card auth-card"><h2>Vérifie ton adresse e-mail</h2><p class="account-email">Adresse : <strong>'+esc(current.email||'')+'</strong></p><p style="margin:12px 0">Ouvre le lien reçu par e-mail (vérifie aussi les indésirables), puis reviens ici. L’accès aux cours sera débloqué dès que ton adresse sera validée.</p><div class="auth-actions"><button class="btn" id="verify" '+(busy?'disabled':'')+'>J’ai vérifié mon e-mail</button><button class="btn secondary" id="resend" '+(busy?'disabled':'')+'>Renvoyer le lien</button><button class="btn secondary" id="logout">Se déconnecter</button></div>'+showMessage()+legal+'</section>'+benefits+'</div>';
      el('verify').onclick=()=>act(async()=>{await A.reload(auth.currentUser);const u=auth.currentUser;if(u?.emailVerified){await A.getIdToken(u,true);await changeUser(u);feedback='Ton adresse est vérifiée. Ton espace est prêt.';}else{feedback='Ton adresse n’est pas encore vérifiée. Ouvre le lien reçu puis réessaie.';failed=true;}});
      el('resend').onclick=()=>act(async()=>{await A.sendEmailVerification(auth.currentUser,actionSettings);feedback='Lien de vérification envoyé. Regarde aussi dans les indésirables.';});
      el('logout').onclick=logout;
    } else {
      const [label,cls]=statusInfo(), g=clean(B.getGuest()), hasGuest=[...keys,'history'].some(k=>g[k].length>0);
      root.innerHTML=title+'<div class="auth-grid"><section class="card auth-card"><h2>Ton espace personnel</h2><p class="account-email">'+esc(current.email||'')+'</p><p class="account-status"><span class="status-dot '+cls+'" id="sync-dot"></span><strong id="account-sync">'+esc(label)+'</strong></p><p class="auth-note">Adresse e-mail vérifiée. Ta progression est privée et associée à ce compte.</p><div class="auth-actions"><a class="btn" href="#home">Accéder aux parcours →</a><a class="btn secondary" href="#progress">Voir ma progression</a><button class="btn secondary" id="retry-sync" '+(session.error?'':'hidden')+'>Réessayer la synchronisation</button>'+
        (hasGuest?'<button class="btn secondary" id="import-guest">Importer les progrès de ce navigateur</button><p class="auth-note">Ajoute tes progrès effectués sans compte sans écraser ton historique.</p>':'')+
        (isAdmin()?'<a class="btn secondary" href="#admin">Administration · Inscrits</a>':'')+
        '<button class="btn secondary" id="reset-password">Modifier mon mot de passe par e-mail</button><button class="btn secondary" id="logout">Se déconnecter</button><button class="btn ghost account-danger" id="delete-account">'+(deleteMode?'Annuler':'Supprimer mon compte')+'</button></div>'+
        (deleteMode?'<form class="auth-form" id="delete-form"><p class="auth-message fail">Cette action efface ton compte et sa progression dans Firebase. Elle est définitive.</p>'+passInput('delete-password','Confirme ton mot de passe')+'<button class="btn secondary account-danger" type="submit">Supprimer définitivement</button></form>':'')+
        showMessage()+legal+'</section>'+benefits+'</div>';
      el('logout').onclick=logout;
      el('retry-sync').onclick=()=>{const s=session;if(s.pending.length)flush(s);else {detach();activate(current);}status();};
      if(el('import-guest')) el('import-guest').onclick=mergeGuest;
      el('reset-password').onclick=()=>act(async()=>{await A.sendPasswordResetEmail(auth,current.email,actionSettings);feedback='Lien de réinitialisation envoyé à ton adresse.';});
      el('delete-account').onclick=()=>{deleteMode=!deleteMode;feedback='';render();};
      if(el('delete-form')) el('delete-form').onsubmit=e=>{
        e.preventDefault();const password=el('delete-password').value;
        if(!confirm('Supprimer définitivement ton compte et tous ses progrès ?'))return;
        act(async()=>{
          const s=session, u=auth.currentUser;
          await A.reauthenticateWithCredential(u,A.EmailAuthProvider.credential(u.email,password));
          s.deleting=true;clearTimeout(s.timer);
          try {
            if(s.task)await s.task;
            await F.deleteDoc(ref(s));s.pending=[];s.remote=clean();s.view=clean();persist(s);B.apply(s.view,false);
            await A.deleteUser(u);
            try {localStorage.removeItem(keyOf(s.uid));localStorage.removeItem(cacheOf(s.uid));}catch{}
            feedback='Ton compte et sa progression ont été supprimés.';deleteMode=false;mode='login';
          } catch(err){s.deleting=false;throw err;}
        });
      };
    }
    root.querySelectorAll('[data-show]').forEach(btn=>btn.onclick=()=>{const input=el(btn.dataset.show), show=input.type==='password';input.type=show?'text':'password';btn.textContent=show?'Masquer':'Afficher';btn.setAttribute('aria-label',show?'Masquer le mot de passe':'Afficher le mot de passe');});
    status();
  }
  function logout() {
    if(session?.pending.length && !confirm('Des progrès ne sont pas encore synchronisés. Ils restent en attente sur ce navigateur et seront renvoyés à ta prochaine connexion. Te déconnecter ?')) return;
    act(async()=>{await A.signOut(auth);deleteMode=false;mode='login';emailDraft='';feedback='Tu es déconnecté(e).';});
  }
  window.NetSecAuth={render,save,resetProgress,isMember:member,isAdmin,adminUid:()=>isAdmin()?current.uid:null,settingsScope:()=>member()?session.uid:'visitor'};
  window.addEventListener('online',()=>{if(session){session.offline=false;flush(session);status();}});
  window.addEventListener('offline',()=>{if(session){session.offline=true;status();}});
  status();
  B.render();
  (async()=>{
    try {
      const [app,authModule,firestore]=await Promise.all([
        import(SDK+'firebase-app.js'),import(SDK+'firebase-auth.js'),import(SDK+'firebase-firestore.js')
      ]);
      A=authModule; F=firestore;
      const instance=app.initializeApp(firebaseConfig);
      auth=A.getAuth(instance); db=F.getFirestore(instance);
      A.onAuthStateChanged(auth,changeUser,()=>{boot='error';status();B.render();});
    } catch(err) {
      boot='error';console.warn('NetSec Firebase initialization:',err?.code||err?.message);
      status();B.render();
    }
  })();
})();

