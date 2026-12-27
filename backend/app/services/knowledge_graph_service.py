import re
from collections import Counter, defaultdict
from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import NewsArticle


# Canonical entity name: (entity type, aliases)
ENTITY_DICTIONARY = {
    "OpenAI": ("organization", ["openai"]),
    "Google": ("organization", ["google", "google deepmind"]),
    "Microsoft": ("organization", ["microsoft"]),
    "NVIDIA": ("organization", ["nvidia"]),
    "Meta": ("organization", ["meta platforms"]),
    "Amazon": ("organization", ["amazon", "amazon web services", "aws"]),
    "Apple": ("organization", ["apple"]),
    "Anthropic": ("organization", ["anthropic"]),
    "Tesla": ("organization", ["tesla"]),
    "Samsung": ("organization", ["samsung"]),
    "Intel": ("organization", ["intel"]),
    "AMD": ("organization", ["amd"]),
    "Qualcomm": ("organization", ["qualcomm"]),
    "TSMC": ("organization", ["tsmc", "taiwan semiconductor"]),
    "Oracle": ("organization", ["oracle"]),
    "IBM": ("organization", ["ibm"]),
    "Adobe": ("organization", ["adobe"]),
    "Salesforce": ("organization", ["salesforce"]),
    "ByteDance": ("organization", ["bytedance"]),
    "Alibaba": ("organization", ["alibaba"]),
    "Baidu": ("organization", ["baidu"]),
    "Tencent": ("organization", ["tencent"]),

    "ChatGPT": ("technology", ["chatgpt"]),
    "Gemini": ("technology", ["gemini"]),
    "Claude": ("technology", ["claude"]),
    "Llama": ("technology", ["llama"]),
    "Python": ("technology", ["python"]),
    "TensorFlow": ("technology", ["tensorflow"]),
    "PyTorch": ("technology", ["pytorch"]),
    "Machine Learning": ("technology", ["machine learning"]),
    "Deep Learning": ("technology", ["deep learning"]),
    "Generative AI": ("technology", ["generative ai"]),
    "Artificial Intelligence": ("technology", ["artificial intelligence"]),
    "Large Language Models": ("technology", [
        "large language models",
        "large language model",
    ]),
    "Computer Vision": ("technology", ["computer vision"]),
    "Natural Language Processing": (
        "technology",
        ["natural language processing"],
    ),
    "Robotics": ("technology", ["robotics"]),
    "Blockchain": ("technology", ["blockchain"]),
    "Cybersecurity": ("technology", ["cybersecurity"]),
    "Cloud Computing": ("technology", ["cloud computing"]),
    "Quantum Computing": ("technology", ["quantum computing"]),
    "Data Centers": ("topic", ["data centers", "data center"]),
    "Semiconductors": ("topic", ["semiconductors", "semiconductor"]),
    "Electric Vehicles": ("topic", ["electric vehicles", "electric vehicle"]),
    "Renewable Energy": ("topic", ["renewable energy"]),
    "Solar Energy": ("topic", ["solar energy"]),
    "Battery Technology": ("technology", ["battery technology"]),

    "India": ("location", ["india"]),
    "China": ("location", ["china"]),
    "Japan": ("location", ["japan"]),
    "Russia": ("location", ["russia"]),
    "Ukraine": ("location", ["ukraine"]),
    "United States": ("location", ["united states", "u.s.", "usa"]),
    "United Kingdom": ("location", ["united kingdom", "uk"]),
    "Europe": ("location", ["europe"]),
    "Asia": ("location", ["asia"]),
    "Israel": ("location", ["israel"]),
    "Iran": ("location", ["iran"]),
    "Pakistan": ("location", ["pakistan"]),
    "Taiwan": ("location", ["taiwan"]),
    "South Korea": ("location", ["south korea"]),
    "Singapore": ("location", ["singapore"]),
    "Indonesia": ("location", ["indonesia"]),
}


def _normalize(value: str) -> str:
    return re.sub(r"\s+", " ", value.lower()).strip()


def _entity_id(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", _normalize(value)).strip("-")


def _article_datetime(article):
    value = article.published_at or article.fetched_at

    if value.tzinfo is None:
        return value.replace(tzinfo=timezone.utc)

    return value.astimezone(timezone.utc)


def _extract_entities(article):
    text = " ".join(
        part for part in (article.title, article.description) if part
    ).lower()

    entities = {}

    for canonical, (entity_type, aliases) in ENTITY_DICTIONARY.items():
        for alias in aliases:
            pattern = (
                r"(?<![a-z0-9])"
                + re.escape(alias)
                + r"(?![a-z0-9])"
            )

            if re.search(pattern, text):
                entities[canonical] = entity_type
                break

    return entities


def get_knowledge_graph(
    db: Session,
    days: int = 30,
    limit: int = 500,
    min_mentions: int = 1,
):
    cutoff = datetime.now(timezone.utc) - timedelta(days=days)

    articles = db.scalars(
        select(NewsArticle)
        .order_by(NewsArticle.fetched_at.desc())
        .limit(5000)
    ).all()

    node_mentions = Counter()
    node_types = {}
    node_articles = defaultdict(list)
    edge_data = defaultdict(lambda: {"weight": 0, "articles": []})

    analyzed_articles = 0

    for article in articles:
        article_date = _article_datetime(article)

        if article_date < cutoff:
            continue

        analyzed_articles += 1
        extracted = _extract_entities(article)

        article_entities = sorted(
            extracted.items(),
            key=lambda item: item[0].lower(),
        )

        for name, entity_type in article_entities:
            node_id = _entity_id(name)

            node_mentions[node_id] += 1
            node_types[node_id] = entity_type

            if len(node_articles[node_id]) < 5:
                node_articles[node_id].append({
                    "id": str(article.id),
                    "title": article.title,
                    "url": article.url,
                    "source": article.source_name,
                })

        # Co-occurrence means entities appeared in the same article.
        selected_entities = article_entities[:8]

        for index, (name_a, _) in enumerate(selected_entities):
            for name_b, _ in selected_entities[index + 1:]:
                id_a = _entity_id(name_a)
                id_b = _entity_id(name_b)

                if id_a == id_b:
                    continue

                source, target = sorted((id_a, id_b))
                edge = edge_data[(source, target)]
                edge["weight"] += 1

                if len(edge["articles"]) < 3:
                    edge["articles"].append({
                        "id": str(article.id),
                        "title": article.title,
                        "url": article.url,
                    })

    nodes = []

    for node_id, mentions in node_mentions.items():
        if mentions < min_mentions:
            continue

        nodes.append({
            "id": node_id,
            "label": node_id.replace("-", " ").title(),
            "type": node_types[node_id],
            "mentions": mentions,
            "articles": node_articles[node_id],
        })

    nodes.sort(
        key=lambda item: (-item["mentions"], item["label"].lower())
    )

    nodes = nodes[:limit]
    allowed_ids = {node["id"] for node in nodes}

    edges = []

    for (source, target), data in edge_data.items():
        if source not in allowed_ids or target not in allowed_ids:
            continue

        edges.append({
            "id": f"{source}--{target}",
            "source": source,
            "target": target,
            "weight": data["weight"],
            "articles": data["articles"],
        })

    edges.sort(key=lambda item: item["weight"], reverse=True)

    return {
        "analysis": {
            "days": days,
            "articles_analyzed": analyzed_articles,
            "total_entities": len(nodes),
            "total_relationships": len(edges),
            "extraction_method": "curated_dictionary_co_occurrence",
        },
        "nodes": nodes,
        "edges": edges,
    }
