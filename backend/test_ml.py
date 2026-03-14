import traceback
import ml_service

try:
    print(ml_service.check_plagiarism('Neural networks are computational models inspired by animals.'))
except Exception as e:
    print(traceback.format_exc())
