# FindIt — Campus Lost & Found

Application pédagogique front-end pour publier et consulter des annonces d'objets perdus ou trouvés.

## Fonctionnalités

- Ajouter, modifier et supprimer une annonce
- Rechercher par nom, description, lieu ou catégorie
- Filtrer par type, catégorie et statut
- Marquer une annonce comme récupérée
- Sauvegarder les données dans le localStorage du navigateur
- Interface responsive

## Lancer en local sans Docker

Ouvre `index.html` dans un navigateur. Si les scripts du navigateur ou les politiques locales posent problème, démarre un serveur statique depuis ce dossier :

```bash
python3 -m http.server 8080
```

Puis visite http://localhost:8080.

## Docker

Prérequis : Docker installé et démarré.

```bash
docker build -t findit-app .
docker run --rm -p 8080:80 --name findit-local findit-app
```

Ouvre http://localhost:8080. Pour arrêter le conteneur, appuie sur `Ctrl+C` si lancé au premier plan.

## Smoke tests

Avec l'application disponible sur le port 8080 :

```bash
BASE_URL=http://127.0.0.1:8080 ./tests/smoke-test.sh
```

## Jenkins

Le `Jenkinsfile` définit les étapes Checkout, Setup, Build, Run (Docker), Smoke Test et Archive Artifacts. Il nécessite un agent Jenkins capable d'exécuter les commandes shell POSIX (`sh`) et d'utiliser Docker.

Pour le projet de cours, configurez les déclencheurs du job Jenkins séparément selon les exigences :

1. Pull request vers `dev` : déclenchement via GitHub Branch Source / Multibranch Pipeline.
2. Push sur `dev` : déclenchement sur la branche `dev`.
3. Tag versionné `vX.Y.Z` : déclenchement sur les tags, par exemple `v1.0.0`.

Selon la configuration de Jenkins et du plugin GitHub, il peut être nécessaire de créer trois jobs distincts ou d'adapter les règles de déclenchement. Le Jenkinsfile doit être testé sur l'agent choisi avant la démonstration.

## Limites de la version 1

Les annonces sont stockées uniquement dans le navigateur local. Elles ne sont pas synchronisées entre utilisateurs ni entre appareils. Pas d'authentification ni de base de données dans cette version.
Test of the PR pipeline.
Second test of the PR pipeline.
third test of the PR pipeline.
