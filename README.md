# FellahLink.tn

Plateforme tunisienne qui relie des agriculteurs vérifiés aux consommateurs : catalogue par région, panier d'un seul
agriculteur, paniers saisonniers, commandes avec stock mis à jour en transaction, livraison par zone, paiement simulé,
tableaux de bord avec commission, et IA via un service FastAPI séparé.

| Dossier | Contenu |
|---|---|
| `/` | API Laravel 13 (`/api/v1`), MySQL, tests Pest |
| `frontend/` | Interface React + Vite + Tailwind (voir `frontend/README.md`) |
| `ai-service/` | Service IA Python FastAPI (voir `ai-service/README.md`) |
| `database/fellahlink.sql` | Script MySQL (structure + données de démo) pour MySQL Workbench |

## Installation (Windows, sans Docker)

Prérequis : PHP 8.4 + Composer (Laravel Herd convient), MySQL Server 8 + MySQL Workbench, Node 20+, Python 3.11+.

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
3. Service IA : `ai-service\start.bat` (http://127.0.0.1:8001/docs)
4. Frontend : `cd frontend && npm install && npm run dev` puis ouvrez http://localhost:5173

## Comptes de démonstration

Mot de passe commun : `password123`

| Rôle | E-mail |
|---|---|
| Administrateur | `admin@fellahlink.tn` |
| Client | `client@fellahlink.tn` |
| Agriculteur vérifié (Sfax) | `agriculteur.sfax@fellahlink.tn` |
| Agriculteur vérifié (Nabeul) | `agriculteur.nabeul@fellahlink.tn` |
| Agriculteur en attente | `agriculteur.attente@fellahlink.tn` |

Le seeder ajoute 8 semaines de commandes passées (`HistoriqueVentesSeeder`) pour les tableaux de bord et la prévision IA.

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

- Diagnostic foliaire par photo (agriculteur) — `POST /api/v1/agriculteur/ai/diagnostic-plante`
- Assistant d'achat (client) — `POST /api/v1/ai/chatbot`
- Prévision de la demande et alertes stock / invendus (tableau de bord agriculteur) — `GET /api/v1/agriculteur/ai/previsions`

Si le service IA est arrêté, l'application continue : diagnostic enregistré « INDISPONIBLE », réponses de secours du
chatbot, prévision par moyenne simple.

## Tests

```bash
php artisan test                       # API Laravel (Pest)
cd ai-service && python -m pytest -q   # service IA
```
