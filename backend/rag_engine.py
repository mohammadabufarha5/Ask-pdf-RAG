import os
import time

from google import genai

GEMINI_API_KEY = os.environ["GEMINI_API_KEY"]
client = genai.Client(api_key=GEMINI_API_KEY)
LLM_MODEL = "gemini-2.5-flash"

PROMPT_TEMPLATE = """You are a helpful assistant that answers questions about a document.
Use ONLY the provided context to answer. If the context doesn't contain enough information, say so.
Always cite which page(s) your answer comes from.

Context:
{context}

Question: {question}

Answer:"""


def build_context(chunks: list[dict]) -> str:
    """Format retrieved chunks into a context string."""
    parts = []
    for chunk in chunks:
        parts.append(f"[Page {chunk['page']}]: {chunk['text']}")
    return "\n\n".join(parts)


def llm_call(prompt: str, max_retries=5, base_wait=1) -> str:
    """Call Gemini with retries and exponential backoff."""
    for attempt in range(1, max_retries + 1):
        try:
            resp = client.models.generate_content(
                model=LLM_MODEL,
                contents=prompt,
            )
            return resp.text.strip()
        except Exception as e:
            wait = base_wait * attempt
            print(f"[LLM ERROR] Attempt {attempt}/{max_retries}: {e}. Retrying in {wait}s...")
            time.sleep(wait)

    return "Sorry, the LLM service is temporarily unavailable. Please try again."


async def generate_answer(question: str, chunks: list[dict]) -> dict:
    """Generate an answer using Gemini."""
    context = build_context(chunks)
    prompt = PROMPT_TEMPLATE.format(context=context, question=question)
    answer = llm_call(prompt)

    return {
        "answer": answer,
        "sources": [
            {"page": c["page"], "text": c["text"], "relevance": round(1 - c["distance"], 3)}
            for c in chunks
        ],
    }
