# FellahLink — Frontend React

Interface moderne en **React + Vite + Tailwind CSS v4 + Framer Motion + Recharts** connectée à l'API REST Laravel (`/api/v1`).

## Démarrage rapide

1. Démarrez le backend Laravel à la racine du projet :
   ```bash
   php artisan serve
   ```
2. Installez et lancez le frontend React :
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. Ouvrez `http://localhost:5173` (les requêtes `/api` sont automatiquement redirigées vers `http://127.0.0.1:8000` via le proxy Vite).

## Comptes de démonstration (`DatabaseSeeder`)

Mot de passe commun : `password123`

| Rôle | E-mail |
|---|---|
| Client | `client@fellahlink.tn` |
| Agriculteur vérifié (Sfax) | `agriculteur.sfax@fellahlink.tn` |
| Agriculteur vérifié (Nabeul) | `agriculteur.nabeul@fellahlink.tn` |
| Agriculteur en attente | `agriculteur.attente@fellahlink.tn` |
| Administrateur | `admin@fellahlink.tn` |

## Espaces implémentés

- **Public & Auth :** Accueil 3D, Catalogue multi-filtres, Fiche article & composition panier saisonnier, Producteurs vérifiés, Connexion & Inscription (Client / Agriculteur).
- **Espace Client :** Panier (règle 1 commande = 1 agriculteur avec remplacement en 1 clic), Livraison par zone / Retrait ferme, Paiement simulé, Suivi des commandes, Assistant d'achat IA (avec mode dégradé).
- **Espace Agriculteur :** Tableau de bord ventes & commissions (Recharts), Produits & Paniers saisonniers, Récoltes & Invendus, Commandes reçues, Diagnostic foliaire IA par photo, Profil & dépôt des justificatifs d'identité.
- **Espace Administrateur :** File de vérification des agriculteurs (consultation/téléchargement sécurisé, validation/refus avec motif & purge de la copie), Modération des annonces, Catégories & Zones de livraison, Statistiques globales.
