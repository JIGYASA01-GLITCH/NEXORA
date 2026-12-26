
import logging
import re
from datetime import datetime
from typing import Any

import httpx
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.news_article import NewsArticle

logger = logging.getLogger(__name__)

GEMINI_API_BASE = (
    "https://generativelanguage.googleapis.com/v1beta/models"
)

MAX_CANDIDATES = 300
MAX_EVIDENCE = 6

STOP_WORDS = {
    "about", "after", "also", "among", "and", "are",
    "been", "before", "being", "between", "can", "could",
    "does", "from", "have", "into", "its", "more",
    "most", "other", "should", "that", "their", "there",
    "these", "this", "those", "through", "under", "using",
    "what", "when", "where", "which", "while", "with",
    "would", "will", "the", "for", "how", "why", "who",
    "was", "were", "has", "had", "not", "but", "than",
    "then", "them", "they", "you", "your", "our", "out",
    "is", "in", "on", "of", "to", "by", "as", "at",
}


def tokenize(value: str | None) -> set[str]:
    if not value:
        return set()

    words = re.findall(r"[a-zA-Z0-9]+", value.lower())

    return {
        word
        for word in words
        if len(word) > 2 and word not in STOP_WORDS
    }


def safe_timestamp(value: datetime | None) -> float:
    if value is None:
        return 0.0

    try:
        return value.timestamp()
    except (ValueError, OSError, OverflowError):
        return 0.0


def score_article(article: NewsArticle, query: str) -> int:
    query_terms = tokenize(query)

    if not query_terms:
        return 0

    title = article.title or ""
    description = article.description or ""
    content = article.content or ""
    category = article.category or ""

    title_matches = query_terms & tokenize(title)
    description_matches = query_terms & tokenize(description)
    content_matches = query_terms & tokenize(content)
    category_matches = query_terms & tokenize(category)

    score = (
        len(title_matches) * 5
        + len(description_matches) * 3
        + len(content_matches)
        + len(category_matches) * 2
    )

    searchable_text = " ".join(
        [title, description, content]
    ).lower()

    if query.strip().lower() in searchable_text:
        score += 5

    return score


def retrieve_evidence(
    db: Session,
    query: str,
    limit: int = MAX_EVIDENCE,
) -> list[dict[str, Any]]:
    """
    Retrieve a bounded set of relevant articles using lexical matching.
    This is keyword-based retrieval, not vector or semantic search.
    """

    statement = (
        select(NewsArticle)
        .order_by(NewsArticle.published_at.desc())
        .limit(MAX_CANDIDATES)
    )

    articles = db.scalars(statement).all()

    ranked: list[tuple[int, NewsArticle]] = []

    for article in articles:
        score = score_article(article, query)

        if score > 0:
            ranked.append((score, article))

    ranked.sort(
        key=lambda item: (
            item[0],
            safe_timestamp(item[1].published_at),
        ),
        reverse=True,
    )

    evidence: list[dict[str, Any]] = []

    for index, (score, article) in enumerate(
        ranked[:limit],
        start=1,
    ):
        evidence.append({
            "reference": f"S{index}",
            "article_id": str(article.id),
            "title": article.title or "Untitled article",
            "source_name": article.source_name or "Unknown publisher",
            "url": article.url,
            "published_at": (
                article.published_at.isoformat()
                if article.published_at
                else None
            ),
            "category": article.category,
            "relevance_score": score,
            "description": (article.description or "")[:1800],
            "content": (article.content or "")[:2500],
        })

    return evidence


def extract_gemini_answer(payload: dict[str, Any]) -> str:
    candidates = payload.get("candidates") or []

    if not candidates:
        prompt_feedback = payload.get("promptFeedback", {})
        block_reason = prompt_feedback.get("blockReason", "unknown")

        raise RuntimeError(
            f"Gemini returned no candidates. Block reason: {block_reason}"
        )

    candidate = candidates[0]
    content = candidate.get("content") or {}
    parts = content.get("parts") or []

    answer_parts = [
        part.get("text", "")
        for part in parts
        if isinstance(part, dict) and part.get("text")
    ]

    answer = "\n".join(answer_parts).strip()

    if not answer:
        finish_reason = candidate.get("finishReason", "unknown")

        raise RuntimeError(
            f"Gemini returned an empty answer. Finish reason: {finish_reason}"
        )

    return answer


def validate_citations(
    answer: str,
    evidence: list[dict[str, Any]],
) -> str:
    valid_references = {
        item["reference"]
        for item in evidence
    }

    def replace_reference(match: re.Match) -> str:
        reference = match.group(1)

        if reference in valid_references:
            return f"[{reference}]"

        return ""

    return re.sub(
        r"\[(S\d+)\]",
        replace_reference,
        answer,
    ).strip()


def generate_research_answer(
    query: str,
    evidence: list[dict[str, Any]],
) -> str:
    if not settings.gemini_api_key:
        raise RuntimeError(
            "Gemini API key is not configured on the backend."
        )

    model = settings.gemini_model.strip()

    if not model:
        raise RuntimeError("Gemini model is not configured.")

    evidence_text = "\n\n".join(
        (
            f"[{item['reference']}]\n"
            f"Title: {item['title']}\n"
            f"Publisher: {item['source_name']}\n"
            f"Published: {item['published_at'] or 'Unknown'}\n"
            f"Description: {item['description']}\n"
            f"Content: {item['content']}"
        )
        for item in evidence
    )

    prompt = f"""
You are NEXORA, an evidence-grounded news research assistant.

RESEARCH QUESTION:
{query}

RETRIEVED NEWS SOURCES:
{evidence_text}

RESEARCH RULES:
1. Use only the supplied source material for factual claims.
2. Cite factual claims using exact labels such as [S1] and [S2].
3. Never invent sources, URLs, dates, statistics or quotations.
4. Distinguish reported facts from your own analysis.
5. Identify conflicting evidence where sources disagree.
6. Explicitly mention when evidence is limited or incomplete.
7. Do not claim that correlation proves causation.
8. Do not create citations for sources that were not supplied.

Write a structured report using these sections:

## Executive Summary
Summarize the main answer to the research question.

## Key Findings
Present the most relevant findings with source citations.

## Analysis
Explain patterns, implications and differences across the sources.

## Evidence Limitations
Describe missing information, uncertainty and limitations.
"""

    url = f"{GEMINI_API_BASE}/{model}:generateContent"

    try:
        response = httpx.post(
            url,
            params={"key": settings.gemini_api_key},
            json={
                "contents": [
                    {
                        "parts": [
                            {"text": prompt}
                        ]
                    }
                ],
                "generationConfig": {
                    "temperature": 0.2,
                    "maxOutputTokens": 1800,
                },
            },
            timeout=45.0,
        )

        response.raise_for_status()

        payload = response.json()

        if not isinstance(payload, dict):
            raise RuntimeError("Gemini returned an invalid response.")

        answer = extract_gemini_answer(payload)

        return validate_citations(answer, evidence)

    except httpx.HTTPStatusError as exc:
        logger.error(
            "Gemini API HTTP error: status=%s",
            exc.response.status_code,
        )
        raise RuntimeError(
            "The AI research provider returned an error."
        ) from exc

    except httpx.HTTPError as exc:
        logger.exception("Gemini network request failed")
        raise RuntimeError(
            "Unable to reach the AI research provider."
        ) from exc

    except (ValueError, TypeError, KeyError) as exc:
        logger.exception("Gemini response parsing failed")
        raise RuntimeError(
            "Unable to process the AI research response."
        ) from exc


def conduct_research(
    db: Session,
    query: str,
) -> dict[str, Any]:
    cleaned_query = query.strip()

    if len(cleaned_query) < 5:
        raise ValueError("Research question must contain at least 5 characters.")

    evidence = retrieve_evidence(
        db=db,
        query=cleaned_query,
    )

    if not evidence:
        return {
            "status": "insufficient_evidence",
            "query": cleaned_query,
            "answer": (
                "NEXORA could not find relevant articles in its "
                "current news database. No AI-generated conclusions "
                "were produced."
            ),
            "sources": [],
            "source_count": 0,
        }

    answer = generate_research_answer(
        query=cleaned_query,
        evidence=evidence,
    )

    sources = [
        {
            "reference": item["reference"],
            "article_id": item["article_id"],
            "title": item["title"],
            "source_name": item["source_name"],
            "url": item["url"],
            "published_at": item["published_at"],
            "relevance_score": item["relevance_score"],
        }
        for item in evidence
    ]

    return {
        "status": "success",
        "query": cleaned_query,
        "answer": answer,
        "sources": sources,
        "source_count": len(sources),
    }
