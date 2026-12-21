import io
from datetime import date, timedelta

from fastapi.testclient import TestClient
from PIL import Image, ImageDraw

from app.main import app

client = TestClient(app)


def image_feuille(taches=None, jaune=False, fond=(255, 255, 255)) -> bytes:
    image = Image.new("RGB", (240, 240), fond)
    dessin = ImageDraw.Draw(image)
    couleur = (200, 190, 40) if jaune else (40, 140, 50)
    dessin.ellipse((20, 40, 220, 200), fill=couleur)
    for x, y in taches or []:
        dessin.ellipse((x, y, x + 28, y + 28), fill=(110, 60, 20))
    tampon = io.BytesIO()
    image.save(tampon, format="PNG")
    return tampon.getvalue()


def envoyer(contenu: bytes, culture: str = "Tomate"):
    return client.post(
        "/api/v1/diagnostic-plante",
        files={"image": ("feuille.png", contenu, "image/png")},
        data={"nom_culture": culture},
    )


def test_sante():
    assert client.get("/health").json()["status"] == "ok"


def test_feuille_saine_est_fiable():
    corps = envoyer(image_feuille()).json()
    assert "saine" in corps["maladie_detectee"]
    assert corps["indice_confiance"] >= 0.7


def test_taches_brunes_sur_tomate_donnent_mildiou():
    taches = [(50, 70), (100, 90), (150, 110), (80, 140), (130, 60), (170, 150), (60, 110)]
    corps = envoyer(image_feuille(taches)).json()
    assert "Mildiou" in corps["maladie_detectee"]
    assert corps["indice_confiance"] >= 0.7


def test_taches_sur_olivier_donnent_oeil_de_paon():
    taches = [(50, 70), (100, 90), (150, 110), (80, 140), (130, 60), (170, 150)]
    corps = envoyer(image_feuille(taches), "Olivier").json()
    assert "paon" in corps["maladie_detectee"]


def test_feuille_jaune_donne_chlorose():
    corps = envoyer(image_feuille(jaune=True)).json()
    assert "Chlorose" in corps["maladie_detectee"]


def test_image_sans_feuille_est_peu_fiable():
    tampon = io.BytesIO()
    Image.new("RGB", (100, 100), (250, 250, 250)).save(tampon, format="PNG")
    corps = envoyer(tampon.getvalue()).json()
    assert corps["indice_confiance"] < 0.5


def test_fichier_non_image_refuse():
    assert envoyer(b"pas une image").status_code == 422


def test_chatbot_paniers_avec_contexte():
    corps = client.post("/api/v1/chatbot", json={
        "question": "Quels paniers saisonniers sont disponibles ?",
        "contexte": {"paniers": [{"nom": "Panier Terroir", "prix": 40, "agriculteur": "Hedi", "region": "Sfax"}]},
    }).json()
    assert corps["intention_detectee"] == "PANIERS_SAISONNIERS"
    assert "Panier Terroir" in corps["reponse_ia"]


def test_chatbot_filtre_par_region_et_derja():
    corps = client.post("/api/v1/chatbot", json={
        "question": "famma khodra fi Nabeul ?",
        "contexte": {"produits": [
            {"nom": "Tomates", "prix": 3.5, "unite": "kg", "stock": 80, "region": "Sfax"},
            {"nom": "Oranges", "prix": 4.2, "unite": "kg", "stock": 150, "region": "Nabeul"},
        ]},
    }).json()
    assert corps["intention_detectee"] == "PRODUITS_DISPONIBLES"
    assert corps["region_detectee"] == "Nabeul"
    assert "Oranges" in corps["reponse_ia"] and "Tomates" not in corps["reponse_ia"]


def test_chatbot_question_inconnue():
    assert client.post("/api/v1/chatbot", json={"question": "xyz"}).json()["intention_detectee"] == "AUTRE"


def test_prevision_et_alertes():
    aujourd_hui = date(2026, 12, 20)
    ventes = [{"date": (aujourd_hui - timedelta(days=i)).isoformat(), "quantite": 10} for i in range(1, 43)]
    corps = client.post("/api/v1/prevision-demande", json={
        "horizon_jours": 7,
        "date_reference": aujourd_hui.isoformat(),
        "produits": [
            {"id": 1, "nom": "Tomates", "unite": "kg", "stock_disponible": 15, "ventes": ventes,
             "recoltes": [{"id": 9, "date_peremption": "2026-12-18", "quantite_restante": 5}]},
            {"id": 2, "nom": "Huile", "unite": "L", "stock_disponible": 500, "ventes": ventes,
             "recoltes": [{"id": 10, "date_peremption": "2026-12-22", "quantite_restante": 200}]},
        ],
    }).json()
    tomates, huile = corps["produits"]
    assert 60 <= tomates["demande_prevue"] <= 80
    types_tomates = {a["type"] for a in tomates["alertes"]}
    assert "RUPTURE_IMMINENTE" in types_tomates and "INVENDU" in types_tomates
    assert any(a["type"] == "RISQUE_INVENDU" for a in huile["alertes"])
    assert tomates["indice_confiance"] > 0.7


def test_prevision_sans_historique():
    corps = client.post("/api/v1/prevision-demande", json={
        "produits": [{"id": 3, "nom": "Piments", "stock_disponible": 10}],
    }).json()
    assert corps["produits"][0]["demande_prevue"] == 0
    assert corps["produits"][0]["alertes"] == []


def test_chatbot_meilleures_ventes_prioritaire():
    corps = client.post("/api/v1/chatbot", json={"question": "Quels sont les produits les plus vendus ?"}).json()
    assert corps["intention_detectee"] == "MEILLEURES_VENTES"


def test_chatbot_nom_de_region_ne_filtre_pas_les_produits():
    corps = client.post("/api/v1/chatbot", json={
        "question": "famma khodra fi Sfax ?",
        "contexte": {"produits": [
            {"nom": "Piments de Sfax", "prix": 4.75, "unite": "kg", "stock": 60, "region": "Sfax"},
            {"nom": "Tomates", "prix": 3.5, "unite": "kg", "stock": 80, "region": "Sfax"},
        ]},
    }).json()
    assert "Piments" in corps["reponse_ia"] and "Tomates" in corps["reponse_ia"]
