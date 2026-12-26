
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from sentence_transformers import SentenceTransformer
import numpy as np


MODEL_NAME = "sentence-transformers/all-MiniLM-L6-v2"
MATCH_THRESHOLD = 0.45

model = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    global model

    print("Loading RuralLink semantic AI model...")
    model = SentenceTransformer(MODEL_NAME)
    print("RuralLink AI model loaded successfully!")

    yield

    model = None


app = FastAPI(
    title="RuralLink AI Intelligence Engine",
    description="Semantic skill matching and workforce skill-gap analysis",
    version="1.1.0",
    lifespan=lifespan
)


class MatchRequest(BaseModel):
    worker_skills: list[str] = Field(default_factory=list)
    job_skills: list[str] = Field(default_factory=list)


class SkillGapRequest(BaseModel):
    worker_skills: list[str] = Field(default_factory=list)
    vacancies: list[list[str]] = Field(default_factory=list)


def clean_skills(skills):
    cleaned = []
    seen = set()

    for skill in skills:
        if isinstance(skill, str):
            skill = skill.strip()
            key = skill.lower()

            if skill and key not in seen:
                cleaned.append(skill)
                seen.add(key)

    return cleaned


def analyse_skills(worker_skills, job_skills):

    if not worker_skills or not job_skills:
        return {
            "matched_skills": [],
            "missing_skills": job_skills,
            "skill_analysis": [],
            "match_percentage": 0
        }

    worker_embeddings = model.encode(
        worker_skills,
        convert_to_numpy=True,
        normalize_embeddings=True
    )

    job_embeddings = model.encode(
        job_skills,
        convert_to_numpy=True,
        normalize_embeddings=True
    )

    similarity_matrix = np.matmul(
        job_embeddings,
        worker_embeddings.T
    )

    matched_skills = []
    missing_skills = []
    skill_analysis = []

    for index, job_skill in enumerate(job_skills):

        best_index = int(
            np.argmax(similarity_matrix[index])
        )

        similarity = float(
            similarity_matrix[index][best_index]
        )

        similarity = max(0.0, min(1.0, similarity))

        matched = similarity >= MATCH_THRESHOLD

        skill_analysis.append({
            "required_skill": job_skill,
            "closest_worker_skill": (
                worker_skills[best_index] if matched else None
            ),
            "similarity": round(similarity, 4),
            "matched": matched
        })

        if matched:
            matched_skills.append(job_skill)
        else:
            missing_skills.append(job_skill)

    percentage = round(
        len(matched_skills) / len(job_skills) * 100,
        2
    )

    return {
        "matched_skills": matched_skills,
        "missing_skills": missing_skills,
        "skill_analysis": skill_analysis,
        "match_percentage": percentage
    }


@app.get("/health")
def health():
    return {
        "status": "ok",
        "service": "RuralLink AI Engine",
        "model_loaded": model is not None
    }


@app.post("/match")
def match_skills(request: MatchRequest):

    if model is None:
        raise HTTPException(
            status_code=503,
            detail="AI model is not loaded yet"
        )

    worker_skills = clean_skills(request.worker_skills)
    job_skills = clean_skills(request.job_skills)

    result = analyse_skills(worker_skills, job_skills)

    return {
        "success": True,
        "engine": "sentence-transformers",
        "model": MODEL_NAME,
        **result
    }


@app.post("/skill-gap")
def skill_gap_analysis(request: SkillGapRequest):

    if model is None:
        raise HTTPException(
            status_code=503,
            detail="AI model is not loaded yet"
        )

    worker_skills = clean_skills(request.worker_skills)

    vacancies = [
        clean_skills(skills)
        for skills in request.vacancies
    ]

    vacancies = [skills for skills in vacancies if skills]

    if not vacancies:
        return {
            "success": True,
            "engine": "sentence-transformers",
            "total_vacancies_analysed": 0,
            "existing_skills": worker_skills,
            "skill_gaps": [],
            "message": "No open vacancies contain skill data."
        }

    demand = {}

    for vacancy in vacancies:
        for skill in vacancy:
            key = skill.lower()

            if key not in demand:
                demand[key] = {
                    "skill": skill,
                    "demand_count": 0
                }

            # Count each skill once per vacancy.
            demand[key]["demand_count"] += 1

    demanded_skills = [
        item["skill"] for item in demand.values()
    ]

    analysis = analyse_skills(
        worker_skills,
        demanded_skills
    )

    missing_lookup = {
        skill.lower()
        for skill in analysis["missing_skills"]
    }

    skill_gaps = []

    for item in demand.values():

        if item["skill"].lower() in missing_lookup:

            skill_gaps.append({
                "skill": item["skill"],
                "demand_count": item["demand_count"],
                "priority": (
                    "High" if item["demand_count"] >= 3
                    else "Medium" if item["demand_count"] >= 2
                    else "Emerging"
                )
            })

    skill_gaps.sort(
        key=lambda item: (
            item["demand_count"],
            item["skill"].lower()
        ),
        reverse=True
    )

    return {
        "success": True,
        "engine": "sentence-transformers",
        "model": MODEL_NAME,
        "total_vacancies_analysed": len(vacancies),
        "existing_skills": worker_skills,
        "matched_skills": analysis["matched_skills"],
        "skill_gaps": skill_gaps,
        "message": (
            "Skill gaps ranked using demand across open vacancies."
        )
    }
