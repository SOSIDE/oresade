# Site web ORESADE

Site public et console d'administration de l'**Organisation pour la Résilience, la Santé et le Développement Éducatif** (Bukavu, Sud-Kivu, RDC).

**Stack :** Next.js 15 (App Router) · Prisma 6 · PostgreSQL (Neon) · Vercel · Vercel Blob · shadcn/ui · Tailwind CSS 4 · Leaflet / OpenStreetMap.

## Fonctionnalités

**Site public**
- Accueil : chiffres clés calculés depuis la base, 5 domaines, carte des projets, projets et actualités récents.
- **Projets & carte** : carte interactive Leaflet (points colorés par domaine), filtres par domaine, statut, territoire et recherche, indicateurs de la sélection (bénéficiaires, budget, rapports), popups détaillés et fiche complète de chaque projet avec ses rapports.
- Actualités (catégories, pagination), Rapports (filtres par catégorie et année, compteur de téléchargements), Qui sommes-nous (vision, mission, valeurs, organigramme), Domaines, Contact (formulaire anti-spam).
- API JSON publique des projets : `/api/projets`.

**Console** (`/console`)
- Tableau de bord : statistiques, carte, derniers messages et rapports, suppression des données de démonstration en un clic.
- Articles : éditeur Markdown avec aperçu, image de couverture, brouillon / publié / programmé.
- Projets : toutes les données (domaine, statut, budget, bailleur, partenaires, bénéficiaires, % femmes, dates). On place le projet en **cliquant sur la carte**.
- Rapports : **envoi de fichiers** PDF, Word, Excel, PowerPoint, CSV ou ZIP (50 Mo maximum) avec barre de progression, liaison à un projet, visibilité **publique** ou **privée**.
- Messages du formulaire de contact, paramètres du site (textes, coordonnées, réseaux sociaux, carte), utilisateurs (rôles Administrateur / Éditeur).

**Sécurité :** mots de passe hachés (bcrypt), session signée (JWT httpOnly), console protégée par middleware et contrôle dans chaque action serveur, limitation des tentatives de connexion (5 par 15 minutes), validation zod, Markdown rendu sans HTML brut, contrôle des types et tailles de fichiers, rapports privés servis uniquement aux utilisateurs connectés.

## Démarrage en local

Prérequis : Node.js 20 ou plus récent, une base Neon.

1. Dans Vercel > **Storage** > **Create Database** > **Neon**, créez une base, puis copiez `DATABASE_URL` et `DATABASE_URL_UNPOOLED` dans le fichier `.env`. Ce fichier est déjà créé avec un `AUTH_SECRET` et un compte administrateur de test.
2. Lancez :
   ```bash
   npm install
   npm run db:migrate     # crée les tables
   npm run db:seed        # compte admin (.env) + 9 projets et 3 articles de démonstration
   npm run dev
   ```
3. Ouvrez http://localhost:3000. La console est sur http://localhost:3000/console. L'identifiant et le mot de passe de test sont `SEED_ADMIN_EMAIL` et `SEED_ADMIN_PASSWORD` dans `.env`.

Si aucun compte n'existe, `/console` redirige vers `/console/setup` pour créer le premier administrateur.

En local, sans `BLOB_READ_WRITE_TOKEN`, les fichiers envoyés vont dans `public/uploads/images` (images) et `storage/reports` (rapports, non publics).

## Déploiement sur Vercel

1. Poussez le dossier sur GitHub, puis **importez-le** dans Vercel (le framework Next.js est détecté automatiquement).
2. Dans **Storage**, reliez au projet :
   - une base **Neon**, qui ajoute `DATABASE_URL` et `DATABASE_URL_UNPOOLED` ;
   - un **Blob store**, qui ajoute `BLOB_READ_WRITE_TOKEN`.
3. Dans **Settings > Environment Variables**, ajoutez :
   - `AUTH_SECRET` : 32 caractères aléatoires ou plus, par exemple générés avec `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"` ;
   - `NEXT_PUBLIC_SITE_URL` : l'adresse publique du site.
4. Déployez. La commande `build` applique automatiquement les migrations (`prisma migrate deploy`).
5. Ouvrez `https://votre-site/console/setup` pour créer le compte administrateur. Vous pouvez aussi lancer `npm run db:seed` en local en pointant sur la base de production.
6. Dans le tableau de bord, supprimez les **données de démonstration** avant le lancement officiel.

## Performances et réseau

- La base Neon est hébergée à **us-east-2 (Ohio)**. Sur Vercel, gardez la région des fonctions par défaut, **Washington (iad1)**, qui est proche : chaque requête prend alors quelques millisecondes. Ce réglage se trouve dans Settings > Functions > Region.
- En développement local depuis une connexion lente, chaque requête vers Neon peut prendre plusieurs secondes : lors des tests, l'ouverture de la connexion TCP prenait 1,8 s et la négociation TLS plus de 15 s. Le `.env` local contient donc des délais élargis (`connect_timeout=60&pool_timeout=90&connection_limit=20`). Pour développer confortablement hors ligne, vous pouvez aussi pointer `DATABASE_URL` vers le PostgreSQL installé sur le poste.
- En production, les pages publiques sont mises en cache (ISR, 60 s) et rafraîchies automatiquement à chaque modification faite dans la console.

## Notes techniques

- **Envoi de fichiers sur Vercel :** le navigateur envoie directement vers Vercel Blob (`@vercel/blob/client`), ce qui contourne la limite de 4,5 Mo des fonctions serverless. Le serveur ne fait que délivrer un jeton, après avoir vérifié la session, l'extension et la taille.
- **Rapports privés :** le fichier est stocké sur Blob avec un nom aléatoire non devinable, et son adresse n'est jamais montrée au public. Le téléchargement passe par `/api/rapports/[id]`, qui vérifie la session.
- **Fuseau horaire :** les dates de publication saisies dans la console sont à l'heure de Bukavu (UTC+2).
- **Modifier le schéma :** éditez `prisma/schema.prisma`, puis lancez `npx prisma migrate dev --name description` en local.

## Structure

```
prisma/              schéma, migrations, seed (données de démo)
src/app/(site)/      pages publiques
src/app/console/     console (login, setup, (panel)/…)
src/app/api/         upload, téléchargement des rapports, API projets
src/components/      ui (shadcn), site, console, map (Leaflet)
src/lib/             prisma, auth/session, stockage, paramètres, constantes
```
