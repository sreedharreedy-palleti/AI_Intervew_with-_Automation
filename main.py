import os
import sys
import subprocess
from pathlib import Path

# Resolve paths
root_dir = Path(__file__).resolve().parent
backend_dir = root_dir / "Backend"
frontend_dir = root_dir / "Frontend"

if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

def run_backend():
    os.chdir(str(backend_dir))
    import uvicorn
    print("[AI Interview Platform] Starting Backend on http://localhost:8000 ...")
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)

def run_frontend():
    print("[AI Interview Platform] Starting Frontend on http://localhost:5173 ...")
    subprocess.run(["npm", "run", "dev"], cwd=str(frontend_dir), shell=True)

def run_dev():
    print("==========================================================")
    print("  Starting AI Interview Platform (Backend & Frontend)     ")
    print("==========================================================")
    print("  * Frontend UI:   http://localhost:5173")
    print("  * Backend API:   http://localhost:8000")
    print("  * Swagger Docs:  http://localhost:8000/docs")
    print("==========================================================")
    frontend_proc = subprocess.Popen(["npm", "run", "dev"], cwd=str(frontend_dir), shell=True)
    try:
        run_backend()
    finally:
        try:
            frontend_proc.terminate()
        except Exception:
            pass

if __name__ == "__main__":
    action = sys.argv[1].lower() if len(sys.argv) > 1 else "backend"
    if action in ("dev", "--dev", "all", "--all"):
        run_dev()
    elif action in ("frontend", "--frontend"):
        run_frontend()
    else:
        run_backend()

