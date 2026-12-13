
import os
import json
import uuid
from datetime import datetime, timezone
from fastapi import FastAPI, UploadFile, File, Form, BackgroundTasks, HTTPException
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="TELEMETRA API",
    description="Intelligent Process Documentation",
    version="1.0.0"
)

# Allow frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "backend/uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Temporary in-memory job storage
jobs = {}


@app.get("/")
def home():
    return {
        "message": "Welcome to TELEMETRA API!",
        "status": "Backend is running successfully"
    }


@app.get("/api/health")
def health_check():
    return {"status": "healthy"}


@app.get("/api/sop/templates")
def get_templates():
    return [
        {"id": "standard", "name": "Standard SOP"},
        {"id": "technical", "name": "Technical SOP"},
        {"id": "safety", "name": "Safety SOP"}
    ]


def complete_job(job_id, filename, settings):
    """Create a demonstration SOP result."""
    jobs[job_id]["stage"] = "sop"
    jobs[job_id]["progress"] = 100

    jobs[job_id]["result"] = {
        "id": job_id,
        "title": f"SOP - {filename}",
        "sourceVideo": filename,
        "createdAt": datetime.now(timezone.utc).isoformat(),
        "settings": settings,
        "steps": [
            {
                "step": 1,
                "title": "Review the source video",
                "description": "Review the uploaded process video and identify the operations shown.",
                "timestamp": "00:00"
            },
            {
                "step": 2,
                "title": "Identify process activities",
                "description": "Document the visible activities, tools and materials for human verification.",
                "timestamp": "00:10"
            },
            {
                "step": 3,
                "title": "Verify the procedure",
                "description": "Have a qualified person verify the sequence, safety precautions and quality requirements.",
                "timestamp": "00:20"
            }
        ],
        "notice": "Demonstration draft only. This is not AI video analysis. Verify all steps before operational use."
    }

    jobs[job_id]["status"] = "completed"


@app.post("/api/sop/generate")
async def generate_sop(
    background_tasks: BackgroundTasks,
    video: UploadFile = File(...),
    settings: str = Form("{}")
):
    if not video.filename:
        raise HTTPException(status_code=400, detail="No video filename provided")

    try:
        parsed_settings = json.loads(settings)
    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="Invalid settings JSON")

    job_id = str(uuid.uuid4())
    safe_filename = os.path.basename(video.filename)
    file_path = os.path.join(UPLOAD_DIR, f"{job_id}_{safe_filename}")

    try:
        with open(file_path, "wb") as output:
            while chunk := await video.read(1024 * 1024):
                output.write(chunk)
    finally:
        await video.close()

    jobs[job_id] = {
        "status": "processing",
        "stage": "frames",
        "progress": 50,
        "result": None,
        "error": None,
        "filename": safe_filename
    }

    background_tasks.add_task(
        complete_job, job_id, safe_filename, parsed_settings
    )

    return {"jobId": job_id}


@app.post("/api/sop/generate-sample")
def generate_sample(background_tasks: BackgroundTasks, payload: dict):
    settings = payload.get("settings", {})
    job_id = str(uuid.uuid4())

    jobs[job_id] = {
        "status": "processing",
        "stage": "frames",
        "progress": 50,
        "result": None,
        "error": None
    }

    background_tasks.add_task(
        complete_job, job_id, "sample_process_video.mp4", settings
    )

    return {"jobId": job_id}


@app.get("/api/sop/jobs/{job_id}")
def get_job(job_id: str):
    job = jobs.get(job_id)

    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    return {
        "status": job["status"],
        "stage": job["stage"],
        "progress": job["progress"],
        "result": job["result"],
        "error": job["error"]
    }
