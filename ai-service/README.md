# FellahLink — Service IA (FastAPI)

Service Python séparé, appelé par Laravel en REST/JSON (`FELLAHLINK_AI_SERVICE_URL`, par défaut `http://127.0.0.1:8001`).
Si le service est arrêté, Laravel continue de fonctionner : chaque appel a un mode dégradé.

## Lancer

Windows : double-cliquez `start.bat` (crée le venv et installe les dépendances la première fois).

Ou à la main :

```bash
cd ai-service
python -m venv .venv
.venv\Scripts\activate        # Linux/macOS : source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --host 127.0.0.1 --port 8001
```

Documentation interactive : http://127.0.0.1:8001/docs

Tests : `python -m pytest -q`

## Points d'accès

| Méthode | Route | Rôle |
|---|---|---|
| GET | `/health` | État du service |
| POST | `/api/v1/diagnostic-plante` | Photo de feuille (multipart `image`, `nom_culture`, `message_agriculteur`) → maladie probable, indice de confiance, recommandations |
| POST | `/api/v1/chatbot` | `question` + `contexte` catalogue envoyé par Laravel → intention détectée et réponse |
| POST | `/api/v1/prevision-demande` | Historique des ventes par produit, stock et lots de récolte → demande prévue + alertes |

## Les trois fonctions d'IA

**Diagnostic foliaire (`app/diagnostic.py`).** Modèle léger, sans apprentissage profond : l'image est convertie en HSV,
la feuille est séparée du fond, puis on mesure la part de tissu vert, jauni, bruni (nécroses) et blanchâtre (feutrage).
Des règles agronomiques donnent la maladie probable selon la culture (mildiou de la tomate, œil de paon de l'olivier,
alternariose des agrumes, oïdium, chlorose…). L'indice de confiance baisse quand les signes sont faibles ou mélangés ;
sous le seuil de 0,70 Laravel affiche le résultat comme « INCERTAIN ». Limite assumée : c'est une aide au tri, pas un
diagnostic de laboratoire.

**Assistant d'achat (`app/chatbot.py`).** Détection d'intention par mots-clés en français, anglais et derja latine
(« famma », « 9adech », « khodra »…), détection du gouvernorat, puis réponse construite avec les vrais produits, paniers
saisonniers, agriculteurs vérifiés et meilleures ventes que Laravel envoie dans `contexte`.

**Prévision de la demande et alertes (`app/prevision.py`).** Lissage exponentiel double (Holt, tendance amortie) sur
les ventes journalières des 8 dernières semaines, corrigé par un facteur par jour de la semaine. Le résultat est comparé
au stock (alertes `RUPTURE`, `RUPTURE_IMMINENTE`, `STOCK_FAIBLE`) et aux lots de récolte (alertes `RISQUE_INVENDU`
avant la date de péremption, `INVENDU` après).
