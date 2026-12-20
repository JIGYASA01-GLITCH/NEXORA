
import logging
import sys

from app.core.database import SessionLocal
from app.services.news_ingestion_service import ingest_latest_news


logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)

logger = logging.getLogger("nexora.ingestion")


def main():
    db = SessionLocal()

    try:
        logger.info("Starting NEXORA RSS ingestion")

        result = ingest_latest_news(db)

        logger.info(
            "RSS ingestion completed: fetched=%s, inserted=%s, skipped=%s",
            result["fetched"],
            result["inserted"],
            result["skipped"],
        )

        print(result)

    except Exception:
        logger.exception("NEXORA RSS ingestion failed")
        sys.exit(1)

    finally:
        db.close()


if __name__ == "__main__":
    main()
