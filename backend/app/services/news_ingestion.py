
import logging
from calendar import timegm
from datetime import datetime, timezone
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


def parse_published_date(entry):
    published = entry.get("published_parsed")

    if published:
        return datetime.fromtimestamp(
            timegm(published),
            tz=timezone.utc,
        )

    return None


def normalize_article(entry, source_name):
    title = entry.get("title", "").strip()
    url = entry.get("link", "").strip()

    if not title or not url:
        return None

    parsed_url = urlparse(url)

    if parsed_url.scheme not in {"http", "https"} or not parsed_url.netloc:
        return None

    description = entry.get("summary", "").strip()

    return {
        "title": title[:500],
        "url": url,
        "source_name": source_name[:150],
        "description": description or None,
        "content": None,
        "category": "Technology",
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
        response.raise_for_status()

        feed = feedparser.parse(response.content)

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
