from fastapi import APIRouter,Depends,HTTPException,status
from uuid import UUID
from sqlalchemy.orm import Session

from app.dependencies import get_current_user, get_db
from app.models.student_profile import Student_ProfileTable
from app.schemas.student import StudentRequestAdmin, studentPhoneRequest



router = APIRouter(prefix="/Student", tags=["Student"])

@router.get("/studentAll")
def Student_all(db: Session = Depends(get_db),current_user = Depends(get_current_user)):
    
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin Only")
    
    all = db.query(Student_ProfileTable).all()
    
    return all

@router.get("/Find-student/{id}")
def find_student(id:UUID ,db: Session = Depends(get_db),current_user = Depends(get_current_user)):
    
    if current_user.role not in ["student", "admin"]:
        raise HTTPException(status_code=403, detail="Invalid Role")
    
    id = db.query(Student_ProfileTable).filter(Student_ProfileTable.student_id == id).first()
    
    return id

@router.get("/me")
def my_profile(db: Session = Depends(get_db), current_user = Depends(get_current_user)):

    if current_user.role not in ["student", "admin"]:
        raise HTTPException(status_code=403, detail="Invalid Role")

    profile = db.query(Student_ProfileTable).filter(
        Student_ProfileTable.user_id == current_user.user_id
    ).first()

    if not profile:
        raise HTTPException(status_code=404, detail="Student profile not found")

    return profile

@router.put("/Update-student/{id}")
def update_student(id: UUID, request: studentPhoneRequest, db:Session = Depends(get_db),current_user = Depends(get_current_user)):
    
    if current_user.role not in ["student", "admin"]:
        raise HTTPException(status_code=403, detail="Invalid Role")
    
    student = db.query(Student_ProfileTable).filter(Student_ProfileTable.student_id == id).first()

    if not student:
        raise HTTPException(status_code=404, detail="Student not found")

    if current_user.role == "student" and student.user_id != current_user.user_id:
        raise HTTPException(status_code=403, detail="You can only update your own profile")

    student.phone = request.phone
    db.commit()
    db.refresh(student)
    
    return {"message": "Phone number updated", "student": student}

@router.put("/Update-student-admin/{id}")
def update_admin(id:UUID, request:StudentRequestAdmin, db: Session = Depends(get_db),current_user = Depends(get_current_user)):
    
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin Only")
    
    student = db.query(Student_ProfileTable).filter(Student_ProfileTable.student_id == id).first()
    
    if not student:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND)
    
    student.firstname = request.firstname
    student.lastname = request.lastname
    student.phone = request.phone
    student.date_of_birth = request.date_of_birth
    db.commit()
    db.refresh(student)
    
    return {"message": "Student updated successfully", "student": student}
    
    
        

