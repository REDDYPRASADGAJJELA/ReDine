
from fastapi import APIRouter, UploadFile, File, HTTPException
import os
import shutil
from uuid import uuid4

router = APIRouter(
    prefix="/upload",
    tags=["Upload"]
)


# =====================================
# Upload Configuration
# =====================================
UPLOAD_FOLDER = os.getenv("UPLOAD_FOLDER", "/app/uploads")

os.makedirs(UPLOAD_FOLDER, exist_ok=True)


# =====================================
# Upload Image
# =====================================
@router.post("/image")
async def upload_image(file: UploadFile = File(...)):

    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=400,
            detail="Only image files are allowed."
        )

    ext = os.path.splitext(file.filename or "")[1] or ".jpg"
    filename = f"{uuid4()}{ext}"

    filepath = os.path.join(UPLOAD_FOLDER, filename)

    try:
        with open(filepath, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Failed to save uploaded image."
        )

    finally:
        await file.close()

    return {
        "filename": filename,
        "image_url": f"/uploads/{filename}"
    }
