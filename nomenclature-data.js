'use strict';
// Révision TSIC (IR) : synthèses thématiques et exercices pédagogiques originaux.
// Les identifiants existants de progression sont conservés.
const NOM_THEMES=[
 ['fond','Normes et modèles réseau'],['media','Supports et signaux'],['liaison','Ethernet et commutation'],
 ['ip','Adressage et en-têtes IP'],['route','Routage et Internet'],['arch','Topologies et disponibilité'],
 ['wan','WAN, tunnels et VPN'],['wifi','Wi-Fi et contrôleurs'],['voip','Téléphonie IP et QoS'],
 ['services','Services réseau et annuaire'],['secu','Sécurité et contrôle des accès'],['sys','Systèmes et exploitation']
].map(([id,title])=>({id:'nom-'+id,title}));
const NOM_LESSONS=[];
function nom(theme,id,title,sections,checks,scenario,mission,solution,criteria,level='Intermédiaire'){
 const t='nom-'+theme, key='nom-lesson-'+id;
 NOM_LESSONS.push({theme:t,id:key,title,level,sections,checks,scenario,mission,solution,criteria});
}
nom('fond','normes','IEEE, IETF, ISOC et RFC',[
 ['IEEE','L’Institute of Electrical and Electronics Engineers publie notamment la famille 802 : 802.3 Ethernet, 802.11 Wi-Fi (dont 802.11ac), 802.1Q VLAN, 802.15 réseaux personnels (Bluetooth historiquement 802.15.1), 802.1D STP historique, 802.1w RSTP incorporé ensuite aux normes 802.1.'],
 ['IETF et Internet Society','L’IETF (Internet Engineering Task Force) développe de façon ouverte les protocoles et standards Internet. L’ISOC, association internationale créée en 1992 aux États-Unis, promeut un Internet ouvert et soutient son écosystème : l’IETF est autonome dans son processus technique.'],
 ['RFC','Request for Comments : publication numérotée. Catégories : Standards Track, Best Current Practice (BCP), Informational, Experimental, Historic. Une RFC n’est pas forcément une norme ; le processus de normalisation évolue (Proposed Standard, Internet Standard).'],
 ['Exemples','RFC 1918 : adressage IPv4 privé ; RFC 8200 : IPv6 ; RFC 9293 : TCP. Vérifier le statut, les RFC qui mettent à jour ou rendent obsolète le texte.']
],[
 ['Quel organisme édite la famille 802 ?','IEEE','IETF|ISOC|ITU-T seul','IEEE 802 couvre notamment Ethernet et Wi-Fi.'],
 ['Tous les RFC sont-ils des standards ?','Non, il existe plusieurs catégories, dont Informational et Experimental','Oui sans exception|Oui à partir du numéro 1000|Non, ce sont uniquement des normes IEEE','Le statut est à distinguer du numéro de publication.'],
 ['Quelle norme identifie un VLAN Ethernet marqué ?','IEEE 802.1Q','802.11ac|802.3u|802.15.1','Le tag 802.1Q identifie notamment le VLAN.']
],'Un dossier de réception affirme que toute RFC est obligatoire et que 802.11ac définit les VLAN.','Corrige les deux affirmations et cite les organismes et documents pertinents.','IEEE publie 802.1Q pour VLAN et 802.11 pour radio ; IETF produit les RFC Internet, dont certaines seulement sont normatives. Vérifier statut et mises à jour.', 'Organismes et normes corrects|Distinction des statuts RFC|Méthode de vérification','Fondamentaux');
nom('fond','protocoles','Signalisation, connexion et fiabilité',[
 ['Signalisation','Les messages de contrôle établissent ou pilotent un service. In-band : commandes au sein du canal utilisé pour le service (ex. requêtes HTTP dans la même connexion). Out-of-band ou canal distinct : FTP contrôle/données, SIP/SDP signalisation et RTP média ; RTCP contrôle le média.'],
 ['Connexion','TCP établit, maintient et termine une connexion de transport. UDP, IP et Ethernet offrent un service sans établissement de connexion comparable. FTP utilise TCP ; TFTP utilise UDP et introduit des échanges de blocs avec ACK/retransmission.'],
 ['Fiabilité','TCP fournit une livraison ordonnée, détection d’erreurs, retransmissions, contrôle de flux et congestion. UDP/IP ne garantissent pas la livraison ; Ethernet détecte les erreurs de trame mais ne retransmet pas universellement. TFTP a une fiabilité au niveau applicatif.'],
 ['Plans','Data plane : transfert, encapsulation, filtrage, QoS ; control plane : calcul des chemins (OSPF, BGP, STP, LACP, FHRP, ARP/NDP et services d’infrastructure DNS/DHCP/RA selon le modèle) ; management plane : SSH, AAA, SNMP, NTP, Syslog, transfert de fichiers (FTP/TFTP/SCP/SFTP) et API REST HTTP(S) ; services plane : GRE/MPLS/VPN/TLS/IPsec et services QoS. Les frontières varient selon architecture ; SDN sépare contrôle et transfert, NFV virtualise des fonctions.']
],[
 ['Quel protocole assure une livraison ordonnée avec retransmissions ?','TCP','IP|UDP|Ethernet seul','TCP fonctionne au niveau transport et gère séquences et ACK.'],
 ['Quel couple illustre la séparation signalisation/média ?','SIP et RTP','ARP et DNS|DHCP et NTP|STP et LACP','SIP pilote la session, RTP transporte le média.'],
 ['Quel plan calcule les chemins OSPF ?','Control plane','Data plane|Management plane|Support physique','Le plan de contrôle construit les informations utilisées pour transférer.'],
 ['TFTP utilise UDP : a-t-il des ACK applicatifs ?','Oui, pour ses blocs de données','Non, UDP l’interdit|Seulement en IPv6|Seulement avec TCP','TFTP définit ses propres ACK et retransmissions.']
],'Lors d’une panne, un routeur transfère encore les paquets déjà connus mais ne parvient plus à établir ses adjacences OSPF ; SSH fonctionne.','Identifie les plans concernés et les contrôles à réaliser.','Data plane encore opérationnel ; control plane OSPF dégradé ; management plane SSH accessible. Examiner voisins, LSDB, interfaces, journaux et tester nouvelles routes.', 'Plans différenciés|Contrôles OSPF|Validation du transfert');
nom('fond','osi','Modèle OSI, TCP/IP et encapsulation',[
 ['OSI','7 application ; 6 présentation ; 5 session ; 4 transport ; 3 réseau ; 2 liaison ; 1 physique. TCP/IP regroupe ces fonctions : application, transport, Internet et accès réseau (parfois séparé en liaison et physique).'],
 ['PDU','Protocol Data Unit : données et informations ajoutées par une couche. OSI 7/6/5 : APDU/PPDU/SPDU (données) ; 4 TPDU (segment TCP ou datagramme UDP) ; 3 NPDU ou paquet ; 2 trame ; 1 bits/symboles. BPDU désigne une unité STP, pas les bits physiques.'],
 ['Encapsulation','Application : données HTTP/FTP/SMTP avec leurs propres en-têtes. TCP/UDP ajoute les ports et champs de transport. IP ajoute les adresses et champs réseau. Ethernet ajoute un en-tête LH (MAC source/destination, type, tag éventuel) et un pied LT (FCS) ; le PHY code en signaux. À l’arrivée, décapsulation en sens inverse.'],
 ['Internet','Un ensemble de réseaux interconnectés utilisant IP et les protocoles de la suite TCP/IP ; LAN, WAN et applications s’appuient sur ces couches.']
],[
 ['Quel PDU correspond à la couche 2 ?','Une trame','Un paquet IP|Un segment TCP|Un symbole seul','La couche liaison ajoute son en-tête et éventuellement un trailer.'],
 ['Quel champ est ajouté au niveau transport ?','Port source et port destination','MAC de destination|VLAN ID|Hop Limit','Les ports identifient les applications aux extrémités.'],
 ['Que désigne BPDU ?','Une unité de données de contrôle STP','Un bit physique|Un paquet DHCP|Une adresse IPv6','BPDU signifie Bridge Protocol Data Unit.']
],'Dans Wireshark, tu vois Ethernet II, IPv4, TCP et HTTP.','Décris l’ordre d’encapsulation et comment le destinataire retrouve l’application.','HTTP → segment TCP (ports) → paquet IP (IP) → trame Ethernet (MAC/FCS) → signal. Le récepteur valide/décapsule ; le port TCP dirige au service.', 'Ordre des couches|Rôle des adresses et ports|Décapsulation','Fondamentaux');
nom('media','electricite','Électricité, électronique et transmission',[
 ['Électrique','L’électricité transporte de l’énergie : courant continu (DC) ou alternatif (AC), câbles, disjoncteurs, interrupteurs, moteurs. La puissance en watts est distincte du débit informatique.'],
 ['Électronique','Les circuits traitent, contrôlent ou stockent l’information à l’aide de résistances, diodes, transistors, microprocesseurs et cartes. Ils utilisent souvent des alimentations continues basse tension, sans que cela soit universel.'],
 ['Signal','Cuivre : variations électriques ; fibre : lumière ; Wi-Fi : ondes électromagnétiques. Fréquence en hertz, période T=1/f, amplitude, bruit, affaiblissement, modulation et débit symbole.'],
 ['Duplex','Simplex : un seul sens ; half-duplex : alternance des sens ; full-duplex : simultanéité. Ethernet commuté moderne en full-duplex n’a pas de collisions CSMA/CD.']
],[
 ['Quel type de signal transporte une fibre optique ?','Lumière','Courant continu comme donnée|Ondes acoustiques|Signal électrique sur cuivre','Le transceiver réalise la conversion électrique/optique.'],
 ['Que signifie full-duplex ?','Émission et réception simultanées','Un seul sens fixe|Émission ou réception alternée|Deux adresses IP','Le lien full-duplex peut transporter simultanément les deux directions.'],
 ['Quel composant est utilisé pour traiter les informations numériquement ?','Microprocesseur','Disjoncteur|Interrupteur secteur|Transformateur seul','Un microprocesseur exécute des opérations logiques.']
],'Une liaison Ethernet négocie en half-duplex et affiche des erreurs alors que l’autre extrémité est forcée full-duplex.','Explique la différence et corrige la configuration.','Identifier incompatibilité duplex, comparer paramètres et compteurs, rétablir auto-négociation cohérente ou configuration identique selon matériel. Tester erreurs et débit.', 'Modes duplex|Correction cohérente|Tests','Fondamentaux');
nom('media','cuivre','Ethernet cuivre, catégories, PoE et auto-MDIX',[
 ['Débits et normes','10BASE-T = 10 Mbit/s (802.3) ; 100BASE-TX = 100 Mbit/s (802.3u) ; 1000BASE-T = 1 Gbit/s (802.3ab) ; 10GBASE-T = 10 Gbit/s (802.3an). Canal cuivre jusqu’à 100 m pour catégories et conditions compatibles.'],
 ['Catégories','Cat5e : 1 Gb/s jusqu’à 100 m ; Cat6 : 1 Gb/s 100 m et 10 Gb/s sur distance réduite selon diaphonie ; Cat6A : 10 Gb/s 100 m. UTP non blindé, F/UTP ou S/FTP blindés : adapter l’installation et la mise à la terre.'],
 ['PoE','802.3af (type 1, jusqu’à 15,4 W au PSE), 802.3at (type 2, 30 W), 802.3bt types 3/4 (jusqu’à 60/90 W au PSE suivant classe). La puissance réellement reçue est inférieure ; vérifier budget total, classe AP/téléphone/caméra et câblage.'],
 ['Auto-MDIX','Détecte et adapte les paires MDI/MDI-X pour câble droit/croisé lorsque supporté. Le brassage, testeur, certification et étiquetage restent nécessaires.']
],[
 ['Quel standard correspond à 1000BASE-T sur cuivre ?','802.3ab','802.3u|802.11ac|802.1Q','1000BASE-T est Gigabit Ethernet sur paires torsadées.'],
 ['Quelle catégorie est prévue pour 10GBASE-T sur un canal 100 m ?','Cat6A','Cat3|Cat5e garanti 100 m|Cat6 garanti dans tous les cas','Cat6A est conçue pour la portée de 100 m à 10 Gbit/s.'],
 ['Quelle norme PoE permet les types 3 et 4 ?','802.3bt','802.1D|802.3u|802.11a','Elle étend les niveaux de puissance, selon classe et matériel.'],
 ['À quoi sert Auto-MDIX ?','Adapter automatiquement les paires Ethernet','Attribuer les VLAN|Calculer le coût OSPF|Chiffrer le câble','Il facilite l’usage des cordons droits et croisés.']
],'Un AP exige 25 W et un switch PoE 802.3af ne l’alimente pas correctement. Le site veut du 10 Gbit/s sur 90 m.','Propose une solution électrique et câblage, puis une recette.','Choisir port PoE fournissant la classe requise (802.3at ou supérieur selon besoin et pertes) et budget total ; Cat6A pour 90 m. Contrôler compatibilité, certification, PoE, link, erreurs et débit.', 'Puissance/standard|Catégorie correcte|Recette');
nom('media','fibre','Fibre, modules optiques, budget et WDM',[
 ['Fibre et connectique','Monomode SM (longue portée, cœur plus petit) ; multimode MM (courtes/moyennes distances). LC et SC sont des connecteurs. SFP/SFP+ sont des formats de modules (souvent 1/10 Gb/s) : vérifier fibre, longueur d’onde, débit, connecteur et portée.'],
 ['Normes','1000BASE-LX (802.3z) : souvent 5 km SM et jusqu’à 550 m MM avec conditions ; 10GBASE-SR (famille 802.3ae) : jusqu’à 300 m OM3, 400 m OM4, selon module et fibre. Ne pas appliquer une portée unique à toutes les fibres.'],
 ['Budget optique','Budget = puissance d’émission minimale − sensibilité de réception ; comparer aux pertes fibre (dB/km), connecteurs, épissures et marge. Vérifier aussi la puissance maximale reçue pour ne pas saturer.'],
 ['WDM','WDM multiplexe plusieurs longueurs d’onde λ. CWDM : espacement typique 20 nm, jusqu’à 18 canaux, coût modéré/métro ; DWDM : canaux serrés (ex. grille 100/50/25 GHz, souvent bande C vers 1530–1565 nm), beaucoup de canaux et longue distance avec EDFA, dispersion. OSNR = rapport signal/bruit optique ASE par canal en dB, référencé souvent à 0,1 nm, mesuré avec OSA.']
],[
 ['Quel standard optique est généralement adapté à la monomode longue portée ?','1000BASE-LX','1000BASE-T|100BASE-TX|10BASE-T','LX utilise une longueur d’onde optique adaptée à SM et selon conditions MM.'],
 ['Comment comparer les pertes à un budget optique ?','Pertes totales et marge inférieures ou égales au budget','Nombre de VLAN supérieur au budget|Débit en bits égal aux dB|OSNR toujours nul','Mesurer lien et vérifier la marge constructeur.'],
 ['Quelle technologie offre de nombreux canaux à espacement très serré ?','DWDM','CWDM uniquement|TDM fixe|CSMA/CA','DWDM densifie la capacité spectrale optique.'],
 ['Que mesure OSNR ?','Rapport signal optique sur bruit optique','Puissance PoE en watts|Taux DHCP en pourcentage|Longueur du câble cuivre','OSNR renseigne sur la qualité du canal optique.']
],'Un lien optique possède budget 12 dB, pertes 8 dB et marge exigée 3 dB.','Évalue le budget et détaille les vérifications liées aux modules.','8 + 3 = 11 dB, donc marge compatible (1 dB restant). Vérifier SM/MM, longueur d’onde, modules, connectique, puissance reçue et erreurs.', 'Calcul correct|Compatibilité optique|Recette');
nom('media','multiplexage','Multiplexage, circuit, paquet et message',[
 ['Multiplexage','Plusieurs flux sur un support : TDM (créneaux temporels), FDM (bandes de fréquences), CDM/CDMA (codes distinguant les flux), WDM/CWDM/DWDM (lumière), multiplexage statistique (créneaux selon besoin, nécessite files/buffers).'],
 ['Variantes','TDM synchrone SDH/SONET : créneaux réservés même inactifs ; statistique IP : partage à la demande. OFDM utilise des sous-porteuses orthogonales (Wi-Fi/LTE), robustes à certains effets multitrajets ; CDMA sépare par codes.'],
 ['Commutation','Circuit : chemin/capacité réservé avant session (ex. téléphonie RTC traditionnelle) ; paquet : unités acheminées indépendamment selon réseau (IP) ; message : entier stocké puis retransmis à chaque nœud. X.25 était un protocole WAN à commutation de paquets normalisé historiquement CCITT/ITU-T, désormais largement ancien.'],
 ['Attention','Ne pas confondre mode de transmission simplex/duplex (L1), destination unicast/multicast/broadcast (L2/L3), moment de retransmission de trame (switch) et type de commutation au niveau réseau.']
],[
 ['Quel multiplexage sépare les flux par créneaux temporels ?','TDM','FDM|WDM|CDMA','Time Division Multiplexing partage le temps.'],
 ['Quel mode réserve un chemin avant l’échange ?','Commutation de circuits','Commutation de paquets IP|Commutation de messages|Cut-through Ethernet','Le circuit dispose d’une capacité réservée pendant la session.'],
 ['Que signifie OFDM ?','Multiplexage par sous-porteuses orthogonales','Répartition de trames par FCS|Routage inter-AS|Redondance de passerelle','Il est notamment utilisé en radio numérique.']
],'Des services voix et données doivent partager un lien. Le technicien propose de réserver constamment un créneau même au repos.','Compare TDM fixe et multiplexage statistique IP, avec conséquences en charge.','TDM fixe prévisible mais gaspille créneaux inutilisés ; IP statistique améliore utilisation mais entraîne files, jitter/congestion. Dimensionner la capacité, contrôler QoS et mesures.', 'Différence TDM/statistique|Limites en charge|Contrôles');
nom('liaison','ethernet','Trames Ethernet, LLC, MAC, CRC et FCS',[
 ['Structure','Ethernet (IEEE 802.3) : adresse MAC destination 6 o, source 6 o, EtherType/longueur 2 o, tag 802.1Q optionnel 4 o, données et éventuel padding, FCS 4 o. Préambule/SFD précèdent la trame ; 802.11 Wi-Fi n’est pas Ethernet même s’ils partagent les principes MAC. EtherType 0x0800 IPv4, 0x86DD IPv6, 0x8100 tag VLAN.'],
 ['CRC/FCS','CRC est l’algorithme de contrôle cyclique (Ethernet CRC-32) ; FCS est la valeur placée en fin de trame. Le récepteur recalcule et compare, rejette une trame erronée. CRC repose sur une division polynomiale binaire ; ce n’est ni chiffrement ni correction de toutes les erreurs.'],
 ['LLC et MAC','LLC (historique IEEE 802.2) interface les couches supérieures, multiplexe via DSAP/SSAP ; DSAP 8 bits service destination, bit I/G individuel/groupe ; SSAP 8 bits service source, bit C/R commande/réponse. MAC gère accès média, adresses, trames et FCS. Ethernet II utilise souvent EtherType directement.'],
 ['Destinations','Unicast = un destinataire ; multicast = groupe ; broadcast = tous sur le domaine de diffusion (ex. FF:FF:FF:FF:FF:FF). Un VLAN constitue un domaine de broadcast.']
],[
 ['Quelle est la longueur du FCS Ethernet ?','4 octets','6 octets|2 octets|20 octets','Il contient le CRC-32.'],
 ['Quel champ Ethernet II identifie IPv6 ?','EtherType 0x86DD','0x0800|0x8100 uniquement|Port TCP 179','0x0800 identifie IPv4, 0x86DD IPv6.'],
 ['À quoi correspond DSAP ?','Service logique destinataire LLC','Adresse MAC source|Numéro de VLAN|Longueur du FCS','DSAP signifie Destination Service Access Point.'],
 ['Quelle est la différence entre CRC et FCS ?','CRC est le calcul, FCS le résultat transmis','CRC est le port, FCS l’adresse|FCS chiffre le payload|Les deux corrigent toutes les erreurs','Le contrôle ne remplace pas une fiabilité de bout en bout.']
],'Un port reçoit beaucoup de trames FCS erronées. Les paquets IP ne sont pas en cause a priori.','Localise la couche, explique FCS et propose un diagnostic.','L2/L1 : vérifier câble/module, connecteurs, duplex, compteurs, matériel. Le récepteur compare CRC-32 au FCS. Corriger le support et vérifier diminution des erreurs.', 'Couche et mécanisme|Contrôles physiques|Validation');
nom('liaison','switching','Commutation de trames et domaines réseau',[
 ['Apprentissage','Un switch apprend les MAC sources par VLAN et transmet une trame unicast connue vers le port associé ; unicast inconnu ou broadcast inondés dans le VLAN (hors port d’entrée, selon état). Un port commuté constitue un segment distinct ; full-duplex élimine les collisions.'],
 ['Store-and-forward','Le switch reçoit la trame entière, vérifie notamment FCS, filtre les trames incorrectes avant transmission. Plus de latence de réception.'],
 ['Cut-through','Fast-forward commence après MAC destination ; fragment-free attend approximativement les 64 premiers octets pour écarter les fragments de collision historiques. Faible latence mais contrôle FCS incomplet avant transmission. Cut-through est la famille englobante.'],
 ['Topologie logique','Trame/paquet : une trame est locale au lien ; routeur change le L2 à chaque saut, sans changer nécessairement les IP source/destination (hors NAT).']
],[
 ['Quel mode contrôle le FCS avant la retransmission ?','Store-and-forward','Fast-forward|Fragment-free systématiquement|Half-duplex','Il attend l’intégralité de la trame.'],
 ['Comment le switch apprend-il sa table MAC ?','À partir de la MAC source des trames reçues','À partir du port TCP|Du DNS inverse|De l’adresse IP du serveur','Il associe la MAC source au port dans le VLAN.'],
 ['Que représente un VLAN ?','Un domaine logique de diffusion','Une collision permanente|Un tunnel IPsec|Un port TCP','Les broadcasts sont confinés au VLAN.']
],'Un équipement de trading exige une faible latence, mais un autre réseau reçoit des trames dégradées.','Compare cut-through et store-and-forward et justifie le choix selon le contexte.','Cut-through réduit la latence mais peut propager les erreurs ; store-and-forward vérifie les trames avant envoi. Mesurer latence et taux d’erreur et choisir selon besoin, sans ignorer la qualité du lien.', 'Modes corrects|Compromis|Mesures');
nom('liaison','vlan','VLAN, trunk, SVI, DTP et VLAN natif',[
 ['802.1Q','Tag 4 octets : TPID + TCI ; TCI contient PCP 3 bits, DEI 1 bit (éligible au drop), VLAN ID 12 bits (1–4094 utilisables en général, 0 priorité réservée, 4095 réservé). Un access associe généralement des trames non taguées à un VLAN ; trunk transporte plusieurs VLAN.'],
 ['Natif et DTP','VLAN natif : trames souvent non marquées sur trunk 802.1Q. Configurer même VLAN natif aux deux extrémités, éviter VLAN 1 pour trafic utilisateur/gestion si politique, limiter VLAN autorisés ; fixer explicitement access/trunk, désactiver DTP sur ports compatibles Cisco lorsque non nécessaire.'],
 ['Inter-VLAN','Router-on-a-stick : sous-interfaces 802.1Q ; switch L3 : SVI (interface VLAN) avec routage inter-VLAN. Chaque sous-réseau a une passerelle ; filtrer les flux selon politique.'],
 ['Dépannage','Comparer show vlan brief, show interfaces trunk, état des ports, VLAN natif et autorisés des deux côtés ; contrôler SVI, IP et ACL.']
],[
 ['Quelle est la taille du VID 802.1Q ?','12 bits','3 bits|6 bits|32 bits','PCP = 3 bits et DEI = 1 bit.'],
 ['Quel mécanisme Cisco négocie automatiquement un trunk ?','DTP','NDP|DHCPv6|OSPF','DTP est à désactiver lorsque la négociation n’est pas nécessaire.'],
 ['Quel équipement fournit un routage inter-VLAN via SVI ?','Commutateur de couche 3','Hub Ethernet|Modem analogique seul|Serveur NTP','Une SVI peut jouer le rôle de passerelle de son VLAN.'],
 ['Que faut-il vérifier pour éviter un mismatch de VLAN natif ?','Même configuration native aux deux extrémités','Même MAC sur les deux équipements|Désactiver tous les trunks|Changer le DSCP en 46','Les trames non taguées doivent être interprétées correctement.']
],'Le VLAN 25 fonctionne sur un switch mais pas sur le second ; les VLAN 10 et 20 fonctionnent.','Diagnostic de bout en bout, sans ouvrir de VLAN inutiles.','Contrôler existence du VLAN 25, access, trunk et liste des VLAN autorisés aux deux extrémités, VLAN natif, STP, SVI/ACL. Ajouter uniquement VLAN 25 si autorisé, tester IP et isolation.', 'État VLAN et trunk|Correction ciblée|Tests');
nom('liaison','stp','STP, RSTP et protections de couche 2',[
 ['STP','Les boucles L2 peuvent provoquer tempête de broadcast et instabilité MAC. STP élit un root bridge (Bridge ID le plus faible), calcule les chemins et bloque les liens redondants concernés. BPDU échangées entre switches. RSTP (802.1w historique) converge plus rapidement.'],
 ['Rôles','Root port : meilleur chemin vers racine sur switch non-racine ; designated : transmet sur segment ; alternate/backup : alternative, généralement discarding en RSTP. Rôles et états distincts ; STP classique blocking/listening/learning/forwarding, RSTP discarding/learning/forwarding.'],
 ['Protections','Root primary/secondary : priorité de racine maîtrisée. PortFast/edge : ports terminaux, convergence rapide ; BPDU Guard coupe un edge qui reçoit une BPDU inattendue. Root Guard empêche un port de devenir chemin vers une racine non désirée. Loop Guard protège de certaines pertes de BPDU sur ports non désignés.'],
 ['Recette','show spanning-tree, root et ports bloqués attendus, comparer coûts/priorités, tester panne de lien sans créer de boucle. Éviter désactivation globale STP.']
],[
 ['Quel équipement STP est élu à partir du Bridge ID le plus faible ?','Root bridge','Serveur DNS|Switch le plus récent|Routeur BGP','Bridge ID combine priorité et MAC (avec extension éventuelle).'],
 ['Quelle fonction protège un port utilisateur PortFast recevant une BPDU ?','BPDU Guard','NAT overload|LACP passive|NTP','Un BPDU inattendu indique un possible équipement non prévu.'],
 ['Quel mécanisme maintient une racine STP prévue sur un port frontière ?','Root Guard','DHCP relay|Auto-MDIX|LLDP','Root Guard bloque les BPDU supérieures sur les ports concernés.']
],'Après un branchement de deux switches d’accès, les MAC changent sans cesse et le LAN devient lent.','Identifie le problème probable et la méthode de rétablissement.','Boucle L2 probable. Isoler le lien redondant suspect selon procédure, examiner STP/BPDU/root et port roles ; rétablir STP/RSTP, protections des ports, tester stabilité et redondance.', 'Cause boucle|Contrôles STP|Recette');
nom('liaison','l2security','Port-security, DHCP Snooping, DAI et IPSG',[
 ['Port-security','Limite les MAC autorisées sur port access ; sticky MAC apprend certaines adresses persistantes dans la configuration. Violation protect abandonne trafic non autorisé, restrict ajoute comptage/notification, shutdown met port en erreur selon IOS. Adapter au téléphone + poste ou autres usages.'],
 ['DHCP Snooping','Distingue ports trusted vers DHCP légitime et untrusted clients ; bloque réponses indésirables, peut limiter débit et construit table de bindings IP/MAC/VLAN/port.'],
 ['DAI et IP Source Guard','Dynamic ARP Inspection vérifie ARP sur ports non fiables à partir des bindings ou ACL ARP. IPSG filtre l’IP source (et MAC selon mode) des hôtes par binding. Prévoir équipements IP statiques et relais, sans déclarer tout trusted.'],
 ['Sécurité','Ces contrôles réduisent usurpation L2 et DHCP pirate mais ne remplacent ni 802.1X, ni ACL, ni supervision. Tester bail, ARP, accès légitimes et refus d’un test non autorisé en lab.']
],[
 ['Quel mécanisme bloque les offres d’un serveur DHCP non autorisé sur un port client ?','DHCP Snooping','NAT statique|STP|SIP','Les réponses serveur sont limitées aux ports de confiance.'],
 ['Quel mécanisme contrôle la cohérence des messages ARP ?','DAI','LACP|NTP|RADIUS seul','DAI utilise des bindings ou règles ARP.'],
 ['Que fait le mode shutdown de port-security lors d’une violation ?','Met le port en erreur ou le désactive suivant configuration','Ignore la violation|Change le VLAN natif|Renouvelle le bail','Il demande souvent une intervention ou une récupération configurée.']
],'Un poste obtient une fausse passerelle via un DHCP pirate ; certains utilisateurs signalent une usurpation ARP.','Propose des protections L2 et les tests.','Identifier et isoler la source, DHCP Snooping avec ports trusted légitimes, DAI et IPSG adaptés aux bindings statiques/dynamiques, port-security/802.1X et logs. Tester clients légitimes et refus en environnement contrôlé.', 'Snooping|DAI/IPSG et exceptions|Validation');
nom('ip','ipv4','IPv4, classes historiques, CIDR et VLSM',[
 ['IPv4','32 bits ; CIDR /n détermine bits réseau, 2^(32−n) adresses, hôtes conventionnels −2 (/31 point-à-point, /32 route hôte particuliers). Classes historiques A premier octet 0–127 (0 et 127 réservés), B 128–191, C 192–223, D 224–239 multicast, E 240–255 réservé/usage spécial avec exceptions. Aujourd’hui CIDR, pas de classes pour le routage.'],
 ['Plages privées RFC 1918','10.0.0.0/8, 172.16.0.0/12 (172.16 à 172.31), 192.168.0.0/16. Non routées sur Internet public ; NAT/PAT courants pour sortir mais pas nécessaires entre réseaux privés routés. 127.0.0.0/8 loopback ; 169.254.0.0/16 link-local ; 100.64.0.0/10 partagé CGN, non RFC 1918.'],
 ['VLSM','Dimensionner chaque sous-réseau (inclure passerelle et équipements), attribuer du plus grand au plus petit sur frontières CIDR, éviter chevauchements. Exemple fictif : 192.0.2.0/24 → 60 hôtes /26 (.0–.63), 28 hôtes /27 (.64–.95), 12 hôtes /28 (.96–.111).'],
 ['Passerelle','Route locale/directe et route par défaut si destination hors réseau. Passerelle doit être joignable sur le lien. Un VLAN limite broadcast mais VLSM seul ne fournit pas de sécurité : ajouter ACL.']
],[
 ['Quel bloc est privé RFC 1918 ?','172.16.0.0/12','172.32.0.0/12|100.64.0.0/10|192.0.2.0/24','172.16 à 172.31 ; 192.0.2.0/24 est documentaire.'],
 ['Combien d’hôtes usuels dans un /27 ?','30','32|62|14','2^5 − 2 = 30.'],
 ['Quel préfixe minimal convient à 60 équipements et une passerelle ?','/26','/27|/28|/30','/26 offre 62 adresses utilisables.'],
 ['Quelle famille historique couvre 224–239 au premier octet ?','Classe D multicast','Classe A|Classe B|Classe C','Aujourd’hui on emploie CIDR et les plages spéciales.']
],'Dans 198.51.100.0/24 (exemple fictif), il faut 80 postes, 30 postes et 10 postes, plus une passerelle dans chaque réseau.','Dimensionne un plan VLSM sans chevauchement avec passerelles.','Exemple : /25 .0–.127 (passerelle .1) ; /26 .128–.191 (passerelle .129, /27 insuffisant pour 31) ; /28 .192–.207 (passerelle .193). Indiquer broadcasts et plages.', 'Préfixes avec passerelles|Réseaux sans chevauchement|Plages et broadcast');
nom('ip','headers4','En-tête IPv4, ICMP, MTU et fragmentation',[
 ['Champs IPv4','Version 4 bits, IHL 4 bits en mots de 32 bits (minimum 5 → 20 o), DSCP 6 + ECN 2, Total Length 16, Identification 16, Flags 3, Fragment Offset 13 (unités de 8 o), TTL 8, Protocol 8, Header Checksum 16, IP source/destination 32 + options.'],
 ['MTU','Taille maximale du paquet L3 sur un lien sans fragmentation : Ethernet généralement 1500 o, PPPoE 1492 o ; VPN réduisent MTU utile selon surcouches. Loopback peut être 65536 ou autre selon OS, vérifier. MSS TCP ≈ MTU − en-têtes IP/TCP sans options (1460 pour IPv4/1500).'],
 ['DF et MF','DF=0 permet fragmentation IPv4 si nécessaire ; DF=1 interdit. Routeur rejette trop grand DF=1 avec ICMP Fragmentation Needed. MF=1 signifie d’autres fragments suivent ; MF=0 dernier ou non fragmenté. Offset et ID permettent réassemblage, effectué à destination.'],
 ['ICMP et TTL','ICMP transporte erreurs/diagnostic (Echo, Destination Unreachable, Time Exceeded). TTL décrémenté par routeur ; 0 → abandon. PMTUD découvre MTU du chemin ; filtrage ICMP excessif peut casser des transferts.']
],[
 ['Que signifie IHL=5 en IPv4 ?','En-tête de 20 octets','5 octets|40 octets|5 fragments','IHL est en mots de quatre octets.'],
 ['Que se passe-t-il si un paquet IPv4 DF=1 dépasse la MTU d’un lien ?','Rejet avec ICMP Fragmentation Needed si envoyé','Fragmentation obligatoire|Augmentation automatique du TTL|Conversion DNS','La source doit adapter sa taille (PMTUD).'],
 ['Quelle valeur MF indique qu’un autre fragment suit ?','1','0|8|255','MF signifie More Fragments ; 0 signifie dernier ou non fragmenté.'],
 ['Quel champ est décrémenté à chaque routeur IPv4 ?','TTL','IHL|Port source|VLAN ID','Il prévient les boucles infinies.']
],'Le VPN établit une session mais les transferts volumineux bloquent ; les petits ping répondent.','Explique la piste MTU/PMTUD et une recette.','Comparer MTU chemin et surcouches, tester tailles appropriées et DF avec outils de lab, vérifier ICMP Fragmentation Needed, ajuster MTU/MSS selon architecture et retester gros transferts.', 'MTU et DF|Diagnostic et ICMP|Validation');
nom('ip','headers6','IPv6 : en-tête, adressage et fragmentation',[
 ['En-tête fixe 40 octets','Version 4 bits=6 ; Traffic Class 8 (DSCP 6 + ECN 2) ; Flow Label 20 ; Payload Length 16 (charge hors en-tête fixe, extensions incluses, sauf jumbograms) ; Next Header 8 ; Hop Limit 8 ; source/destination 128 chacune. Next Header = TCP 6, UDP 17, ICMPv6 58 ou extension. Pas de checksum d’en-tête.'],
 ['Fragmentation','Les routeurs IPv6 ne fragmentent pas. En cas de paquet trop grand, ICMPv6 Packet Too Big ; l’émetteur adapte ou fragmente via extension Fragment. IPv6 n’abolit donc pas toute fragmentation.'],
 ['Notation','128 bits, huit groupes hexadécimaux ; suppression zéros initiaux, :: une fois. LAN généralement /64 ; /56 site donne 256 /64, /48 donne 65 536 /64.'],
 ['Types','Global unicast généralement 2000::/3, ULA fc00::/7 (souvent fd00::/8), link-local fe80::/10, multicast ff00::/8, anycast même adresse unicast sur plusieurs nœuds (routage vers un proche selon topologie), ::1 loopback, :: non spécifiée. Pas de broadcast IPv6.']
],[
 ['Quelle est la longueur de l’en-tête IPv6 de base ?','40 octets','20 octets|60 octets|128 octets','Les extensions sont distinctes de cet en-tête fixe.'],
 ['Qui fragmente un paquet IPv6 si nécessaire ?','La source, via l’extension Fragment','Tout routeur intermédiaire|Le switch L2|Le serveur DNS','Le routeur signale Packet Too Big.'],
 ['Combien de réseaux /64 dans un /56 ?','256','64|16|65536','2^(64−56)=256.'],
 ['Quel champ IPv6 correspond au TTL ?','Hop Limit','Flow Label|Payload Length|DSCP','Il est décrémenté par les routeurs.']
],'Une collectivité reçoit un préfixe IPv6 /56 et veut 20 LAN.','Choisis les préfixes, explique les types d’adresses et la prise en charge MTU.','Allouer un /64 par LAN parmi 256 possibles ; link-local pour voisinage/passerelle, global/ULA selon usage, pas de broadcast. ICMPv6 Packet Too Big indispensable ; tester PMTUD.', 'Dimensionnement|Types IPv6|MTU IPv6');
nom('ip','ndp','IPv6 : NDP, SLAAC, DHCPv6 et transition',[
 ['NDP','Neighbor Discovery via ICMPv6 : RS demande routeur, RA annonce préfixes et passerelle, NS/NA résolution/voisins, DAD vérifie unicité, cache voisin. IPv6 n’utilise pas ARP. EUI-64 peut construire interface ID ; adresses temporaires privacy extensions évitent identifiant stable.'],
 ['SLAAC / DHCPv6','SLAAC apprend un préfixe via RA et construit adresse. DHCPv6 stateful fournit des adresses (IA_NA), stateless fournit options ; IA_PD délègue un préfixe (routeur). Ports UDP client 546/serveur 547, multicast ff02::1:2 et relais possibles. RA fournit la route par défaut, pas DHCPv6 standard. DNS via RDNSS ou DHCPv6 selon config.'],
 ['ICMPv6','Indispensable notamment NDP et PMTUD ; filtrer intelligemment types nécessaires, ne pas bloquer intégralement. Contrôler RA indésirables (RA Guard adapté), DAD, DNS et liens.'],
 ['Transition','Dual-stack : passerelles et services IPv4/IPv6 en parallèle. NAT64 traduit IPv6 vers IPv4, DNS64 synthétise AAAA à partir d’A quand prévu. Ne pas oublier accès, ACL et journalisation IPv6.']
],[
 ['Quel message annonce la passerelle IPv6 par défaut ?','Router Advertisement (RA)','DHCP Offer IPv4|Neighbor Solicitation seul|DNS CNAME','RA fournit les informations de routeur par défaut.'],
 ['Quels ports utilise DHCPv6 ?','UDP 546 et 547','TCP 67 et 68|UDP 53 et 123|TCP 179 et 443','546 client, 547 serveur/relais selon échange.'],
 ['Quel mécanisme vérifie qu’une adresse IPv6 n’est pas dupliquée ?','DAD','PAT|FCS|BPDU Guard','Duplicate Address Detection s’appuie sur Neighbor Discovery.'],
 ['Quel mécanisme permet à un client IPv6-only de joindre un service IPv4 avec DNS adapté ?','NAT64/DNS64','HSRP|DHCP Snooping|OSPFv2 seul','La traduction et la résolution synthétique coopèrent.']
],'Des clients ont une adresse IPv6 et un DNS, mais pas de route par défaut ; le pare-feu bloque tout ICMPv6.','Diagnostique et corrige le service IPv6.','Vérifier RA/RS, passerelle link-local et routes, autoriser les types ICMPv6 nécessaires NDP/PMTUD, contrôler SLAAC/DHCPv6 et DNS. Tester service IPv6 et filtrage ciblé.', 'RA et passerelle|ICMPv6 nécessaire|Tests');
nom('ip','tcpudp','TCP et UDP : en-têtes, ports, capture',[
 ['TCP','En-tête minimum 20 o : ports 16+16 bits, séquence 32, ACK 32, data offset 4 (mots de 32 bits), réservés et flags (CWR/ECE, URG, ACK, PSH, RST, SYN, FIN), fenêtre 16, checksum 16, pointeur urgent 16, options/padding éventuels. SYN → SYN/ACK → ACK ; FIN/ACK fermeture normale, RST réinitialise.'],
 ['UDP','En-tête 8 o : ports source/destination, longueur et checksum 16 bits chacun. Sans connexion ni livraison garantie. Taille inclut en-tête ; checksum éventuellement nul en IPv4, normalement obligatoire en IPv6 (exceptions spécifiques).'],
 ['Transport','Séquence, ACK et retransmission TCP gèrent perte et ordre, fenêtre = contrôle de flux ; congestion distincte. Un flux RTP sur UDP privilégie délai et tolérance aux pertes ; les mécanismes applicatifs peuvent compléter UDP (TFTP).'],
 ['Wireshark','Lire ARP (résolution L2), DHCP DORA, DNS requête/réponse, TCP handshake, ACK dupliqués/retransmissions. Filtrer par hôte, protocole, flux ; interpréter avec chronologie et plusieurs points si nécessaire.']
],[
 ['Quel champ TCP indique les octets reçus attendus ensuite ?','Acknowledgment Number','EtherType|VLAN ID|Hop Limit','ACK indique notamment le prochain numéro de séquence attendu.'],
 ['Combien d’octets dans l’en-tête UDP ?','8','20|40|16','4 champs de 16 bits.'],
 ['Quel flag ouvre normalement la connexion TCP ?','SYN','FIN|RST|URG seul','SYN initie le three-way handshake.'],
 ['Quel champ régule le flux reçu par TCP ?','Window','DSCP|FCS|BGP MED','La fenêtre annoncée limite des données en vol selon réception.']
],'Une capture montre plusieurs SYN sans SYN-ACK et des retransmissions.','Décris les hypothèses et la méthode de diagnostic.','Vérifier IP/route, écoute serveur, filtrage aller/retour, NAT éventuel et capture côté serveur. Les SYN retransmis sans réponse ne prouvent pas à eux seuls la cause ; contrôler service après correction.', 'Lecture TCP|Hypothèses|Tests');
nom('route','routes','Table de routage, routage statique et NAT/PAT',[
 ['Table','Préfixe de destination, next hop (prochain routeur), interface, source/protocole, distance administrative et métrique. Choisir d’abord plus long préfixe ; pour même préfixe, préférence administrative puis métrique du protocole selon plateforme. Route par défaut 0.0.0.0/0 (IPv4) et ::/0 (IPv6).'],
 ['Statique','Route statique saisie administrativement. Floating static : distance administrative plus élevée que route principale, prend le relais quand route principale retirée ; tracking si besoin détecte indisponibilité au-delà du lien. Vérifier route retour.'],
 ['NAT/PAT','NAT traduit adresses (statique/dynamique) ; PAT ou overload distingue flux avec adresses/ports, permet partage d’une IP publique. Port-forward/DNAT redirige un service entrant vers une cible ; filtrer séparément. Cisco inside/outside désigne sens logique de traduction selon architecture.'],
 ['Diagnostic','show ip route / show ipv6 route, ip route (Linux), route print (Windows), traceroute/tracert, vérifier next hop, masque, NAT, sessions et ACL. NAT ne remplace pas un pare-feu.']
],[
 ['Quelle route gagne pour 198.51.100.7 si /24 et /28 correspondent ?','/28','/24 systématiquement|/0|La route la plus ancienne','Le plus long préfixe correspondant est utilisé.'],
 ['Pourquoi une floating static a-t-elle une distance administrative plus élevée ?','Pour servir de secours plutôt que remplacer la principale','Pour la rendre toujours prioritaire|Pour augmenter MTU|Pour enlever le next hop','Elle n’est sélectionnée que si la route préférée n’est plus disponible.'],
 ['Quel mécanisme permet plusieurs clients derrière une IP publique ?','PAT/overload','NDP|STP|SLAAC','PAT utilise les ports pour différencier les sessions.']
],'Une route principale est retirée mais le secours n’est pas utilisé. Les clients NATés perdent Internet.','Vérifie routage, prochain saut, NAT et tests de bascule.','Comparer routes/métriques/distances, état/track, next-hop du secours, politique NAT sur l’interface de sortie et retour ; tester route par défaut, DNS, connexions neuves et délai.', 'Sélection de route|NAT/ACL|Bascule mesurée');
nom('route','igp','IGP : RIP, IGRP, EIGRP, OSPF et IS-IS',[
 ['AS et IGP','Autonomous System (AS) : ensemble de réseaux sous politique de routage commune ; IGP (Interior Gateway Protocol) intra-AS, à distinguer de BGP inter-AS. Routage dynamique apprend et met à jour chemins.'],
 ['Distance-vector','RIP annonce aux voisins ses routes et métriques en nombre de sauts ; max 15 (16 inaccessible), convergence limitée. IGRP, ancien distance-vector Cisco, utilise métrique composite et est obsolète.'],
 ['Link-state','OSPF et IS-IS diffusent informations d’état de liens (LSA/LSP), construisent LSDB cohérente au sein d’une zone/aire selon protocole, exécutent SPF Dijkstra et dérivent les routes. IS-IS courant chez opérateurs, cœurs MPLS ; OSPF courant entreprise.'],
 ['EIGRP','Enhanced IGRP Cisco, souvent qualifié de distance-vector avancé ou hybride : DUAL, métrique composite (bande passante/délai par défaut), convergence et chemins de secours selon conditions. Ne pas le confondre avec link-state.']
],[
 ['Quel protocole distance-vector limite les chemins à 15 sauts ?','RIP','OSPF|BGP|IS-IS','16 indique unreachable.'],
 ['Quelle famille utilise LSDB et SPF ?','Link-state','Path-vector|Distance-vector RIP|Commutation circuit','OSPF et IS-IS calculent la topologie.'],
 ['Quel algorithme utilise EIGRP ?','DUAL','Dijkstra uniquement|CRC-32|CSMA/CA','EIGRP est un distance-vector avancé.']
],'Un réseau de 20 routeurs emploie RIP et certaines destinations sont injoignables à partir du bord.','Compare RIP, OSPF et EIGRP et justifie une migration.','RIP limité à 15 sauts et converge lentement ; OSPF standard link-state hiérarchique, EIGRP avancé selon parc. Prévoir conception, coexistence/migration, tests routes/adjacences et retour arrière.', 'Limite RIP|Comparaison|Migration');
nom('route','ospf','OSPF : zones, adjacences, DR/BDR et LSDB',[
 ['Architecture','Area 0 = backbone OSPF ; les autres zones se connectent logiquement au backbone. ABR relie zones ; ASBR injecte routes externes. Coût d’interface calculé/configuré (souvent référence/bande passante) ; chemin = somme coûts.'],
 ['Voisinage','Hello découvre voisins ; vérifier area, timers, type réseau, auth, MTU et autres paramètres selon plateforme. Adjacence complète implique synchronisation LSDB. Sur réseau multi-accès broadcast, DR/BDR élus via priorité puis Router-ID ; réduisent adjacences ; tous les voisins ne deviennent pas Full entre eux.'],
 ['LSDB','Link-State Database contient LSA décrivant routeurs, liens/coûts, réseaux annoncés selon types et zone. Dans une zone, les routeurs convergent vers une vision cohérente ; chacun exécute SPF Dijkstra et installe routes.'],
 ['Vérifications','show ip ospf neighbor/interface/database, show ip route ospf ; comparer router-id, area, MTU, timers et voisinage, tester lien et convergence.']
],[
 ['Quelle zone est le backbone OSPF ?','Area 0','Area 255|Area -1|VLAN 1','Le backbone relie les autres zones.'],
 ['À quoi sert le DR sur un LAN multi-accès ?','Limiter les adjacences et faciliter les échanges LSDB','Traduire toutes les IP|Attribution DHCP|Chiffrer RTP','Le BDR est son secours.'],
 ['Quelle base décrit la topologie de la zone ?','LSDB','Table ARP uniquement|FCS|Zone DNS','Les LSA alimentent la LSDB et SPF.'],
 ['Quel chemin OSPF est préféré à coût total 20 contre 35 ?','Celui de coût 20','Celui de coût 35|Celui ayant le plus de VLAN|Celui au TTL maximum','Le coût cumulé minimal est privilégié.']
],'Deux routeurs sur même LAN ne terminent pas la synchronisation OSPF et restent EXSTART.','Donne une démarche de diagnostic et validation.','Vérifier état interfaces/IP/area/timers/type/auth, notamment mismatch MTU possible en EXSTART, Router-ID dupliqué. Comparer voisins, LSDB et routes ; corriger ciblé et observer état attendu puis tests.', 'Paramètres OSPF|MTU/adjacence|LSDB et routes');
nom('route','bgp','BGP, AS, peering, IXP et Internet',[
 ['Interdomaine','BGP (Border Gateway Protocol), path-vector, échange préfixes via TCP 179. eBGP entre AS ; iBGP diffuse informations BGP à l’intérieur d’un AS, avec topologie de sessions appropriée. Les politiques import/export et attributs déterminent le chemin (pas forcément le plus court géographique).'],
 ['Internet','AS identifié par ASN, opérateurs/entreprises interconnectés. Peering : échange de trafic selon accords ; transit : accès à d’autres destinations via fournisseur ; IXP mutualise l’interconnexion. CDN rapproche contenus/caches des utilisateurs. POP = point de présence.'],
 ['Backbone','Cœur rapide et redondant reliant sites, datacenters, distribution et POP ; fibres terrestres/sous-marines, IXP, liens de dizaines/centaines de Gbit/s selon réseaux, MPLS et BGP. Internet n’a pas un unique backbone administré par une organisation.'],
 ['Attributs','AS_PATH (chemin AS, prévention des boucles), NEXT_HOP joignable, LOCAL_PREF, MED, ORIGIN, communities. Vérifier filtres de préfixes, annonces autorisées, sessions et monitoring.']
],[
 ['Quel port BGP utilise-t-il ?','TCP 179','UDP 179|TCP 443|UDP 5246','Les sessions BGP utilisent TCP.'],
 ['Quelle est la différence entre IGP et BGP inter-AS ?','IGP intra-AS, BGP échange des routes entre AS','Les deux sont exclusivement intra-AS|BGP est seulement un DNS|IGP utilise TCP 179 pour tous les protocoles','BGP existe aussi en iBGP.'],
 ['Quel rôle joue un IXP ?','Faciliter l’interconnexion et le peering entre réseaux','Attribuer les VLAN internes uniquement|Servir de serveur DHCP unique|Remplacer TLS','Les réseaux connectés échangent selon accords.'],
 ['Que fait un CDN ?','Rapproche les contenus des usagers','Alloue des ASN|Remplace les routeurs|Chiffre chaque câble','Les caches peuvent améliorer performances et résilience.']
],'Un service public est raccordé à deux opérateurs. Il souhaite annoncer des préfixes et conserver l’accès en cas de panne d’un opérateur.','Explique BGP, peering/transit, politiques et contrôles.','Concevoir eBGP avec ASN/préfixes autorisés selon opérateurs, filtrer annonces et routes reçues, choisir politiques, superviser sessions et vérifier chemins/retour lors d’une bascule.', 'Rôle eBGP|Filtres/politiques|Test de bascule');
nom('route','bgppolicy','BGP avancé : best path, attributs et communautés',[
 ['Choix simplifié Cisco IOS','Écarter next hop inaccessible. Ordre usuel : WEIGHT le plus élevé (Cisco local), LOCAL_PREF le plus élevé (intra-AS), origination locale, AS_PATH le plus court, ORIGIN IGP puis EGP puis incomplete, MED le plus faible (par défaut souvent même AS voisin), eBGP préféré à iBGP, métrique IGP next hop faible, chemin eBGP ancien selon contexte, Router-ID puis adresse voisin la plus faible ; détails/tie-break et certains critères varient par plateforme/configuration.'],
 ['Communities','Tags standard, étendus, large (3×32 bits). NO_EXPORT bloque annonce au-delà de frontière de confédération/AS, NO_ADVERTISE interdit réannonce aux voisins, NO_EXPORT_SUBCONFED interdit eBGP y compris autres sous-AS de confédération. Communautés opérateur documentées peuvent influencer local-pref, ingress POP, blackhole. Atomic Aggregate / Aggregator renseignent l’agrégation, pas une préférence.'],
 ['Outils','Route-maps match/set import/export ; prefix-lists (exact, ge/le selon besoin), AS-path ACL regex, community-lists, distribute/filter-lists selon OS ; agrégation summary-only peut masquer plus spécifiques. Dampening pénalise flaps, à évaluer avec prudence.'],
 ['Options avancées','bestpath as-path ignore, always-compare-med, deterministic-med (groupes AS), med missing-as-worst (MED absent généralement traité zéro sur certaines implémentations), compare-routerid ; route-reflectors ont critères cluster-list/Originator ID selon contexte. maximum-paths eBGP/iBGP active multipath si critères compatibles. Tester politique en lab, éviter modifications globales sans maîtrise.']
],[
 ['Deux routes Cisco ont mêmes conditions sauf LOCAL_PREF 200 et 100, Weight égal. Laquelle gagne ?','LOCAL_PREF 200','LOCAL_PREF 100|La plus récente sans autre comparaison|Les deux obligatoirement','Un LOCAL_PREF supérieur est préféré avant AS_PATH.'],
 ['À quel attribut Cisco-local donne-t-on une valeur haute prioritaire ?','Weight','MED|AS_PATH longueur|Router-ID','Weight est local au routeur et non propagé.'],
 ['Que signifie NO_ADVERTISE ?','Ne pas réannoncer la route aux voisins BGP','Annoncer à tous les AS|Augmenter automatiquement le MED|Activer NAT','Community standard de restriction de propagation.'],
 ['Quel outil filtre la longueur d’un préfixe en politique BGP ?','Prefix-list','Table MAC|Port-security|FCS','Les prefix-lists définissent les préfixes et longueurs autorisées.'],
 ['Quand le MED est-il typiquement comparé par défaut ?','Entre chemins venant du même AS voisin','Toujours entre tous les AS sans exception|Seulement si TCP est arrêté|Avant LOCAL_PREF','Le comportement dépend des options et plateformes.']
],'Deux sorties BGP : A LOCAL_PREF 200 AS_PATH 4 AS ; B LOCAL_PREF 100 AS_PATH 2 AS ; Weight égal, Next Hop accessible.','Choisis le chemin Cisco, propose filtres, tests et prudence de configuration.','A est préféré car LOCAL_PREF avant AS_PATH. Vérifier annonces via prefix-list/route-map et communautés, état des voisins, next-hop/chemin retour. Tester panne A et retour, sans modifier globalement l’algorithme.', 'Ordre des attributs|Filtres|Validation','Avancé');
nom('arch','topologies','Topologies LAN, WAN et Wi-Fi',[
 ['LAN physique','Bus (historique, partagé), anneau (chemin en boucle, résilience selon protocole), étoile (switch central, facile à dépanner), étoile étendue/arbre (hiérarchie), maillage partiel/complet (redondance mais coût/complexité). STP/RSTP protège boucles L2 ; VLAN = topologie logique superposée.'],
 ['Wi-Fi','Infrastructure : clients STA ↔ AP ↔ LAN ; ad hoc : clients communiquent directement sans AP, peu courant en entreprise ; mesh : AP maillés, couverture/itinérance, étude radio et backhaul idéalement filaire quand possible.'],
 ['WAN','Point-à-point (simple, pas de redondance native) ; hub-and-spoke (sites passent souvent par hub, simple mais latence inter-sites) ; full/partial mesh (résilient, complexe) ; dual/multi-homing (deux ou plusieurs opérateurs, politique BGP). Full mesh n(n−1)/2 liens bidirectionnels.'],
 ['Critères','Comparer disponibilité, diamètre/convergence, évolutivité, coût, latence, exploitation. LAN bureau étoile ; WAN multisites hub-spoke ou SD-WAN/DMVPN ; temps réel voies courtes et QoS ; maillage partiel/dual-homing pour haute disponibilité. Physique étoilée mais logique maillée possible (routed access/ECMP).']
],[
 ['Combien de liens pour 5 sites en full mesh ?','10','5|15|20','n(n−1)/2 = 5×4/2.'],
 ['Quelle topologie WAN centralise les interconnexions vers un hub ?','Hub-and-spoke','Full mesh systématique|Bus Ethernet|Ad hoc','Le hub peut devenir dépendance et induire latence.'],
 ['Quel type Wi-Fi fonctionne sans point d’accès central ?','Ad hoc','Infrastructure|Spine-leaf|Hub-and-spoke filaire','Les stations communiquent directement.']
],'Cinq antennes communiquent surtout avec le siège, mais deux doivent échanger des flux vidéo à faible latence.','Choisis une topologie et justifie les compromis coût, latence, résilience.','Hub-spoke pour maîtrise des coûts/gestion ; lien direct ou SD-WAN/mesh partiel entre sites vidéo ; secours du hub/liens critiques et QoS. Comparer SLA, latence et recette.', 'Topologie adaptée|Arbitrages|Tests');
nom('arch','campus','Campus, backbone, spine-leaf et ECMP',[
 ['Campus','3-tiers : accès (terminaux), distribution (agrégation, routage, politiques), cœur (backbone rapide). 2-tiers collapsed core regroupe distribution/cœur pour sites moyens, simplicité et moins d’étages.'],
 ['Datacenter','Spine-leaf : chaque leaf se relie à tous les spines ; L3 ECMP, chemins courts et trafic est-ouest. EVPN/VXLAN peut offrir segments virtuels étendus, selon conception.'],
 ['ECMP','Equal-Cost Multi-Path : plusieurs next hops de coût égal actifs, répartition souvent par hash de flux pour limiter réordonnancement. Perte d’un lien/route → convergence et capacité restante, aucun gain ou absence de coupure garanti.'],
 ['Redondance combinée','LACP protège le lien logique composé entre équipements compatibles ; FHRP partage une passerelle virtuelle ; ECMP protège plusieurs chemins routés. Ne pas agréger un seul canal LACP vers deux switches indépendants sans mécanisme multi-châssis/stack compatible.']
],[
 ['Où positionner les postes utilisateurs dans une architecture 3-tiers ?','Accès','Cœur exclusivement|Distribution uniquement|IXP','L’accès connecte les terminaux.'],
 ['Quelle topologie favorise les communications est-ouest en datacenter ?','Spine-leaf','Bus|Anneau simple|Hub-and-spoke RTC','Chaque leaf rejoint les spines, facilitant ECMP.'],
 ['Que permet ECMP ?','Utiliser plusieurs chemins routés de coût égal','Agréger deux câbles sans protocole|Partager une MAC entre tous les clients|Créer une étendue DHCP','ECMP répartit les flux entre next hops.']
],'Un datacenter a beaucoup de communications entre serveurs et chaque route traverse plusieurs switches de distribution.','Propose une architecture et explique comment mesurer la résilience.','Spine-leaf routé L3, leaf vers tous spines, ECMP, EVPN/VXLAN si besoin ; dimensionner oversubscription. Simuler perte d’un spine/lien, mesurer débit, latence et erreurs.', 'Architecture|ECMP et capacité|Recette');
nom('arch','fhrp','FHRP : HSRP, VRRP, GLBP et passerelle virtuelle',[
 ['Principe','First Hop Redundancy Protocol fournit une IP virtuelle stable en passerelle par défaut. Les hôtes l’utilisent ; plusieurs équipements participent avec bascule selon état et timers.'],
 ['HSRP','Cisco Hot Standby Router Protocol : active/standby ; priorité et preempt selon configuration, suivi de lien/route pour bascule pertinente. VRRP est le standard IETF comparable (master/backup ou active/backup selon version). GLBP Cisco ajoute répartition via passerelle virtuelle et plusieurs forwarders.'],
 ['Limites','FHRP protège le premier saut, pas la santé de tous les services ni le backbone. Vérifier ARP/ND de VIP, MAC virtuelle, cohérence VLAN, tracking, routage et capacité. Une bascule peut interrompre des sessions.'],
 ['Exemple','Deux distributions portent une SVI du VLAN 20, les postes ont la VIP comme gateway. Deux uplinks routés vers cœur utilisent ECMP, agrégats LACP si topologie compatible. Panne gateway ≠ panne lien ≠ panne service.']
],[
 ['Quel protocole FHRP Cisco utilise active et standby ?','HSRP','OSPF|LACP|NAT64','Une VIP reste utilisable après bascule dans les limites du protocole.'],
 ['Quel protocole standard est comparable à HSRP ?','VRRP','RIP|TFTP|CAPWAP','VRRP est un FHRP standard.'],
 ['Quel mécanisme devrait détecter une panne amont malgré SVI active ?','Tracking adéquat du lien ou de la route','Changement de VID|Mise à zéro du DSCP|Désactivation STP','Le suivi peut ajuster priorité pour éviter une passerelle sans sortie.']
],'La passerelle virtuelle reste active sur le routeur dont le lien WAN est tombé ; les agents ne peuvent plus sortir.','Explique la limite et la correction.','Contrôler HSRP/VRRP, connectivité amont, activer tracking adapté et paramètres de priorité/preempt conformément au besoin, vérifier gateway et routes, mesurer bascule.', 'VIP/FHRP|Tracking|Recette');
nom('arch','lacp','EtherChannel et LACP : agrégation de liens',[
 ['EtherChannel','Agrège plusieurs ports physiques en un port-channel logique ; capacité totale multi-flux et tolérance à une perte de membre. Un flux unique est généralement limité par le débit du lien choisi via hash.'],
 ['LACP','Link Aggregation Control Protocol (IEEE 802.1AX, historiquement 802.3ad). Active initie négociation ; passive répond ; active/active ou active/passive fonctionnent, passive/passive ne démarre pas. PAgP Cisco et on statique sont distincts.'],
 ['Conditions','Interfaces compatibles vitesse/duplex, access/trunk, VLAN autorisés/natif, paramètres L2/L3 et port-channel cohérents aux deux extrémités. Agrégation multi-châssis nécessite stack/MLAG ou mécanisme compatible.'],
 ['Recette','show etherchannel summary, show lacp neighbor, show interfaces port-channel, état STP sur lien logique, test déconnexion d’un membre, charge multi-flux, erreurs.']
],[
 ['Quels modes LACP initient une négociation fonctionnelle ?','Active/passive','Passive/passive|DTP/active|STP/listening','Au moins un partenaire LACP active est nécessaire.'],
 ['Que protège LACP ?','Plusieurs liens physiques d’un agrégat logique','La VIP de passerelle seule|Les baux DHCP|La réplication DFS','LACP n’est pas un protocole de routage.'],
 ['Deux liens 1 Gb/s agrégés garantissent-ils 2 Gb/s à un flux unique ?','Non, le hash sélectionne généralement un seul lien par flux','Oui toujours|Oui même avec un lien coupé|Uniquement en désactivant STP','La capacité agrégée profite surtout à plusieurs flux.']
],'Un agrégat de deux liens entre switches est down ; les deux ports LACP sont en passive.','Diagnostique et corrige avec vérifications.','Au moins un côté active ; vérifier vitesse, trunk/VLAN, groupe et compatibilité. Contrôler show etherchannel summary puis test perte membre et capacité restante.', 'Modes LACP|Cohérence|Recette');
nom('wan','ppp','WAN, PPP, PPPoE, PAP et CHAP',[
 ['WAN','Wide Area Network relie sites distants ; liaison point-à-point, opérateur, Internet, MPLS ou overlay. PPP (Point-to-Point Protocol) encapsule plusieurs protocoles réseau sur lien point-à-point, négocie avec LCP puis NCP. PPPoE transporte PPP sur Ethernet (surcouche réduisant souvent MTU à 1492).'],
 ['PAP','Password Authentication Protocol : identifiant et mot de passe transmis en clair dans PPP ; éviter son usage sans protection appropriée.'],
 ['CHAP','Challenge-Handshake Authentication Protocol : challenge, réponse hachée à partir du secret (CHAP classique MD5), validation et challenges périodiques ; le secret n’est pas directement envoyé. MD5/CHAP restent historiques et ne chiffrent pas le trafic.'],
 ['Sécurité','Préférer mécanismes modernes quand supportés. Authentification PPP ne remplace pas VPN, TLS ou contrôle de flux. Vérifier état LCP/NCP, identifiants de test, MTU et routage sans afficher de secrets.']
],[
 ['Quel protocole transmet directement le mot de passe PPP ?','PAP','CHAP classique|IPsec ESP|TLS','PAP ne protège pas nativement le mot de passe.'],
 ['Quel protocole repose sur challenge-réponse dans PPP ?','CHAP','TFTP|RA|LACP','CHAP classique utilise un secret partagé et un hachage.'],
 ['Quelle MTU est courante sur PPPoE traditionnel ?','1492 octets','1508 octets obligatoires|128 octets|9216 octets obligatoires','Surcouche PPPoE réduit le MTU Ethernet de 1500 selon configuration.']
],'Une liaison PPPoE authentifiée PAP est instable lors des gros transferts.','Propose diagnostic et améliorations en distinguant authentification et MTU.','Vérifier LCP/NCP, logs/authentification, passer à un mécanisme plus sûr supporté selon opérateur, contrôler MTU/MSS et PMTUD, tester transferts et VPN.', 'PAP/CHAP|MTU|Recette');
nom('wan','tunnels','GRE, MPLS, VXLAN, SD-WAN et overlays',[
 ['Overlay','Réseau logique superposé à un underlay IP. GRE (Generic Routing Encapsulation) encapsule protocoles dans IP, permet tunnel et certains multicast, ne chiffre pas seul. VXLAN (Virtual Extensible LAN) transporte des trames L2 sur UDP/IP, VNI 24 bits, VTEP terminaison ; EVPN peut diffuser informations de contrôle.'],
 ['MPLS','Multiprotocol Label Switching : transfert à partir de labels, LSP (chemin de commutation), équipement cœur opérateur, VPN et ingénierie de trafic possibles. Ni MPLS ni GRE ne garantissent le chiffrement ; données sensibles à protéger selon politique.'],
 ['SD-WAN','Orchestre les liens WAN et tunnels, choix de chemin selon politiques/mesures et gestion centralisée. DMVPN Cisco (GRE multipoint/NHRP et souvent IPsec) permet maillage dynamique.'],
 ['Critères','Vérifier MTU/surcouche, disponibilité underlay, routage, sécurité, séparation locataires, capacité, monitoring. Redondance opérateurs et QoS temps réel.']
],[
 ['GRE chiffre-t-il le trafic par défaut ?','Non','Oui toujours avec AES|Oui via FCS|Uniquement sur UDP 179','GRE est une encapsulation, pas un chiffrement.'],
 ['Quel protocole transmet des trames L2 sur UDP/IP avec VNI ?','VXLAN','RIP|SNMP|PAP','VXLAN crée un overlay L2 sur underlay L3.'],
 ['Quel mécanisme utilise des labels de transfert ?','MPLS','LLDP|CAPWAP|TFTP','MPLS est fréquent dans les réseaux opérateurs.']
],'Une collectivité veut relier 10 sites, protéger les communications et optimiser voix/vidéo même sur plusieurs accès Internet.','Compare GRE seul, IPsec, MPLS, SD-WAN et propose une architecture.','GRE seul non chiffré, IPsec protège flux ; MPLS offre service opérateur sans chiffrement implicite ; SD-WAN peut gérer tunnels/liens et qualité. Dimensionner, filtrer, tester bascule, MTU et SLA.', 'Comparaison et sécurité|Choix|Tests');
nom('wan','vpn','VPN IPsec, TLS, L2TP et mécanismes de tunnel',[
 ['VPN','Virtual Private Network : connecte sites ou postes via tunnel, souvent chiffré/authentifié. L2TP transporte des trames PPP et ne chiffre pas seul ; peut être associé à IPsec. SSL est ancien, utiliser TLS moderne pour les VPN/applications qui le supportent.'],
 ['IPsec','IKE négocie/authentifie et établit associations de sécurité : en IKEv1 phase 1 IKE SA, phase 2 IPsec SA ; en IKEv2 IKE_SA_INIT/IKE_AUTH puis CHILD_SA. ESP fournit confidentialité si chiffré, intégrité/authentification selon config ; AH intégrité/authentification sans chiffrement, gêne NAT.'],
 ['Modes','Tunnel encapsule paquet IP entier plus nouvel en-tête ; transport protège principalement la charge du paquet d’origine. IKE UDP 500, NAT-T UDP 4500, ESP protocole IP 50, AH 51 (pas ports). TLS VPN souvent via TCP/UDP 443 selon produit.'],
 ['Validation','Routes et sélecteurs, certificats/identité, algorithmes modernes, ACL/minimum, DNS, MTU/PMTUD. Journaliser et tester accès autorisés/refusés, expiration, reprise et tunnel redondant.']
],[
 ['Quel protocole IPsec peut apporter la confidentialité ?','ESP','AH seul|GRE seul|L2TP seul','ESP peut chiffrer et authentifier selon configuration.'],
 ['Que signifie le mode tunnel IPsec ?','Encapsuler le paquet IP d’origine dans un nouveau paquet','Chiffrer seulement le nom DNS|Remplacer le VLAN natif|Supprimer tous les en-têtes IP','Usuel pour site à site.'],
 ['Quel port UDP est couramment utilisé par NAT-T IPsec ?','4500','179|5246|161','NAT-T facilite transport d’ESP à travers NAT.'],
 ['Pourquoi filtrer et authentifier en plus du tunnel ?','Le VPN ne doit pas autoriser automatiquement toutes les ressources','Le VPN remplace toutes les ACL|La clé publique doit être publiée avec le secret|Le DHCP assure le moindre privilège','Limiter les accès par rôles et flux.']
],'Un tunnel IPsec annonce UP mais aucune application ne répond sur le site distant.','Propose un diagnostic IPsec et routage sans désactiver le filtrage.','Vérifier CHILD_SA/flux et compteurs, préfixes/sélecteurs, routes aller-retour, ACL ciblées, NAT exempt éventuel, service cible, MTU et logs. Tester trafic métier et refus.', 'IKE/IPsec et préfixes|Routage/filtrage|Validation');
nom('wifi','radio','Wi-Fi : 802.11, radio, canaux et performance',[
 ['Principes','Wi-Fi IEEE 802.11 : PHY, MAC, accès radio, modulation, trames, puissance. STA = station cliente ; AP = access point reliant sans fil au LAN ; SSID = identifiant réseau (pas preuve de sécurité). 2,4, 5 et 6 GHz selon standard/pays ; 802.11ac utilise 5 GHz.'],
 ['Canaux','2,4 GHz : 1/6/11 couramment non chevauchants en 20 MHz ; plan régional et étude radio. Largeurs 20/40/80 MHz et plus selon matériel ; large augmente débit possible mais consomme spectre. 5/6 GHz permettent plus de canaux mais portée/obstacles et règles diffèrent.'],
 ['CSMA/CA','Carrier Sense Multiple Access/Collision Avoidance : écoute média et backoff avant émission ; ACK unicast, retransmissions, éventuellement RTS/CTS. Pas CSMA/CD en radio. Clients partagent airtime ; débit PHY ≠ throughput utile.'],
 ['Mesures','RSSI puissance reçue (souvent dBm), SNR signal/bruit (dB), interférences, latence, perte, gigue. Band steering encourage bande adaptée ; roaming choix/réassociation client, aide 802.11k/v/r selon support ; ne pas garantir sans coupure.']
],[
 ['Quel mécanisme d’accès Wi-Fi évite les collisions autant que possible ?','CSMA/CA','CSMA/CD classique|BGP|CRC seul','L’écoute, backoff et ACK aident au partage du média.'],
 ['Quels canaux 2,4 GHz sont couramment utilisés en 20 MHz sans chevauchement ?','1, 6, 11','1, 2, 3|3, 4, 5|Tous les canaux simultanément large bande','La planification dépend du pays et de l’environnement.'],
 ['Que signifie SNR ?','Rapport signal sur bruit','Nombre de VLAN|Port TCP de radio|Réseau de secours','Un SNR faible dégrade la qualité et modulation possible.'],
 ['Débit PHY à 866 Mbit/s signifie-t-il débit applicatif garanti à 866 ?','Non, airtime et surcouches réduisent le débit utile','Oui toujours|Oui si le SSID est masqué|Oui sans tenir compte des interférences','Mesurer le throughput réel.']
],'Les agents Wi-Fi se plaignent de débit faible bien que le signal soit fort ; plusieurs AP utilisent le même canal.','Propose une étude et des améliorations.','Mesurer SNR, occupation, retries, airtime et débit, planifier canaux non chevauchants et largeur, puissance et bande selon densité ; vérifier backhaul et test itinérance.', 'Indicateurs|Plan radio|Validation');
nom('wifi','wlc','WLC, CAPWAP et modes Lightweight AP',[
 ['AP autonome ou lightweight','Autonome : config/intelligence locale, gestion/mises à jour propres ; lightweight : WLC (Wireless LAN Controller) centralise politiques, config et surveillance ; utile en campus. Le choix dépend échelle, autonomie du site, gestion.'],
 ['CAPWAP','Control And Provisioning of Wireless Access Points : tunnel AP ↔ contrôleur ; UDP 5246 contrôle (config, découverte, heartbeat), 5247 données si trafic centralisé, selon mode. Sécurité DTLS et mécanismes fiables sur contrôle ; UDP ne signifie pas que TCP est toujours lent. UDP-Lite peut intervenir en IPv6 selon RFC.'],
 ['Modes Cisco','Local sert clients ; Monitor écoute pour détections ; FlexConnect peut commuter localement et offrir continuité selon configuration WAN/auth ; SE-Connect analyse spectre ; Sniffer capture trames 802.11 ; Rogue Detector détecte AP non autorisés via réseau filaire ; Bridge liaisons sans fil/backhaul. Modes supportés varient par AP et versions.'],
 ['Association','Beacon annonce paramètres/SSID, probe découvre, authentic./association 802.11, sécurité WPA (802.1X/EAP ou PSK/SAE puis clés/4-way handshake selon méthode), DHCP fournit IP, données protégées. Ne pas confondre association radio et authentification utilisateur.']
],[
 ['Quel port CAPWAP de contrôle utilise un WLC ?','UDP 5246','TCP 5246|UDP 5247 uniquement|UDP 1812','5247 correspond au canal données si utilisé.'],
 ['Quel mode permet commutation locale sur une antenne selon configuration ?','FlexConnect','Monitor|Sniffer|SE-Connect','FlexConnect peut limiter dépendance des flux au WAN.'],
 ['Quel type d’AP est administré centralement par un WLC ?','Lightweight AP','AP autonome uniquement|Client STA|Switch L3 seul','CAPWAP transporte contrôle AP/WLC.'],
 ['Quel mode se concentre sur la capture de trames radio ?','Sniffer','Local|Bridge|FlexConnect','Les captures servent à analyser en environnement autorisé.']
],'Une antenne perd régulièrement le WAN vers le WLC : les AP diffusent mais certains accès métiers s’interrompent.','Diagnostique CAPWAP et propose la stratégie FlexConnect.','Contrôler reachabilité/DNS/découverte WLC, UDP 5246/5247 si nécessaire, VLAN, logs, authentification. Évaluer FlexConnect avec commutation locale et auth/secours selon design, tester panne WAN.', 'CAPWAP et modes|Autonomie/contrôles|Recette');
nom('wifi','security','Sécurité Wi-Fi : WPA2/WPA3, 802.1X et accès invités',[
 ['Sécurité','WPA2 AES-CCMP ou WPA3 selon compatibilité ; Personal : PSK pour WPA2, SAE WPA3 ; Enterprise : 802.1X/EAP avec RADIUS. Éviter WEP et TKIP obsolètes. Mot de passe fort, certificats et politiques adaptées.'],
 ['802.1X','Supplicant client, authenticator switch/AP, serveur d’authentification RADIUS. EAPOL sur LAN, RADIUS côté serveur. EAP-TLS certificats client/serveur ; PEAP tunnel TLS et méthode interne, validation cert serveur indispensable.'],
 ['Invités','SSID invités associé VLAN isolé, ACL Internet seulement selon politique, captive portal si besoin, DHCP/DNS dédiés, administration sur VLAN protégé. Un SSID caché n’est pas une protection.'],
 ['Diagnostic','Associer puis authentifier, vérifier certificat/heure/RADIUS, affectation VLAN/ACL et DHCP, tester accès métier/refus invités.']
],[
 ['Quel couple correspond à WPA2/3-Enterprise ?','802.1X et RADIUS','PSK identique pour tous obligatoirement|FTP et VLAN natif|PAP sans chiffrement','EAP et serveur d’authentification permettent identité individuelle.'],
 ['Quelle méthode EAP utilise certificats côté client et serveur ?','EAP-TLS','PEAP seul|PAP|Telnet','EAP-TLS utilise une authentification mutuelle par certificats.'],
 ['Quel réseau doit être créé pour les invités ?','VLAN isolé avec règles restrictives','Même VLAN administration|SSID caché uniquement|Accès complet au domaine','La sécurité découle du filtrage et de la segmentation.']
],'Un invité se connecte au même réseau que les postes métiers ; des agents acceptent n’importe quel certificat RADIUS.','Propose une architecture et les contrôles de sécurité.','SSID agents Enterprise avec EAP adapté et validation certificat, VLAN invités isolé/ACL, DHCP/DNS autorisés, pas d’administration, tests autorisés/refusés et monitoring.', 'Authentification|Segmentation|Tests');
nom('voip','sip','Téléphonie IP : SIP, SDP, RTP, RTCP et RTC',[
 ['Téléphonie','RTC (réseau téléphonique commuté) transporte historiquement la voix par commutation de circuits. VoIP transporte médias en paquets. H.323 (ITU-T) reste présent dans des environnements historiques mais SIP est largement privilégié pour nouvelles architectures.'],
 ['Signalisation','SIP (Session Initiation Protocol) établit/modifie/termine session : INVITE, réponses, ACK, BYE ; ports souvent 5060 UDP/TCP, SIPS 5061/TLS selon config. SDP (Session Description Protocol) décrit médias, codecs et ports négociés ; SIP ne transporte pas la voix.'],
 ['Média','RTP (Real-time Transport Protocol) transporte payload voix/vidéo, souvent au-dessus d’UDP : paquet RTP est données UDP, lui-même porté par IP ; ports négociés, pas un unique port universel. SRTP protège média selon configuration.'],
 ['RTCP','RTP Control Protocol fournit rapports d’émission/réception, perte, jitter, synchronisation et estimation délai via rapports ; il ne transporte pas le payload vocal et ne garantit pas la qualité. SIP/SDP distincts du média RTP/RTCP.']
],[
 ['Quel protocole établit un appel ?','SIP','RTP|RTCP|NTP','SIP orchestre la session ; SDP négocie les paramètres.'],
 ['Quel protocole transporte généralement la voix ?','RTP','SIP|RTCP|LDAP','RTP est souvent encapsulé dans UDP.'],
 ['À quoi sert RTCP ?','Rapports de qualité et synchronisation des médias','Attribuer l’IP du téléphone|Transporter toute la voix|Élire un routeur','Il expose les statistiques de réception.'],
 ['Quel protocole décrit codecs et ports de média ?','SDP','STP|SCP|BGP','SDP décrit les paramètres de session.']
],'Les téléphones s’enregistrent et l’appel sonne, mais il n’y a aucun son.','Distingue signalisation et média et propose un diagnostic.','SIP peut fonctionner malgré RTP bloqué. Examiner SDP (IP/ports/codecs), NAT, ACL et routes RTP/RTCP aller-retour, capture et compteurs. Corriger flux nécessaires, tester voix bidirectionnelle.', 'SIP vs RTP|SDP/filtrage|Validation');
nom('voip','qos','QoS, DSCP, PCP, EF et jitter',[
 ['Mesures','Latence = délai, jitter = variation des délais, perte et débit utile. Jitter buffer stocke quelques ms et lisse arrivée/lecture au prix d’un délai supplémentaire ; seuil acceptable dépend codec/configuration, pas de seuil 50 ms universel.'],
 ['PCP et DSCP','PCP (Priority Code Point) 3 bits du tag 802.1Q, valeurs 0–7 (voix souvent 5 selon politique), agit L2. DEI 1 bit indique possibilité de drop ; DSCP 6 bits champ DS de IPv4/Traffic Class IPv6, 64 valeurs, ECN 2 bits séparés. DSCP L3 peut traverser les sauts sous réserve politique.'],
 ['Classes DiffServ','EF (Expedited Forwarding) DSCP 46 souvent voix RTP ; AF41/42/43 = 34/36/38 souvent vidéo ; AF31/32/33 = 26/28/30 applications interactives selon politique ; AF21/22/23 = 18/20/22 souvent données ; BE 0 standard, CS Class Selector compatibilité IP Precedence. Les usages AF varient, chiffres de drop precedence n’impliquent pas une priorité supérieure.'],
 ['PHB et files','Per-Hop Behavior : traitement à chaque nœud selon classification DSCP, files, scheduling, policing/shaping, drop. EF peut être associé file prioritaire avec limites ; marquage seul ne garantit rien et ne crée pas de bande passante. Vérifier trust boundary et mappage PCP/DSCP.']
],[
 ['Quel DSCP est associé EF ?','46','34|26|0','EF est généralement choisi pour la voix RTP.'],
 ['Combien de bits contient PCP ?','3','6|8|12','PCP agit dans le tag VLAN en L2.'],
 ['Que signifie jitter ?','Variation du délai d’arrivée des paquets','Taille maximale du paquet|Temps d’établissement DHCP|Nombre de VLAN','Le buffer compense en partie cette variation avec un délai ajouté.'],
 ['Quel champ IPv4/IPv6 permet traitement DiffServ ?','DSCP','FCS|Next Hop|SSID','DSCP comporte 6 bits.'],
 ['Quelle classe correspond au trafic best effort ?','DSCP 0','EF 46|AF41 34|CS7 56','BE est le traitement de base sans priorité réservée.']
],'Pendant une sauvegarde, les appels deviennent hachés. La voix RTP est marquée EF mais rien n’a été configuré sur le WAN.','Diagnostique et propose une politique QoS testable.','Mesurer latence/jitter/perte et débit ; classifier/valider DSCP 46 à une frontière de confiance, files prioritaires avec limites, shaping selon débit WAN ; réduire sauvegardes pendant charge. Tester appels en charge et ressources.', 'Mesures|QoS par saut|Recette');
nom('services','dns','DNS : enregistrements, résolution et diagnostics',[
 ['Rôle','Domain Name System traduit noms et informations. Résolveur récursif interroge serveurs autoritatifs et peut mettre en cache ; serveur autoritatif possède données de zone. Forwarders transmettent à un autre résolveur. TTL est durée de vie en cache, non délai réseau. TCP/UDP 53.'],
 ['Enregistrements','A IPv4 ; AAAA IPv6 ; CNAME alias vers nom canonique ; MX échange courrier (priorité plus faible préférée) ; PTR inverse adresse → nom ; SRV annonce service (AD, etc.).'],
 ['AD','DNS intégré AD stocke souvent zones dans l’annuaire et réplique ; clients de domaine doivent interroger les résolveurs appropriés où se trouvent zones/SRV AD, pas seulement DNS public. DNS interne/public distinct selon besoin.'],
 ['Diagnostic','nslookup, dig, ipconfig /all, caches, tester serveur autoritatif et résolveur, suffixes, routage/pare-feu, vérifier A/AAAA/PTR/SRV et TTL, éviter vidage global sans diagnostic.']
],[
 ['Quel enregistrement fournit une adresse IPv6 ?','AAAA','A|MX|PTR','A est IPv4, AAAA est IPv6.'],
 ['Quel serveur possède la donnée de la zone ?','Serveur DNS autoritatif','Résolveur récursif nécessairement autoritatif|Serveur DHCP seul|Un répéteur Wi-Fi','Un récursif interroge et peut cacher les réponses.'],
 ['Que définit le TTL d’un RR DNS ?','Durée maximale normale de mise en cache','Nombre de routeurs maximum du paquet|Durée du bail DHCP|Temps obligatoirement avant bascule','Les caches peuvent conserver jusqu’à expiration.'],
 ['Quel RR est utilisé pour la résolution inverse ?','PTR','CNAME|MX|SRV','PTR lie un nom inverse à un nom d’hôte.']
],'Un nouveau serveur AD fonctionne par IP, mais les clients ne rejoignent pas le domaine. Le DNS client est un DNS public.','Identifie la cause et détaille les contrôles.','Les clients doivent utiliser DNS interne connaissant la zone AD. Tester SRV LDAP/Kerberos, A/AAAA et reachabilité, vérifier suffixe et heure. Corriger DNS (DHCP option 6 si besoin), joindre domaine et contrôler GPO.', 'DNS AD et SRV|Correction options|Tests');
nom('services','dhcp','DHCP IPv4 : DORA, étendues et relais',[
 ['DORA','Discover → Offer → Request → Ack ; client utilise UDP 68, serveur 67. Attribution avec durée de bail, renouvellement et réservation possible. Si pas de bail, Windows peut utiliser APIPA 169.254/16.'],
 ['Scope et options','Étendue = sous-réseau/plage d’adresses, exclusions (passerelle/équipements fixes), durée de bail, option 3 routeur, option 6 DNS, 15 domaine DNS. Une réservation associe identifiant/MAC client à une adresse selon serveur. Éviter chevauchements.'],
 ['Relais','Broadcast DHCP ne franchit pas routeur. Relay ou Cisco ip helper-address sur interface L3 du VLAN client transmet vers serveur central ; giaddr permet de choisir étendue adaptée. Configurer deux destinations si DHCP failover, contrôler routes et règles UDP.'],
 ['Diagnostic','ipconfig /all puis renouvellement test, capture DORA, état access/trunk/SVI/helper, pool disponible, serveur, options, journaux. Ne pas configurer un second pool identique indépendant ; failover coordonné.']
],[
 ['Quelle option DHCP fournit le routeur par défaut ?','3','6|15|51','Option 6 DNS, 15 domaine, 51 durée bail.'],
 ['À quoi sert le DHCP relay ?','Transmettre les requêtes vers un serveur sur un autre sous-réseau','Chiffrer le DNS|Attribuer une MAC|Créer des VLAN automatiquement','Le relay évite un serveur pour chaque VLAN et fournit le contexte réseau.'],
 ['Quel message DORA confirme l’attribution ?','ACK','Discover|Offer|Request','Acknowledgment confirme le bail.'],
 ['Quelle adresse indique souvent une absence de bail DHCP sous Windows ?','169.254.23.7','10.5.0.10|192.0.2.1|224.0.0.1','APIPA link-local n’est pas preuve définitive mais piste DHCP.']
],'Tous les postes d’un nouveau VLAN sont en APIPA alors que les autres VLAN fonctionnent.','Diagnostic ciblé et recette DHCP.','Vérifier lien/VLAN/trunk/SVI, DHCP relay vers serveur(s), pool du nouveau VLAN et routes/ACL, capture DORA. Corriger, renouveler bail, vérifier IP/masque/passerelle/DNS et accès.', 'VLAN et relay|Scope/options|Validation');
nom('services','monitor','NTP, Syslog, SNMP et supervision',[
 ['NTP','Network Time Protocol UDP 123. Stratum 0 source de référence, stratum 1 serveur relié à référence, niveaux suivants s’éloignent ; stratum 16 non synchronisé. Drift = dérive d’horloge. Temps fiable pour logs, certificats, AD/Kerberos et investigations.'],
 ['Syslog','Messages centralisés avec facility et severity : 0 emergency, 1 alert, 2 critical, 3 error, 4 warning, 5 notice, 6 informational, 7 debug. Plus petit nombre = plus grave. Traditionnel UDP 514 ; TCP/TLS selon config, TLS souvent TCP 6514.'],
 ['SNMP','Manager interroge agent via MIB/OID (UDP 161), traps/informs généralement UDP 162. v1/v2c community sans chiffrement natif ; v3 authPriv authentification et confidentialité (selon algorithmes). Réseau de management et droits lecture seule au besoin.'],
 ['Exploitation','Centraliser métriques, logs et événements, corréler heures, seuils et alertes, surveiller disponibilité/débit/perte/errors ; tester absence de collecte et alertes, éviter accès public.']
],[
 ['Quel port utilise NTP ?','UDP 123','TCP 123|UDP 161|TCP 179','NTP synchronise l’heure.'],
 ['Quel niveau Syslog est le plus critique ?','0 emergency','7 debug|6 informational|5 notice','Les valeurs vont de 0 le plus grave à 7 debug.'],
 ['Quel mode SNMPv3 fournit authentification et confidentialité ?','authPriv','noAuthNoPriv|community public v2c|authNoPriv','authPriv combine intégrité/authentification et chiffrement.'],
 ['Quels ports SNMP typiques pour requêtes et traps ?','UDP 161 et 162','TCP 53 et 80|UDP 67 et 68|TCP 22 et 23','161 pour interrogation, 162 pour notifications.']
],'Les journaux de plusieurs switches ont 8 minutes d’écart et le serveur SNMP ne collecte plus.','Décris la remise en état et sécurisation.','Vérifier NTP configuré/sources/UDP 123, horloge et stratum ; SNMP agent/ACL réseau de gestion, v3 authPriv, UDP 161/162 selon fonction, OID et logs. Tester synchronisation, collecte et alertes.', 'NTP|SNMP sécurisé|Recette');
nom('services','ldap','LDAP, LDAPS, annuaire et Active Directory',[
 ['LDAP','Lightweight Directory Access Protocol, application OSI 7. Annuaire hiérarchique DIT (Directory Information Tree). DN identifie une entrée : DC domaine (dc=exemple,dc=fr), OU unité organisationnelle, CN nom commun. Bind authentifie, Search interroge, Add/Modify/Delete gèrent entrées avec droits.'],
 ['Ports et protection','LDAP principalement TCP 389, CLDAP connexionless UDP 389 dans certains usages (AD DC locator) ; StartTLS peut sécuriser LDAP 389, LDAPS TCP 636 via TLS direct. Vérifier certificat, interdire simple bind en clair, signer/chiffrer selon politique.'],
 ['AD DS','Domaines, OU organisent et délèguent, groupes attribuent permissions, GPO appliquent configurations, DNS intégré souvent ; Kerberos tickets pour authentification réseau, heure précise. LDAP interroge annuaire, Kerberos est un mécanisme d’authentification distinct.'],
 ['Services fichiers','SMB TCP 445 ; droits partage et NTFS se combinent de manière restrictive pour accès réseau, vérifier groupes, héritage et droits effectifs. Serveur d’impression : file, pilote et droits.']
],[
 ['Quelle opération LDAP interroge les entrées ?','Search','Bind uniquement|Delete|DHCP ACK','Bind s’authentifie, Search recherche.'],
 ['Quel port LDAPS utilise-t-il généralement ?','TCP 636','UDP 636 uniquement|TCP 389 uniquement|TCP 445','LDAP 389 peut aussi utiliser StartTLS.'],
 ['Que signifie OU dans un DN ?','Organizational Unit','Optical Unit|Outbound UDP|Operating User','L’OU organise/délègue des entrées.'],
 ['Pour l’accès à un fichier SMB, quels droits contrôler ?','Partage et NTFS','Uniquement DNS|Uniquement le mot de passe serveur|Uniquement ACL du routeur','Les droits effectifs combinent les mécanismes.']
],'Un outil d’inventaire doit lire les utilisateurs AD ; son compte possède actuellement droits administrateur et simple bind non chiffré.','Propose une intégration LDAP sécurisée.','Compte de service lecture seule et base DN ciblée, LDAPS/StartTLS avec validation certificat, limiter accès réseau, pas de secrets en clair, tester Search et refus d’écriture.', 'Protocole/TLS|Moindre privilège|Recette');
nom('secu','aaa','AAA, RADIUS, TACACS+, SSH et Telnet',[
 ['AAA','Authentication : vérifier identité (mot de passe, certificat, MFA) ; Authorization : décider droits/commandes ; Accounting : trace de connexions/actions/durées, envoi logs.'],
 ['RADIUS','Remote Authentication Dial-In User Service, standard IETF. Authentification et autorisation combinées dans réponses, accounting séparé. UDP 1812/1813 (anciens 1645/1646), protection historique limitée (User-Password caché via secret/MD5 ; pas tout le paquet chiffré). RadSec TLS si supporté selon architecture. Fréquent Wi-Fi/VPN/802.1X.'],
 ['TACACS+','Terminal Access Controller Access-Control System Plus, TCP 49, historiquement Cisco, spécifié RFC 8907 ; sépare AAA, autorisation fine des commandes. Protège corps des paquets mais pas en-tête et mécanisme historique ne garantit pas sécurité moderne : réseau de gestion protégé.'],
 ['Administration distante','SSH TCP 22 chiffre transport, authentification par clés ou autres méthodes, valider identité hôte, MFA si support et droits limités. SCP/SFTP sur SSH. Telnet TCP 23 transmet en clair, à éviter hors lab isolé.']
],[
 ['Quel terme AAA correspond aux droits attribués ?','Authorization','Authentication|Accounting|ARP','Authorization décide ce que peut faire une identité authentifiée.'],
 ['Quel port est utilisé par le TACACS+ classique ?','TCP 49','UDP 1812|TCP 22|UDP 162','TACACS+ est souvent employé pour l’administration des équipements.'],
 ['Quels ports RADIUS usuels ?','UDP 1812/1813','TCP 179/180|UDP 5246/5247|TCP 389/636','Authentification/autorisation et accounting.'],
 ['Quel protocole remplacer Telnet pour administration ?','SSH','TFTP|HTTP sans TLS|FTP','SSH fournit un canal chiffré.']
],'Des administrateurs se connectent aux switches avec un compte Telnet partagé, sans traces individuelles.','Propose une solution AAA et procédure de mise en place.','SSH avec vérification clés, identités individuelles, TACACS+ contrôle commandes et accounting ou mécanisme adapté, réseau management ACL et MFA selon support, compte secours contrôlé. Tester droits et traces, éviter verrouillage.', 'SSH|AAA et choix|Tests');
nom('secu','acl','ACL, firewall, NAT, DMZ et moindre privilège',[
 ['ACL','Access Control List : règles évaluées souvent de haut en bas, premier match permit/deny, refus implicite selon plateforme. Standard Cisco filtre IP source ; étendue IP source/destination, protocoles/ports. Placer standard plutôt près destination, étendue près source selon besoin/architecture ; inbound/outbound selon interface.'],
 ['Firewall','Stateless traite chaque paquet ; stateful suit état de connexion. Zones séparent réseaux. NAT transforme IP/ports, règle de filtrage autorise/refuse ; ordre et interaction dépendent du produit.'],
 ['Segmenter','VLAN, ACL, pare-feu, DMZ pour services exposés, réseau de management. Moindre privilège : flux/privilèges strictement nécessaires et traçables. Contrôler flux de retour sur stateful et règles implicites.'],
 ['Intégrations','pfSense peut utiliser RADIUS pour VPN/captive portal selon config ; Fortinet peut s’intégrer RADIUS/LDAP/FSSO et appliquer des politiques en fonction d’identité/groupes ; Juniper, Aruba/HPE proposent technologies de contrôle d’accès/réseau suivant produits. Ne pas supposer que toutes solutions ont mêmes commandes.']
],[
 ['Une ACL étendue peut filtrer quoi ?','Source, destination, protocole et ports','Uniquement MAC source|Uniquement durée du bail|Uniquement le nom de domaine','Elle exprime des critères plus précis qu’une ACL standard Cisco.'],
 ['Quel comportement correspond au premier match d’une ACL ordonnée ?','La première règle correspondante décide','Toutes les règles doivent correspondre|La dernière règle gagne toujours|Le NAT ignore toutes les ACL','L’ordre des règles est crucial.'],
 ['Un pare-feu stateful se distingue par quoi ?','Suivi de l’état des connexions','Répartition des signaux radio|Attribution d’IP sans DHCP|Calcul CRC','Il peut autoriser le trafic retour associé selon politique.'],
 ['NAT remplace-t-il un pare-feu ?','Non, traduction et filtrage sont distincts','Oui systématiquement|Uniquement si IPv4|Oui si PAT','Une adresse traduite ne garantit pas permissions.']
],'Le VLAN invités peut joindre un serveur AD en DMZ à cause d’une règle any-any placée avant les restrictions.','Corrige sans interrompre les flux nécessaires.','Identifier flux requis, déplacer/supprimer any-any selon procédure, ACL/pare-feu deny par défaut, DHCP/DNS/internet autorisés selon besoin, accès métiers et administration séparés. Tester accept/refus et logs.', 'Ordre ACL|Moindre privilège|Recette');
nom('secu','risk','Sécurité : CIA / DIC, risques, IDS/IPS et sauvegardes',[
 ['CIA / DIC','CIA = Confidentiality, Integrity, Availability en anglais ; DIC = Disponibilité, Intégrité, Confidentialité en français. Ce sont les trois mêmes objectifs de sécurité.'],['Disponibilité (A)','Service ou donnée accessible au moment voulu. Exemple : panne de serveur. Mesures : redondance, supervision et reprise.'],['Intégrité (I)','Donnée exacte, complète et non altérée sans autorisation. Exemple : modification frauduleuse d’un fichier. Mesures : droits d’écriture, empreintes et signatures.'],['Confidentialité (C)','Donnée accessible seulement aux personnes autorisées. Exemple : dossier RH consulté par un tiers non autorisé. Mesures : permissions, chiffrement et moindre privilège.'],['Risques','Évaluer la vraisemblance et l’impact des menaces et vulnérabilités ; prioriser prévention, détection, réponse, continuité et risque résiduel. Un incident peut affecter plusieurs piliers DIC.'],
 ['IDS/IPS','IDS détecte et alerte ; IPS est généralement en ligne et peut bloquer ; faux positifs, signatures/comportements, mise à jour et journalisation. Aucun capteur ne garantit une défense complète.'],
 ['Défense en profondeur','Correctifs, MFA, segmentation/ACL/DMZ, chiffrement, contrôle d’accès, journaux/supervision. En incident isoler selon procédure, protéger preuves et alerter, qualifier, remédier et restaurer.'],
 ['Sauvegardes','3-2-1 : 3 copies au total, 2 types supports, 1 hors site ; compléter avec copie isolée/immuable, chiffrement et tests restauration. RPO perte maximale en durée, RTO délai cible de reprise ; PCA/PCI continuité, PRA/PRI reprise activité/SI. RAID et réplication ne sont pas sauvegardes.']
],[
 ['Quel pilier CIA protège contre les modifications non autorisées ?','Intégrité','Confidentialité seule|Disponibilité seule|QoS','L’intégrité garantit exactitude/non-altération.'],
 ['Quel système peut bloquer en ligne une menace détectée ?','IPS','IDS passif seul|NTP|LLDP','IPS peut agir selon politique.'],
 ['Que signifie 3-2-1 ?','3 copies, 2 types de supports, 1 hors site','3 VLAN, 2 switches, 1 routeur|3 mots de passe, 2 DNS, 1 ARP|3 sauvegardes sur le même disque','Ajouter tests et copie protégée.'],
 ['Quel indicateur exprime une perte maximale de données en durée ?','RPO','RTO|MSS|Jitter','RTO est un objectif de délai de reprise.']
],'Un ransomware touche des partages et les sauvegardes accessibles en écriture.','Organise prévention, réaction et restauration.','Isoler/alerter, préserver preuves, qualifier et assainir, sélectionner sauvegarde saine isolée/immuable, restaurer en environnement contrôlé, mesurer RTO/RPO et valider permissions, renforcer segmentation/MFA.', 'Réponse incident|Sauvegardes|Validation');
nom('sys','linux','Linux, Windows : administration des systèmes',[
 ['Windows','AD DS : domaines, OU, groupes, GPO, DNS interne et Kerberos. Pour les partages/imprimantes : SMB, permissions NTFS et partage, pilotes et queues ; documenter droits, GPO et validation.'],
 ['Linux','Utilisateurs/groupes (id, getent), chmod/chown et rwx (lecture/écriture/exécution), moindre privilège sudo. Services systemd : systemctl status/start/enable selon besoin ; journalctl -u service.'],
 ['Réseau Windows','ipconfig /all, ping, tracert, nslookup, netstat, route print : adresse, lien, route/chemin, résolution, connexions/écoutes et table routes.'],
 ['Réseau Linux','ip a, ip r, ping, traceroute, dig/nslookup, ss -tulpn (ports en écoute selon privilèges), nmcli si NetworkManager, journalctl ; tester service local, DNS, route, pare-feu dans l’ordre logique.']
],[
 ['Quelle commande Linux affiche les routes ?','ip r','ip a uniquement|chmod|journalctl -k uniquement','ip route présente routes et next hops.'],
 ['Quel outil consulte le journal de systemd ?','journalctl','netstat Windows|show vlan|tracert','journalctl -u service limite par unité.'],
 ['Quelle commande Windows affiche les informations IP/DNS/DHCP détaillées ?','ipconfig /all','chmod|show ip route|lsblk','Elle aide à diagnostiquer baux et passerelles.'],
 ['Quel service d’AD distribue des paramètres aux postes ?','GPO','RTP|CRC|LACP','Les stratégies de groupe configurent utilisateurs ou ordinateurs ciblés.']
],'Un Linux peut joindre sa passerelle mais un service distant par nom est inaccessible. Un poste Windows a le même symptôme.','Donne un diagnostic par couches avec commandes des deux OS.','ip a/r, ipconfig /all et route print, ping IP, dig/nslookup, traceroute/tracert, ss/netstat, test service/pare-feu/logs. Distinguer DNS et réseau, corriger la cause et retester.', 'Commandes pertinentes|Méthode|Validation');
nom('sys','stockage','Virtualisation, RAID, LVM, NAS et SAN',[
 ['Virtualisation','Hyperviseur type 1 sur matériel ou type 2 hébergé ; VM virtuelles isolées suivant configuration. Bridge connecte VM au réseau comme endpoint L2 ; NAT traduit flux via hôte ; vérifier VLAN/trunk. Snapshots = état instantané et dépendance au stockage, pas sauvegardes durables indépendantes.'],
 ['RAID','0 striping sans redondance ; 1 miroir ; 5 parité répartie tolère une panne ; 10 miroirs répartis, tolérance selon groupes. RAID ne protège pas de suppression, ransomware, panne commune ; capacité dépend disques et architecture.'],
 ['LVM','Logical Volume Manager : Physical Volume → Volume Group → Logical Volume, flexibilité extension/gestion des volumes, snapshots éventuels ; système de fichiers à gérer séparément.'],
 ['NAS/SAN','NAS accès fichier (SMB/NFS), SAN accès bloc (iSCSI ou Fibre Channel typiquement), DAS attaché local. Ne pas monter un bloc simultanément sur plusieurs OS sans coordination. Vérifier débit, latence, sauvegarde et restauration VM.']
],[
 ['Quel RAID n’offre aucune redondance ?','RAID 0','RAID 1|RAID 5|RAID 10','Il répartit les données sans capacité de reconstruction.'],
 ['Quel type de stockage expose des blocs via iSCSI ?','SAN','NAS SMB uniquement|DNS|NTP','L’hôte gère le système de fichiers du bloc.'],
 ['Un snapshot VM est-il une sauvegarde indépendante ?','Non','Oui toujours|Oui même si le datastore est perdu|Oui si RAID 0','Une vraie sauvegarde doit survivre à la panne du stockage source.'],
 ['Quel enchaînement correspond à LVM ?','PV → VG → LV','LV → DNS → VLAN|ARP → DHCP → IP|FCS → CRC → DSCP','LVM regroupe des volumes physiques et alloue des volumes logiques.']
],'Une VM critique est sur RAID 5 et seuls des snapshots existent. Le stockage est presque plein.','Propose continuité, mesures et sauvegarde.','Mesurer espace/IOPS/latence, supprimer ou consolider snapshots selon procédure après sauvegarde, prévoir extension/capacité, vraie sauvegarde indépendante et test restauration, objectifs RTO/RPO.', 'Limites RAID/snapshot|Stockage|Test sauvegarde');
nom('sys','cisco','IOS/IOS-XE, commandes réseau et diagnostic méthodique',[
 ['IOS','Modes EXEC utilisateur (>), privilégié (#, enable), configuration globale (configure terminal) et interface. show pour lecture ; debug potentiellement chargé, limiter et désactiver avec précaution (undebug all). Sauvegarder copy running-config startup-config après validation ; archives/configuration versionnée et retour arrière.'],
 ['Commandes','show ip interface brief, show interfaces, show vlan brief, show interfaces trunk, show mac address-table, show ip route, show cdp neighbors / show lldp neighbors, show spanning-tree, show etherchannel summary ; choisir selon couche.'],
 ['Découverte et capture','CDP Cisco ; LLDP IEEE 802.1AB multi-constructeur ; SPAN/mirroring copie trafic d’un port/VLAN vers port d’observation avec autorisation. Limiter exposition informations découverte et captures discriminantes.'],
 ['Méthode','Physique → L2 → IP → transport → service, partir symptômes et périmètre, collecter preuves, une hypothèse/une modification à la fois, valider/rollback/compte rendu. Capturer ARP/DHCP/DNS/handshake/retransmissions dans Wireshark.']
],[
 ['Quelle commande sauvegarde la configuration courante Cisco ?','copy running-config startup-config','show ip route|debug all|erase startup-config','Appliquer seulement après tests et autorisation.'],
 ['Quelle commande affiche les membres d’un agrégat Cisco ?','show etherchannel summary','show ip interface brief uniquement|show arp uniquement|tracert','La commande présente état port-channel et membres.'],
 ['Quel protocole de découverte est multi-constructeur IEEE ?','LLDP','CDP propriétaire|RTP|MPLS','LLDP échange informations de voisinage.'],
 ['Quelle fonction copie le trafic pour analyse ?','SPAN','PAT|PAP|SLAAC','Le mirroring fournit un point de capture autorisé.']
],'Une intervention sur switch entraîne perte réseau côté utilisateurs, avec trunk et agrégat modifiés.','Fais une méthode de diagnostic et retour arrière IOS.','Comparer interface/link et compteurs, VLAN/trunk, STP, EtherChannel, IP route, logs. Revenir aux configurations approuvées si besoin, valider services et sauvegarder, documenter écart.', 'Commandes par couche|Rollback|Recette');
nom('sys','automation','Automatisation réseau : API, Ansible, Netmiko et Nornir',[
 ['Gestion','Plan management : SSH, SNMP, Syslog, NTP, AAA et transferts ; API REST souvent HTTP(S), méthodes GET/POST/PUT/PATCH/DELETE selon service et authentification. SDN contrôle programmable, NFV fonctions réseau virtualisées.'],
 ['Outils','Ansible : playbooks/inventaire et modules multi-équipements, exécution souvent agentless (SSH/API). Netmiko : bibliothèque Python pour interactions CLI réseau ; Nornir : framework Python inventaire/tâches/concurrence, extensible. Les modules et commandes dépendent constructeur, Cisco IOS, Juniper, Aruba/HPE, Fortinet, etc.'],
 ['Bonnes pratiques','Sauvegarder et versionner configuration, secrets dans coffre, comptes limités, dry-run/check quand supporté (ne garantit pas absence de changement), test pilote en lab, idempotence si possible, validation, journalisation, limitation parallèle et rollback.'],
 ['Recette','Vérifier diff attendu/pré/post contrôles (VLAN, routes, ACL, service), isoler échecs, contrôler résultats, documenter ; ne pas déployer sur tout le parc d’un seul coup.']
],[
 ['Quel outil utilise des playbooks et inventaires ?','Ansible','ARP|OSPF|NTP','Ansible orchestre des tâches et modules.'],
 ['Quel outil Python est spécialisé dans les connexions CLI réseau ?','Netmiko','Syslog|PAP|RIP','Netmiko automatise les échanges avec CLI.'],
 ['Quel framework Python fournit inventaire et exécution de tâches réseau ?','Nornir','DHCP|CNAME|BGP','Nornir orchestre des tâches via plugins.'],
 ['Quelle précaution avant modifier 100 équipements automatiquement ?','Pilote, sauvegarde, contrôles et plan de retour arrière','Déployer sans journal|Compte admin public|Désactiver tous les filtres','Automatisation n’élimine pas le risque de changement.']
],'Il faut déployer une ACL de gestion sur 80 switches de plusieurs marques.','Propose une automatisation sécurisée et progressive.','Inventaire modèles/versions, gabarits/modules adaptés, coffre de secrets, pré-check et sauvegarde, pilote, déploiement par lots, vérifier accès management et services, rollback automatique ou documenté.', 'Outil et inventaire|Sécurité et pilote|Validation');

const NOM_MODULE='nomenclature';
const NOM_COURSE_IDS=NOM_LESSONS.map(x=>x.id);
MODULES.push({id:NOM_MODULE,title:'Nomenclature TSIC',sub:'Mini-cours par thème, QCM, QRC et mises en situation',icon:'book',color:'blue',lessons:NOM_LESSONS.map(l=>[l.id,l.title,(l.sections.length>4?'10':'7')+' min',l.level,l.sections,'Entraîne-toi sans le corrigé, justifie le mécanisme et propose une vérification concrète.'])});
for(const t of NOM_THEMES)SKILLS.push({id:t.id,name:'Nomenclature · '+t.title,module:NOM_MODULE,lessons:NOM_LESSONS.filter(l=>l.theme===t.id).map(l=>l.id)});
for(const l of NOM_LESSONS){
 for(const [i,[prompt,answer,wrong,why]] of l.checks.entries()){
  const choices=wrong.split('|');
  if(choices.length!==3||new Set([answer,...choices]).size!==4||!why)throw Error('Choix invalides : '+l.id+' #'+i);
  const suffix=l.id.slice('nom-lesson-'.length)+'-'+(i+1),level=l.level==='Avancé'?3:l.level==='Fondamentaux'?1:2;
  QUESTIONS.push({id:'nom-q-'+suffix,module:NOM_MODULE,lesson:l.id,level,skill:l.theme,prompt,answer,wrong:choices,why});
  const rubric=['Notion ou résultat exact','Explication technique correcte'];
  TSIC_QRC.push([NOM_MODULE,l.title+' — '+prompt,prompt,answer+'. '+why,rubric.join('|')]);
  WRITING_EXERCISES.push({id:'tsic-qrc-nom-'+suffix,title:l.title+' — '+prompt,module:NOM_MODULE,nomTheme:l.theme,nomLesson:l.id,scenario:'QRC TSIC · Réponds sans choix proposés en trois lignes maximum. Justifie ta réponse.',questions:[{prompt,model:answer+'. '+why,rubric}],tips:'Précise le rôle, la valeur ou le mécanisme, puis la justification.'});
 }
 WRITING_EXERCISES.push({id:'nom-case-'+l.id.slice('nom-lesson-'.length),module:NOM_MODULE,nomTheme:l.theme,nomLesson:l.id,title:l.title+' — cas pratique',scenario:l.scenario,questions:[{prompt:l.mission,model:l.solution,rubric:l.criteria.split('|')}],tips:'Décris le diagnostic ou le choix technique, les contrôles, puis la recette.'});
 CASES.push({title:l.title,module:NOM_MODULE,scenario:l.scenario,question:l.mission,answer:l.solution,steps:[],nomLesson:l.id});
}
