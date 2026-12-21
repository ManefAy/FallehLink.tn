"""Prévision de la demande par produit et alertes de stock / d'invendus.

Méthode : lissage exponentiel double (Holt, tendance amortie) sur les ventes
journalières, corrigé par un facteur par jour de la semaine quand l'historique
couvre au moins 4 semaines. Les alertes comparent la demande prévue au stock
et aux lots de récolte qui vont se périmer.
"""

from __future__ import annotations

from datetime import date, timedelta

import numpy as np

METHODE = "holt-amorti-saisonnalite-hebdo"


def _serie_journaliere(ventes: list[dict], fin: date, jours: int) -> np.ndarray:
    debut = fin - timedelta(days=jours - 1)
    serie = np.zeros(jours, dtype=np.float64)
    for vente in ventes:
        jour = date.fromisoformat(str(vente["date"])[:10])
        if debut <= jour <= fin:
            serie[(jour - debut).days] += float(vente["quantite"])
    return serie


def _holt(serie: np.ndarray, horizon: int, alpha: float = 0.35, beta: float = 0.1, phi: float = 0.9) -> np.ndarray:
    niveau = serie[: min(7, len(serie))].mean()
    tendance = 0.0
    for valeur in serie:
        precedent = niveau
        niveau = alpha * valeur + (1 - alpha) * (niveau + phi * tendance)
        tendance = beta * (niveau - precedent) + (1 - beta) * phi * tendance
    previsions = []
    cumul_phi = 0.0
    for h in range(1, horizon + 1):
        cumul_phi += phi ** h
        previsions.append(max(0.0, niveau + cumul_phi * tendance))
    return np.array(previsions)


def _facteurs_hebdo(serie: np.ndarray, fin: date) -> np.ndarray:
    if len(serie) < 28 or serie.mean() == 0:
        return np.ones(7)
    debut = fin - timedelta(days=len(serie) - 1)
    jours_semaine = np.array([(debut + timedelta(days=i)).weekday() for i in range(len(serie))])
    moyenne = serie.mean()
    facteurs = np.array([
        serie[jours_semaine == j].mean() / moyenne if (jours_semaine == j).any() else 1.0
        for j in range(7)
    ])
    # On atténue les facteurs pour ne pas sur-réagir à un historique court.
    return 0.5 + 0.5 * facteurs


def prevoir_produit(produit: dict, aujourd_hui: date, horizon: int, historique_jours: int) -> dict:
    fin = aujourd_hui - timedelta(days=1)
    serie = _serie_journaliere(produit.get("ventes") or [], fin, historique_jours)
    jours_avec_ventes = int((serie > 0).sum())

    if jours_avec_ventes == 0:
        journalier = np.zeros(horizon)
        confiance = 0.2
    else:
        base = _holt(serie, horizon)
        facteurs = _facteurs_hebdo(serie, fin)
        jours_futurs = [(aujourd_hui + timedelta(days=i)).weekday() for i in range(horizon)]
        journalier = base * facteurs[jours_futurs]
        variation = serie.std() / serie.mean() if serie.mean() > 0 else 3.0
        couverture = min(1.0, jours_avec_ventes / 20)
        confiance = 0.35 + 0.45 * couverture + 0.15 * max(0.0, 1 - variation / 3)

    demande_totale = float(journalier.sum())
    moyenne_journaliere = demande_totale / horizon if horizon else 0.0
    stock = float(produit.get("stock_disponible") or 0)
    jours_couverture = round(stock / moyenne_journaliere, 1) if moyenne_journaliere > 0 else None

    alertes: list[dict] = []
    if stock <= 0:
        alertes.append({"type": "RUPTURE", "niveau": "critique",
                        "message": "Produit en rupture de stock."})
    elif jours_couverture is not None and jours_couverture < 2:
        alertes.append({"type": "RUPTURE_IMMINENTE", "niveau": "critique",
                        "message": f"Le stock couvre environ {jours_couverture} jour(s) de demande."})
    elif jours_couverture is not None and jours_couverture < horizon:
        alertes.append({"type": "STOCK_FAIBLE", "niveau": "attention",
                        "message": f"Stock insuffisant pour les {horizon} prochains jours "
                                   f"(demande prévue {demande_totale:.1f} {produit.get('unite', '')})."})

    for lot in produit.get("recoltes") or []:
        restante = float(lot.get("quantite_restante") or 0)
        if restante <= 0 or not lot.get("date_peremption"):
            continue
        peremption = date.fromisoformat(str(lot["date_peremption"])[:10])
        jours_restants = (peremption - aujourd_hui).days
        if jours_restants < 0:
            alertes.append({"type": "INVENDU", "niveau": "critique",
                            "message": f"Lot périmé le {peremption.isoformat()} avec "
                                       f"{restante:g} {produit.get('unite', '')} non vendus.",
                            "recolte_id": lot.get("id")})
            continue
        demande_avant = float(journalier[: min(horizon, jours_restants + 1)].sum())
        if jours_restants + 1 > horizon:
            demande_avant += moyenne_journaliere * (jours_restants + 1 - horizon)
        if restante > demande_avant * 1.1:
            excedent = restante - demande_avant
            alertes.append({"type": "RISQUE_INVENDU", "niveau": "attention",
                            "message": f"Environ {excedent:.1f} {produit.get('unite', '')} risquent de ne pas "
                                       f"être vendus avant le {peremption.isoformat()}. Pensez à une promotion "
                                       "ou à un panier saisonnier.",
                            "recolte_id": lot.get("id")})

    return {
        "produit_id": produit.get("id"),
        "nom": produit.get("nom"),
        "unite": produit.get("unite"),
        "stock_disponible": stock,
        "demande_prevue": round(demande_totale, 2),
        "prevision_journaliere": [
            {"date": (aujourd_hui + timedelta(days=i)).isoformat(), "quantite": round(float(q), 2)}
            for i, q in enumerate(journalier)
        ],
        "jours_couverture": jours_couverture,
        "ventes_historique": round(float(serie.sum()), 2),
        "indice_confiance": round(min(confiance, 0.95), 2),
        "alertes": alertes,
    }


def prevoir(produits: list[dict], horizon: int = 7, historique_jours: int = 56,
            aujourd_hui: date | None = None) -> dict:
    aujourd_hui = aujourd_hui or date.today()
    resultats = [prevoir_produit(p, aujourd_hui, horizon, historique_jours) for p in produits]
    return {
        "horizon_jours": horizon,
        "methode": METHODE,
        "date_calcul": aujourd_hui.isoformat(),
        "produits": resultats,
        "nombre_alertes": sum(len(r["alertes"]) for r in resultats),
    }
