
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type SavedArticle = {
  id: string;
  title: string;
  url: string;
  source_name: string | null;
  description: string | null;
  category: string | null;
  published_at: string | null;
  relevance_score?: number;
};

type BookmarkContextType = {
  savedIds: string[];
  savedArticles: SavedArticle[];
  toggleSaved: (id: string, article?: SavedArticle) => void;
  isSaved: (id: string) => boolean;
  isHydrated: boolean;
};

type StoredBookmarks = {
  ids: string[];
  articles: SavedArticle[];
};

const STORAGE_KEY = "nexora_saved_articles";

const BookmarkContext = createContext<BookmarkContextType | undefined>(
  undefined
);

export function BookmarkProvider({ children }: { children: ReactNode }) {
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [savedArticles, setSavedArticles] = useState<SavedArticle[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  // Restore old and new bookmark storage formats.
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);

      if (stored) {
        const parsed: unknown = JSON.parse(stored);

        // Backward compatibility with the previous string[] format.
        if (
          Array.isArray(parsed) &&
          parsed.every((id) => typeof id === "string")
        ) {
          setSavedIds(parsed);
        } else if (
          parsed &&
          typeof parsed === "object" &&
          "ids" in parsed &&
          "articles" in parsed
        ) {
          const data = parsed as StoredBookmarks;

          setSavedIds(
            Array.isArray(data.ids)
              ? data.ids.filter((id) => typeof id === "string")
              : []
          );

          setSavedArticles(
            Array.isArray(data.articles)
              ? data.articles.filter(
                  (article) =>
                    article &&
                    typeof article.id === "string" &&
                    typeof article.title === "string" &&
                    typeof article.url === "string"
                )
              : []
          );
        }
      }
    } catch (error) {
      console.error("NEXORA bookmark restore error:", error);
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Persist IDs and complete article objects.
  useEffect(() => {
    if (!isHydrated) return;

    try {
      const data: StoredBookmarks = {
        ids: savedIds,
        articles: savedArticles,
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error("NEXORA bookmark persistence error:", error);
    }
  }, [savedIds, savedArticles, isHydrated]);

  const toggleSaved = (id: string, article?: SavedArticle) => {
    if (!id) return;

    if (savedIds.includes(id)) {
      setSavedIds((previous) => previous.filter((item) => item !== id));
      setSavedArticles((previous) =>
        previous.filter((item) => item.id !== id)
      );
      return;
    }

    setSavedIds((previous) => [...previous, id]);

    if (article && article.id === id) {
      setSavedArticles((previous) => [
        ...previous.filter((item) => item.id !== id),
        article,
      ]);
    }
  };

  const isSaved = (id: string) => savedIds.includes(id);

  return (
    <BookmarkContext.Provider
      value={{
        savedIds,
        savedArticles,
        toggleSaved,
        isSaved,
        isHydrated,
      }}
    >
      {children}
    </BookmarkContext.Provider>
  );
}

export function useBookmarks() {
  const context = useContext(BookmarkContext);

  if (!context) {
    throw new Error("useBookmarks must be used within BookmarkProvider");
  }

  return context;
}
