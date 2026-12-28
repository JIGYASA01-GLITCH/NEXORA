"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

type UserPreferencesContextType = {
  preferredCategories: string[];
  isPreferencesHydrated: boolean;
  togglePreferredCategory: (category: string) => void;
  isPreferredCategory: (category: string | null) => boolean;
  resetPreferences: () => void;
};

const STORAGE_KEY = "nexora_user_preferences";

const UserPreferencesContext =
  createContext<UserPreferencesContextType | undefined>(undefined);

export function UserPreferencesProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [preferredCategories, setPreferredCategories] = useState<string[]>([]);
  const [isPreferencesHydrated, setIsPreferencesHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);

      if (stored) {
        const parsed: unknown = JSON.parse(stored);

        if (
          Array.isArray(parsed) &&
          parsed.every((item) => typeof item === "string")
        ) {
          setPreferredCategories([...new Set(parsed)]);
        }
      }
    } catch (error) {
      console.error("NEXORA preferences restore error:", error);
    } finally {
      setIsPreferencesHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!isPreferencesHydrated) return;

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(preferredCategories)
      );
    } catch (error) {
      console.error("NEXORA preferences save error:", error);
    }
  }, [preferredCategories, isPreferencesHydrated]);

  const togglePreferredCategory = useCallback((category: string) => {
    const normalized = category.trim();
    if (!normalized) return;

    setPreferredCategories((previous) =>
      previous.includes(normalized)
        ? previous.filter((item) => item !== normalized)
        : [...previous, normalized]
    );
  }, []);

  const isPreferredCategory = useCallback(
    (category: string | null) =>
      Boolean(category && preferredCategories.includes(category.trim())),
    [preferredCategories]
  );

  const resetPreferences = useCallback(() => {
    setPreferredCategories([]);
  }, []);

  return (
    <UserPreferencesContext.Provider
      value={{
        preferredCategories,
        isPreferencesHydrated,
        togglePreferredCategory,
        isPreferredCategory,
        resetPreferences,
      }}
    >
      {children}
    </UserPreferencesContext.Provider>
  );
}

export function useUserPreferences() {
  const context = useContext(UserPreferencesContext);

  if (!context) {
    throw new Error(
      "useUserPreferences must be used within UserPreferencesProvider"
    );
  }

  return context;
}