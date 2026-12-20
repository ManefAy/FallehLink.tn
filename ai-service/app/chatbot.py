"""Assistant d'achat : détection d'intention par mots-clés (FR, EN, derja latine)
et réponse construite à partir du contexte catalogue envoyé par Laravel."""

from __future__ import annotations

import re
import unicodedata

GOUVERNORATS = [
    "Ariana", "Béja", "Ben Arous", "Bizerte", "Gabès", "Gafsa", "Jendouba", "Kairouan",
    "Kasserine", "Kébili", "Le Kef", "Mahdia", "La Manouba", "Médenine", "Monastir",
    "Nabeul", "Sfax", "Sidi Bouzid", "Siliana", "Sousse", "Tataouine", "Tozeur", "Tunis",
    "Zaghouan",
]

MOTS_CLES: dict[str, list[str]] = {
    "PANIERS_SAISONNIERS": [
        "panier saisonnier", "paniers saisonniers", "panier", "paniers", "box", "coffret",
        "saison", "saisonnier", "basket", "sla", "9offa", "qoffa",
    ],
    "AGRICULTEURS_VERIFIES": [
        "agriculteur", "agriculteurs", "producteur", "producteurs", "fellah", "fla7", "ferme",
        "verifie", "verifies", "badge", "confiance", "farmer", "farmers", "exploitation",
    ],
    "MEILLEURES_VENTES": [
        "meilleur", "meilleure", "meilleures", "populaire", "populaires", "plus vendu",
        "plus vendus", "plus vendue", "plus vendues", "plus achete", "plus achetes", "ventes",
        "top", "best", "tendance", "recommande", "recommandation", "conseille", "a7sen",
    ],
    "PRODUITS_DISPONIBLES": [
        "produit", "produits", "disponible", "disponibles", "stock", "prix", "combien",
        "acheter", "huile", "tomate", "tomates", "orange", "oranges", "legume", "legumes",
        "fruit", "fruits", "9adech", "qaddech", "bkadech", "chnowa", "famma", "fama", "khodra",
        "zit", "price", "available", "buy",
    ],
}

SALUTATIONS = ["bonjour", "salut", "bonsoir", "aslema", "ahla", "salam", "hello", "hi"]


def normaliser(texte: str) -> str:
    texte = unicodedata.normalize("NFKD", texte or "")
    texte = "".join(c for c in texte if not unicodedata.combining(c)).lower()
    return re.sub(r"[^a-z0-9' ]+", " ", texte)


def _contient(texte: str, mot: str) -> bool:
    return re.search(r"(?<![a-z0-9])" + re.escape(mot) + r"(?![a-z0-9])", texte) is not None


def detecter_intention(question: str) -> tuple[str, float]:
    texte = normaliser(question)
    scores = {
        intention: sum(len(mot.split()) for mot in mots if _contient(texte, mot))
        for intention, mots in MOTS_CLES.items()
    }
    meilleure = max(scores, key=scores.get)
    total = sum(scores.values())
    if scores[meilleure] == 0:
        return "AUTRE", 0.3
    return meilleure, round(min(0.95, 0.5 + 0.45 * scores[meilleure] / total), 2)


def detecter_region(question: str) -> str | None:
    texte = normaliser(question)
    for gouvernorat in GOUVERNORATS:
        if _contient(texte, normaliser(gouvernorat).strip()):
            return gouvernorat
    return None


def _filtrer_region(elements: list[dict], region: str | None) -> list[dict]:
    if not region:
        return elements
    cible = normaliser(region).strip()
    return [e for e in elements if normaliser(str(e.get("region") or e.get("gouvernorat") or "")).strip() == cible]


def _filtrer_mots(produits: list[dict], question: str) -> list[dict]:
    texte = normaliser(question)
    regions = {mot for g in GOUVERNORATS for mot in normaliser(g).split()}
    mots = {m for m in texte.split() if len(m) >= 4 and m not in regions}
    trouves = [p for p in produits if mots & set(normaliser(str(p.get("nom", ""))).split())]
    return trouves or produits


def _format_prix(valeur) -> str:
    try:
        return f"{float(valeur):.3f} TND"
    except (TypeError, ValueError):
        return "prix non communiqué"


def repondre(question: str, contexte: dict | None = None) -> dict:
    contexte = contexte or {}
    intention, confiance = detecter_intention(question)
    region = detecter_region(question)
    produits = list(contexte.get("produits") or [])
    paniers = list(contexte.get("paniers") or [])
    agriculteurs = list(contexte.get("agriculteurs") or [])
    meilleures = list(contexte.get("meilleures_ventes") or [])
    suffixe_region = f" à {region}" if region else ""

    if intention == "PANIERS_SAISONNIERS":
        liste = _filtrer_region(paniers, region)[:5]
        if not liste:
            reponse = f"Aucun panier saisonnier n'est disponible{suffixe_region} pour le moment."
        else:
            lignes = [f"• {p['nom']} — {_format_prix(p.get('prix'))} ({p.get('agriculteur', 'producteur vérifié')})" for p in liste]
            reponse = f"Voici les paniers saisonniers disponibles{suffixe_region} :\n" + "\n".join(lignes)
    elif intention == "AGRICULTEURS_VERIFIES":
        liste = _filtrer_region(agriculteurs, region)[:5]
        if not liste:
            reponse = f"Je n'ai pas trouvé d'agriculteur vérifié{suffixe_region} pour l'instant."
        else:
            lignes = [f"• {a['nom']} — {a.get('exploitation', '')} ({a.get('gouvernorat', '')})" for a in liste]
            reponse = (f"Ces agriculteurs{suffixe_region} ont été vérifiés par l'équipe FellahLink "
                       "(pièce d'identité et preuve d'activité) :\n" + "\n".join(lignes))
    elif intention == "MEILLEURES_VENTES":
        liste = _filtrer_region(meilleures, region)[:5] or _filtrer_region(produits, region)[:5]
        if not liste:
            reponse = "Il n'y a pas encore assez de ventes pour établir un classement."
        else:
            lignes = [f"• {p['nom']} — {_format_prix(p.get('prix'))}" for p in liste]
            reponse = f"Les articles les plus demandés{suffixe_region} en ce moment :\n" + "\n".join(lignes)
    elif intention == "PRODUITS_DISPONIBLES":
        liste = _filtrer_mots(_filtrer_region(produits, region), question)[:6]
        if not liste:
            reponse = f"Aucun produit n'est en stock{suffixe_region} actuellement."
        else:
            lignes = [
                f"• {p['nom']} — {_format_prix(p.get('prix'))}/{p.get('unite', 'unité')}, "
                f"stock {p.get('stock', '?')} ({p.get('region') or 'Tunisie'})"
                for p in liste
            ]
            reponse = f"Produits disponibles{suffixe_region} :\n" + "\n".join(lignes)
    else:
        texte = normaliser(question)
        if any(_contient(texte, s) for s in SALUTATIONS):
            reponse = ("Bonjour ! Je peux vous aider à trouver des produits disponibles, des paniers "
                       "saisonniers, des agriculteurs vérifiés ou les meilleures ventes, par région.")
        else:
            reponse = ("Je n'ai pas bien compris. Essayez par exemple : « Quels produits sont "
                       "disponibles à Sfax ? » ou « Montre-moi les paniers saisonniers ».")

    return {
        "intention_detectee": intention,
        "reponse_ia": reponse,
        "indice_confiance": confiance,
        "region_detectee": region,
    }
