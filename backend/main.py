from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import database
import models
import schemas
import ml_service
import retrieval_service

# Create DB schemas
database.BaseStudent.metadata.create_all(bind=database.student_engine)
database.BaseFaculty.metadata.create_all(bind=database.faculty_engine)

app = FastAPI(title="Deep Learning Plagiarism Detection API")

# Setup CORS for Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to the AI Plagiarism Detection API"}

@app.post("/api/analyze", response_model=schemas.AnalysisResponse)
def analyze_text(request: schemas.AnalysisRequest, db: Session = Depends(database.get_student_db)):
    """
    Analyzes student assignments for plagiarism using Deep Learning on local + external sources.
    """
    import time
    start_time = time.time()
    
    text = request.text
    if not text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")
        
    sentences = [s.strip() for s in text.replace('!', '.').replace('?', '.').split('.') if s.strip()]
    
    matches = []
    total_similarity = 0
    
    # 1. Simulate External Source Retrieval (e.g., Telugu/Hindi/English novels/papers)
    # We pass the full objects now, not just texts, so ml_service can pull out the urls
    external_docs = retrieval_service.fetch_external_content(text)
    
    for sentence in sentences:
        match_info = ml_service.check_plagiarism(sentence, external_docs)
        if "error" in match_info:
             raise HTTPException(status_code=500, detail=f"ML Models Error: {match_info['error']}")
             
        if match_info["is_plagiarized"] or match_info["similarity_percentage"] > 25:
            matches.append({
                "sentence": sentence,
                "source_sentence": match_info["source_sentence"],
                "similarity_percentage": match_info["similarity_percentage"],
                "is_plagiarized": match_info["is_plagiarized"],
                "source_type": match_info.get("source_type", "local database"),
                "source_url": match_info.get("source_url", None)
            })
                
        # Accruing similarity to calculate overall average
        if match_info["similarity_percentage"] > 0:
            total_similarity += match_info["similarity_percentage"]
        
    # Calculate overall stats
    overall_similarity = 0
    if len(sentences) > 0:
        overall_similarity = total_similarity / len(sentences)
        
    overall_similarity = min(overall_similarity, 100)
    
    status = "Clean"
    if overall_similarity > 40: # Deep learning sim threshold is different, >40 is quite plagiarized for an entire text average
        status = "Plagiarized"
    elif overall_similarity > 20:
        status = "Suspicious"
        
    # Save History in Student Database
    new_submission = models.StudentSubmission(
        student_id=request.student_id,
        assignment_title=request.assignment_title,
        max_marks=request.max_marks,
        text_input=text[:500] + "..." if len(text) > 500 else text,
        similarity_score=overall_similarity,
        status=status
    )
    db.add(new_submission)
    db.commit()
    db.refresh(new_submission)
    
    latency_ms = int((time.time() - start_time) * 1000)
    
    best_match = matches[0] if matches else {}
    
    return {
        "id": new_submission.id,
        "similarity_score": round(overall_similarity, 2),
        "status": status,
        "message": "Analysis Complete",
        "student_id": request.student_id,
        "best_match": best_match,
        "assignment_title": request.assignment_title,
        "max_marks": request.max_marks,
        "matches": matches,
        "latency_ms": latency_ms
    }

@app.get("/api/history", response_model=list[schemas.HistoryItem])
def get_history(db: Session = Depends(database.get_student_db), skip: int = 0, limit: int = 20):
    """
    Fetch student prediction history.
    """
    history = db.query(models.StudentSubmission).order_by(models.StudentSubmission.created_at.desc()).offset(skip).limit(limit).all()
    return history


@app.get("/api/faculty/submissions", response_model=list[schemas.HistoryItem])
def get_faculty_submissions(db: Session = Depends(database.get_student_db), skip: int = 0, limit: int = 50):
    """
    Fetch all student submissions for faculty review.
    """
    return db.query(models.StudentSubmission).order_by(models.StudentSubmission.created_at.desc()).offset(skip).limit(limit).all()

@app.post("/api/faculty/review", response_model=dict)
def add_faculty_review(request: schemas.FacultyReviewRequest, db: Session = Depends(database.get_faculty_db)):
    """
    Faculty submits a manual review of a flagged submission.
    """
    new_record = models.FacultyRecord(
        submission_id=request.submission_id,
        faculty_id=request.faculty_id,
        action_taken=request.action_taken,
        comments=request.comments,
        marks_awarded=request.marks_awarded
    )
    db.add(new_record)
    db.commit()
    db.refresh(new_record)
    return {
        "id": new_record.id,
        "status": "Success",
        "message": "Faculty review saved successfully"
    }

@app.get("/api/literature")
def get_literature_archive():
    """
    Fetch all available external literature sources (novels, papers) for the frontend archive viewer.
    """
    return retrieval_service.EXTERNAL_SOURCES
