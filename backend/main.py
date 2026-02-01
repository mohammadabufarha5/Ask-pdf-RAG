import os
import shutil
import uuid

from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from pdf_processor import process_pdf
from rag_engine import generate_answer
from vector_store import VectorStore

app = FastAPI(title="RAG Document Q&A")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = "./uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

store = VectorStore()
document_ready = False


class QuestionRequest(BaseModel):
    question: str


@app.get("/health")
def health():
    return {"status": "ok", "document_loaded": document_ready}


@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    global document_ready

    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")

    file_path = os.path.join(UPLOAD_DIR, f"{uuid.uuid4()}.pdf")
    with open(file_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    try:
        chunks = process_pdf(file_path)
        if not chunks:
            raise HTTPException(status_code=400, detail="Could not extract text from PDF.")

        store.clear()
        store.create_collection("document")
        store.add_chunks(chunks)
        document_ready = True

        return {
            "message": "Document processed successfully",
            "filename": file.filename,
            "chunks": len(chunks),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        os.remove(file_path)


@app.post("/ask")
async def ask_question(req: QuestionRequest):
    if not document_ready:
        raise HTTPException(status_code=400, detail="No document uploaded yet.")

    if not req.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")

    try:
        chunks = store.query(req.question, n_results=5)
        result = await generate_answer(req.question, chunks)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
