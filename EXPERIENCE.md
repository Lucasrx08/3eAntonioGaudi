# MA 3E · Guide

## Identité graphique

Bricolage Grotesque sert aux titres et aux dates. DM Sans sert à la lecture et aux contrôles. Les deux polices sont hébergées avec le site et leurs licences OFL sont dans `fonts/`. Le vert collège `#8CBE1B` structure la navigation et la classe, les bleus `#1F72A4` et `#3D8EC7` identifient l’orientation, l’orange `#E87920` distingue les alertes. Le logo officiel est conservé dans `bs-logo.png`. Les icônes d’installation dans `icons/` reprennent l’identité de MA 3E. Les formes graphiques de l’accueil s’ajustent à la taille de l’écran et la navigation passe en bas sur téléphone.

## Espace enseignant

Utiliser le bouton en forme de cadenas, puis se connecter avec l’adresse autorisée et son mot de passe. Le compte est partagé avec l’AS. Le second facteur reste obligatoire pour l’administration. Au premier accès, enregistrer la clé affichée dans une application d’authentification.

En cas d’oubli ou pour définir un mot de passe, utiliser « Créer ou réinitialiser mon mot de passe ». Ce changement s’applique au même compte Supabase dans les deux applications. L’e-mail contient un lien de réinitialisation à usage unique. Si la redirection ne revient pas sur MA 3E, demander un nouveau lien et copier l’adresse du bouton reçu avant de l’ouvrir, puis la coller dans le formulaire de réinitialisation.

Sélectionner ou glisser jusqu’à plusieurs PDF de 5 Mo maximum chacun. Un lot partage une rubrique et une date de publication. Les nouveaux PDF sont enregistrés en brouillon par défaut. Sélectionner « Publié » et une date future pour programmer leur parution. Vérifier le contenu et les métadonnées avant de confirmer sa publication. Le sélecteur « Document à modifier » permet de changer le titre, remplacer le fichier, remettre un document en brouillon ou l’archiver. Un fichier retiré peut subsister chez les personnes qui l’avaient déjà téléchargé.

Les événements et rappels créés depuis l’espace enseignant acceptent une période et un document associé. « Prioritaire sur l’accueil » place un événement à venir en tête de l’accueil. Le rappel est affiché pendant ses dates de début et fin incluses. La fin d’année concerne le libellé de l’année, l’archivage manuel des documents et la sauvegarde téléchargée. L’export contient les PDF du dépôt enseignant, les ajouts éditoriaux et l’année choisie.

## Agendas et publication

Le calendrier collectif utilise le secret GitHub Actions `APPLE_CALENDAR_URL` déjà configuré. Le workflow appelle le flux côté serveur. Il conserve la dernière publication lorsqu’une lecture échoue. Un second flux iCloud peut être configuré dans `ORIENTATION_CALENDAR_URL`. Sans second flux, la colonne Orientation combine les événements d’orientation du flux collectif et les ajouts de l’espace enseignant. Les repères « Découvrir et choisir » viennent du document de classe et sont consultables à part.

Planifier les flux autour d’un calendrier réservé à la diffusion collective. Les entrées marquées privées ou confidentielles et les notes, lieux bruts et participants sont exclus de l’export ICS. L’administrateur peut indiquer un lieu collectif dans le message d’un événement manuel. Le bouton de l’interface recharge la dernière publication. Le déclenchement de la synchronisation serveur et la configuration des liens se font dans GitHub Actions. Le flux distinct d’orientation et l’URL de retour du lien de connexion dépendent des réglages du projet. Si possible, autoriser l’URL racine exacte de MA 3E dans les URL de redirection Supabase.

Pour déployer, conserver la source GitHub Pages sur GitHub Actions et la branche `main` comme branche de publication. `live-data` contient les dernières dates publiées. En cas de retour de version, reprendre les fichiers des branches `sauvegarde/avant-digital-experience` et `sauvegarde/donnees-avant-digital-experience` sur une branche de correctif. Les ressources publiques historiques sont sauvegardées sur Git. Le dépôt enseignant est sauvegardé séparément avec l’export. En cas de restauration manuelle, extraire les PDF de l’export et les réimporter en brouillon avant de rétablir leur état de publication. L’import automatique de cette sauvegarde reste à mettre en place.

## Recréer la base

Sur une instance Supabase neuve, appliquer dans l’ordre `backend/bootstrap.sql`, `studio.sql`, `editorial.sql`, `settings.sql`, `permissions.sql`, `stage.sql`. Provisionner le titulaire dans Auth et inscrire son UUID dans `ma3e_private.teachers` à l’aide d’une connexion d’administration. Pour ouvrir un lien de classe, générer une valeur aléatoire d’au moins 128 bits et inscrire seulement son empreinte SHA-256 hexadécimale dans `ma3e_private.access`. Conserver la valeur originale dans un emplacement réservé, en dehors du dépôt. Définir l’origine Supabase et sa clé publiable dans `classe.js`. L’installation en production existante a déjà les migrations, l’accès du titulaire et le lien de classe.

## Données et contrôle d’accès

Les écritures sont limitées au compte autorisé dans le schéma privé et à une session à deux facteurs. Les brouillons et l’inventaire sont privés. Les fichiers des nouveaux dépôts sont accessibles aux familles munies du lien de classe après publication. L’application ne crée aucun compte lors d’une demande de connexion. Les PDF historiques publiés dans GitHub Pages restent accessibles à leur adresse publique. Le cache hors ligne porte sur l’interface et les instantanés publics. Le service worker ignore Supabase, les aperçus privés et les écritures.

## Vérifications

Les écrans publics et la page de connexion ont été vérifiés sous Chromium aux largeurs 320, 375, 390, 430, 768, 1024, 1280, 1440 et 1920 px. Les essais couvrent le brevet blanc sur l’accueil, les deux colonnes sur ordinateur, le filtre Orientation, la navigation mensuelle, les guides, la recherche et l’ouverture de l’aperçu PDF. Le parcours e-mail, deuxième facteur, lot de PDF, création d’événement, année et déconnexion a été testé côté interface avec un serveur simulé. Le service worker a été activé et l’ouverture sans connexion a été testée sous Chromium. Un test ICS local couvre une récurrence, une exception, le fuseau Paris, un événement de plusieurs jours et le retrait des entrées privées et des notes. Les droits du rôle anonyme sur le schéma privé, l’inventaire et l’écriture de l’année ont été contrôlés dans la base de production. La connexion réelle et le premier dépôt restent à vérifier avec le titulaire. Le test responsive a utilisé des tailles d’écran émulées. Safari et iOS natifs restent à vérifier.
