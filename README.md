# Document Q&A — RAG-Powered PDF Question Answering

A full-stack application that lets you upload a PDF document and ask natural language questions about its content. Answers are generated using Retrieval Augmented Generation (RAG) with source citations so you can verify every claim.

## How It Works

1. **Upload** a PDF — the text is extracted, split into overlapping chunks, and embedded into a vector database.
2. **Ask** a question — the system retrieves the most relevant chunks via semantic search and feeds them to an LLM.
3. **Get an answer** with page-level citations and an evidence panel showing the exact source passages and their relevance scores.

## Tech Stack

| Layer     | Technology                                      |
| --------- | ----------------------------------------------- |
| Frontend  | React 18, Vite                                  |
| Backend   | Python, FastAPI                                 |
| Embeddings| Google Gemini (`text-embedding-004`)             |
| LLM       | Google Gemini (`gemini-2.5-flash`)               |
| Vector DB | ChromaDB (in-memory)                            |
| PDF Parse | PyMuPDF                                         |

## Project Structure

```
├── backend/
│   ├── main.py              # FastAPI app & API endpoints
│   ├── pdf_processor.py     # PDF text extraction & chunking
│   ├── vector_store.py      # ChromaDB vector store & embeddings
│   ├── rag_engine.py        # RAG pipeline & LLM calls
│   └── requirements.txt
│
└── frontend/
    └── src/
        ├── App.jsx
        └── components/
            ├── FileUpload.jsx      # Drag-and-drop PDF upload
            ├── ChatInterface.jsx   # Chat-style Q&A
            └── EvidencePanel.jsx   # Source evidence display
```

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+
- A [Google Gemini API key](https://ai.google.dev/)

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Create a `.env` file (see `.env.example`):

```
GEMINI_API_KEY=your_key_here
```

Start the server:

```bash
export GEMINI_API_KEY=your_key_here   # or set in .env and use a tool like dotenv
uvicorn main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend dev server runs on `http://localhost:3000` and proxies API requests to the backend on port 8000.

## API Endpoints

| Method | Path      | Description                     |
| ------ | --------- | ------------------------------- |
| GET    | `/health` | Health check & document status  |
| POST   | `/upload` | Upload and process a PDF        |
| POST   | `/ask`    | Ask a question about the document |
