import os

import chromadb
from google import genai

GEMINI_API_KEY = os.environ["GEMINI_API_KEY"]
client = genai.Client(api_key=GEMINI_API_KEY)
EMBED_MODEL = "models/text-embedding-004"


def embed_texts(texts: list[str]) -> list[list[float]]:
    """Generate embeddings using Gemini."""
    results = []
    # Batch in groups of 100 (API limit)
    for i in range(0, len(texts), 100):
        batch = texts[i : i + 100]
        for text in batch:
            try:
                resp = client.models.embed_content(
                    model=EMBED_MODEL,
                    contents=text,
                )
                results.append(resp.embeddings[0].values)
            except Exception as e:
                print(f"[EMBEDDING ERROR] {e}")
                results.append([0.0] * 768)
    return results


class VectorStore:
    def __init__(self):
        self.client = chromadb.Client()
        self.collection = None

    def create_collection(self, name: str) -> None:
        """Create or get a collection."""
        self.collection = self.client.get_or_create_collection(
            name=name,
            metadata={"hnsw:space": "cosine"},
        )

    def add_chunks(self, chunks: list[dict]) -> None:
        """Embed and store document chunks."""
        if not self.collection:
            raise ValueError("No collection created. Call create_collection first.")

        texts = [c["text"] for c in chunks]
        ids = [c["id"] for c in chunks]
        metadatas = [{"page": c["page"], "chunk_index": c["chunk_index"]} for c in chunks]

        embeddings = embed_texts(texts)

        self.collection.add(
            ids=ids,
            embeddings=embeddings,
            documents=texts,
            metadatas=metadatas,
        )

    def query(self, question: str, n_results: int = 5) -> list[dict]:
        """Query the vector store and return relevant chunks."""
        if not self.collection:
            raise ValueError("No collection created. Call create_collection first.")

        query_embedding = embed_texts([question])

        results = self.collection.query(
            query_embeddings=query_embedding,
            n_results=n_results,
            include=["documents", "metadatas", "distances"],
        )

        chunks = []
        for i in range(len(results["ids"][0])):
            chunks.append({
                "id": results["ids"][0][i],
                "text": results["documents"][0][i],
                "page": results["metadatas"][0][i]["page"],
                "distance": results["distances"][0][i],
            })

        return chunks

    def clear(self) -> None:
        """Delete the current collection."""
        if self.collection:
            self.client.delete_collection(self.collection.name)
            self.collection = None
