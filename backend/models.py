from sqlalchemy import Column, Integer, String, Float, Text, DateTime, Boolean, func
from datetime import datetime
from database import BaseStudent, BaseFaculty

class StudentSubmission(BaseStudent):
    __tablename__ = "student_submissions"

    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(String, index=True)
    assignment_title = Column(String, default="Assignment")
    max_marks = Column(Integer, default=100)
    text_input = Column(Text)
    similarity_score = Column(Float)
    status = Column(String)  # Clean, Suspicious, Plagiarized
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class FacultyRecord(BaseFaculty):
    __tablename__ = "faculty_records"

    id = Column(Integer, primary_key=True, index=True)
    submission_id = Column(Integer, index=True) 
    faculty_id = Column(String, index=True)
    action_taken = Column(String)
    comments = Column(Text)
    marks_awarded = Column(Integer, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
