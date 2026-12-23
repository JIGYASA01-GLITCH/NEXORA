import re
from difflib import SequenceMatcher
from html import unescape
from urllib.parse import parse_qsl, urlencode, urlsplit, urlunsplit


TRACKING_PARAMS = {
    "fbclid",
    "gclid",
    "ref",
    "source",
}

def normalize_url(url: str) -> str:
    """Canonicalize URLs by removing common tracking parameters."""
    if not url:
        return ""

    try:
        parts = urlsplit(str(url).strip())
        hostname = (parts.hostname or "").lower()

        if hostname.startswith("www."):
            hostname = hostname[4:]

        port = f":{parts.port}" if parts.port else ""
        netloc = hostname + port

        query_params = [
            (key, value)
            for key, value in parse_qsl(parts.query, keep_blank_values=True)
            if not key.lower().startswith("utm_")
            and key.lower() not in TRACKING_PARAMS
        ]

        query_params.sort()
        query = urlencode(query_params, doseq=True)

        path = parts.path.rstrip("/") or "/"

        return urlunsplit((
            parts.scheme.lower() or "https",
            netloc,
            path,
            query,
            "",
        ))
    except (ValueError, TypeError):
        return str(url).strip().lower()


def normalize_title(title: str | None) -> str:
    """Normalize a headline for conservative duplicate comparison."""
    if not title:
        return ""

    title = unescape(title).lower()
    title = re.sub(r"[^a-z0-9\s]", " ", title)
    return re.sub(r"\s+", " ", title).strip()


def is_near_duplicate(
    title: str,
    existing_titles: list[str],
    threshold: float = 0.94,
) -> bool:
    """Return True for exact or highly similar normalized headlines."""
    normalized = normalize_title(title)

    if not normalized:
        return False

    for existing_title in existing_titles:
        existing = normalize_title(existing_title)

        if not existing:
            continue

        if normalized == existing:
            return True

        if SequenceMatcher(None, normalized, existing).ratio() >= threshold:
            return True

    return False
