# Audit d'accessibilité RGAA 4.1.2 du site certimens.fr

Grille de l'audit **réalisé en interne** le 24 décembre 2026, sur laquelle s'appuie la
déclaration d'accessibilité publiée à [`/accessibilite/`](../accessibilite/index.html) et
[`/en/accessibility/`](../en/accessibility/index.html). La déclaration ne dit rien que cette
grille ne montre : quand l'une change, l'autre change avec elle.

## Résultat

| | |
| --- | --- |
| Référentiel | RGAA version 4.1.2 (106 critères, 13 thématiques) |
| Critères applicables | 63 |
| Critères conformes | 62 |
| Critères non conformes | 1 |
| Critères non applicables | 43 |
| **Taux de conformité** | **98,4 %** (critères conformes / critères applicables, sur l'échantillon) |
| Niveau déclaré | **Partiellement conforme** (taux d'au moins 50 % et inférieur à 100 %) |

Ce résultat vaut pour l'échantillon et l'environnement décrits ci-dessous, et avec les limites
écrites plus bas : **aucun lecteur d'écran n'a été utilisé**, aucun test n'a été mené avec des
personnes en situation de handicap, et l'audit n'a pas été conduit par un tiers.

| Thématique | Critères | Conformes | Non conformes | Non applicables |
| --- | --- | --- | --- | --- |
| 1. Images | 9 | 3 | 0 | 6 |
| 2. Cadres | 2 | 0 | 0 | 2 |
| 3. Couleurs | 3 | 3 | 0 | 0 |
| 4. Multimédia | 13 | 0 | 0 | 13 |
| 5. Tableaux | 8 | 4 | 0 | 4 |
| 6. Liens | 2 | 2 | 0 | 0 |
| 7. Scripts | 5 | 5 | 0 | 0 |
| 8. Éléments obligatoires | 10 | 8 | 1 | 1 |
| 9. Structuration de l’information | 4 | 3 | 0 | 1 |
| 10. Présentation de l’information | 14 | 13 | 0 | 1 |
| 11. Formulaires | 13 | 7 | 0 | 6 |
| 12. Navigation | 11 | 9 | 0 | 2 |
| 13. Consultation | 12 | 5 | 0 | 7 |
| **Total** | **106** | **62** | **1** | **43** |

## Méthode

Chacun des 106 critères a été examiné à partir de ses tests officiels (données du référentiel
publiées par la DINUM), sur toutes les pages de l'échantillon. Un critère est **conforme** quand
tous ses tests applicables passent sur toutes les pages, **non conforme** dès qu'un test échoue
sur une page, **non applicable** quand le site ne contient pas ce que le critère vise. Un critère
dont le résultat restait incertain n'a pas été compté conforme.

Les pages ont été servies en local, depuis le dépôt, et chargées dans un navigateur sans
affichage. Aucune requête n'est sortie de la machine : les deux appels du formulaire de contact
vers `monespace.certimens.fr` ont reçu des réponses simulées (défi de preuve de travail fabriqué
sur place avec la bibliothèque de l'application, puis réponses 204, 400, 429 et 500).

Vérifications menées :

- **axe-core** sur chaque page à 1280, 375 et 320 px de large, dans son état d'arrivée et avec le
  menu ouvert, plus le formulaire en erreur : 168 passages, **aucune anomalie** en dehors
  de l'état « menu mobile ouvert » (voir ci-dessous) ; le formulaire a été repassé dans chacun
  de ses états pendant son scénario ;
- **Nu Html Checker** sur toutes les pages et les feuilles de style : 364 erreurs, toutes de la
  même règle (critère 8.2), et aucune autre ;
- relevé du DOM et de l'**arbre d'accessibilité** de chaque page : langue, titre, titres de
  section, zones, images et alternatives, liens et intitulés, tableaux, listes, champs et
  étiquettes, identifiants, références ARIA ;
- **parcours au clavier** de chaque page à 1280 et 375 px (54 parcours) : ordre, visibilité
  et contraste du focus, élément masqué ou hors de la fenêtre ; scénarios joués sur le menu
  « Solutions », le tiroir mobile, les questions fréquentes et le formulaire ;
- **mise en page** de chaque page dans 17 configurations (459 passages) :
  fenêtre de 320 px, zoom de la page à 200 %, taille du texte doublée à 375, 1280, 1920 et
  2560 px, espacements de texte imposés, menus et questions dépliés : 432 passages sans défaut ;
  les 27 autres sont la configuration décrite sous « Limite relevée » ;
- **contrastes** calculés pour chaque texte affiché, à 1280 et 375 px, et pour les composants
  d'interface ;
- **formulaire de contact** joué de bout en bout dans les deux langues : envoi vide, adresse mal
  formée, vérification anti-robot, refus du serveur, limite de débit, panne, réussite, expiration
  de la preuve ;
- pages relues **sans feuille de style** et **sans JavaScript** ;
- **relecture du code** HTML, CSS et JavaScript pour ce qu'aucun outil ne voit : pertinence des
  alternatives, des intitulés, des titres, des étiquettes et des messages, changements de langue,
  information portée par la couleur ou la position.

Pour axe-core, l'état « menu mobile ouvert » signale l'absence de zone principale et de titre
de niveau 1 : pendant que le tiroir est ouvert, le reste de la page est rendu inerte (`inert`),
comme derrière une fenêtre modale. C'est l'effet voulu, et il cesse à la fermeture du menu.

### Ce qui n'a pas été vérifié

- **La restitution par les technologies d'assistance.** Aucun lecteur d'écran (NVDA, JAWS,
  VoiceOver, TalkBack) n'a été utilisé. Les critères qui s'y réfèrent (1.3, 7.1, 7.5, 10.8) ont
  été jugés sur la conformité du code : rôles, noms, états et propriétés ARIA, tels que les
  expose l'arbre d'accessibilité de Chromium. Le test 7.1.2 n'a donc pas été exécuté tel qu'il
  est écrit.
- **Les autres navigateurs.** Seul Chromium a servi. Firefox, Safari et les navigateurs mobiles
  n'ont pas été testés, pas plus que l'agrandissement du texte seul propre à Firefox.
- **Les tests avec des utilisateurs** en situation de handicap.
- **Les pages `/plugins/`**, publiées sur le même domaine par un autre dépôt
  (`Certimens/plugins`) : elles sont hors du périmètre de cet audit.
- **L'application `monespace.certimens.fr`**, qui a sa propre déclaration.

## Échantillon

Les 27 pages du site, soit toutes celles que ce dépôt publie :

| Page | Français | Anglais |
| --- | --- | --- |
| Accueil | `/` | `/en/` |
| Enseignants & correcteurs | `/enseignants/` | `/en/teachers/` |
| Étudiants | `/etudiants/` | `/en/students/` |
| Programme pilote | `/programme-pilote/` | `/en/pilot-programme/` |
| DSI & DPO | `/dsi-dpo/` | `/en/it-dpo/` |
| Méthode et limites | `/methode-et-limites/` | `/en/method-and-limits/` |
| Quel outil pour quel devoir | `/quel-outil/` | `/en/which-tool/` |
| Certificat commenté | `/exemple-de-certificat/` | `/en/sample-certificate/` |
| Contact (formulaire) | `/contact/` | `/en/contact/` |
| Mentions légales | `/mentions-legales/` | `/en/legal-notice/` |
| Politique de confidentialité | `/politique-de-confidentialite/` | `/en/privacy-policy/` |
| Déclaration d'accessibilité | `/accessibilite/` | `/en/accessibility/` |
| Plan du site | `/plan-du-site/` | `/en/site-map/` |
| Page d'erreur 404 (bilingue) | `/404.html` | |

Le composant de vérification anti-robot du formulaire (ALTCHA, servi par le site) fait partie de
l'échantillon : il a été évalué comme le reste de la page de contact.

## Environnement et outils

| | |
| --- | --- |
| Navigateur | Chromium 156 sous Linux, sans affichage, piloté par le protocole DevTools |
| Fenêtres | 1280 × 800, 375 × 800 et 320 × 800 px ; 1920 et 2560 px pour le texte agrandi ; 320 × 256 et 740 × 360 px ponctuellement |
| Saisie | clavier et pointeur simulés |
| Technologies d'assistance | aucune |
| axe-core | 4.14.1 |
| Nu Html Checker | 26.12.22 |
| Scripts de contrôle | relevé de structure, parcours clavier, mise en page, contrastes (formule des WCAG 2.1), écrits pour cet audit ; `scripts/check-site.py` du dépôt |
| Référentiel | critères et tests du RGAA 4.1.2 publiés par la DINUM |

## Corrections apportées pendant l'audit

Les trois non-conformités que la déclaration précédente listait :

- **Ordre des contenus sur petit écran** (10.3) : dans les blocs image et texte, le code suit
  maintenant l'ordre affiché.
- **Agrandissement du texte seul** (10.4) : les seuils de mise en page sont en `em` ; la barre de
  navigation se replie au lieu de déborder.
- **Page d'erreur 404** (8.6) : son titre de page est en français seulement ; le bloc anglais
  de la page était déjà balisé `lang="en"`.

Et celles que l'audit a trouvées :

- **7.5** : les messages d'erreur du formulaire passaient par `role="status"` ; ils ont leur zone
  `role="alert"`. L'avancement de la vérification anti-robot n'était pas annoncé.
- **11.10** : les erreurs de saisie reposaient sur les bulles du navigateur, qui ne nomment pas
  le champ ; chaque champ en erreur a maintenant son message et `aria-invalid`. La case de
  vérification, obligatoire, ne le disait pas.
- **3.1** : page courante du panneau « Solutions » distinguée par la seule couleur.
- **3.3** : valeurs des barres du certificat en exemple lisibles seulement par leur longueur.
- **8.7, 8.8** : « webhook » non balisé ; `lang="fr"` posé sur un texte anglais.
- **8.9** : éléments `i` vides utilisés comme dessins.
- **10.6** : deux liens de la page de contact non soulignés.
- **12.1** : pas de second système de navigation ; une page « Plan du site » a été ajoutée.

## Non-conformités restantes

Une seule, sur l'échantillon.

- **8.2, validité du code.** Les lignes et les cellules des tableaux de données portent des
  rôles ARIA (`row`, `columnheader`, `rowheader`, `cell`) que la spécification HTML interdit de
  répéter sous un élément `table` natif : le validateur du W3C relève 364 erreurs de cette seule
  règle, sur les huit pages qui contiennent un tableau (accueil, DSI & DPO, méthode et limites,
  quel outil, dans les deux langues). Le choix est délibéré, et la CI écarte cette règle : sur
  petit écran les tableaux sont affichés en blocs empilés, ce qui retire leur sémantique de
  tableau dans certains navigateurs, et les rôles la maintiennent. Aucune perte d'information ni
  de fonction n'a été constatée.

  Deux façons de lever cette non-conformité, qui sont des choix de conception et n'ont pas été
  faits pendant l'audit : garder aux tableaux leur affichage de tableau sur petit écran, dans un
  conteneur qui défile horizontalement (exception prévue par le critère 10.11), ce qui rend les
  rôles inutiles ; ou vérifier, lecteur d'écran en main sur Safari et VoiceOver, que les rôles ne
  sont plus nécessaires, et les retirer.

## Limite relevée, hors non-conformité

Sur une fenêtre de la largeur d'un téléphone (375 px), doubler la taille du texte **sans** zoomer
la page fait dépasser des contenus sur toutes les pages (défilement horizontal de 36 à 142 px
selon la page ; le bouton du menu sort en partie de la fenêtre).
Le zoom de la page à 200 %, lui, ne fait rien dépasser, et le critère 10.4 se satisfait d'un seul
des deux mécanismes : ce n'est pas une non-conformité, mais c'est un défaut connu.

## Grille

« Corrigé pendant l'audit » signale un critère qui était non conforme au début de l'audit et qui
a été revérifié après correction.

### 1. Images

| Critère | Intitulé | Résultat | Constat |
| --- | --- | --- | --- |
| 1.1 | Chaque image porteuse d’information a-t-elle une alternative textuelle ? | Conforme | Relevé du DOM : les trois photographies ont un attribut `alt` renseigné ; l’illustration SVG de la page d’accueil porte `role="img"` et un `aria-label`. Règle axe `image-alt`, `svg-img-alt` : aucune anomalie. |
| 1.2 | Chaque image de décoration est-elle correctement ignorée par les technologies d’assistance ? | Conforme | Les logos (doublés par le nom écrit à côté) ont `alt=""` ; les SVG décoratifs (47 sur 48 sur l’accueil, tous ailleurs) ont `aria-hidden="true"`, sans `title` ni `desc`. Aucun attribut `title` sur le site. |
| 1.3 | Pour chaque image porteuse d’information ayant une alternative textuelle, cette alternative est-elle pertinente (hors cas particuliers) ? | Conforme | Alternatives relues une à une : chaque `alt` décrit la photographie ; l’`aria-label` de l’illustration reprend ce qu’elle montre (trois éditeurs, des compteurs, aucun texte envoyé). Restitution vocale non testée : jugement sur le code. |
| 1.4 | Pour chaque image utilisée comme CAPTCHA ou comme image-test, ayant une alternative textuelle, cette alternative permet-elle d’identifier la nature et la fonction de l’image ? | Non applicable | Aucune image servant de CAPTCHA ou d’image-test. La vérification anti-robot du formulaire est une preuve de travail calculée par le navigateur, sans image ni énigme. |
| 1.5 | Pour chaque image utilisée comme CAPTCHA, une solution d’accès alternatif au contenu ou à la fonction du CAPTCHA est-elle présente ? | Non applicable | Même constat : pas de CAPTCHA image. |
| 1.6 | Chaque image porteuse d’information a-t-elle, si nécessaire, une description détaillée ? | Non applicable | Aucune image ne demande de description détaillée : pas de graphique ni de schéma dont l’information dépasserait l’alternative courte. |
| 1.7 | Pour chaque image porteuse d’information ayant une description détaillée, cette description est-elle pertinente ? | Non applicable | Pas de description détaillée. |
| 1.8 | Chaque image texte porteuse d’information, en l’absence d’un mécanisme de remplacement, doit si possible être remplacée par du texte stylé. Cette règle est-elle respectée (hors cas particuliers) ? | Non applicable | Aucune image texte. L’illustration SVG de l’accueil contient quelques libellés, mais c’est un dessin (fenêtres, lignes, compteurs) et non un texte mis en image ; son propos est aussi écrit dans le paragraphe voisin. |
| 1.9 | Chaque légende d’image est-elle, si nécessaire, correctement reliée à l’image correspondante ? | Non applicable | Aucune légende d’image : pas de `figure` ni de `figcaption`. |

### 2. Cadres

| Critère | Intitulé | Résultat | Constat |
| --- | --- | --- | --- |
| 2.1 | Chaque cadre a-t-il un titre de cadre ? | Non applicable | Aucun cadre : pas de `iframe` ni de `frame` (relevé du DOM sur toutes les pages). |
| 2.2 | Pour chaque cadre ayant un titre de cadre, ce titre de cadre est-il pertinent ? | Non applicable | Aucun cadre. |

### 3. Couleurs

| Critère | Intitulé | Résultat | Constat |
| --- | --- | --- | --- |
| 3.1 | Dans chaque page web, l’information ne doit pas être donnée uniquement par la couleur. Cette règle est-elle respectée ? | Conforme | Liens dans le texte soulignés ; erreurs de saisie données par un message écrit et pas par la seule bordure ; champs obligatoires marqués d’un astérisque expliqué ; verdicts (« Authentique », « Douteux », « Alerte ») écrits en toutes lettres ; page courante marquée par un filet ou un soulignement en plus de la couleur. Corrigé pendant l’audit : dans le panneau « Solutions », la page courante n’était distinguée que par sa couleur. |
| 3.2 | Dans chaque page web, le contraste entre la couleur du texte et la couleur de son arrière-plan est-il suffisamment élevé (hors cas particuliers) ? | Conforme | Rapport de contraste calculé (formule WCAG) pour chaque texte affiché, sur toutes les pages, à 1280 et 375 px, menus et questions dépliés, dégradés pris à leur point le plus défavorable, textes d’invite compris : aucun échec. Rapport le plus faible : 4,65:1. Couleurs de survol et de focus relues dans la feuille de style. |
| 3.3 | Dans chaque page web, les couleurs utilisées dans les composants d’interface ou les éléments graphiques porteurs d’informations sont-elles suffisamment contrastées (hors cas particuliers) ? | Conforme | Bordure des champs, de la liste et de la case à cocher : 3,51:1 ; icônes, chevrons, flèche de liste : de 4,65:1 à 16:1 ; contour de focus : supérieur à 3:1. Les boutons à fond blanc ou or n’ont pas un contour à 3:1, mais leur libellé (de 6,6:1 à 14,6:1) suffit à les identifier : cas particulier prévu par le critère. Corrigé pendant l’audit : les barres du certificat en exemple (or sur gris clair, 2,3:1) étaient la seule trace visible de leurs valeurs ; chaque pourcentage est maintenant écrit à côté. |

### 4. Multimédia

| Critère | Intitulé | Résultat | Constat |
| --- | --- | --- | --- |
| 4.1 | Chaque média temporel pré-enregistré a-t-il, si nécessaire, une transcription textuelle ou une audiodescription (hors cas particuliers) ? | Non applicable | Aucun média temporel ni non temporel : pas de balise `audio`, `video`, `object`, `embed`, `canvas` ni de lecteur, sur aucune page (relevé du DOM). |
| 4.2 | Pour chaque média temporel pré-enregistré ayant une transcription textuelle ou une audiodescription synchronisée, celles-ci sont-elles pertinentes (hors cas particuliers) ? | Non applicable | Aucun média. |
| 4.3 | Chaque média temporel synchronisé pré-enregistré a-t-il, si nécessaire, des sous-titres synchronisés (hors cas particuliers) ? | Non applicable | Aucun média. |
| 4.4 | Pour chaque média temporel synchronisé pré-enregistré ayant des sous-titres synchronisés, ces sous-titres sont-ils pertinents ? | Non applicable | Aucun média. |
| 4.5 | Chaque média temporel pré-enregistré a-t-il, si nécessaire, une audiodescription synchronisée (hors cas particuliers) ? | Non applicable | Aucun média. |
| 4.6 | Pour chaque média temporel pré-enregistré ayant une audiodescription synchronisée, celle-ci est-elle pertinente ? | Non applicable | Aucun média. |
| 4.7 | Chaque média temporel est-il clairement identifiable (hors cas particuliers) ? | Non applicable | Aucun média. |
| 4.8 | Chaque média non temporel a-t-il, si nécessaire, une alternative (hors cas particuliers) ? | Non applicable | Aucun média. |
| 4.9 | Pour chaque média non temporel ayant une alternative, cette alternative est-elle pertinente ? | Non applicable | Aucun média. |
| 4.10 | Chaque son déclenché automatiquement est-il contrôlable par l’utilisateur ? | Non applicable | Aucun média. |
| 4.11 | La consultation de chaque média temporel est-elle, si nécessaire, contrôlable par le clavier et tout dispositif de pointage ? | Non applicable | Aucun média. |
| 4.12 | La consultation de chaque média non temporel est-elle contrôlable par le clavier et tout dispositif de pointage ? | Non applicable | Aucun média. |
| 4.13 | Chaque média temporel et non temporel est-il compatible avec les technologies d’assistance (hors cas particuliers) ? | Non applicable | Aucun média. |

### 5. Tableaux

| Critère | Intitulé | Résultat | Constat |
| --- | --- | --- | --- |
| 5.1 | Chaque tableau de données complexe a-t-il un résumé ? | Non applicable | Aucun tableau de données complexe : les sept tableaux du site ont une ligne d’en-têtes et une colonne d’en-têtes, sans en-tête fusionné ni niveau imbriqué. |
| 5.2 | Pour chaque tableau de données complexe ayant un résumé, celui-ci est-il pertinent ? | Non applicable | Pas de tableau complexe. |
| 5.3 | Pour chaque tableau de mise en forme, le contenu linéarisé reste-t-il compréhensible ? | Non applicable | Aucun tableau de mise en forme : la mise en page est faite en CSS. |
| 5.4 | Pour chaque tableau de données ayant un titre, le titre est-il correctement associé au tableau de données ? | Conforme | Chaque tableau de données a un `caption` (relevé du DOM : accueil, DSI & DPO, méthode et limites, quel outil, dans les deux langues). |
| 5.5 | Pour chaque tableau de données ayant un titre, celui-ci est-il pertinent ? | Conforme | Titres relus : chacun dit ce que le tableau compare ou énumère. |
| 5.6 | Pour chaque tableau de données, chaque en-tête de colonne et chaque en-tête de ligne sont-ils correctement déclarés ? | Conforme | En-têtes de colonne et de ligne en `th`, avec `scope="col"` ou `scope="row"`. Les rôles `table`, `row`, `columnheader`, `rowheader` et `cell` sont répétés parce que la feuille de style passe les tableaux en blocs sur petit écran, ce qui ferait perdre leur sémantique. |
| 5.7 | Pour chaque tableau de données, la technique appropriée permettant d’associer chaque cellule avec ses en-têtes est-elle utilisée (hors cas particuliers) ? | Conforme | Association par `scope`, adaptée à des tableaux simples. Règles axe `td-headers-attr`, `th-has-data-cells`, `scope-attr-valid` : aucune anomalie. |
| 5.8 | Chaque tableau de mise en forme ne doit pas utiliser d’éléments propres aux tableaux de données. Cette règle est-elle respectée ? | Non applicable | Pas de tableau de mise en forme. |

### 6. Liens

| Critère | Intitulé | Résultat | Constat |
| --- | --- | --- | --- |
| 6.1 | Chaque lien est-il explicite (hors cas particuliers) ? | Conforme | Intitulés des liens relevés sur toutes les pages et relus : chacun se comprend seul ou avec sa phrase. Les liens qui ouvrent une nouvelle fenêtre le disent (texte réservé aux lecteurs d’écran). Aucun lien de même destination avec deux intitulés contradictoires. |
| 6.2 | Dans chaque page web, chaque lien a-t-il un intitulé ? | Conforme | Aucun lien sans intitulé dans l’arbre d’accessibilité de Chromium ; règle axe `link-name` : aucune anomalie. |

### 7. Scripts

| Critère | Intitulé | Résultat | Constat |
| --- | --- | --- | --- |
| 7.1 | Chaque script est-il, si nécessaire, compatible avec les technologies d’assistance ? | Conforme | Composants pilotés par script : bouton « Solutions » et bouton du menu mobile (`button`, `aria-expanded`, `aria-controls`), questions fréquentes (`details` natifs), formulaire (champs natifs, `aria-invalid`, `aria-describedby`), case de vérification anti-robot (case à cocher native étiquetée). Noms, rôles et états vérifiés dans l’arbre d’accessibilité de Chromium et par axe. **Le test 7.1.2 demande une restitution correcte par les technologies d’assistance : elle n’a pas été testée.** Le critère est jugé sur la conformité du code. |
| 7.2 | Pour chaque script ayant une alternative, cette alternative est-elle pertinente ? | Conforme | JavaScript coupé (testé sur l’accueil et le contact, à 1280 et 375 px) : toute la navigation reste affichée, une règle de remplacement ouvre le panneau « Solutions » au survol et au focus, le formulaire part par la messagerie de l’internaute, les boutons qui ne feraient rien sont retirés. |
| 7.3 | Chaque script est-il contrôlable par le clavier et par tout dispositif de pointage (hors cas particuliers) ? | Conforme | Menu, tiroir mobile, questions, formulaire, boutons de copie : tout s’actionne au clavier (Entrée, Espace, Échap, Tab) et à la souris, sur de vrais éléments `button`, `a`, `summary`. Aucun script ne retire le focus. |
| 7.4 | Pour chaque script qui initie un changement de contexte, l’utilisateur est-il averti ou en a-t-il le contrôle ? | Conforme | Aucun changement de contexte sans action : l’envoi passe par un bouton explicite ; quand l’envoi direct échoue, un message annonce l’ouverture de la messagerie. |
| 7.5 | Dans chaque page web, les messages de statut sont-ils correctement restitués par les technologies d’assistance ? | Conforme | Corrigé pendant l’audit. Les réussites et les étapes (« Envoi en cours… », « Message envoyé », « Copié », vérification anti-robot en cours puis terminée) passent par une zone `role="status"` ; les erreurs (champ refusé, trop de messages, envoi impossible) par une zone `role="alert"`. Les deux zones sont dans la page avant le premier message. Vérifié en rejouant chaque cas ; restitution vocale non testée. |

### 8. Éléments obligatoires

| Critère | Intitulé | Résultat | Constat |
| --- | --- | --- | --- |
| 8.1 | Chaque page web est-elle définie par un type de document ? | Conforme | `<!DOCTYPE html>` sur chaque page. |
| 8.2 | Pour chaque page web, le code source généré est-il valide selon le type de document spécifié ? | Non conforme | Nu Html Checker 26.12.22 sur les 27 pages et les feuilles de style : aucune erreur de syntaxe, d’imbrication, de fermeture de balise, d’identifiant ou d’attribut en double, mais **364 erreurs d’une même règle** : l’attribut `role` posé sur les `tr`, `th` et `td` des sept tableaux de données de chaque langue, que la spécification interdit sous un `table` natif. Ces rôles sont voulus : sur petit écran la feuille de style passe les tableaux en blocs, ce qui fait perdre leur sémantique dans certains navigateurs, et les rôles la rétablissent. Sans effet constaté pour l’utilisateur, mais le code n’est pas valide au sens du validateur : le critère est compté non conforme. Dans le DOM après exécution des scripts : aucun identifiant en double, aucune référence ARIA cassée. |
| 8.3 | Dans chaque page web, la langue par défaut est-elle présente ? | Conforme | Attribut `lang` sur l’élément `html` de chaque page. |
| 8.4 | Pour chaque page web ayant une langue par défaut, le code de langue est-il pertinent ? | Conforme | `fr` sur les pages françaises, `en` sur les pages anglaises. |
| 8.5 | Chaque page web a-t-elle un titre de page ? | Conforme | Un `title` par page. |
| 8.6 | Pour chaque page web ayant un titre de page, ce titre est-il pertinent ? | Conforme | Titres relus : tous différents, chacun nomme sa page. Corrigé pendant l’audit : le titre de la page d’erreur 404 mêlait le français et l’anglais. |
| 8.7 | Dans chaque page web, chaque changement de langue est-il indiqué dans le code source (hors cas particuliers) ? | Conforme | Passages en langue étrangère balisés : liens vers l’autre version linguistique, « Privacy by Design », bloc anglais de la page 404, noms français cités dans les pages anglaises. Corrigé pendant l’audit : « webhook » n’était pas balisé dans les pages françaises. |
| 8.8 | Dans chaque page web, le code de langue de chaque changement de langue est-il valide et pertinent ? | Conforme | Codes `fr` et `en` valides. Corrigé pendant l’audit : dans trois pages anglaises, le lien « French version », écrit en anglais, était marqué `lang="fr"`. |
| 8.9 | Dans chaque page web, les balises ne doivent pas être utilisées uniquement à des fins de présentation. Cette règle est-elle respectée ? | Conforme | Pas de balise détournée pour la présentation : ni titre choisi pour sa taille, ni paragraphe vide, ni saut de ligne en série. Corrigé pendant l’audit : des éléments `i` vides dessinaient des barres ; ce sont maintenant des `span`. |
| 8.10 | Dans chaque page web, les changements du sens de lecture sont-ils signalés ? | Non applicable | Aucun texte écrit de droite à gauche. |

### 9. Structuration de l’information

| Critère | Intitulé | Résultat | Constat |
| --- | --- | --- | --- |
| 9.1 | Dans chaque page web, l’information est-elle structurée par l’utilisation appropriée de titres ? | Conforme | Un seul `h1` par page et aucun saut de niveau (relevé du DOM, contrôle `scripts/check-site.py`, règles axe `heading-order`, `page-has-heading-one`). |
| 9.2 | Dans chaque page web, la structure du document est-elle cohérente (hors cas particuliers) ? | Conforme | `header`, `nav` (nommée), `main` et `footer` sur chaque page ; une seconde `nav`, nommée, pour le sommaire de la politique de confidentialité. |
| 9.3 | Dans chaque page web, chaque liste est-elle correctement structurée ? | Conforme | Énumérations en `ul` ou `ol`, sans enfant autre que `li` ; menus et listes de liens en listes. |
| 9.4 | Dans chaque page web, chaque citation est-elle correctement indiquée ? | Non applicable | Aucune citation : pas de propos rapporté ni de bloc de citation. |

### 10. Présentation de l’information

| Critère | Intitulé | Résultat | Constat |
| --- | --- | --- | --- |
| 10.1 | Dans le site web, des feuilles de styles sont-elles utilisées pour contrôler la présentation de l’information ? | Conforme | Présentation confiée aux feuilles de style : aucune balise ni attribut de présentation (`center`, `font`, `align`, `bgcolor`…). |
| 10.2 | Dans chaque page web, le contenu visible porteur d’information reste-t-il présent lorsque les feuilles de styles sont désactivées ? | Conforme | Feuilles de style désactivées (testé sur cinq pages : accueil, enseignants, contact, DSI & DPO, 404) : tout le texte reste présent. Contenus générés en CSS : une flèche décorative après les liens externes, doublée d’un texte, et, sur petit écran, le rappel de l’en-tête de colonne devant chaque cellule des tableaux, qui répète un en-tête présent dans le code. |
| 10.3 | Dans chaque page web, l’information reste-t-elle compréhensible lorsque les feuilles de styles sont désactivées ? | Conforme | Corrigé pendant l’audit. Dans les blocs associant une image et un texte, l’ordre du code est maintenant celui de l’affichage (titre, image, texte), sur grand comme sur petit écran ; sans feuille de style, la lecture suit le même ordre. |
| 10.4 | Dans chaque page web, le texte reste-t-il lisible lorsque la taille des caractères est augmentée jusqu’à 200 %, au moins (hors cas particuliers) ? | Conforme | Corrigé pendant l’audit : les seuils de mise en page sont exprimés en `em` et suivent la taille du texte. Testé sur toutes les pages : zoom de la page à 200 % et taille de police par défaut doublée (32 px) à 1280, 1920 et 2560 px de large, menus et questions dépliés : aucun contenu coupé ni défilement horizontal. Voir la limite relevée plus bas (texte doublé sans zoom sur une fenêtre de téléphone). |
| 10.5 | Dans chaque page web, les déclarations CSS de couleurs de fond d’élément et de police sont-elles correctement utilisées ? | Conforme | Couleur de texte et couleur de fond déclarées ensemble sur `body`, dont tout hérite, et sur le pied de page à fond sombre ; le seul fond en image (flèche de la liste déroulante) repose sur un fond blanc déclaré. |
| 10.6 | Dans chaque page web, chaque lien dont la nature n’est pas évidente est-il visible par rapport au texte environnant ? | Conforme | Liens dans le texte soulignés. Corrigé pendant l’audit : l’adresse e-mail et l’adresse de l’espace, sur la page de contact, ne l’étaient pas. |
| 10.7 | Dans chaque page web, pour chaque élément recevant le focus, la prise de focus est-elle visible ? | Conforme | Parcours au clavier de toutes les pages à 1280 et 375 px : chaque élément atteint affiche un contour de 2 px, contrasté à plus de 3:1, et reste dans la fenêtre, sans être masqué par l’en-tête fixe. |
| 10.8 | Pour chaque page web, les contenus cachés ont-ils vocation à être ignorés par les technologies d’assistance ? | Conforme | Contenus masqués relus : menus fermés et repli du formulaire retirés de l’affichage et de l’arbre d’accessibilité ; dessins décoratifs en `aria-hidden` ; textes réservés aux lecteurs d’écran laissés lisibles par eux. Menu mobile ouvert : le reste de la page est `inert`. |
| 10.9 | Dans chaque page web, l’information ne doit pas être donnée uniquement par la forme, taille ou position. Cette règle est-elle respectée ? | Conforme | Aucune information donnée par la seule forme, taille ou position : recherche des tournures « ci-contre », « à droite », « en rouge »… dans les textes et relecture des pictogrammes, tous doublés d’un texte. |
| 10.10 | Dans chaque page web, l’information ne doit pas être donnée par la forme, taille ou position uniquement. Cette règle est-elle implémentée de façon pertinente ? | Conforme | Même constat. |
| 10.11 | Pour chaque page web, les contenus peuvent-ils être présentés sans perte d’information ou de fonctionnalité et sans avoir recours soit à un défilement vertical pour une fenêtre ayant une hauteur de 256 px, soit à un défilement horizontal pour une fenêtre ayant une largeur de 320 px (hors cas particuliers) ? | Conforme | Fenêtre de 320 px de large, toutes les pages, menu et questions dépliés : aucun défilement horizontal, aucun contenu coupé. Les tableaux passent en blocs. Menu mobile utilisable dans une fenêtre de 320 × 256 px. |
| 10.12 | Dans chaque page web, les propriétés d’espacement du texte peuvent-elles être redéfinies par l’utilisateur sans perte de contenu ou de fonctionnalité (hors cas particuliers) ? | Conforme | Espacements imposés (interligne 1,5, paragraphes 2 em, lettres 0,12 em, mots 0,16 em) à 1280 et 320 px, toutes les pages : aucun contenu coupé ni superposé. |
| 10.13 | Dans chaque page web, les contenus additionnels apparaissant à la prise de focus ou au survol d’un composant d’interface sont-ils contrôlables par l’utilisateur (hors cas particuliers) ? | Conforme | Le panneau « Solutions » s’ouvre au survol : il reste affiché quand le pointeur passe dessus, se ferme avec Échap sans déplacer le pointeur, et ne disparaît pas tant que le survol ou le focus dure (testé). |
| 10.14 | Dans chaque page web, les contenus additionnels apparaissant via les styles CSS uniquement peuvent-ils être rendus visibles au clavier et par tout dispositif de pointage ? | Non applicable | Aucun contenu n’apparaît par le seul effet d’une règle CSS : l’ouverture du panneau est pilotée par script. (JavaScript coupé, la règle de remplacement ouvre le panneau au survol et au focus clavier.) |

### 11. Formulaires

| Critère | Intitulé | Résultat | Constat |
| --- | --- | --- | --- |
| 11.1 | Chaque champ de formulaire a-t-il une étiquette ? | Conforme | Chaque champ a un `label` relié par `for` et `id`, case de vérification comprise (relevé du DOM, règles axe `label`, `select-name`). |
| 11.2 | Chaque étiquette associée à un champ de formulaire est-elle pertinente (hors cas particuliers) ? | Conforme | Étiquettes relues : elles disent ce qui est attendu, et le nom accessible reprend le libellé visible. |
| 11.3 | Dans chaque formulaire, chaque étiquette associée à un champ de formulaire ayant la même fonction et répétée plusieurs fois dans une même page ou dans un ensemble de pages est-elle cohérente ? | Non applicable | Un seul formulaire par langue, sans champ répété. |
| 11.4 | Dans chaque formulaire, chaque étiquette de champ et son champ associé sont-ils accolés (hors cas particuliers) ? | Conforme | Chaque étiquette est placée juste au-dessus de son champ (à droite de la case, pour la case à cocher), à 1280 comme à 320 px. |
| 11.5 | Dans chaque formulaire, les champs de même nature sont-ils regroupés, si nécessaire ? | Non applicable | Pas de champs de même nature à regrouper (ni boutons radio, ni série de cases). |
| 11.6 | Dans chaque formulaire, chaque regroupement de champs de même nature a-t-il une légende ? | Non applicable | Pas de regroupement de champs. |
| 11.7 | Dans chaque formulaire, chaque légende associée à un regroupement de champs de même nature est-elle pertinente ? | Non applicable | Pas de regroupement de champs. |
| 11.8 | Dans chaque formulaire, les items de même nature d’une liste de choix sont-ils regroupés de manière pertinente ? | Non applicable | La liste « Votre profil » compte cinq choix, sans familles à regrouper. |
| 11.9 | Dans chaque formulaire, l’intitulé de chaque bouton est-il pertinent (hors cas particuliers) ? | Conforme | Boutons relus : « Envoyer », « Copier l’adresse », « Solutions », « Ouvrir le menu » / « Fermer le menu ». Règle axe `button-name` : aucune anomalie. |
| 11.10 | Dans chaque formulaire, le contrôle de saisie est-il utilisé de manière pertinente (hors cas particuliers) ? | Conforme | Corrigé pendant l’audit. Champs obligatoires : attribut `required`, astérisque dans l’étiquette, légende qui l’explique ; la case de vérification porte « (obligatoire) ». Format de l’adresse indiqué sous le champ avant la saisie. À l’envoi, chaque champ en erreur reçoit `aria-invalid`, un message qui le nomme (« Le champ « Email » est obligatoire. »), relié par `aria-describedby`, et le premier prend le focus. Quand seule la vérification anti-robot manque, l’envoi l’attend au lieu de signaler une erreur. Rejoué : envoi vide, adresse mal formée, refus du serveur, envoi avant la vérification. |
| 11.11 | Dans chaque formulaire, le contrôle de saisie est-il accompagné, si nécessaire, de suggestions facilitant la correction des erreurs de saisie ? | Conforme | Le message d’erreur de l’adresse donne le format attendu et un exemple. |
| 11.12 | Pour chaque formulaire qui modifie ou supprime des données, ou qui transmet des réponses à un test ou à un examen, ou dont la validation a des conséquences financières ou juridiques, les données saisies peuvent-elles être modifiées, mises à jour ou récupérées par l’utilisateur ? | Non applicable | Le formulaire envoie un message : il ne modifie ni ne supprime de données, et n’engage ni financièrement ni juridiquement. |
| 11.13 | La finalité d’un champ de saisie peut-elle être déduite pour faciliter le remplissage automatique des champs avec les données de l’utilisateur ? | Conforme | `autocomplete` renseigné sur le nom (`name`), l’adresse (`email`) et l’organisation (`organization`) ; règle axe `autocomplete-valid` : aucune anomalie. |

### 12. Navigation

| Critère | Intitulé | Résultat | Constat |
| --- | --- | --- | --- |
| 12.1 | Chaque ensemble de pages dispose-t-il de deux systèmes de navigation différents, au moins (hors cas particuliers) ? | Conforme | Ajouté pendant l’audit : une page « Plan du site » dans chaque langue, en plus du menu de navigation. |
| 12.2 | Dans chaque ensemble de pages, le menu et les barres de navigation sont-ils toujours à la même place (hors cas particuliers) ? | Conforme | En-tête, menu et pied de page identiques et dans le même ordre sur toutes les pages (même gabarit). |
| 12.3 | La page « plan du site » est-elle pertinente ? | Conforme | Le plan reprend les rubriques du pied de page et liste toutes les pages ; chaque lien a été suivi par `scripts/check-site.py` (aucun lien mort) et son intitulé relu. |
| 12.4 | Dans chaque ensemble de pages, la page « plan du site » est-elle accessible à partir d’une fonctionnalité identique ? | Conforme | Lien « Plan du site » dans le pied de chaque page, au même endroit de la rubrique « Légal & conformité ». La page d’erreur 404, dont le pied est réduit à une ligne, le porte dans cette ligne. |
| 12.5 | Dans chaque ensemble de pages, le moteur de recherche est-il atteignable de manière identique ? | Non applicable | Pas de moteur de recherche. |
| 12.6 | Les zones de regroupement de contenus présentes dans plusieurs pages web (zones d’en-tête, de navigation principale, de contenu principal, de pied de page et de moteur de recherche) peuvent-elles être atteintes ou évitées ? | Conforme | Zones d’en-tête, de navigation, de contenu principal et de pied balisées (`header`, `nav`, `main`, `footer`) ; lien d’évitement vers le contenu. |
| 12.7 | Dans chaque page web, un lien d’évitement ou d’accès rapide à la zone de contenu principal est-il présent (hors cas particuliers) ? | Conforme | Premier élément focalisable de chaque page : « Aller au contenu principal », visible au focus, qui mène bien à `main` (testé). |
| 12.8 | Dans chaque page web, l’ordre de tabulation est-il cohérent ? | Conforme | Parcours au clavier de toutes les pages à 1280 et 375 px : l’ordre de tabulation suit l’ordre visuel. Aucun `tabindex` positif. |
| 12.9 | Dans chaque page web, la navigation ne doit pas contenir de piège au clavier. Cette règle est-elle respectée ? | Conforme | Aucun piège : le menu mobile ouvert garde le focus dans le tiroir, mais Échap ou son bouton le referme et rend le focus (testé). |
| 12.10 | Dans chaque page web, les raccourcis clavier n’utilisant qu’une seule touche (lettre minuscule ou majuscule, ponctuation, chiffre ou symbole) sont-ils contrôlables par l’utilisateur ? | Non applicable | Aucun raccourci clavier à une seule touche de caractère. |
| 12.11 | Dans chaque page web, les contenus additionnels apparaissant au survol, à la prise de focus ou à l’activation d’un composant d’interface sont-ils si nécessaire atteignables au clavier ? | Conforme | Le panneau « Solutions », la réponse d’une question et le tiroir mobile sont atteints au clavier dès leur ouverture (testé). |

### 13. Consultation

| Critère | Intitulé | Résultat | Constat |
| --- | --- | --- | --- |
| 13.1 | Pour chaque page web, l’utilisateur a-t-il le contrôle de chaque limite de temps modifiant le contenu (hors cas particuliers) ? | Conforme | Ni rafraîchissement ni redirection automatique. Seule limite de temps : la preuve anti-robot du formulaire, valable dix minutes ; elle est recalculée d’elle-même sans rien effacer (rejoué avec une preuve de huit secondes). |
| 13.2 | Dans chaque page web, l’ouverture d’une nouvelle fenêtre ne doit pas être déclenchée sans action de l’utilisateur. Cette règle est-elle respectée ? | Conforme | Aucune fenêtre ouverte sans action ; les liens `target="_blank"` l’annoncent. |
| 13.3 | Dans chaque page web, chaque document bureautique en téléchargement possède-t-il, si nécessaire, une version accessible (hors cas particuliers) ? | Non applicable | Aucun document bureautique en téléchargement. |
| 13.4 | Pour chaque document bureautique ayant une version accessible, cette version offre-t-elle la même information ? | Non applicable | Aucun document bureautique. |
| 13.5 | Dans chaque page web, chaque contenu cryptique (art ASCII, émoticône, syntaxe cryptique) a-t-il une alternative ? | Non applicable | Aucun contenu cryptique : ni art ASCII, ni émoticône. Les flèches décoratives sont masquées aux lecteurs d’écran. |
| 13.6 | Dans chaque page web, pour chaque contenu cryptique (art ASCII, émoticône, syntaxe cryptique) ayant une alternative, cette alternative est-elle pertinente ? | Non applicable | Aucun contenu cryptique. |
| 13.7 | Dans chaque page web, les changements brusques de luminosité ou les effets de flash sont-ils correctement utilisés ? | Non applicable | Aucun flash ni changement brusque de luminosité. |
| 13.8 | Dans chaque page web, chaque contenu en mouvement ou clignotant est-il contrôlable par l’utilisateur ? | Conforme | Aucun contenu animé en boucle. Les transitions du site durent 0,2 seconde au plus et sont coupées quand le système demande de réduire les animations ; l’indicateur de la vérification anti-robot tourne le temps du calcul, une seconde environ. |
| 13.9 | Dans chaque page web, le contenu proposé est-il consultable quelle que soit l’orientation de l’écran (portrait ou paysage) (hors cas particuliers) ? | Conforme | Aucun blocage d’orientation. Toutes les pages vérifiées en portrait (375 et 320 px) ; accueil et contact vérifiés en paysage (740 × 360 px), sans défilement horizontal. |
| 13.10 | Dans chaque page web, les fonctionnalités utilisables ou disponibles au moyen d’un geste complexe peuvent-elles être également disponibles au moyen d’un geste simple (hors cas particuliers) ? | Non applicable | Aucune fonction ne demande un geste complexe (glisser, pincer, tracé). |
| 13.11 | Dans chaque page web, les actions déclenchées au moyen d’un dispositif de pointage sur un point unique de l’écran peuvent-elles faire l’objet d’une annulation (hors cas particuliers) ? | Conforme | Toutes les actions se déclenchent sur l’événement `click`, donc au relâchement : aucun gestionnaire `mousedown`, `pointerdown` ni `touchstart`. |
| 13.12 | Dans chaque page web, les fonctionnalités qui impliquent un mouvement de l’appareil ou vers l’appareil peuvent-elles être satisfaites de manière alternative (hors cas particuliers) ? | Non applicable | Aucune fonction liée au mouvement de l’appareil. |
