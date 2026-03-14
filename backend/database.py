from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# 1. Student Database
student_engine = create_engine(
    "sqlite:///./student_v2.db", connect_args={"check_same_thread": False}
)
StudentSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=student_engine)
BaseStudent = declarative_base()

# 2. Faculty Database
faculty_engine = create_engine(
    "sqlite:///./faculty_v2.db", connect_args={"check_same_thread": False}
)
FacultySessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=faculty_engine)
BaseFaculty = declarative_base()

def get_student_db():
    db = StudentSessionLocal()
    try:
        yield db
    finally:
        db.close()

def get_faculty_db():
    db = FacultySessionLocal()
    try:
        yield db
    finally:
        db.close()
