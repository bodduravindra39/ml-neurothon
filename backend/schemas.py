from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class AnalysisRequest(BaseModel):
    text: str
    student_id: Optional[str] = "unknown"
    assignment_title: Optional[str] = "Assignment"
    max_marks: Optional[int] = 100

class MatchDetail(BaseModel):
    sentence: str
    source_sentence: str
    similarity_percentage: float
    is_plagiarized: bool
    source_type: Optional[str] = "local"
    source_url: Optional[str] = None

class AnalysisResponse(BaseModel):
    id: int
    similarity_score: float
    status: str
    message: str
    student_id: str
    best_match: dict
    assignment_title: str
    max_marks: int
    matches: List[MatchDetail]
    latency_ms: int

class HistoryItem(BaseModel):
    id: int
    student_id: str
    text_input: str
    similarity_score: float
    status: str
    created_at: datetime
    
    class Config:
        from_attributes = True

class FacultyReviewRequest(BaseModel):
    submission_id: int
    faculty_id: str
    action_taken: str
    comments: str
    marks_awarded: Optional[int] = None
    
class FacultyReviewResponse(BaseModel):
    id: int
    submission_id: int
    reviewed_by: str
    action_taken: str
    faculty_comments: str
    created_at: datetime

    class Config:
        from_attributes = True
