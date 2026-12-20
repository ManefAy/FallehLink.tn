"""Diagnostic foliaire léger par analyse des couleurs (sans apprentissage profond).

Le modèle découpe la feuille du fond, mesure la part de tissu vert, jauni,
bruni (nécroses) et blanchâtre (feutrage poudreux), puis applique des règles
agronomiques simples. Il renvoie un indice de confiance honnête : quand les
signes sont faibles ou mélangés, l'indice baisse et Laravel marque le résultat
comme « INCERTAIN ».
"""

from __future__ import annotations

import io
import unicodedata
from dataclasses import dataclass

import numpy as np
from PIL import Image, ImageOps, UnidentifiedImageError

MODELE = "analyse-couleur-v1"
TAILLE_ANALYSE = 256


class ImageInvalide(ValueError):
    """Le fichier reçu n'est pas une image exploitable."""


@dataclass
class Mesures:
    part_feuille: float
    part_vert: float
    part_jaune: float
    part_brun: float
    part_blanc: float
    nombre_taches: int

    def en_dict(self) -> dict[str, float | int]:
        return {
            "part_feuille": round(self.part_feuille, 4),
            "part_vert": round(self.part_vert, 4),
            "part_jaune": round(self.part_jaune, 4),
            "part_brun": round(self.part_brun, 4),
            "part_blanc": round(self.part_blanc, 4),
            "nombre_taches": self.nombre_taches,
        }


def _normaliser(texte: str) -> str:
    texte = unicodedata.normalize("NFKD", texte or "")
    return "".join(c for c in texte if not unicodedata.combining(c)).lower().strip()


def charger_image(contenu: bytes) -> np.ndarray:
    """Ouvre l'image, corrige l'orientation EXIF et la réduit pour l'analyse."""
    try:
        image = Image.open(io.BytesIO(contenu))
        image = ImageOps.exif_transpose(image).convert("RGB")
    except (UnidentifiedImageError, OSError) as erreur:
        raise ImageInvalide("Le fichier envoyé n'est pas une image lisible.") from erreur

    image.thumbnail((TAILLE_ANALYSE, TAILLE_ANALYSE))
    return np.asarray(image.convert("HSV"), dtype=np.uint8)


def _compter_taches(masque: np.ndarray) -> int:
    """Compte grossièrement les taches brunes par blocs 8x8 occupés."""
    hauteur, largeur = masque.shape
    blocs = 0
    for y in range(0, hauteur, 8):
        for x in range(0, largeur, 8):
            if masque[y:y + 8, x:x + 8].mean() > 0.35:
                blocs += 1
    return blocs


def mesurer(hsv: np.ndarray) -> Mesures:
    teinte = hsv[..., 0].astype(np.float32) * 360.0 / 255.0
    saturation = hsv[..., 1].astype(np.float32) / 255.0
    valeur = hsv[..., 2].astype(np.float32) / 255.0

    vert = (teinte >= 65) & (teinte <= 170) & (saturation > 0.18) & (valeur > 0.15)
    jaune = (teinte >= 40) & (teinte < 65) & (saturation > 0.30) & (valeur > 0.35)
    brun = (teinte >= 5) & (teinte < 40) & (saturation > 0.25) & (valeur > 0.08) & (valeur < 0.70)
    tissu = vert | jaune | brun

    total = float(hsv.shape[0] * hsv.shape[1])
    pixels_tissu = float(tissu.sum())

    # Le feutrage blanc n'est cherché qu'à l'intérieur du cadre de la feuille,
    # pour ne pas confondre un fond blanc avec de l'oïdium.
    part_blanc = 0.0
    if vert.any():
        lignes = np.where(vert.any(axis=1))[0]
        colonnes = np.where(vert.any(axis=0))[0]
        y0, y1 = lignes[0], lignes[-1] + 1
        x0, x1 = colonnes[0], colonnes[-1] + 1
        marge_y = max(1, (y1 - y0) // 8)
        marge_x = max(1, (x1 - x0) // 8)
        zone = (slice(y0 + marge_y, max(y0 + marge_y + 1, y1 - marge_y)),
                slice(x0 + marge_x, max(x0 + marge_x + 1, x1 - marge_x)))
        blanc = (saturation[zone] < 0.14) & (valeur[zone] > 0.72)
        tissu_zone = float(tissu[zone].sum())
        if tissu_zone > 0:
            part_blanc = float(blanc.sum()) / (tissu_zone + float(blanc.sum()))

    if pixels_tissu == 0:
        return Mesures(0.0, 0.0, 0.0, 0.0, part_blanc, 0)

    return Mesures(
        part_feuille=pixels_tissu / total,
        part_vert=float(vert.sum()) / pixels_tissu,
        part_jaune=float(jaune.sum()) / pixels_tissu,
        part_brun=float(brun.sum()) / pixels_tissu,
        part_blanc=part_blanc,
        nombre_taches=_compter_taches(brun.astype(np.float32)),
    )


def _maladie_taches(culture: str) -> tuple[str, str]:
    if any(mot in culture for mot in ("tomate", "pomme de terre", "patate", "batata")):
        return (
            "Mildiou (Phytophthora infestans) probable",
            "Retirez et détruisez les feuilles atteintes, évitez d'arroser le feuillage, "
            "aérez les rangs et appliquez un fongicide à base de cuivre homologué.",
        )
    if any(mot in culture for mot in ("olivier", "olive", "zitoun")):
        return (
            "Œil de paon (Spilocaea oleagina) probable",
            "Taillez pour aérer la frondaison, ramassez les feuilles tombées et faites "
            "un traitement cuprique à l'automne puis à la fin de l'hiver.",
        )
    if any(mot in culture for mot in ("orange", "citron", "mandarine", "agrume", "clementine")):
        return (
            "Alternariose des agrumes probable",
            "Supprimez les rameaux atteints, limitez l'humidité au sol et appliquez un "
            "fongicide adapté aux agrumes après avis d'un technicien.",
        )
    if any(mot in culture for mot in ("piment", "poivron", "felfel")):
        return (
            "Taches bactériennes du piment probables",
            "Éliminez les plants très atteints, désinfectez les outils et évitez "
            "l'irrigation par aspersion.",
        )
    return (
        "Taches foliaires fongiques probables",
        "Isolez les plants touchés, retirez les feuilles tachées et consultez un "
        "technicien agricole pour choisir le traitement adapté.",
    )


def diagnostiquer(contenu: bytes, nom_culture: str, message: str | None = None) -> dict:
    mesures = mesurer(charger_image(contenu))
    culture = _normaliser(nom_culture)
    details = mesures.en_dict()

    if mesures.part_feuille < 0.05:
        return {
            "maladie_detectee": "Feuille non détectée",
            "indice_confiance": 0.2,
            "recommandations": "Reprenez la photo en plein jour, une seule feuille bien cadrée "
                               "sur un fond uni, sans flou.",
            "details": details,
            "modele": MODELE,
        }

    symptomes = {
        "brun": mesures.part_brun,
        "jaune": mesures.part_jaune,
        "blanc": mesures.part_blanc,
    }
    dominant = max(symptomes, key=symptomes.get)
    intensite = symptomes[dominant]
    second = sorted(symptomes.values(), reverse=True)[1]
    # Plus le symptôme dominant se détache des autres, plus on est sûr.
    nettete = max(0.0, intensite - second)

    if mesures.part_vert >= 0.85 and intensite < 0.06:
        confiance = min(0.95, 0.70 + (mesures.part_vert - 0.85) * 1.5)
        return {
            "maladie_detectee": "Aucune maladie visible (feuille saine)",
            "indice_confiance": round(confiance, 2),
            "recommandations": "La feuille paraît saine. Continuez la surveillance hebdomadaire "
                               "et un arrosage au pied.",
            "details": details,
            "modele": MODELE,
        }

    if dominant == "brun" and intensite >= 0.08:
        maladie, conseil = _maladie_taches(culture)
        confiance = 0.55 + min(0.25, intensite) + min(0.15, nettete) + (0.05 if mesures.nombre_taches >= 3 else 0)
    elif dominant == "blanc" and intensite >= 0.08:
        maladie = "Oïdium (feutrage blanc) probable"
        conseil = ("Retirez les feuilles couvertes de feutrage, améliorez l'aération et appliquez "
                   "du soufre ou un fongicide anti-oïdium homologué.")
        confiance = 0.50 + min(0.25, intensite) + min(0.15, nettete)
    elif dominant == "jaune" and intensite >= 0.12:
        maladie = "Chlorose (carence nutritive ou stress hydrique) probable"
        conseil = ("Vérifiez l'arrosage et le drainage, puis apportez un engrais azoté ou un "
                   "chélate de fer selon l'analyse du sol.")
        confiance = 0.50 + min(0.25, intensite) + min(0.15, nettete)
    else:
        maladie = "Symptômes légers, diagnostic incertain"
        conseil = ("Les signes sont faibles. Surveillez l'évolution sur quelques jours et "
                   "envoyez une nouvelle photo plus nette si les taches s'étendent.")
        confiance = 0.40 + min(0.2, intensite)

    if message:
        conseil += " Remarque prise en compte : « " + message.strip()[:200] + " »."

    return {
        "maladie_detectee": maladie,
        "indice_confiance": round(min(confiance, 0.95), 2),
        "recommandations": conseil,
        "details": details,
        "modele": MODELE,
    }
