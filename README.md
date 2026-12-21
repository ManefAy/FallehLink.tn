# FellahLink.tn

Plateforme tunisienne qui relie des agriculteurs vérifiés aux consommateurs : catalogue par région, panier d'un seul
agriculteur, paniers saisonniers, commandes avec stock mis à jour en transaction, livraison par zone, paiement simulé,
tableaux de bord avec commission, et appels à un service IA FastAPI externe.

| Dossier | Contenu |
|---|---|
| `/` | API Laravel 13 (`/api/v1`), MySQL, tests Pest |
| `frontend/` | Interface React + Vite + Tailwind (voir `frontend/README.md`) |
| `database/fellahlink.sql` | Script MySQL (structure + données de démo) pour MySQL Workbench |

## Installation (Windows, sans Docker)

Prérequis : PHP 8.4 + Composer (Laravel Herd convient), MySQL Server 8 + MySQL Workbench, Node 20+.

1. Base de données — dans MySQL Workbench : `CREATE DATABASE fellahlink CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
2. API Laravel, à la racine du projet :
   ```bash
   composer install
   copy .env.example .env        # puis renseignez DB_USERNAME / DB_PASSWORD
   php artisan key:generate
   php artisan migrate --seed
   php artisan serve             # http://127.0.0.1:8000
   ```
   Variante sans migrations : importez `database/fellahlink.sql` dans Workbench (Server › Data Import).
3. Frontend : `cd frontend && npm install && npm run dev` puis ouvrez http://localhost:5173

## Comptes de démonstration

Mot de passe commun : `password123`

| Rôle | E-mail |
|---|---|
| Administrateur | `admin@fellahlink.tn` |
| Client | `client@fellahlink.tn` |
| Agriculteur vérifié (Sfax) | `agriculteur.sfax@fellahlink.tn` |
| Agriculteur vérifié (Nabeul) | `agriculteur.nabeul@fellahlink.tn` |
| Agriculteur en attente | `agriculteur.attente@fellahlink.tn` |

## Règles métier contrôlées côté serveur

- Seul un agriculteur vérifié (et non suspendu) peut vendre ; un panier et une commande = un seul agriculteur.
- Le stock est vérifié et décrémenté dans une transaction ; il est restitué à l'annulation.
- Les lignes de commande gardent le prix au moment de l'achat. Montants en TND avec 3 décimales (millimes).
- Statuts : `EN_ATTENTE → CONFIRMEE → EN_PREPARATION → EN_LIVRAISON → LIVREE` (le retrait sur place saute
  `EN_LIVRAISON`). L'agriculteur peut refuser jusqu'à la préparation ; le client peut annuler tant que la commande est
  en attente. Un paiement déjà validé passe à `REMBOURSE`.
- La commission (6 % par défaut, `FELLAHLINK_COMMISSION_RATE`, figée sur chaque commande) n'est comptée comme perçue
  qu'une fois la commande livrée.
- L'administrateur vérifie les agriculteurs, masque une annonce avec un motif (l'agriculteur ne peut pas la republier),
  et suspend ou réactive un compte avec un motif (jetons révoqués, annonces retirées du catalogue).
- Mot de passe oublié : lien envoyé par e-mail (`MAIL_MAILER=log` en local : le lien est dans `storage/logs/laravel.log`).

## IA (FastAPI)

L'API Laravel appelle un service IA FastAPI externe (`FELLAHLINK_AI_SERVICE_URL`, par défaut http://127.0.0.1:8001) :

- Diagnostic foliaire par photo (agriculteur) — `POST /api/v1/agriculteur/ai/diagnostic-plante`
- Assistant d'achat (client) — `POST /api/v1/ai/chatbot`

Si le service IA n'est pas démarré, l'application continue : diagnostic enregistré « INDISPONIBLE » et réponse de secours du chatbot.

## Tests

```bash
php artisan test   # API Laravel (Pest)
```
