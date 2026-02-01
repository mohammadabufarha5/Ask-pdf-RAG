import fitz  # PyMuPDF


def extract_text_by_page(pdf_path: str) -> list[dict]:
    """Extract text from each page of a PDF."""
    doc = fitz.open(pdf_path)
    pages = []
    for page_num in range(len(doc)):
        page = doc[page_num]
        text = page.get_text()
        if text.strip():
            pages.append({"page": page_num + 1, "text": text})
    doc.close()
    return pages


def chunk_text(pages: list[dict], chunk_size: int = 500, overlap: int = 50) -> list[dict]:
    """Split page texts into overlapping word-based chunks with metadata."""
    chunks = []
    chunk_id = 0

    for page_data in pages:
        page_num = page_data["page"]
        words = page_data["text"].split()

        for i in range(0, len(words), chunk_size - overlap):
            chunk_words = words[i : i + chunk_size]
            if len(chunk_words) < 20:
                continue
            chunk_text = " ".join(chunk_words)
            chunks.append({
                "id": f"chunk_{chunk_id}",
                "text": chunk_text,
                "page": page_num,
                "chunk_index": chunk_id,
            })
            chunk_id += 1

    return chunks


def process_pdf(pdf_path: str) -> list[dict]:
    """Full pipeline: extract text and chunk it."""
    pages = extract_text_by_page(pdf_path)
    return chunk_text(pages)
