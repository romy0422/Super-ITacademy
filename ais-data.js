'use strict';
// Parcours pédagogique indépendant, adapté au schéma Draw.io de l'infrastructure AIS.
// Aucun identifiant historique TSIC n'est modifié.
const AIS_THEMES = [
 ['network','Réseaux, VLAN et VLSM','network'],
 ['windows','Windows Server, AD, DNS et DHCP','server'],
 ['dfs','DFS, SMB et permissions','server'],
 ['linux','Linux et automatisation Ansible','terminal'],
 ['firewall','OPNsense, VPN et filtrage','shield'],
 ['ha','Haute disponibilité, CARP et proxy','network'],
 ['cyber','Cybersécurité, Wazuh et CrowdSec','shield'],
 ['virt','Virtualisation et stockage Proxmox','server'],
 ['backup','Sauvegardes, PCA, PCI, PRA, PRI','clock'],
 ['monitor','Prometheus, Grafana et exploitation','progress'],
 ['voip','Téléphonie IP et Asterisk','ports'],
 ['cloud','DMZ, Google Cloud et PostgreSQL','server']
].map(([id,name,icon])=>({id:'ais-'+id,name,icon}));
const AIS_VLANS=[
 [10,'Serveurs','172.16.31.0',26],[20,'Utilisateurs','172.16.30.0',25],
 [30,'Sauvegarde','172.16.30.192',27],[40,'Invités','172.16.30.128',26],
 [50,'Administration','172.16.30.224',27],[60,'Téléphonie IP','172.16.31.128',25],
 [70,'DMZ','172.16.31.64',28]
];
const AIS_HOSTS=[
 ['SRV-AD01','172.16.31.10','Active Directory',10],
 ['Wazuh / CrowdSec','172.16.31.11','Détection et sécurité',10],
 ['Prometheus / Grafana','172.16.31.12','Supervision',10],
 ['VaultWarden','172.16.31.13','Gestionnaire de mots de passe',10],
 ['SRV-FIC01','172.16.31.14','Fichiers',10],
 ['SRV-PROJET','172.16.31.15','Gestion de projet',10],
 ['SRV-ANSIBLE','172.16.31.16','Automatisation',10],
 ['Asterisk','172.16.31.17','IPBX prévu, non installé dans le schéma',10],
 ['SRV-BDD01','172.16.31.18','PostgreSQL prévu, non installé dans le schéma',10],
 ['Proxmox Backup Server','172.16.30.194','Sauvegardes',30],
 ['Guacamole','172.16.30.226','Bastion',50],
 ['WEB01','172.16.31.68','Web DMZ',70],['WEB02','172.16.31.69','Web DMZ',70]
];
const AIS_QUESTIONS=[], AIS_EXERCISES=[], AIS_EXAMS=[];
function aisQ(theme,id,level,prompt,answer,wrong,why){
 if(new Set([answer,...wrong]).size!==4)throw Error('Choix AIS invalides : '+id);
 AIS_QUESTIONS.push({id:'ais-q-'+id,module:'ais-'+theme,skill:'ais-'+theme,lesson:'',level,prompt,answer,wrong,why});
}
function aisExercise(kind,theme,id,title,scenario,prompt,model,rubric){
 AIS_EXERCISES.push({id:'ais-'+kind+'-'+id,kind,module:'ais-'+theme,title,scenario,questions:[{prompt,model,rubric}],tips:kind==='jury'?'Justifie le choix, explique ses limites et cite un test de validation.':'Structure ta réponse : contexte, actions, vérifications et documentation.'});
}
// Définitions, choix techniques et erreurs courantes : chaque entrée fournit une
// question à choix unique et, au besoin, une réponse courte indépendante.
const AIS_FACTS=[
['network','trunk','Quel lien transporte les VLAN 10, 20, 30 et 70 entre le pare-feu et le commutateur ?','Trunk 802.1Q','Port access du VLAN 20|Lien USB|Tunnel DNS','Un trunk transporte plusieurs VLAN marqués ; les ports terminaux sont généralement access.'],
['network','lacp','Quel protocole négocie une agrégation Ethernet ?','LACP','STP|ARP|CARP','LACP permet d’agréger des liens compatibles entre deux équipements ; il ne remplace pas STP.'],
['network','stp','Pourquoi conserver STP dans un réseau commuté redondant ?','Éviter les boucles de couche 2','Attribuer les IP|Chiffrer les trames|Synchroniser les sauvegardes','STP bloque les chemins redondants formant des boucles et réagit aux changements de topologie.'],
['network','routing','Quel équipement permet la communication entre VLAN selon des règles de sécurité ?','Routeur ou pare-feu L3','Un switch L2 sans routage|Un serveur DHCP seul|Un point d’accès seul','Le routage inter-VLAN doit traverser un équipement L3 qui applique les ACL ou règles définies.'],
['network','guest','Quelle règle convient au VLAN 40 Invités ?','Accès Internet autorisé, réseaux internes refusés par défaut','Autoriser tous les VLAN|Accès complet au domaine|Accès direct au bastion','La segmentation isole les invités ; limiter DHCP/DNS aux services prévus et bloquer l’accès interne.'],
['network','apipa','Un poste Windows du VLAN 20 reçoit 169.254.8.9. Quelle piste prioritaire ?','Échec de l’obtention DHCP','Adresse publique valide|Réplication DFS réussie|Route IPsec active','Une adresse APIPA peut signifier qu’aucun bail DHCP n’a été obtenu. Vérifier port, VLAN, relais et service.'],
['network','relay','Pourquoi un relais DHCP peut-il être nécessaire entre VLAN 20 et SRV-AD01 ?','Le broadcast DHCP ne traverse normalement pas un routeur','DNS ne supporte pas TCP|ARP requiert HTTPS|Le masque /25 interdit DHCP','Le relais transmet les requêtes vers le serveur du VLAN 10 et renseigne le sous-réseau client.'],
['network','arp','Quel outil Linux révèle les voisins IP/MAC connus ?','ip neigh','lsblk|df -h|journalctl -u ssh','La table des voisins permet d’examiner l’association IP/MAC et l’état de résolution ARP.'],
['network','reserve','Quelle plage reste réservée après la DMZ, avant le VLAN 60 ?','172.16.31.80 à 172.16.31.127','172.16.31.0 à 172.16.31.63|172.16.30.128 à 172.16.30.191|172.16.31.128 à 172.16.31.255','La zone restante peut être subdivisée en blocs CIDR alignés, par exemple .80/28 et .96/27.'],
['network','supernet','Quel bloc global est utilisé dans le schéma ?','172.16.30.0/23','172.16.31.0/24|172.16.30.0/26|192.168.0.0/16','Le /23 couvre les deux plages 172.16.30.x et 172.16.31.x.'],
['windows','ad','Quel rôle Windows fournit les identités centralisées du domaine ?','AD DS','DHCP|IIS uniquement|DFS-R','AD DS gère comptes, groupes, ordinateurs et authentification du domaine.'],
['windows','dns','Quel DNS configurer sur un client du domaine ?','Le DNS interne capable de résoudre les enregistrements AD','Un DNS public uniquement|L’adresse broadcast|Le PBS','Les clients AD doivent résoudre les enregistrements SRV du domaine ; le DNS interne peut relayer les requêtes externes.'],
['windows','srv','Quel type DNS localise les contrôleurs de domaine ?','SRV','PTR uniquement|MX uniquement|TXT uniquement','Les enregistrements SRV permettent de découvrir LDAP, Kerberos et les contrôleurs.'],
['windows','gpo','Quel outil applique les politiques de sécurité aux machines du domaine ?','GPO','NAT|LACP|RTP','Une GPO peut configurer sécurité ou postes selon son lien, périmètre et filtrage.'],
['windows','gpresult','Quelle commande Windows affiche les stratégies réellement appliquées ?','gpresult /r','ip neigh|show vlan brief|df -h','gpresult permet de contrôler le résultat des GPO et leur périmètre.'],
['windows','kerberos','Quel facteur est crucial pour Kerberos ?','Horloges synchronisées','IP publiques|Désactiver DNS|Mettre les utilisateurs administrateurs','Un décalage d’heure excessif empêche l’usage correct des tickets Kerberos.'],
['windows','dhcp','Quelle option DHCP fournit le routeur par défaut ?','Option 3','Option 6|Option 15|Option 51','L’option 3 indique la passerelle ; l’option 6 les DNS ; l’option 51 la durée du bail.'],
['windows','scope','Comment éviter qu’une IP fixe de serveur soit distribuée à un client ?','Exclusion ou réservation adaptée dans le scope','Désactiver DNS|Créer un doublon de bail|Changer le nom NetBIOS','Le plan IP doit distinguer adresses fixes, réservées et distribuables.'],
['windows','ad2','Quel mécanisme permet à un second contrôleur de domaine de partager les données AD ?','Réplication AD DS','DFS-N uniquement|RTP|Un simple snapshot','AD DS réplique les partitions de l’annuaire ; vérifier DNS, sites et réplication.'],
['windows','ldap','Quel port TCP est habituel pour LDAPS ?','636','389|445|3389','LDAPS utilise habituellement TCP 636 avec TLS et validation du certificat.'],
['dfs','namespace','Quel service DFS permet un chemin logique unique pour plusieurs dossiers partagés ?','DFS Namespaces (DFS-N)','DFS Replication uniquement|DHCP|NFS','DFS-N présente un espace de noms et renvoie le client vers une cible SMB.'],
['dfs','replication','Quel service réplique les dossiers entre plusieurs serveurs Windows ?','DFS Replication (DFS-R)','DFS-N uniquement|Kerberos|Windows DNS','DFS-R réplique les fichiers de manière asynchrone entre membres d’un groupe de réplication.'],
['dfs','namespace-down','Que faut-il pour conserver l’accès si SRV-FIC01 tombe et qu’un second serveur DFS est ajouté ?','Une cible SMB de secours disponible, données cohérentes et espace de noms disponible','Une seule cible sur SRV-FIC01|Un DNS public|Un deuxième partage vide','DFS-N peut fournir des références vers des cibles disponibles ; DFS-R peut maintenir les données synchronisées sans garantir le zéro perte.'],
['dfs','backup','Pourquoi DFS-R ne remplace-t-il pas une sauvegarde ?','Une suppression ou corruption peut être répliquée','Il chiffre tous les fichiers|Il désactive SMB|Il empêche toute panne disque','La réplication propage aussi certaines modifications indésirables ; prévoir copies indépendantes et restaurations testées.'],
['dfs','permissions','Un utilisateur a lecture en partage SMB et modification en NTFS. Quel accès réseau effectif ?','Lecture','Modification|Contrôle total|Accès administrateur','Sur le réseau, permissions de partage et NTFS s’appliquent conjointement, selon groupes et refus.'],
['dfs','smb','Quel port TCP est utilisé habituellement par SMB moderne ?','445','3389|53|22','SMB direct sur TCP 445 est nécessaire entre clients autorisés et serveurs de fichiers.'],
['dfs','backlog','Quel indicateur montre les fichiers encore à répliquer entre membres DFS-R ?','Backlog de réplication','Bail DHCP|TTL DNS|Taux de perte SIP','Le backlog indique les mises à jour en attente ; l’état et le journal DFS-R complètent le diagnostic.'],
['dfs','conflict','Deux personnes modifient un même fichier sur deux cibles DFS-R. Quel risque ?','Conflit de versions, car DFS-R n’est pas un verrou distribué','Synchronisation synchrone garantie|RPO zéro garanti|Aucun risque','DFS-R ne fournit pas de verrouillage distribué ; des conflits sont possibles.'],
['dfs','namespace-type','Quel espace de noms peut utiliser les métadonnées Active Directory ?','Espace de noms basé sur le domaine','Partage local sans domaine|VLAN natif|NAT sortant','Un espace de noms de domaine permet un chemin logique de type \\\\domaine\\partages.'],
['dfs','test','Quel test valide réellement le service DFS ?','Tester la référence, les droits et un basculement contrôlé vers la cible secondaire','Tester uniquement ping|Supprimer le dossier source|Désactiver la sécurité','Vérifier disponibilité du chemin, cohérence des données, permissions et reprise.'],
['linux','ip','Quelle commande Linux indique les routes et la passerelle par défaut ?','ip route','ls -l|systemctl status ssh|free -m','ip route affiche la table de routage, dont default via la passerelle.'],
['linux','linux-dns','Quelle commande permet de diagnostiquer une résolution DNS ?','dig ou resolvectl query','chmod|fdisk|top','Tester directement le DNS interne, puis la résolution externe si nécessaire.'],
['linux','ss','Quelle commande liste les sockets d’écoute sur Linux ?','ss -lntup','df -h|id|ip neigh','ss permet de vérifier ports, protocole et processus à l’écoute.'],
['linux','logs','Comment consulter les logs systemd du serveur SSH ?','journalctl -u ssh','lsblk|passwd|ping','journalctl filtre le journal par unité (ssh ou sshd selon distribution).'],
['linux','ssh','Quelle mesure durcit un accès SSH d’administration ?','Clés, comptes nominatifs, filtrage et accès via bastion','Connexion root par mot de passe depuis Internet|Telnet public|Droits 777','Limiter les sources et privilèges, utiliser des clés et valider avant de couper les accès de secours.'],
['linux','linux-permissions','Quel mode permet au propriétaire de lire/écrire et au groupe de lire un fichier, sans accès autre ?','640','777|644|600','6 = lecture/écriture ; 4 = lecture ; 0 = aucun accès.'],
['linux','service','Quelle commande affiche l’état d’un service systemd ?','systemctl status service','ip route|chmod|dig','Vérifier l’état et les journaux avant de redémarrer.'],
['linux','cron','À quoi sert cron ?','Planifier des tâches récurrentes','Répartir le trafic HTTPS|Distribuer IP|Répliquer AD','Planifier avec un compte aux droits limités, journaliser et contrôler les retours.'],
['linux','ansible','Qu’entend-on par idempotence d’un playbook Ansible ?','Le rejouer converge vers le même état attendu sans changement inutile','Il détruit les VM à chaque exécution|Il contourne SSH|Il exige un accès root permanent','Préférer des modules déclaratifs, vérifier les changements et tester sur un groupe pilote.'],
['linux','vault','Comment protéger des secrets Ansible stockés dans un dépôt ?','Ansible Vault ou gestionnaire de secrets, accès limité','Les écrire en clair dans inventory|Les partager dans les logs|Mettre chmod 777','Chiffrer les secrets, gérer l’accès et éviter de les afficher dans les logs.'],
['firewall','state','Quel avantage présente un pare-feu stateful ?','Suivre l’état des connexions et autoriser les retours légitimes','Donner un accès réseau global|Remplacer TLS|Supprimer tout besoin de règles','Les états facilitent le traitement des flux retour autorisés selon la politique.'],
['firewall','default','Quelle politique de filtrage est recommandée entre VLAN ?','Refus par défaut, exceptions explicites nécessaires','Any vers any|Autoriser seulement les refus|Désactiver les logs','Appliquer le moindre privilège, sources et destinations précises, ports requis.'],
['firewall','nat','Quel mécanisme publie un service interne derrière une IP publique ?','NAT entrant (redirection de port), avec règle de filtrage','DHCP relay|DFS-N|STP','Une redirection NAT traduit la destination ; le filtrage autorise explicitement le flux.'],
['firewall','rules','Sur OPNsense, où examiner un paquet initié depuis le VLAN 20 ?','Sur les règles et logs de l’interface d’entrée VLAN 20','Uniquement sur WAN|Uniquement sur le serveur DNS|Uniquement sur le VLAN 30','Les règles d’interface examinent en général le trafic entrant par cette interface.'],
['firewall','ipsec','Quel VPN protège la liaison Google Cloud / réseau local dans le schéma ?','IPsec site-à-site','DFS-R|OpenVPN d’accès nomade uniquement|RDP','Le tunnel IPsec interconnecte les réseaux autorisés ; contrôler routes, paramètres et politiques.'],
['firewall','openvpn','À quoi sert OpenVPN SSL dans cette infrastructure ?','Accès distant administrateur contrôlé','Remplacer le VLAN DMZ|Assurer la réplication AD|Répartir les requêtes web','Il complète le VPN site-à-site ; limiter les droits des utilisateurs VPN et imposer des contrôles d’identité.'],
['firewall','guacamole','Quel est le rôle du bastion Guacamole ?','Centraliser et contrôler l’accès distant aux équipements','Distribuer les baux DHCP|Remplacer un SIEM|Servir de stockage PBS','Le bastion sert de point d’accès d’administration avec authentification, filtrage et traçabilité.'],
['firewall','filter-test','Quelle vérification prouve le cloisonnement des invités ?','Tests de flux attendus et tests de refus vers les VLAN internes','Ping Internet uniquement|Désactivation du pare-feu|Test depuis un poste administrateur seul','Recetter les flux autorisés et interdits depuis le bon réseau.'],
['ha','carp','Quel est le rôle de CARP sur les deux OPNsense ?','Partager une IP virtuelle avec basculement','Synchroniser les fichiers DFS|Distribuer les certificats|Attribuer automatiquement les VLAN','Un nœud maître porte la VIP ; le second peut la reprendre selon la configuration et le lien.'],
['ha','pfsync','Quel mécanisme synchronise les états des connexions entre pare-feu ?','pfsync','CARP seul|DHCP|STP','pfsync réplique les états du pare-feu ; la configuration est une synchronisation distincte.'],
['ha','vipdmz','Quelle passerelle configurer sur WEB01 et WEB02 ?','172.16.31.65','172.16.31.66|172.16.31.67|172.16.31.79','La VIP CARP de la DMZ est .65 ; les deux pare-feu possèdent les adresses .66 et .67.'],
['ha','vipsrv','Quelle VIP est prévue sur le VLAN 10 ?','172.16.31.1','172.16.31.0|172.16.31.64|172.16.30.1','Le schéma indique la VIP .1/26 ; les IP propres des deux pare-feu restent à définir.'],
['ha','split','Quel symptôme évoque un problème CARP grave ?','Les deux nœuds se déclarent maîtres pour la même VIP','Un nœud maître et un secours|Un DNS résout correctement|Un utilisateur ouvre un fichier','Contrôler la connectivité L2, les annonces CARP et les paramètres cohérents.'],
['ha','haproxy','Quel rôle HAProxy peut-il jouer devant deux serveurs web ?','Répartition du trafic avec contrôle de santé','Réplication du stockage VM|Distribution des baux|Authentification Kerberos obligatoire','Un proxy peut répartir vers des backends sains ; prendre en compte TLS et persistance de session.'],
['ha','health','Pourquoi configurer des health checks applicatifs ?','Écarter un backend qui ne fournit pas le service attendu','Garantir la sauvegarde des bases|Remplacer le monitoring complet|Désactiver TLS','Un serveur qui répond au ping peut avoir une application indisponible.'],
['ha','dependency','Que faut-il contrôler malgré deux serveurs WEB ?','Les dépendances communes (DNS, stockage, réseau, base, proxy)','Uniquement leur nom|Uniquement leur clavier|Rien, deux serveurs garantissent 100 %','La redondance ne supprime pas automatiquement les points uniques de défaillance.'],
['cyber','wazuh','Quel rôle Wazuh joue-t-il dans le schéma ?','Collecte et analyse de sécurité des événements','Serveur DNS|Proxy de sauvegarde|IPBX','Wazuh fournit des capacités SIEM/XDR, agents et détection selon la configuration.'],
['cyber','crowdsec','Quel est l’objectif de CrowdSec ?','Détecter des comportements malveillants et partager des décisions de blocage','Attribuer une IP fixe|Créer des GPO|Exporter la base PostgreSQL','CrowdSec analyse des signaux et peut appliquer des remédiations via composants compatibles.'],
['cyber','suricata','Quelle différence distingue Suricata en IDS et IPS ?','IDS alerte ; IPS peut bloquer selon les règles','IDS chiffre tout|IPS ne détecte rien|IDS remplace AD','L’IPS est en ligne ou utilise un mécanisme de blocage approprié ; calibrer les règles.'],
['cyber','siem','Quel est l’intérêt de centraliser les logs des serveurs et pare-feu ?','Corréler les événements et reconstituer une chronologie','Supprimer les alertes|Remplacer les sauvegardes|Autoriser tout accès','Préserver l’intégrité, synchroniser les horloges et limiter les droits de lecture.'],
['cyber','ransom','Un partage est chiffré sans autorisation. Quelle première réaction ?','Isoler le poste ou flux concerné et alerter selon procédure','Supprimer tous les logs|Brancher la sauvegarde vulnérable|Lancer une restauration sur le système compromis','Contenir, préserver les preuves, qualifier et assainir avant restauration.'],
['cyber','vaultwarden','Quel contrôle protège mieux le gestionnaire de mots de passe ?','MFA, TLS, mises à jour, accès limité et sauvegarde protégée','Accès public sans identifiants|Secrets dans les logs|Comptes partagés sans MFA','Les secrets sont critiques ; appliquer authentification forte, contrôle d’accès et suivi.'],
['cyber','patch','Comment choisir l’ordre des correctifs ?','Exposition, criticité, exploitation et impact métier','Toujours par ordre alphabétique|Uniquement la taille des paquets|Ne jamais mettre à jour','Évaluer le risque, tester, planifier une fenêtre et un retour arrière.'],
['cyber','mfa','Quel bénéfice apporte le MFA ?','Réduire le risque de compromission via un seul secret','Garantir l’absence de phishing|Remplacer l’ensemble du filtrage|Supprimer les mots de passe partout','Le MFA complète les autres contrôles ; privilégier des méthodes résistantes au phishing lorsque possible.'],
['virt','proxmox','Quel est le rôle d’un hyperviseur Proxmox VE ?','Exécuter et administrer des VM et conteneurs','Remplacer un switch physique|Héberger uniquement DNS|Chiffrer tous les fichiers','L’hyperviseur alloue CPU, RAM, stockage et interfaces virtuelles.'],
['virt','ovs','Quel rôle peut jouer Open vSwitch ?','Commutation virtuelle et transport des VLAN','Serveur PostgreSQL|Gestionnaire de mots de passe|SIEM','OVS relie des interfaces virtuelles aux réseaux et peut gérer le tagging VLAN.'],
['virt','snapshot','Pourquoi un snapshot n’est-il pas une vraie sauvegarde indépendante ?','Il dépend généralement du stockage et de la VM d’origine','Il est toujours hors site|Il garantit une restauration après toute panne|Il est toujours immuable','Un snapshot facilite un retour arrière court mais ne remplace pas une copie distincte.'],
['virt','quorum','À quoi sert le quorum dans un cluster ?','Éviter des décisions concurrentes après partition du cluster','Distribuer DNS|Augmenter automatiquement la RAM|Remplacer le réseau de stockage','Le quorum aide à maintenir une autorité de décision cohérente en cas de panne.'],
['virt','raid','Que ne protège pas RAID à lui seul ?','Suppression logique et ransomware','Certaines pannes de disque|Disponibilité selon le niveau|Reconstruction selon le niveau','RAID n’est pas une sauvegarde ; réaliser des copies indépendantes.'],
['virt','storage','Quelle différence entre stockage bloc et fichier ?','Bloc exposé en volume ; fichier accessible par partage','Bloc signifie uniquement cloud|Fichier signifie toujours disque local|Ils sont identiques','iSCSI expose des blocs ; SMB/NFS des fichiers.'],
['virt','capacity','Quels indicateurs dimensionnent un hôte de virtualisation ?','CPU, RAM, IOPS, capacité et besoins réseau','Nombre de claviers|Uniquement la RAM maximale du poste client|Uniquement les adresses IP','Inclure charge de pointe, marge, dépendances et ressources en cas de panne.'],
['backup','rpo','Que mesure le RPO ?','La perte de données maximale acceptable exprimée en durée','Le délai de restauration|La disponibilité mensuelle|La latence réseau','RPO compare la date du dernier point récupérable à l’incident.'],
['backup','rto','Que mesure le RTO ?','Le délai cible maximal de rétablissement du service','La perte de données acceptable|La taille d’une sauvegarde|Le temps de réplication uniquement','RTO concerne le rétablissement d’un service opérationnel au niveau attendu.'],
['backup','pca','À quoi sert le PCA ?','Maintenir les activités essentielles pendant une perturbation','Restaurer seulement les données informatiques|Planifier des mises à jour|Définir un masque réseau','Le PCA couvre la continuité métier, y compris les solutions dégradées non informatiques.'],
['backup','pci','À quoi sert le PCI, plan de continuité informatique ?','Maintenir les services informatiques critiques pendant la perturbation','Assurer uniquement la reprise métier après sinistre|Définir un mot de passe|Distribuer les téléphones','Le PCI décline le PCA pour le SI : redondance, bascule, disponibilité et procédures.'],
['backup','pra','À quoi sert le PRA ?','Organiser la reprise des activités après un sinistre','Empêcher toutes les pannes|Distribuer des IP|Configurer seulement DFS','Le PRA décrit les priorités métier, actions, responsabilités et validation du rétablissement.'],
['backup','pri','À quoi sert le PRI, plan de reprise informatique ?','Restaurer les composants et services du SI après sinistre','Maintenir tous les services sans interruption|Gérer uniquement la communication métier|Configurer une VLAN','Le PRI décline la reprise côté informatique : restauration, ordre des dépendances, tests et délais.'],
['backup','pbs','Quelle adresse héberge Proxmox Backup Server ?','172.16.30.194','172.16.31.11|172.16.31.14|172.16.30.226','Le PBS est dans le VLAN 30, dédié aux sauvegardes.'],
['backup','321','Quel principe désigne la règle 3-2-1 ?','3 copies, 2 types de supports, 1 copie hors site','3 VLAN, 2 DNS, 1 passerelle|3 snapshots sur le même disque|3 utilisateurs, 2 mots de passe, 1 groupe','Ajouter si possible une copie isolée ou immuable et des tests de restauration.'],
['backup','restore','Comment vérifier une sauvegarde ?','Restaurer dans un environnement contrôlé et tester le service','Regarder uniquement la taille|Tester le ping du PBS|Supprimer la copie de production','Les tests doivent vérifier données, applications, dépendances, intégrité et temps réel de reprise.'],
['backup','full','Pour une chaîne d’incrémentales classique, que faut-il restaurer ?','La complète suivie des incrémentales requises','Uniquement la dernière incrémentale|Uniquement la première|Le DNS','La chaîne doit rester cohérente et accessible ; selon l’outil la reconstitution peut être automatisée.'],
['backup','retention','À quoi sert une politique de rétention ?','Définir durée et versions conservées selon risques et besoins','Augmenter automatiquement le débit|Garantir RPO zéro|Supprimer toute ancienne copie immédiatement','Adapter rétention, capacité, coûts, protection, obligations et tests.'],
['monitor','prometheus','Que collecte principalement Prometheus ?','Métriques temporelles','Baux DHCP|Fichiers DFS uniquement|Tickets Kerberos','Prometheus récupère et conserve des séries temporelles à partir de cibles et exportateurs.'],
['monitor','grafana','Quel est le rôle de Grafana ?','Visualiser les métriques et tableaux de bord','Attribuer des VLAN|Remplacer Wazuh|Héberger les baux IP','Grafana affiche les données de sources telles que Prometheus et peut gérer des alertes selon configuration.'],
['monitor','alert','Que doit contenir une alerte d’exploitation utile ?','Service, seuil, durée, contexte et action possible','Seulement un numéro aléatoire|Seulement la couleur|Tous les logs sans filtre','Définir des seuils pertinents, réduire le bruit et documenter la procédure.'],
['monitor','latency','Un site répond mais son temps de réponse augmente. Quelle mesure aide ?','Latence applicative et taux d’erreurs','Taille du nom de domaine|Nombre de VLAN|Nombre de mots de passe','Mesurer symptômes et dépendances, pas seulement la disponibilité binaire.'],
['monitor','ntp','Pourquoi NTP est utile à la supervision et au SIEM ?','Synchroniser les horloges pour comparer événements et métriques','Distribuer des noms DNS|Garantir le chiffrement|Remplacer LDAP','Des timestamps cohérents facilitent la corrélation et l’analyse.'],
['monitor','change','Avant un changement de règles, quelle précaution ?','Sauvegarder la configuration et préparer retour arrière et recette','Supprimer les règles existantes|Changer tous les VLAN|Abandonner la documentation','Un changement doit être autorisé, testé, documenté et réversible.'],
['voip','sip','Quel protocole établit une session d’appel IP ?','SIP','RTP|SMB|NTP','SIP gère la signalisation d’appel ; RTP transporte souvent les médias.'],
['voip','rtp','Quel protocole transporte couramment la voix d’un appel ?','RTP','DNS|SIP uniquement|LDAP','RTP transporte les flux média ; la signalisation et les médias peuvent suivre des chemins distincts.'],
['voip','asterisk','Quel équipement logiciel fournit l’IPBX prévu ?','Asterisk','Prometheus|CrowdSec|DFS-R','Le schéma prévoit Asterisk dans une VM Debian du VLAN 10, à 172.16.31.17.'],
['voip','qos','Pourquoi prioriser la voix avec QoS ?','Réduire les effets de congestion, gigue et pertes','Garantir un débit Internet illimité|Chiffrer automatiquement SIP|Augmenter le nombre d’IP','La voix est sensible aux délais, à la gigue et aux pertes ; la QoS répartit la capacité existante.'],
['voip','vlan','Quel VLAN est dédié aux téléphones IP ?','VLAN 60','VLAN 30|VLAN 40|VLAN 70','Le VLAN 60 172.16.31.128/25 permet 126 hôtes utilisables, passerelle comprise.'],
['voip','audio','Un appel s’établit mais la voix ne passe pas dans un sens. Quelle piste ?','Flux RTP et NAT/filtrage média','Mauvaise GPO de bureau|DNS MX|Rétention PBS','Vérifier signalisation, ports RTP configurés, chemin aller/retour et NAT adapté.'],
['cloud','dmz','Pourquoi placer WEB01 et WEB02 en DMZ ?','Limiter le risque d’exposition directe du réseau interne','Donner un accès illimité aux serveurs|Désactiver le filtrage|Remplacer le DNS interne','La DMZ sépare les services exposés des ressources internes ; n’autoriser que les flux requis.'],
['cloud','armor','Quel rôle Google Cloud Armor joue-t-il dans l’architecture cible ?','Politique WAF attachée au backend du load balancer compatible','Serveur LDAP|Hyperviseur local|Bastion SSH','Cloud Armor protège certains services exposés par des règles ; il complète le filtrage local.'],
['cloud','lb','Quel service frontal répartit le trafic HTTPS vers des backends ?','Google Cloud HTTPS Load Balancer','Cloud DNS uniquement|PBS|IPBX','Le load balancer HTTPS peut répartir le trafic selon les backends et leur état de santé.'],
['cloud','neg','À quoi sert un hybrid NEG dans l’architecture cible ?','Référencer des endpoints de backends hors du VPC selon la connectivité prévue','Répliquer les DNS AD|Créer les comptes Windows|Distribuer les VLAN','Vérifier la compatibilité régionale, les routes, les health checks et le réseau hybride.'],
['cloud','postgres','Quel port TCP est usuel pour PostgreSQL ?','5432','3306|445|6379','PostgreSQL utilise généralement TCP 5432, configurable ; limiter aux applications autorisées.'],
['cloud','db-access','Quel flux autoriser si une application en DMZ doit accéder à PostgreSQL ?','Uniquement les serveurs applicatifs autorisés vers SRV-BDD01 sur le port configuré','Tout WAN vers VLAN 10|Toute DMZ vers tout VLAN 10|SMB entrant sur tous les serveurs','Créer une exception précise, authentification dédiée et chiffrement selon le besoin.'],
['cloud','db-restore','Quel mécanisme PostgreSQL peut contribuer à une reprise à un instant donné ?','Sauvegarde de base et archivage WAL cohérent','Snapshot seul sans vérification|Export de mots de passe|Uniquement NAT','Le PITR utilise une copie de base et les journaux WAL nécessaires ; tester la récupération et sa rétention.'],
['cloud','tls','Quel contrôle valide l’identité du serveur HTTPS ?','Validation du certificat et du nom d’hôte','Un ping réussi|L’adresse MAC du client|Un bail DHCP','TLS protège l’échange ; vérifier la chaîne de confiance, les noms et la date de validité.']
];
AIS_FACTS.forEach(([theme,id,prompt,answer,wrong,why],i)=>{
 aisQ(theme,id,i%3+1,prompt,answer,wrong.split('|'),why);
 aisExercise('qrc',theme,id,AIS_THEMES.find(t=>t.id==='ais-'+theme).name+' — '+id,'Réponds en 2 à 4 lignes, avec les termes techniques précis.',prompt,answer+'. '+why,['Réponse exacte','Rôle ou justification technique correctement expliqué']);
});
// Exercices d'adressage contextualisés et calculs de continuité.
const oct=n=>n.split('.').map(Number);
const ipStr=(a,b)=>a.slice(0,3).join('.')+'.'+b;
AIS_VLANS.forEach(([v,label,network,prefix])=>{
 const a=oct(network), last=a[3], size=2**(32-prefix), end=last+size-1, hosts=size-2;
 const ident='v'+v, context='VLAN '+v+' '+label+' : '+network+'/'+prefix+'.';
 [
 ['hosts','Combien d’adresses hôtes utilisables offre le VLAN '+v+' ? ',String(hosts),[String(size),String(size/2-2),String(size*2-2)],'2^'+(32-prefix)+' − 2 = '+hosts+' hôtes.'],
 ['broadcast','Quelle est l’adresse de diffusion du VLAN '+v+' ? ',ipStr(a,end),[ipStr(a,end-1),network,ipStr(a,last+1)],'Le bloc couvre '+network+' à '+ipStr(a,end)+'.'],
 ['first','Quelle est la première adresse hôte utilisable du VLAN '+v+' ? ',ipStr(a,last+1),[network,ipStr(a,last+2),ipStr(a,end)],'L’adresse réseau est réservée ; le premier hôte est à réseau + 1.'],
 ['last','Quelle est la dernière adresse hôte utilisable du VLAN '+v+' ? ',ipStr(a,end-1),[ipStr(a,end),ipStr(a,last+1),network],'La dernière adresse utilisable précède la diffusion.'],
 ['mask','Quel masque décimal correspond au /'+prefix+' du VLAN '+v+' ? ', '255.255.255.'+(256-size),['255.255.255.'+(256-size/2),'255.255.255.'+(256-size*2),'255.255.255.255'],'Le nombre de bits hôtes est '+(32-prefix)+'.'],
 ['network','Quel réseau contient l’adresse '+ipStr(a,last+5)+'/'+prefix+' ? ',network,[ipStr(a,last+5),ipStr(a,last+1),ipStr(a,end)],'Le bloc de '+size+' adresses commence à '+network+'.'],
 ['usable','Quelle adresse est valide comme hôte du VLAN '+v+' ? ',ipStr(a,last+4),[network,ipStr(a,end),a[0]+'.'+a[1]+'.'+(a[2]===30?31:30)+'.'+last],'Les adresses réseau et broadcast ne sont pas attribuables ; l’autre sous-réseau est hors bloc.'],
 ['range','Quelle plage correspond aux hôtes utilisables du VLAN '+v+' ? ',ipStr(a,last+1)+' – '+ipStr(a,end-1),[network+' – '+ipStr(a,end),network+' – '+ipStr(a,end-1),ipStr(a,last+1)+' – '+ipStr(a,end)],'Retirer la première et la dernière adresse du bloc.']
 ].forEach(([id,prompt,answer,wrong,why])=>aisQ('network',ident+'-'+id,2,context+' '+prompt,answer,wrong,why));
 aisExercise('qrc','network',ident,'Calcul VLSM — '+label,context,'Donne le réseau, le masque, la diffusion, la plage utilisable et la capacité.',network+', masque 255.255.255.'+(256-size)+', diffusion '+ipStr(a,end)+', hôtes '+ipStr(a,last+1)+' à '+ipStr(a,end-1)+' ; '+hosts+' hôtes.',['Réseau et masque','Diffusion et plage','Capacité']);
});
AIS_HOSTS.forEach(([name,ip,role,v],i)=>{
 const distractors=AIS_HOSTS.filter(x=>x[1]!==ip).map(x=>x[1]);
 aisQ('network','host-'+i,1,'Selon le plan AIS, quelle adresse est attribuée à '+name+' ?',ip,distractors.slice(i%7,i%7+3),'Le schéma indique '+name+' à '+ip+' dans le VLAN '+v+'. '+role+'.');
 aisQ('network','segment-'+i,1,'Dans quel VLAN est placé '+name+' ('+ip+') ?', 'VLAN '+v,[10,20,30,40,50,60,70].filter(x=>x!==v).slice(0,3).map(x=>'VLAN '+x),'Le plan segmente les équipements selon leur rôle : '+role+'.');
});
const AIS_RECOVERY_SCENARIOS=[
 ['AD','SRV-AD01',15,60],['Fichiers','SRV-FIC01',30,120],['Web','WEB01 et WEB02',10,30],['VoIP','Asterisk (cible)',15,45],['Base','PostgreSQL (cible)',5,60],['Bastion','Guacamole',30,60],['Supervision','Grafana / Prometheus',60,120],['Sécurité','Wazuh',20,90],['Projet','SRV-PROJET',120,240],['Automatisation','SRV-ANSIBLE',60,180],['Secrets','VaultWarden',15,30],['Sauvegarde','PBS',60,240]
];
AIS_RECOVERY_SCENARIOS.forEach(([label,service,rpo,rto],i)=>{
 for(let j=0;j<4;j++){
  const gap=rpo+[0,5,-Math.min(rpo-1,5),10][j], duration=rto+[10,0,-Math.min(rto-1,10),20][j];
  const ctx=service+' : objectif RPO '+rpo+' min, RTO '+rto+' min. Dernière copie saine '+gap+' min avant la panne ; service rétabli '+duration+' min après.';
  const verdict=(gap<=rpo?'RPO respecté':'RPO dépassé')+', '+(duration<=rto?'RTO respecté':'RTO dépassé');
  if(j<3)aisQ('backup','recovery-'+i+'-'+j,3,ctx+' Quel bilan ? ',verdict,['RPO respecté, RTO respecté','RPO respecté, RTO dépassé','RPO dépassé, RTO respecté','RPO dépassé, RTO dépassé'].filter(x=>x!==verdict),'Perte potentielle : '+gap+' min ; reprise : '+duration+' min. '+verdict+'.');
  else aisQ('backup','recovery-'+i+'-'+j,2,ctx+' Quelle perte de données potentielle mesurer ?',gap+' min',[rto+' min', (gap+1)+' min',(gap+2)+' min'].filter((x,k,a)=>x!==gap+' min'&&a.indexOf(x)===k).concat([(gap+3)+' min']).slice(0,3),'La différence entre incident et dernier point sain est '+gap+' min ; elle ne correspond pas au temps de reprise.');
  aisExercise('qrc','backup','recovery-'+i+'-'+j,'RPO/RTO — '+label+' · situation '+(j+1),ctx,'Calcule les deux durées réelles et compare-les aux objectifs.',gap+' minutes de perte potentielle ; '+duration+' minutes de reprise. '+verdict+'.',['Perte potentielle et RPO','Durée de reprise et RTO']);
 }
});
// Les notions de continuité sont aussi injectées dans le parcours TSIC, sans
// décaler les identifiants des questions, ni modifier les anciennes notes.
const CONTINUITY_FACTS=AIS_FACTS.filter(x=>x[0]==='backup'&&['rpo','rto','pca','pci','pra','pri'].includes(x[1]));
CONTINUITY_FACTS.forEach(([,id,prompt,answer,wrong,why])=>{
 addQ('system','backup',2,prompt,answer,wrong.split('|'),why);
 const row=['system',id.toUpperCase()+' — continuité',prompt,answer+'. '+why,'Définition correcte|Rôle et distinction correctement expliqués'];
 TSIC_QRC.push(row);
 WRITING_EXERCISES.push({id:'tsic-qrc-cont-'+id,title:row[1],module:'system',scenario:'Préparation TSIC : continuité d’un service public.',questions:[{prompt,model:row[3],rubric:row[4].split('|')}],tips:'Distingue les objectifs de durée des plans métier et informatiques.'});
});
MODULES.find(m=>m.id==='system').lessons.find(l=>l[0]==='backup')[4].push(['PCI et PRI','Le PCI (plan de continuité informatique) décline le PCA pour maintenir les services SI critiques pendant une crise. Le PRI (plan de reprise informatique) décline le PRA en organisant la restauration du SI, selon les objectifs RPO et RTO. La terminologie peut varier selon l’organisation.']);
const AIS_INCIDENTS=[
 ['network','apipa','Poste Windows VLAN 20 en APIPA','Le poste obtient 169.254.8.9, le lien Ethernet est actif. Les autres VLAN ont des baux.','Contrôler le port access VLAN 20, le trunk, la liaison au relais DHCP, le scope 172.16.30.0/25 et les logs DHCP ; renouveler le bail puis valider IP, masque, DNS et passerelle.','Bail valide et connexion au domaine ; vérifier aussi que les invités n’accèdent pas aux serveurs.'],
 ['network','trunk','VLAN DMZ absent du trunk','Les deux WEB sont joignables entre eux mais pas via la passerelle .65 depuis le réseau d’administration. Le VLAN 70 est absent de la liste des VLAN autorisés sur un trunk.','Ajouter VLAN 70 aux trunks concernés après vérification des deux côtés et de la configuration OVS/OPNsense ; tester ARP, VIP et accès autorisé.','Vérifier SSH depuis VLAN 50 si prévu, et absence de flux non autorisés depuis DMZ vers VLAN 10.'],
 ['network','capacity','Dimensionnement téléphones','Le VLAN 60 doit passer de 30 à 100 téléphones. Le plan prévoit 172.16.31.128/25 et VIP .129.','/25 offre 126 hôtes, donc 125 après passerelle ; 100 téléphones tiennent avec 25 adresses restantes hors autres réservations. Prévoir scope et exclusions.','Vérifier la plage DHCP .130–.254, les réservations et le nombre réel de baux ; conserver marge.'],
 ['network','lacp','Agrégation à moitié active','Un membre du LAG ne participe pas après changement sur un switch. Le trafic passe sur le second lien.','Comparer mode LACP actif/passif, les VLAN, vitesse et duplex, état des ports et groupe d’agrégation des deux côtés. Corriger et surveiller sans créer de boucle.','Les deux membres participent ; tester perte contrôlée d’un lien, erreurs et disponibilité du VLAN.'],
 ['windows','dns','Impossible de joindre le domaine','Un Linux Mint VLAN 20 atteint 172.16.31.10 par IP, mais realm discover échoue. Le DNS configuré est public.','Configurer le DNS AD, vérifier résolution du domaine et enregistrements SRV LDAP/Kerberos, NTP, règles inter-VLAN et état du contrôleur ; relancer realm discover.','Valider jonction au domaine et connexion avec compte autorisé, sans ouvrir globalement les flux.'],
 ['windows','gpo','GPO non appliquée','Un poste Windows du VLAN 20 a rejoint le domaine mais ne reçoit pas la stratégie de verrouillage.','Vérifier OU, liens GPO, filtrage de sécurité, héritage, DNS, temps, accès SYSVOL et gpresult /r ; appliquer gpupdate après correction.','Contrôler gpresult, état de la politique et vérifier un poste pilote avant généralisation.'],
 ['windows','dhcp','Mauvaise passerelle distribuée','Des clients VLAN 20 obtiennent des IP correctes mais aucun accès au serveur AD. L’option 3 indique une passerelle du VLAN 40.','Corriger l’option 3 du scope VLAN 20 en utilisant la passerelle prévue dans son réseau, contrôler option DNS, renouveler bail et tester routage.','ipconfig /all, ping passerelle si autorisé, résolution SRV, connexion métier et isolation du VLAN invité.'],
 ['dfs','failover','Panne du serveur de fichiers','SRV-FIC01 (172.16.31.14) est indisponible. Dans l’exercice, une seconde cible DFS-R a été ajoutée au VLAN 10.','Vérifier l’espace de noms et les références DFS, état secondaire, partage SMB et droits, backlog et cohérence. Orienter les clients vers une cible saine ; mesurer le RTO.','Tester accès via chemin logique, droits, cohérence des fichiers et reprise ; restaurer depuis sauvegarde si les versions sont corrompues.'],
 ['dfs','backlog','Réplication DFS en retard','Dans l’extension DFS prévue, des fichiers ajoutés sur une cible ne sont pas présents sur l’autre.','Vérifier état service DFS-R et événements, configuration du groupe, backlog, connectivité/ports, espace de staging et disque. Ne pas réinitialiser sans diagnostic.','Vérifier disparition progressive du backlog, fichier témoin non sensible et cohérence ; mesurer impact RPO.'],
 ['dfs','permissions','Accès refusé au partage','Un utilisateur peut parcourir le namespace DFS mais ne peut pas ouvrir un dossier SMB.','Contrôler la référence vers la bonne cible, groupes AD, droits SMB et NTFS effectifs, refus explicites et renouvellement de session. Corriger au moindre privilège.','Tester un utilisateur autorisé et un non autorisé, vérifier que les droits sont identiques sur les cibles prévues.'],
 ['linux','route','Serveur Linux sans Internet','La VM Linux peut joindre sa passerelle mais pas une IP externe ; DNS n’est pas encore testé.','Vérifier ip addr, ip route, état de l’interface et route par défaut, puis logs OPNsense et NAT sortant ; ne pas supposer que DNS est en cause.','Tester connectivité IP, résolution DNS et accès HTTPS autorisé ; confirmer absence de nouveaux flux inutiles.'],
 ['linux','ssh','Bastion ne peut pas ouvrir SSH','Guacamole (172.16.30.226) ne peut pas joindre un serveur Linux sur TCP 22.','Contrôler routage VLAN 50 vers VLAN 10, règles OPNsense, écoute ss -lntup, état service SSH, pare-feu local et logs ; vérifier authentification séparément.','Test depuis bastion autorisé, test de refus depuis VLAN 40, contrôle des journaux et clés.'],
 ['linux','ansible','Déploiement Ansible échoue','SRV-ANSIBLE peut joindre les hôtes mais le playbook échoue sur certains avec Permission denied.','Vérifier inventaire, utilisateurs, clés et sudo/become limité, état des hôtes et journaux sans exposer de secrets. Tester un groupe pilote.','Exécuter en mode vérification si adapté, déployer par lots et vérifier idempotence puis documenter.'],
 ['firewall','guest','Invités accèdent au domaine','Un client du VLAN 40 peut joindre SRV-AD01 sur des ports internes qui ne sont pas requis.','Identifier la règle trop large à l’entrée VLAN 40, limiter sources, destinations et services, conserver uniquement Internet et dépendances autorisées. Vérifier l’ordre des règles.','Tester refus vers VLAN 10/30/50 et maintien des services invités prévus ; surveiller logs.'],
 ['firewall','vpn','Tunnel IPsec actif sans trafic','Le tunnel Google Cloud vers le local apparaît actif, mais les backends web ne répondent pas.','Vérifier routes aller/retour, préfixes annoncés, sélecteurs/politiques selon type de tunnel, filtrage OPNsense, règles cloud et santé applicative.','Tester service depuis la source cloud autorisée, vérifier réponses et logs ; écarter les problèmes de MTU si symptômes.'],
 ['firewall','bastion','Administration depuis le VLAN utilisateur','Un technicien utilise directement RDP vers un serveur depuis VLAN 20.','Vérifier la procédure, fermer les flux d’administration non prévus, privilégier VLAN 50/bastion avec authentification, comptes dédiés et journalisation.','Le bastion reste accessible aux administrateurs autorisés ; RDP direct depuis VLAN 20 et invités est refusé.'],
 ['ha','carp','OPNsense maître en panne','OPNsense 1 est indisponible ; WEB01 et WEB02 utilisent 172.16.31.65 comme passerelle.','OPNsense 2 doit reprendre la VIP .65 via CARP. Vérifier état CARP, connectivité L2, pfsync, routes et règles ; tester accès au service et mesurer la bascule.','Vérifier une session neuve, disponibilité web, taux de perte et comportement des connexions existantes ; documenter le RTO.'],
 ['ha','split','Deux maîtres CARP','Les deux OPNsense déclarent MASTER pour la même VIP DMZ. Les clients observent des coupures.','Rechercher cloisonnement L2 et annonces CARP bloquées, VHID/configurations incohérents, problèmes de virtualisation et interface. Éviter conflit IP pendant correction.','Un seul MASTER et un BACKUP ; test bascule contrôlé et vérification ARP, règles et états.'],
 ['ha','health','WEB02 répond mais renvoie 503','Le proxy présente occasionnellement des erreurs ; WEB02 répond au ping mais renvoie HTTP 503.','Contrôler logs web et proxy, écoute HTTPS et dépendances, health check applicatif avec code attendu ; retirer temporairement WEB02 du pool si nécessaire.','WEB01 sert le trafic, réparation WEB02 puis réintégration après health checks et tests.'],
 ['cyber','wazuh','Alerte d’authentification inhabituelle','Wazuh signale des tentatives nombreuses sur un compte d’administration.','Qualifier l’alerte, corréler AD, bastion, pare-feu et horaires ; protéger le compte selon procédure et limiter les flux compromis ; préserver traces et informer sécurité.','Confirmer absence d’accès indû, revoir MFA et privilèges, documenter incident et ajuster détection.'],
 ['cyber','ransom','Fichiers chiffrés sur SRV-FIC01','Des fichiers deviennent illisibles sur le partage et une activité anormale est détectée.','Contenir le poste/service concerné, alerter, préserver preuves, identifier périmètre, assainir et sélectionner un point de sauvegarde sain ; éviter la propagation DFS.','Restaurer sur environnement contrôlé, mesurer RPO/RTO, valider droits et données puis surveiller.'],
 ['cyber','vault','Compte VaultWarden suspect','Des connexions inattendues au gestionnaire de mots de passe sont signalées.','Suivre procédure incident, protéger compte, révoquer sessions et renouveler secrets concernés selon périmètre, vérifier MFA et journaux ; préserver éléments utiles.','Vérifier accès autorisés, absence de sessions suspectes, restauration de secours et prévention.'],
 ['virt','ovs','VM déplacée dans le mauvais VLAN','Une VM serveur reçoit une adresse utilisateur du VLAN 20 au lieu d’une adresse du VLAN 10.','Vérifier tag VLAN de la NIC virtuelle, OVS, port trunk et configuration DHCP. Corriger le tag et reconfigurer IP selon plan.','Valider IP attendue, routage, accès depuis réseaux autorisés et refus invités.'],
 ['virt','disk','Stockage hyperviseur presque plein','L’espace disponible diminue fortement et les écritures VM ralentissent.','Identifier consommation, snapshots, journaux, IOPS et croissance. Éviter suppressions arbitraires ; planifier nettoyage/extension et sauvegarde.','Mesurer espace et latence après action, valider VM et alertes de capacité.'],
 ['backup','pbs','Sauvegarde PBS inaccessible','PBS 172.16.30.194 ne reçoit plus les sauvegardes des hyperviseurs.','Vérifier reachabilité VLAN 30, règles de flux et route, service PBS, certificats/authentification, stockage, tâches et logs. Restaurer la configuration conforme.','Lancer une sauvegarde test et restauration isolée, vérifier rétention, RPO/RTO et alertes.'],
 ['backup','restore','Reprise après perte du serveur AD','Le contrôleur de domaine est perdu et les clients ne peuvent plus se connecter. Une copie cohérente existe.','Déclencher le PRI aligné sur le PRA, vérifier sauvegarde saine et dépendances DNS/temps, restaurer selon procédure AD adaptée au nombre de DC, contrôler cohérence et identité.','Valider DNS SRV, authentification, GPO et, s’il existe, réplication AD ; mesurer RTO et RPO.'],
 ['monitor','missing','Prometheus ne collecte plus une cible','Grafana affiche une courbe vide pour un serveur, mais l’application semble fonctionner.','Contrôler état de la cible dans Prometheus, exportateur, adresse et réseau, TLS/authentification et règle de scrape. Distinguer panne métrique et panne réelle.','Confirmer reprise des métriques et alerte de cible manquante ; comparer horodatages et disponibilité métier.'],
 ['voip','oneway','Audio dans un seul sens','Dans la cible Asterisk, la signalisation SIP fonctionne mais un appel n’a pas d’audio retour.','Vérifier les adresses de média négociées, plage RTP configurée, flux aller/retour, règles VLAN 60 vers IPBX, NAT et journaux ; éviter l’ouverture globale.','Appel bidirectionnel, perte/gigue/latence acceptable, test de refus de flux non nécessaires.'],
 ['cloud','db','Application web ne joint plus PostgreSQL','Dans l’architecture cible, WEB01 est opérationnel mais échoue à se connecter à SRV-BDD01 172.16.31.18.','Tester TCP 5432 si port configuré, règles DMZ vers DB, service et écoute, pg_hba.conf, authentification TLS et logs ; ne pas rendre la base publique.','Valider requête avec compte applicatif limité, refus autres sources, journalisation et sauvegarde DB.'],
 ['cloud','neg','Backend hybride déclaré unhealthy','Le load balancer Google Cloud ne voit plus un serveur web local comme sain.','Vérifier adresse et port du backend, health check, routes via VPN, règles de firewall des sources de contrôle et service HTTPS ; comparer WEB01 et WEB02.','Contrôles verts, requêtes HTTPS réelles et refus des accès non autorisés ; tester bascule backend.']
];
AIS_INCIDENTS.forEach(([theme,id,title,scenario,fix,test])=>{
 aisExercise('case',theme,id+'-analyse',title+' — intervention',scenario,'Propose un diagnostic ordonné et des actions de correction. Justifie-les.',fix,['Diagnostic cohérent avec les indices','Actions techniques précises','Maintien de la sécurité']);
 aisExercise('case',theme,id+'-recette',title+' — recette',scenario+' La correction est effectuée.','Quels tests et éléments de preuve permettent de valider la correction ?',test,['Test de service mesurable','Test de sécurité ou de résilience','Validation et documentation']);
 aisExercise('diagnostic',theme,id,title,scenario,'Identifie la cause probable ou la piste prioritaire. Donne les vérifications avant intervention.',fix,['Hypothèse pertinente','Vérifications techniques','Correction proportionnée']);
});
// Questions de soutenance centrées sur les choix, limites et validation.
// Les thèmes sont sélectionnés équitablement ci-dessous.
for(const theme of AIS_THEMES){
 const facts=AIS_FACTS.filter(x=>'ais-'+x[0]===theme.id);
 facts.slice(0,theme.id==='ais-backup'?6:4).forEach(([t,id,prompt,answer,wrong,why])=>{
  aisExercise('jury',t,id,theme.name+' — '+id,'Le jury t’interroge sur ton projet AIS. La solution peut être une évolution prévue, pas nécessairement installée.','Explique à l’oral : '+prompt+' Justifie le choix et donne une limite ou un contrôle pertinent.',answer+'. '+why,['Choix ou définition correcte','Justification liée à l’infrastructure','Limite ou vérification pertinente']);
 });
}
const AS_QUEST=(id)=>AIS_QUESTIONS.find(q=>q.id==='ais-q-'+id);
const AS_EX=(kind,id)=>AIS_EXERCISES.find(e=>e.id==='ais-'+kind+'-'+id).questions[0];
function aisExam(id,title,modules,technicalIds,caseIds,dossier){
 const technical=technicalIds.map(x=>({...AS_EX('qrc',x),rubric:['Réponse correcte et suffisamment complète']}));
 const cases=caseIds.map(([x,kind,n])=>{const q=AS_EX('case',x+'-'+kind);const e=AIS_EXERCISES.find(e=>e.id==='ais-case-'+x+'-'+kind);return {...q,prompt:e.title+' : '+e.scenario+' '+q.prompt,rubric:[...q.rubric,...(n===4?['Justification et priorisation adaptées']:[])]}});
 AIS_EXAMS.push({id:'ais-exam-'+id,title,module:'ais-all',mcq:modules.map(AS_QUEST),technical,cases,dossier});
}
aisExam('1','Examen blanc AIS — Infrastructure et disponibilité',['supernet','v20-hosts','trunk','relay','dns','carp','pfsync','vipdmz','health','guest'],['vipdmz','pfsync','relay','trunk','rto'],[['carp','analyse',4],['trunk','recette',3],['health','analyse',3]],[['Contexte','Le plan AIS repose sur 172.16.30.0/23 et des VLAN segmentés. La DMZ 172.16.31.64/28 contient WEB01 .68 et WEB02 .69. OPNsense 1 .66 et OPNsense 2 .67 partagent la VIP .65.'],['Incident','OPNsense 1 est en panne et une alerte web est remontée. Certains trunks ont été modifiés. Le filtrage des invités doit rester strict.']]);
aisExam('2','Examen blanc AIS — Systèmes, DFS et continuité',['namespace','replication','backlog','permissions','backup','rpo','rto','pca','pci','pri'],['namespace','replication','rpo','pca','pri'],[['failover','analyse',4],['backlog','recette',3],['ransom','analyse',3]],[['Contexte','SRV-FIC01 en VLAN 10. Pour le sujet, une seconde cible DFS-R est supposée déployée. PBS dans VLAN 30. Objectif de disponibilité du partage et protection contre les corruptions.'],['Incident','Un poste client présente une activité anormale. La cible primaire est indisponible. Vérifier les données répliquées avant de rétablir les accès.']]);
aisExam('3','Examen blanc AIS — Cybersécurité et architecture hybride',['dmz','armor','ipsec','openvpn','neg','wazuh','crowdsec','guacamole','postgres','db-access'],['armor','ipsec','wazuh','postgres','mfa'],[['vpn','analyse',4],['neg','recette',3],['db','analyse',3]],[['Contexte','Architecture cible Google Cloud HTTPS Load Balancer et Cloud Armor, liaison IPsec vers les backends WEB01 et WEB02. PostgreSQL est une évolution prévue à .18.'],['Incident','Les health checks signalent une panne. Une alerte d’accès anormal a également été détectée. Conserver un cloisonnement strict.']]);
// Questions supplémentaires : associer les services réels du schéma aux rôles.
AIS_HOSTS.forEach(([name,ip,role,v],i)=>{
 const other=AIS_HOSTS.filter(x=>x[2]!==role).slice(0,3).map(x=>x[2]);
 aisQ('network','role-'+i,1,'Quel rôle le schéma associe-t-il à '+name+' ('+ip+') ?',role,other,'Rôle indiqué dans le schéma : '+role+'.');
});
const AIS_DIAG_MCQ=[
 ['network','apipa','Quelle piste vérifier en premier ?','Port du VLAN 20, trunk et relais DHCP','Changer le serveur web|Remplacer le certificat Cloud Armor|Modifier le domaine DNS public'],
 ['network','trunk','Quelle correction correspond à l’indice fourni ?','Rétablir VLAN 70 sur les trunks concernés','Changer le masque de WEB01 en /8|Déplacer les WEB en VLAN 20|Remplacer le PBS'],
 ['network','capacity','Combien d’adresses restent après 100 téléphones et une passerelle ?','25','26|24|0'],
 ['network','lacp','Quel contrôle est pertinent ?','État des membres et paramètres LACP aux deux extrémités','Faire une redirection NAT|Changer la rétention|Créer une GPO'],
 ['windows','dns','Quel réglage contrôler en premier ?','DNS interne et résolution des SRV AD','DNS public uniquement|Port PostgreSQL|Gigue RTP'],
 ['windows','gpo','Quel outil montre le résultat effectif ?','gpresult /r','ip neigh|ss -lntup|dfsrmig /getglobalstate'],
 ['windows','dhcp','Quelle option corriger ?','DHCP 3 (passerelle)','DHCP 51 (durée)|DHCP 15 (domaine)|DHCP 6 uniquement'],
 ['dfs','failover','Quel élément garantit le fonctionnement du chemin logique ?','Référence DFS vers une cible SMB saine et accessible','Même IP sur les deux serveurs|Sauvegarde effacée|Port SMTP ouvert'],
 ['dfs','backlog','Quelle mesure montre les mises à jour en attente ?','Backlog DFS-R','TTL ICMP|MOS VoIP|CPU du téléphone'],
 ['dfs','permissions','Quel contrôle explique potentiellement ce refus ?','Droits SMB et NTFS sur la cible réelle','Exclusivement TTL DNS|RPO du pare-feu|Numéro VLAN de PBS'],
 ['linux','route','Quelle commande donne la route par défaut ?','ip route','chmod 640|lsblk|crontab -l'],
 ['linux','ssh','Quel test local permet de distinguer service arrêté et filtrage ?','Vérifier écoute sur TCP 22 avec ss et état du service','Changer le mot de passe AD|Interroger Cloud Armor|Faire un export PostgreSQL'],
 ['linux','ansible','Quelle mesure traite directement l’erreur ?','Vérifier utilisateur SSH, clés et privilèges become','Désactiver les erreurs|Ouvrir tous les ports|Changer le VLAN de PBS'],
 ['firewall','guest','Quelle correction est la plus sûre ?','Restreindre les règles entrantes du VLAN 40 aux services prévus','Autoriser WAN vers serveurs|Désactiver les journaux|Ajouter une règle any any'],
 ['firewall','vpn','Que vérifier malgré le tunnel actif ?','Routes aller/retour, politiques et règles de filtrage','SMB uniquement|LACP du poste utilisateur|Rétention de logs Windows uniquement'],
 ['firewall','bastion','Quelle conception respecter ?','Utiliser un bastion d’administration et des flux limités','RDP direct depuis invités|Accès administrateur partagé|Autoriser SSH depuis WAN'],
 ['ha','carp','Quel nœud doit porter la VIP après panne du maître ?','OPNsense 2','WEB01|PBS|SRV-AD01'],
 ['ha','split','Quel état nominal rétablir ?','Un MASTER, un BACKUP','Deux MASTER permanents|Deux BACKUP définitifs|Aucun état CARP'],
 ['ha','health','Quel test doit exclure WEB02 ?','Health check HTTP(S) fonctionnel','Ping uniquement|DHCP discover|Lecture d’un bail'],
 ['cyber','wazuh','Quelle action doit précéder une conclusion ?','Corréler les journaux d’authentification et qualifier l’alerte','Effacer les journaux|Réinstaller les postes|Couper tout le réseau sans analyse'],
 ['cyber','ransom','Quelle action précède la restauration ?','Contenir et assainir en conservant les preuves','Connecter immédiatement toutes les sauvegardes|Répliquer vers toutes les cibles|Supprimer les logs'],
 ['cyber','vault','Quel contrôle est prioritaire après qualification ?','Sécuriser le compte et révoquer les sessions compromises','Rendre les secrets publics|Désactiver MFA|Vider les journaux'],
 ['virt','ovs','Quel paramètre vérifier ?','Tag VLAN de l’interface virtuelle et trunk','Option DNS MX|Réglage du RPO|Port LDAPS'],
 ['virt','disk','Quelle mesure est proportionnée ?','Analyser consommation et prévoir extension ou nettoyage sûr','Supprimer les disques VM au hasard|Désactiver sauvegardes|Changer toutes les IP'],
 ['backup','pbs','Comment valider la correction ?','Sauvegarde test puis restauration isolée','Ping uniquement|Supprimer le dépôt|Changer les GPO'],
 ['backup','restore','Quel plan décrit la restauration technique ?','PRI','PCA uniquement|PCI uniquement|Plan de câblage'],
 ['monitor','missing','Quelle interface contrôle la collecte ?','État des cibles Prometheus','Table ARP uniquement|GPO Windows|Namespace DFS'],
 ['voip','oneway','Quel flux diagnostiquer ?','RTP dans les deux sens','SMB TCP 445|PostgreSQL 5432|LDAPS 636'],
 ['cloud','db','Quel flux doit être limité aux seules applications ?','TCP 5432 si port configuré','FTP tous les serveurs|Tous les ports vers la base|RDP depuis Internet'],
 ['cloud','neg','Quel contrôle est déterminant ?','Health checks, routage VPN et accès au backend','Taille du partage DFS|GPO écran de veille|Nombre de ports USB']
];
AIS_DIAG_MCQ.forEach(([theme,id,prompt,answer,wrong])=>{
 const incident=AIS_INCIDENTS.find(x=>x[1]===id&&x[0]===theme);
 aisQ(theme,'diag-'+id,3,incident[3]+' '+prompt,answer,wrong.split('|'),incident[4]);
});
const AIS_PORT_FACTS=[
 ['windows','DNS','53 TCP/UDP','La résolution de noms est nécessaire aux clients et à AD.'],
 ['windows','Kerberos','88 TCP/UDP','L’authentification du domaine s’appuie notamment sur Kerberos.'],
 ['windows','LDAP','389 TCP/UDP','Le port LDAP usuel est 389 ; privilégier les protections appropriées.'],
 ['windows','LDAPS','636 TCP','LDAPS sur TLS utilise couramment 636.'],
 ['windows','DHCP serveur','67 UDP','Le client envoie vers le serveur ou le relais DHCP.'],
 ['windows','DHCP client','68 UDP','Le serveur ou le relais répond au client DHCPv4.'],
 ['dfs','SMB','445 TCP','Les partages de fichiers modernes utilisent SMB direct.'],
 ['linux','SSH','22 TCP','Les accès administrateur SSH sont filtrés et contrôlés.'],
 ['firewall','RDP','3389 TCP/UDP','RDP utilise usuellement 3389 ; privilégier un bastion.'],
 ['firewall','IKE','500 UDP','IPsec IKE négocie le tunnel, souvent sur UDP 500.'],
 ['firewall','IPsec NAT-T','4500 UDP','NAT-T encapsule IPsec lorsque nécessaire.'],
 ['monitor','NTP','123 UDP','Horloges cohérentes pour AD et journaux.'],
 ['monitor','SNMP requêtes','161 UDP','SNMP permet de collecter des métriques ; privilégier SNMPv3.'],
 ['monitor','SNMP traps','162 UDP','Notifications envoyées au collecteur.'],
 ['cyber','Syslog traditionnel','514 UDP','Syslog traditionnel peut utiliser UDP 514 ; préférer TLS selon le besoin.'],
 ['cloud','HTTPS','443 TCP','HTTPS protège les flux web avec TLS ; HTTP/3 utilise QUIC UDP 443.'],
 ['cloud','HTTP','80 TCP','HTTP non chiffré, éventuellement redirigé vers HTTPS.'],
 ['cloud','PostgreSQL','5432 TCP','Le port usuel est configurable et doit être filtré.'],
 ['voip','SIP non chiffré','5060 TCP/UDP','Le port SIP usuel est configurable.'],
 ['voip','SIP sur TLS','5061 TCP','Le port SIP TLS usuel est configurable.'],
 ['backup','Proxmox Backup Server API HTTPS','8007 TCP','Le service PBS utilise habituellement TCP 8007 ; limiter les sources.'],
 ['virt','Interface web Proxmox VE','8006 TCP','L’interface HTTPS de gestion est réservée aux administrateurs.'],
 ['monitor','Prometheus HTTP','9090 TCP','Le port par défaut est configurable, ne pas exposer inutilement.'],
 ['monitor','Grafana HTTP','3000 TCP','Le port par défaut peut être placé derrière un reverse proxy.'],
 ['cyber','Wazuh agent','1514 TCP','Le port usuel de communication agent-manager est configurable.']
];
AIS_PORT_FACTS.forEach(([theme,service,answer,why],i)=>{
 const other=AIS_PORT_FACTS.filter(x=>x[2]!==answer); const wrong=[other[(i+2)%other.length][2],other[(i+7)%other.length][2],other[(i+13)%other.length][2]];
 aisQ(theme,'port-'+i,2,'Quel port et transport usuels prévois-tu pour '+service+' dans l’infrastructure AIS ?',answer,[...new Set(wrong)].length===3?wrong:other.slice(0,3).map(x=>x[2]),why);
});
// Approfondissements : outils alternatifs et variantes rencontrées en formation.
// Ils ne sont pas déclarés déployés dans le fichier de référence.
const AIS_EXTRA=[
 ['backup','veeam','Pourquoi utiliser un outil tel que Veeam pour des VM compatibles ?','Automatiser les sauvegardes et restaurations de VM avec une politique adaptée','Remplacer le pare-feu|Synchroniser les tickets Kerberos|Désactiver les sauvegardes de données','Veeam est une solution de sauvegarde et restauration ; évaluer la compatibilité, l’isolation du dépôt et les tests.'],
 ['backup','bacula','À quoi sert Bacula dans une stratégie de sauvegarde ?','Orchestrer les tâches de sauvegarde et de restauration de systèmes','Remplacer le DNS|Agréger deux liens Ethernet|Fournir un VPN SSL','Bacula sépare notamment gestion des tâches, agents et stockage ; vérifier les catalogues et la restauration.'],
 ['backup','verify','Quel contrôle commun doit être appliqué à PBS, Veeam ou Bacula ?','Tester régulièrement une restauration indépendante','Supposer la sauvegarde bonne si le job est vert|Supprimer les anciennes copies sans politique|Utiliser le seul compte administrateur du domaine','Le succès d’une tâche ne garantit pas la restaurabilité ni le respect du RPO/RTO.'],
 ['linux','firewalld','Quelle approche appliquer à firewalld sur un serveur Linux ?','Choisir la zone et autoriser seulement les services nécessaires','Autoriser tous les ports|Désactiver définitivement firewalld|Utiliser le mode permissif de toutes les protections','Contrôler la configuration active et permanente ; tester l’accès de gestion de secours.'],
 ['linux','realm','Quelle commande vérifie la découverte d’un domaine AD sur un Linux configuré avec realmd ?','realm discover nom-du-domaine','ss -lntup|chmod 777|show vlan brief','Vérifier DNS interne, Kerberos, heure et paquets requis avant une jonction.'],
 ['dfs','samba','Quel protocole permet à Samba de partager des fichiers vers Windows ?','SMB','SIP|SNMP|IPsec','Samba fournit des services compatibles SMB et selon son rôle peut s’intégrer à AD.'],
 ['backup','nextcloud','Quelles données protéger dans une installation Nextcloud ?','Données, base, configuration et éléments nécessaires à la restauration','Uniquement le dossier de téléchargement|Uniquement le DNS|Uniquement le cache du navigateur','La cohérence entre données et base est importante ; utiliser une méthode de sauvegarde compatible et tester la restauration.'],
 ['ha','sessions','Deux backends web répartissent les requêtes. Comment éviter les sessions incohérentes ?','Prévoir une stratégie de sessions partagées ou persistance adaptée','Imposer que tous les utilisateurs soient administrateurs|Changer le VLAN de sauvegarde|Désactiver les contrôles de santé','La haute disponibilité applicative implique de gérer l’état des sessions et dépendances.'],
 ['cyber','suricata-mode','Quel contrôle avant de passer Suricata de détection à blocage ?','Tester les règles et faux positifs sur un périmètre pilote','Activer tous les blocages sans étude|Désactiver le filtrage OPNsense|Effacer les logs','Évaluer les alertes, ajuster les signatures, prévoir une procédure de retour arrière et valider les flux métiers.'],
 ['virt','ha-vm','Quelles dépendances faut-il évaluer avant de déclarer les VM hautement disponibles ?','Quorum, ressources de secours, stockage et réseau disponibles','Uniquement le nom de cluster|Uniquement le nombre de snapshots|Uniquement les tailles des disques clients','La disponibilité des VM dépend aussi du stockage, du réseau et de la capacité des hôtes survivants.']
];
AIS_EXTRA.forEach(([theme,id,prompt,answer,wrong,why])=>{
 aisQ(theme,'extra-'+id,2,prompt,answer,wrong.split('|'),why);
 aisExercise('qrc',theme,'extra-'+id,AIS_THEMES.find(t=>t.id==='ais-'+theme).name+' — '+id,'Approfondissement : alternative technique ou extension de l’architecture.',prompt,answer+'. '+why,['Choix correct','Justification technique et contrôle']);
});
