
import logging
import re
from calendar import timegm
from datetime import datetime, timezone
from html import unescape
from html.parser import HTMLParser
from urllib.parse import urlparse

import feedparser
import httpx

logger = logging.getLogger(__name__)

RSS_FEEDS = {
    "BBC Technology": "https://feeds.bbci.co.uk/news/technology/rss.xml",
    "TechCrunch": "https://techcrunch.com/feed/",
    "The Verge": "https://www.theverge.com/rss/index.xml",
    "MIT Technology Review": "https://www.technologyreview.com/feed/",
}


class HTMLTextExtractor(HTMLParser):
    """Extract readable text from HTML content."""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts = []

    def handle_data(self, data):
        self.parts.append(data)

    def get_text(self):
        return " ".join(self.parts)


def clean_text(value):
    """Remove HTML markup, decode entities and normalize whitespace."""

    if not value:
        return None

    decoded = unescape(str(value))

    parser = HTMLTextExtractor()

    try:
        parser.feed(decoded)
        parser.close()
        text = " ".join(parser.parts)
    except Exception:
        text = decoded

    text = unescape(text)
    text = re.sub(r"\s+", " ", text).strip()

    return text or None


def classify_category(title, description=None):
    """Classify an article using deterministic keyword rules."""

    text = f"{title or ''} {description or ''}".lower()

    rules = [
        (
            "Cybersecurity",
            [
                "cybersecurity",
                "cyber security",
                "data breach",
                "ransomware",
                "malware",
                "phishing",
                "hacking",
                "hacker",
                "vulnerability",
                "zero-day",
                "security flaw",
            ],
        ),
        (
            "AI & Machine Learning",
            [
                "artificial intelligence",
                "machine learning",
                "deep learning",
                "generative ai",
                "large language model",
                "language model",
                "neural network",
                "chatgpt",
                "openai",
                "anthropic",
                "gemini ai",
                "ai model",
                "ai agent",
                "robotics",
            ],
        ),
        (
            "Startups",
            [
                "startup",
                "start-up",
                "venture capital",
                "series a",
                "series b",
                "series c",
                "funding round",
                "raises funding",
                "seed funding",
                "unicorn company",
            ],
        ),
        (
            "Science",
            [
                "scientific research",
                "scientists",
                "space exploration",
                "nasa",
                "astronomy",
                "quantum",
                "climate change",
                "biotechnology",
                "genetics",
                "medical research",
                "physics",
            ],
        ),
        (
            "Business",
            [
                "revenue",
                "quarterly earnings",
                "stock market",
                "shares",
                "acquisition",
                "merger",
                "ipo",
                "ceo",
                "billion-dollar",
                "market valuation",
                "investors",
            ],
        ),
        (
            "Gadgets",
            [
                "smartphone",
                "iphone",
                "android phone",
                "laptop",
                "tablet",
                "wearable",
                "smartwatch",
                "headphones",
                "consumer device",
                "product launch",
                "gaming console",
            ],
        ),
    ]

    for category, keywords in rules:
        if any(keyword in text for keyword in keywords):
            return category

    return "Technology"


def parse_published_date(entry):
    published = entry.get("published_parsed")

    if published:
        return datetime.fromtimestamp(
            timegm(published),
            tz=timezone.utc,
        )

    return None


def normalize_article(entry, source_name):
    title = clean_text(entry.get("title"))
    url = entry.get("link", "").strip()

    if not title or not url:
        return None

    parsed_url = urlparse(url)

    if parsed_url.scheme not in {"http", "https"} or not parsed_url.netloc:
        return None

    description = clean_text(entry.get("summary"))

    if not description:
        content_items = entry.get("content", [])
        if content_items:
            description = clean_text(
                content_items[0].get("value")
            )

    return {
        "title": title[:500],
        "url": url,
        "source_name": source_name[:150],
        "description": description,
        "content": None,
        "category": classify_category(title, description),
        "language": "en",
        "published_at": parse_published_date(entry),
    }


def fetch_feed(source_name, feed_url):
    try:
        response = httpx.get(
            feed_url,
            timeout=15.0,
            follow_redirects=True,
            headers={
                "User-Agent": "NEXORA News Intelligence/1.0"
            },
        )


# Force UTF-8 decoding for RSS feeds to prevent mojibake.
        response.encoding = "utf-8"
        feed = feedparser.parse(response.text)

        if feed.bozo and not feed.entries:
            logger.warning("RSS parsing failed for %s", source_name)
            return []

        articles = []

        for entry in feed.entries:
            article = normalize_article(entry, source_name)

            if article:
                articles.append(article)

        logger.info(
            "Fetched %s articles from %s",
            len(articles),
            source_name,
        )

        return articles

    except Exception:
        logger.exception("Failed to fetch RSS feed: %s", source_name)
        return []


def fetch_all_feeds():
    all_articles = []

    for source_name, feed_url in RSS_FEEDS.items():
        all_articles.extend(fetch_feed(source_name, feed_url))

    unique_articles = {}

    for article in all_articles:
        unique_articles.setdefault(article["url"], article)

    return list(unique_articles.values())
