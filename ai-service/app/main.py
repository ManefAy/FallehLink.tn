"""Service IA FellahLink (FastAPI), appelé par Laravel en REST/JSON.

Lancement : uvicorn app.main:app --host 127.0.0.1 --port 8001
Documentation interactive : http://127.0.0.1:8001/docs
"""

from __future__ import annotations

from datetime import date

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from pydantic import BaseModel, Field

from . import chatbot, diagnostic, prevision

TAILLE_MAX_IMAGE = 5 * 1024 * 1024

app = FastAPI(
    title="FellahLink — Service IA",
    version="1.0.0",
    description="Diagnostic foliaire, assistant d'achat et prévision de la demande pour FellahLink.",
)


class QuestionChatbot(BaseModel):
    question: str = Field(min_length=1, max_length=1000)
    contexte: dict | None = None


class Vente(BaseModel):
    date: date
    quantite: float = Field(ge=0)


class LotRecolte(BaseModel):
    id: int | None = None
    date_peremption: date | None = None
    quantite_restante: float = 0


class ProduitPrevision(BaseModel):
    id: int
    nom: str
    unite: str | None = None
    stock_disponible: float = 0
    ventes: list[Vente] = []
    recoltes: list[LotRecolte] = []


class DemandePrevision(BaseModel):
    horizon_jours: int = Field(default=7, ge=1, le=30)
    historique_jours: int = Field(default=56, ge=7, le=365)
    date_reference: date | None = None
    produits: list[ProduitPrevision]


@app.get("/health")
def sante() -> dict:
    return {"status": "ok", "service": "fellahlink-ai", "modele_diagnostic": diagnostic.MODELE}


@app.post("/api/v1/diagnostic-plante")
async def diagnostic_plante(
    image: UploadFile = File(...),
    nom_culture: str = Form(...),
    message_agriculteur: str | None = Form(None),
) -> dict:
    contenu = await image.read()
    if not contenu:
        raise HTTPException(status_code=422, detail="Image vide.")
    if len(contenu) > TAILLE_MAX_IMAGE:
        raise HTTPException(status_code=413, detail="Image trop lourde (5 Mo maximum).")
    try:
        return diagnostic.diagnostiquer(contenu, nom_culture, message_agriculteur)
    except diagnostic.ImageInvalide as erreur:
        raise HTTPException(status_code=422, detail=str(erreur)) from erreur


@app.post("/api/v1/chatbot")
def assistant_achat(demande: QuestionChatbot) -> dict:
    return chatbot.repondre(demande.question, demande.contexte)


@app.post("/api/v1/prevision-demande")
def prevision_demande(demande: DemandePrevision) -> dict:
    produits = [p.model_dump(mode="json") for p in demande.produits]
    return prevision.prevoir(produits, demande.horizon_jours, demande.historique_jours, demande.date_reference)
