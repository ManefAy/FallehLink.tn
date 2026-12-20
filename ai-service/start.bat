@echo off
REM Lance le service IA FellahLink sur http://127.0.0.1:8001 (Windows)
cd /d %~dp0
if not exist .venv (
    python -m venv .venv
    .venv\Scripts\python -m pip install -r requirements.txt
)
.venv\Scripts\python -m uvicorn app.main:app --host 127.0.0.1 --port 8001 --reload
