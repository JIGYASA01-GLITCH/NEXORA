
"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

type BookmarkContextType = {
  savedIds: number[];
  toggleSaved: (id: number) => void;
  isSaved: (id: number) => boolean;
};

const BookmarkContext = createContext<BookmarkContextType | undefined>(
  undefined
);

export function BookmarkProvider({ children }: { children: ReactNode }) {
  const [savedIds, setSavedIds] = useState<number[]>([]);

  const toggleSaved = (id: number) => {
    setSavedIds((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  const isSaved = (id: number) => savedIds.includes(id);

  return (
    <BookmarkContext.Provider value={{ savedIds, toggleSaved, isSaved }}>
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
