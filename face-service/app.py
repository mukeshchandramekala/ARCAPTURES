import os
import tempfile
from pathlib import Path
import warnings

from deepface import DeepFace
from fastapi import FastAPI, File, HTTPException, UploadFile
from PIL import Image, UnidentifiedImageError

app = FastAPI(title="AR CAPTURES face embedding service", docs_url=None, redoc_url=None)
Image.MAX_IMAGE_PIXELS = 25_000_000
warnings.simplefilter("error", Image.DecompressionBombWarning)


@app.get("/health")
def health():
    return {"status": "ok", "model": "Facenet512", "detector": "retinaface"}


@app.post("/embed")
async def embed(file: UploadFile = File(...)):
    contents = await file.read(15 * 1024 * 1024 + 1)
    if not contents or len(contents) > 15 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Image must be less than 15 MB.")

    try:
        with Image.open(__import__("io").BytesIO(contents)) as image:
            image.verify()
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError, Image.DecompressionBombWarning):
        raise HTTPException(status_code=400, detail="This is not a valid image.")

    suffix = Path(file.filename or "image.jpg").suffix[:10] or ".jpg"
    temporary_path = None
    try:
        with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as temporary:
            temporary.write(contents)
            temporary_path = temporary.name
        representations = DeepFace.represent(
            img_path=temporary_path,
            model_name="Facenet512",
            detector_backend="retinaface",
            enforce_detection=True,
            align=True,
        )
        return {"embeddings": [item["embedding"] for item in representations]}
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error))
    except Exception as error:
        print(f"Face embedding error: {error}", flush=True)
        raise HTTPException(status_code=503, detail="Face recognition could not process this image.")
    finally:
        if temporary_path:
            try:
                os.unlink(temporary_path)
            except FileNotFoundError:
                pass
